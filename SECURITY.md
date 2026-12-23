# Security policy

**English** · [العربية](SECURITY.ar.md)

## Supported version

Only the version running at [skillloop.justfortesting.ovh](https://skillloop.justfortesting.ovh/), built from the `main` branch, receives security fixes. There are no maintained older releases.

## Report a vulnerability

**Do not describe a vulnerability in a public issue, pull request or discussion.**

Use GitHub's private form: **[Report a vulnerability](https://github.com/ahmed-al-hatem/skillloop-frontend/security/advisories/new)**. If the form is not available, open an issue that only asks for a private contact, without any details.

Please include:

- the affected page, file or commit
- the steps to reproduce, or a small proof of concept
- what an attacker could do with it

The maintainers will discuss the report with you in the private advisory, and credit you when a fix is published unless you prefer otherwise. SkillLoop is a small team project, so there is no guaranteed response time and no paid bounty.

## Scope

| Where the problem is                                            | Where to report it                                                       |
| --------------------------------------------------------------- | ------------------------------------------------------------------------ |
| This web app, its Docker image, nginx or GitHub Actions setup   | Here                                                                     |
| API, database, permissions or points calculations on the server | [Backend repository](https://github.com/MoussabAlhussien2614/Skill-loop) |
| A third-party package                                           | The package's maintainers, and here if this app is affected              |

The sample accounts in the mock data are public on purpose and exist only in the browser. They are not a vulnerability.

## Testing safely

Test on a [local copy](README.md#quick-start) or the [demo](https://skillloop-dev-projects.vercel.app/), which uses sample data. On the live app, use only your own account. Don't access other people's data, run denial-of-service tests, or use social engineering.

## How the app handles security

- **Sessions:** the access token is kept in memory only. The refresh token is stored in `localStorage` so a session survives a reload, and it is replaced on every refresh. A cross-site scripting (XSS) flaw could therefore expose it, so reports of XSS are especially useful.
- **Permissions:** the server decides what each user may do. Hiding admin pages in the interface is not a security boundary.
- **HTTP headers:** the production server sends HSTS, `X-Content-Type-Options` and `Referrer-Policy`, and blocks other sites from framing the app.
- **Secrets:** every `VITE_` variable ends up in the public JavaScript bundle, so none may contain a secret. `.env` is never committed.
