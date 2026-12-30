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
/* wlasne: nazwy, których aplikacja nauczyła się od użytkownika: [{w: napis, id} albo {w: napis, set}] */
function rozpoznaj(surowy, wlasne = [], wymus = null) {
  const t = czysc(surowy), kand = [];
  for (const x of wlasne) if (x.id && RZECZ[x.id]) { const p = traf([x.w], t); if (p) kand.push({ id: x.id, p: p + .2 }); }
  for (const r of [...NAZWANE, ...BRON]) { const p = traf(r.og ? r.al : [r.n, ...(r.al || [])], t); if (p) kand.push({ id: r.id, p: r.og ? p - .3 : p + .05 }); }
  let slot = null, sp = 0;
  for (const s in SLOWA) { const p = traf(SLOWA[s], t); if (p > sp) { sp = p; slot = s; } }
  if (wymus && wymus[0] !== 'w') { slot = wymus; for (const k of [...kand]) if (RZECZ[k.id].s !== slot) kand.splice(kand.indexOf(k), 1); }
  let grupa = null;
  for (const [id, n, al] of [...SETY, ...MARKI]) { const p = traf([n, ...al], t); if (p && (!grupa || p > grupa.p)) grupa = { id, n, p }; }
  for (const x of wlasne) if (x.set) { const g = [...SETY, ...MARKI].find(g => g[0] === x.set), p = g && traf([x.w], t); if (p) grupa = { id: x.set, n: g[1], p: p + .1 }; }
  if (grupa && slot) kand.push({ id: grupa.id + '-' + slot, p: grupa.p });
  kand.sort((a, b) => b.p - a.p);
  return { id: kand[0] ? kand[0].id : null, grupa, slot, talent: TALENTY.filter(x => traf([x, ...(TALPL[x] || [])], t)) };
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
/* ---- atrybuty i rekalibracja ---- */
const ATR = {
  chc: ['szansę na trafienie krytyczne', ['critical hit chance', 'crit chance', 'szansa na trafienie krytyczne', 'szansa traf krytyczne', 'szansa trafienie krytyczne']], chd: ['obrażenia od trafienia krytycznego', ['critical hit damage', 'crit damage', 'obrazenia od trafienia krytycznego', 'obrazenia od trafien krytycznych', 'obrazenia krytyczne', 'obrazenia traf krytyczne', 'obrazenia trafienie krytyczne']],
  hsd: ['obrażenia od trafienia w głowę', ['headshot damage', 'obrazenia od strzalow w glowe', 'obrazenia od trafien w glowe', 'obrazenia od trafienia w glowe', 'obrazenia traf w glowe', 'obrazenia glowa']], wh: ['panowanie nad bronią', ['weapon handling', 'panowanie nad bronia', 'panowanie bron']],
  sd: ['obrażenia od umiejętności', ['skill damage', 'obrazenia umiejetnosci', 'obrazenia od umiejetnosci']], sh: ['przyspieszenie umiejętności', ['skill haste', 'przyspieszenie umiejetnosci']], rs: ['naprawę umiejętności', ['repair skills', 'naprawa umiejetnosci', 'umiejetnosci naprawcze', 'umiejetnosci naprawy']],
  se: ['efekty statusu', ['status effects', 'efekty statusu']], reg: ['regenerację pancerza', ['armor regeneration', 'armor regen', 'regeneracja pancerza']], exp: ['odporność na wybuchy', ['explosive resistance', 'odpornosc na wybuchy']],
  hz: ['ochronę przed zagrożeniami', ['hazard protection', 'ochrona przed zagrozeniami']], hp: ['zdrowie', ['health', 'zdrowie']]
};
const RDZEN = { r: ['czerwony (obrażenia od broni)', ['weapon damage', 'obrazenia bron', 'obrazenia broni', 'obrazenia od broni']], y: ['żółty (poziom umiejętności)', ['skill tier', 'poziom umiejetnosci']], b: ['niebieski (pancerz)', ['armor', 'pancerz']] };
/* Czego build chce na zwykłych atrybutach; brak wpisu = tylko rdzeń i talent */
const CHCE = { healer: ['rs', 'sh'], foam: ['se', 'sh'], refactor: ['sd', 'sh'], 'hotshot-1': ['hsd', 'wh'], tank: null };
const chce = z => z in CHCE ? CHCE[z] : ['chc', 'chd'];
function atrybuty(surowy) {
  const out = { rdzen: null, atr: [], pl: /obrazenia|szansa|umiejetnosci|pancerz|panowani/.test(czysc(surowy)), proto: /prototyp|rozszerzeni|schemat/.test(czysc(surowy)) };
  const wiersze = surowy.split('\n').map(x => x.trim()).filter(Boolean), sklej = []; /* długie nazwy łamią się na dwie linie */
  wiersze.forEach((l, i) => { sklej.push(l); const n = wiersze[i + 1]; if (n && /\d/.test(l) && !/\d/.test(n) && czysc(n).length < 22) sklej.push(l + ' ' + n); });
  for (const l of sklej) {
    if (/\b(do|o|na) (obrazen|panowani|szans|pojemn|przyspiesz|regener)|\bobrazen\b/.test(czysc(l))) continue; /* opis talentu, nie atrybut */
    const t = czysc(l), txt = t.replace(/[0-9 ]+/g, ' ').trim(); if (txt.length < 5) continue;
    const zapas = /\d/.test(l) ? 12 : 3; /* linia atrybutu jest krótka; dłuższa to opis talentu */
    let naj = null;
    for (const a in ATR) for (const w of ATR[a][1]) { if (txt.length > w.length + zapas) continue; const p = traf([w], t); if (p && (!naj || p + w.length / 200 > naj.p)) naj = { a, p: p + w.length / 200 }; }
    for (const c of ['r', 'y']) for (const w of RDZEN[c][1]) { if (txt.length > w.length + zapas) continue; const p = traf([w], t); if (p && (!naj || p + w.length / 200 > naj.p)) naj = { c, p: p + w.length / 200 }; }
    if (!naj && /\d/.test(l) && /^[a-z]{0,2} ?(total )?(armor|pancerz|pancerza)( [a-z]{1,3})*$/.test(txt)) naj = { c: 'b' };
    if (!naj) continue;
    if (naj.c) out.rdzen = out.rdzen || naj.c; else if (!out.atr.includes(naj.a)) out.atr.push(naj.a);
  }
  return out;
}
/* Porada pod build: ile zmian trzeba. Jedna = rekalibracja, więcej = szukaj innej sztuki. */
function porada(id, zid, od) {
  const r = RZECZ[id], z = ZESTAWY[zid]; if (r.x || r.s === 'w' || (!od.rdzen && !od.atr.length)) return null;
  od = { ...od, atr: od.atr.slice(0, r.typ === 'set' ? 1 : 2) }; /* set ma jeden atrybut, marka dwa; dalej na karcie są już premie */
  const k = SLOTS.findIndex(([s]) => s === r.s), zm = [], w = chce(zid); let uw = ''; const tal = (z.t || {})[r.s];
  if (od.rdzen && od.rdzen !== z.core[k]) zm.push('rdzeń na ' + RDZEN[z.core[k]][0]);
  if (w && r.typ) { const brak = w.filter(a => !od.atr.includes(a)); for (const a of od.atr) if (!w.includes(a)) zm.push(`${ATR[a][0]} na ${ATR[brak.shift() || w[0]][0]}`); }
  if (tal && r.typ === 'marka' && TALENTY.includes(tal) && !(od.talent || []).includes(tal)) { if (od.pl) uw = 'talent ma być ' + talN(tal) + ', sprawdź na karcie'; else zm.push('talent na ' + talN(tal)); }
  return { zid, z, zm, uw };
}
function porady(id, od) { return uzycie(id).filter(u => !u.zam).map(u => porada(id, u.zid, od)).filter(Boolean).sort((a, b) => a.zm.length - b.zm.length); }
/* ---- ekran ekwipunku: kolorowe kropki pod przedmiotami (duża = rdzeń, małe = atrybuty i modyfikacja) ---- */
function kropki({ data: a, width: W, height: H }, naj = .034) {
  const kl = new Uint8Array(W * H);
  for (let i = 0, p = 0; p < kl.length; i += 4, p++) {
    const r = a[i], g = a[i + 1], b = a[i + 2];
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), c = mx - mn; if (mx < 95 || c < mx * .22) continue; /* odcień zamiast jasności: działa przy różnych telewizorach */
    const h = mx === r ? ((g - b) / c * 60 + 360) % 360 : mx === g ? (b - r) / c * 60 + 120 : (r - g) / c * 60 + 240;
    if ((h > 306 || h < 16) && c > mx * .36) kl[p] = 1; else if (h > 174 && h < 221 && mx > 115) kl[p] = 2; else if (h > 40 && h < 58 && c > mx * .5 && mx > 130) kl[p] = 3;
  }
  const byl = new Uint8Array(W * H), stos = [], pl = [], min = W * .0065, max = W * naj;
  for (let s = 0; s < kl.length; s++) {
    if (!kl[s] || byl[s]) continue;
    const k = kl[s]; let x0 = W, x1 = 0, y0 = H, y1 = 0, n = 0; byl[s] = 1; stos.push(s);
    while (stos.length) {
      const p = stos.pop(), x = p % W, y = (p - x) / W; n++;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const X = x + dx, Y = y + dy, q = Y * W + X; if (X >= 0 && Y >= 0 && X < W && Y < H && kl[q] === k && !byl[q]) { byl[q] = 1; stos.push(q); } }
    }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, d = (w + h) / 2;
    if (d >= min && d <= max && w / h > .6 && w / h < 1.65 && n / (w * h) > .28) pl.push({ k: ' rby'[k], x: (x0 + x1) / 2, y: (y0 + y1) / 2, d });
  }
  pl.sort((p, q) => p.x - q.x);
  const uz = new Set(), rz = [];
  for (const p of pl) {
    if (uz.has(p)) continue; const r = [p]; let o = p;
    for (;;) { const n = pl.find(q => !uz.has(q) && !r.includes(q) && q.x > o.x && q.x - o.x > p.d * .65 && q.x - o.x < p.d * 1.75 && Math.abs(q.y - o.y) < p.d * .4 && q.d < p.d * 1.02 && q.d > p.d * .4); if (!n) break; r.push(n); o = n; }
    if (r.length >= 2 && r.length <= 4) { r.forEach(q => uz.add(q)); rz.push(r); }
  }
  return { pl, rz, kl };
}

