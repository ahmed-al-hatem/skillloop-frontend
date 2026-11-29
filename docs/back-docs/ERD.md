# Mahara bi Mahara — Database ERD (v1)

| | |
|---|---|
| **Based on** | [SRS v1.3](../srs/SRS-en.md), section 15 + the field tables in each module |
| **Database** | PostgreSQL (any relational database works) |
| **Tables** | 19 |

---

## 1. How to Read

- Table and column names use `snake_case`. The API uses the same names in `camelCase` (`full_name` → `fullName`).
- **PK** = primary key · **FK** = foreign key · **UK** = unique.
- "nullable" in the comment = the column can be empty. Everything else is required.
- Every table has `id uuid PK` and `created_at`. Tables whose rows change also have `updated_at`.
- Enum columns are `varchar` with a `CHECK` on the allowed values (see [section 8](#8-enum-values)).
- Points are always `int` (never decimals).

**Relationship symbols:**

| Symbol | Meaning |
|---|---|
| `\|\|--o{` | one → zero or many |
| `\|\|--o\|` | one → zero or one |
| `\|o--o{` | zero or one → zero or many (optional parent) |

---

## 2. Overview (relationships only)

```mermaid
erDiagram
    users ||--o{ refresh_tokens : "logs in with"
    users ||--o{ email_tokens : "verifies / resets with"
    users ||--o{ gift_grants : "received"
    users ||--o{ verification_requests : "asks for badge"
    users ||--o{ payments : "buys points"
    users ||--o{ user_skills : "has"
    users ||--o{ user_links : "has"
    users ||--o{ services : "provides"
    users ||--o{ bookings : "books (receiver)"
    users ||--o{ bookings : "is booked (provider)"
    users ||--o{ wallet_transactions : "balance changes"
    users ||--o{ reviews : "writes / receives"
    users ||--o{ admin_actions : "admin did"
    categories ||--o{ user_skills : "groups"
    categories ||--o{ services : "groups"
    categories |o--o{ category_suggestions : "result of"
    category_suggestions |o--o{ user_skills : "suggested from"
    category_suggestions |o--o{ services : "suggested from"
    services ||--o{ bookings : "booked in"
    services ||--o{ reviews : "rated in"
    bookings ||--o{ booking_events : "history"
    bookings ||--o| disputes : "may have"
    bookings ||--o{ reviews : "max 2"
    bookings |o--o{ wallet_transactions : "moves points"
    point_packages ||--o{ payments : "sold in"
    payments |o--o| wallet_transactions : "adds points (PURCHASE)"
```

`settings` stands alone (key → value) and has no relations except `updated_by`.

---

## 3. Accounts

```mermaid
erDiagram
    users {
        uuid id PK
        varchar full_name "3-100"
        varchar email UK "lowercase"
        varchar phone UK "E.164, nullable until a Google user adds it"
        varchar password_hash "nullable (Google-only)"
        varchar google_id UK "nullable"
        varchar photo_url "nullable"
        varchar bio "max 500, nullable"
        varchar city "max 60, nullable"
        varchar language "ar | en"
        varchar role "USER | ADMIN"
        varchar status "ACTIVE | SUSPENDED"
        varchar suspended_reason "nullable"
        timestamptz suspended_at "nullable"
        timestamptz email_verified_at "nullable = not verified"
        timestamptz welcome_granted_at "nullable = not granted"
        timestamptz first_service_bonus_at "nullable = not granted"
        timestamptz verified_badge_at "nullable = no verified badge"
        timestamptz badge_bonus_granted_at "nullable = not granted"
        int points_available "CHECK >= 0"
        int points_held "CHECK >= 0"
        decimal rating_avg "0.00-5.00"
        int rating_count
        int completed_bookings_count "as provider"
        timestamptz last_login_at "nullable"
        timestamptz created_at
        timestamptz updated_at
    }
    refresh_tokens {
        uuid id PK
        uuid user_id FK
        varchar token_hash UK
        varchar user_agent "nullable"
        timestamptz expires_at "now + 30 days"
        timestamptz revoked_at "nullable"
        uuid replaced_by_id FK "nullable, next token after rotation"
        timestamptz created_at
    }
    email_tokens {
        uuid id PK
        uuid user_id FK
        varchar type "VERIFY_EMAIL | RESET_PASSWORD"
        varchar token_hash UK
        timestamptz expires_at "24h verify, 60 min reset"
        timestamptz used_at "nullable"
        timestamptz created_at
    }
    gift_grants {
        uuid id PK
        varchar type "WELCOME | FIRST_SERVICE"
        varchar phone "UK with type: one gift of each type per phone, forever"
        uuid user_id FK
        int points "amount at the time (150 / 80)"
        timestamptz created_at
    }
    user_links {
        uuid id PK
        uuid user_id FK
        varchar name "2-40"
        varchar url "https://"
        timestamptz created_at
        timestamptz updated_at
    }
    admin_actions {
        uuid id PK
        uuid admin_id FK
        varchar action "e.g. CATEGORY_UPDATED, USER_SUSPENDED"
        varchar target_type "e.g. category, user, review"
        uuid target_id
        jsonb details "before / after values, reason"
        timestamptz created_at
    }

    users ||--o{ refresh_tokens : "has"
    users ||--o{ email_tokens : "has"
    users ||--o{ gift_grants : "received"
    users ||--o{ user_links : "has"
    users ||--o{ admin_actions : "admin did"
```

---

## 4. Skills, Categories and Services

```mermaid
erDiagram
    categories {
        uuid id PK
        varchar name_ar UK
        varchar name_en UK
        varchar icon "nullable"
        int base_rate "session: points per 1h beginner"
        int base_points "deliverable: simple job"
        int min_points
        int max_points "CHECK >= min_points"
        bool is_active
        bool is_other "exactly one row true"
        int sort_order
        timestamptz created_at
        timestamptz updated_at
    }
    category_suggestions {
        uuid id PK
        varchar name "as first typed"
        varchar normalized_name UK
        int request_count
        varchar status "PENDING | APPROVED | MERGED | REJECTED"
        uuid result_category_id FK "nullable"
        uuid reviewed_by FK "nullable, admin"
        timestamptz reviewed_at "nullable"
        timestamptz created_at
        timestamptz updated_at
    }
    user_skills {
        uuid id PK
        uuid user_id FK
        varchar kind "OFFER | LEARN"
        uuid category_id FK
        varchar custom_name "only for Other, nullable"
        uuid suggestion_id FK "only for Other, nullable"
        timestamptz created_at
    }
    services {
        uuid id PK
        uuid provider_id FK
        uuid category_id FK
        varchar custom_category_name "only for Other, nullable"
        uuid suggestion_id FK "only for Other, nullable"
        varchar title "5-100"
        text description "20-2000"
        varchar type "SESSION | DELIVERABLE, never changes"
        int duration_minutes "session: 60|120, nullable"
        varchar level "session: BEGINNER|INTERMEDIATE|EXPERT, nullable"
        varchar mode "session: ONLINE|IN_PERSON|BOTH, nullable"
        int delivery_days "deliverable: 1-30, nullable"
        varchar complexity "deliverable: SIMPLE|MEDIUM|COMPLEX, nullable"
        int price_points
        int suggested_points
        varchar status "ACTIVE | PAUSED | ARCHIVED"
        varchar archived_reason "nullable"
        uuid archived_by FK "nullable, owner or admin"
        decimal rating_avg
        int rating_count
        int completed_count
        timestamptz created_at
        timestamptz updated_at
    }
    users {
        uuid id PK
    }

    users ||--o{ user_skills : "has"
    users ||--o{ services : "provides"
    categories ||--o{ user_skills : "groups"
    categories ||--o{ services : "groups"
    categories |o--o{ category_suggestions : "result of"
    category_suggestions |o--o{ user_skills : "suggested from"
    category_suggestions |o--o{ services : "suggested from"
```

---

## 5. Bookings, Disputes, Reviews and Points

```mermaid
erDiagram
    bookings {
        uuid id PK
        uuid service_id FK
        uuid receiver_id FK
        uuid provider_id FK "CHECK <> receiver_id"
        uuid category_id FK "snapshot"
        varchar service_title "snapshot"
        varchar service_type "snapshot"
        int duration_minutes "snapshot, nullable"
        int delivery_days "snapshot, nullable"
        int price_points "snapshot = P"
        varchar note "10-500"
        varchar status "PENDING|ACCEPTED|DECLINED|CANCELLED|DELIVERED|COMPLETED|DISPUTED|RESOLVED"
        timestamptz scheduled_at "session agreed date, nullable"
        timestamptz due_at "deliverable deadline, nullable"
        varchar delivery_note "optional, max 1000, nullable"
        jsonb delivery_links "optional, array of max 5 URLs"
        int change_requests_count "0-2"
        varchar last_change_request_note "nullable"
        varchar decline_reason "nullable"
        varchar cancelled_by "RECEIVER|PROVIDER|SYSTEM, nullable"
        varchar cancel_reason "nullable, EXPIRED for system"
        timestamptz expires_at "created + 48h"
        timestamptz auto_complete_at "delivered + 72h, nullable"
        timestamptz accepted_at "nullable"
        timestamptz delivered_at "nullable"
        timestamptz completed_at "nullable"
        timestamptz cancelled_at "nullable"
        timestamptz created_at
        timestamptz updated_at
    }
    booking_events {
        uuid id PK
        uuid booking_id FK
        varchar action "CREATED, ACCEPTED, SCHEDULE_SET..."
        varchar from_status "nullable for CREATED"
        varchar to_status
        uuid actor_id FK "nullable = system"
        varchar actor_role "RECEIVER|PROVIDER|SYSTEM|ADMIN"
        varchar note "nullable"
        timestamptz created_at
    }
    disputes {
        uuid id PK
        uuid booking_id FK, UK "one per booking"
        uuid opened_by FK "the receiver"
        varchar reason "PROVIDER_NO_SHOW|NOT_DELIVERED|POOR_QUALITY|NOT_AS_DESCRIBED|OTHER"
        text description "20-2000"
        jsonb receiver_images "array of max 5 URLs"
        text provider_response "nullable, once"
        jsonb provider_images "array of max 5 URLs"
        timestamptz provider_responded_at "nullable"
        varchar status "OPEN | RESOLVED"
        varchar decision "REFUND_RECEIVER|PAY_PROVIDER|SPLIT, nullable"
        int receiver_percent "0-100, nullable"
        varchar admin_note "nullable"
        uuid resolved_by FK "nullable, admin"
        timestamptz resolved_at "nullable"
        timestamptz created_at
        timestamptz updated_at
    }
    reviews {
        uuid id PK
        uuid booking_id FK
        uuid reviewer_id FK
        uuid reviewee_id FK
        uuid service_id FK
        varchar reviewer_role "RECEIVER | PROVIDER"
        smallint rating "1-5"
        varchar comment "max 500, nullable"
        bool is_hidden "admin only"
        timestamptz created_at
    }
    wallet_transactions {
        uuid id PK
        uuid user_id FK
        varchar type "WELCOME_BONUS, BOOKING_HOLD..."
        int available_change "+/-"
        int held_change "+/-"
        int available_after
        int held_after
        uuid booking_id FK "nullable"
        uuid payment_id FK, UK "nullable, PURCHASE only"
        varchar note "nullable"
        uuid created_by FK "nullable, admin"
        timestamptz created_at
    }
    services {
        uuid id PK
    }
    users {
        uuid id PK
    }

    services ||--o{ bookings : "booked in"
    users ||--o{ bookings : "receiver / provider"
    bookings ||--o{ booking_events : "history"
    bookings ||--o| disputes : "may have"
    bookings ||--o{ reviews : "max 2"
    services ||--o{ reviews : "rated in"
    users ||--o{ reviews : "writes / receives"
    users ||--o{ wallet_transactions : "balance changes"
    bookings |o--o{ wallet_transactions : "moves points"
```

---

## 6. Verified Badge and Buying Points

```mermaid
erDiagram
    verification_requests {
        uuid id PK
        uuid user_id FK
        jsonb links "array of 1-5 { name, url }"
        varchar note "max 500, nullable"
        varchar status "PENDING | APPROVED | REJECTED | REVOKED"
        varchar review_reason "required on reject, nullable"
        uuid reviewed_by FK "nullable, admin"
        timestamptz reviewed_at "nullable"
        varchar revoked_reason "nullable"
        uuid revoked_by FK "nullable, admin"
        timestamptz revoked_at "nullable"
        timestamptz created_at
        timestamptz updated_at
    }
    point_packages {
        uuid id PK
        varchar code UK "STARTER | GROWTH | SCALE ..."
        varchar name_ar
        varchar name_en
        int points "CHECK >= 1"
        int price_cents "CHECK >= 1, 2000 = 20.00"
        varchar currency "ISO, default USD"
        bool is_active
        int sort_order
        timestamptz created_at
        timestamptz updated_at
    }
    payments {
        uuid id PK
        uuid user_id FK
        uuid package_id FK
        int points "snapshot"
        int price_cents "snapshot"
        varchar currency "snapshot"
        varchar status "PENDING | PAID | FAILED | EXPIRED"
        varchar gateway "payment company name"
        varchar gateway_reference UK "nullable until the gateway gives it"
        varchar return_to "relative path only, nullable"
        timestamptz terms_accepted_at
        timestamptz expires_at "created + 60 min"
        timestamptz paid_at "nullable"
        timestamptz failed_at "nullable"
        varchar failure_reason "nullable"
        jsonb gateway_payload "last confirmation, no card data, nullable"
        timestamptz created_at
        timestamptz updated_at
    }
    users {
        uuid id PK
    }
    wallet_transactions {
        uuid id PK
    }

    users ||--o{ verification_requests : "asks for badge"
    users ||--o{ payments : "buys points"
    point_packages ||--o{ payments : "sold in"
    payments |o--o| wallet_transactions : "adds points (PURCHASE)"
```

---

## 7. Settings

```mermaid
erDiagram
    settings {
        varchar key PK "e.g. booking.auto_complete_hours"
        jsonb value "e.g. 72"
        varchar description
        uuid updated_by FK "nullable, admin"
        timestamptz updated_at
    }
```

All keys and defaults are listed in SRS section 18.

---

## 8. Enum Values

| Column | Values |
|---|---|
| `users.language` | `ar`, `en` |
| `users.role` | `USER`, `ADMIN` |
| `users.status` | `ACTIVE`, `SUSPENDED` |
| `email_tokens.type` | `VERIFY_EMAIL`, `RESET_PASSWORD` |
| `user_skills.kind` | `OFFER`, `LEARN` |
| `category_suggestions.status` | `PENDING`, `APPROVED`, `MERGED`, `REJECTED` |
| `services.type` | `SESSION`, `DELIVERABLE` |
| `services.level` | `BEGINNER`, `INTERMEDIATE`, `EXPERT` |
| `services.mode` | `ONLINE`, `IN_PERSON`, `BOTH` |
| `services.complexity` | `SIMPLE`, `MEDIUM`, `COMPLEX` |
| `services.status` | `ACTIVE`, `PAUSED`, `ARCHIVED` |
| `bookings.status` | `PENDING`, `ACCEPTED`, `DECLINED`, `CANCELLED`, `DELIVERED`, `COMPLETED`, `DISPUTED`, `RESOLVED` |
| `bookings.cancelled_by` | `RECEIVER`, `PROVIDER`, `SYSTEM` |
| `booking_events.actor_role` | `RECEIVER`, `PROVIDER`, `SYSTEM`, `ADMIN` |
| `disputes.reason` | `PROVIDER_NO_SHOW`, `NOT_DELIVERED`, `POOR_QUALITY`, `NOT_AS_DESCRIBED`, `OTHER` |
| `disputes.status` | `OPEN`, `RESOLVED` |
| `disputes.decision` | `REFUND_RECEIVER`, `PAY_PROVIDER`, `SPLIT` |
| `reviews.reviewer_role` | `RECEIVER`, `PROVIDER` |
| `gift_grants.type` | `WELCOME`, `FIRST_SERVICE` |
| `verification_requests.status` | `PENDING`, `APPROVED`, `REJECTED`, `REVOKED` |
| `payments.status` | `PENDING`, `PAID`, `FAILED`, `EXPIRED` |
| `wallet_transactions.type` | `WELCOME_BONUS`, `FIRST_SERVICE_BONUS`, `VERIFIED_BADGE_BONUS`, `PURCHASE`, `BOOKING_HOLD`, `BOOKING_REFUND`, `BOOKING_PAYMENT`, `BOOKING_EARNING`, `DISPUTE_REFUND`, `DISPUTE_EARNING`, `ADMIN_ADJUSTMENT` |

---

## 9. Constraints and Indexes (the important ones)

These rules protect the data even if the code has a bug.

| Table | Rule | Why (SRS) |
|---|---|---|
| `users` | `UNIQUE(email)`, `UNIQUE(phone)`, `UNIQUE(google_id)` | `AUTH-01`, `AUTH-06` |
| `users` | `CHECK(points_available >= 0 AND points_held >= 0)` | `WAL-R2` |
| `gift_grants` | `UNIQUE(type, phone)` | One welcome bonus and one first-service bonus per phone (3.5, 3.8) |
| `categories` | `CHECK(min_points <= max_points)`, partial unique index `WHERE is_other = true` | Only one "Other" (`CAT-03`) |
| `category_suggestions` | `UNIQUE(normalized_name)` | Group the same suggestion (6.3) |
| `user_skills` | `UNIQUE(user_id, kind, category_id, COALESCE(custom_name, ''))` | No duplicate skills (5.3) |
| `services` | Index on `(status, category_id)` and on `provider_id` | Fast search and "my services" |
| `services` | `CHECK` session columns set only when `type = 'SESSION'`, deliverable columns only when `type = 'DELIVERABLE'` | 7.2 |
| `bookings` | `CHECK(receiver_id <> provider_id)` | Can't book own service |
| `bookings` | Partial unique index on `(service_id, receiver_id) WHERE status IN ('PENDING','ACCEPTED','DELIVERED','DISPUTED')` | One open booking per service (`BOOK-16`) |
| `bookings` | Index on `(status, expires_at)` and `(status, auto_complete_at)` | Fast scheduled jobs (9.9) |
| `bookings` | Index on `receiver_id`, `provider_id` | "My bookings" lists |
| `disputes` | `UNIQUE(booking_id)` | One dispute per booking (`DISP-01`) |
| `reviews` | `UNIQUE(booking_id, reviewer_id)`, `CHECK(rating BETWEEN 1 AND 5)` | One review per side (`REV-01`) |
| `wallet_transactions` | Partial unique index on `(booking_id, type, user_id) WHERE booking_id IS NOT NULL` | Points never move twice (`WAL-R5`) |
| `wallet_transactions` | Partial unique index on `(user_id, type) WHERE type IN ('WELCOME_BONUS','FIRST_SERVICE_BONUS','VERIFIED_BADGE_BONUS')` | Each gift once per account (`WAL-R5`, 3.8) |
| `wallet_transactions` | `UNIQUE(payment_id)` (nullable) | One payment never adds points twice (`PAY-R4`) |
| `wallet_transactions` | Index on `(user_id, created_at DESC)` | Wallet history page |
| `verification_requests` | Partial unique index on `(user_id) WHERE status = 'PENDING'` | One pending badge request per member (`VER-02`) |
| `point_packages` | `UNIQUE(code)` | Stable package names |
| `payments` | `UNIQUE(gateway_reference)` (nullable), index on `(status, expires_at)` and `(user_id, created_at DESC)` | Find the payment from the webhook; expiry job; "my payments" (12.7) |

---

## 10. Snapshot Columns in `bookings`

`service_title`, `service_type`, `duration_minutes`, `delivery_days`, `category_id` and `price_points` are **copied from the service when the booking is created**. If the provider edits the service later, old bookings still show what was actually booked and at what price (SRS 2.5, `SRV-04`).
