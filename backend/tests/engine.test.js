import test from 'node:test';
import assert from 'node:assert/strict';
import { tropical } from '../src/engine/ephemeris.js';
import { makeChart, ashtakoota, porutham } from '../src/engine/index.js';

test('J2000 positions are close to reference values', () => {
  const t = tropical(2451545.0);
  assert.ok(Math.abs(t[0] - 280.46) < 0.3, 'Sun');
  assert.ok(Math.abs(t[1] - 223.32) < 1.5, 'Moon');
  assert.ok(Math.abs(t[4] - 25.25) < 0.6, 'Jupiter');
  assert.ok(Math.abs(t[6] - 40.4) < 0.6, 'Saturn');
});

test('chart has nine planets, a lagna and dashas', () => {
  const c = makeChart({ date: '1996-05-14', time: '06:30', lat: 17.385, lon: 78.4867, ayan: 'lahiri' });
  assert.equal(c.planets.length, 9);
  assert.ok(c.lagna >= 0 && c.lagna < 12);
  assert.equal(c.dashas.length, 9);
  assert.equal(Math.round(c.planets[7].lon % 360 - (c.planets[8].lon + 180) % 360), 0, 'Rahu and Ketu are opposite');
});

test('matching returns 8 kootas and 12 porutham entries', () => {
  const a = makeChart({ date: '1997-03-02', time: '10:15', lat: 17.38, lon: 78.48, ayan: 'lahiri' });
  const b = makeChart({ date: '1994-09-21', time: '05:40', lat: 17.68, lon: 83.21, ayan: 'lahiri' });
  const B = { nak: a.nak, rasi: a.rasi, lon: a.moon.lon }, G = { nak: b.nak, rasi: b.rasi, lon: b.moon.lon };
  const r = ashtakoota(B, G);
  assert.equal(r.kootas.length, 8);
  assert.ok(r.total >= 0 && r.total <= 36);
  for (const k of r.kootas) {
    assert.ok(k.percentage >= 0 && k.percentage <= 100);
    assert.equal(k.percentage, Math.round((k.v / k.max) * 100));
  }
  assert.equal(porutham(B, G, a, b).length, 12);
});
