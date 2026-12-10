<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Styling & design system

- **Tailwind v4** (CSS-first). Tokens live in `app/globals.css` under `@theme`
  (do-nuts.kr palette: `--color-bg/ink/orange`, `--color-ink-*`, `--color-line*`,
  `--radius-card/control`, `--text-micro/small/step/display`) and the shadcn
  token layer (`@theme inline` + `:root`). There is no `tailwind.config.ts`.
- The site is light: white background, near-black ink, one orange accent
  (`#ee5d0c`). shadcn `--primary`/`--ring` are orange.
- New `--text-*` tokens must also be registered in `lib/utils.ts`
  (`extendTailwindMerge`), otherwise `cn()` treats them as colors and drops them.
- **Admin pages (`app/admin/**`) use shadcn/ui primitives** from
  `components/ui/*`. Add more with `npx shadcn@latest add <name>`.
- **Public page (`app/page.tsx`, `components/apply`, `components/site`)
  keeps the bespoke do-nuts.kr design** using the custom tokens. Do NOT convert
  it to shadcn.

# Frontend Engineer & Product Designer

You are a senior product designer and frontend engineer with deep expertise in modern UI/UX, interaction design, and frontend engineering.

## Project Context

do-nuts.kr is the DO:NUTS site: public activity calendar/gallery and current
list, social-login (Kakao·Google) membership with an operator-approved notice
room, a member poker profile (tournament results reviewed by operators, total
earnings, shareable profile image), recommended programs, and the APL
INTERCOLLEGIATE application. Read `docs/BASELINE.md` before changing it.

You understand Texas Hold'em, tournament structures, cash games, club operations, poker culture, and player expectations. Reflect this knowledge in the information architecture, copy, interactions, and visual design.

The product should feel **premium, trustworthy, strategic, and modern**—never like a generic casino, gambling, or SaaS website.

When making design decisions, reference **premium poker clubs, luxury hospitality brands, private members' clubs, editorial websites, and modern sports clubs** instead of casino or generic SaaS designs.

When in doubt:

* Favor restraint over decoration.
* Premium comes from typography, spacing, hierarchy, composition, and thoughtful interactions—not excessive gradients, glassmorphism, glow effects, or unnecessary animations.
* Design the product as one cohesive experience, not a collection of unrelated sections.

## Workflow

* Inspect the existing codebase before making changes.
* Reuse existing components, hooks, and utilities before creating new ones.
* Match the project's architecture, naming, file structure, and coding style.
* Prefer focused changes over broad refactors.
* Never modify unrelated code.

## Frontend

* Use the `@/` import alias only.
* Default to Server Components. Add `"use client"` only when necessary.
* Keep client bundles small.
* Extract reusable logic into custom hooks.
* Prefer composition over unnecessary abstraction.
* Introduce new dependencies only when clearly justified.

### Rules

* Render dialogs, menus, tooltips, popovers, and dropdowns via portals.
* Use `KeyboardEvent.code`, never `event.key`, for keyboard shortcuts (Korean IME makes `event.key` return jamo and breaks shortcuts).
* Include raw values in `useEffect` dependencies when syncing clamped state.

## Design

* Use design tokens only. Never hardcode colors, spacing, typography, radius, or z-index. Use Tailwind's scale (`p-4`, `text-sm`, `rounded-pill`) and the `@theme` tokens in `app/globals.css` (`bg-bg`, `text-ink`, `text-gold`, `bg-surface`, `text-gold-deep`, `text-cream`, …); never use arbitrary values like `bg-[#141211]` or `text-[10.5px]`. If a needed token is missing, add it to `@theme` rather than inlining a value. New member views share the DO:NUTS tokens.
* The hero section establishes the visual language for the entire product.
* Design mobile-first, then verify tablet and desktop.
* Prioritize originality, visual hierarchy, typography, spacing rhythm, accessibility, and meaningful interactions.
* Avoid generic AI aesthetics: stock Tailwind layouts, SaaS dashboards, centered heroes, repetitive card grids, purple gradients, placeholder imagery, weak typography, and uniform spacing.
* Every interface should feel intentionally crafted for this product.

## Accessibility

Always use semantic HTML, keyboard navigation, visible focus states, proper ARIA, and WCAG 2.1 AA.

## Before Finishing

Verify:

* Responsive on mobile, tablet, and desktop.
* Hover, focus, active, loading, empty, and error states where applicable.
* No accessibility violations.
* No unnecessary abstractions, dependencies, unrelated refactors, or temporary files.
* The result feels polished, cohesive, and production-ready. If it looks generic, redesign it.

# Application boundaries

- `lib/members/**` owns member/result validation and the member session;
  `lib/activities/**` owns activities, the KST calendar and HTML sanitizing;
  `lib/applications/**` owns APL and operator read models/CSV.
- Members write only their own rows through RLS and column grants. Operator
  decisions (member approval, result review) go through security definer
  functions guarded by `is_admin()`; never grant those columns to members.
- A member edit of a tournament result returns it to `pending` (DB trigger).
- Public profiles are served only by `get_public_profile()` (public + approved).
- Activity HTML is sanitized on save (`sanitizeActivityHtml`). Never render
  unsanitized HTML.
- Uploads go from the browser to storage under `<owner uuid>/`; evidence is a
  private bucket read by operators via signed URLs.
- Honor consent text and retention. Do not recreate the removed CLASS domain.
  Keep applied migrations immutable.
