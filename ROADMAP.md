# Project Roadmap

## Milestone 1: Architecture & Setup (Mobile-First Configuration)
- [ ] Initialize React + Vite + TypeScript project.
- [ ] Configure Tailwind CSS for mobile-first (remove default breakpoints if necessary or strict usage).
- [ ] Set up PWA manifest (icons, logic, display mode).
- [ ] Configure viewport meta tags for iPhone 16 Pro (no user scalable, etc.).
- [ ] Establish folder structure (components, hooks, services, types).

## Milestone 2: Data Layer (API Integration)
- [ ] Implement Networking layer (Axios/Fetch).
- [ ] Implement Caching Logic (IDB or LocalStorage) per SRD Offline Policy.
- [ ] Integrate NOAA SWPC APIs (GOES X-ray, RTSW, Kp, OVATION).
- [ ] Integrate NASA DONKI API (CME).
- [ ] Integrate USNO & GMN APIs (Eclipses, Meteors).
- [ ] Integrate Open-Meteo (Earth Weather).
- [ ] Create Normalized Data Adapters.

## Milestone 3: UI Implementation (Figma to iPhone 16 Pro Viewport)
- [ ] Implement Base Layout (Safe Areas for Dynamic Island).
- [ ] Build Home Pager (Forecast, Live Space, Earth).
- [ ] Implement "Forecasted" Cards (Meteor, Eclipse).
- [ ] Implement "Live Space Weather" Cards (Solar, Aurora).
- [ ] Implement "Earth Weather" Cards (Day/Night).
- [ ] Build Drilldown Views for all cards.
- [ ] Add Risk Tags and Status Badges.

## Milestone 4: QA & Mobile Polish (PWA Standards)
- [ ] Verify Offline Capabilities (Service Worker / Local Cache).
- [ ] Audit Performance (Lighthouse PWA check).
- [ ] Verify "Mobile-Only" responsiveness (393px width).
- [ ] Test on iPhone 16 Pro Simulator / Device.
- [ ] Polishing Animations and Transitions.
