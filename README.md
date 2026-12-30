# Jothidam

South Indian horoscope (jathakam), marriage matching and star matching, in Telugu and English, with 3D scenes.
The frontend and the backend are separate folders. The backend is a small Node.js API with **no npm dependencies**. You need an internet connection for the live KaalSetu Panchang service; other project features run locally.

## Run it

You need Node.js 18 or newer.

```bash
npm start
```

Open http://localhost:3000. The backend serves the API and, for convenience, the frontend folder too.
Use `npm run dev` to restart automatically when you edit backend files, or press F5 in VS Code ("Run Jothidam").

### Run the frontend and backend separately

```bash
npm run api                      # API only, http://localhost:3000
npx serve frontend -l 5173       # any static server for the frontend
```

Before `js/main.js` loads, tell the frontend where the API is. In `frontend/index.html` add above the module script:

```html
<script>window.JOTHIDAM_API_BASE = 'http://localhost:3000';</script>
```

The API allows cross-origin requests. Set `CORS_ORIGIN=https://your-site.example` to restrict it.

## Project layout

```
jothidam/
├── backend/
│   ├── src/
│   │   ├── server.js            start the HTTP server
│   │   ├── app.js               request handling, static files, errors
│   │   ├── routes.js            method + path -> controller
│   │   ├── config.js            port, CORS, frontend folder
│   │   ├── controllers/         horoscope.js, matching.js, meta.js
│   │   ├── engine/              the astrology calculations
│   │   │   ├── ephemeris.js     planet positions, ayanamsa, ascendant
│   │   │   ├── chart.js         nakshatra, KP sub-lord, dasas, full chart
│   │   │   ├── matching.js      Ashtakoota (36) and the 12 Porutham
│   │   │   ├── panchang.js      today's tithi and planets
│   │   │   ├── constants.js     lookup tables and English names
│   │   │   └── verdict.js       score levels
│   │   ├── data/cities.js       places with latitude and longitude
│   │   └── utils/               validation and errors
│   └── tests/                   node:test suites (engine and API)
├── frontend/
│   ├── index.html
│   ├── css/                     tokens, base, layout, components, pages, ux, animations
│   ├── js/
│   │   ├── main.js              start-up and routing
│   │   ├── api.js, config.js    API client
│   │   ├── i18n.js              Telugu / English switch
│   │   ├── data/                names.js (Telugu and English names), dict.js (UI strings)
│   │   ├── lib/                 dom, formatting, safe storage helpers
│   │   ├── ui/                  charts, forms, tiles, toasts, tooltip, confetti, effects, nav
│   │   ├── pages/               home, horoscope, matching, star
│   │   └── three/               stage, hero scene, sky wheel, porutham wheel
│   ├── assets/                  favicon
│   └── vendor/                  optional offline copy of Three.js
└── docs/API.md
```

## Tests

```bash
npm test
```

## What was added in this version

- Separate frontend and API. All calculation runs on the server, the browser only draws.
- Inline form checks, loading buttons and a skeleton while the server calculates, toasts, an offline banner with Retry.
- City search for bride and groom birthplaces with latitude and longitude filled in automatically. Your last inputs are remembered on this device.
- Daily Panchang dashboard with a changeable city, Tithi, Vara, Nakshatra, Yoga, Karana, sunrise/sunset, Rahu Kalam, Yamagandam, Gulika Kalam, Abhijit and Durmuhurtham. The backend requests the free KaalSetu Drik Ganita Panchang API and caches results for 30 minutes; if it is unreachable, an approximate local fallback is shown with a warning.
- Daily general Rashi Phalalu for all twelve signs and a Telugu/English Dwadasha Porutham guide.
- Marriage matching shows the 12 main Telugu Poruthams on the right and the eight additional Ashtakoota checks on the left. Each main Porutham shows a 0/1 score and percentage; the overall percentage is based on the 12 main Poruthams, while Ashtakoota remains a separate 36-point score.
- Swap bride and groom and reset the matching form. The marriage-matching result intentionally has no Copy Summary button.
- Hover or focus a planet in a chart or in the 3D sky for its degree, star and house. Hover a gem in the matching wheel for the reason.
- Animation: splash, scroll progress bar, sliding menu indicator, reveal on scroll, 3D intro for every scene, drifting clouds, turning sun rays, flickering diyas, scrolling star band, button ripple and shine, floating tool cards, petals when a match is good.
- Respects "reduce motion" and has visible keyboard focus.

## Accuracy

Planet positions come from a compact built-in ephemeris: about a degree for the Moon, better for the rest.
That is enough for signs and stars. A Moon near a star boundary should be checked against a full ephemeris.
The Vashya, Yoni and Rasi rules are simplified, the 12 Porutham list follows one common school, and KP houses are equal houses.
Birth-place coordinates are selected independently for the bride and groom. The Panchang API uses Asia/Kolkata for the currently listed Indian cities. Daily Rashi Phalalu are general editorial reflections, not chart-specific predictions. The local Panchang fallback and compact built-in ephemeris are approximate; the external KaalSetu data is supplied using Drik Ganita and Lahiri ayanamsa. Regional traditions can differ. Please have a family astrologer confirm results before any marriage or ritual decision.
To use a licensed astrology service instead, replace the functions in `backend/src/engine/` and keep the controller output the same.
