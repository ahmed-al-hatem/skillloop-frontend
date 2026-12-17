<picture>
  <source media="(prefers-color-scheme: dark)" srcset="src/shared/assets/brand/logo-on-dark.svg" />
  <img src="src/shared/assets/brand/logo-on-light.svg" alt="SkillLoop" width="200" />
</picture>

# SkillLoop Frontend

**English** · [العربية](README.ar.md)

SkillLoop is an Arabic-first, right-to-left skill exchange platform. Members offer services, book other members' services with **points**, and review each other after the exchange. This repository contains the web app for members and the admin dashboard.

## Live environments

| Environment | What it uses                                                                                                          | Link                                                            |
| ----------- | --------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| Production  | Real SkillLoop API under `/api/v1` and live data                                                                      | [Open production](https://skillloop.justfortesting.ovh/)        |
| Preview     | Vercel deployment with sample data served by Mock Service Worker (MSW). MSW handles mock API requests in the browser. | [Open mock preview](https://skillloop-dev-projects.vercel.app/) |

## Quick start

Install Git and **Node.js 22 or newer**, then run the following commands.

```bash
git clone https://github.com/ahmed-al-hatem/skillloop-frontend.git
cd skillloop-frontend
npm ci
cp .env.example .env
npm run dev
```

On PowerShell, use `Copy-Item .env.example .env` for the copy step. Open [http://localhost:5173](http://localhost:5173) or the URL printed by Vite.

| Local mode | Settings in `.env`                                                                                                    |
| ---------- | --------------------------------------------------------------------------------------------------------------------- |
| Mock API   | The copied defaults use MSW with no backend URL. Set `VITE_USE_MOCKS=true` to force mocks.                            |
| Real API   | Set `VITE_USE_MOCKS=false` and point `VITE_API_URL` at a running backend, for example `http://localhost:3000/api/v1`. |

Restart Vite after editing `.env`. Keep your local settings out of Git. See [Getting started](docs/01-getting-started.md) for configuration details.

## Stack and project layout

**React · TypeScript · Vite · Tailwind CSS · React Router · TanStack Query · Axios · Zod · React Hook Form · MSW · Vitest**

- `src/app/` assembles routes, layouts, and providers.
- `src/features/` contains member-facing features, and `src/admin-features/` contains the admin dashboard.
- `src/shared/` contains reusable UI and the API client. Feature API functions validate responses with Zod.

## Contributing

| Command         | Purpose                                                                      |
| --------------- | ---------------------------------------------------------------------------- |
| `npm run dev`   | Start the Vite development server                                            |
| `npm run check` | Run linting, type checking, formatting checks, and a build before committing |
| `npm run test`  | Run the Vitest suite                                                         |
| `npm run build` | Build the app into `dist/`                                                   |

Start from the latest `dev`, create an issue-linked branch, and open a pull request into `dev`. CI runs the quality checks and test suite. Production releases go from `dev` to `main` through a pull request with a merge commit. The resulting push to `main` builds and publishes the Docker image. See the [Git workflow](docs/03-git-workflow.md) and [repository rules](AGENTS.md).

## Team

The frontend is built by two developers who review each other's pull requests:

- **Ahmed Al-Hatem** ([@ahmed-al-hatem](https://github.com/ahmed-al-hatem)), frontend developer
- **Zeina Kallaji** ([@Zeina-Kallaji](https://github.com/Zeina-Kallaji)), frontend developer

The backend API and the Figma designs are made by other members of the SkillLoop team. Links to both are under [References](#references).

## References

- [Backend repository](https://github.com/MoussabAlhussien2614/Skill-loop)
- [OpenAPI contract](docs/back-docs/openapi.yaml), copied from the backend repository
- [Figma designs](https://www.figma.com/design/VZVwajDPZQJWJ3p6yUNlCP/SKILL-LOOP-%7C-team-8?node-id=0-1&t=8JKFdg3SZqsHtFi6-1)
- [Frontend documentation](docs/README.md), including architecture, MSW, and code review
