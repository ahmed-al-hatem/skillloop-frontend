# 03 · Git workflow

**English** · [العربية](03-git-workflow.ar.md)

> Using Claude Code or Codex? You don't need to memorize this: `/start-task 12` and `/finish-task` do it for you. See [08 · AI assistants](08-ai-assistants.md).

## The model

- Two branches live forever, both **protected**: nobody pushes to them directly.
  - `dev` — where work is merged. It is the default branch, so new PRs target it.
  - `main` — **production**. Each push to it builds the Docker image. It only takes release PRs from `dev`.
- Every task = **one issue** → **one short branch** from `dev` → **one PR to `dev`**.
- Task PRs are merged with **Squash and merge**, then the branch is deleted.

## Branch names

`<type>/<issue>-<short-name>` — lowercase, kebab-case, 2–4 words.

| Type        | For                         | Example                          |
| ----------- | --------------------------- | -------------------------------- |
| `feat/`     | new functionality           | `feat/12-matching-list`          |
| `fix/`      | bug                         | `fix/18-login-error-message`     |
| `chore/`    | tooling, deps, config       | `chore/3-add-msw-exchanges`      |
| `docs/`     | documentation only          | `docs/7-api-contract-auth`       |
| `refactor/` | restructure, same behaviour | `refactor/21-split-profile-form` |

## Commit messages (Conventional Commits)

```
feat(matching): add partner card
fix(auth): show server error on login
chore: add msw handlers for exchanges
docs: describe wallet endpoints
```

`type(scope): what, in imperative, lowercase`. The scope is the feature folder name.

## One task, start to finish

```bash
# 1. Start from an up-to-date dev
git switch dev
git pull

# 2. Open a branch for the task
git switch -c feat/12-matching-list

# 3. Work and commit in small steps
git add .
git commit -m "feat(matching): add suggestions list"

# 4. Before the PR: bring in the latest dev and solve conflicts on YOUR branch
git fetch origin
git merge origin/dev
npm run check

# 5. Push and open the PR
git push -u origin feat/12-matching-list
gh pr create --base dev --fill   # or open it on GitHub; fill the template, "Closes #12"
```

Then your teammate reviews → you **Squash and merge** on GitHub → delete the branch → back to step 1.

## Preview links (Vercel)

Vercel builds the app on **mock data** (`VITE_USE_MOCKS=true`, no backend) for every push:

- **`dev`** always has the same link: `https://skillloop-frontend-git-dev-ahmed-al-hatems-projects.vercel.app`
- **Each PR** gets its own link, posted by the Vercel bot in the PR. Try the change there before you review it.

Settings live in `vercel.json` (app routes load `index.html`, same security headers as `docker/nginx.conf`) and in the Vercel project (`VITE_USE_MOCKS`). The links are protected by Vercel: open them while signed in to a Vercel account with access to the project. Production still comes only from `main`'s Docker image.

## Releasing to production

When `dev` is ready to go live:

1. Open a PR from `dev` to `main`: `gh pr create --base main --head dev --title "release: <date or summary>"`.
2. Wait for `check` to pass.
3. Merge it with **Create a merge commit** — never squash. A squashed release makes `main` and `dev` drift apart, and every next release conflicts.
4. The push to `main` builds the new Docker image.

**Hotfix** (production is broken and `dev` isn't ready): branch from `main` (`fix/<issue>-…`), PR to `main`, then right after open a PR from `main` to `dev` (merge commit) so the fix isn't lost in the next release.

## Golden rules

- Keep PRs **small** (≈ under 400 lines) so they get reviewed fast.
- **Don't work on the same file at the same time.** If you must, talk first.
- If a branch lives more than a day, run `git merge origin/dev` **every day**.
- Never commit `.env` — only `.env.example`.
- Never `git push --force`. Never rewrite history that is already pushed.
- Merge, don't rebase (simpler and safer for a two-person team).

## Resolving a conflict

1. `git merge origin/dev` reports `CONFLICT in <file>`.
2. Open the file in VS Code — choose **Accept Current / Incoming / Both** for each block. Keep both sides when both are needed (common in `router.tsx`: keep both spread lines).
3. `npm run check`, then:
   ```bash
   git add <file>
   git commit        # finishes the merge
   ```
4. Unsure whose change is right? **Ask your teammate** before committing.
5. Want to cancel and start over? `git merge --abort`.
