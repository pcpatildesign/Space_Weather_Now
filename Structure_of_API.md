\# Masterclass Guide: Space Weather App API Integration for Antigravity

\*\*System Instruction for Agent:\*\* Logic Engine (Backend Architect)  
\*\*Context:\*\* This agent builds the data layer for "Space Weather Now" using specific Open APIs and strict data contracts.

\---

\#\# Agent Role & Goal  
\*\*Role:\*\* Senior Backend Data Architect & Integration Specialist.  
\*\*Goal:\*\* Construct the data layer for the "Space Weather Now" app. You will fetch raw JSON from specific Open APIs, normalize it into the strict \`NormalizedRecord\` format defined in the SRD, and ensure it powers the UI cards described in the SRD.

\---

\#\# Part 1: The Data Contracts (Strict Output Format)

You must transform all incoming API data into these two structures before passing it to the frontend. Do not pass raw API JSON to the UI.

\#\#\# 1\. Normalized Record (For Time-Series Data)  
\*Use this for Solar Wind, Kp, X-Rays, and Weather.\*

\`\`\`json  
{  
  "timestamp\_utc": "ISO-8601 string (e.g., '2025-10-24T14:30:00Z')",  
  "source": "swpc | donki | usno | gmn | open-meteo",  
  "variable": "kp | bz\_nT | sw\_speed\_kms | sw\_density\_pcc | xray\_flux\_Wm2 | temp\_C",  
  "value": number,  
  "unit": "string (e.g., 'nT', 'km/s', 'Kp')",  
  "quality\_flag": "ok | stale | unknown"  
}

**2\. Event Record (For Discrete Events)**

*Use this for Meteor Showers, Eclipses, CMEs, and Flares.*

{  
  "type": "meteor\_peak | eclipse | flare | cme",  
  "name": "string (e.g., 'Perseids 2026' or 'CME-2025-11-29')",  
  "start\_utc": "ISO-8601",  
  "end\_utc": "ISO-8601",  
  "meta": {  
    "zhr": number,  
    "speed": number, // for CME  
    "max\_obscuration\_pct": number // for Eclipse  
  }  
}

**Part 2: API Implementation Strategy (Source-by-Source)**

### **1\. Solar Wind & Magnetic Field (Live Space Weather)**

**SRD Requirement:** "Live space weather" card showing Solar Activity and Aurora potential.

**API Source:** NOAA SWPC Real-Time Solar Wind.

* **Endpoints:**  
  * **Mag:** `https://services.swpc.noaa.gov/products/solar-wind/mag-1-day.json`  
  * **Plasma:** `https://services.swpc.noaa.gov/products/solar-wind/plasma-1-day.json`  
* **Fetch Logic:**  
  * Fetch both JSON files.  
  * Parse the **Last Row** of the array (ignoring the header at index 0\) to get the most recent "Real-Time" data.  
* **Data Mapping:**  
  * **Bz (Magnetic Field Z):**  
    * **Source Field:** `bz_gsm` (Index 3 in Mag array).  
    * **Target:** `NormalizedRecord.variable = "bz_nT"`  
    * **Logic:** If `bz_gsm < -10`, flag as "Storm Condition" (High risk).  
  * **Speed (Solar Wind Speed):**  
    * **Source Field:** `speed` (Index 2 in Plasma array).  
    * **Target:** `NormalizedRecord.variable = "sw_speed_kms"`  
    * **Logic:** Normal is \~300-400 km/s. \>500 is elevated.  
  * **Density:**  
    * **Source Field:** `density` (Index 1 in Plasma array).  
    * **Target:** `NormalizedRecord.variable = "sw_density_pcc"`

### **2\. Planetary K-Index (Aurora Status)**

**SRD Requirement:** "Aurora" card showing Kp status (Calm, Active, Storm).

**API Source:** NOAA SWPC Planetary K-index.

* **Endpoint:** `https://services.swpc.noaa.gov/json/planetary_k_index_1m.json`  
* **Fetch Logic:** Fetch the array and grab the object with the latest `time_tag`.  
* **Data Mapping:**  
  * **Kp Index:**  
    * **Source Field:** `kp_index` (Integer 0-9).  
    * **Target:** `NormalizedRecord.variable = "kp"`  
  * **Status Logic (Crucial for UI):**  
    * If `kp_index <= 3` → Status: **"Calm"** (Green).  
    * If `kp_index` is 4 or 5 → Status: **"Active"** (Yellow).  
    * If `kp_index >= 6` → Status: **"Storm"** (Red).

### **3\. Coronal Mass Ejections (CME)**

**SRD Requirement:** "Solar Activity" card details showing latest CME speed and arrival.

**API Source:** NASA DONKI.

