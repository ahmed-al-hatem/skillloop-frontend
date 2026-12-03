# 07 · Conventions

**English** · [العربية](07-conventions.ar.md)

Formatting is automatic (Prettier + EditorConfig, format on save). These are the things tools can't decide for you.

## Naming

| Thing                 | Style                    | Example                                |
| --------------------- | ------------------------ | -------------------------------------- |
| Component file + name | PascalCase               | `ServiceCard.tsx` → `ServiceCard`      |
| Props type            | `<Component>Props`       | `ServiceCardProps`                     |
| Hook                  | `useX`, camelCase        | `useServices`                          |
| Other files           | kebab-case + role suffix | `service.schema.ts`, `services.api.ts` |
| Feature folder        | kebab-case               | `admin-members/`                       |
| Zod schema / type     | `XSchema` / `X`          | `MatchSchema` / `Match`                |
| Constants             | UPPER_SNAKE_CASE         | `ROUTES`, `QUERY_STALE_TIME`           |

- **Named exports only** (`export function X`), no `export default`.
- One component per file (small private helpers in the same file are fine).

## TypeScript & data

- Types come from Zod: `export type Match = z.infer<typeof MatchSchema>`. Don't write the same type by hand.
- No `any`. If you really don't know the type, use `unknown` and parse it.
- Server data lives in TanStack Query — don't copy it into `useState`.
- Query keys: one object per feature (`servicesKeys`) in `features/<f>/api/<f>.queries.ts`.

## Forms

react-hook-form + Zod:

```tsx
const form = useForm<LoginInput>({ resolver: zodResolver(LoginInputSchema) });

<Input id="email" {...form.register('email')} error={form.formState.errors.email?.message} />;
```

Show server validation errors (`VALIDATION_ERROR`, 400) from `ApiRequestError.fieldErrors` with `form.setError(field, …)`.

## Styling

- **Tailwind only**, combined with `cn()`: `cn('p-4', isActive && 'bg-accent')`.
- Use **tokens**, never raw colors: `bg-primary`, `text-muted-foreground`, `border-border`, `bg-card`, `text-destructive`. Tokens live in `src/styles/index.css` and come from the brand palette — see [design/README.md](../design/README.md).
- No inline `style={{}}`, no CSS modules.

## RTL (Arabic first)

The app is `dir="rtl"`. Use **logical** classes so it also works in LTR:

| ❌ Don't             | ✅ Do               |
| -------------------- | ------------------- |
| `ml-2` / `mr-2`      | `ms-2` / `me-2`     |
| `pl-4` / `pr-4`      | `ps-4` / `pe-4`     |
| `left-0` / `right-0` | `start-0` / `end-0` |
| `text-left`          | `text-start`        |
| `rounded-l-md`       | `rounded-s-md`      |

Icons that point a direction (arrows, chevrons) need `rtl:rotate-180`.

## UI states

Every screen that loads data handles: **loading** (`Spinner`) · **error** (`ErrorState` with retry) · **empty** (`EmptyState`).

## shadcn/ui (optional)

`components.json` is ready and our tokens use shadcn names, so:

```bash
npx shadcn@latest add dialog
```

puts the component in `src/shared/components/ui/`. Rename the file to PascalCase (`Dialog.tsx`) and open it as its own small PR. Check that a component doesn't already exist first.

## Text

UI text is Arabic for now, written directly in components. If we add i18n later we'll extract it — don't build an i18n system before it's decided.

## Header icons

- The shared theme toggle shows `moon.svg` in light mode and `sun.svg` in dark mode. Its accessible label describes the theme it switches to.
- The site header shows `bell.svg` for signed-in members. Set `SiteHeader`'s `hasUnreadNotifications` prop from an unread status to show `bell_n.svg` and announce unread notifications in the link's accessible label. With the current placeholder notifications page, the header defaults to the plain bell.
- The desktop header and mobile menu use the same icon rules.

## Feedback & confirmations

Pick the **least friction that still protects the user**. The more it costs to undo, the more friction.

| Level           | When                                                    | Pattern                                                                                    |
| --------------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Reversible      | The action can be undone (deactivate, hide, pause)      | Do it at once, then a toast with a **«تراجع»** action (7 s)                                |
| Medium          | Hard or impossible to undo, small blast radius          | `ConfirmDialog` with `risk="medium"`                                                       |
| High            | Irreversible or affects other people (suspend, archive) | `ConfirmDialog` with `risk="high"`: a `reason` plus `confirmWord` or `acknowledge`         |
| Unsaved changes | A form modal or page holds edits                        | Modal: `useDiscardGuard` + `DiscardChangesDialog`. Route change: `useUnsavedChangesPrompt` |
| Logout          | Always                                                  | Medium confirm (it can lose unsaved work); cancel says «البقاء في الحساب»                  |

### Microcopy

- No vague buttons: never «نعم / لا / حسناً / موافق / OK / Cancel».
- The confirm button names the action and its result: «حذف المهارة», «أرشفة الخدمة», «إزالة الصورة». Not «حذف» or «تأكيد».
- Keep «إلغاء» (the default cancel) only when it is unambiguous. Otherwise say what happens: «متابعة التعديل», «البقاء في الحساب», «إبقاؤه مفعّلاً». Don't use «تراجع» on a cancel button: it is the toast's undo action.
- Each dialog says the consequence in **one short sentence** (`description` or `effect`).
- `pendingLabel` is a present-tense phrase ending with «…»: «جارٍ الحذف…».
- Destructive actions (delete, remove, archive, discard, suspend) use `confirmVariant="destructive"`. `risk="high"` sets it for you.

### Toasts

```tsx
const toast = useToast();
toast.success('حُذفت المهارة', { description: '«تصميم» لم تعد في ملفك.' });
toast.success('تم إلغاء تفعيل «ويب»', { action: { label: 'تراجع', onClick: undo } });
```

- Auto-hide after **4.5 s**; **7 s** when the toast has an action. Don't set `duration` unless you must.
- At most **3** on screen; the oldest is dropped.
- The timer **pauses on hover** and while focus is inside the toast.
- The same variant and title replaces the toast on screen instead of stacking.
- Screen readers hear them through `aria-live` regions (`polite` for success and info, `assertive` for errors).
- A toast confirms what happened in the past tense («حُذفت المهارة»). An error says what did not change and what to do.

### `useConfirm()`

For a one-off confirm without keeping dialog state. It resolves `true` only if the user confirmed and `onConfirm` succeeded.

```tsx
const confirm = useConfirm();

const ok = await confirm({
  risk: 'medium',
  title: 'حذف «تصميم شعار»؟',
  description: 'لن تظهر في ملفك بعد الآن.',
  confirmVariant: 'destructive',
  confirmLabel: 'حذف المهارة',
  pendingLabel: 'جارٍ الحذف…',
  onConfirm: () => deleteSkill.mutateAsync(id), // shows the spinner; if it rejects the dialog stays open to retry
});
```

### Accessibility

- `ConfirmDialog` renders an `alertdialog`: Esc closes it, the backdrop does not.
- Focus starts on **Cancel**, even when there are fields, so Enter never confirms by accident.
- When the dialog closes, focus returns to the element that opened it.
- While pending, the dialog stays open and Esc, cancel and the fields are blocked.
- Motion (dialog, toast progress bar) is turned off under `prefers-reduced-motion`.
