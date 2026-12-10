# Defect: Accessibility barriers on the product listing page

**Severity:** Critical (`image-alt`, `label`) and serious (`color-contrast`, `html-has-lang`).

## Steps to reproduce
1. Run from the repository root:
   ```bash
   npm test --workspace=exercises/exercise-5/starter
   ```
2. Review the axe-core violations printed in the terminal.

## Expected behaviour
Text meets WCAG AA contrast requirements, the page declares its language, product images have meaningful alternatives, and checkboxes have accessible labels.

## Actual behaviour
The original scan reported four failing rules:
- Insufficient contrast in headings, product details, badges and footer.
- Missing language attribute on `<html>`.
- Two product images without alternative text.
- Two checkboxes without associated labels.

## Fix applied
- Added `lang="en"` to `<html>`.
- Darkened body text and badge backgrounds; changed badge and footer text to white.
- Added `alt` attributes to both product images.
- Wrapped each checkbox and its description in a `<label>`.

**Verification:** Rerun the tests to confirm resolution. The current image alternatives ("product 1 description" and "product 2 description") should be replaced with meaningful product descriptions.
