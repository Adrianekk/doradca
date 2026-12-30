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

/* Oficjalne polskie nazwy z not Ubisoftu (pokazywane w aplikacji) */
const PL = { striker: 'Wyposażenie bojowe Strzelca', negotiator: 'Dylemat negocjatora', future: 'Inicjatywa dla przyszłości', foundry: 'Stalowy Bastion', eclipse: 'Protokół: Zaćmienie',
  tipping: 'Łuski na zakładkę', hunter: 'Furia Łowcy', heart: 'Łamacz serc', syscorr: 'Uszkodzenie systemu', coyote: 'Maska Kojota', catharsis: 'Katharsis', memento: 'Pamiątka', picaro: 'Kabura Picaro',
  capacitor: 'Kondensator', scorpio: 'Skorpion', bluescreen: 'Niebieski ekran' };
/* Możliwe tłumaczenia, niepotwierdzone: służą tylko do rozpoznawania obrazu */
const MOZE = { stelmo: ['swietego elma', 'silnik elma'], eagle: ['orlonosz', 'nosiciel orla'], liberty: ['wolnosc'], chatterbox: ['gadula'], foxs: ['modlitwa lisa', 'lisia modlitwa'], contractor: ['rekawice wykonawcy', 'rekawice kontrahenta'],
  equalizer: ['wyrownywacz'], ironwill: ['zelazna wola'], force: ['mnoznik sily'], tipping: ['kontrola przepustowosci'] }; /* talent setu, widoczny na każdej jego karcie */
const CACHE = 'Exotic Cache u sprzedawcy Countdown (224 Requisition)';
const CDT = s => 'Countdown, targeted loot: ' + s + '; też ' + CACHE;
const NAMED = 'Countdown, The Summit lub punkty kontrolne; też Named Cache (112 Requisition)';
/* x: egzotyk (naraz jeden ubiór i jedna broń). q: źródło niepotwierdzone. */
const NAZWANE = [
  { id: 'coyote', n: "Coyote's Mask", s: 'm', x: 1, src: CACHE + ' albo targeted loot na maski' },
  { id: 'catharsis', n: 'Catharsis', s: 'm', x: 1, src: 'Najpierw schemat, potem targeted loot na maski i Exotic Cache' },
  { id: 'tinkerer', n: 'Tinkerer', s: 'm', x: 1, src: 'Tylko ze schematu; schematy daje Retaliation' },
  { id: 'memento', n: 'Memento', s: 'b', x: 1, src: 'Incursion albo schemat z Retaliation' },
  { id: 'overdogs', n: 'Overdogs', s: 'g', x: 1, src: 'Targeted loot na rękawice albo Exotic Cache', q: 1 },
  { id: 'btsu', n: 'BTSU Datagloves', s: 'g', x: 1, src: 'Countdown lub The Summit, targeted loot na rękawice. Wyższa trudność zwiększa szansę' },
  { id: 'equalizer', n: 'The Equalizer', s: 'c', src: NAMED, al: ['equalizer'] },
  { id: 'ironwill', n: 'Iron Will', s: 'c', src: 'Targeted loot na kamizelki', q: 1 },
  { id: 'force', n: 'Force Multiplier', s: 'b', src: 'Targeted loot na plecaki; bywa u sprzedawców' },
  { id: 'contractor', n: "Contractor's Gloves", s: 'g', src: NAMED },
  { id: 'picaro', n: "Picaro's Holster", s: 'h', src: NAMED },
  { id: 'foxs', n: "Fox's Prayer", s: 'k', src: NAMED }
];
const TL = r => 'Countdown lub The Summit, targeted loot: ' + r;
const BRON = [
  { id: 'stelmo', n: "St. Elmo's Engine", x: 1, src: CDT('karabiny szturmowe'), al: ['elmos engine', 'st elmo'] },
  { id: 'ouroboros', n: 'Ouroboros', x: 1, src: 'Incursion' },
  { id: 'eagle', n: 'Eagle Bearer', x: 1, src: 'Rajd Dark Hours na Normal' },
  { id: 'capacitor', n: 'Capacitor', x: 1, src: 'The Summit' },
  { id: 'prima', n: 'Prima Donna', x: 1, src: 'Polar Light, Treasury Cache (do 7 stycznia)' },
  { id: 'nemesis', n: 'Nemesis', x: 1, src: CACHE, q: 1 },
  { id: 'bluescreen', n: 'Bluescreen', x: 1, src: CACHE, q: 1 },
  { id: 'chatterbox', n: 'Chatterbox', x: 1, src: 'Targeted loot na SMG (po zdobyciu schematu) i Exotic Cache' },
  { id: 'scorpio', n: 'Scorpio', x: 1, src: CDT('strzelby') },
  { id: 'pestilence', n: 'Pestilence', x: 1, src: CDT('LMG'), al: ['zaraza'] },
  { id: 'liberty', n: 'Liberty', x: 1, src: CACHE, q: 1 },
  { id: 'lefty', n: 'Lefty', src: NAMED, q: 1 },
  { id: 'lexington', n: 'Lexington', src: TL('karabiny szturmowe') },
  { id: 'carbine7', n: 'Carbine 7', src: TL('karabiny szturmowe') },
  { id: 'policem4', n: 'Police M4', src: TL('karabiny szturmowe') },
  { id: 'famas', n: 'FAMAS', src: TL('karabiny szturmowe') },
  { id: 'gr9', n: 'GR9', src: TL('LMG') },
  { id: 'mk46', n: 'MK46', src: TL('LMG') },
  { id: 'lmg', n: 'Inny LMG', og: 1, src: TL('LMG'), al: ['classic m60', 'm60 e4', 'm60 e6', 'm249', 'rpk 74', 'l86 a2', 'l86 lsw', 'negev', 'stoner lamg', 'infantry mg5', 'karabin maszynowy', 'light machine gun'] },
  { id: 'acs12', n: 'ACS-12', src: TL('strzelby'), al: ['acs 12'] },
  { id: 'rocknroll', n: "Rock n' Roll", src: NAMED, al: ['rock n roll'] },
  { id: 'm700', n: 'Model 700', src: TL('karabiny wyborowe') },
  { id: 'sr1', n: 'SR-1', src: TL('karabiny wyborowe'), al: ['sr 1'] },
  { id: 'insync', n: 'Karabin lub SMG z In Sync', src: TL('karabiny lub SMG') + '; talent dołóż rekalibracją', al: ['in sync'] }
];

