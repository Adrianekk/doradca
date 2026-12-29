/* Czysta logika: dobór zestawu, kalendarz, rozpoznawanie nazwy. Bez dostępu do strony, więc łatwo ją testować. */
const NASZE = new Set(); /* rzeczy używane w którymkolwiek buildzie */
for (const z of Object.values(ZESTAWY)) for (const l of [...Object.values(z.s), z.w1 || [], z.w2 || []]) l.forEach(i => NASZE.add(i));
for (const [id] of SETY) for (const [s] of SLOTS) NASZE.add(id + '-' + s);

/* Najlepsze ułożenie z tego, co masz. Pilnuje: jeden egzotyczny ubiór, jedna egzotyczna broń, 4 części setu. */
function dobierz(zid, mam) {
  const z = ZESTAWY[zid], opcje = SLOTS.map(([s]) => {
    const lista = z.s[s], o = lista.filter(i => mam.has(i)).map(i => ({ i, p: i === lista[0] ? 1 : .9, st: 'own' }));
    const zam = z.set && z.set + '-' + s;
    if (zam && mam.has(zam) && !lista.includes(zam)) o.push({ i: zam, p: .55, st: 'alt' });
    return [...o, null];
  });
  let naj = null;
  const maxSet = z.set ? 1.5 : 0;
  (function idz(k, wyb, pkt, egz, set) {
    if (k === 6) {
      const suma = pkt + (z.set ? (set >= 4 ? maxSet : set * .2) : 0);
      if (!naj || suma > naj.suma + 1e-9) naj = { suma, wyb: [...wyb], set };
      return;
    }
    for (const o of opcje[k]) {
      const r = o && RZECZ[o.i];
      if (r && r.x && egz) continue;
      wyb.push(o); idz(k + 1, wyb, pkt + (o ? o.p : 0), egz || !!(r && r.x), set + (r && r.set === z.set ? 1 : 0)); wyb.pop();
    }
  })(0, [], 0, false, 0);
  const w1 = (z.w1 || []).find(i => mam.has(i)) || null;
  const w2 = (z.w2 || []).find(i => mam.has(i) && i !== w1 && !(RZECZ[i].x && w1 && RZECZ[w1].x)) || (z.w2 || []).find(i => mam.has(i) && !RZECZ[i].x) || null;
  let suma = naj.suma, max = 6 + maxSet;
  if (z.w1) { max += 1.5; if (w1) suma += w1 === z.w1[0] ? 1.5 : 1.35; }
  if (z.w2) { max += .5; if (w2) suma += .5; }
  return { id: zid, z, sloty: Object.fromEntries(SLOTS.map(([s], k) => [s, naj.wyb[k]])), set: naj.set, w1, w2, gotowe: suma / max };
}
/* Co zdobyć najpierw: brak, który najbardziej podnosi gotowość */
function nastepny(zid, mam) {
  const z = ZESTAWY[zid], baza = dobierz(zid, mam).gotowe;
  let naj = null;
  for (const i of new Set([...SLOTS.map(([s]) => z.s[s][0]), ...(z.w1 || []).slice(0, 1), ...(z.w2 || []).slice(0, 1)])) {
    if (mam.has(i)) continue;
    const zysk = dobierz(zid, new Set([...mam, i])).gotowe - baza;
    if (zysk > .001 && (!naj || zysk > naj.zysk + 1e-9)) naj = { i, zysk };
  }
  return naj && naj.i;
}
/* Kolejność: gotowość, przy remisie ranking; w trakcie premii do umiejętności buildy na umiejętnościach idą lekko w górę */
function ranking(tryb, mam, premiaSkill) {
  return tryb.z.map((id, k) => { const d = dobierz(id, mam); d.pkt = d.gotowe - k * .02 + (tryb.pve && premiaSkill && d.z.skill ? .06 : 0); return d; }).sort((a, b) => b.pkt - a.pkt);
}
/* ---- daty: lokalne, RRRR-MM-DD; wydarzenia zmieniają się o 9:00 ---- */
const dzien = t => { const [r, m, d] = t.split('-').map(Number); return new Date(r, m - 1, d, 9); };
const krotko = t => { const [, m, d] = t.split('-').map(Number); return d + '.' + String(m).padStart(2, '0'); };
function kalendarz(lista, teraz) {
  const ok = lista.filter(e => /^\d{4}-\d\d-\d\d$/.test(e.od) && /^\d{4}-\d\d-\d\d$/.test(e.do) && dzien(e.do) > teraz).sort((a, b) => a.do < b.do ? -1 : a.do > b.do ? 1 : 0);
  return { trwa: ok.filter(e => dzien(e.od) <= teraz), potem: ok.filter(e => dzien(e.od) > teraz).sort((a, b) => a.od < b.od ? -1 : 1) };
}
/* ---- rozpoznawanie ze zrzutu ---- */
const czysc = t => t.toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/['’`]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
/* najmniejsza liczba błędów przy szukaniu wzoru w dowolnym miejscu tekstu */
function bledy(wzor, tekst) {
  let p = Array.from({ length: wzor.length + 1 }, (_, i) => i), min = p[wzor.length];
  for (const ch of tekst) {
    const n = [0];
    for (let i = 1; i <= wzor.length; i++) n[i] = Math.min(p[i] + 1, n[i - 1] + 1, p[i - 1] + (wzor[i - 1] === ch ? 0 : 1));
    p = n; if (p[wzor.length] < min) min = p[wzor.length];
  }
  return min;
}
const traf = (nazwy, tekst) => Math.max(0, ...nazwy.map(czysc).map(w => {
  if (w.length < 6) return (' ' + tekst + ' ').includes(' ' + w + ' ') ? .8 + w.length / 1000 : 0;
  const b = bledy(w, tekst), ile = 1 - b / w.length; return ile >= .82 ? ile + w.length / 1000 : 0;
}));
const SLOWA = { m: ['mask', 'maska'], c: ['chest', 'vest', 'body armor', 'kamizelka', 'napiersnik'], b: ['backpack', 'plecak'], g: ['gloves', 'rekawice', 'rekawiczki'], h: ['holster', 'kabura'], k: ['kneepads', 'knee pads', 'nakolanniki', 'ochraniacze'] };
function rozpoznaj(surowy) {
  const t = czysc(surowy), kand = [];
  for (const r of [...NAZWANE, ...BRON]) { const p = traf([r.n, ...(r.al || [])], t); if (p) kand.push({ id: r.id, p: p + .05 }); }
  let slot = null, sp = 0;
  for (const s in SLOWA) { const p = traf(SLOWA[s], t); if (p > sp) { sp = p; slot = s; } }
  let grupa = null;
  for (const [id, n, al] of [...SETY, ...MARKI]) { const p = traf([n, ...al], t); if (p && (!grupa || p > grupa.p)) grupa = { id, n, p }; }
  if (grupa && slot) kand.push({ id: grupa.id + '-' + slot, p: grupa.p });
  kand.sort((a, b) => b.p - a.p);
  return { id: kand[0] ? kand[0].id : null, grupa, slot, talent: TALENTY.filter(x => traf([x], t)) };
}
/* Do czego rzecz pasuje */
function uzycie(id) {
  const r = RZECZ[id], out = [];
  for (const [zid, z] of Object.entries(ZESTAWY)) {
    const l = r.s === 'w' ? [...(z.w1 || []), ...(z.w2 || [])] : z.s[r.s];
    const k = l.indexOf(id);
    if (k >= 0) out.push({ zid, z, naj: r.s === 'w' ? (z.w1 || [])[0] === id || (z.w2 || [])[0] === id : k === 0 });
    else if (r.set && r.set === z.set) out.push({ zid, z, zam: 1 });
  }
  return out.sort((a, b) => (b.naj ? 2 : b.zam ? 0 : 1) - (a.naj ? 2 : a.zam ? 0 : 1));
}
if (typeof module !== 'undefined') module.exports = { dobierz, nastepny, ranking, kalendarz, rozpoznaj, uzycie, czysc };
