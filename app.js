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
const NAUKA = KLUCZ + '-nazwy'; let nauka = (czyt(NAUKA) || []).filter(x => x && x.w && (RZECZ[x.id] || x.set));
const zapNauka = () => { try { localStorage.setItem(NAUKA, JSON.stringify(nauka)); } catch {} };
const kr = r => r.pl || r.n, pelna = r => r.pl ? `${r.pl} (${r.n})` : r.n;
const nazwa = i => { const r = RZECZ[i]; return kr(r) + (r.typ ? ', ' + SLOT[r.s].toLowerCase() : ''); };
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
  $('sum').innerHTML = `<div class="pct">${pct}%</div><h2>${esc(z.n)}</h2><p>${esc(z.rola)}</p>`;
  $('ev').hidden = !k.trwa.length;
  $('ev').innerHTML = `<div class="w">${k.trwa.filter(e => e.skill || !kal.wydarzenia.includes(e) || dzien(e.do) - new Date() < 10 * 864e5).slice(0, 2).map(e => `<span><b>${esc(e.nazwa)} do ${krotko(e.do)}.</b> ${esc(e.rada || e.daje)}</span>`).join('')}</div>`;
  $('note').textContent = !mam.size ? 'Dotknij „Mam” przy rzeczach, które masz. Zestaw dopasuje się sam.'
    : z.set && w.set < 4 ? `Masz ${w.set} z 4 części setu. Bez czterech jego talent nie działa.` : pct === 100 ? 'Komplet. Teraz dopracuj atrybuty.' : 'Ułożone z tego, co masz. Naraz działa jeden egzotyczny ubiór i jedna egzotyczna broń.';
  const wiersz = (s, etyk, opc, wyb, core, tal) => {
    const best = opc[0], r = RZECZ[wyb ? wyb.i : best], kl = r.x ? 'x' : core || 'x', st = wyb ? wyb.st : 'miss';
    const nazwy = [...new Set(opc.slice(0, 2).map(i => kr(RZECZ[i])))].join(' lub ');
    const cel = wyb && wyb.st === 'alt' ? `Zamiennik. Docelowo: ${nazwy}. ${RZECZ[best].src}` : !wyb ? RZECZ[best].src + (RZECZ[best].q ? ' (sprawdź w grze)' : '') : '';
    const g = st === 'own' ? guzik(wyb.i, 'Mam') : opc.length === 1 ? guzik(best, 'Mam') : opc.slice(0, 4).map(i => guzik(i, 'Mam ' + kr(RZECZ[i]).replace(/ (Steelworks|Vyroba|Sombra|Holdings|Defense|Wear)$/, '').replace(', Harris & Co.', ''))).join('');
    return `<li class="${kl} ${st}"><span class="ic">${ik(s)}</span><div>${!wyb && best === nast ? '<span class="first">Zdobądź najpierw</span>' : ''}<small>${etyk}${r.x ? ' · egzotyk' : core ? ' · ' + KOLOR[core] : ''}</small><b>${esc(wyb ? kr(r) : nazwy)}</b>${r.pl ? `<small>${esc(r.n)}</small>` : ''}${tal ? `<small>${esc(tal)}</small>` : ''}${cel ? `<p class="src">${esc(cel)}</p>` : ''}<div class="acts">${g}</div></div></li>`;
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
  const grupa = (t, l) => l.length ? `<h3 class="grp">${t}</h3><div class="list">${l.map(r => guzik(r.id, pelna(r))).join('')}</div>` : '';
  const siatka = (t, l) => { const w = l.filter(([, n, al]) => pas(n, ...al)); return w.length ? `<h3 class="grp">${t}</h3>` + w.map(([id, n]) => { const sl = SLOTS.filter(([s]) => uzyte(id + '-' + s)); return `<div class="set"><div class="hd"><b>${esc(PL[id] || n)}${PL[id] ? `<small>${esc(n)}</small>` : ''}</b>${sl.length > 1 ? `<button type="button" class="all" data-all="${id}">Wszystkie</button>` : ''}</div><div class="six">${sl.map(([s, sn]) => `<button type="button" data-i="${id}-${s}" aria-pressed="${mam.has(id + '-' + s)}" aria-label="${esc(PL[id] || n)}, ${sn}">${ik(s)}<span>${{ m: 'Maska', c: 'Kamiz.', b: 'Plecak', g: 'Rękaw.', h: 'Kabura', k: 'Kolana' }[s]}</span></button>`).join('')}</div></div>`; }).join('') : ''; };
  $('gear').innerHTML = grupa('Broń', BRON.filter(r => pas(r.n, r.pl || ''))) + grupa('Egzotyki', NAZWANE.filter(r => r.x && pas(r.n, r.pl || ''))) + grupa('Nazwane', NAZWANE.filter(r => !r.x && pas(r.n, r.pl || ''))) + siatka('Sety', SETY) + siatka('Marki', MARKI) || '<p class="hint" style="margin-top:16px">Nic takiego nie ma w buildach aplikacji.</p>';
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
function szary(zr, sx, sy, sw, sh, naj) { /* skala szarości, sensowny rozmiar, jasny tekst na ciemnym odwracamy */
  const sk = Math.min(2, naj / Math.max(sw, sh)), c = document.createElement('canvas');
  c.width = sw * sk; c.height = sh * sk; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(zr, sx, sy, sw, sh, 0, 0, c.width, c.height);
  const d = x.getImageData(0, 0, c.width, c.height), a = d.data; let s = 0;
  for (let i = 0; i < a.length; i += 4) s += a[i] = a[i + 1] = a[i + 2] = .3 * a[i] + .59 * a[i + 1] + .11 * a[i + 2];
  if (s / (a.length / 4) < 128) for (let i = 0; i < a.length; i += 4) a[i] = a[i + 1] = a[i + 2] = 255 - a[i];
  x.putImageData(d, 0, 0); return c;
}
let postep = () => {};
async function czytaj(plotno) {
  ocr = ocr || silnik(m => postep(m)).catch(e => { ocr = null; throw e; });
  const { data } = await (await ocr).recognize(plotno); return data.text;
}
const doradz = (id, od) => { const tu = p => (TRYBY.find(t => t.id === stan.tryb) || TRYBY[0]).z.includes(p.zid) ? 0 : 1, l = id ? porady(id, od).sort((a, b) => tu(a) - tu(b) || a.zm.length - b.zm.length).slice(0, 3) : []; if (!l.length) return '';
  return `<div><b>Rekalibracja</b><ul>${l.map(p => `<li><b>${esc(p.z.n)}:</b> ${!p.zm.length ? 'atrybuty pasują' : p.zm.length === 1 ? 'zmień ' + esc(p.zm[0]) : `trzeba ${p.zm.length} zmian (${esc(p.zm.join('; '))}), szukaj lepszej sztuki`}${p.uw ? `. ${esc(p.uw[0].toUpperCase() + p.uw.slice(1))}` : ''}</li>`).join('')}</ul><small class="hint">Odczytano: ${esc([od.rdzen && 'rdzeń ' + RDZEN[od.rdzen][0], ...od.atr.map(a => ATR[a][0])].filter(Boolean).join(', '))}. Sprawdź z ekranem gry.</small></div>`; };
function pokazWynik(src, tekst, r, zKamery) {
  const od = { ...atrybuty(tekst), talent: r.talent };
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
  nauka = nauka.filter(n => n.w !== w); nauka.push(x.typ && el.dataset.slot ? { w, set: x.set } : { w, id }); zapNauka();
  el.innerHTML = `<p style="margin-top:10px"><b>Zapamiętane.</b> Następnym razem rozpoznam: ${esc(napis)}</p>`;
}
const BLAD = '<div class="wait"><b>Nie udało się odczytać obrazu</b><p class="hint">Sprawdź internet i spróbuj jeszcze raz albo wybierz przedmiot z listy poniżej.</p></div>';
async function zrzut(plik) {
  zamknij(); if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(plik);
  $('res').innerHTML = '<div class="wait"><b id="wt">Przygotowuję odczyt…</b><p class="hint">Za pierwszym razem telefon pobiera moduł odczytu, około 10 MB.</p></div>';
  postep = m => { const w = $('wt'); if (w && m.status === 'recognizing text') w.textContent = `Czytam obraz: ${Math.round(m.progress * 100)}%`; };
  try { const b = await createImageBitmap(plik), t = await czytaj(szary(b, 0, 0, b.width, b.height, 2200)); pokazWynik(url, t, rozpoznaj(t, nauka)); }
  catch { $('res').innerHTML = BLAD; }
}
/* ---- aparat na żywo: czyta klatkę za klatką; ta sama nazwa w dwóch z trzech ostatnich odczytów = trafienie ---- */
let strumien = null, sesja = 0;
function zamknij() { sesja++; if (strumien) strumien.getTracks().forEach(t => t.stop()); strumien = null; $('wideo').srcObject = null; $('kam').hidden = true; $('skan').hidden = false; }
function klatka(naj) { /* tylko to, co widać w ramce */
  const v = $('wideo'), W = v.videoWidth, H = v.videoHeight, k = v.clientWidth / v.clientHeight || .75;
  const w = Math.min(W, H * k), h = w / k; return [v, (W - w) / 2, (H - h) / 2, w, h, naj];
}
const zdjecie = () => { const [v, x, y, w, h] = klatka(), c = document.createElement('canvas'), s = Math.min(1, 900 / Math.max(w, h)); c.width = w * s; c.height = h * s; c.getContext('2d').drawImage(v, x, y, w, h, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', .8); };
async function skanuj() {
  zamknij(); const ja = sesja, st = t => { if (ja === sesja) $('kst').textContent = t; };
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { dymek('Ta przeglądarka nie udostępnia aparatu. Wybierz plik'); return; }
  $('res').innerHTML = ''; $('kam').hidden = false; $('skan').hidden = true; st('Włączam aparat…');
  let s;
  try { s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } } }); }
  catch (e) { if (ja !== sesja) return; zamknij(); $('res').innerHTML = `<div class="wait"><b>${e.name === 'NotAllowedError' ? 'Brak zgody na aparat' : 'Nie udało się włączyć aparatu'}</b><p class="hint">Zezwól na aparat dla tej strony w ustawieniach przeglądarki i spróbuj jeszcze raz. Możesz też wybrać plik.</p></div>`; return; }
  if (ja !== sesja) { s.getTracks().forEach(t => t.stop()); return; }
  strumien = s; const v = $('wideo'); v.srcObject = s; try { await v.play(); } catch {}
  st(ocr ? 'Szukam nazwy przedmiotu…' : 'Pobieram moduł odczytu, tylko za pierwszym razem…');
  postep = m => { if (m.status === 'recognizing text') { postep = () => {}; st('Szukam nazwy przedmiotu…'); } };
  const ost = []; let puste = 0, poprz = null, ile = 0;
  while (ja === sesja) {
    if (!v.videoWidth) { await new Promise(r => setTimeout(r, 150)); continue; }
    let t, kadr;
    try { kadr = zdjecie(); t = await czytaj(szary(...klatka(1400))); } catch { if (ja === sesja) { zamknij(); $('res').innerHTML = BLAD; } return; }
    if (ja !== sesja) return;
    const r = rozpoznaj(t, nauka); ost.push(r.id); if (ost.length > 3) ost.shift();
    if ($('seria').checked && r.id && ost.filter(i => i === r.id).length >= 2) {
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
  const kadr = zdjecie(), p = szary(...klatka(2000)); zamknij(); $('res').innerHTML = '<div class="wait"><b>Czytam zdjęcie…</b></div>';
  try { const t = await czytaj(p); pokazWynik(kadr, t, rozpoznaj(t, nauka), true); } catch { $('res').innerHTML = BLAD; }
}
$('file').addEventListener('change', e => { const f = e.target.files[0]; e.target.value = ''; if (f) zrzut(f); });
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
  else if (b.id === 'skan' || b.id === 'nast') { scrollTo(0, 0); skanuj(); }
  else if (b.id === 'stop') zamknij();
  else if (b.id === 'teraz') terazZdjecie();
  else if (d.ucz) zapamietaj(d.ucz);
  else if (b.id === 'eksp') { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ wersja: 1, mam: [...mam], nazwy: nauka })], { type: 'application/json' })); a.download = 'doradca-moj-sprzet.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
});
$('q').addEventListener('input', sprzet);
$('imp').addEventListener('change', async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { const pl = JSON.parse(await f.text()), l = pl.mam.filter(i => RZECZ[i]); if (Array.isArray(pl.nazwy)) { nauka = pl.nazwy.filter(x => x && typeof x.w === 'string' && (RZECZ[x.id] || x.set)); zapNauka(); } const p = new Set(mam); mam = new Set(l); zapisz(); odmaluj(); dymek(`Wczytano ${l.length} rzeczy`, () => { mam = p; zapisz(); odmaluj(); }); } catch { dymek('To nie jest plik z tej aplikacji'); } });
$('stan').textContent = `Buildy z poradników GrindOut, LepreStore i LFCarry, stan na ${STAN}. Nieoficjalna aplikacja fanowska.`;
sprzet(); odmaluj(); wydarzenia(); pokaz(stan.tab); pobierz();
document.addEventListener('visibilitychange', () => document.hidden ? strumien && zamknij() : pobierz());
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
}
