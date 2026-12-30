/* Ekran i zapis. Dane: data.js, logika: logika.js */
{
const $ = i => document.getElementById(i), esc = t => String(t ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const KLUCZ = 'doradca-td2', ik = s => `<svg aria-hidden="true"><use href="#i-${s}"/></svg>`;
const czyt = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const stan = { tab: 'zestaw', tryb: 'rajd', build: null, glos: true, zoom: 0, ...(czyt(KLUCZ + '-ekran') || {}) };
let mam = new Set(((czyt(KLUCZ) || {}).mam || []).filter(i => RZECZ[i]));
let kal = { sprawdzono: null, sezon: '', wydarzenia: [] }, ogl = { pobrano: null, wpisy: [], wykryte: [] };
const pamietaj = () => { try { localStorage.setItem(KLUCZ + '-ekran', JSON.stringify({ tab: stan.tab, tryb: stan.tryb, build: stan.build, glos: stan.glos, zoom: stan.zoom })); } catch {} };
function zapisz() {
  try { localStorage.setItem(KLUCZ, JSON.stringify({ wersja: 1, mam: [...mam] })); $('save').textContent = 'Zapisane w telefonie'; }
  catch { $('save').textContent = 'Zapis niedostępny'; }
}
const NAUKA = KLUCZ + '-nazwy'; let nauka = (czyt(NAUKA) || []).filter(x => x && x.w && (RZECZ[x.id] || x.set));
/* nazwa wskazana na karcie zastępuje tłumaczenie z gwiazdką */
const nazwyZGry = () => { for (const k in UZ) delete UZ[k]; for (const x of nauka) { const k = x.set || x.id, o = (x.o || '').replace(/^[^\p{L}]+|[^\p{L}\d.)]+$/gu, ''); if (WL[k] && o.length > 3) UZ[k] = o; } };
const zapNauka = () => { try { localStorage.setItem(NAUKA, JSON.stringify(nauka)); } catch {} nazwyZGry(); sprzet(); };
nazwyZGry();
const ZAL = KLUCZ + '-zalozone'; let zal = {}, kol = {};
{ const x = czyt(ZAL) || {}; for (const s in x.zal || {}) if (x.zal[s] && (!x.zal[s].id || RZECZ[x.zal[s].id])) zal[s] = x.zal[s]; kol = x.kol || {}; }
const zapZal = () => { try { localStorage.setItem(ZAL, JSON.stringify({ zal, kol })); } catch {} };
const kr = r => imie(r.set || r.id, r.n), pelna = r => kr(r) !== r.n ? `${kr(r)} (${r.n})` : r.n;
const nazwa = i => { const r = RZECZ[i]; return kr(r) + (r.typ ? ', ' + SLOT[r.s].toLowerCase() : ''); };
/* kolor kafelka jak w grze */
const rzadkosc = (r, s) => r.x ? 'k-x' : s && zal[s] && zal[s].id === r.id && zal[s].proto ? 'k-p' : r.typ === 'set' ? 'k-s' : 'k-z';
const KOLOR = { r: 'czerwony rdzeń', b: 'niebieski rdzeń', y: 'żółty rdzeń' };
let cofnij = null, tt;
function dymek(t, f) { $('toast').firstElementChild.textContent = t; $('undo').hidden = !f; cofnij = f; $('toast').hidden = false; clearTimeout(tt); tt = setTimeout(() => $('toast').hidden = true, 5000); }
function ustaw(ids, wart, cicho) {
  const przed = new Set(mam);
  ids.forEach(i => wart ? mam.add(i) : mam.delete(i));
  zapisz(); odmaluj();
  if (!cicho) dymek(ids.length > 1 ? `${wart ? 'Dodano' : 'Usunięto'}: ${kr(RZECZ[ids[0]])}, ${ids.length} szt.` : `${wart ? 'Dodano' : 'Usunięto'}: ${nazwa(ids[0])}`, () => { mam = przed; zapisz(); odmaluj(); });
}
const guzik = (i, t) => `<button type="button" class="tg" data-i="${i}" aria-pressed="${mam.has(i)}">${ik('ok')}${esc(t)}</button>`;

/* ---- Zestaw ---- */
const wszystkie = () => [...kal.wydarzenia, ...(ogl.wykryte || []).filter(w => !kal.wydarzenia.some(k => czysc(k.nazwa) === czysc(w.nazwa || '') || (k.od === w.od && k.do === w.do)))];
function zestaw() {
  const tryb = TRYBY.find(t => t.id === stan.tryb) || TRYBY[0], k = kalendarz(wszystkie(), new Date());
  const premia = k.trwa.some(e => e.skill), lista = ranking(tryb, mam, premia);
  const w = lista.find(d => d.id === stan.build) || lista[0], z = w.z, nast = nastepny(w.id, mam);
  $('acts').innerHTML = TRYBY.map(t => `<button type="button" data-tryb="${t.id}" aria-pressed="${t === tryb}">${t.n}</button>`).join('');
  const pct = Math.round(w.gotowe * 100);
  $('sum').innerHTML = `<div class="pct" style="--p:${pct}%">${pct}%</div><h2>${esc(z.n)}</h2><p>${esc(z.rola)}</p>`;
  $('ev').hidden = !k.trwa.length;
  $('ev').innerHTML = `<div class="w">${k.trwa.filter(e => e.skill || !kal.wydarzenia.includes(e) || dzien(e.do) - new Date() < 10 * 864e5).slice(0, 2).map(e => `<span><b>${esc(e.pl || e.nazwa)} do ${krotko(e.do)}.</b> ${esc(e.rada || e.daje)}</span>`).join('')}</div>`;
  $('note').textContent = !mam.size ? 'Dotknij „Mam” przy rzeczach, które masz. Zestaw dopasuje się sam.'
    : z.set && w.set < 4 ? `Masz ${w.set} z 4 części setu. Bez czterech jego talent nie działa.` : pct === 100 ? 'Komplet. Teraz dopracuj atrybuty.' : 'Ułożone z tego, co masz. Naraz działa jeden egzotyczny ubiór i jedna egzotyczna broń.';
  const wiersz = (s, etyk, opc, wyb, core, tal) => {
    const best = opc[0], r = RZECZ[wyb ? wyb.i : best], kl = r.x ? 'x' : core || 'x', st = wyb ? wyb.st : 'miss';
    const nazwy = [...new Set(opc.slice(0, 2).map(i => kr(RZECZ[i])))].join(' lub ');
    const cel = wyb && wyb.st === 'alt' ? `Zamiennik. Docelowo: ${nazwy}. ${RZECZ[best].src}` : !wyb ? RZECZ[best].src + (RZECZ[best].q ? ' (sprawdź w grze)' : '') : '';
    const g = st === 'own' ? guzik(wyb.i, 'Mam') : opc.length === 1 ? guzik(best, 'Mam') : opc.slice(0, 4).map(i => guzik(i, 'Mam ' + kr(RZECZ[i]).replace(/ (Steelworks|Vyroba|Sombra|Holdings|Defense|Wear)$/, '').replace(', Harris & Co.', ''))).join('');
    return `<li class="${kl} ${st} ${rzadkosc(r, s)}"><span class="ic">${ik(s)}</span><div>${!wyb && best === nast ? '<span class="first">Zdobądź najpierw</span>' : ''}<small>${etyk}${r.x ? ' · egzotyk' : core ? ' · ' + KOLOR[core] : ''}</small><b>${esc(wyb ? kr(r) : nazwy)}</b>${kr(r) !== r.n ? `<small>${esc(r.n)}</small>` : ''}${tal ? `<small>${esc(tal)}</small>` : ''}${cel ? `<p class="src">${esc(cel)}</p>` : ''}<div class="acts">${g}</div></div></li>`;
  };
  const TAL = ['Obliterate', 'Glass Cannon', 'Opportunistic', 'Creeping Death', 'Kinetic Momentum', 'Vigilance', 'Intimidate', 'Unbreakable', 'Adrenaline Rush'];
  let h = '';
  if (z.w1) h += wiersz('w', 'Broń główna', z.w1, w.w1 && { i: w.w1, st: 'own' }, '', pol(z.w1t));
  if (z.w2) h += wiersz('w', 'Broń druga', z.w2, w.w2 && { i: w.w2, st: 'own' }, '', pol(z.w2t));
  SLOTS.forEach(([s, n], j) => { const t = (z.t || {})[s]; h += wiersz(s, n, z.s[s], w.sloty[s], z.core[j], t && (TAL.includes(t) ? 'Talent: ' + talN(t) : pol(t))); });
  $('slots').innerHTML = h; zmiany(w.id); lootKarta(w.id); lootLista(w.id); $('por2').innerHTML = opcjeB(w.id);
  SLOTS.forEach(([s], j) => { const o = w.sloty[s], g = $('f-' + s); g.setAttribute('class', o ? (RZECZ[o.i].x ? 'x' : z.core[j]) : 'miss'); });
  $('facts').innerHTML = [['Statystyki', pol(z.stat)], ['Rdzenie', z.rdz], ['Umiejętności', z.um], ['Specjalizacja', z.spec]].map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('');
  $('alth').textContent = 'Zestawy: ' + tryb.n;
  $('alts').innerHTML = lista.map(d => `<button type="button" data-build="${d.id}" aria-pressed="${d === w}"><b>${esc(d.z.n)}</b><span>${Math.round(d.gotowe * 100)}%</span><small>${esc(d.z.rola)}${premia && d.z.skill && tryb.pve ? ' · teraz z premią wydarzenia' : ''}</small><i style="--p:${Math.round(d.gotowe * 100)}%"></i></button>`).join('');
}
/* nazwy z poradników na polskie z gry */
const PO = [['Crit Chance', 'szansa na trafienie krytyczne'], ['Crit Damage', 'obrażenia od trafienia krytycznego'], ['Headshot Damage', 'obrażenia od trafienia w głowę'], ['Weapon Handling', 'panowanie nad bronią'], ['Skill Damage', 'obrażenia od umiejętności'], ['Skill Haste', 'przyspieszenie umiejętności'], ['Repair Skills', 'naprawa umiejętności'], ['Status Effects', 'efekty statusu'], ['Protection from Elites', 'ochrona przed elitami'], ['Damage to Armor', 'uszkodzenia pancerza'], ...Object.entries(TALN)];
const pol = t => { let x = t || ''; for (const [a, b] of PO) x = x.replaceAll(a, b); return x && x[0].toUpperCase() + x.slice(1); };
/* ---- Co zmienić ---- */
const opcjeB = zid => TRYBY.map(t => `<optgroup label="${t.n}">${t.z.map(i => `<option value="${t.id}:${i}"${t.id === stan.tryb && i === zid ? ' selected' : ''}>${esc(ZESTAWY[i].n)}</option>`).join('')}</optgroup>`).join('');
const DUZA = t => t[0].toUpperCase() + t.slice(1), SN = { ...SLOT, w1: 'Broń główna', w2: 'Broń druga' };
function zmiany(zid) {
  const jest = Object.keys(zal).length, k = Object.keys(kol).length; $('zm').hidden = !jest && !k; if (!jest && !k) return;
  const p = plan(zid, zal, mam, kol), bez = SLOTS.filter(([s]) => !zal[s]).map(([, n]) => n.toLowerCase());
  $('zmh').textContent = p.ile ? `Co zmienić: ${p.ile}` : 'Nic nie musisz zmieniać';
  $('zmo').textContent = `Porównuję z buildem ${p.z.n}. ` + (!jest ? 'To odczyt samych kolorów. Zeskanuj karty przedmiotów, żeby sprawdzić nazwy i atrybuty.' : bez.length ? `Nie zeskanowano: ${bez.join(', ')}.` : 'Zeskanowano wszystkie części.');
  $('por').innerHTML = opcjeB(zid);
  const krok = x => x.t === 'zaloz' ? `<b>Załóż: ${esc(nazwa(x.i))}</b><small>Masz to w ekwipunku</small>` : x.t === 'zdobadz' ? `<b>Zdobądź: ${esc(nazwa(x.i))}</b><small>${esc(RZECZ[x.i].src)}</small>`
    : x.t === 'zmien' ? `<b>Zmień ${esc(x.x)}</b><small>${/modyfik/.test(x.x) ? 'W ekwipunku: Modyfikacja (kwadrat)' : x.proto ? `R2 → Przypisz schemat → ${/^talent/.test(x.x) ? 'Talent' : /rdzeń/.test(x.x) ? 'Rdzeń' : 'Atrybut'} wymienny` : 'Punkt majsterkowicza: rekalibracja. W prototypie R2 → Przypisz schemat'}</small>` : `<small>${esc(DUZA(x.x))}</small>`;
  $('zml').innerHTML = [...p.lista].filter(e => e.n || e.kroki.length || (e.kol && !e.kroki.length)).sort((a, b) => !!b.kroki.length - !!a.kroki.length).map(e => {
    const r = e.n && e.n.id && RZECZ[e.n.id], kl = !e.kroki.length ? 'dobrze ' : '', c = e.kol ? e.kol.rdzen : e.n && e.n.rdzen || 'x';
    return `<li class="${kl}${c} ${r ? rzadkosc(r, e.s) : ''}"><span class="ic">${ik(e.s[0] === 'w' ? 'w' : e.s)}</span><div><small>${SN[e.s]}${r ? ': ' + esc(kr(r)) : e.n ? ': ' + esc(e.n.nap || 'inna część') : ''}</small>${e.kroki.length ? `<ul class="kr">${e.kroki.map(x => `<li>${krok(x)}</li>`).join('')}</ul>` : e.n && !e.n.id ? '<b>Nie znam tej nazwy</b>' : `<b>Zostaw</b>${e.tal ? `<small>Powinna mieć: ${esc(pol(e.tal))}</small>` : ''}`}${wskaz(e)}</div></li>`; }).join('');
}
/* nieznana część: wskaż, co to jest, a potem linię z nazwą; reszta setu rozpozna się sama */
const wskaz = e => !e.n || e.s[0] === 'w' ? '' : !e.n.id ? `<select data-wskaz="${e.s}" aria-label="Co to jest: ${SN[e.s]}"><option value="">Wskaż, co to jest</option>${Object.values(RZECZ).filter(r => r.s === e.s).map(r => `<option value="${r.id}">${esc(r.typ ? kr(r) : pelna(r))}</option>`).join('')}</select>`
  : e.n.linie ? `<small style="margin-top:8px">Dotknij nazwy z gry, a zapamiętam ją:</small><div class="acts">${e.n.linie.map(x => `<button type="button" class="tg" data-linia="${esc(x)}" data-s="${e.s}">${esc(x)}</button>`).join('')}<button type="button" class="tg" data-linia="" data-s="${e.s}">Żadna</button></div>` : '';
function naucz(s, napis) {
  const n = zal[s], r = RZECZ[n.id], w = czysc(napis), linie = n.linie; delete n.linie; let ile = 0;
  if (w) {
    nauka = nauka.filter(x => x.w !== w); nauka.push({ w, o: napis, ...(r.typ ? { set: r.set } : { id: r.id }) }); zapNauka();
    for (const x in zal) if (!zal[x].id && zal[x].linie) { const q = rozpoznaj(zal[x].linie.join('\n'), nauka, x); if (q.id) { zal[x].id = q.id; delete zal[x].linie; mam.add(q.id); ile++; } }
    dymek(ile ? `Zapamiętane. Rozpoznałem też ${ile} ${ile === 1 ? 'inną część' : 'inne części'}` : 'Zapamiętane na przyszłość');
  }
  zapisz(); zapZal(); dopasuj(); odmaluj();
}
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.wskaz && t.value) { const n = zal[t.dataset.wskaz]; n.id = t.value; mam.add(t.value); zapisz(); zapZal(); dopasuj(); odmaluj(); }
  if (t.id === 'por' || t.id === 'por2') { [stan.tryb, stan.build] = t.value.split(':'); pamietaj(); zestaw(); t.focus({ preventScroll: true }); }
});
const linieZ = t => [...new Set(t.split('\n').map(x => x.replace(/^[^\p{L}]+|[^\p{L}.]+$/gu, '').replace(/\s+/g, ' ')).filter(x => czysc(x).replace(/[^a-z]/g, '').length >= 5 && !/\d/.test(x) && x.length < 45 && x.length / x.split(' ').length >= 4.5))].filter(x => !Object.values(ATR).some(a => traf(a[1], czysc(x))) && !Object.values(RDZEN).some(a => traf(a[1], czysc(x))) && !/prototyp|egzotyk|schemat|wymienn|rozszerzeni|poziom|wartosc|powrot|kumulac|sekund|pocisk|obrazen|przeciwnik|strzel/.test(czysc(x)) && !Object.values(SLOWA).some(l => l.includes(czysc(x)))).slice(0, 6);
function dopasuj() { /* po skanie: pokaż build najbliższy temu, co nosisz */
  if (!Object.values(zal).some(x => x.id)) return;
  const l = noszony(zal), t = TRYBY.find(t => t.id === stan.tryb) || TRYBY[0], wt = l.filter(x => t.z.includes(x.id)), w = wt[0] && wt[0].g > l[0].g - .08 ? wt[0] : l[0];
  if (!t.z.includes(w.id)) stan.tryb = TRYBY.find(x => x.z.includes(w.id)).id;
  stan.build = w.id; pamietaj();
}
function koniec() { zamknij(); zapZal(); dopasuj(); odmaluj(); pokaz('zestaw'); $('zm').scrollIntoView({ block: 'start' }); }
/* zapis jednej założonej części; zwraca slot */
function wloz(id, od, nap, sesjaBroni) { /* nap: linie tekstu, gdy nazwa nieznana */
  const r = id && RZECZ[id]; let s = r ? r.s : od.slot; if (!s) return null;
  if (s === 'w') { const i = sesjaBroni.indexOf(id); if (i < 0) sesjaBroni.push(id); const n = sesjaBroni.indexOf(id); if (n > 1) return null; s = n ? 'w2' : 'w1'; }
  zal[s] = { id: id || null, rdzen: od.rdzen, atr: od.atr, talent: od.talent, proto: od.proto, pl: od.pl, kolory: od.kolory || undefined, nap: !id && nap && nap[0] || undefined, linie: !id && nap && nap.length ? nap : undefined };
  if (id && !mam.has(id)) { mam.add(id); zapisz(); }
  delete kol[s]; zapZal(); return s;
}
/* ---- Sprzęt ---- */
const uzyte = i => NASZE.has(i);
function sprzet() {
  const f = czysc($('q').value), pas = (...t) => !f || t.some(x => czysc(x).includes(f));
  const grupa = (t, l) => l.length ? `<h3 class="grp">${t}</h3><div class="list">${l.map(r => guzik(r.id, pelna(r))).join('')}</div>` : '';
  const siatka = (t, l) => { const w = l.filter(([id, n, al]) => pas(n, imie(id, n), ...al)); return w.length ? `<h3 class="grp">${t}</h3>` + w.map(([id, n]) => { const sl = SLOTS.filter(([s]) => uzyte(id + '-' + s)); return `<div class="set ${l === SETY ? 'k-s' : 'k-z'}"><div class="hd"><b>${esc(imie(id, n))}${imie(id, n) !== n ? `<small>${esc(n)}</small>` : ''}</b>${sl.length > 1 ? `<button type="button" class="all" data-all="${id}">Wszystkie</button>` : ''}</div><div class="six">${sl.map(([s, sn]) => `<button type="button" data-i="${id}-${s}" aria-pressed="${mam.has(id + '-' + s)}" aria-label="${esc(imie(id, n))}, ${sn}">${ik(s)}<span>${{ m: 'Maska', c: 'Kamiz.', b: 'Plecak', g: 'Rękaw.', h: 'Kabura', k: 'Kolana' }[s]}</span></button>`).join('')}</div></div>`; }).join('') : ''; };
  $('gear').innerHTML = grupa('Broń', BRON.filter(r => pas(r.n, kr(r)))) + grupa('Egzotyki', NAZWANE.filter(r => r.x && pas(r.n, kr(r)))) + grupa('Nazwane', NAZWANE.filter(r => !r.x && pas(r.n, kr(r)))) + siatka('Sety', SETY) + siatka('Marki', MARKI) || '<p class="hint" style="margin-top:16px">Nic takiego nie ma w buildach aplikacji.</p>';
}
function odmaluj() {
  zestaw();
  const n = mam.size, j = n % 10, d = n % 100;
  $('cnt').textContent = !n ? 'Lista jest pusta.' : `Masz ${n} ${n === 1 ? 'rzecz' : j > 1 && j < 5 && (d < 12 || d > 14) ? 'rzeczy' : 'rzeczy'}.`;
  document.querySelectorAll('#v-sprzet [data-i],#v-zdjecie [data-i]').forEach(b => b.setAttribute('aria-pressed', mam.has(b.dataset.i)));
}
/* ---- Wydarzenia ---- */
const plDzien = t => { const d = new Date(t); return isNaN(d) ? '' : d.toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric' }); };
const li = (e, now) => `<li class="${now ? 'now' : ''}"><div class="d">${krotko(e.od)}<small>do ${krotko(e.do)}</small></div><div><b>${esc(e.pl || e.nazwa)}</b>${e.pl ? `<small>${esc(e.nazwa)}</small>` : ''}${esc(e.daje || '')}${e.rada ? `<small style="display:block;margin-top:4px;font-size:15px">${esc(e.rada)}</small>` : ''}${/^https:\/\//.test(e.link || '') ? `<small style="display:block;margin-top:4px;font-size:15px">Wykryte automatycznie, <a href="${esc(e.link)}" target="_blank" rel="noopener">sprawdź w ogłoszeniu</a></small>` : ''}</div></li>`;
function wydarzenia() {
  const k = kalendarz(wszystkie(), new Date());
  $('sez').textContent = kal.sezon ? 'Sezon ' + kal.sezon : 'Wydarzenia';
  $('kiedy').textContent = (kal.sprawdzono ? `Kalendarz sprawdzony ${plDzien(kal.sprawdzono + 'T12:00')}. ` : 'Nie udało się wczytać kalendarza. ') + 'Zmiany wchodzą około 9:00 czasu polskiego.';
  $('cal').innerHTML = k.trwa.map(e => li(e, 1)).join('') + k.potem.map(e => li(e)).join('') || '<li><div class="d">–</div><div><b>Brak zapisanych wydarzeń</b>Kalendarz się skończył. Sprawdź ogłoszenia poniżej.</div></li>';
  $('ogh').textContent = ogl.pobrano ? `Pobrane automatycznie ${plDzien(ogl.pobrano)}.` : 'Pojawią się po włączeniu automatycznego pobierania (opis w pliku INSTRUKCJA).';
  $('ogl').innerHTML = (ogl.wpisy || []).filter(w => /^https:\/\//.test(w.link)).map(w => `<li style="grid-template-columns:minmax(0,1fr)"><div><b><a href="${esc(w.link)}" target="_blank" rel="noopener">${esc(w.tytul)}</a></b><small>${esc(plDzien(w.data))}</small></div></li>`).join('');
}
/* ---- Loot na dziś ---- */
const REG = { 'Washington, D.C.': 'Waszyngton', 'New York': 'Nowy Jork' };
/* większość miejsc ma w polskiej wersji nazwy angielskie; tu wyjątki, a z gwiazdką własne tłumaczenia */
const MIEJ = { 'The Pentagon': 'Pentagon', 'Capitol Building': 'Kapitol', 'DARPA Research Labs': 'Laboratoria badawcze DARPA', 'DCD Headquarters': 'Siedziba Agencji Epidemiologicznej', 'Bank Headquarters': 'Siedziba Banku', 'Lincoln Memorial': 'Mauzoleum Lincolna', 'American History Museum': 'Narodowe Muzeum Historii Amerykańskiej', 'Federal Emergency Bunker': 'Bunkier', 'Camp White Oak': 'Obozowisko White Oak', 'White House': 'Biały Dom',
  'Dark Zone East': 'Strefa Mroku Wschód', 'Dark Zone South': 'Strefa Mroku Południe', 'Dark Zone West': 'Strefa Mroku Zachód', 'Stranded Tanker': 'Unieruchomiony tankowiec*', 'H5 Refinery': 'Rafineria H5*', 'The Art Museum': 'Muzeum Sztuki*', 'CERA Clinic': 'Klinika CERA*', 'DUMBO Skate Park': 'Skatepark DUMBO*', 'Coney Island Ballpark': 'Stadion Coney Island*', 'Coney Island Amusement Park': 'Wesołe miasteczko Coney Island*', 'Washington National Airport': 'Lotnisko Washington National*' };
const miejsce = m => MIEJ[m] ? `${MIEJ[m]} (${m})` : m, godzLootu = () => new Date(new Date().setUTCHours(8, 0, 0, 0)).toLocaleTimeString('pl-PL', { hour: 'numeric', minute: '2-digit' });
const gdzieLoot = x => x.t === 'esc' ? `Eskalacja*: ${miejsce(x.m)}` : x.t === 'skrz' ? 'Eskalacja*, sprzedawca prototypów: dzisiejsza skrzynia' : `${{ twierdza: 'Twierdza', dzielnica: 'Dzielnica na mapie', dz: 'Strefa', misja: 'Misja' }[x.t]}: ${miejsce(x.m)}`;
const zrodloL = () => { const u = ogl.loot && ogl.loot.zrodlo; return `<a href="${/^https:\/\/prototrack\.gg\//.test(u || '') ? esc(u) : 'https://prototrack.gg/target-loot/target-loot.php'}" target="_blank" rel="noopener">ProtoTrack.gg</a>`; };
const czesci = l => l.map(i => RZECZ[i].typ ? SLOT[RZECZ[i].s].toLowerCase() : nazwa(i) + (/schemat/i.test(RZECZ[i].src) ? ' (najpierw zdobądź schemat)' : '')).join(', ');
function lootKarta(zid) {
  const L = lootDnia(ogl.loot, zid, mam, new Date()), jest = L.esc || L.mapa; $('dz').hidden = !ogl.loot;
  if (!ogl.loot) return;
  const pod = L.pod.slice(0, 3), braki = pod.some(g => g.brak.length);
  $('dzo').innerHTML = !jest ? `Dzisiejsza lista jeszcze się nie pobrała, zwykle pojawia się do południa. Od razu zobaczysz ją na ${zrodloL()}.` : !pod.length ? 'Dziś nic pod ten build nie wypada. Wybierz inny build albo sprawdź jutro.' : braki ? `Pod build ${esc(ZESTAWY[zid].n)}. Loot zmienia się codziennie o ${godzLootu()}.` : `Do buildu ${esc(ZESTAWY[zid].n)} dziś nie wypada nic, czego Ci brakuje. Poniżej okazja na sztuki z lepszymi atrybutami. Zmiana o ${godzLootu()}.`;
  $('dzl').innerHTML = pod.map(g => `<li><b>${esc(g.co.pl)}</b><small>${g.gdzie.slice(0, 3).map(x => esc(gdzieLoot(x))).join('<br>')}</small><small><strong>${g.brak.length ? 'Brakuje Ci' : 'Lepsza sztuka'}:</strong> ${esc(czesci(g.brak.length ? g.brak : g.jest))}</small></li>`).join(''); $('dzl').hidden = !pod.length;
}
function lootLista(zid) {
  const L = lootDnia(ogl.loot, zid, mam, new Date()), traf = l => { const c = lootCo(l); return L.klucze.has(c.typ + c.id); };
  $('lto').innerHTML = L.esc || L.mapa ? `Zmiana codziennie o ${godzLootu()}. Pomarańczowe pasują do buildu ${esc(ZESTAWY[zid].n)}. Źródło: ${zrodloL()}.` : `Dzisiejsza lista jeszcze się nie pobrała. Od razu zobaczysz ją na ${zrodloL()}.`;
  const w = x => `<li${traf(x.l) ? ' class="pod"' : ''}><b>${esc(lootCo(x.l).pl)}</b><small>${esc(x.et || miejsce(x.m))}</small></li>`, ul = l => `<ul class="loot">${l.map(w).join('')}</ul>`;
  let h = '';
  if (L.esc) h += `<h3>Eskalacja* (Escalation)</h3>${ul(L.esc.misje)}` + (L.esc.skrzynie.length ? `<h3>Skrzynie u sprzedawcy prototypów</h3>${ul(L.esc.skrzynie.map(x => ({ ...x, et: /weapon/i.test(x.m) ? 'Skrzynia z bronią' : 'Skrzynia ze sprzętem' })))}` : '');
  if (L.mapa) for (const r of new Set(L.mapa.lista.map(x => x.r))) { const l = L.mapa.lista.filter(x => x.r === r), n = l.filter(x => traf(x.l)).length; h += `<details><summary>${esc(REG[r] || r)}, miejsc: ${l.length}${n ? `, pod Twój build: ${n}` : ''}</summary>${ul([...l].sort((a, b) => traf(b.l) - traf(a.l)).map(x => ({ ...x, et: gdzieLoot(x) })))}</details>`; }
  $('ltl').innerHTML = h;
}
async function pobierz(reczne) {
  const we = async p => { const r = await fetch(p, { cache: 'no-store' }); if (!r.ok) throw 0; return r.json(); };
  const [a, b] = await Promise.allSettled([we('wydarzenia.json'), we('ogloszenia.json')]);
  if (a.value && Array.isArray(a.value.wydarzenia)) kal = a.value;
  if (b.value && Array.isArray(b.value.wpisy)) ogl = b.value;
  wydarzenia(); zestaw();
  if (reczne) dymek(a.value ? (navigator.onLine ? 'Kalendarz odświeżony' : 'Brak sieci, pokazuję zapisany') : 'Nie udało się pobrać. Spróbuj z internetem');
}
/* ---- Zrzut ---- */
const opis = id => { const u = uzycie(id); return u.length ? `<ul>${u.map(x => `<li><b>${esc(x.z.n)}</b>${x.naj ? ', najlepszy wybór' : x.zam ? ', jako zamiennik' : ', pasuje'}${RZECZ[id].s !== 'w' && !RZECZ[id].x ? `. ${KOLOR[x.z.core[SLOTS.findIndex(([s]) => s === RZECZ[id].s)]]}${(x.z.t || {})[RZECZ[id].s] ? ', ' + esc(x.z.t[RZECZ[id].s]) : ''}` : ''}</li>`).join('')}</ul>` : ''; };
const pozycje = `<option value="">Wybierz przedmiot</option>` + [['Broń', BRON], ['Egzotyki i nazwane', NAZWANE], ...[...SETY, ...MARKI].map(([id, n]) => [PL[id] ? `${PL[id]} (${n})` : n, SLOTS.map(([s]) => RZECZ[id + '-' + s])])].map(([g, l]) => `<optgroup label="${esc(g)}">${l.map(r => `<option value="${r.id}">${esc(r.typ ? kr(r) + ': ' + SLOT[r.s] : pelna(r))}</option>`).join('')}</optgroup>`).join('');
$('pick').innerHTML = pozycje;
function werdykt(id) {
  if (!id) return ['moze', 'Nie rozpoznano', 'Wskaż przedmiot na liście poniżej.'];
  const r = RZECZ[id], u = uzycie(id);
  if (r.x) return ['tak', 'Zostaw', 'Egzotyków nie rozkładaj, nawet gdy teraz nie pasują.'];
  if (u.some(x => !x.zam)) return ['tak', 'Zostaw', 'Pasuje do buildów poniżej. Popraw rekalibracją najwyżej jedną cechę.'];
  if (u.length) return ['moze', 'Zapasowy', 'Przyda się, dopóki nie masz docelowej części.'];
  return ['nie', 'Raczej na części', 'Nie używa go żaden build w aplikacji. Zostaw tylko, jeśli ma prawie maksymalne atrybuty.'];
}
const karta = id => { const [k, t, o] = werdykt(id); return `<div class="v ${k}"><h3>${t}</h3><p>${o}</p></div><div class="in">${id ? `<b>${esc(nazwa(id))}</b>${opis(id)}<div>${guzik(id, mam.has(id) ? 'W moim sprzęcie' : 'Dodaj do sprzętu')}</div>` : ''}</div>`; };
$('pick').addEventListener('change', e => { $('use').innerHTML = e.target.value ? `<div class="ver">${karta(e.target.value)}</div>` : ''; });
let ocr, url;
const skrypt = src => new Promise((ok, zle) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = zle; document.head.append(s); });
async function silnik(log) {
  if (!window.Tesseract) await skrypt('ocr/tesseract.min.js');
  const p = x => new URL(x, document.baseURI).href;
  return Tesseract.createWorker(['eng', 'pol'], 1, { workerPath: p('ocr/worker.min.js'), corePath: p('ocr/core'), langPath: p('ocr/jezyki'), logger: log });
}
function plotno(zr, sx, sy, sw, sh, naj) { const sk = Math.min(2.6, naj / Math.max(sw, sh)), c = document.createElement('canvas'); c.width = sw * sk; c.height = sh * sk; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(zr, sx, sy, sw, sh, 0, 0, c.width, c.height); return c; }
const piksele = c => c.getContext('2d').getImageData(0, 0, c.width, c.height);
function szary(zr, sx, sy, sw, sh, naj, szum) { /* zostawia jasne litery, odcina tło: różnica od średniej z otoczenia */
  const c = plotno(zr, sx, sy, sw, sh, naj), d = piksele(c), a = d.data, W = c.width, H = c.height, g = new Float32Array(W * H), S = new Float64Array((W + 1) * (H + 1)), R = Math.max(12, Math.round(Math.max(W, H) * .016));
  for (let p = 0, i = 0; p < g.length; p++, i += 4) g[p] = .3 * a[i] + .59 * a[i + 1] + .11 * a[i + 2];
  if (szum) { /* aparat szumi: uśrednij 3 na 3, potem łagodniej wzmacniaj */ const k = new Float32Array(g.length); for (let y = 0, p = 0; y < H; y++) for (let x = 0; x < W; x++, p++) k[p] = (g[x ? p - 1 : p] + g[p] + g[x < W - 1 ? p + 1 : p]) / 3; for (let y = 0, p = 0; y < H; y++) for (let x = 0; x < W; x++, p++) g[p] = (k[y ? p - W : p] + k[p] + k[y < H - 1 ? p + W : p]) / 3; }
  const prog = szum ? 16 : 8, moc = szum ? 3 : 4.2;
  for (let y = 0; y < H; y++) { let r = 0; for (let x = 0; x < W; x++) { r += g[y * W + x]; S[(y + 1) * (W + 1) + x + 1] = S[y * (W + 1) + x + 1] + r; } }
  for (let y = 0, p = 0; y < H; y++) { const y0 = Math.max(0, y - R), y1 = Math.min(H, y + R + 1); for (let x = 0; x < W; x++, p++) { const x0 = Math.max(0, x - R), x1 = Math.min(W, x + R + 1), sr = (S[y1 * (W + 1) + x1] - S[y0 * (W + 1) + x1] - S[y1 * (W + 1) + x0] + S[y0 * (W + 1) + x0]) / ((y1 - y0) * (x1 - x0)), v = 255 - Math.max(0, Math.min(255, (g[p] - sr - prog) * moc)), i = p * 4; a[i] = a[i + 1] = a[i + 2] = v; a[i + 3] = 255; } }
  c.getContext('2d').putImageData(d, 0, 0); return c;
}
let postep = () => {};
async function czytaj(plotno, psm = '3') {
  ocr = ocr || silnik(m => postep(m)).catch(e => { ocr = null; throw e; });
  const w = await ocr; await w.setParameters({ tessedit_pageseg_mode: psm }); const { data } = await w.recognize(plotno); return data.text;
}
const doradz = (id, od) => { const tu = p => (TRYBY.find(t => t.id === stan.tryb) || TRYBY[0]).z.includes(p.zid) ? 0 : 1, l = id ? (od.atr.length || !od.kolory ? porady(id, od) : uzycie(id).filter(u => !u.zam).map(u => ({ zid: u.zid, z: u.z, zm: kolory(u.zid, RZECZ[id].s, od.kolory) }))).sort((a, b) => tu(a) - tu(b) || a.zm.length - b.zm.length).slice(0, 3) : []; if (!l.length) return '';
  return `<div><b>Rekalibracja</b><ul>${l.map(p => `<li><b>${esc(p.z.n)}:</b> ${!p.zm.length ? 'atrybuty pasują' : p.zm.length === 1 ? 'zmień ' + esc(p.zm[0]) : `trzeba ${p.zm.length} zmian (${esc(p.zm.join('; '))}), szukaj lepszej sztuki`}${p.uw ? `. ${esc(p.uw[0].toUpperCase() + p.uw.slice(1))}` : ''}</li>`).join('')}</ul><small class="hint">Odczytano: ${esc([od.rdzen && 'rdzeń ' + RDZEN[od.rdzen][0], ...od.atr.map(a => ATR[a][0])].filter(Boolean).join(', '))}. Sprawdź z ekranem gry.</small></div>`; };
function pokazWynik(src, tekst, r, zKamery) {
  const od = { ...atrybuty(tekst), talent: r.talent, kolory: r.kolory };
  $('res').innerHTML = `<div class="ver"><img src="${src}" alt="Odczytany obraz"><div id="kr">${karta(r.id)}</div><div class="in" style="padding-top:0"><div id="rk">${doradz(r.id, od)}</div>${zKamery ? '<button type="button" class="big" id="nast">Skanuj następny</button>' : ''}${r.talent.length ? `<p>Widoczny talent: <b>${r.talent.map(esc).join(', ')}</b></p>` : ''}${!r.id && r.grupa ? `<p>Widzę ${esc(r.grupa.n)}, ale nie wiem, która to część.</p>` : ''}<label for="popr">${r.id ? 'Zła nazwa? Popraw' : 'Co to jest? Wskaż na liście'}</label><select id="popr">${pozycje}</select><div id="ucz"></div><details><summary>Odczytany tekst</summary><p class="hint" style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(tekst.trim() || 'Nic nie odczytano')}</p></details></div></div>`;
  $('popr').value = r.id || '';
  $('popr').addEventListener('change', e => { $('kr').innerHTML = karta(e.target.value || null); $('rk').innerHTML = doradz(e.target.value, od); ucz(e.target.value, tekst, r); });
}
/* Uczenie: użytkownik wskazuje linię z nazwą, aplikacja zapamiętuje ją dla tego przedmiotu lub setu */
function ucz(id, tekst, r) {
  const el = $('ucz'); if (!id || id === r.id) { el.innerHTML = ''; return; }
  const l = [...new Set(tekst.split('\n').map(x => x.replace(/\s+/g, ' ').trim()).filter(x => czysc(x).replace(/[^a-z]/g, '').length >= 5 && !/\d/.test(x)))].slice(0, 8);
  el.innerHTML = l.length ? `<p style="margin-top:10px"><b>Zapamiętać na przyszłość?</b> Dotknij linii z nazwą ${RZECZ[id].typ ? 'setu lub marki' : 'przedmiotu'}.</p><div class="acts">${l.map(x => `<button type="button" class="tg" data-ucz="${esc(x)}">${esc(x)}</button>`).join('')}</div>` : '';
  el.dataset.id = id; el.dataset.slot = r.slot || '';
}
function zapamietaj(napis) {
  const el = $('ucz'), id = el.dataset.id, x = RZECZ[id], w = czysc(napis);
  nauka = nauka.filter(n => n.w !== w); nauka.push({ w, o: napis, ...(x.typ && el.dataset.slot ? { set: x.set } : { id }) }); zapNauka(); zestaw();
  el.innerHTML = `<p style="margin-top:10px"><b>Zapamiętane.</b> Następnym razem rozpoznam: ${esc(napis)}</p>`;
}
const BLAD = '<div class="wait"><b>Nie udało się odczytać obrazu</b><p class="hint">Sprawdź internet i spróbuj jeszcze raz albo wybierz przedmiot z listy poniżej.</p></div>';
const cechy = (t, r) => ({ ...atrybuty(t), talent: r.talent, slot: r.slot });
async function pliki(lista) {
  zamknij(); const wiele = lista.length > 1; let kart = 0, ek = 0; const zle = [], bronie = [];
  $('res').innerHTML = '<div class="wait"><b id="wt">Przygotowuję odczyt…</b><p class="hint">Za pierwszym razem telefon pobiera moduł odczytu, około 10 MB.</p></div>';
  postep = () => {};
  for (const [n, plik] of lista.entries()) {
    const w = $('wt'); if (w) w.textContent = wiele ? `Czytam zdjęcie ${n + 1} z ${lista.length}…` : 'Czytam zdjęcie…';
    try {
      const b = await createImageBitmap(plik), e = ekwipunek(piksele(plotno(b, 0, 0, b.width, b.height, 1920)));
      if (e) { kol = e; ek++; for (const s in e) if (zal[s] && !zal[s].atr.length && !zal[s].rdzen) delete zal[s]; continue; }
      const p = szary(b, 0, 0, b.width, b.height, 2200), t0 = await czytaj(p) + '\n' + await czytaj(p, '11'), t = rozpoznaj(t0, nauka).id && atrybuty(t0).rdzen ? t0 : t0 + '\n' + await czytaj(szary(b, 0, 0, b.width, b.height, 2000, true), '11'), r = rozpoznaj(t, nauka); let hk = naglowek(piksele(plotno(b, 0, 0, b.width, b.height, 1400)), r.id, atrybuty(t).rdzen); if (!atrybuty(t).rdzen) hk = null;
      if (!wiele && !(r.id && atrybuty(t).proto && RZECZ[r.id].typ === 'set')) { if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(plik); r.kolory = hk; pokazWynik(url, t, r); return; }
      if (wloz(r.id, { ...cechy(t, r), kolory: hk }, r.id ? null : linieZ(t), bronie)) kart++; else zle.push(n + 1);
    } catch { if (!wiele) { $('res').innerHTML = BLAD; return; } zle.push(n + 1); }
  }
  $('res').innerHTML = zle.length ? `<div class="wait"><b>Nie rozpoznałem zdjęć: ${zle.join(', ')}</b><p class="hint">Wybierz takie zdjęcie osobno i wskaż przedmiot. Zapamiętam jego nazwę.</p></div>` : '';
  if (ek || kart) { koniec(); dymek(`${kart ? `Odczytane karty: ${kart}. ` : ''}${ek ? 'Kolory ekwipunku odczytane' : ''}${zle.length ? `. Nierozpoznane: ${zle.length}` : ''}`); }
}
/* ---- aparat na żywo: czyta klatkę za klatką; ta sama nazwa w dwóch z trzech ostatnich odczytów = trafienie ---- */
let strumien = null, sesja = 0, blokada = null, zOkna = false;
const PC = !!(navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia) && !/Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
async function zrodla() { /* na komputerze: okno gry albo urządzenie USB */
  if (!PC) return; const w = $('zrodlo').value, l = (await navigator.mediaDevices.enumerateDevices().catch(() => [])).filter(d => d.kind === 'videoinput' && d.deviceId);
  $('zrodlo').innerHTML = `<option value="okno">Okno gry (PS Remote Play)</option>${l.length ? l.map((d, i) => `<option value="${esc(d.deviceId)}">${esc(d.label || 'Kamera lub karta USB ' + (i + 1))}</option>`).join('') : '<option value="aparat">Kamera lub karta USB</option>'}`;
  if ([...$('zrodlo').options].some(o => o.value === w)) $('zrodlo').value = w; $('zrbox').hidden = false;
}
async function obrazZe() {
  const z = PC ? $('zrodlo').value : 'aparat', md = navigator.mediaDevices; zOkna = PC;
  if (z === 'okno') return md.getDisplayMedia({ audio: false, video: { frameRate: 8 } });
  if (PC && z !== 'aparat') return md.getUserMedia({ audio: false, video: { deviceId: { exact: z }, width: { ideal: 1920 }, height: { ideal: 1080 } } });
  return md.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 2560 }, height: { ideal: 1440 } } });
}
const mow = q => { const t = q.replace(/\*/g, ''); if (!stan.glos || !window.speechSynthesis) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'pl-PL'; const g = speechSynthesis.getVoices().find(v => /^pl/i.test(v.lang)); if (g) u.voice = g; speechSynthesis.speak(u); };
const malujGlos = () => { $('glos').setAttribute('aria-pressed', !!stan.glos); $('glos').textContent = stan.glos ? 'Głos włączony' : 'Głos wyłączony'; };
function przybliz(s) { /* zoom aparatu, jeśli telefon go udostępnia */
  const t = s.getVideoTracks()[0], c = t.getCapabilities ? t.getCapabilities().zoom : null; if (PC || !c || !(c.max > c.min)) return;
  const i = $('zoom'); i.min = c.min; i.max = Math.min(c.max, 8); i.step = c.step || .1; i.value = Math.min(i.max, Math.max(c.min, stan.zoom || c.min)); $('zoombox').hidden = false;
  i.oninput = () => { stan.zoom = +i.value; pamietaj(); t.applyConstraints({ advanced: [{ zoom: +i.value }] }).catch(() => {}); }; if (stan.zoom) i.oninput();
}
function pokazRade(id, zid, od) {
  const r = rada(id, zid, od); $('rada').hidden = false;
  $('rada').innerHTML = `<div class="v ${r.k}"><small>${esc(nazwa(id))}</small><h3>${esc(r.t)}</h3><p>${esc(r.o)}</p></div>`; mow(`${kr(RZECZ[id])}. ${r.m}`);
}
function zamknij() { sesja++; if (strumien) strumien.getTracks().forEach(t => t.stop()); strumien = null; $('wideo').srcObject = null; $('kam').hidden = true; $('skan').hidden = $('tryby').hidden = $('zywo').hidden = false; $('zywo').nextElementSibling.hidden = $('bubox').hidden = false; $('zrbox').hidden = !PC; $('rada').hidden = true; $('zoombox').hidden = true; $('v-zdjecie').classList.remove('zyw'); if (blokada) { blokada.release().catch(() => {}); blokada = null; } if (window.speechSynthesis) speechSynthesis.cancel(); }
function klatka(naj) { /* tylko to, co widać w ramce */
  const v = $('wideo'), W = v.videoWidth, H = v.videoHeight, k = v.clientWidth / v.clientHeight || .75;
  const w = Math.min(W, H * k), h = w / k; return [v, (W - w) / 2, (H - h) / 2, w, h, naj];
}
const zdjecie = () => { const [v, x, y, w, h] = klatka(), c = document.createElement('canvas'), s = Math.min(1, 900 / Math.max(w, h)); c.width = w * s; c.height = h * s; c.getContext('2d').drawImage(v, x, y, w, h, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', .8); };
const KOLEJ = ['m', 'b', 'c', 'g', 'h', 'k', 'w1', 'w2'];
let wymus = null, malujPasek = () => {};
async function skanuj(tryb) {
  const zest = tryb === 'zestaw', wsz = tryb === 'wszystko', zywo = tryb === 'zywo', byly = new Set(), bronie = [], najl = {}, glosy = {}; let ekr = '', nieznane = []; wymus = null;
  const dalej = s => { if (wymus === s) { wymus = null; nieznane = []; ost.length = 0; } }; /* bez automatu: ta sama karta mogłaby trafić do dwóch części */
  const ost = [];
  const pasek = () => $('post').innerHTML = KOLEJ.map(s => `<button type="button" data-czesc="${s}" class="${byly.has(s) ? 'ma' : ''}${wymus === s ? ' teraz' : ''}" aria-pressed="${wymus === s}" aria-label="${SN[s]}">${ik(s[0] === 'w' ? 'w' : s)}</button>`).join('');
  malujPasek = pasek;
  zamknij(); const ja = sesja, st = t => { if (ja === sesja) $('kst').textContent = t; };
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { dymek('Ta przeglądarka nie udostępnia aparatu. Wybierz plik'); return; }
  $('res').innerHTML = ''; $('kam').hidden = false; $('skan').hidden = $('tryby').hidden = true; $('post').hidden = $('gotowe').hidden = !zest; $('teraz').hidden = zest || wsz || zywo; $('zywo').hidden = $('zywo').nextElementSibling.hidden = $('zrbox').hidden = $('bubox').hidden = true; $('glos').hidden = !(zywo || zest); malujGlos(); $('v-zdjecie').classList.toggle('zyw', zywo); if (zywo || zest) mow(' '); pasek(); st('Włączam aparat…');
  let s;
  try { s = await obrazZe(); }
  catch (e) { if (ja !== sesja) return; zamknij(); $('res').innerHTML = `<div class="wait"><b>${e.name === 'NotAllowedError' ? 'Brak zgody na obraz' : 'Nie udało się włączyć aparatu'}</b><p class="hint">Zezwól na aparat dla tej strony w ustawieniach przeglądarki i spróbuj jeszcze raz. Możesz też wybrać plik.</p></div>`; return; }
  if (ja !== sesja) { s.getTracks().forEach(t => t.stop()); return; }
  strumien = s; const v = $('wideo'); document.querySelector('.ramka').classList.toggle('szer', zOkna); v.srcObject = s; try { await v.play(); } catch {}
  s.getVideoTracks()[0].onended = () => { if (ja === sesja) zamknij(); }; przybliz(s); if (PC) zrodla(); if (navigator.wakeLock) navigator.wakeLock.request('screen').then(b => ja === sesja ? blokada = b : b.release()).catch(() => {});
  const zid = stan.build && ZESTAWY[stan.build] ? stan.build : ranking(TRYBY.find(t => t.id === stan.tryb) || TRYBY[0], mam, false)[0].id;
  st(ocr ? 'Szukam nazwy przedmiotu…' : 'Pobieram moduł odczytu, tylko za pierwszym razem…');
  postep = m => { if (m.status === 'recognizing text') { postep = () => {}; st('Szukam nazwy przedmiotu…'); } };
  let puste = 0, poprz = null, ile = 0, nr = 0, ostId = null, bezId = 0;
  while (ja === sesja) {
    if (!v.videoWidth) { await new Promise(r => setTimeout(r, 150)); continue; }
    let t, kadr;
    try { kadr = zdjecie(); if (zest && !Object.keys(kol).length) { const e = ekwipunek(piksele(plotno(...klatka(1440)))); const ks = e && JSON.stringify(e); if (e && ks !== ekr) ekr = ks; else if (e) { kol = e; zapZal(); if (navigator.vibrate) navigator.vibrate(80); st('Kolory z ekranu ekwipunku odczytane. Teraz wciśnij R2 na pierwszej części.'); } } const [wlk, szum, tr] = zOkna ? [1920, false, nr % 2 ? '11' : '3'] : [[1700, true, '11'], [1400, true, '11'], [2000, true, '11'], [1700, false, '3']][nr % 4]; nr++; t = await czytaj(szary(...klatka(wlk), szum), tr); } catch { if (ja === sesja) { zamknij(); $('res').innerHTML = BLAD; } return; }
    if (ja !== sesja) return;
    const r = rozpoznaj(t, nauka, zest ? wymus : null); ost.push(r.id); if (ost.length > 3) ost.shift();
    let pewne = r.id && ost.filter(i => i === r.id).length >= 2;
    const od = cechy(t, r);
    if ((zest || zywo) && r.id) { /* zbieranie cech z kolejnych klatek; inna sztuka tej samej części zaczyna od nowa */
      if (zywo && (r.id !== ostId || bezId > 1)) { delete najl[r.id]; delete glosy[r.id]; } ostId = r.id; bezId = 0;
      const n = najl[r.id], inna = zywo && n && od.atr.length && n.atr.length && od.atr.join() !== n.atr.join(); if (inna) glosy[r.id] = [];
      od.rdzen = od.rdzen || (n && n.rdzen); od.proto = od.proto || !!(n && n.proto);
      const h = naglowek(piksele(plotno(...klatka(1200))), r.id, od.rdzen), g = glosy[r.id] = glosy[r.id] || []; if (h) { g.push(JSON.stringify(h)); if (g.length > 4) g.shift(); }
      const w = g.find(x => g.filter(y => y === x).length >= (od.rdzen ? 2 : 3)); if (w) { od.kolory = JSON.parse(w); od.rdzen = od.rdzen || od.kolory.rdzen; }
      if (n && n.atr.length > od.atr.length) od.atr = n.atr; if (n && !od.talent.length) od.talent = n.talent; najl[r.id] = od;
      od.ile = (n ? n.ile || 0 : 0) + 1; const x = RZECZ[r.id]; /* nie zaliczaj, zanim doczytasz atrybuty; po sześciu próbach trudno */
      if (pewne && x.typ && !od.atr.length && !od.kolory && od.ile < 6) { pewne = false; st(`Widzę: ${nazwa(r.id)}. Czytam atrybuty, przytrzymaj…`); await new Promise(r => setTimeout(r, 80)); continue; }
    } else if (!r.id) bezId++;
    if (zywo) {
      if (pewne) {
        const n = najl[r.id], k = r.id + JSON.stringify([rada(r.id, zid, n).t, rada(r.id, zid, n).o]);
        if (k !== poprz) { poprz = k; pokazRade(r.id, zid, n); if (!mam.has(r.id)) { mam.add(r.id); zapisz(); odmaluj(); } }
        st(`Build: ${ZESTAWY[zid].n}. Pokaż następny przedmiot.`); puste = 0;
      } else if (!r.id) { if (bezId > 3) poprz = null; st(++puste > 5 ? (zOkna ? 'Otwórz w grze kartę przedmiotu (R2).' : 'Nie widzę karty. Przybliż obraz albo przysuń telefon.') : `Build: ${ZESTAWY[zid].n}. Szukam karty przedmiotu…`); }
      await new Promise(r => setTimeout(r, 150)); continue;
    }
    if (zest) {
      if (pewne) { const s = wloz(r.id, najl[r.id], '', bronie); if (s && poprz !== r.id) { poprz = r.id; byly.add(s); dalej(s); pasek(); mow(`${SN[s]}, mam.`); if (navigator.vibrate) navigator.vibrate(80); } st(s ? `${nazwa(r.id)}: mam. ${byly.size < 8 ? 'Pokaż następną część.' : ''}` : 'Dwie bronie już są. Pokaż część ubioru.'); if (byly.size === 8) { koniec(); return; } }
      else if (!r.id && od.slot && od.atr.length) { nieznane.push(od.slot); if (nieznane.slice(-4).filter(s => s === od.slot).length === 4 && !byly.has(od.slot)) { wloz(null, od, linieZ(t), bronie); byly.add(od.slot); dalej(od.slot); pasek(); if (navigator.vibrate) navigator.vibrate(80); st(`${SLOT[od.slot]}: nie znam tej nazwy, zapisałem atrybuty. Pokaż następną część albo dotknij jej ikony.`); } }
      else if (!r.id) st(r.grupa ? `Widzę ${r.grupa.n}, szukam nazwy części…` : ++puste > 4 ? 'Podejdź bliżej do karty. Nie łapie? Dotknij niżej ikony części, którą pokazujesz.' : 'Szukam karty przedmiotu…');
      await new Promise(r => setTimeout(r, 100)); continue;
    }
    if (wsz && pewne) {
      if (r.id !== poprz) { poprz = r.id; if (!mam.has(r.id)) { ustaw([r.id], true); ile++; } if (navigator.vibrate) navigator.vibrate(80); }
      st(`${nazwa(r.id)}: jest na liście. Dodano teraz: ${ile}. Pokaż następny przedmiot.`); await new Promise(r => setTimeout(r, 120)); continue;
    }
    if (r.id && ost.filter(i => i === r.id).length >= 2) { zamknij(); if (navigator.vibrate) navigator.vibrate(80); pokazWynik(kadr, t, r, true); $('res').scrollIntoView({ block: 'start' }); return; }
    puste = r.id ? 0 : puste + 1;
    st(r.id ? `Widzę: ${nazwa(r.id)}. Sprawdzam…` : r.grupa ? `Widzę ${r.grupa.n}, szukam nazwy części…` : puste > 3 ? 'Podejdź bliżej, żeby karta wypełniła ramkę. Nie łapie? Kliknij „Zrób zdjęcie teraz” i wskaż przedmiot.' : 'Szukam nazwy przedmiotu…');
    await new Promise(r => setTimeout(r, 120));
  }
}
async function terazZdjecie() {
  if (!strumien || !$('wideo').videoWidth) return;
  const kadr = zdjecie(), p = szary(...klatka(2000)), q = szary(...klatka(2000), true); zamknij(); $('res').innerHTML = '<div class="wait"><b>Czytam zdjęcie…</b></div>';
  try { const t = await czytaj(p) + '\n' + await czytaj(p, '11') + '\n' + await czytaj(q, '11'); pokazWynik(kadr, t, rozpoznaj(t, nauka), true); } catch { $('res').innerHTML = BLAD; }
}
$('file').addEventListener('change', e => { const f = [...e.target.files]; e.target.value = ''; if (f.length) pliki(f); });
/* ---- nawigacja i zdarzenia ---- */
function pokaz(t) {
  stan.tab = ['zestaw', 'sprzet', 'wydarzenia', 'zdjecie'].includes(t) ? t : 'zestaw'; pamietaj();
  for (const x of ['zestaw', 'sprzet', 'wydarzenia', 'zdjecie']) $('v-' + x).hidden = x !== stan.tab;
  $('head').hidden = false; $('hero').hidden = $('acts').hidden = stan.tab !== 'zestaw'; $('head').style.paddingBottom = stan.tab === 'zestaw' ? '' : '14px';
  document.querySelectorAll('nav [data-tab]').forEach(b => b.dataset.tab === stan.tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  if (stan.tab !== 'zdjecie' && strumien) zamknij();
  scrollTo(0, 0);
}
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (d.tab) pokaz(d.tab);
  else if (d.tryb) { stan.tryb = d.tryb; stan.build = null; pamietaj(); zestaw(); document.querySelector(`[data-tryb="${d.tryb}"]`).focus(); }
  else if (d.build) { stan.build = d.build; pamietaj(); zestaw(); scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }
  else if (d.i) { const w = b.closest('#slots'); if (!stan.build && w) stan.build = $('alts').querySelector('[aria-pressed=true]').dataset.build; ustaw([d.i], !mam.has(d.i)); if (w) { const n = w.querySelector(`[data-i="${d.i}"]`); if (n) n.focus({ preventScroll: true }); } }
  else if (d.all) { const l = SLOTS.map(([s]) => d.all + '-' + s).filter(uzyte), w = !l.every(i => mam.has(i)); ustaw(l, w); }
  else if (b.id === 'undo' && cofnij) { cofnij(); $('toast').hidden = true; }
  else if (b.id === 'odsw') pobierz(true);
  else if (b.id === 'dzw') { pokaz('wydarzenia'); $('lt').scrollIntoView(); }
  else if (b.id === 'skan') { scrollTo(0, 0); skanuj('zestaw'); }
  else if (b.id === 'skanall') { scrollTo(0, 0); skanuj('wszystko'); }
  else if (b.id === 'zywo') { scrollTo(0, 0); skanuj('zywo'); }
  else if (b.id === 'glos') { stan.glos = !stan.glos; pamietaj(); malujGlos(); mow('Głos włączony'); if (!stan.glos && window.speechSynthesis) speechSynthesis.cancel(); }
  else if (b.id === 'skan1' || b.id === 'nast') { scrollTo(0, 0); skanuj('jeden'); }
  else if (b.id === 'gotowe') koniec();
  else if (b.id === 'zapomnij') { const a = zal, k = kol; zal = {}; kol = {}; zapZal(); zestaw(); dymek('Skan wyczyszczony', () => { zal = a; kol = k; zapZal(); zestaw(); }); }
  else if (b.id === 'stop') zamknij();
  else if (b.id === 'teraz') terazZdjecie();
  else if (d.ucz) zapamietaj(d.ucz);
  else if (d.linia !== undefined) naucz(d.s, d.linia);
  else if (d.czesc) { wymus = wymus === d.czesc ? null : d.czesc; malujPasek(); if (wymus) $('kst').textContent = `Pokaż: ${SN[wymus].toLowerCase()}`; }
  else if (b.id === 'eksp') { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ wersja: 1, mam: [...mam], nazwy: nauka })], { type: 'application/json' })); a.download = 'doradca-moj-sprzet.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
});
$('q').addEventListener('input', sprzet);
$('imp').addEventListener('change', async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { const pl = JSON.parse(await f.text()), l = pl.mam.filter(i => RZECZ[i]); if (Array.isArray(pl.nazwy)) { nauka = pl.nazwy.filter(x => x && typeof x.w === 'string' && (RZECZ[x.id] || x.set)); zapNauka(); } const p = new Set(mam); mam = new Set(l); zapisz(); odmaluj(); dymek(`Wczytano ${l.length} rzeczy`, () => { mam = p; zapisz(); odmaluj(); }); } catch { dymek('To nie jest plik z tej aplikacji'); } });
$('stan').textContent = `Buildy z poradników GrindOut, LepreStore i LFCarry, stan na ${STAN}. Nieoficjalna aplikacja fanowska.`;
zrodla(); sprzet(); odmaluj(); wydarzenia(); pokaz(stan.tab); pobierz();
document.addEventListener('visibilitychange', () => document.hidden ? strumien && !zOkna && zamknij() : pobierz());
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
}
