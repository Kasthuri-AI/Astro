import { makeChart, ashtakoota, porutham, POR, SPAN, ashtakootaLevel, poruthamLevel, nadiOf } from '../engine/index.js';
import { validatePerson, validateStar } from '../utils/validate.js';

const asMatchInput = (c) => ({ nak: c.nak, rasi: c.rasi, lon: c.moon.lon });

function summarise(res) {
  const passed = res.filter((r) => r.ok === true).length;
  const checked = res.filter((r) => r.ok !== null).length;
  const flags = { rajjuFails: res[8].ok === false, vedhaFails: res[9].ok === false };
  return {
    items: res.map((r, i) => ({ key: i, name: POR[i].en, what: POR[i].what, ok: r.ok, score: r.ok === null ? null : (r.ok ? 1 : 0), max: 1, percentage: r.ok === null ? null : (r.ok ? 100 : 0), why: r.why })),
    passed, checked, percentage: checked ? Math.round((passed / checked) * 100) : 0, level: poruthamLevel(passed), flags,
  };
}

export function matching(body) {
  const bride = validatePerson(body?.bride, 'bride');
  const groom = validatePerson(body?.groom, 'groom');
  const bc = makeChart(bride), gc = makeChart(groom);
  const B = asMatchInput(bc), G = asMatchInput(gc);
  const ash = ashtakoota(B, G);
  const por = summarise(porutham(B, G, bc, gc));
  return {
    bride: bc, groom: gc,
    ashtakoota: { total: ash.total, max: 36, level: ashtakootaLevel(ash.total), kootas: ash.kootas },
    porutham: por,
    doshas: {
      nadi: nadiOf(B.nak) === nadiOf(G.nak),
      bhakoot: ash.kootas[6].v === 0,
      kuja: { bride: bc.mangal, groom: gc.mangal },
    },
  };
}

export function starMatching(body) {
  const b = validateStar(body?.bride, 'bride');
  const g = validateStar(body?.groom, 'groom');
  const lonOf = (s) => (s.nakshatra * 4 + s.pada - 1) * (SPAN / 4) + SPAN / 8;
  const mk = (s) => { const lon = lonOf(s); return { nak: s.nakshatra, rasi: Math.floor(lon / 30), lon }; };
  const B = mk(b), G = mk(g);
  return { bride: B, groom: G, porutham: summarise(porutham(B, G, null, null)) };
}
