# Kasthuri AI Solutions – Corrections implementation

## Implemented in this revision

1. Added a `percentage` value to each of the eight existing Ashtakoota API items. It is calculated as `round(score / maximum * 100)`.
2. Updated the matching screen to show the score, maximum and percentage for each existing Kuta.
3. Reorganised matching results into three tabs: Overview, Kutas, and Dosha & Pariharam.
4. Added a visible note that additional Kutas and their scoring rules must be confirmed by Sir before implementation.
5. Added a Dosha & Pariharam section. It deliberately does not prescribe remedies until the astrologer approves the remedy mapping.
6. Reversed the horoscope wheel's longitude layout and automatic rotation direction to make the display clockwise.
7. Updated API documentation and added API/engine percentage tests.

## Items still requiring confirmation from Sir

- Exact additional Kuta names (target total: 10–12) and their traditional calculation rules.
- Maximum points and percentage calculation for each additional Kuta.
- Dosha conditions to display and approved Pariharam text for each applicable condition.
- Final approval of tab names and arrangement.
- Visual verification of the horoscope wheel's clockwise direction in the deployed browser.

Do not create placeholder astrological scoring formulas or prescribe remedies without this confirmation. Existing eight Ashtakoota and twelve Dasa Porutham calculations remain unchanged.

## Files changed

- `backend/src/engine/matching.js`
- `backend/tests/engine.test.js`
- `backend/tests/api.test.js`
- `frontend/index.html`
- `frontend/css/pages.css`
- `frontend/js/pages/matching.js`
- `frontend/js/three/sky.js`
- `docs/API.md`

## Verify and push

From the project root:

```bash
npm test
git status
git add backend/src/engine/matching.js backend/tests/engine.test.js backend/tests/api.test.js frontend/index.html frontend/css/pages.css frontend/js/pages/matching.js frontend/js/three/sky.js docs/API.md KASTHURI_CHANGELOG.md
git commit -m "Implement Kasthuri matchmaking corrections"
git push origin <your-branch-name>
```


## Integrated Panchang and Telugu matching update
- Added city-selectable daily Panchang dashboard backed by KaalSetu's free Drik Ganita API, with 30-minute server cache and a clearly labelled approximate fallback.
- Added sunrise, sunset, Tithi, Vara, Nakshatra, Yoga, Karana, Moon/Sun Rashi, Rahu Kalam, Yamagandam, Gulika, Abhijit and Durmuhurtham.
- Added daily general Rashi Phalalu and Dwadasha Porutham explanations.
- Reorganised matching results: eight additional Ashtakoota checks on the left; twelve main Telugu Poruthams on the right.
- Added per-Porutham 0/1 score and percentage; overall compatibility percentage is based on the 12 main Poruthams. Ashtakoota remains separately scored out of 36.
- Removed Copy Summary from the marriage-matching result.
- Bride and groom birthplace selectors continue to use independently selectable cities and auto-fill coordinates.
