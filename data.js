/* Dane aplikacji: przedmioty, zestawy, źródła dropów. Stan na 29 grudnia 2026 (Y8S4.1).
   Zmieniasz builda? Edytujesz tylko ten plik. */
const STAN = '29 grudnia 2026 (Y8S4.1)';
const SLOTS = [['m', 'Maska'], ['c', 'Kamizelka'], ['b', 'Plecak'], ['g', 'Rękawice'], ['h', 'Kabura'], ['k', 'Nakolanniki']];
const SLOT = Object.fromEntries(SLOTS);

/* [id, nazwa, inne napisy szukane na zrzucie] */
const SETY = [
  ['striker', "Striker's Battlegear", ['striker']], ['tipping', 'Tipping Scales', []], ['negotiator', "Negotiator's Dilemma", ['negotiator']],
  ['future', 'Future Initiative', []], ['foundry', 'Foundry Bulwark', ['foundry']], ['eclipse', 'Eclipse Protocol', []],
  ['refactor', 'Refactor', []], ['hotshot', 'Hotshot', []], ['hunter', "Hunter's Fury", ['hunters fury']],
  ['heart', 'Heartbreaker', []], ['syscorr', 'System Corruption', []]
];
const MARKI = [
  ['ceska', 'Ceska Vyroba', ['ceska']], ['grupo', 'Grupo Sombra', ['grupo']], ['palisade', 'Palisade Steelworks', ['palisade']],
  ['wyvern', 'Wyvern Wear', ['wyvern']], ['hanau', 'Hana-U', ['hana u']], ['airaldi', 'Airaldi Holdings', ['airaldi']],
  ['alps', 'Alps Summit', []], ['belstone', 'Belstone Armory', ['belstone']], ['gila', 'Gila Guard', []],
  ['electrique', 'Electrique', []], ['golan', 'Golan Gear', ['golan']], ['walker', 'Walker, Harris & Co.', ['walker harris']],
  ['providence', 'Providence Defense', ['providence']]
];

/* Polskie nazwy z gry: opisy zmian Ubisoftu po polsku oraz polskie strony graczy */
const PL = { striker: 'Wyposażenie bojowe Strzelca', negotiator: 'Dylemat negocjatora', future: 'Inicjatywa dla przyszłości', foundry: 'Stalowy Bastion', eclipse: 'Protokół: Zaćmienie',
  tipping: 'Łuski na zakładkę', hunter: 'Furia Łowcy', heart: 'Łamacz serc', syscorr: 'Uszkodzenie systemu', coyote: 'Maska Kojota', catharsis: 'Katharsis', memento: 'Pamiątka', picaro: 'Kabura Picaro',
  btsu: 'Cyber-rękawice Czarnego Kła', contractor: 'Rękawice Wykonawcy', foxs: 'Jak trwoga to do Boga', capacitor: 'Kondensator', scorpio: 'Skorpion', bluescreen: 'Niebieski ekran', stelmo: 'Machina Elma',
  nemesis: 'Nemezis', chatterbox: 'Szczekaczka', pestilence: 'Zaraza', liberty: 'Wolność', policem4: 'Policyjny M4' };
/* Własne tłumaczenia, w aplikacji z gwiazdką. Nie służą do rozpoznawania obrazu. */
const WL = { refactor: 'Refaktoryzacja', hotshot: 'As strzelecki', tinkerer: 'Złota rączka', overdogs: 'Faworyci', equalizer: 'Wyrównywacz', ironwill: 'Żelazna wola', force: 'Mnożnik siły',
  ouroboros: 'Uroboros', eagle: 'Orzełek', prima: 'Primadonna', lefty: 'Mańkut' };
const UZ = {}; /* nazwy z gry wskazane przez użytkownika */
const imie = (id, n) => PL[id] || UZ[id] || (WL[id] ? WL[id] + '*' : n);
/* Pozostałe nazwy z listy lootu; gwiazdka jak wyżej. Marki w polskiej wersji gry mają nazwy oryginalne. */
const LPL = { 'ongoing directive': 'Obowiązująca dyrektywa', 'tip of the spear': 'Grot Włóczni', 'aces eights': 'Asy i Ósemki', 'umbra initiative': 'Inicjatywa Umbra', rigger: 'Majsterkowicz',
  'core strength': 'Siła rdzenia*', 'ember engine': 'Silnik żaru*', 'true patriot': 'Prawdziwy patriota*', 'breaking point': 'Punkt krytyczny*', 'hard wired': 'Okablowanie*', virtuoso: 'Wirtuoz*', cavalier: 'Kawalerzysta*',
  'measured assembly': 'Wymierzony montaż*', 'field general': 'Generał polowy*', 'apex protocol': 'Protokół Apex*' };
