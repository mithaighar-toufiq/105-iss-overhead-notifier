# #105 ISS Overhead Notifier — Intermediate

Predict when the ISS passes over your location, with a live countdown and alerts — one offline HTML file.

**Honesty note:** This is a **SIMULATION**. It uses a simplified sine-orbit model (51.6° inclination, ~92.8-minute period), not real ISS ephemeris/TLE data, and notifications are only logged on the page — nothing is actually sent.

## Features
- Location input: preset cities or custom latitude/longitude with range validation.
- Simulated pass prediction for the next 24 hours (up to 6 passes, duration + rough max elevation).
- Live countdown to the next pass, "OVERHEAD" state during a pass.
- Simulated notification log: an alert is recorded when a pass enters your chosen lead-time window (0–120 min).
- Canvas world map with the simulated ground track, current ISS point and your location.
- Location, lead time and log persist in localStorage.

## Run
Open `index.html` in any browser (works from `file://`, fully offline).

## Tech
Vanilla HTML/CSS/JavaScript, Canvas 2D, localStorage.

## Limits
- Pass times will **not** match the real ISS — use a real tracker for actual viewing.
- No real push/email/SMS notifications; alerts only appear while the page is open.

Built by MITHAIGHAR TOUFIQ
