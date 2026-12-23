<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="src/shared/assets/brand/logo-on-dark.svg" />
  <img src="src/shared/assets/brand/logo-on-light.svg" alt="SkillLoop" width="240" />
</picture>

<h1>SkillLoop Frontend</h1>

An Arabic-first platform where people trade skills using points instead of money.

[![CI](https://github.com/ahmed-al-hatem/skillloop-frontend/actions/workflows/ci.yml/badge.svg?branch=dev)](https://github.com/ahmed-al-hatem/skillloop-frontend/actions/workflows/ci.yml)
[![React version](https://img.shields.io/github/package-json/dependency-version/ahmed-al-hatem/skillloop-frontend/react)](package.json)
[![TypeScript version](https://img.shields.io/github/package-json/dependency-version/ahmed-al-hatem/skillloop-frontend/dev/typescript)](package.json)
[![Vite version](https://img.shields.io/github/package-json/dependency-version/ahmed-al-hatem/skillloop-frontend/dev/vite)](package.json)

**English** · [العربية](README.ar.md)

[Live app](https://skillloop.justfortesting.ovh/) · [Demo with sample data](https://skillloop-dev-projects.vercel.app/) · [Documentation](docs/README.md)

</div>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/home-dark.webp" />
  <img src="docs/images/home-light.webp" alt="SkillLoop home page in Arabic, with a skill search box and an illustration of two students at a laptop" />
</picture>

## About

Members offer services, book other members' services with **points**, and review each other afterwards. Points are held when a booking is made and reach the provider only when the work is confirmed. If something goes wrong, either side can follow the dispute until an admin decides it.

This repository contains the web app for members and the admin dashboard. The API is developed in a [separate repository](https://github.com/MoussabAlhussien2614/Skill-loop).

## Screenshots

|                                        Browse skills                                        |                                             Bookings                                             |
| :-----------------------------------------------------------------------------------------: | :----------------------------------------------------------------------------------------------: |
|   ![Skills page with search, category filters and service cards](docs/images/skills.webp)   | ![Bookings page with status filters and the progress of each booking](docs/images/bookings.webp) |
|                                         **Wallet**                                          |                                        **Admin disputes**                                        |
| ![Wallet page with available points, held points and transactions](docs/images/wallet.webp) |          ![Admin table of open disputes, oldest first](docs/images/admin-disputes.webp)          |

<details>
<summary>Mobile</summary>

<p align="center">
  <img src="docs/images/mobile-home.webp" alt="Home page on a phone" width="280" />
  &nbsp;&nbsp;
  <img src="docs/images/mobile-skills.webp" alt="Skills page on a phone" width="280" />
</p>

</details>

All screenshots show sample data.

## Features

**Members**

- Search services by keyword, category and type (live session or digital product)
- Book with points and follow each booking from request to completion
- See available and held points, with a full transaction history
- Buy point packages. Payments are simulated and no real money is charged
- Open and answer disputes, leave reviews, and receive notifications

**Admins**

- Overview of platform activity
- Manage members, services, bookings, categories and point packages
- Decide disputes, review verification requests, and see purchase history

The interface is right-to-left, works on phones and desktops, and has light and dark themes.

## Quick start

You need Git and **Node.js 22 or newer**.

```bash
git clone https://github.com/ahmed-al-hatem/skillloop-frontend.git
cd skillloop-frontend
npm ci
cp .env.example .env
npm run dev
```

In PowerShell, use `Copy-Item .env.example .env` for the copy step. Then open [http://localhost:5173](http://localhost:5173).

No backend is needed: by default, [Mock Service Worker](https://mswjs.io/) (MSW) answers API requests in the browser. The sample accounts are in [`auth.data.ts`](src/features/auth/mocks/auth.data.ts).

To use a real backend, edit `.env` and restart Vite:

| Variable         | Value                                               |
| ---------------- | --------------------------------------------------- |
| `VITE_USE_MOCKS` | `false`                                             |
| `VITE_API_URL`   | Backend URL, such as `http://localhost:3000/api/v1` |

See [Getting started](docs/01-getting-started.md) for all the options.

## Commands

| Command          | Purpose                                      |
| ---------------- | -------------------------------------------- |
| `npm run dev`    | Start the development server                 |
| `npm run check`  | Lint, type check, check formatting and build |
| `npm run test`   | Run the Vitest suite                         |
| `npm run format` | Fix formatting                               |
| `npm run build`  | Build the app into `dist/`                   |

## Project structure

```text
src/
├── app/              Router, providers and layouts
├── features/         Member features (auth, bookings, services, wallet, …)
├── admin-features/   Admin dashboard, organized the same way
├── shared/           Reusable UI, hooks and the API client
└── mocks/            Sample data and MSW setup
```

Built with React, TypeScript, Vite, Tailwind CSS, React Router, TanStack Query, React Hook Form and Zod, which validates every API response. [Project structure](docs/02-project-structure.md) explains the architecture rules, and [`openapi.yaml`](docs/back-docs/openapi.yaml) is the API contract.

## Deployment

| Environment | Source | Data        | How it is published                                                     |
| ----------- | ------ | ----------- | ----------------------------------------------------------------------- |
| Production  | `main` | Real API    | GitHub Actions builds a Docker image and pushes it to GitHub's registry |
| Demo        | `dev`  | Sample data | Vercel builds every push                                                |

## Contributing

Read the [contributing guide](CONTRIBUTING.md) before opening a pull request. Report bugs in [Issues](https://github.com/ahmed-al-hatem/skillloop-frontend/issues).

- **Security:** report vulnerabilities privately, as described in the [security policy](SECURITY.md).
- **Accessibility:** current support and known gaps are in the [accessibility statement](ACCESSIBILITY.md).

## Team

The frontend is built by two developers who review each other's pull requests:

- **Ahmed Al-Hatem** ([@ahmed-al-hatem](https://github.com/ahmed-al-hatem)), frontend developer
- **Zeina Kallaji** ([@Zeina-Kallaji](https://github.com/Zeina-Kallaji)), frontend developer

The [backend API](https://github.com/MoussabAlhussien2614/Skill-loop) and the [Figma designs](https://www.figma.com/design/VZVwajDPZQJWJ3p6yUNlCP/SKILL-LOOP-%7C-team-8?node-id=0-1&t=8JKFdg3SZqsHtFi6-1) are made by other members of the SkillLoop team.

## License

© 2026 SkillLoop contributors. All rights reserved.

This project has no open-source license. You may view and fork it on GitHub, and run it locally to contribute or to look for security problems. Any other use, including copying, publishing or selling the code, needs written permission from the team.