/* Kropki -> części: dwie kolumny (maska/kamizelka/kabura, plecak/rękawice/nakolanniki), trzy rzędy */
function ekwipunek(img) {
  const { pl, rz, kl } = kropki(img), W = img.width; if (rz.length < 3) return null;
  const med = l => [...l].sort((a, b) => a - b)[l.length >> 1], D = med(rz.map(r => r[0].d)), g = rz.filter(r => r[0].d > D * .75 && r[0].d < D * 1.3).map(r => r[0]);
  const xs = g.map(p => p.x).sort((a, b) => a - b); let ciec = 0, prz = 0;
  for (let i = 1; i < xs.length; i++) if (xs[i] - xs[i - 1] > prz) { prz = xs[i] - xs[i - 1]; ciec = (xs[i] + xs[i - 1]) / 2; }
  if (prz < D * 7 || prz > D * 26) return null;
  const kol = [g.filter(p => p.x < ciec), g.filter(p => p.x > ciec)], X = kol.map(k => med(k.map(p => p.x)));
  const rdz = g.filter(p => X.some(x => Math.abs(p.x - x) < D * .8)); for (const p of pl) if (!rdz.includes(p) && p.d > D * .75 && p.d < D * 1.3 && X.some(x => Math.abs(p.x - x) < D * .8)) rdz.push(p);
  const rzedy = []; for (const p of [...rdz].sort((a, b) => a.y - b.y)) { const r = rzedy[rzedy.length - 1]; if (r && p.y - r.y < D * 2) r.l.push(p); else rzedy.push({ y: p.y, l: [p] }); }
  if (rzedy.length !== 3) return null;
  const h1 = rzedy[1].y - rzedy[0].y, h2 = rzedy[2].y - rzedy[1].y; if (h1 / h2 > 1.5 || h2 / h1 > 1.5) return null;
  const barwa = (x, y) => { const n = [0, 0, 0, 0], R = Math.max(2, D * .3); for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (i * i + j * j <= R * R) n[kl[Math.round(y + j) * W + Math.round(x + i)] || 0]++; const s = n[0] + n[1] + n[2] + n[3], m = n.indexOf(Math.max(n[1], n[2], n[3]), 1); return n[m] / s > .33 ? ' rby'[m] : null; };
  const out = {};
  rzedy.forEach((r, j) => r.l.forEach(p => {
    const s = ['mb', 'cg', 'hk'][j][p.x < ciec ? 0 : 1], zn = rz.find(q => q[0] === p); let kr = zn ? zn.slice(1).map(q => q.k) : [];
    if (!zn) for (const o of [1.3, 2.5, 3.6]) { const b = barwa(p.x + o * D, p.y); if (!b) break; kr.push(b); }
    const mod = 'mcb'.includes(s) && kr.length > 1 ? kr.pop() : null; if (kr.length) out[s] = { rdzen: p.k, atr: kr, mod };
  }));
  return Object.keys(out).length >= 4 ? out : null;
}
/* Karta przedmiotu (R2): w nagłówku duża kropka rdzenia, a daleko po prawej w tym samym wierszu kropki atrybutów i modyfikacji.
   Liczba kropek musi pasować do części, a rdzeń do odczytanego tekstu; inaczej nie zgadujemy. */
