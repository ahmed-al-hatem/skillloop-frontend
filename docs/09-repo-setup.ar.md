<div dir="rtl">

# 09 · إعداد الريبو (مرة وحدة)

[English](09-repo-setup.md) · **العربية**

بيعملها صاحب الريبو مرة وحدة. علّم على كل خطوة بتخلصها.

## 1. دعوة الزميل

- [ ] **Settings → Collaborators → Add people** واكتب اسم المستخدم تبعه على GitHub (صلاحية Write).
- [ ] بدّل `<teammate-username>` بـ `AGENTS.md` باسم المستخدم تبعه (بـ PR صغير).

## 2. حماية `dev` و`main`

اعمل `dev` من `main` وارفعه، وخلّيه الفرع الافتراضي (**Settings → General → Default branch**)، انعملت ✅ 2026-12-05.

**Settings → Branches → Add branch ruleset** (أو _branch protection rule_ القديمة)، ونفس القواعد على `dev` وعلى `main`:

منستخدم **حماية خفيفة** (`main` انعملت ✅ 2026-11-26، و`dev` ✅ 2026-12-05): بتمنع الأغلاط بدون ما تبطّئ الشغل اليومي.

- [x] Require a pull request before merging، وعدد الموافقات المطلوبة: **0**
- [x] Require status checks to pass، مع **`check`**، والفرع _مو_ لازم يكون محدّث
- [x] Block force pushes · Restrict deletions
- [x] Include administrators، يعني القواعد بتنطبق على صاحب الريبو كمان

بدك تشددها لاحقاً؟ خلّي عدد الموافقات **1** وعلّم على "Require branches to be up to date". مو هلق، لأنه مع شخصين كل PR رح يضل ناطر.

## 3. إعدادات الـ Merge

**Settings → General → Pull Requests:**

- [x] اسمح بـ **squash merging** (لـ PRs المهام على `dev`)، والرسالة الافتراضية: _Pull request title_
- [x] اسمح بـ **merge commits** (بس لـ PRs الإصدار من `dev` لـ `main`)، وشيل rebase merging
- [x] **Automatically delete head branches**، والفروع المحمية متل `dev` ما بتنحذف

## 4. الـ Labels

اعمل: `feature`، `bug`، `chore`، `docs`، `shared-ui`، `blocked`، وواحد لكل feature: `auth`، `profile`، `matching`، `exchanges`، `time-bank`، `reviews`.

## 5. لوحة المشروع

**Projects → New project → Board**، اربطها بالريبو، وخلّي الأعمدة:
**Todo ← In progress ← Review ← Done**.

- كل مهمة إلها issue (القالب: **Task**). ضيفها عاللوحة.
- نقل الكروت: لما تبلّش ← _In progress_، لما تفتح PR ← _Review_، بعد الـ merge ← _Done_ (فعّل الـ workflows الجاهزة "Item closed → Done" و"Pull request merged → Done").

## 6. أول المهام (اقتراح)

بعد ما ينعمل merge للـ scaffold، تقسّموا حسب الـ feature لحتى ما تلمسوا نفس الملفات:

| المطوّر A              | المطوّر B                      |
| --------------------- | ----------------------------- |
| `auth`                | `profile` / المهارات          |
| `exchanges` / الجلسات | `reviews`                     |
| `time-bank`           | `matching` (الواجهة الحقيقية) |

أي مكوّن مشترك (modal، select، avatar…) بيكون بـ PR صغير لحاله بـ label `shared-ui` أول.

</div>
