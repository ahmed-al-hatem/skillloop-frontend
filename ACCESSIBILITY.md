# Accessibility

**English** · [العربية](ACCESSIBILITY.ar.md)

SkillLoop should be usable by everyone, including people who use a keyboard, a screen reader or magnification. We work towards [WCAG 2.2](https://www.w3.org/TR/WCAG22/) level AA. The app has not had a formal audit, so we do not claim that it conforms.

## What is supported

- **Language and direction:** pages are marked as Arabic and right-to-left, and layouts follow that direction.
- **Keyboard:** the focused element has a visible outline in both themes. Dialogs keep focus inside, close with Esc when no action is pending, and return focus to where it was.
- **Screen readers:** form errors are linked to their fields, and notifications that appear on screen are announced.
- **Motion:** animations are turned off or shortened when the system asks for reduced motion.
- **Color:** light and dark themes are available. White on the brand purple is about 5.4:1, above the AA minimum of 4.5:1 for normal text.

## Test results

The [Lighthouse audit of 3 December 2026](docs/qa/lighthouse-2026-12-03.md) covered 36 URLs on mobile. In the baseline run on the deployed app, accessibility scores ranged from 96 to 100, and most pages scored 100. A separate local run scored the Sham Cash transfer page 89, and the issues it reported were then fixed.

Lighthouse is automated and finds only some problems. A high score does not mean that a page is accessible.

## Known gaps

- There is no "skip to content" link, so keyboard users have to pass through the header on every page.
- CI has no automated accessibility checks.
- There is no recorded test of the full app with a screen reader.
- The interface is available in Arabic only.

## Report a barrier

Open an [issue](https://github.com/ahmed-al-hatem/skillloop-frontend/issues/new) in Arabic or English and include the page, what you were trying to do, what got in the way, and your browser and assistive technology. Leave out personal information, because issues are public.

## Checklist for contributors

- [ ] Everything works with the keyboard alone, in a logical order, with visible focus
- [ ] Buttons, links and fields have a clear accessible name, and icon-only buttons have an `aria-label`
- [ ] Images have useful `alt` text, or an empty `alt` if they are decorative
- [ ] Headings follow the page structure without skipping levels
- [ ] Color is not the only way information is shown, and contrast holds in both themes
- [ ] Error messages are linked to their fields
- [ ] Animation respects `prefers-reduced-motion`
- [ ] The page works at 200% zoom and on a narrow screen

Use the shared components in `src/shared/components/ui/` where possible, because they already handle focus and labels. Confirmation dialogs and toasts are covered in [Conventions](docs/07-conventions.md#accessibility).
