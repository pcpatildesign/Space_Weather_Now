# Space Weather Now — Software Requirements and Scope (SRD)
**Version:** 1.0  
**Date:** 2025-10-24  
**Owner:** CHAMP  
**Platform:** iOS (Swift/SwiftUI), single-device, free APIs only

---

## 0. Objective
Deliver an MVP that unifies space weather and Earth weather. Three paged home screens with six drilldown cards and day/event detail views. No auth. Works offline with cached data. Judge demo in under five taps.

## 1. Constraints
- Time: 24 hours
- Free APIs only
- No backend services
- iOS 17+
- No login or account
- Location permission optional. Use when granted

## 2. Users and Jobs
**Primary users:** skywatchers, aurora chasers, curious general users  

**Top jobs:**
1) See next global meteor shower or eclipse with basics  
2) Check live space conditions and simple impacts  
3) See today’s day and night weather at my location

## 3. High-level Scope
- Splash screen with Earth background and one CTA to launch
- Horizontal paging: three home screens
  - **Forecasted events:** Meteor Shower, Eclipse
  - **Live space weather:** Solar Activity, Aurora
  - **Earth weather:** Sun (day), Moon (night)
- Each card opens a drilldown. Level 3 shows event/day details

## 4. Data Sources (free)
- **NOAA SWPC**
  - GOES X-ray flux (solar flares) 1-min JSON
  - Real-time solar wind plasma and IMF Bz (RTSW) 1-min or 5-min JSON
  - Estimated Kp 1-min
  - OVATION aurora nowcast 5-min
  - D-RAP Polar Cap Absorption, if needed
- **NASA DONKI**
  - CME events and analyses. Poll event feed
- **USNO Astronomical Applications**
  - Solar and lunar eclipse JSON endpoints
- **NASA GSFC Eclipse datasets**
  - Path KML/shapefiles. Static
- **Global Meteor Network (GMN)**
  - Daily activity and orbit datasets. CSV/text
- **Earth weather: default Open-Meteo**
  - Current and hourly forecasts, UV, air quality, moon phase. No key
  - Pluggable provider interface to swap later

## 5. Update Cadence and Cache
- GOES X-ray: poll 60 s. TTL 120 s
- Solar wind speed/density/Bz: poll 60 s. TTL 5 min
- Estimated Kp: poll 60 s. TTL 5 min
- OVATION aurora: poll 5 min. TTL 10 min
- DONKI CMEs: poll 15 min. TTL 60 min
- Meteor calendars: on open + every 6 h. TTL 24 h
- GMN daily datasets: once per day. TTL 24 h
- USNO eclipses: on open. TTL 30 d
- Earth weather: poll 60 min. TTL 90 min
- **Policy:** Stale-while-revalidate for all

## 6. Information Architecture
- Home pager: three pages, snapping
- Each page has two cards
- Tap a card → drilldown screen
- Day pickers or event lists where relevant
- Uniform status badges: **Fresh**, **Stale (minutes)**

## 7. Feature Specs

### 7.1 Forecasted group

#### Card: Meteor Shower (global)
**Card content:** Pills: Next peak name, peak date, typical ZHR

**Drilldown: Event detail**
- Header: name, countdown, peak window. Event-local and user-local times
- Primary: visibility regions and best latitude band. “Top regions” list (3–5)
- Secondary: typical ZHR, radiant, parent body, duration, moon illumination penalty, short “what to expect”
- Optional live note: GMN daily activity trend
- Actions: **Add to calendar**, **Share**
- Data: AMS or NASA CAMS calendar for forecasts. GMN for activity
- Refresh: on open then 6 h. TTL 24 h

**Acceptance criteria**
- Given data exists, the next peak renders with both timezones
- If no GMN, the page still renders forecasts without error
- Calendar export includes event name and peak window

---

#### Card: Eclipse (global)
**Card content:** Pills: Next eclipse type, date

**Drilldown: Event detail**
- Header: type (solar/lunar), countdown, date, max obscuration or magnitude. Event-local and user-local times
- Primary: where visible. “Top cities on path” list (up to 5) when data available
- Secondary: duration range (solar), umbral magnitude (lunar). Safety link
- Actions: **Add to calendar**, **Share**
- Data: USNO JSON for events. NASA GSFC path metadata for cities
- Refresh: on open. TTL 30 d

**Acceptance criteria**
- Renders without location permission
- If city set missing, show regions with a generic note
- Calendar export includes obscuration or magnitude in notes

---

### 7.2 Live space-weather group

#### Card: Solar Activity (Flares + CMEs)
**Card content:** Pills: Current GOES class now. Latest CME speed or “None recent”  
**Risk tags (consumer copy):** “Comms disruption possible” if ≥ M1 in last 2 h. “GPS accuracy may degrade” if active storm conditions