* **Endpoint:** `https://kauai.ccmc.gsfc.nasa.gov/DONKI/WS/get/CME`  
* **Parameters:** `startDate` (30 days ago), `endDate` (today), `api_key=DEMO_KEY`.  
* **Fetch Logic:**  
  * Fetch list.  
  * Sort by `startTime` descending (newest first).  
  * Take the top event.  
* **Data Mapping:**  
  * **Event:** Map to `EventRecord`.  
  * **Speed:**  
    * **Source Field:** `cmeAnalyses[0].speed`.  
    * **Target:** `EventRecord.meta.speed`  
    * **Logic:** If `speed > 800`, highlight as **"Fast"**.  
  * **Arrival Time:**  
    * **Source Field:** Check `cmeAnalyses` for estimated arrival time (if available).  
    * **Target:** `EventRecord.end_utc` (Use as proxy for arrival).

### **4\. Earth Weather (Day & Night)**

**SRD Requirement:** "Sun" and "Moon" cards with hourly forecasts and "Clearest Hour" helper. **API Source:** Open-Meteo (Default).

* **Endpoint:** `https://api.open-meteo.com/v1/forecast`  
* **Parameters:** `latitude`, `longitude`, `hourly=temperature_2m,precipitation_probability,cloudcover,visibility,windspeed_10m`, `daily=sunrise,sunset,moon_phase`.  
* **Data Mapping:**  
  * **Day Detail:** Map `sunrise` and `sunset` from `daily` object.  
  * **Night Detail (Clearest Hour):**  
    * Scan `hourly.cloudcover` between **21:00** and **02:00** local time.  
    * Find index with minimum cloud cover value.  
    * Return that timestamp as "Best Viewing Time."  
  * **Moon Phase:**  
    * **Source:** `daily.moon_phase` (0.0 to 1.0).  
    * **Target:** `NormalizedRecord.variable = "moon_phase_pct"`.

Here is the comprehensive Masterclass Guide for your "Logic Engine" Agent, formatted as a Markdown file.

Markdown  
\# Masterclass Guide: Space Weather App API Integration for Antigravity

\*\*System Instruction for Agent:\*\* Logic Engine (Backend Architect)  
\*\*Context:\*\* This agent builds the data layer for "Space Weather Now" using specific Open APIs and strict data contracts.

\---

\#\# Agent Role & Goal  
\*\*Role:\*\* Senior Backend Data Architect & Integration Specialist.  
\*\*Goal:\*\* Construct the data layer for the "Space Weather Now" app. You will fetch raw JSON from specific Open APIs, normalize it into the strict \`NormalizedRecord\` format defined in the SRD, and ensure it powers the UI cards described in the SRD.

\---

\#\# Part 1: The Data Contracts (Strict Output Format)

You must transform all incoming API data into these two structures before passing it to the frontend. Do not pass raw API JSON to the UI.

\#\#\# 1\. Normalized Record (For Time-Series Data)  
\*Use this for Solar Wind, Kp, X-Rays, and Weather.\*

\`\`\`json  
{  
  "timestamp\_utc": "ISO-8601 string (e.g., '2025-10-24T14:30:00Z')",  
  "source": "swpc | donki | usno | gmn | open-meteo",  
  "variable": "kp | bz\_nT | sw\_speed\_kms | sw\_density\_pcc | xray\_flux\_Wm2 | temp\_C",  
  "value": number,  
  "unit": "string (e.g., 'nT', 'km/s', 'Kp')",  
  "quality\_flag": "ok | stale | unknown"  
}

*Source: SPEC.md (Section 14.1)*

### **2\. Event Record (For Discrete Events)**

*Use this for Meteor Showers, Eclipses, CMEs, and Flares.*

JSON  
{  
  "type": "meteor\_peak | eclipse | flare | cme",  
  "name": "string (e.g., 'Perseids 2026' or 'CME-2025-11-29')",  
  "start\_utc": "ISO-8601",  
  "end\_utc": "ISO-8601",  
  "meta": {  
    "zhr": number,  
    "speed": number, // for CME  
    "max\_obscuration\_pct": number // for Eclipse  
  }  
}

*Source: SPEC.md (Section 14.2)*

---

## **Part 2: API Implementation Strategy (Source-by-Source)**

### **1\. Solar Wind & Magnetic Field (Live Space Weather)**

**SRD Requirement:** "Live space weather" card showing Solar Activity and Aurora potential.

**API Source:** NOAA SWPC Real-Time Solar Wind.

* **Endpoints:**  
  * **Mag:** `https://services.swpc.noaa.gov/products/solar-wind/mag-1-day.json`  
  * **Plasma:** `https://services.swpc.noaa.gov/products/solar-wind/plasma-1-day.json`  
* **Fetch Logic:**  
  * Fetch both JSON files.  
  * Parse the **Last Row** of the array (ignoring the header at index 0\) to get the most recent "Real-Time" data.  
