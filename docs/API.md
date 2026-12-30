# API

Base URL: `http://localhost:3000`. All bodies are JSON. Errors look like `{ "error": "message", "field": "date" }`.

| Method | Path | Body | Returns |
| --- | --- | --- | --- |
| GET | `/api/health` | | `{ ok: true }` |
| GET | `/api/cities` | | `{ cities: [{ name, lat, lon }] }` |
| GET | `/api/names` | | English planet, rasi and nakshatra names |
| GET | `/api/today` | | Moon star data, tithi and planet longitudes for now |
| POST | `/api/horoscope` | person | `{ chart }` with lagna, planets, dashas, doshas and KP data |
| POST | `/api/matching` | `{ bride, groom }` | both charts, `ashtakoota` (8 kootas with score and percentage), `porutham` (12 checks), `doshas` |
| POST | `/api/star-matching` | `{ bride: {nakshatra, pada}, groom: {...} }` | `porutham` |

A **person** is:

```json
{ "name": "Lakshmi", "gender": "Female", "date": "1996-05-14", "time": "06:30", "place": "Hyderabad", "ayan": "lahiri" }
```

Use `place` for a city from `/api/cities`, or send `lat` and `lon` yourself. `ayan` is `lahiri` or `kp`. Time is Indian Standard Time.
`nakshatra` is 0 to 26 (Ashwini to Revati) and `pada` is 1 to 4.

Example:

```bash
curl -X POST localhost:3000/api/star-matching -H "Content-Type: application/json" \
  -d '{"bride":{"nakshatra":3,"pada":2},"groom":{"nakshatra":11,"pada":1}}'
```


## Matchmaking response details

Each item in `ashtakoota.kootas` includes:
- `en`: Kuta name
- `max`: maximum points for that Kuta
- `v`: points awarded
- `percentage`: rounded percentage calculated as `(v / max) * 100`

The current engine implements the traditional eight Ashtakoota factors (36 maximum points) and twelve Dasa Porutham checks. Any additional Kutas requested by the client must be confirmed with the astrologer, including their names, scoring rules, maximum points and percentage calculation, before they are added to the API. The API does not invent these rules.

Pariharam text is not returned by the API in this revision. Remedy wording requires astrologer approval before being published as a recommendation.


## Daily Panchang

`GET /api/today?city=Bengaluru&lat=12.9716&lon=77.5946`

Returns the daily Panchang for the selected Indian city. The backend calls KaalSetu's public Drik Ganita endpoint, caches results in memory for 30 minutes, and falls back to clearly labelled approximate local calculations if the provider is unavailable. The response includes the source and attribution URL.

## Marriage matching score fields

`POST /api/matching` returns:
- `porutham.percentage`: percentage based on the twelve main Telugu Porutham checks (each checked item is 1 or 0).
- `porutham.items[].score`, `max`, and `percentage`: individual 0/1 score and percentage. `null` means the check could not be calculated from the supplied details.
- `ashtakoota.total` out of 36 and each of the eight additional Kutas with individual percentages. This is a separate score and is not added to the main Porutham percentage.