**Drilldown: Day detail**
- “Now” strip: current class, last significant flare time, latest CME with ETA if available
- Timeline:
  - X-ray 1-min series binned to 5-min
  - Flare list with class and time
  - CME table: launch time, speed, predicted arrival, confidence
- Outlook:
  - Kp 3-day forecast by 3-hour bins
  - Optional SWPC textual probabilities if available

**Data:** SWPC GOES XRS, NASA DONKI CME, SWPC Kp forecast  
**Refresh:** X-ray 60 s, DONKI 15 min, Kp forecast daily

**Acceptance criteria**
- If X-ray feed drops, card shows “Stale” after TTL and no crash
- If no CME, the block hides gracefully
- Risk tags only appear when thresholds trip

---

#### Card: Aurora (live)
**Card content:** Pills: Current Kp and status badge (Calm, Active, Storm)

**Drilldown: Day detail**
- “Now” strip: Kp and last update time
- Forecast panel: Kp 3-day forecast in 3-hour bins for selected day
- Nowcast panel: OVATION timestamp and simple belt summary
- If location on: nearest belt estimate and inside/outside note
- Night helper: if local night and any bin ≥ Kp 6, show elevated chance note

**Data:** SWPC Estimated Kp, SWPC OVATION  
**Refresh:** Kp 60 s, OVATION 5 min

**Acceptance criteria**
- When OVATION missing, fallback to Kp-only mode with a single status line
- Belt note only appears with location granted

---

### 7.3 Earth weather group

#### Card: Sun — Day Weather (location)
**Card content:** Pills: Now temp, next-hour precip chance, wind. Sunrise and sunset

**Drilldown: Day detail**
- Header: sunrise, sunset, daylight length
- Hourly list: temp, precip probability and amount, wind, cloud, visibility
- Extras: UV index, humidity, pressure, AQI if available

**Data:** Open-Meteo by default  
**Refresh:** 60 min

**Acceptance criteria**
- Works without AQI or UV if provider omits
- If no location, falls back to coarse region and marks “Approximate”

---

#### Card: Moon — Night Weather (location)
**Card content:** Pills: Tonight low, cloud cover at 22:00 and 00:00, moon phase and illumination

**Drilldown: Night detail**
- Header: moon phase and illumination, tonight low
- Hourly list (e.g., 18:00–06:00): cloud, precip, wind, visibility, temp
- Helper: “Clearest hour” between 21:00–02:00

**Data:** Open-Meteo by default  
**Refresh:** 60 min

**Acceptance criteria**
- If illumination missing, show phase only
- Clearest hour hides when data insufficient

---

## 8. Time, Units, and Localization
- Time: store UTC. Display user-local and event-local for events
- Units: use iOS locale defaults
- Copy: short, factual, no jargon on cards

## 9. Non-functional Requirements
**Performance**
- Cold start ≤ 2 s with cached snapshot
- Home refresh ≤ 1 s on Wi-Fi for three parallel sources
- Memory peak ≤ 200 MB

**Reliability**
- Graceful degradation per source
- Circuit breaker after 5 consecutive failures per source

**Offline**
- Persist last 24 h of normalized records and last 50 events
- Show “Updated N min ago” staleness badge

## 10. Errors and Fallbacks
- Network error: show last good data, Retry button
- Source outage: degrade to partial data, annotate “Source unavailable”
- DSCOVR gaps: mark solar-wind-dependent metrics “Unknown”
- DONKI latency: show “Reported at” vs “Occurred at”

## 11. Security and Privacy
- Location stays on device. Coordinates used only for lookups
- No PII stored
- Keys: none for default providers. If later added, store in Keychain

## 12. Telemetry
- Log request duration, HTTP status, cache hits, card render times
- No user identifiers
- In-memory only for demo build

## 13. Accessibility
- VoiceOver labels for all pills and meters
- Large text support
- Contrast targets for critical text

## 14. Data Contracts

### 14.1 Normalized record
```json
{
  "timestamp_utc": "ISO-8601 string",
  "source": "swpc|donki|usno|gmn|open-meteo",
  "variable": "kp|bz_nT|sw_speed_kms|sw_density_pcc|xray_flux_Wm2|cme_speed_kms|cme_eta_utc|temp_C|precip_mm|precip_prob|wind_ms|clouds_pct|uv_index|aqi|visibility_m|moon_phase_pct",
  "value": "number or string",
  "unit": "unit string",
  "location": {"kind":"L1|Earth","lat":0.0,"lon":0.0},
  "quality_flag": "ok|stale|partial|unknown"
}
```

### 14.2 Event record
```json
{
  "type": "meteor_peak|eclipse|flare|cme",
  "name": "Perseids 2026",
  "start_utc": "ISO-8601",
  "end_utc": "ISO-8601",
  "meta": {
    "zhr": 80,
    "visibility_band": "N hemisphere 30–60°",
    "eclipse_kind": "total_solar",
    "max_obscuration_pct": 100,
    "city_list": ["City A","City B"]
  }
}
```

