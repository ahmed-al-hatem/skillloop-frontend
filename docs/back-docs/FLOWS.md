# Mahara bi Mahara — User and System Flows (v1)

| | |
|---|---|
| **Based on** | [SRS v1.3](../srs/SRS-en.md) |
| **Related** | [ERD](../erd/ERD.md) · [OpenAPI / Swagger](../openapi/openapi.yaml) |

Each flow shows **who does what, in which order**, with the API endpoint used at each step and the SRS requirement IDs. The diagrams use [Mermaid](https://mermaid.js.org/), which GitHub, GitLab and VS Code (with a Mermaid extension) render automatically.

**Participants used in the diagrams:**

| Name | Meaning |
|---|---|
| **Member / Receiver / Provider / Admin** | The person using the app |
| **App** | The frontend (web app) |
| **API** | The backend |
| **Email** | The email service (sent in the background through a queue) |
| **Jobs** | Backend scheduled jobs that run every few minutes |

## Index

**Authentication**
1. [Register and verify email](#1-register-and-verify-email)
2. [Login, refresh and logout](#2-login-refresh-and-logout)
3. [Login with Google](#3-login-with-google)
4. [Forgot and reset password](#4-forgot-and-reset-password)
5. [Welcome points decision](#5-welcome-points-decision)

**Profile, categories and services**

6. [Add a skill (including "Other")](#6-add-a-skill-including-other)
7. [Admin handles a category suggestion](#7-admin-handles-a-category-suggestion)
8. [Create a service with a suggested price](#8-create-a-service-with-a-suggested-price)
9. [Matching: "Suggested for you"](#9-matching-suggested-for-you)

**Bookings** (full detail with every request and response body: [BOOKING-FLOW.md](BOOKING-FLOW.md))

10. [Booking statuses](#10-booking-statuses)
11. [Session booking: the normal path](#11-session-booking-the-normal-path)
12. [Deliverable booking with change requests](#12-deliverable-booking-with-change-requests)
13. [Who can cancel?](#13-who-can-cancel)
14. [Scheduled jobs](#14-scheduled-jobs)
15. [Dispute](#15-dispute)
16. [Reviews](#16-reviews)
17. [Where the points go](#17-where-the-points-go)

**Admin**

18. [Suspend a member](#18-suspend-a-member)

**Gift points, verified badge and buying points**

19. [First published service bonus](#19-first-published-service-bonus)
20. [Verified badge request](#20-verified-badge-request)
21. [Buy points when the balance is too low](#21-buy-points-when-the-balance-is-too-low)
22. [Payment webhook decision](#22-payment-webhook-decision)

---

## 1. Register and verify email

`AUTH-01` → `AUTH-04`

```mermaid
sequenceDiagram
    autonumber
    actor M as Member
    participant App
    participant API
    participant Email

    M->>App: Fill name, email, phone, password, confirmation
    App->>API: POST /auth/register
    alt Email or phone already used
        API-->>App: 409 EMAIL_TAKEN / PHONE_TAKEN
        App-->>M: Show the error under the field
    else Valid
        API->>API: Save user (email not verified, 0 points)
        API->>Email: Send verification link (valid 24h)
        API-->>App: 201 user + tokens
        App-->>M: "Check your email" page + Resend button
    end
    M->>Email: Opens the email, clicks the link
    Email->>App: /verify-email?token=...
    App->>API: POST /auth/verify-email {token}
    alt Token wrong, used or expired
        API-->>App: 401 INVALID_TOKEN
        App-->>M: "Link expired" + Resend button
    else OK
        API->>API: Set email_verified_at, run welcome points check (flow 5)
        API->>Email: "You received 150 points"
        API-->>App: 200
        App-->>M: "Email verified, you got 150 points"
    end
```

**Resend:** `POST /auth/resend-verification` (max once per minute, 5 per day). A new link cancels the old one.

---

## 2. Login, refresh and logout

`AUTH-05`, `AUTH-08` → `AUTH-10`, `AUTH-15`

```mermaid
sequenceDiagram
    autonumber
    actor M as Member
    participant App
    participant API

    M->>App: Email + password
    App->>API: POST /auth/login
    alt Wrong email or password
        API-->>App: 401 INVALID_CREDENTIALS (same error for both)
    else Suspended
        API-->>App: 403 ACCOUNT_SUSPENDED
    else OK
        API-->>App: 200 accessToken (15 min) + refreshToken (30 days) + user
        App->>App: Keep tokens
    end

    Note over App,API: Later, the access token expires
    App->>API: Any request
    API-->>App: 401 UNAUTHENTICATED
    App->>API: POST /auth/refresh {refreshToken}
    alt Refresh token valid
        API->>API: Cancel old refresh token, create a new one (rotation)
        API-->>App: 200 new accessToken + new refreshToken
        App->>API: Repeat the original request
    else Invalid, used or expired
        API-->>App: 401 INVALID_TOKEN
        App-->>M: Go to the login page
    end

    M->>App: Logout
    App->>API: POST /auth/logout {refreshToken}
    API->>API: Cancel this refresh token
    API-->>App: 204
    App->>App: Delete tokens, go to home
```

---

## 3. Login with Google

`AUTH-06`, `AUTH-07`, 3.5

```mermaid
flowchart TD
    A["Member clicks 'Continue with Google'"] --> B["Google returns idToken to the App"]
    B --> C["App: POST /auth/google {idToken}"]
    C --> D{"API: token valid?"}
    D -->|No| E["401 INVALID_TOKEN"]
    D -->|Yes| F{"User with this googleId?"}
    F -->|Yes| L["Log in"]
    F -->|No| G{"User with this email?"}
    G -->|Yes| H["Link googleId to that account<br/>mark email verified"]
    G -->|No| I["Create account<br/>email verified, no phone, no password"]
    H --> L
    I --> L
    L --> J{"Has phone?"}
    J -->|Yes| K["200 tokens, needsPhone = false"]
    J -->|No| M["200 tokens, needsPhone = true"]
    M --> N["App shows 'Add your phone' page"]
    N --> O["PATCH /me {phone}"]
    O --> P["Welcome points check (flow 5)"]
```

A Google user without a phone can browse and edit the profile, but gets `403 PHONE_REQUIRED` when creating a service or booking.

---

## 4. Forgot and reset password

`AUTH-11`, `AUTH-12`, `AUTH-14`

```mermaid
sequenceDiagram
    autonumber
    actor M as Member
    participant App
    participant API
    participant Email

    M->>App: "Forgot password?" and enters email
    App->>API: POST /auth/forgot-password {email}
    alt Email exists
        API->>Email: Send reset link (valid 60 min)
    else Email not found
        API->>API: Do nothing
    end
    API-->>App: 204 (same answer in both cases)
    App-->>M: "If this email exists, we sent a link"

    M->>Email: Clicks the link
    Email->>App: /reset-password?token=...
    M->>App: New password + confirmation
    App->>API: POST /auth/reset-password {token, password, passwordConfirmation}
    alt Token wrong, used or expired
        API-->>App: 401 INVALID_TOKEN
    else OK
        API->>API: Save new password, cancel ALL refresh tokens
        API-->>App: 204
        App-->>M: "Password changed, please log in"
    end
```

Google-only members (no password) use the same flow to create a password.

---

## 5. Welcome points decision

Rule 3.5. Runs after **email verification** and after **adding or changing the phone**. Points are **never** given at registration.

```mermaid
flowchart TD
    A["Trigger: email verified OR phone added/changed"] --> B{"Email verified?"}
    B -->|No| X["Stop: no points yet"]
    B -->|Yes| C{"Has phone?"}
    C -->|No| X
    C -->|Yes| D{"This account already got welcome points?<br/>(welcome_granted_at set)"}
    D -->|Yes| Y["Stop: once per account"]
    D -->|No| E{"This phone already in gift_grants<br/>with type WELCOME?"}
    E -->|Yes| Z["Stop: once per phone, forever"]
    E -->|No| F["One DB transaction:<br/>insert gift_grants (WELCOME, phone)<br/>points_available + 150<br/>wallet_transactions WELCOME_BONUS<br/>set welcome_granted_at"]
    F --> G["Email: 'You received 150 points'"]
```

---

## 6. Add a skill (including "Other")

`PROF-03`, `PROF-04`, `CAT-04`

```mermaid
flowchart TD
    A["Member opens 'My skills'"] --> B["Chooses kind: I can offer / I want to learn"]
    B --> C{"Skill in the categories list?"}
    C -->|Yes| D["Pick the category"]
    C -->|No| E["Pick 'Other' and type the name"]
    D --> F["POST /me/skills {kind, categoryId}"]
    E --> G["POST /me/skills {kind, categoryId = Other, customName}"]
    F --> H{"Limit 10 per kind / duplicate?"}
    G --> H
    H -->|Yes| I["422 LIMIT_REACHED or 409 duplicate"]
    H -->|No| J["Saved, shows on profile right away"]
    G --> K{"Same normalized name already suggested?"}
    K -->|Yes| L["requestCount + 1, link skill to it"]
    K -->|No| M["Create category_suggestion (PENDING)"]
```

Services created with "Other" + `customCategoryName` go through the same suggestion step.

---

## 7. Admin handles a category suggestion

`CAT-05`, `ADM-03`

```mermaid
flowchart TD
    A["Admin opens Suggestions<br/>(sorted by requestCount)"] --> B{"Decision"}
    B -->|Approve| C["POST /admin/category-suggestions/{id}/approve<br/>nameAr, nameEn, pricing factors"]
    B -->|Merge| D["POST /admin/category-suggestions/{id}/merge<br/>categoryId"]
    B -->|Reject| E["POST /admin/category-suggestions/{id}/reject"]
    C --> F["Create new category"]
    F --> G["Move all linked skills and services to it<br/>clear customName"]
    D --> G2["Move all linked skills and services<br/>to the chosen category, clear customName"]
    E --> H["Nothing moves: they stay under 'Other'<br/>with their custom name"]
    G --> I["Status APPROVED, email the members who suggested it"]
    G2 --> J["Status MERGED, email the members who suggested it"]
    H --> K["Status REJECTED"]
```

Moved services **keep their current price**. The new category's limits apply the next time the provider edits the price.

---

## 8. Create a service with a suggested price

`SRV-01` → `SRV-03`, sections 3.3 and 3.4

```mermaid
sequenceDiagram
    autonumber
    actor P as Provider
    participant App
    participant API

    P->>App: "New service", chooses type (Session / Deliverable)
    P->>App: Fills category, title, description and type fields
    Note over P,App: Session: duration (60 / 120), level, mode<br/>Deliverable: delivery days, complexity
    App->>API: GET /pricing/quote?categoryId&type&durationMinutes&level (or complexity)
    API-->>App: {suggested: 100, minAllowed: 80, maxAllowed: 120}
    App-->>P: Shows the suggested price + slider limited to 80-120
    P->>App: Picks a price (e.g. 110) and saves
    App->>API: POST /services
    alt Not verified / no phone
        API-->>App: 403 EMAIL_NOT_VERIFIED / PHONE_REQUIRED
    else Price outside the allowed range
        API-->>App: 422 PRICE_OUT_OF_RANGE
    else Already 10 active services
        API-->>App: 422 LIMIT_REACHED
    else OK
        API-->>App: 201 service (status ACTIVE)
        Note over API: First service? Gift check (flow 19)
        App-->>P: Service page
    end
```

**The price formula (calculated on the server):**

```mermaid
flowchart LR
    A{"Type?"} -->|Session| B["hours (1 or 2) x baseRate (80)<br/>x level (1.0 / 1.25 / 1.5)"]
    A -->|Deliverable| C["basePoints (120)<br/>x complexity (1.0 / 1.3 / 1.6)"]
    B --> D["round to nearest 5"]
    C --> D
    D --> E["clamp between category min and max = suggested"]
    E --> F["Allowed: suggested -20% to +20%<br/>still inside min and max"]
```

---

## 9. Matching: "Suggested for you"

`SRCH-04` → `SRCH-11`, section 8.3. Runs for each candidate service when the app calls `GET /matches`.

```mermaid
flowchart TD
    A["Member's LEARN skills"] --> B{"Has any?"}
    B -->|No| C["Show: 'Add skills you want to learn'"]
    B -->|Yes| D["Find ACTIVE services in those categories<br/>not mine, provider not suspended"]
    D --> E{"Provider wants to learn<br/>something I OFFER?"}
    E -->|No| G3["Group 3"]
    E -->|Yes| F["isMutual = true"]
    F --> H{"Do I have an ACTIVE service<br/>in the category they want?"}
    H -->|No| I["mySwapService = null<br/>Tip: 'Create a service in X'"]
    I --> G2["Group 2"]
    H -->|Yes| J["mySwapService = my closest-priced service"]
    J --> K{"Price difference <= 20%<br/>of the higher price?"}
    K -->|Yes| G1["isBalanced = true<br/>Group 1"]
    K -->|No| G2
    G1 --> L["For every result: canAfford, pointsNeeded, pointsDifference"]
    G2 --> L
    G3 --> L
    L --> M["Sort: Group 1, 2, 3<br/>then rating, completed, newest"]
```

If `canAfford = false` and `mySwapService` exists, the app shows: **"Offer first: when {name} books your {service}, you earn {X} points."** The member can also buy points (flow 21).

---

## 10. Booking statuses

`BOOK-01` → `BOOK-14`, section 9.3. Any action not drawn here returns `409 INVALID_STATE_TRANSITION`.

```mermaid
stateDiagram-v2
    [*] --> PENDING: receiver books (points held)
    PENDING --> ACCEPTED: provider accepts
    PENDING --> DECLINED: provider declines
    PENDING --> CANCELLED: receiver cancels / no answer in 48h
    ACCEPTED --> DELIVERED: provider marks delivered
    ACCEPTED --> CANCELLED: provider cancels / receiver cancels (flow 13)
    ACCEPTED --> DISPUTED: receiver disputes (agreed date or due date passed)
    DELIVERED --> COMPLETED: receiver confirms / auto after 72h
    DELIVERED --> ACCEPTED: receiver requests changes (deliverable, max 2)
    DELIVERED --> DISPUTED: receiver disputes (within 72h)
    DISPUTED --> RESOLVED: admin decides
    DECLINED --> [*]
    CANCELLED --> [*]
    COMPLETED --> [*]
    RESOLVED --> [*]
```

---

## 11. Session booking: the normal path

`BOOK-01` → `BOOK-12`. Example: Samer books Reem's 60-minute intermediate English session for 100 points.

```mermaid
sequenceDiagram
    autonumber
    actor R as Receiver (Samer)
    participant App
    participant API
    participant Email
    actor P as Provider (Reem)

    R->>App: "Book" + note "Free weekday evenings, want IELTS speaking"
    App->>API: POST /bookings {serviceId, note}
    API->>API: Checks: verified, not own service, service ACTIVE,<br/>no open booking for it, available >= 100<br/>(if not: 422 INSUFFICIENT_POINTS, flow 21)
    API->>API: Status PENDING, available -100, held +100 (BOOKING_HOLD)
    API->>Email: "New booking request" to Reem
    API-->>App: 201 booking PENDING

    P->>App: Opens the request, reads the note
    App->>API: POST /bookings/{id}/accept
    API->>API: Status ACCEPTED
    API->>Email: "Booking accepted, contact on WhatsApp" to Samer
    Note over R,P: Both now see each other's phone + "Open WhatsApp"<br/>They agree on time and place on WhatsApp

    P->>App: Enters the agreed date
    App->>API: PATCH /bookings/{id}/schedule {scheduledAt}
    API->>Email: Reminder to both, 24h before

    Note over R,P: The session happens (online or in person)

    P->>App: "Session done"
    App->>API: POST /bookings/{id}/deliver {note}
    API->>API: Status DELIVERED, autoCompleteAt = now + 72h
    API->>Email: "Confirm or dispute within 72h" to Samer

    alt Samer confirms
        R->>App: "Confirm"
        App->>API: POST /bookings/{id}/confirm
    else Samer does nothing for 72h
        Note over API: Auto-complete job (flow 14)
    end
    API->>API: Status COMPLETED<br/>Samer held -100 (BOOKING_PAYMENT)<br/>Reem available +100 (BOOKING_EARNING)
    API->>Email: "Completed, leave a review" to both
```

---

## 12. Deliverable booking with change requests

`BOOK-08`, `BOOK-10`, `BOOK-13`. Example: a logo with 3 delivery days. The files are handed over **on WhatsApp**; the platform only tracks the due date and "Mark delivered". Note and links are optional.

```mermaid
sequenceDiagram
    autonumber
    actor R as Receiver
    participant App
    participant API
    actor P as Provider

    R->>API: POST /bookings {serviceId, note}
    API-->>R: PENDING (points held)
    P->>API: POST /bookings/{id}/accept
    API->>API: ACCEPTED, dueAt = now + 3 days
    Note over R: Sees "You will receive it by {dueAt}"
    Note over R,P: Details discussed on WhatsApp<br/>Provider sends the logo files on WhatsApp

    P->>API: POST /bookings/{id}/deliver {} (optional note "Sent 3 PNG files on WhatsApp")
    API->>API: DELIVERED, 72h timer starts

    R->>API: POST /bookings/{id}/request-changes {note: "Make the blue darker"}
    API->>API: Back to ACCEPTED, changeRequestsCount = 1<br/>timer stopped, dueAt = now + 3 days

    Note over R,P: New files sent on WhatsApp
    P->>API: POST /bookings/{id}/deliver {}
    API->>API: DELIVERED again, new 72h timer

    alt Happy
        R->>API: POST /bookings/{id}/confirm
        API->>API: COMPLETED, points to provider
    else Second change request (allowed, max 2)
        R->>API: POST /bookings/{id}/request-changes
        API->>API: ACCEPTED, changeRequestsCount = 2
    else Third change request
        R->>API: POST /bookings/{id}/request-changes
        API-->>R: 422 LIMIT_REACHED, use Confirm or Dispute
    end
```

If the provider ignores a change request and the new `dueAt` passes, the receiver can open a dispute (flow 15).

---

## 13. Who can cancel?

`BOOK-05`, `BOOK-06`, section 9.4. Every allowed cancellation = **100% refund** to the receiver.

```mermaid
flowchart TD
    A["Cancel pressed"] --> B{"Status?"}
    B -->|PENDING| C{"Who?"}
    C -->|Receiver| OK["Allowed: CANCELLED + full refund"]
    C -->|Provider| D["Use Decline instead"]
    B -->|ACCEPTED| E{"Who?"}
    E -->|Provider| OK
    E -->|Receiver| F{"Service type?"}
    F -->|Session| G{"Agreed date not set<br/>OR still in the future?"}
    G -->|Yes| OK
    G -->|No| NO["Blocked: 409 INVALID_STATE_TRANSITION<br/>Use Dispute instead"]
    F -->|Deliverable| H{"Never delivered AND<br/>(less than 24h since accept<br/>OR due date passed)?"}
    H -->|Yes| OK
    H -->|No| NO
    B -->|Other statuses| NO2["Blocked: 409 INVALID_STATE_TRANSITION"]
```

The system saves `cancelledBy` (RECEIVER / PROVIDER / SYSTEM) on every cancellation.

---

## 14. Scheduled jobs

Section 9.9. Each job **re-checks the status** before changing anything, so it never overwrites an action a member just took.

```mermaid
flowchart TD
    T["Every few minutes"] --> J1 & J2 & J3

    J1["Job 1: Expire pending"] --> A1["Find PENDING with expiresAt passed"]
    A1 --> B1["Status still PENDING?"]
    B1 -->|Yes| C1["CANCELLED, cancelledBy SYSTEM, reason EXPIRED<br/>refund (BOOKING_REFUND)<br/>email receiver"]

    J2["Job 2: Auto-complete"] --> A2["Find DELIVERED with autoCompleteAt passed"]
    A2 --> B2["Status still DELIVERED?"]
    B2 -->|Yes| C2["COMPLETED<br/>BOOKING_PAYMENT + BOOKING_EARNING<br/>email both: leave a review"]

    J3["Job 3: Session reminder"] --> A3["Find ACCEPTED with scheduledAt in the next 24h<br/>and reminder not sent yet"]
    A3 --> C3["Email both sides"]
```

---

## 15. Dispute

`DISP-01` → `DISP-08`, section 10.

```mermaid
sequenceDiagram
    autonumber
    actor R as Receiver
    participant API
    participant Email
    actor P as Provider
    actor A as Admin

    R->>API: POST /bookings/{id}/dispute {reason, description, images (max 5)}
    Note over R,API: Allowed from DELIVERED (before 72h ends)<br/>or ACCEPTED (agreed date / due date passed)
    API->>API: Status DISPUTED, points frozen, auto-complete stopped
    API->>Email: "A dispute was opened" to provider + admins

    P->>API: POST /disputes/{id}/response {response, images}
    Note over P,API: Once only, optional

    A->>API: GET /admin/disputes/{id}
    API-->>A: Both sides' text + images, booking history,<br/>both members' ratings
    Note over A: Waits for the provider's response or 48h
    A->>API: POST /admin/disputes/{id}/resolve {decision, receiverPercent, adminNote}

    alt REFUND_RECEIVER (100%)
        API->>API: Receiver gets all P back
    else PAY_PROVIDER (0%)
        API->>API: Provider gets all P
    else SPLIT (e.g. 50%)
        API->>API: Receiver gets round(P x 50%), provider gets the rest
    end
    API->>API: Status RESOLVED (DISPUTE_REFUND / DISPUTE_EARNING)
    API->>Email: Decision + admin note to both
```

---

## 16. Reviews

`REV-01` → `REV-07`

```mermaid
flowchart TD
    A["Booking COMPLETED or RESOLVED"] --> B["Email + booking page: 'Leave a review'"]
    B --> C["POST /bookings/{id}/review {rating 1-5, comment?}"]
    C --> D{"Within 14 days?"}
    D -->|No| E["422 REVIEW_WINDOW_CLOSED"]
    D -->|Yes| F{"Already reviewed this booking?"}
    F -->|Yes| G["409 ALREADY_REVIEWED"]
    F -->|No| H["Save review"]
    H --> I{"Reviewer role?"}
    I -->|Receiver| J["Update service rating + provider's member rating"]
    I -->|Provider| K["Update receiver's member rating"]
```

---

## 17. Where the points go

Sections 3.6 and 12.4. **P** = the booking price.

```mermaid
flowchart LR
    W["Welcome bonus +150"] --> RA
    FS["First service bonus +80"] --> RA
    VB["Verified badge bonus +100"] --> RA
    BUY["Bought package +220 / +400 / +600"] --> RA
    RA["Receiver: available"] -->|"Book: -P"| RH["Receiver: held"]
    RH -->|"Declined / cancelled: +P back"| RA
    RH -->|"Completed: P"| PA["Provider: available"]
    RH -->|"Dispute split: X%"| RA
    RH -->|"Dispute split: rest"| PA
    ADM["Admin adjustment +/-"] --> RA
```

Booking points are never created or destroyed: they only move. Gifts and purchases add new points. Nothing turns points back into money (no cash-out, no money refunds). Every arrow above creates a row in `wallet_transactions`.

---

## 18. Suspend a member

`ADM-05`, `AUTH-15`, `SRV-11`

```mermaid
flowchart TD
    A["Admin: POST /admin/users/{id}/suspend {reason}"] --> B["status = SUSPENDED, save reason, log in admin_actions"]
    B --> C["Cancel all their refresh tokens: logged out everywhere"]
    B --> D["Their services hidden and not bookable"]
    B --> E["Their PENDING bookings, as receiver or provider:<br/>CANCELLED + full refund to receivers"]
    B --> F["ACCEPTED / DELIVERED / DISPUTED bookings:<br/>handled by the admin case by case"]
    G["Admin: POST /admin/users/{id}/unsuspend"] --> H["status = ACTIVE, services visible again, log in admin_actions"]
```

---

## 19. First published service bonus

Rule 3.8, `SRV-12`. Runs right after a service is created.

```mermaid
flowchart TD
    A["Trigger: service created (status ACTIVE)"] --> B{"Account already got it?<br/>(first_service_bonus_at set)"}
    B -->|Yes| Y["Stop: once per account"]
    B -->|No| C{"This phone already in gift_grants<br/>with type FIRST_SERVICE?"}
    C -->|Yes| Z["Stop: once per phone, forever"]
    C -->|No| D["One DB transaction:<br/>insert gift_grants (FIRST_SERVICE, phone)<br/>points_available + 80<br/>wallet_transactions FIRST_SERVICE_BONUS<br/>set first_service_bonus_at"]
    D --> E["App: 'You received 80 gift points'<br/>Email: gift points"]
```

Adding a skill to the profile does **not** trigger this. Archiving the service and creating another gives nothing.

---

## 20. Verified badge request

`VER-01` → `VER-09`, section 5.8.

```mermaid
sequenceDiagram
    autonumber
    actor M as Member
    participant App
    participant API
    participant Email
    actor A as Admin

    M->>App: "Get verified", adds 1-5 proof links (LinkedIn, portfolio...)
    App->>API: POST /me/verification {links, note?}
    alt Email not verified / no phone
        API-->>App: 403 EMAIL_NOT_VERIFIED / PHONE_REQUIRED
    else Already pending or already has the badge
        API-->>App: 409 ALREADY_EXISTS
    else Less than 7 days since the last rejection / removal
        API-->>App: 422 BADGE_REAPPLY_TOO_SOON {canRequestAt}
    else OK
        API-->>App: 201 request PENDING
    end

    A->>API: GET /admin/verification-requests?status=PENDING
    A->>API: GET /admin/verification-requests/{id}
    API-->>A: Request + member profile + proof links
    alt Approve
        A->>API: POST /admin/verification-requests/{id}/approve
        API->>API: One DB transaction: APPROVED, set verified_badge_at<br/>if badge_bonus_granted_at is empty: +100 (VERIFIED_BADGE_BONUS)
        API->>Email: "You have the verified badge" (+ gift points)
    else Reject
        A->>API: POST /admin/verification-requests/{id}/reject {reason}
        API->>API: REJECTED
        API->>Email: "Request rejected" + reason + date to try again
    end

    Note over A,API: Later, if needed: POST /admin/users/{id}/remove-badge {reason}<br/>clears verified_badge_at, request REVOKED, no points taken back
```

---

## 21. Buy points when the balance is too low

`BOOK-02`, `PAY-01` → `PAY-09`, section 12.7. The payment gateway is not chosen yet: any gateway with a hosted checkout page and a webhook fits.

```mermaid
sequenceDiagram
    autonumber
    actor M as Member
    participant App
    participant API
    participant GW as Payment gateway
    participant Email

    M->>App: "Confirm booking" (price 200, available 90)
    App->>API: POST /bookings {serviceId, note}
    API-->>App: 422 INSUFFICIENT_POINTS {pointsNeeded: 110}
    App->>API: GET /point-packages
    API-->>App: Starter 220 / $20 · Growth 400 / $35 · Scale 600 / $50
    App-->>M: Popup: "You need 110 more points", Starter highlighted,<br/>terms checkbox (no refunds, no cash-out)
    Note over App: The booking note is kept on the device
    M->>App: Chooses Starter, ticks the terms, "Continue to payment"
    App->>API: POST /payments {packageId, acceptTerms: true, returnTo: "/services/{id}"}
    API->>API: Checks: verified, package active, fewer than 5 paid today<br/>payment PENDING (snapshot: 220 points, 2000 USD cents)
    API->>GW: Create checkout (amount from the database)
    GW-->>API: checkoutUrl + gatewayReference
    API-->>App: 201 {payment, checkoutUrl}
    App->>GW: Redirect to the hosted checkout page
    M->>GW: Enters card details (they never reach our servers)

    par Server to server
        GW->>API: POST /payments/webhook (signed)
        API->>API: Flow 22: verify, PAID, +220 (PURCHASE)
        API->>Email: Receipt
    and Browser
        GW-->>App: Redirect back to /services/{id}?paymentId=...
        App->>API: GET /payments/{id}
        API-->>App: PAID (or PENDING: check again a few times)
    end
    App-->>M: "220 points added, your balance is 310"
    M->>App: "Confirm booking" again (note still filled)
    App->>API: POST /bookings {serviceId, note}
    API-->>App: 201 booking PENDING (available 310 - 200 = 110)
```

The booking is **not** created automatically after payment (`PAY-09`). Points come **only** from the verified webhook, never from the browser redirect (`PAY-07`).

---

## 22. Payment webhook decision

`PAY-06`, `PAY-10`, `PAY-R3` → `PAY-R5`.

```mermaid
flowchart TD
    A["POST /payments/webhook"] --> B{"Signature valid?"}
    B -->|No| X["400 INVALID_SIGNATURE, change nothing"]
    B -->|Yes| C["Find the payment by gatewayReference"]
    C --> D{"Gateway says?"}
    D -->|Failed / cancelled| F{"Status PENDING?"}
    F -->|Yes| F2["FAILED + failureReason<br/>email 'Payment failed'"]
    F -->|No| OK["200 OK, nothing to do"]
    D -->|Paid| E{"Amount + currency match?"}
    E -->|No| AL["Don't mark paid, alert the admin"]
    E -->|Yes| G{"PURCHASE row with this paymentId exists?"}
    G -->|Yes| OK
    G -->|No| H["One DB transaction:<br/>PAID (even if it was FAILED / EXPIRED), paidAt<br/>points_available + package points<br/>wallet_transactions PURCHASE (paymentId unique)"]
    H --> I["Email receipt, 200 OK"]
    J["Job every few minutes"] --> K["PENDING with expiresAt passed: EXPIRED"]
```
