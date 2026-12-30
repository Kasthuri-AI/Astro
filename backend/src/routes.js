import { horoscope } from './controllers/horoscope.js';
import { matching, starMatching } from './controllers/matching.js';
import { health, cities, names, todayPanchang } from './controllers/meta.js';

// method + path -> handler(body) returning JSON-serialisable data
export const routes = {
  'GET /api/health': health,
  'GET /api/cities': cities,
  'GET /api/names': names,
  'GET /api/today': todayPanchang,
  'POST /api/horoscope': horoscope,
  'POST /api/matching': matching,
  'POST /api/star-matching': starMatching,
};