## 15. API Integration Contracts

### 15.1 SWPC
- GOES X-ray (1-min): JSON array with timestamp and flux
- RTSW plasma/mag (1-min): JSON with speed km/s, density p/cc, Bz nT
- Estimated Kp: 1-min estimated planetary Kp
- OVATION nowcast: 5-min product timestamp and grid metadata reference
- Polling per Section 5

### 15.2 NASA DONKI
- CME events: list endpoints by date
- Fields: start time, speed, width, analysis source, estimated arrival when available
- Rate: poll 15 min

### 15.3 USNO
- Solar and lunar eclipse endpoints by date and location
- Use for next events and local circumstances. For MVP show global events only

### 15.4 GMN
- Daily activity datasets. CSV or JSON if available
- Parse and expose “activity today” note

### 15.5 Earth weather (Open-Meteo default)
- Current and hourly forecast
- UV and air quality endpoints
- Moon phase where available

## 16. Thresholds and Rules
- **Solar Activity risk tags**
  - Radio blackout tag if GOES class ≥ M1 in past 2 h
  - Geomagnetic potential tag if active CME en route and recent strong southward Bz observed
- **Aurora status**
  - Calm: Kp ≤ 3
  - Active: Kp 4–5
  - Storm: Kp ≥ 6
- **Aurora helper**
  - If local night and any forecast bin ≥ 6, show elevated chance note
- **Night helper**
  - “Clearest hour” = min cloud cover between 21:00–02:00 local

## 17. Architecture and Modules
**Layers**
- Networking: URLSession `async/await`, JSON decode
- Repository: per-source repositories with TTL logic
- Domain models: normalized records and events
- ViewModels: combine streams, compute pills, status, and badges
- Views: SwiftUI screens and cards

**Storage**
- Lightweight Core Data with three entities: `TimeseriesRecord`, `EventRecord`, `CacheMeta`

**Concurrency**
- Parallel fetch with TaskGroup
- Cancellation on view disappear

**Timebase**
- UTC internal. One formatter utility

## 18. Polling and Cache Policy
- Per Section 5. Stale-while-revalidate
- Exponential backoff with jitter
- Circuit break per source after 5 failures for 10 min

## 19. States and Messages
- **Fresh:** “Updated just now”
- **Stale:** “Updated N min ago”
- **Unknown:** “Data temporarily unavailable”
- **Approximate:** used when no location

## 20. Testing

### 20.1 Unit tests
- JSON decoding for each source with canned fixtures
- TTL expiry logic
- Risk tag threshold logic

### 20.2 Integration tests
- Parallel fetch group completes under 1 s on Wi-Fi with mocked latency
- Offline boot shows cached snapshot in under 2 s

### 20.3 Manual QA
- Toggle no-location path
- Kill network and verify stale badges
- Force older cache to test TTL expiry

### 20.4 Demo Script
1) Launch → splash → CTA → Home Page 1 (Forecasted)  
2) Tap Meteor card → next peak detail → Add to Calendar  
3) Swipe to Live Space → Solar Activity → show current class and last CME  
4) Tap Aurora → show Kp and snapshot time  
5) Swipe to Earth → Sun card → hourly list

## 21. Delivery Checklist
- Xcode project with targets and bundle settings
- `Sources/` with modules: Networking, Repos, Models, ViewModels, Views, Cache
- Fixtures folder with JSON for all feeds
- Minimal Core Data model
- README with build steps and list of free endpoints

## 22. Claude-tailored Work Orders
Paste these to Claude 4.5 Sonnet as tasks.

**Task A — Project scaffold**  
Create Swift/SwiftUI project. Add modules and empty types per Section 17. Add Core Data model with three entities and attributes matching Section 14. Create placeholder ViewModels and Views for six cards and detail screens. Include mocked data providers behind a protocol.

**Task B — Normalized models and mappers**  
Define `NormalizedRecord` and `EventRecord` structs and Swift Codable models for each source. Write adapters to map source JSON into normalized records. Include unit tests with fixtures.

**Task C — Repositories with TTL**  
Implement per-source repositories with polling and TTL per Section 5. Add stale-while-revalidate and backoff. Expose async methods returning arrays of normalized records or events.

**Task D — ViewModels**  
Implement Home pager state, card pills logic, status badges, and detail view selectors. Compute “Clearest hour” and aurora helper.

**Task E — Storage**  
Implement Core Data persistence for the last 24 h and last 50 events. Add migration-safe lightweight model.

**Task F — Error states and offline**  
Implement stale badges, unknown states, and retry handling.

**Task G — Fixtures and demo**  
Add canned JSON for GOES, RTSW, Kp, OVATION, DONKI, meteor calendar, USNO, Open-Meteo. Wire a Demo Mode flag.

**Task H — Tests**  
Unit and integration tests per Section 20.
