import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { handler } from '../src/app.js';

let server, base;
test.before(async () => {
  server = http.createServer(handler);
  await new Promise((r) => server.listen(0, r));
  base = `http://127.0.0.1:${server.address().port}`;
});
test.after(() => server.close());

const post = (p, body) => fetch(base + p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
const person = { name: 'Test', date: '1996-05-14', time: '06:30', place: 'Hyderabad' };

test('health', async () => {
  const r = await fetch(base + '/api/health');
  assert.equal(r.status, 200);
  assert.equal((await r.json()).ok, true);
});
test('horoscope accepts a known city', async () => {
  const r = await post('/api/horoscope', person);
  assert.equal(r.status, 200);
  const j = await r.json();
  assert.equal(j.chart.planets.length, 9);
});
test('horoscope rejects a bad date with a helpful message', async () => {
  const r = await post('/api/horoscope', { ...person, date: '14/05/1996' });
  assert.equal(r.status, 400);
  const j = await r.json();
  assert.equal(j.field, 'date');
});
test('matching works end to end', async () => {
  const r = await post('/api/matching', { bride: person, groom: { ...person, name: 'G', date: '1994-09-21', place: 'Guntur' } });
  assert.equal(r.status, 200);
  const j = await r.json();
  assert.equal(j.ashtakoota.max, 36);
  assert.equal(j.ashtakoota.kootas.length, 8);
  assert.ok(j.ashtakoota.kootas.every((k) => Number.isInteger(k.percentage) && k.percentage >= 0 && k.percentage <= 100));
  assert.equal(j.porutham.items.length, 12);
  assert.ok(Number.isInteger(j.porutham.percentage));
  assert.ok(j.porutham.items.every((item) => item.max === 1 && (item.percentage === null || [0, 100].includes(item.percentage))));
});
test('star matching validates pada', async () => {
  const bad = await post('/api/star-matching', { bride: { nakshatra: 3, pada: 9 }, groom: { nakshatra: 5, pada: 1 } });
  assert.equal(bad.status, 400);
  const ok = await post('/api/star-matching', { bride: { nakshatra: 3, pada: 2 }, groom: { nakshatra: 11, pada: 1 } });
  assert.equal(ok.status, 200);
});
test('unknown route is 404 JSON', async () => {
  const r = await fetch(base + '/api/nope');
  assert.equal(r.status, 404);
});
