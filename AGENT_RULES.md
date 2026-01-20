# Agent Rules

## CRITICAL: iPhone 16 Pro Target
- **Target Device:** iPhone 16 Pro.
- **Viewport Width:** STRICTLY **393px**.
- All design and CSS must assume this specific width.
- **NO DESKTOP STYLES:** Do not write responsive code for desktop checks or larger screens. The app is mobile-only.

## UI/UX Constraints
- **Dynamic Island:** You MUST account for top spacing (`safe-area-inset-top` or equivalent padding) to avoid the Dynamic Island cutout.
- **Touch Targets:** Ensure all interactable elements are at least 44x44px.
- **Gestures:** Support swipe gestures for paging if applicable.

## Architecture & Data
- **CMS/Backend:** None.
- **Offline First:** STRICTLY follow the caching policy defined in the SRD (Stale-while-revalidate).
    - Persist last 24h of normalized records.
    - Persist last 50 events.
    - Show "Updated N min ago" if network is down.
- **APIs:** Use free APIs only (NOAA, NASA, Open-Meteo).

## Code Style
- Use Tailwind CSS.
- Functional React Components.
- Strict TypeScript.