function naglowek(img, id, rdzen) {
  const r = RZECZ[id]; if (!r || r.x || r.s === 'w') return null; /* bez tekstu rdzenia: tylko czerwony lub niebieski, a wynik musi potwierdzić więcej klatek */
  const ile = (r.typ === 'set' ? 1 : 2) + ('mcb'.includes(r.s) ? 1 : 0), { pl } = kropki(img, .09); let naj = null;
  for (const p of pl) {
    if (rdzen ? p.k !== rdzen : p.k === 'y') continue;
    const obok = pl.filter(q => q !== p && Math.abs(q.y - p.y) < p.d * 1.5 && q.x - p.x > p.d * 8.5 && q.x - p.x < p.d * 23 && q.d > p.d * .5 && q.d < p.d * 1.1).sort((a, b) => a.x - b.x);
    for (let i = 0; i + ile <= obok.length; i++) {
      const l = obok.slice(i, i + ile), odst = (a, b) => b.x - a.x < p.d * 1.7 && b.x - a.x > p.d * .5;
      if (!l.every((q, j) => !j || odst(l[j - 1], q)) || (obok[i + ile] && odst(l[ile - 1], obok[i + ile])) || (i && odst(obok[i - 1], l[0]))) continue;
      const w = (l[0].x - p.x) / p.d; /* prawdziwy rdzeń leży bliżej atrybutów niż odznaka na ikonie */ if (!naj || w < naj.w) naj = { w, k: p.k, kr: l.map(q => q.k) };
    }
  }
  if (!naj) return null; const kr = [...naj.kr], mod = 'mcb'.includes(r.s) ? kr.pop() : null;
  return { rdzen: naj.k, atr: kr, mod };
}
const BARWA = { r: ['czerwony', 'czerwoną'], b: ['niebieski', 'niebieską'], y: ['żółty', 'żółtą'] };
const barwaAtr = a => ['chc', 'chd', 'hsd', 'wh'].includes(a) ? 'r' : ['sd', 'sh', 'rs', 'se'].includes(a) ? 'y' : 'b';
/* Porada z samych kolorów */
function kolory(zid, s, k) {
  const z = ZESTAWY[zid], w = chce(zid), chciany = z.core[SLOTS.findIndex(([x]) => x === s)], out = [];
  if (k.rdzen !== chciany) out.push(`${BARWA[k.rdzen][0]} rdzeń na ${RDZEN[chciany][0]}`);
  if (w) { const c = barwaAtr(w[0]), n = k.atr.filter(a => a !== c); if (n.length) out.push(`${BARWA[n[0]][0]} atrybut na ${ATR[w[0]][0]}`); if (k.mod && k.mod !== c) out.push(`${BARWA[k.mod][1]} modyfikację na ${BARWA[c][1]}`); }
  return out;
}
/* Który build najbardziej przypomina to, co nosisz */
const noszony = zal => { const m = new Set(Object.values(zal).map(x => x && x.id).filter(Boolean)); return Object.keys(ZESTAWY).map(id => ({ id, g: dobierz(id, m).gotowe })).sort((a, b) => b.g - a.g); };
/* Co zmienić: zal = założone {slot: {id, rdzen, atr, talent, proto}}, kol = kolory ze zdjęcia ekwipunku */
function plan(zid, zal, mam, kol = {}) {
  const z = ZESTAWY[zid], ma = new Set([...mam, ...Object.values(zal).map(x => x && x.id).filter(Boolean)]), d = dobierz(zid, ma), out = [];
  const nosze = ['w1', 'w2'].map(s => zal[s] && zal[s].id).filter(Boolean);
  for (const [s, cel, l, t] of [['w1', d.w1, z.w1, z.w1t], ['w2', d.w2, z.w2, z.w2t]]) {
    if (!l) continue; const e = { s, n: zal[s], cel: cel || l[0], tal: t, kroki: [] };
    if (nosze.length) { if (!cel) e.kroki.push({ t: 'zdobadz', i: l[0] }); else if (!nosze.includes(cel)) e.kroki.push({ t: 'zaloz', i: cel }); }
    out.push(e);
  }
  for (const [s] of SLOTS) {
    const n = zal[s], c = d.sloty[s], ideal = z.s[s][0], e = { s, n, cel: c ? c.i : ideal, kroki: [] };
    const jest = n && n.id && c && c.i === n.id;
    if (n && c && !jest) e.kroki.push({ t: 'zaloz', i: c.i });
    if (n && (!c || c.st === 'alt')) e.kroki.push({ t: 'zdobadz', i: ideal });
    const kn = n && !n.atr.length && n.kolory, p = jest && !kn ? porada(n.id, zid, n) : null;
    if (p) { p.zm.forEach(x => e.kroki.push({ t: 'zmien', x, proto: n.proto })); if (p.uw) e.kroki.push({ t: 'sprawdz', x: p.uw }); }
    if (!p && kol[s] && (!n || jest) && !(n && RZECZ[n.id].x)) kolory(zid, s, kol[s]).forEach(x => e.kroki.push({ t: 'zmien', x, kolor: 1 }));
    if (jest && kn && !RZECZ[n.id].x) kolory(zid, s, kn).forEach(x => e.kroki.push({ t: 'zmien', x, proto: n.proto }));
    if (jest && RZECZ[n.id].typ && !n.atr.length && !kn && !e.kroki.length && !kol[s]) e.kroki.push({ t: 'sprawdz', x: 'nie odczytałem atrybutów. Na karcie przewiń prawy panel do góry i zeskanuj jeszcze raz' });
    e.kol = kol[s]; out.push(e);
  }
  return { z, set: d.set, lista: out, ile: out.reduce((a, e) => a + e.kroki.filter(k => k.t !== 'sprawdz').length, 0) };
}
/* Krótka rada do trybu na żywo: co zrobić z tą rzeczą pod wybrany build */
function rada(id, zid, od) {
  const r = RZECZ[id], u = uzycie(id), tu = u.find(x => x.zid === zid), inne = u.filter(x => !x.zam && x.zid !== zid).map(x => x.z.n), bn = ZESTAWY[zid].n;
  if (tu && !tu.zam) {
    const p = od.atr.length || !od.kolory ? porada(id, zid, od) : null, zm = r.x || r.s === 'w' ? [] : p ? p.zm : od.kolory ? kolory(zid, r.s, od.kolory) : [];
    const wiem = r.x || r.s === 'w' || od.atr.length || od.kolory;
    if (zm.length > 1 && !od.proto) return { k: 'moze', t: 'Szukaj lepszej', o: `Do buildu ${bn} trzeba by zmienić: ${zm.join('; ')}. Zwykły przedmiot ma tylko jedną rekalibrację.`, m: 'Szukaj lepszej sztuki.' };
    if (zm.length) return { k: 'moze', t: 'Zostaw i popraw', o: `Zmień ${zm.join('; ')}. ${od.proto ? 'R2 → Przypisz schemat.' : 'Punkt majsterkowicza, a w prototypie R2 → Przypisz schemat.'}`, m: `Zostaw. Zmień ${zm.join(', oraz ')}.`.replace(/ \([^)]*\)/g, '') };
    return { k: 'tak', t: 'Zostaw', o: `Pasuje do buildu ${bn}.${wiem ? '' : ' Atrybutów jeszcze nie widzę, pokaż nagłówek karty z kropkami.'}${p && p.uw ? ' ' + p.uw[0].toUpperCase() + p.uw.slice(1) + '.' : ''}`, m: 'Zostaw, pasuje do buildu.' };
  }
  if (r.x) return { k: 'tak', t: 'Zostaw', o: `Egzotyk. ${inne.length ? 'Pasuje do: ' + inne.slice(0, 3).join(', ') + '.' : 'Nie rozkładaj.'}`, m: 'Egzotyk, zostaw.' };
  if (tu) return { k: 'moze', t: 'Zamiennik', o: `Do buildu ${bn} tylko na przeczekanie.${inne.length ? ' Lepiej pasuje do: ' + inne.slice(0, 2).join(', ') + '.' : ''}`, m: 'Zamiennik. Używaj, dopóki nie masz lepszej części.' };
  if (inne.length) return { k: 'moze', t: 'Do innego buildu', o: `Pasuje do: ${inne.slice(0, 3).join(', ')}.`, m: `Nie do tego buildu. Pasuje do: ${inne[0]}.` };
  return { k: 'nie', t: 'Raczej na części', o: 'Żaden build w aplikacji tego nie używa. Zostaw tylko, gdy ma prawie maksymalne atrybuty.', m: 'Raczej na części.' };
}
/* ---- Loot na dziś ---- */
/* Doba lootu zaczyna się o 8:00 UTC */
const dobaLootu = d => new Date(d.getTime() - 8 * 36e5).toISOString().slice(0, 10);
const LSLOT = { m: ['mask'], c: ['chest', 'chest piece', 'body armor', 'vest'], b: ['backpack'], g: ['glove'], h: ['holster'], k: ['kneepad'] };
const LSPL = { m: 'Maski', c: 'Kamizelki', b: 'Plecaki', g: 'Rękawice', h: 'Kabury', k: 'Nakolanniki' };
const LBRON = [['ar', /^(assault rifles?|ars?)$/, 'Karabinki szturmowe', /karabinki szturmowe/], ['mmr', /^(marksman rifles?|mmrs?)$/, 'Karabiny wyborowe', /karabiny wyborowe/], ['rifle', /^rifles?$/, 'Karabiny', /karabiny(?! szturmowe| wyborowe)/], ['smg', /^(sub ?machine guns?|smgs?)$/, 'Pistolety maszynowe', /pistolety maszynowe/], ['lmg', /^(light machine guns?|lmgs?)$/, 'LKM', /LKM/], ['shotgun', /^shotguns?$/, 'Strzelby', /strzelby/], ['pistol', /^pistols?$/, 'Pistolety', /pistolety(?! maszynowe)/]];
function lootCo(nazwa) {
  const c = czysc(nazwa), poc = (a, b) => a === b || a.startsWith(b + ' ') || b.startsWith(a + ' ');
  for (const [lista, typ] of [[SETY, 'set'], [MARKI, 'marka']]) { const x = lista.find(([, n]) => poc(c, czysc(n))); if (x) return { typ, id: x[0], pl: imie(x[0], x[1]) }; }
  for (const s in LSLOT) if (LSLOT[s].some(w => c === w || c === w + 's')) return { typ: 'slot', id: s, pl: LSPL[s] };
  const b = LBRON.find(([, r]) => r.test(c)); if (b) return { typ: 'bron', id: b[0], pl: b[2] };
  if (/^gear mods?$/.test(c)) return { typ: 'mod', id: 'gear', pl: 'Modyfikacje sprzętu' };
  if (/^skill mods?$/.test(c)) return { typ: 'mod', id: 'skill', pl: 'Modyfikacje umiejętności' };
  return { typ: 'inne', id: c, pl: LPL[c] || nazwa };
}
const zLootu = (i, co) => { const r = RZECZ[i], src = r.src || ''; if (/Tylko ze schematu/.test(src)) return false;
  return co.typ === 'set' || co.typ === 'marka' ? r.set === co.id : co.typ === 'slot' ? r.s === co.id && new RegExp('łup docelowy na ' + LSPL[co.id], 'i').test(src) : co.typ === 'bron' ? r.s === 'w' && /łup docelowy/i.test(src) && LBRON.find(b => b[0] === co.id)[3].test(src) : false; };
