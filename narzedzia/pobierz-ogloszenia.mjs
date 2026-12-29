// Uruchamia się raz dziennie w GitHub Actions. Pobiera oficjalne ogłoszenia gry i szuka w nich dat wydarzeń.
import { readFile, writeFile } from 'node:fs/promises';
const UBI = 'https://www.ubisoft.com/en-us/game/the-division/the-division-2/news-updates';
const STEAM = 'https://api.steampowered.com/ISteamNews/GetNewsForApp/v2/?appid=2221490&count=12&maxlength=0';
const MIES = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
const M = '(' + MIES.map(m => m.slice(0, 3) + '(?:' + m.slice(3) + ')?').join('|') + ')\\.?', D = '(\\d{1,2})(?:st|nd|rd|th)?(?:,? (20\\d\\d))?';
const ZAKRES = new RegExp(`\\b${M} ${D}\\s*(?:-|–|—|to|until|through)\\s*(?:${M} )?${D}\\b`, 'i');
const encje = t => t.replace(/&nbsp;|&#160;/g, ' ').replace(/&amp;/g, '&').replace(/&#39;|&rsquo;|&#8217;/g, "'").replace(/&quot;/g, '"').replace(/&ndash;|&#8211;/g, '–').replace(/&mdash;/g, '—').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
export const linie = html => encje(html.replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ').replace(/\[\/?(?:\*|list|b|i|u|h\d|p|url[^\]]*|img|table|tr|td|th)\]/gi, '\n').replace(/<\/?(?:p|li|h\d|br|div|tr|td|th|ul|ol|section)[^>]*>/gi, '\n').replace(/<[^>]+>/g, ' ')).split('\n').map(l => l.replace(/\s+/g, ' ').trim()).filter(Boolean);
export function wykryj(html, data, link) {
  const l = linie(html), baza = new Date(data), out = [];
  l.forEach((t, i) => {
    const m = t.match(ZAKRES); if (!m || t.length > 220) return;
    const mi = x => MIES.findIndex(y => y.startsWith(x.toLowerCase().slice(0, 3)));
    const m1 = mi(m[1]), m2 = m[4] ? mi(m[4]) : m1, rok = +(m[3] || 0) || baza.getUTCFullYear() + (m1 < baza.getUTCMonth() - 6 ? 1 : 0), rok2 = +(m[6] || 0) || rok + (m2 < m1 ? 1 : 0);
    const f = (r, a, b) => `${r}-${String(a + 1).padStart(2, '0')}-${String(b).padStart(2, '0')}`;
    let n = t.slice(0, m.index).replace(/\b(runs|live|available|starts|from|active|event dates?)\b.*$/i, '').replace(/[\s:–—|(,-]+$/, '').trim();
    if (n.length < 4) n = (l[i - 1] || '').replace(/[:–-]+$/, '').trim();
    const od = f(rok, m1, +m[2]), doo = f(rok2, m2, +m[5]), dni = (new Date(doo) - new Date(od)) / 864e5;
    if (n.length >= 4 && n.length <= 60 && dni > 0 && dni < 120 && !out.some(o => o.nazwa === n)) out.push({ od, do: doo, nazwa: n, daje: l.slice(i + 1, i + 2).filter(x => x.length < 160).join(' '), link });
  });
  return out;
}
export function zUbisoftu(html) {
  const out = [];
  for (const m of html.matchAll(/<a\b[^>]*href="([^"]*\/news-updates\/[A-Za-z0-9]{10,}\/[^"?#]+)[^"]*"[^>]*>([\s\S]*?)<\/a>/g)) {
    const link = new URL(m[1], 'https://www.ubisoft.com').href, t = linie(m[2]); if (out.some(o => o.link === link)) continue;
    const dt = t.map(x => x.match(/(\d{1,2}) ([A-Z][a-z]+) (20\d\d)|([A-Z][a-z]+) (\d{1,2}), (20\d\d)/)).find(Boolean);
    const tyt = t.find(x => x.length > 6 && !/min(utes)? read|read more|\b20\d\d\b/i.test(x)) || link.split('/').pop().replace(/-/g, ' ');
    const d = dt && new Date((dt[1] ? `${dt[2]} ${dt[1]}, ${dt[3]}` : dt[0]) + ' 12:00 UTC');
    out.push({ tytul: tyt.slice(0, 140), data: d && !isNaN(d) ? d.toISOString() : '', link });
  }
  return out;
}
async function main() {
  const we = async (u, json) => { const r = await fetch(u, { headers: { 'user-agent': 'doradca-zestawow (fan app)' }, signal: AbortSignal.timeout(30000) }); if (!r.ok) throw new Error(u + ' ' + r.status); return json ? r.json() : r.text(); };
  const plik = new URL('../ogloszenia.json', import.meta.url), stare = JSON.parse(await readFile(plik, 'utf8').catch(() => '{}'));
  let wpisy = [], wykryte = [];
  try { const u = zUbisoftu(await we(UBI)).slice(0, 8); for (const w of u.slice(0, 4)) try { wykryte.push(...wykryj(await we(w.link), w.data || new Date(), w.link)); } catch (e) { console.warn(e.message); } wpisy.push(...u); } catch (e) { console.warn('Ubisoft:', e.message); }
  if (!wpisy.length) try { for (const n of (await we(STEAM, true)).appnews.newsitems) { const w = { tytul: n.title, data: new Date(n.date * 1000).toISOString(), link: n.url.replace(/^http:/, 'https:') }; wpisy.push(w); wykryte.push(...wykryj(n.contents, w.data, w.link)); } } catch (e) { console.warn('Steam:', e.message); }
  if (!wpisy.length) { console.error('Nic nie pobrano, zostawiam poprzedni plik.'); process.exitCode = 1; return; }
  const dzis = new Date().toISOString().slice(0, 10), nazwy = new Set();
  wykryte = [...wykryte, ...(stare.wykryte || [])].filter(e => e.do >= dzis && !nazwy.has(e.nazwa) && nazwy.add(e.nazwa)).slice(0, 20);
  await writeFile(plik, JSON.stringify({ pobrano: new Date().toISOString(), wpisy: wpisy.slice(0, 8), wykryte }, null, 1) + '\n');
  console.log(`Ogłoszenia: ${wpisy.length}, wykryte daty: ${wykryte.length}`);
}
if (process.argv[1] && import.meta.url.endsWith('/pobierz-ogloszenia.mjs') && process.argv[1].endsWith('pobierz-ogloszenia.mjs')) await main();