/* Możliwe zapisy na karcie: służą tylko do rozpoznawania obrazu */
const MOZE = { stelmo: ['swietego elma', 'silnik elma'], eagle: ['orlonosz', 'nosiciel orla', 'orzelek', 'wojowniczka z orlem'], chatterbox: ['gadula'], foxs: ['modlitwa lisa', 'lisia modlitwa'], contractor: ['rekawice kontrahenta'], btsu: ['rekawiczki btsu', 'rekawice btsu'],
  equalizer: ['wyrownywacz'], ironwill: ['zelazna wola'], force: ['mnoznik sily'], tipping: ['kontrola przepustowosci'] }; /* talent setu, widoczny na każdej jego karcie */
const CACHE = 'Egzotyczny zasobnik u sprzedawcy w Odliczaniu (224 żetony)';
const CDT = s => 'Odliczanie, łup docelowy: ' + s + '; też ' + CACHE;
const NAMED = 'Odliczanie, Punktowiec lub punkty kontrolne; też zasobnik z nazwanym przedmiotem w Odliczaniu (112 żetonów)';
/* x: egzotyk (naraz jeden ubiór i jedna broń). q: źródło niepotwierdzone. */
const NAZWANE = [
  { id: 'coyote', n: "Coyote's Mask", s: 'm', x: 1, src: CACHE + ' albo łup docelowy na maski' },
  { id: 'catharsis', n: 'Catharsis', s: 'm', x: 1, src: 'Najpierw schemat, potem łup docelowy na maski i egzotyczny zasobnik' },
  { id: 'tinkerer', n: 'Tinkerer', s: 'm', x: 1, src: 'Tylko ze schematu; schematy daje tryb Odwet* (Retaliation)' },
  { id: 'memento', n: 'Memento', s: 'b', x: 1, src: 'Wtargnięcie* (Incursion) albo schemat z trybu Odwet* (Retaliation)' },
  { id: 'overdogs', n: 'Overdogs', s: 'g', x: 1, src: 'Łup docelowy na rękawice albo egzotyczny zasobnik', q: 1 },
  { id: 'btsu', n: 'BTSU Datagloves', s: 'g', x: 1, src: 'Odliczanie lub Punktowiec, łup docelowy na rękawice. Wyższa trudność zwiększa szansę' },
  { id: 'equalizer', n: 'The Equalizer', s: 'c', src: NAMED, al: ['equalizer'] },
  { id: 'ironwill', n: 'Iron Will', s: 'c', src: 'Łup docelowy na kamizelki', q: 1 },
  { id: 'force', n: 'Force Multiplier', s: 'b', src: 'Łup docelowy na plecaki; bywa u sprzedawców' },
  { id: 'contractor', n: "Contractor's Gloves", s: 'g', src: NAMED },
  { id: 'picaro', n: "Picaro's Holster", s: 'h', src: NAMED },
  { id: 'foxs', n: "Fox's Prayer", s: 'k', src: NAMED }
];
const TL = r => 'Odliczanie lub Punktowiec, łup docelowy: ' + r;
const BRON = [
  { id: 'stelmo', n: "St. Elmo's Engine", x: 1, src: CDT('karabinki szturmowe'), al: ['elmos engine', 'st elmo'] },
  { id: 'ouroboros', n: 'Ouroboros', x: 1, src: 'Wtargnięcie* (Incursion)' },
  { id: 'eagle', n: 'Eagle Bearer', x: 1, src: 'Rajd Czarna Godzina (Dark Hours) na poziomie normalnym' },
  { id: 'capacitor', n: 'Capacitor', x: 1, src: 'Punktowiec' },
  { id: 'prima', n: 'Prima Donna', x: 1, src: 'Zorza polarna* (Polar Light), skrzynia skarbów* (do 7 stycznia)' },
  { id: 'nemesis', n: 'Nemesis', x: 1, src: CACHE, q: 1 },
  { id: 'bluescreen', n: 'Bluescreen', x: 1, src: CACHE, q: 1 },
  { id: 'chatterbox', n: 'Chatterbox', x: 1, src: 'Łup docelowy: pistolety maszynowe (po zdobyciu schematu) i egzotyczny zasobnik' },
  { id: 'scorpio', n: 'Scorpio', x: 1, src: CDT('strzelby') },
  { id: 'pestilence', n: 'Pestilence', x: 1, src: CDT('LKM'), al: ['zaraza'] },
  { id: 'liberty', n: 'Liberty', x: 1, src: CACHE, q: 1 },
  { id: 'lefty', n: 'Lefty', src: NAMED, q: 1 },
  { id: 'lexington', n: 'Lexington', src: TL('karabinki szturmowe') },
  { id: 'carbine7', n: 'Carbine 7', src: TL('karabinki szturmowe') },
  { id: 'policem4', n: 'Police M4', src: TL('karabinki szturmowe') },
  { id: 'famas', n: 'FAMAS', src: TL('karabinki szturmowe') },
  { id: 'gr9', n: 'GR9', src: TL('LKM') },
  { id: 'mk46', n: 'MK46', src: TL('LKM') },
  { id: 'lmg', n: 'Inny LKM', og: 1, src: TL('LKM'), al: ['classic m60', 'm60 e4', 'm60 e6', 'm249', 'rpk 74', 'l86 a2', 'l86 lsw', 'negev', 'stoner lamg', 'infantry mg5', 'karabin maszynowy', 'light machine gun'] },
  { id: 'acs12', n: 'ACS-12', src: TL('strzelby'), al: ['acs 12'] },
  { id: 'rocknroll', n: "Rock n' Roll", src: NAMED, al: ['rock n roll'] },
  { id: 'm700', n: 'Model 700', src: TL('karabiny wyborowe') },
  { id: 'sr1', n: 'SR-1', src: TL('karabiny wyborowe'), al: ['sr 1'] },
  { id: 'insync', n: 'Karabin lub pistolet maszynowy z talentem Synchronizacja', src: TL('karabiny lub pistolety maszynowe') + '; talent dołóż rekalibracją', al: ['in sync'] }
];

