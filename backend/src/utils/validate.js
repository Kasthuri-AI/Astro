import { HttpError } from './http-error.js';
import { CITIES } from '../data/cities.js';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

function num(value, field, min, max) {
  const n = Number(value);
  if (value === '' || value === null || value === undefined || !Number.isFinite(n)) throw new HttpError(400, `${field} must be a number.`, field);
  if (n < min || n > max) throw new HttpError(400, `${field} must be between ${min} and ${max}.`, field);
  return n;
}

/** Validate one person's birth details and return a clean object. */
export function validatePerson(raw, label = 'person') {
  if (!raw || typeof raw !== 'object') throw new HttpError(400, `Missing ${label} details.`, label);
  const date = String(raw.date || '');
  const time = String(raw.time || '');
  if (!DATE_RE.test(date) || Number.isNaN(Date.parse(date))) throw new HttpError(400, 'Date of birth must look like 1996-05-14.', 'date');
  const year = Number(date.slice(0, 4));
  if (year < 1800 || year > 2100) throw new HttpError(400, 'Date of birth must be between the years 1800 and 2100.', 'date');
  if (!TIME_RE.test(time)) throw new HttpError(400, 'Time of birth must look like 06:30 (24-hour).', 'time');

  let lat = raw.lat, lon = raw.lon, place = String(raw.place || '').slice(0, 60);
  if ((lat === undefined || lat === '' || lat === null) && place) {
    const c = CITIES.find((x) => x[0].toLowerCase() === place.toLowerCase());
    if (c) { lat = c[1]; lon = c[2]; place = c[0]; }
  }
  lat = num(lat, 'latitude', -66, 66);
  lon = num(lon, 'longitude', -180, 180);
  const ayan = raw.ayan === 'kp' ? 'kp' : 'lahiri';
  return {
    name: String(raw.name || '').trim().slice(0, 60) || 'Unnamed',
    gender: raw.gender === 'Male' ? 'Male' : raw.gender === 'Female' ? 'Female' : '',
    date, time, lat, lon, ayan, place: place || 'custom place',
  };
}

export function validateStar(raw, label) {
  if (!raw || typeof raw !== 'object') throw new HttpError(400, `Missing ${label} star.`, label);
  const nakshatra = Number(raw.nakshatra), pada = Number(raw.pada);
  if (!Number.isInteger(nakshatra) || nakshatra < 0 || nakshatra > 26) throw new HttpError(400, 'nakshatra must be a whole number from 0 to 26.', `${label}.nakshatra`);
  if (!Number.isInteger(pada) || pada < 1 || pada > 4) throw new HttpError(400, 'pada must be 1, 2, 3 or 4.', `${label}.pada`);
  return { nakshatra, pada };
}