/* Rzeczy w jednej mapie: id -> {id,n,s,x,src,q,al,set} */
for (const l of [NAZWANE, BRON]) for (const w of l) { w.pl = PL[w.id]; w.al = [...(w.al || []), ...(w.pl ? [w.pl] : []), ...(MOZE[w.id] || [])]; }
for (const w of SETY) w[2] = [...w[2], ...(PL[w[0]] ? [PL[w[0]]] : []), ...(MOZE[w[0]] || [])];
const RZECZ = {};
for (const w of BRON) RZECZ[w.id] = { ...w, s: 'w' };
for (const w of NAZWANE) RZECZ[w.id] = w;
for (const [list, typ] of [[SETY, 'set'], [MARKI, 'marka']]) for (const [id, n, al] of list) for (const [s, sn] of SLOTS)
  RZECZ[id + '-' + s] = { id: id + '-' + s, n, pl: PL[id], s, set: id, typ, al, src: TL(n) + (typ === 'set' ? '. Prototyp: Escalation, gdy set jest w rotacji' : '') + '' };

const P = (id, slots) => Object.fromEntries([...slots].map(s => [s, [id + '-' + s]]));
/* Aktywności: kolejność zestawów = ranking. pve: działają tu premie Overdrive. */
const TRYBY = [
  { id: 'rajd', n: 'Rajd', pve: 1, z: ['striker-eq', 'striker-200', 'tipping', 'tipping-pest', 'glass', 'healer', 'tank', 'foam'] },
  { id: 'leg', n: 'Legendarne', pve: 1, z: ['refactor', 'striker-eq', 'tipping', 'healer', 'foam'] },
  { id: 'solo', n: 'Solo', pve: 1, z: ['striker-solo', 'refactor', 'hotshot-1', 'heart-pve', 'hunter-solo'] },
  { id: 'dz', n: 'Dark Zone', z: ['catharsis-ar', 'heart-pvp', 'syscorr-1', 'striker-pvp'] },
  { id: 'conflict', n: 'Conflict', z: ['catharsis-ar', 'heart-pvp', 'syscorr-1', 'striker-pvp'] }
];
/* s: slot -> [najlepszy, zamienniki...]; core: r/b/y dla slotu; set: główny zestaw, od którego trzeba 4 części */
const ZESTAWY = {
  'striker-eq': { n: 'Striker + Equalizer', rola: 'Obrażenia, wybacza błędy', set: 'striker', spec: 'Gunner', core: 'rrrrrr',
    stat: 'Crit Chance do 55–60%, potem Crit Damage', um: 'Crusader Shield, Reviver Hive', rdz: 'Same czerwone',
    s: { ...P('striker', 'mbhk'), c: ['equalizer', 'palisade-c', 'ceska-c', 'grupo-c'], g: ['overdogs'] }, t: { c: 'Obliterate' },
    w1: ['stelmo', 'ouroboros', 'eagle', 'lexington'], w2: ['gr9', 'mk46'], w2t: 'Damage to Armor + Frenzy' },
  'striker-200': { n: 'Striker na 200 stacków', rola: 'Najwyższe obrażenia z healerem', set: 'striker', spec: 'Gunner', core: 'rrrrrr',
    stat: 'Crit Chance 50–52% w arkuszu, resztę daje maska', um: 'Crusader Shield, Reviver Hive', rdz: 'Same czerwone',
    s: { ...P('striker', 'cbgh'), m: ['coyote'], k: ['foxs'] }, t: { c: 'Podwaja limit stacków do 200', b: 'Podnosi premię za stack' },
    w1: ['stelmo', 'ouroboros', 'eagle', 'lexington'], w2: ['acs12', 'rocknroll'], w2t: 'Otwarcie: śrut szybko nabija stacki' },
  tipping: { n: 'Tipping Scales LMG', rola: 'Długi, ciągły ogień', set: 'tipping', spec: 'Gunner', core: 'rrrrrr',
    stat: 'Crit Chance do 60%, potem Crit Damage', um: 'Defender Drone, Reviver Hive', rdz: 'Same czerwone',
    s: { ...P('tipping', 'cbhk'), m: ['tinkerer'], g: ['contractor'] }, w1: ['gr9', 'mk46', 'lmg'], w1t: 'Damage to Armor + Frenzy', w2: ['mk46', 'gr9', 'lmg'], w2t: 'Damage to Armor + Fast Hands' },
  'tipping-pest': { n: 'Tipping Scales + Pestilence', rola: 'Ciągły ogień bez Tinkerera', set: 'tipping', spec: 'Gunner', core: 'rrrrrr',
    stat: 'Crit Chance do 60%, potem Crit Damage', um: 'Defender Drone, Reviver Hive', rdz: 'Same czerwone',
    s: { ...P('tipping', 'mcbhk'), g: ['overdogs', 'contractor'] }, w1: ['pestilence'], w1t: 'Damage to Armor', w2: ['gr9', 'mk46', 'lmg'], w2t: 'Frenzy lub Fast Hands' },
  glass: { n: 'Negotiator + Glass Cannon', rola: 'Obrażenia w grupy celów', set: 'negotiator', spec: 'Gunner', core: 'rrrrrr',
    stat: 'Crit Chance od 55%, potem Crit Damage', um: 'Crusader Shield, Reviver Hive', rdz: 'Same czerwone',
    s: { ...P('negotiator', 'mbhk'), c: ['ceska-c'], g: ['overdogs'] }, t: { c: 'Glass Cannon' }, w1: ['bluescreen'] },
  healer: { n: 'Healer Future Initiative', rola: 'Leczenie drużyny', set: 'future', spec: 'Survivalist', core: 'yyyyyy',
    stat: 'Repair Skills', um: 'Reinforcer Chem Launcher, Restorer Hive', rdz: 'Same żółte',
    s: { ...P('future', 'mchk'), b: ['alps-b'], g: ['btsu'] }, t: { b: 'Opportunistic' }, w1: ['scorpio'], w2: ['lefty'] },
  tank: { n: 'Tank Foundry Bulwark', rola: 'Trzymanie wrogów na sobie', set: 'foundry', spec: 'Technician', core: 'bbbbbb',
    stat: 'Mody z Protection from Elites', um: 'Artificer Hive, Deflector Shield', rdz: 'Same niebieskie',
    s: { ...P('foundry', 'mghk'), c: ['belstone-c'], b: ['gila-b'] }, w1: ['liberty'], w1t: 'Pistolet; broń główna dowolna' },
  foam: { n: 'Eclipse: piana', rola: 'Unieruchamianie wrogów', set: 'eclipse', spec: 'Survivalist', core: 'yyyyyy',
    stat: 'Status Effects, mody Skill Haste', um: 'Riot Foam Chem Launcher, Jammer Pulse', rdz: 'Same żółte',
    s: { ...P('eclipse', 'mcgk'), b: ['electrique-b'], h: ['golan-h'] }, t: { b: 'Creeping Death' }, w1: ['scorpio'], w2: ['lefty'] },
  refactor: { n: 'Refactor: dron i wieżyczka', rola: 'Bezpieczne obrażenia z umiejętności', set: 'refactor', spec: 'Technician', core: 'yyyyyy', skill: 1,
    stat: 'Skill Damage, mody Skill Haste', um: 'Assault Turret, Striker Drone', rdz: 'Same żółte',
    s: { ...P('refactor', 'mghk'), c: ['wyvern-c', 'hanau-c'], b: ['force'] }, t: { c: 'Kinetic Momentum', b: 'Skill Damage + Skill Haste' }, w1: ['capacitor'], w2: ['insync'] },
  'striker-solo': { n: 'Niebieski Striker + Memento', rola: 'Najbezpieczniejszy solo', set: 'striker', spec: 'Gunner', core: 'bbbbbb',
    stat: 'Crit Chance do ok. 55%, potem Crit Damage', um: 'Crusader Shield, Reviver Hive', rdz: 'Niebieskie',
    s: { ...P('striker', 'mghk'), c: ['palisade-c', 'equalizer', 'ceska-c', 'grupo-c'], b: ['memento'] }, t: { c: 'Obliterate' },
    w1: ['stelmo', 'ouroboros', 'lexington'], w2: ['gr9', 'mk46'], w2t: 'Damage to Armor + Frenzy' },
  'hotshot-1': { n: 'Hotshot: snajper', rola: 'Szybkie punkty i XP', set: 'hotshot', spec: 'Sharpshooter', core: 'rrrrrr',
    stat: 'Headshot Damage, potem Weapon Handling', um: 'Decoy, Reviver Hive', rdz: 'Same czerwone',
    s: { ...P('hotshot', 'mghk'), c: ['ironwill'], b: ['airaldi-b'] }, t: { b: 'Vigilance' }, w1: ['prima', 'nemesis', 'm700', 'sr1'], w1t: 'Zwykły karabin wyborowy: talent Determined' },
  'heart-pve': { n: 'Heartbreaker Flatline', rola: 'Pancerne solo z bliska', set: 'heart', spec: 'Technician', core: 'bbbrbr',
    stat: 'Crit Chance od 55%, potem Crit Damage', um: 'Dowolne; puls daje laser Technika', rdz: 'Niebieskie, nakolanniki czerwone',
    s: { ...P('heart', 'mcbh'), g: ['overdogs'], k: ['foxs'] }, w1: ['lexington', 'carbine7', 'policem4'], w1t: 'Flatline', w2: ['acs12'], w2t: 'Flatline' },
  'hunter-solo': { n: "Hunter's Fury SMG", rola: 'Walka z bliska', set: 'hunter', spec: 'Gunner', core: 'bbbbrr',
    stat: 'Crit Chance od 55%, potem Crit Damage', um: 'Crusader Shield, Reviver Hive (propozycja)', rdz: 'Niebieskie, kabura i nakolanniki czerwone',
    s: { ...P('hunter', 'mghk'), c: ['palisade-c'], b: ['memento'] }, t: { c: 'Intimidate' }, w1: ['chatterbox', 'ouroboros'] },
  'catharsis-ar': { n: 'Catharsis + karabin', rola: 'Uniwersalny do PvP', spec: 'Firewall (propozycja)', core: 'brbbrb',
    stat: 'Crit Chance 50–60%, potem Crit Damage', um: 'Crusader Shield, Decoy lub Jammer Pulse', rdz: '3 czerwone i 3 niebieskie w Conflict, 2 i 4 w Dark Zone',
    s: { m: ['catharsis'], c: ['ceska-c', 'grupo-c'], b: ['ceska-b', 'grupo-b', 'walker-b'], g: ['walker-g', 'ceska-g', 'grupo-g'], h: ['picaro', 'ceska-h', 'grupo-h'], k: ['ceska-k', 'providence-k', 'grupo-k'] },
    t: { c: 'Unbreakable', b: 'Adrenaline Rush' }, w1: ['eagle', 'lexington', 'carbine7', 'famas', 'policem4'] },
  'heart-pvp': { n: 'Heartbreaker PvP', rola: 'Presja na średnim dystansie', set: 'heart', spec: 'Technician', core: 'brbrbb',
    stat: 'Crit Chance 50–60%, potem Crit Damage', um: 'Pulse, Decoy (propozycja)', rdz: '2 czerwone, 4 niebieskie',
    s: { ...P('heart', 'cbghk'), m: ['catharsis'] }, w1: ['lexington', 'carbine7', 'policem4', 'famas'], w1t: 'Flatline', w2: ['acs12', 'rocknroll'] },
  'syscorr-1': { n: 'System Corruption', rola: 'Agresja z bliska', set: 'syscorr', spec: 'Firewall', core: 'brbbbb',
    stat: 'Crit Chance 50–60%, potem Crit Damage', um: 'Decoy, Reviver Hive', rdz: '4 niebieskie i 2 czerwone solo, po równo w drużynie',
    s: { ...P('syscorr', 'bghk'), m: ['catharsis'], c: ['ceska-c', 'grupo-c'] }, w1: ['stelmo', 'ouroboros', 'lexington'] },
  'striker-pvp': { n: 'Striker PvP', rola: 'Długie wymiany', set: 'striker', spec: 'Firewall', core: 'rrrbbb',
    stat: 'Crit Chance do 55%, potem Crit Damage', um: 'Decoy, Reviver Hive (propozycja)', rdz: '3 czerwone, 3 niebieskie',
    s: { ...P('striker', 'mghk'), c: ['ceska-c', 'grupo-c'], b: ['ceska-b', 'grupo-b'] }, w1: ['stelmo', 'ouroboros', 'lexington'] }
};
/* Talenty rozpoznawane na zrzucie */
const TALENTY = ['Obliterate', 'Glass Cannon', 'Kinetic Momentum', 'Unbreakable', 'Vigilance', 'Adrenaline Rush', 'Opportunistic', 'Flatline', 'Frenzy', 'Fast Hands', 'In Sync', 'Determined', 'Intimidate', 'Creeping Death'];
const TALPL = { Opportunistic: ['idealna okazja', 'okazja'], 'Adrenaline Rush': ['skok adrenaliny'], 'In Sync': ['synchronizacja'], Flatline: ['wyplaszczenie'], Intimidate: ['zastraszanie'], 'Creeping Death': ['nadciagajaca smierc'],
  'Glass Cannon': ['szklana armata', 'szklane dzialo'], Unbreakable: ['niezniszczalny', 'niezlomny'], 'Kinetic Momentum': ['ped kinetyczny'], Determined: ['zdeterminowany', 'determinacja'], 'Fast Hands': ['szybkie rece'] };
if (typeof module !== 'undefined') module.exports = { SLOTS, SLOT, SETY, MARKI, NAZWANE, BRON, RZECZ, TRYBY, ZESTAWY, TALENTY };
