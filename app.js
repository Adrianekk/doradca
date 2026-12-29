/* Ekran i zapis. Dane: data.js, logika: logika.js */
{
const $ = i => document.getElementById(i), esc = t => String(t ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const KLUCZ = 'doradca-td2', ik = s => `<svg aria-hidden="true"><use href="#i-${s}"/></svg>`;
const czyt = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const stan = { tab: 'zestaw', tryb: 'rajd', build: null, ...(czyt(KLUCZ + '-ekran') || {}) };
let mam = new Set(((czyt(KLUCZ) || {}).mam || []).filter(i => RZECZ[i]));
let kal = { sprawdzono: null, sezon: '', wydarzenia: [] }, ogl = { pobrano: null, wpisy: [], wykryte: [] };
const pamietaj = () => { try { localStorage.setItem(KLUCZ + '-ekran', JSON.stringify({ tab: stan.tab, tryb: stan.tryb, build: stan.build })); } catch {} };
function zapisz() {
  try { localStorage.setItem(KLUCZ, JSON.stringify({ wersja: 1, mam: [...mam] })); $('save').textContent = 'Zapisane w telefonie'; }
  catch { $('save').textContent = 'Zapis niedostępny'; }
}
const nazwa = i => { const r = RZECZ[i]; return r.n + (r.typ ? ', ' + SLOT[r.s].toLowerCase() : ''); };
const KOLOR = { r: 'czerwony rdzeń', b: 'niebieski rdzeń', y: 'żółty rdzeń' };
let cofnij = null, tt;
function dymek(t, f) { $('toast').firstElementChild.textContent = t; $('undo').hidden = !f; cofnij = f; $('toast').hidden = false; clearTimeout(tt); tt = setTimeout(() => $('toast').hidden = true, 5000); }
function ustaw(ids, wart, cicho) {
  const przed = new Set(mam);
  ids.forEach(i => wart ? mam.add(i) : mam.delete(i));
  zapisz(); odmaluj();
  if (!cicho) dymek(ids.length > 1 ? `${wart ? 'Dodano' : 'Usunięto'}: ${RZECZ[ids[0]].n}, ${ids.length} szt.` : `${wart ? 'Dodano' : 'Usunięto'}: ${nazwa(ids[0])}`, () => { mam = przed; zapisz(); odmaluj(); });
}
const guzik = (i, t) => `<button type="button" class="tg" data-i="${i}" aria-pressed="${mam.has(i)}">${ik('ok')}${esc(t)}</button>`;

/* ---- Zestaw ---- */
const wszystkie = () => [...kal.wydarzenia, ...(ogl.wykryte || []).filter(w => !kal.wydarzenia.some(k => czysc(k.nazwa) === czysc(w.nazwa || '')))];
function zestaw() {
  const tryb = TRYBY.find(t => t.id === stan.tryb) || TRYBY[0], k = kalendarz(wszystkie(), new Date());
  const premia = k.trwa.some(e => e.skill), lista = ranking(tryb, mam, premia);
  const w = lista.find(d => d.id === stan.build) || lista[0], z = w.z, nast = nastepny(w.id, mam);
  $('acts').innerHTML = TRYBY.map(t => `<button type="button" data-tryb="${t.id}" aria-pressed="${t === tryb}">${t.n}</button>`).join('');
  const pct = Math.round(w.gotowe * 100);
  $('sum').innerHTML = `<div class="pct">${pct}%</div><h2>${esc(z.n)}</h2><p>${esc(z.rola)}</p>`;
  $('ev').hidden = !k.trwa.length;
  $('ev').innerHTML = `<div class="w">${k.trwa.filter(e => e.skill || !kal.wydarzenia.includes(e) || dzien(e.do) - new Date() < 10 * 864e5).slice(0, 2).map(e => `<span><b>${esc(e.nazwa)} do ${krotko(e.do)}.</b> ${esc(e.rada || e.daje)}</span>`).join('')}</div>`;
  $('note').textContent = !mam.size ? 'Dotknij „Mam” przy rzeczach, które masz. Zestaw dopasuje się sam.'
    : z.set && w.set < 4 ? `Masz ${w.set} z 4 części setu. Bez czterech jego talent nie działa.` : pct === 100 ? 'Komplet. Teraz dopracuj atrybuty.' : 'Ułożone z tego, co masz. Naraz działa jeden egzotyczny ubiór i jedna egzotyczna broń.';
  const wiersz = (s, etyk, opc, wyb, core, tal) => {
    const best = opc[0], r = RZECZ[wyb ? wyb.i : best], kl = r.x ? 'x' : core || 'x', st = wyb ? wyb.st : 'miss';
    const nazwy = [...new Set(opc.slice(0, 2).map(i => RZECZ[i].n))].join(' lub ');
    const cel = wyb && wyb.st === 'alt' ? `Zamiennik. Docelowo: ${nazwy}. ${RZECZ[best].src}` : !wyb ? RZECZ[best].src + (RZECZ[best].q ? ' (sprawdź w grze)' : '') : '';
    const g = st === 'own' ? guzik(wyb.i, 'Mam') : opc.length === 1 ? guzik(best, 'Mam') : opc.slice(0, 4).map(i => guzik(i, 'Mam ' + RZECZ[i].n.replace(/ (Steelworks|Vyroba|Sombra|Holdings|Defense|Wear)$/, '').replace(', Harris & Co.', ''))).join('');
    return `<li class="${kl} ${st}"><span class="ic">${ik(s)}</span><div>${!wyb && best === nast ? '<span class="first">Zdobądź najpierw</span>' : ''}<small>${etyk}${r.x ? ' · egzotyk' : core ? ' · ' + KOLOR[core] : ''}</small><b>${esc(wyb ? r.n : nazwy)}</b>${tal ? `<small>${esc(tal)}</small>` : ''}${cel ? `<p class="src">${esc(cel)}</p>` : ''}<div class="acts">${g}</div></div></li>`;
  };
  const TAL = ['Obliterate', 'Glass Cannon', 'Opportunistic', 'Creeping Death', 'Kinetic Momentum', 'Vigilance', 'Intimidate', 'Unbreakable', 'Adrenaline Rush'];
  let h = '';
  if (z.w1) h += wiersz('w', 'Broń główna', z.w1, w.w1 && { i: w.w1, st: 'own' }, '', z.w1t);
  if (z.w2) h += wiersz('w', 'Broń druga', z.w2, w.w2 && { i: w.w2, st: 'own' }, '', z.w2t);
  SLOTS.forEach(([s, n], j) => { const t = (z.t || {})[s]; h += wiersz(s, n, z.s[s], w.sloty[s], z.core[j], t && (TAL.includes(t) ? 'Talent: ' + t : t)); });
  $('slots').innerHTML = h;
  SLOTS.forEach(([s], j) => { const o = w.sloty[s], g = $('f-' + s); g.setAttribute('class', o ? (RZECZ[o.i].x ? 'x' : z.core[j]) : 'miss'); });
  $('facts').innerHTML = [['Statystyki', z.stat], ['Rdzenie', z.rdz], ['Umiejętności', z.um], ['Specjalizacja', z.spec]].map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('');
  $('alth').textContent = 'Zestawy: ' + tryb.n;
  $('alts').innerHTML = lista.map(d => `<button type="button" data-build="${d.id}" aria-pressed="${d === w}"><b>${esc(d.z.n)}</b><span>${Math.round(d.gotowe * 100)}%</span><small>${esc(d.z.rola)}${premia && d.z.skill && tryb.pve ? ' · teraz z premią wydarzenia' : ''}</small><i style="--p:${Math.round(d.gotowe * 100)}%"></i></button>`).join('');
}
/* ---- Sprzęt ---- */
const uzyte = i => NASZE.has(i);
function sprzet() {
  const f = czysc($('q').value), pas = (...t) => !f || t.some(x => czysc(x).includes(f));
  const grupa = (t, l) => l.length ? `<h3 class="grp">${t}</h3><div class="list">${l.map(r => guzik(r.id, r.n)).join('')}</div>` : '';
  const siatka = (t, l) => { const w = l.filter(([, n, al]) => pas(n, ...al)); return w.length ? `<h3 class="grp">${t}</h3>` + w.map(([id, n]) => { const sl = SLOTS.filter(([s]) => uzyte(id + '-' + s)); return `<div class="set"><div class="hd"><b>${esc(n)}</b>${sl.length > 1 ? `<button type="button" class="all" data-all="${id}">Wszystkie</button>` : ''}</div><div class="six">${sl.map(([s, sn]) => `<button type="button" data-i="${id}-${s}" aria-pressed="${mam.has(id + '-' + s)}" aria-label="${esc(n)}, ${sn}">${ik(s)}<span>${{ m: 'Maska', c: 'Kamiz.', b: 'Plecak', g: 'Rękaw.', h: 'Kabura', k: 'Kolana' }[s]}</span></button>`).join('')}</div></div>`; }).join('') : ''; };
  $('gear').innerHTML = grupa('Broń', BRON.filter(r => pas(r.n))) + grupa('Egzotyki', NAZWANE.filter(r => r.x && pas(r.n))) + grupa('Nazwane', NAZWANE.filter(r => !r.x && pas(r.n))) + siatka('Sety', SETY) + siatka('Marki', MARKI) || '<p class="hint" style="margin-top:16px">Nic takiego nie ma w buildach aplikacji.</p>';
}
function odmaluj() {
  zestaw();
  const n = mam.size, j = n % 10, d = n % 100;
  $('cnt').textContent = !n ? 'Lista jest pusta.' : `Masz ${n} ${n === 1 ? 'rzecz' : j > 1 && j < 5 && (d < 12 || d > 14) ? 'rzeczy' : 'rzeczy'}.`;
  document.querySelectorAll('#v-sprzet [data-i],#v-zdjecie [data-i]').forEach(b => b.setAttribute('aria-pressed', mam.has(b.dataset.i)));
}
/* ---- Wydarzenia ---- */
const plDzien = t => { const d = new Date(t); return isNaN(d) ? '' : d.toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric' }); };
const li = (e, now) => `<li class="${now ? 'now' : ''}"><div class="d">${krotko(e.od)}<small>do ${krotko(e.do)}</small></div><div><b>${esc(e.nazwa)}</b>${esc(e.daje || '')}${e.rada ? `<small style="display:block;margin-top:4px;font-size:15px">${esc(e.rada)}</small>` : ''}${/^https:\/\//.test(e.link || '') ? `<small style="display:block;margin-top:4px;font-size:15px">Wykryte automatycznie, <a href="${esc(e.link)}" target="_blank" rel="noopener">sprawdź w ogłoszeniu</a></small>` : ''}</div></li>`;
function wydarzenia() {
  const k = kalendarz(wszystkie(), new Date());
  $('sez').textContent = kal.sezon ? 'Sezon ' + kal.sezon : 'Wydarzenia';
  $('kiedy').textContent = (kal.sprawdzono ? `Kalendarz sprawdzony ${plDzien(kal.sprawdzono + 'T12:00')}. ` : 'Nie udało się wczytać kalendarza. ') + 'Zmiany wchodzą około 9:00 czasu polskiego.';
  $('cal').innerHTML = k.trwa.map(e => li(e, 1)).join('') + k.potem.map(e => li(e)).join('') || '<li><div class="d">–</div><div><b>Brak zapisanych wydarzeń</b>Kalendarz się skończył. Sprawdź ogłoszenia poniżej.</div></li>';
  $('ogh').textContent = ogl.pobrano ? `Pobrane automatycznie ${plDzien(ogl.pobrano)}.` : 'Pojawią się po włączeniu automatycznego pobierania (opis w pliku INSTRUKCJA).';
  $('ogl').innerHTML = (ogl.wpisy || []).filter(w => /^https:\/\//.test(w.link)).map(w => `<li style="grid-template-columns:minmax(0,1fr)"><div><b><a href="${esc(w.link)}" target="_blank" rel="noopener">${esc(w.tytul)}</a></b><small>${esc(plDzien(w.data))}</small></div></li>`).join('');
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
const pozycje = `<option value="">Wybierz przedmiot</option>` + [['Broń', BRON], ['Egzotyki i nazwane', NAZWANE], ...[...SETY, ...MARKI].map(([id, n]) => [n, SLOTS.map(([s]) => RZECZ[id + '-' + s])])].map(([g, l]) => `<optgroup label="${esc(g)}">${l.map(r => `<option value="${r.id}">${esc(r.typ ? r.n + ': ' + SLOT[r.s] : r.n)}</option>`).join('')}</optgroup>`).join('');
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
async function silnik(postep) {
  if (!window.Tesseract) await skrypt('ocr/tesseract.min.js');
  const p = x => new URL(x, document.baseURI).href;
  return Tesseract.createWorker(['eng', 'pol'], 1, { workerPath: p('ocr/worker.min.js'), corePath: p('ocr/core'), langPath: p('ocr/jezyki'), logger: m => postep(m) });
}
async function obraz(plik) { /* skala szarości, sensowny rozmiar, jasny tekst na ciemnym odwracamy */
  const b = await createImageBitmap(plik), sk = Math.min(2, 2200 / Math.max(b.width, b.height)), c = document.createElement('canvas');
  c.width = b.width * sk; c.height = b.height * sk; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(b, 0, 0, c.width, c.height);
  const d = x.getImageData(0, 0, c.width, c.height), a = d.data; let s = 0;
  for (let i = 0; i < a.length; i += 4) s += a[i] = a[i + 1] = a[i + 2] = .3 * a[i] + .59 * a[i + 1] + .11 * a[i + 2];
  if (s / (a.length / 4) < 128) for (let i = 0; i < a.length; i += 4) a[i] = a[i + 1] = a[i + 2] = 255 - a[i];
  x.putImageData(d, 0, 0); return c;
}
async function zrzut(plik) {
  if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(plik);
  $('res').innerHTML = '<div class="wait"><b id="wt">Przygotowuję odczyt…</b><p class="hint">Za pierwszym razem telefon pobiera moduł odczytu, około 10 MB.</p></div>';
  const mow = t => { const w = $('wt'); if (w) w.textContent = t; };
  try {
    ocr = ocr || silnik(m => m.status === 'recognizing text' ? mow(`Czytam zrzut: ${Math.round(m.progress * 100)}%`) : 0);
    const w = await ocr, { data } = await w.recognize(await obraz(plik)), r = rozpoznaj(data.text);
    $('res').innerHTML = `<div class="ver"><img src="${url}" alt="Wybrany zrzut"><div id="kr">${karta(r.id)}</div><div class="in" style="padding-top:0">${r.talent.length ? `<p>Talent na zrzucie: <b>${r.talent.map(esc).join(', ')}</b></p>` : ''}${!r.id && r.grupa ? `<p>Widzę ${esc(r.grupa.n)}, ale nie wiem, która to część.</p>` : ''}<label for="popr">Zła nazwa? Popraw</label><select id="popr">${pozycje}</select><details><summary>Odczytany tekst</summary><p class="hint" style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(data.text.trim() || 'Nic nie odczytano')}</p></details></div></div>`;
    $('popr').value = r.id || '';
    $('popr').addEventListener('change', e => $('kr').innerHTML = karta(e.target.value || null));
  } catch (e) { ocr = null; $('res').innerHTML = '<div class="wait"><b>Nie udało się odczytać zrzutu</b><p class="hint">Sprawdź internet i spróbuj jeszcze raz albo wybierz przedmiot z listy poniżej.</p></div>'; }
}
$('file').addEventListener('change', e => { const f = e.target.files[0]; e.target.value = ''; if (f) zrzut(f); });
/* ---- nawigacja i zdarzenia ---- */
function pokaz(t) {
  stan.tab = ['zestaw', 'sprzet', 'wydarzenia', 'zdjecie'].includes(t) ? t : 'zestaw'; pamietaj();
  for (const x of ['zestaw', 'sprzet', 'wydarzenia', 'zdjecie']) $('v-' + x).hidden = x !== stan.tab;
  $('head').hidden = false; $('hero').hidden = $('acts').hidden = stan.tab !== 'zestaw'; $('head').style.paddingBottom = stan.tab === 'zestaw' ? '' : '14px';
  document.querySelectorAll('nav [data-tab]').forEach(b => b.dataset.tab === stan.tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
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
  else if (b.id === 'eksp') { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ wersja: 1, mam: [...mam] })], { type: 'application/json' })); a.download = 'doradca-moj-sprzet.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
});
$('q').addEventListener('input', sprzet);
$('imp').addEventListener('change', async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { const l = JSON.parse(await f.text()).mam.filter(i => RZECZ[i]); const p = new Set(mam); mam = new Set(l); zapisz(); odmaluj(); dymek(`Wczytano ${l.length} rzeczy`, () => { mam = p; zapisz(); odmaluj(); }); } catch { dymek('To nie jest plik z tej aplikacji'); } });
$('stan').textContent = `Buildy z poradników GrindOut, LepreStore i LFCarry, stan na ${STAN}. Nieoficjalna aplikacja fanowska.`;
sprzet(); odmaluj(); wydarzenia(); pokaz(stan.tab); pobierz();
document.addEventListener('visibilitychange', () => document.hidden || pobierz());
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
}