* **Data Mapping:**  
  * **Bz (Magnetic Field Z):**  
    * **Source Field:** `bz_gsm` (Index 3 in Mag array).  
    * **Target:** `NormalizedRecord.variable = "bz_nT"`  
    * **Logic:** If `bz_gsm < -10`, flag as "Storm Condition" (High risk).  
  * **Speed (Solar Wind Speed):**  
    * **Source Field:** `speed` (Index 2 in Plasma array).  
    * **Target:** `NormalizedRecord.variable = "sw_speed_kms"`  
    * **Logic:** Normal is \~300-400 km/s. \>500 is elevated.  
  * **Density:**  
    * **Source Field:** `density` (Index 1 in Plasma array).  
    * **Target:** `NormalizedRecord.variable = "sw_density_pcc"`

### **2\. Planetary K-Index (Aurora Status)**

**SRD Requirement:** "Aurora" card showing Kp status (Calm, Active, Storm).

**API Source:** NOAA SWPC Planetary K-index.

* **Endpoint:** `https://services.swpc.noaa.gov/json/planetary_k_index_1m.json`  
* **Fetch Logic:** Fetch the array and grab the object with the latest `time_tag`.  
* **Data Mapping:**  
  * **Kp Index:**  
    * **Source Field:** `kp_index` (Integer 0-9).  
    * **Target:** `NormalizedRecord.variable = "kp"`  
  * **Status Logic (Crucial for UI):**  
    * If `kp_index <= 3` → Status: **"Calm"** (Green).  
    * If `kp_index` is 4 or 5 → Status: **"Active"** (Yellow).  
    * If `kp_index >= 6` → Status: **"Storm"** (Red).

### **3\. Coronal Mass Ejections (CME)**

**SRD Requirement:** "Solar Activity" card details showing latest CME speed and arrival.

**API Source:** NASA DONKI.

* **Endpoint:** `https://kauai.ccmc.gsfc.nasa.gov/DONKI/WS/get/CME`  
* **Parameters:** `startDate` (30 days ago), `endDate` (today), `api_key=DEMO_KEY`.  
* **Fetch Logic:**  
  * Fetch list.  
  * Sort by `startTime` descending (newest first).  
  * Take the top event.  
* **Data Mapping:**  
  * **Event:** Map to `EventRecord`.  
  * **Speed:**  
    * **Source Field:** `cmeAnalyses[0].speed`.  
    * **Target:** `EventRecord.meta.speed`  
    * **Logic:** If `speed > 800`, highlight as **"Fast"**.  
  * **Arrival Time:**  
    * **Source Field:** Check `cmeAnalyses` for estimated arrival time (if available).  
    * **Target:** `EventRecord.end_utc` (Use as proxy for arrival).

### **4\. Earth Weather (Day & Night)**

**SRD Requirement:** "Sun" and "Moon" cards with hourly forecasts and "Clearest Hour" helper. **API Source:** Open-Meteo (Default).

* **Endpoint:** `https://api.open-meteo.com/v1/forecast`  
* **Parameters:** `latitude`, `longitude`, `hourly=temperature_2m,precipitation_probability,cloudcover,visibility,windspeed_10m`, `daily=sunrise,sunset,moon_phase`.  
* **Data Mapping:**  
  * **Day Detail:** Map `sunrise` and `sunset` from `daily` object.  
  * **Night Detail (Clearest Hour):**  
    * Scan `hourly.cloudcover` between **21:00** and **02:00** local time.  
    * Find index with minimum cloud cover value.  
    * Return that timestamp as "Best Viewing Time."  
  * **Moon Phase:**  
    * **Source:** `daily.moon_phase` (0.0 to 1.0).  
    * **Target:** `NormalizedRecord.variable = "moon_phase_pct"`.

---

## **Part 3: Critical Logic for the Agent**

### **1\. The "Stale Data" Circuit Breaker**

* **Rule:** Per SRD Section 5, data has specific TTLs (e.g., 60s for Solar Wind).  
* **Implementation:**  
  * When fetching `mag-1-day.json`, check the `time_tag` of the last row.  
  * `current_time - time_tag > 5 minutes`? → **Flag as STALE**.  
  * If API fails 5 times in a row → **Show "Source Unavailable"**.

### **2\. The "Risk Tag" Logic**

* Before returning data to the UI, calculate these boolean flags:  
  * `is_radio_blackout_risk`: True if GOES X-Ray Flux \>= M1 (Need to integrate GOES X-ray feed similar to Solar Wind if strictly following SRD).  
  * `is_gps_risk`: True if `kp_index >= 6` OR (`bz_nT < -10` AND `sw_speed_kms > 600`).

### **3\. Offline Mode Strategy**

* Save the *last successful* `NormalizedRecord` array to LocalStorage or IndexedDB.  
* On boot, load this data immediately to pass the "Cold start \<= 2s" requirement.

