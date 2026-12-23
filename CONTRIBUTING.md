# Contributing to SkillLoop

**English** · [العربية](CONTRIBUTING.ar.md)

Thanks for helping. This guide covers what you need to get a change merged.

## Before you start

- **Bugs:** open an [issue](https://github.com/ahmed-al-hatem/skillloop-frontend/issues) with the steps to reproduce, what you expected, what happened, and your browser. Add a screenshot if it is visual.
- **Features and larger changes:** open an issue first and wait for a reply. Screens are built from the team's Figma designs, so new UI needs a design before code.
- **API changes:** the API belongs to the [backend repository](https://github.com/MoussabAlhussien2614/Skill-loop). This app uses only endpoints that exist in [`openapi.yaml`](docs/back-docs/openapi.yaml).
- **Vulnerabilities:** do not open a public issue. Follow the [security policy](SECURITY.md).

## Set up

Follow the [quick start](README.md#quick-start). The app runs on sample data, so you don't need a backend. If you don't have write access, fork the repository and clone your fork.

## Make a change

1. Create a branch from the latest `dev`, named `<type>/<issue>-<short-name>`, such as `fix/18-login-error-message`. The types are `feat`, `fix`, `chore`, `docs` and `refactor`.
2. Keep the change to one topic, ideally under 400 lines.
3. Commit using [Conventional Commits](https://www.conventionalcommits.org/), such as `fix(auth): show server error on login`.
4. Run the same checks as CI:

   ```bash
   npm run check
   npm run test
   ```

5. Open a pull request **into `dev`**, fill in the template, and include `Closes #<issue>`. Add screenshots for UI changes.

The other frontend developer reviews the pull request. Once CI passes and the review is done, it is squash-merged. `main` is production and accepts only release pull requests and hotfixes.

## Code rules

ESLint enforces the import boundaries. These are the rules that come up most in review:

- Import another feature only through its `index.ts`. `src/shared/` never imports from a feature.
- Define API types as Zod schemas and validate every response.
- Use Tailwind with the design tokens, and logical classes (`ms-`, `pe-`, `text-start`) so right-to-left layouts work.
- Handle loading, error and empty states in every data view.
- Check keyboard use, both themes and a narrow screen. See the [accessibility checklist](ACCESSIBILITY.md#checklist-for-contributors).
- Use npm only, and mention any new dependency in the pull request.
- Update both the English `.md` and the Arabic `.ar.md` when you change a document.

Details are in [Project structure](docs/02-project-structure.md), [Conventions](docs/07-conventions.md) and [Git workflow](docs/03-git-workflow.md). If you use an AI coding assistant, its rules are in [`AGENTS.md`](AGENTS.md).

## License

The project is not open source, and [all rights are reserved](README.md#license). By contributing, you allow the SkillLoop team to use, change and distribute your contribution as part of the project.
