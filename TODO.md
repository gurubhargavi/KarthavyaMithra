# TODO - Premium Design System (No Layout Redesign)

## Plan (from current analysis)
1. **Home hero styling** (`client/src/pages/Home.jsx`)
   - Fix variable-based classes (`bg-background`, `text-text`, `bg-accent`, etc.) to use existing Tailwind color tokens from `tailwind.config.js` (`bg-brand-bg`, `text-brand-dark`, `bg-brand-accent/..`, etc.) so the premium system applies consistently.
   - Apply premium spacing consistency (20px radius, soft shadows, consistent padding) without moving sections.
   - Improve button styling (use `shadow-[var(--shadow-premium)]` / hover transitions, consistent rounded corners).

2. **Navbar styling alignment** (check `client/src/components/Navbar.jsx`)
   - Ensure it uses brand tokens consistently and matches card/button radius/shadow rules.

## Execution tracking
- [ ] Step 1: Update `Home.jsx` hero styling tokens + premium card/button polish.
- [ ] Step 2: Inspect `Navbar.jsx` and align styling tokens (if needed).
- [ ] Step 3: Run lint/build (if project has scripts) to ensure no runtime/style errors.