/* Rzeczy w jednej mapie: id -> {id,n,s,x,src,q,al,set} */
for (const l of [NAZWANE, BRON]) for (const w of l) { w.pl = PL[w.id]; w.wl = WL[w.id]; w.al = [...(w.al || []), ...(w.pl ? [w.pl] : []), ...(MOZE[w.id] || [])]; }
for (const w of SETY) w[2] = [...w[2], ...(PL[w[0]] ? [PL[w[0]]] : []), ...(MOZE[w[0]] || [])];
const RZECZ = {};
for (const w of BRON) RZECZ[w.id] = { ...w, s: 'w' };
for (const w of NAZWANE) RZECZ[w.id] = w;
for (const [list, typ] of [[SETY, 'set'], [MARKI, 'marka']]) for (const [id, n, al] of list) for (const [s, sn] of SLOTS)
  RZECZ[id + '-' + s] = { id: id + '-' + s, n, pl: PL[id], wl: WL[id], s, set: id, typ, al, src: TL(n) + (typ === 'set' ? '. Prototyp: Eskalacja* (Escalation), gdy set jest w rotacji' : '') + '' };

const P = (id, slots) => Object.fromEntries([...slots].map(s => [s, [id + '-' + s]]));
/* Aktywności: kolejność zestawów = ranking. pve: działają tu premie Overdrive. */
const TRYBY = [
  { id: 'rajd', n: 'Rajd', pve: 1, z: ['striker-eq', 'striker-200', 'tipping', 'tipping-pest', 'glass', 'healer', 'tank', 'foam'] },
  { id: 'leg', n: 'Legendarne', pve: 1, z: ['refactor', 'striker-eq', 'tipping', 'healer', 'foam'] },
  { id: 'solo', n: 'Solo', pve: 1, z: ['striker-solo', 'refactor', 'hotshot-1', 'heart-pve', 'hunter-solo'] },
  { id: 'dz', n: 'Strefa Mroku', z: ['catharsis-ar', 'heart-pvp', 'syscorr-1', 'striker-pvp'] },
  { id: 'conflict', n: 'Konflikt', z: ['catharsis-ar', 'heart-pvp', 'syscorr-1', 'striker-pvp'] }
];
/* s: slot -> [najlepszy, zamienniki...]; core: r/b/y dla slotu; set: główny zestaw, od którego trzeba 4 części */
const ZESTAWY = {
  'striker-eq': { n: 'Strzelec + Wyrównywacz*', rola: 'Obrażenia, wybacza błędy', set: 'striker', spec: 'Strzelec', core: 'rrrrrr',
    stat: 'Crit Chance do 55–60%, potem Crit Damage', um: 'Tarcza Krzyżowiec, Ul Ożywiacz', rdz: 'Same czerwone',
    s: { ...P('striker', 'mbhk'), c: ['equalizer', 'palisade-c', 'ceska-c', 'grupo-c'], g: ['overdogs'] }, t: { c: 'Obliterate' },
    w1: ['stelmo', 'ouroboros', 'eagle', 'lexington'], w2: ['gr9', 'mk46'], w2t: 'Damage to Armor + Szał*' },
  'striker-200': { n: 'Strzelec na 200 kumulacji', rola: 'Najwyższe obrażenia z lekarzem w drużynie', set: 'striker', spec: 'Strzelec', core: 'rrrrrr',
    stat: 'Crit Chance 50–52% w arkuszu, resztę daje maska', um: 'Tarcza Krzyżowiec, Ul Ożywiacz', rdz: 'Same czerwone',
    s: { ...P('striker', 'cbgh'), m: ['coyote'], k: ['foxs'] }, t: { c: 'Podwaja limit kumulacji do 200', b: 'Podnosi premię za kumulację' },
    w1: ['stelmo', 'ouroboros', 'eagle', 'lexington'], w2: ['acs12', 'rocknroll'], w2t: 'Otwarcie: śrut szybko nabija kumulacje' },
  tipping: { n: 'Łuski na zakładkę, LKM', rola: 'Długi, ciągły ogień', set: 'tipping', spec: 'Strzelec', core: 'rrrrrr',
    stat: 'Crit Chance do 60%, potem Crit Damage', um: 'Dron Obrońca, Ul Ożywiacz', rdz: 'Same czerwone',
    s: { ...P('tipping', 'cbhk'), m: ['tinkerer'], g: ['contractor'] }, w1: ['gr9', 'mk46', 'lmg'], w1t: 'Damage to Armor + Szał*', w2: ['mk46', 'gr9', 'lmg'], w2t: 'Damage to Armor + Szybkie dłonie' },
  'tipping-pest': { n: 'Łuski na zakładkę + Zaraza', rola: 'Ciągły ogień bez Złotej rączki*', set: 'tipping', spec: 'Strzelec', core: 'rrrrrr',
    stat: 'Crit Chance do 60%, potem Crit Damage', um: 'Dron Obrońca, Ul Ożywiacz', rdz: 'Same czerwone',
    s: { ...P('tipping', 'mcbhk'), g: ['overdogs', 'contractor'] }, w1: ['pestilence'], w1t: 'Damage to Armor', w2: ['gr9', 'mk46', 'lmg'], w2t: 'Szał* lub Szybkie dłonie' },
  glass: { n: 'Negocjator + Szklana armata', rola: 'Obrażenia w grupy celów', set: 'negotiator', spec: 'Strzelec', core: 'rrrrrr',
    stat: 'Crit Chance od 55%, potem Crit Damage', um: 'Tarcza Krzyżowiec, Ul Ożywiacz', rdz: 'Same czerwone',
    s: { ...P('negotiator', 'mbhk'), c: ['ceska-c'], g: ['overdogs'] }, t: { c: 'Glass Cannon' }, w1: ['bluescreen'] },
  healer: { n: 'Lekarz: Inicjatywa dla przyszłości', rola: 'Leczenie drużyny', set: 'future', spec: 'Surwiwalista', core: 'yyyyyy',
    stat: 'Repair Skills', um: 'Wyrzutnia chemiczna Wzmacniacz, Ul Odnowiciel', rdz: 'Same żółte',
    s: { ...P('future', 'mchk'), b: ['alps-b'], g: ['btsu'] }, t: { b: 'Opportunistic' }, w1: ['scorpio'], w2: ['lefty'] },
  tank: { n: 'Tank: Stalowy Bastion', rola: 'Trzymanie wrogów na sobie', set: 'foundry', spec: 'Technik', core: 'bbbbbb',
    stat: 'Modyfikacje: ochrona przed elitami', um: 'Ul Rzemieślnik*, Tarcza Odbijacz', rdz: 'Same niebieskie',
    s: { ...P('foundry', 'mghk'), c: ['belstone-c'], b: ['gila-b'] }, w1: ['liberty'], w1t: 'Pistolet; broń główna dowolna' },
  foam: { n: 'Zaćmienie: piana', rola: 'Unieruchamianie wrogów', set: 'eclipse', spec: 'Surwiwalista', core: 'yyyyyy',
    stat: 'Status Effects, modyfikacje: przyspieszenie umiejętności', um: 'Wyrzutnia chemiczna: piana do walki z tłumem, Impuls Zagłuszacz', rdz: 'Same żółte',
    s: { ...P('eclipse', 'mcgk'), b: ['electrique-b'], h: ['golan-h'] }, t: { b: 'Creeping Death' }, w1: ['scorpio'], w2: ['lefty'] },
  refactor: { n: 'Refaktoryzacja*: dron i wieżyczka', rola: 'Bezpieczne obrażenia z umiejętności', set: 'refactor', spec: 'Technik', core: 'yyyyyy', skill: 1,
    stat: 'Skill Damage, modyfikacje: przyspieszenie umiejętności', um: 'Wieżyczka szturmowa, Dron Strzelec', rdz: 'Same żółte',
    s: { ...P('refactor', 'mghk'), c: ['wyvern-c', 'hanau-c'], b: ['force'] }, t: { c: 'Kinetic Momentum', b: 'Skill Damage + Skill Haste' }, w1: ['capacitor'], w2: ['insync'] },
  'striker-solo': { n: 'Niebieski Strzelec + Pamiątka', rola: 'Najbezpieczniejszy solo', set: 'striker', spec: 'Strzelec', core: 'bbbbbb',
    stat: 'Crit Chance do ok. 55%, potem Crit Damage', um: 'Tarcza Krzyżowiec, Ul Ożywiacz', rdz: 'Niebieskie',
    s: { ...P('striker', 'mghk'), c: ['palisade-c', 'equalizer', 'ceska-c', 'grupo-c'], b: ['memento'] }, t: { c: 'Obliterate' },
    w1: ['stelmo', 'ouroboros', 'lexington'], w2: ['gr9', 'mk46'], w2t: 'Damage to Armor + Szał*' },
  'hotshot-1': { n: 'As strzelecki*: snajper', rola: 'Szybkie punkty i doświadczenie', set: 'hotshot', spec: 'Snajper', core: 'rrrrrr',
    stat: 'Headshot Damage, potem Weapon Handling', um: 'Wabik, Ul Ożywiacz', rdz: 'Same czerwone',
    s: { ...P('hotshot', 'mghk'), c: ['ironwill'], b: ['airaldi-b'] }, t: { b: 'Vigilance' }, w1: ['prima', 'nemesis', 'm700', 'sr1'], w1t: 'Zwykły karabin wyborowy: talent Determinacja*' },
  'heart-pve': { n: 'Łamacz serc + Wypłaszczenie', rola: 'Pancerne solo z bliska', set: 'heart', spec: 'Technik', core: 'bbbrbr',
    stat: 'Crit Chance od 55%, potem Crit Damage', um: 'Dowolne; puls daje laser Technika', rdz: 'Niebieskie, nakolanniki czerwone',
    s: { ...P('heart', 'mcbh'), g: ['overdogs'], k: ['foxs'] }, w1: ['lexington', 'carbine7', 'policem4'], w1t: 'Wypłaszczenie', w2: ['acs12'], w2t: 'Wypłaszczenie' },
  'hunter-solo': { n: 'Furia Łowcy, pistolet maszynowy', rola: 'Walka z bliska', set: 'hunter', spec: 'Strzelec', core: 'bbbbrr',
    stat: 'Crit Chance od 55%, potem Crit Damage', um: 'Tarcza Krzyżowiec, Ul Ożywiacz (propozycja)', rdz: 'Niebieskie, kabura i nakolanniki czerwone',
    s: { ...P('hunter', 'mghk'), c: ['palisade-c'], b: ['memento'] }, t: { c: 'Intimidate' }, w1: ['chatterbox', 'ouroboros'] },
  'catharsis-ar': { n: 'Katharsis + karabinek szturmowy', rola: 'Uniwersalny do PvP', spec: 'Firewall (propozycja)', core: 'brbbrb',
    stat: 'Crit Chance 50–60%, potem Crit Damage', um: 'Tarcza Krzyżowiec, Wabik lub Impuls Zagłuszacz', rdz: '3 czerwone i 3 niebieskie w Konflikcie, 2 i 4 w Strefie Mroku',
    s: { m: ['catharsis'], c: ['ceska-c', 'grupo-c'], b: ['ceska-b', 'grupo-b', 'walker-b'], g: ['walker-g', 'ceska-g', 'grupo-g'], h: ['picaro', 'ceska-h', 'grupo-h'], k: ['ceska-k', 'providence-k', 'grupo-k'] },
    t: { c: 'Unbreakable', b: 'Adrenaline Rush' }, w1: ['eagle', 'lexington', 'carbine7', 'famas', 'policem4'] },
  'heart-pvp': { n: 'Łamacz serc PvP', rola: 'Presja na średnim dystansie', set: 'heart', spec: 'Technik', core: 'brbrbb',
    stat: 'Crit Chance 50–60%, potem Crit Damage', um: 'Impuls, Wabik (propozycja)', rdz: '2 czerwone, 4 niebieskie',
    s: { ...P('heart', 'cbghk'), m: ['catharsis'] }, w1: ['lexington', 'carbine7', 'policem4', 'famas'], w1t: 'Wypłaszczenie', w2: ['acs12', 'rocknroll'] },
  'syscorr-1': { n: 'Uszkodzenie systemu', rola: 'Agresja z bliska', set: 'syscorr', spec: 'Firewall', core: 'brbbbb',
    stat: 'Crit Chance 50–60%, potem Crit Damage', um: 'Wabik, Ul Ożywiacz', rdz: '4 niebieskie i 2 czerwone solo, po równo w drużynie',
    s: { ...P('syscorr', 'bghk'), m: ['catharsis'], c: ['ceska-c', 'grupo-c'] }, w1: ['stelmo', 'ouroboros', 'lexington'] },
  'striker-pvp': { n: 'Strzelec PvP', rola: 'Długie wymiany', set: 'striker', spec: 'Firewall', core: 'rrrbbb',
    stat: 'Crit Chance do 55%, potem Crit Damage', um: 'Wabik, Ul Ożywiacz (propozycja)', rdz: '3 czerwone, 3 niebieskie',
    s: { ...P('striker', 'mghk'), c: ['ceska-c', 'grupo-c'], b: ['ceska-b', 'grupo-b'] }, w1: ['stelmo', 'ouroboros', 'lexington'] }
};
/* Talenty rozpoznawane na zrzucie */
const TALENTY = ['Obliterate', 'Glass Cannon', 'Kinetic Momentum', 'Unbreakable', 'Vigilance', 'Adrenaline Rush', 'Opportunistic', 'Flatline', 'Frenzy', 'Fast Hands', 'In Sync', 'Determined', 'Intimidate', 'Creeping Death'];
/* Nazwy talentów w aplikacji */
const TALN = { Obliterate: 'Unicestwienie', 'Glass Cannon': 'Szklana armata', 'Kinetic Momentum': 'Pęd kinetyczny*', Unbreakable: 'Niezniszczalny', Vigilance: 'Czujność', 'Adrenaline Rush': 'Skok adrenaliny', Opportunistic: 'Okazja', Flatline: 'Wypłaszczenie', Frenzy: 'Szał*', 'Fast Hands': 'Szybkie dłonie', 'In Sync': 'Synchronizacja', Determined: 'Determinacja*', Intimidate: 'Zastraszanie', 'Creeping Death': 'Nadciągająca śmierć' };
const talN = t => TALN[t] || t;
const TALPL = { Obliterate: ['unicestwienie'], Vigilance: ['czujnosc'], Opportunistic: ['idealna okazja', 'okazja'], 'Adrenaline Rush': ['skok adrenaliny'], 'In Sync': ['synchronizacja'], Flatline: ['wyplaszczenie'], Intimidate: ['zastraszanie', 'zastraszenie'], 'Creeping Death': ['nadciagajaca smierc'],
  'Glass Cannon': ['szklana armata', 'szklane dzialo'], Unbreakable: ['niezniszczalny', 'niezlomny'], 'Kinetic Momentum': ['ped kinetyczny'], Determined: ['zdeterminowany', 'determinacja'], 'Fast Hands': ['szybkie rece', 'szybkie dlonie'] };
if (typeof module !== 'undefined') module.exports = { SLOTS, SLOT, SETY, MARKI, NAZWANE, BRON, RZECZ, TRYBY, ZESTAWY, TALENTY };
