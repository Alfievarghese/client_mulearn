# FieldBrief

FieldBrief is a client-side Web APIs application built for the mLearn "Building a Client-side Web APIs Application" task. It turns live environmental data into a compact outdoor briefing with saved places and browser-persistent field notes.

## What it does

- Searches cities and places using the Open-Meteo Geocoding API
- Pulls live weather, hourly outlook, UV, daylight, and rain probability from the Open-Meteo Forecast API
- Pulls live air quality and PM2.5 from the Open-Meteo Air Quality API
- Uses the browser Geolocation API for a local briefing
- Uses Local Storage to persist saved places, recent notes, and the last viewed place
- Generates simple field recommendations from the live conditions instead of only dumping raw API data

## Web APIs used

- `fetch()` for third-party API requests
- `navigator.geolocation` for current-location access
- `localStorage` for client-side persistence
- DOM templates and form APIs for interactive UI updates

## Third-party APIs

- Open-Meteo Geocoding API
- Open-Meteo Forecast API
- Open-Meteo Air Quality API

All data is fetched directly in the browser. No backend is used.

## Run locally

You can open `index.html` directly, but geolocation is more reliable on `localhost`.

```bash
python -m http.server 5173
```

Then open:

```text
http://localhost:5173
```

## Project structure

- `index.html` - app structure
- `styles.css` - custom visual system and responsive layout
- `script.js` - API calls, state management, rendering, and local storage

## Why this is stronger than a generic weather clone

Most student submissions stop at "search city, show weather". That is too weak. FieldBrief adds:

- air quality alongside weather, which changes actual user decisions
- local note capture tied to the current place
- saved places and last-viewed memory with no account system
- recommendation cards that interpret conditions instead of dumping numbers

## GitHub Pages

The project is static and includes a GitHub Actions workflow for GitHub Pages deployment. After Pages is enabled for the repository with the source set to GitHub Actions, the site will deploy from every push to `main`.

Expected Pages URL:

```text
https://alfievarghese.github.io/client_mulearn/
```
