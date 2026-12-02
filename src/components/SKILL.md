---
name: investcount-components-guidelines
description: Architecture and styling guidelines for shared components in InvestCount.
---

# Shared Components Guidelines

## 1. Navbar (`src/components/Navbar/Navbar.tsx`)
- Sticky top navigation bar (`sticky top-0 z-40 bg-white/90 backdrop-blur-md`).
- Logo links directly to `RouteName.HOME` (`/`).
- All nav items MUST use `RouteName` trailing-slash constants so every page emits canonical non-redirecting `<a href>` links.
- Active-state matching (`isActive`) must normalize trailing slashes so both dev (`/blog`) and production (`/blog/`) highlight accurately.
- Includes mobile quick link button and collapsible hamburger menu for small screens.

## 2. Icon Component (`src/components/Icon/Icon.tsx`)
- All vector icons must be added to this component as clean SVGs.
- Props: `name`, `className`, `size`.
- Style defaults to `strokeWidth=2` with rounded linecaps and linejoins.

## 3. Footer (`src/components/Footer/Footer.tsx`)
- Uses dark slate container (`bg-slate-900`) with high-contrast text (`text-slate-300`, `text-white`).
- Links must use subtle hover transitions (`hover:text-brand-400`).
- **GSC Rule**: Every internal `<Link to="...">` MUST end with `/` (via `RouteName` or trailing-slash literals) and MUST NEVER point to legacy `301`-redirected URLs (e.g., `/about`, `/transparency`, `/kalkulator-deposito/`).

## 4. QuickNav (`src/components/QuickNav/QuickNav.tsx`)
- Uses fixed positioning (`bottom-6 right-6 z-50`).
- Floating Action Button uses `bg-brand-600 hover:bg-brand-700 text-white`.
- Menu items use clean rounded pill badges with SVG icons and `RouteName` trailing-slash paths.

## 5. MetaTagController (`src/components/MetaTagController/MetaTagController.tsx`)
- Handles `?ref=` query parameter de-indexing (`noindex, follow`) to prevent parameterized duplicate URLs in GSC.
- MUST preserve `DEFAULT_ROBOTS_CONTENT` (`index, follow, max-image-preview:large, max-snippet:-1`) on normal indexable routes.
- MUST respect `data-route-noindex="true"` set by `useSEO({ noIndex: true })` or static `dist/404.html` so 404/error routes are never accidentally flipped back to `index, follow`.

## 6. SectionGuideModal (`src/components/SectionGuideModal/SectionGuideModal.tsx`)
- Reusable native `<dialog>` onboarding guide modal (`closedby="any"` + Safari pointer fallback, `overscroll-behavior: contain` in `src/index.css`).
- Uses `<h2>` for modal heading so the page preserves strictly one `<h1>` in `Hero.tsx`.
- GIF assets in `public/assets/guides/*.gif` are only mounted when `isOpen === true` to avoid impacting initial page weight or LCP.

## 7. InputField (`src/pages/HomePage/components/DepositSection/DepositCalculation/InputField.tsx`)
- Standardized currency / number / text input.
- Supports `prefix` (e.g. "Rp") and `suffix` (e.g. "%", "Bulan").
- Error messages render below input with clean red text.
