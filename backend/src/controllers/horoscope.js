import { makeChart } from '../engine/index.js';
import { validatePerson } from '../utils/validate.js';

export function horoscope(body) {
  const person = validatePerson(body, 'person');
  return { chart: makeChart(person) };
}