/* Co z dzisiejszej listy przyda się do buildu: najpierw braki, potem lepsze sztuki tego, co już jest */
function lootDnia(loot, zid, mam, teraz) {
  const dzis = dobaLootu(teraz), l = loot || {}, esc = l.esc && l.esc.data === dzis ? l.esc : null, mapa = l.mapa && l.mapa.data === dzis ? l.mapa : null;
  const z = ZESTAWY[zid], d = dobierz(zid, mam), grupy = {};
  const dodaj = (nazwa, gdzie) => { const co = lootCo(nazwa), k = co.typ + co.id; if (!grupy[k]) {
    const brak = [], jest = [];
    for (const [s] of SLOTS) for (const i of new Set([...z.s[s], ...(z.set ? [z.set + '-' + s] : [])])) if (RZECZ[i] && zLootu(i, co)) { const o = d.sloty[s], cel = z.s[s].includes(i); if (o && o.i === i) { if (!RZECZ[i].x) jest.push(i); } else if (cel && !mam.has(i) && !(o && o.st === 'own')) brak.push(i); }
    for (const w of ['w1', 'w2']) for (const i of z[w] || []) if (zLootu(i, co)) { if (d[w] === i) { if (!RZECZ[i].x) jest.push(i); } else if (!d[w] && !mam.has(i)) brak.push(i); }
    grupy[k] = { co, brak: [...new Set(brak)], jest: [...new Set(jest)], gdzie: [] };
  } grupy[k].gdzie.push(gdzie); };
  if (esc) { esc.misje.forEach(x => dodaj(x.l, { t: 'esc', m: x.m })); (esc.skrzynie || []).forEach(x => dodaj(x.l, { t: 'skrz', m: x.m })); }
  if (mapa) mapa.lista.forEach(x => dodaj(x.l, x));
  const g = Object.values(grupy).filter(x => x.brak.length || x.jest.length).sort((a, b) => (b.brak.length > 0) - (a.brak.length > 0) || (b.co.id === z.set) - (a.co.id === z.set) || b.brak.length - a.brak.length || b.jest.length - a.jest.length);
  return { dzis, esc, mapa, pod: g, klucze: new Set(g.map(x => x.co.typ + x.co.id)) };
}

if (typeof module !== 'undefined') module.exports = { lootCo, lootDnia, dobaLootu, dobierz, nastepny, ranking, kalendarz, rozpoznaj, uzycie, czysc };
