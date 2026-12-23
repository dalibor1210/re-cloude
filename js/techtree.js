// Domovinski rat — 3D RTS. © 2026 Dalibor Grakalic. Sva prava pridržana. Vidi LICENSE.
window.RTS = window.RTS || {};

window.RTS.TECH = (() => {
  const TECH_KEY = 'rts_tech_v1';

  const EPOCHS = [
    { id: 1, code: 'E1', name: 'Epoha I — Improvizacija (1991.)', minUnlocked: 0 },
    { id: 2, code: 'E2', name: 'Epoha II — Otpor i zapljena (1991.)', minUnlocked: 4 },
    { id: 3, code: 'E3', name: 'Epoha III — Profesionalizacija (92.–93.)', minUnlocked: 9 },
    { id: 4, code: 'E4', name: 'Epoha IV — Specijalizacija (1994.)', minUnlocked: 14 },
    { id: 5, code: 'E5', name: 'Epoha V — Manevarska vojska (1995.)', minUnlocked: 19 },
    { id: 6, code: 'E6', name: 'Epoha VI — NATO standard (Bonus)', minUnlocked: 24 }
  ];

  // Mapiranje 15 operacija kampanje na Epohe I–V
  function getEpochForOp(mainIndex) {
    const op = Number(mainIndex) || 1;
    if (op <= 2) return 1;      // Plitvice, Borovo Selo
    if (op <= 6) return 2;      // Vojarne, Vukovar, Dubrovnik, Otkos/Orkan
    if (op <= 10) return 3;     // Miljevački plato, Tigar, Maslenica, Medački džep
    if (op <= 11) return 4;     // Zima '94
    return 5;                   // Bljesak, Ljeto '95, Oluja, Maestral
  }

  // Evolucija HV jedinica kroz Epohe I–VI (naziv + blagi multiplikatori HP/štete)
  const UNIT_EVOLUTION = {
    rifle: [
      null,
      { name: 'Temeljna policija MUP',      hp: 0.92, dmg: 0.90 },
      { name: 'ZNG / Rane brigade',         hp: 1.00, dmg: 1.00 },
      { name: 'Profesionalna brigada',      hp: 1.12, dmg: 1.12 },
      { name: 'Planinsko-zimska postrojba', hp: 1.22, dmg: 1.18 },
      { name: 'Mehanizirana brigada',       hp: 1.32, dmg: 1.28 },
      { name: 'Digitalizirana satnija',     hp: 1.45, dmg: 1.42 }
    ],
    at: [
      null,
      { name: 'PO tim (Zolja)',             hp: 0.92, dmg: 0.92 },
      { name: 'PO tim (Osa / RPG)',         hp: 1.00, dmg: 1.00 },
      { name: 'PO vođene rakete',           hp: 1.12, dmg: 1.14 },
      { name: 'Planinski PO tim',           hp: 1.20, dmg: 1.20 },
      { name: 'Udarni PO tim',              hp: 1.28, dmg: 1.28 },
      { name: 'Suvremeni PO sustav',        hp: 1.40, dmg: 1.42 }
    ],
    commando: [
      null,
      { name: 'ATJ Lučko / Rakitje',        hp: 0.95, dmg: 0.95 },
      { name: 'Specijalna policija',        hp: 1.02, dmg: 1.04 },
      { name: 'Izvidničko-diverzantski',    hp: 1.12, dmg: 1.14 },
      { name: 'Planinski specijalci',       hp: 1.22, dmg: 1.22 },
      { name: 'Zračno-pokretni specijalci', hp: 1.32, dmg: 1.32 },
      { name: 'ZSS (NATO specijalci)',      hp: 1.48, dmg: 1.45 }
    ],
    scout: [
      null,
      { name: 'Civilni kombi / izvidnica',  hp: 0.88, dmg: 0.85 },
      { name: 'Improvizirani oklopnjak',    hp: 1.00, dmg: 1.00 },
      { name: 'Izvidničko vozilo',          hp: 1.12, dmg: 1.10 },
      { name: 'Planinska izvidnica',        hp: 1.20, dmg: 1.18 },
      { name: 'ED / BPL izvidnica',         hp: 1.30, dmg: 1.25 },
      { name: 'Taktički dron / izvidnica',  hp: 1.42, dmg: 1.38 }
    ],
    apc: [
      null,
      { name: 'Oklopljeni kamion',          hp: 0.90, dmg: 0.90 },
      { name: 'Improvizirani oklopnjak',    hp: 1.00, dmg: 1.00 },
      { name: 'BVP M-80',                   hp: 1.14, dmg: 1.15 },
      { name: 'BVP M-80 (Zima)',            hp: 1.22, dmg: 1.22 },
      { name: 'Mehanizirani BVP M-80',      hp: 1.32, dmg: 1.30 },
      { name: 'Patria AMV (VHS-2)',         hp: 1.48, dmg: 1.45 }
    ],
    tank_med: [
      null,
      { name: 'Zarobljeni T-55',            hp: 0.96, dmg: 0.96 },
      { name: 'Zarobljeni T-55',            hp: 1.00, dmg: 1.00 },
      { name: 'Tenkovska satnija T-55',     hp: 1.12, dmg: 1.12 },
      { name: 'Tenk T-55 (Zima)',           hp: 1.20, dmg: 1.18 },
      { name: 'Tenk M-84',                  hp: 1.32, dmg: 1.30 },
      { name: 'Modernizirani M-84A4',       hp: 1.44, dmg: 1.42 }
    ],
    tank_heavy: [
      null,
      { name: 'Zarobljeni M-84',            hp: 0.98, dmg: 0.98 },
      { name: 'Zarobljeni M-84',            hp: 1.00, dmg: 1.00 },
      { name: 'Teški oklop M-84',           hp: 1.12, dmg: 1.12 },
      { name: 'Teški oklop M-84',           hp: 1.22, dmg: 1.20 },
      { name: 'Oklopni ešalon M-84',        hp: 1.34, dmg: 1.32 },
      { name: 'Oklopni ešalon M-84A4',      hp: 1.46, dmg: 1.44 }
    ],
    vbr: [
      null,
      { name: 'Zarobljeni VBR',             hp: 0.95, dmg: 0.95 },
      { name: 'Zarobljeni VBR',             hp: 1.00, dmg: 1.00 },
      { name: 'VBR sustav',                 hp: 1.10, dmg: 1.12 },
      { name: 'VBR (Planinska potpora)',    hp: 1.18, dmg: 1.20 },
      { name: 'Masovni VBR udar',           hp: 1.28, dmg: 1.32 },
      { name: 'Precizni VBR sustav',        hp: 1.40, dmg: 1.42 }
    ],
    howitzer: [
      null,
      { name: 'Vučna haubica',              hp: 0.95, dmg: 0.95 },
      { name: 'Zarobljena haubica',         hp: 1.00, dmg: 1.00 },
      { name: 'Samohodno topništvo',        hp: 1.12, dmg: 1.12 },
      { name: 'Planinsko topništvo',        hp: 1.20, dmg: 1.20 },
      { name: 'Teško topništvo',            hp: 1.30, dmg: 1.32 },
      { name: 'Samohodna PzH 2000',         hp: 1.45, dmg: 1.48 }
    ],
    heli_scout: [
      null,
      { name: 'Mi-8 izvidnica',             hp: 1.00, dmg: 1.00 },
      { name: 'Mi-8 izvidnica',             hp: 1.00, dmg: 1.00 },
      { name: 'Mi-8 potpora',               hp: 1.08, dmg: 1.08 },
      { name: 'Mi-8 planinski',             hp: 1.16, dmg: 1.16 },
      { name: 'Mi-8 desantni',              hp: 1.24, dmg: 1.24 },
      { name: 'OH-58D Kiowa Warrior',       hp: 1.40, dmg: 1.42 }
    ],
    heli_attack: [
      null,
      { name: 'Naoružani Mi-8',             hp: 1.00, dmg: 1.00 },
      { name: 'Naoružani Mi-8',             hp: 1.00, dmg: 1.00 },
      { name: 'Borbeni Mi-8',               hp: 1.08, dmg: 1.08 },
      { name: 'Borbeni Mi-24 Hind',         hp: 1.20, dmg: 1.22 },
      { name: 'Jurišni Mi-24 Hind',         hp: 1.30, dmg: 1.32 },
      { name: 'UH-60M / Kiowa udar',        hp: 1.44, dmg: 1.45 }
    ],
    jet_fighter: [
      null,
      { name: 'MiG-21 bis',                 hp: 1.00, dmg: 1.00 },
      { name: 'MiG-21 bis',                 hp: 1.00, dmg: 1.00 },
      { name: 'MiG-21 bis (Zemunik)',       hp: 1.08, dmg: 1.08 },
      { name: 'MiG-21 presretač',           hp: 1.16, dmg: 1.16 },
      { name: 'MiG-21 zračna nadmoć',       hp: 1.26, dmg: 1.26 },
      { name: 'Dassault Rafale',            hp: 1.46, dmg: 1.48 }
    ],
    jet_bomber: [
      null,
      { name: 'Jurišni MiG-21',             hp: 1.00, dmg: 1.00 },
      { name: 'Jurišni MiG-21',             hp: 1.00, dmg: 1.00 },
      { name: 'MiG-21 jurišnik',            hp: 1.08, dmg: 1.10 },
      { name: 'MiG-21 potpora',             hp: 1.16, dmg: 1.18 },
      { name: 'SEAD neutralizacija radara', hp: 1.28, dmg: 1.30 },
      { name: 'Rafale precizni udar',       hp: 1.48, dmg: 1.50 }
    ]
  };

  function getUnitEvolution(typeId, epoch = 1, faction = 'hv') {
    if (faction !== 'hv') return null;
    const arr = UNIT_EVOLUTION[typeId];
    if (!arr) return null;
    const ep = Math.max(1, Math.min(6, Number(epoch) || 1));
    return arr[ep] || null;
  }

  // Minimalna epoha za zgrade i jedinice (vrijedi i u Kampanji i u Brzoj bitci!)
  const BUILDING_MIN_EPOCH = {
    hq: 1,
    power: 1,
    refinery: 1,
    barracks: 1,
    bunker: 1,
    warfactory: 2,
    turret: 2,
    aabattery: 2,
    depot: 2,
    radar: 2,
    advpower: 3,
    airfield: 3,
    tech: 4
  };

  const UNIT_MIN_EPOCH = {
    // Epoha I — Improvizacija i policija (lako pješaštvo, sanitet, izvidnica)
    rifle: 1,
    medic: 1,
    commando: 1,
    sniper: 1,
    harvester: 1,
    scout: 1,
    // Epoha II — Otpor i zapljena (PO timovi, inženjerci, PZO, oklopnjaci, zarobljeni T-55)
    at: 2,
    engineer: 2,
    aa_inf: 2,
    flamer: 2,
    apc: 2,
    aa_veh: 2,
    tank_med: 2,
    // Epoha III — Profesionalizacija (teški oklop, VBR, haubice, prvi Mi-8 i MiG-21)
    tank_heavy: 3,
    vbr: 3,
    howitzer: 3,
    heli_scout: 3,
    jet_fighter: 3,
    // Epoha IV — Specijalizacija (borbeni Mi-24, jurišni zrakoplovi)
    heli_attack: 4,
    jet_bomber: 4,
    // Epoha VI — NATO standard
    patria: 6,
    pzh2000: 6,
    kiowa: 6,
    blackhawk: 6,
    rafale: 6,
    uav_drone: 6
  };

  function getEpochGate(kind, typeId, battleEpoch, capturedArmorUnlocked, mode = 'campaign', hasExistingBuilding = false) {
    const ep = Number(battleEpoch) || 1;
    const minEp = kind === 'building' ? (BUILDING_MIN_EPOCH[typeId] || 1) : (UNIT_MIN_EPOCH[typeId] || 1);

    // Za zgrade u kampanji: ako misija već ima tu zgradu na mapi, dopusti je
    if (kind === 'building' && hasExistingBuilding) return { allowed: true, reason: '' };

    if (ep < minEp) {
      return { allowed: false, reason: `${({ de: 'Epoche', en: 'Epoch' })[window.RTS.I18N.lang] || 'Epoha'} ${minEp}` };
    }

    // U Epohi II u kampanji tvornica oklopa i tenkovi traže Zapljenu (zauzimanje zgrade inženjercem ili čvor e2_zapljena)
    if (mode === 'campaign' && ep === 2 && !capturedArmorUnlocked && (typeId === 'warfactory' || typeId === 'tank_med' || typeId === 'tank_heavy')) {
      return { allowed: false, reason: ({ de: 'Erbeutung', en: 'Capture' })[window.RTS.I18N.lang] || 'Zapljena' };
    }

    return { allowed: true, reason: '' };
  }

  const NODES = [
    // EPOHA I
    { id: 'e1_mup', epoch: 1, branch: 'Jedinice', name: 'Temeljna policija MUP-a', cost: 0, prereqs: [], role: 'Početno lako pješaštvo', bonus: {} },
    { id: 'e1_straze', epoch: 1, branch: 'Jedinice', name: 'Lokalne dragovoljačke straže', cost: 0, prereqs: [], role: 'Nadzor cesta i zaklon', bonus: {} },
    { id: 'e1_atj', epoch: 1, branch: 'Jedinice', name: 'Specijalna policija (ATJ Lučko)', cost: 2, prereqs: ['e1_mup'], role: '+8% štete pješadiji i +6% brzine', bonus: { dmg: 0.08, speed: 0.06 } },
    { id: 'e1_vozila', epoch: 1, branch: 'Oružje i tehnika', name: 'Civilna vozila i kombiji', cost: 1, prereqs: ['e1_mup'], role: '+8% brzine kretanja postrojbi', bonus: { speed: 0.08 } },
    { id: 'e1_barikade', epoch: 1, branch: 'Nadogradnje', name: 'Improvizirane barikade i zakloni', cost: 2, prereqs: ['e1_straze'], role: '+12% HP svih zgrada i bunkera', bonus: { buildHp: 0.12 } },
    { id: 'e1_zasjeda', epoch: 1, branch: 'Doktrine', name: 'Zasjeda i magla rata', cost: 2, prereqs: ['e1_atj'], role: '+4 vidljivosti i +6% štete', bonus: { vision: 4, dmg: 0.06 } },

    // EPOHA II
    { id: 'e2_zng', epoch: 2, branch: 'Jedinice', name: 'Rane gardijske brigade / ZNG', cost: 3, prereqs: ['e1_atj', 'e1_straze'], role: '+12% HP svih postrojbi', bonus: { hp: 0.12 } },
    { id: 'e2_po', epoch: 2, branch: 'Oružje i tehnika', name: 'Ručni bacači (Osa, Zolja, RPG)', cost: 3, prereqs: ['e2_zng'], role: '+10% štete protiv oklopa i zgrada', bonus: { dmg: 0.10 } },
    { id: 'e2_zapljena', epoch: 2, branch: 'Nadogradnje', name: 'Mehanika zapljene (vojarne)', cost: 3, prereqs: ['e1_barikade', 'e2_zng'], role: 'Otključava oklop u E2 • +15% rude • +300$ start', bonus: { ore: 0.15, startCr: 300 } },
    { id: 'e2_urbana', epoch: 2, branch: 'Nadogradnje', name: 'Urbana utvrđenja i mine', cost: 2, prereqs: ['e1_barikade'], role: '+15% HP obrambenih zgrada', bonus: { buildHp: 0.15 } },
    { id: 'e2_reciklaza', epoch: 2, branch: 'Doktrine', name: 'Ratna improvizacija i reciklaža', cost: 2, prereqs: ['e2_zapljena'], role: '+12% rude • +45$ za svako uništeno vozilo', bonus: { ore: 0.12, salvage: 45 } },

    // EPOHA III
    { id: 'e3_gard', epoch: 3, branch: 'Jedinice', name: 'Profesionalne gardijske brigade', cost: 4, prereqs: ['e2_zng'], role: '+10% HP i +8% štete', bonus: { hp: 0.10, dmg: 0.08 } },
    { id: 'e3_inzenj', epoch: 3, branch: 'Jedinice', name: 'Inženjerijske satnije (pontoni)', cost: 3, prereqs: ['e1_vozila'], role: '+10% HP zgrada i +5% brzine', bonus: { buildHp: 0.10, speed: 0.05 } },
    { id: 'e3_bvp', epoch: 3, branch: 'Oružje i tehnika', name: 'Tenkovske satnije i BVP M-80', cost: 4, prereqs: ['e2_zapljena'], role: '+10% HP i +8% brzine vozila', bonus: { hp: 0.10, speed: 0.08 } },
    { id: 'e3_zemunik', epoch: 3, branch: 'Nadogradnje', name: 'Zračna luka Zemunik (MiG-21/Mi-8)', cost: 4, prereqs: ['e3_gard', 'e3_inzenj'], role: '+5 vidljivosti i +400 početnih kredita', bonus: { vision: 5, startCr: 400 } },
    { id: 'e3_komb', epoch: 3, branch: 'Doktrine', name: 'Koordinirani proboj rodova', cost: 4, prereqs: ['e3_bvp'], role: '+10% štete svih postrojbi', bonus: { dmg: 0.10 } },

    // EPOHA IV
    { id: 'e4_planin', epoch: 4, branch: 'Jedinice', name: 'Planinsko-zimske postrojbe', cost: 4, prereqs: ['e3_gard'], role: '+10% brzine i +8% HP', bonus: { speed: 0.10, hp: 0.08 } },
    { id: 'e4_docas', epoch: 4, branch: 'Jedinice', name: 'Dočasnički kadar i zapovjedne grupe', cost: 4, prereqs: ['e3_gard'], role: '+10% štete i +10% HP (aura morala)', bonus: { dmg: 0.10, hp: 0.10 } },
    { id: 'e4_veza', epoch: 4, branch: 'Oružje i tehnika', name: 'Zaštićena radioveza i noćna optika', cost: 3, prereqs: ['e4_docas'], role: '+6 vidljivosti na karti', bonus: { vision: 6 } },
    { id: 'e4_konvoji', epoch: 4, branch: 'Nadogradnje', name: 'Planinski opskrbni konvoji', cost: 4, prereqs: ['e3_inzenj', 'e4_planin'], role: '+18% rude i +500 početnih kredita', bonus: { ore: 0.18, startCr: 500 } },

    // EPOHA V
    { id: 'e5_meh', epoch: 5, branch: 'Jedinice', name: 'Pune mehanizirane brigade (M-84)', cost: 5, prereqs: ['e3_bvp', 'e4_docas'], role: '+15% HP i +12% štete', bonus: { hp: 0.15, dmg: 0.12 } },
    { id: 'e5_ed_bpl', epoch: 5, branch: 'Oružje i tehnika', name: 'Timovi za ED i BPL izviđanje', cost: 4, prereqs: ['e4_veza'], role: '+8 vidljivosti i +8% štete', bonus: { vision: 8, dmg: 0.08 } },
    { id: 'e5_rute', epoch: 5, branch: 'Nadogradnje', name: 'Brze prometne rute i skladišta', cost: 4, prereqs: ['e4_konvoji'], role: '+12% brzine i +15% rude', bonus: { speed: 0.12, ore: 0.15 } },
    { id: 'e5_klijesta', epoch: 5, branch: 'Doktrine', name: 'Doktrina „Kliješta“ i munjeviti proboj', cost: 5, prereqs: ['e5_meh'], role: '+12% brzine i +12% štete', bonus: { speed: 0.12, dmg: 0.12 } },

    // EPOHA VI (BONUS NATO)
    { id: 'e6_patria', epoch: 6, branch: 'Jedinice', name: 'Digitalizirana satnija (Patria / VHS-2)', cost: 6, prereqs: ['e5_meh', 'e5_ed_bpl'], role: '+15% HP, +10% brzine, +5 vidljivosti', bonus: { hp: 0.15, speed: 0.10, vision: 5 } },
    { id: 'e6_pzh', epoch: 6, branch: 'Oružje i tehnika', name: 'PzH 2000 i Rafale zračna nadmoć', cost: 6, prereqs: ['e5_ed_bpl'], role: '+18% štete svih postrojbi', bonus: { dmg: 0.18 } },
    { id: 'e6_c4isr', epoch: 6, branch: 'Nadogradnje', name: 'Umreženo zapovijedanje (C4ISR)', cost: 6, prereqs: ['e5_rute', 'e6_patria'], role: '+12 vidljivosti i +20% rude', bonus: { vision: 12, ore: 0.20 } }
  ];

  const STARTER_IDS = ['e1_mup', 'e1_straze'];

  function getStarterCP(difficulty = 'easy') {
    if (difficulty === 'easy') return 2;
    if (difficulty === 'medium') return 1;
    return 0;
  }

  function _defaultState() {
    return {
      cp: 0,
      earnedTotal: 0,
      unlocked: STARTER_IDS.slice(),
      awardedStars: {}
    };
  }

  function load() {
    try {
      const raw = JSON.parse(localStorage.getItem(TECH_KEY) || 'null');
      if (!raw || !Array.isArray(raw.unlocked)) return _defaultState();
      STARTER_IDS.forEach(id => { if (!raw.unlocked.includes(id)) raw.unlocked.push(id); });
      if (typeof raw.cp !== 'number') raw.cp = 0;
      if (!raw.awardedStars) raw.awardedStars = {};
      return raw;
    } catch (_) {
      return _defaultState();
    }
  }

  function save(st) {
    localStorage.setItem(TECH_KEY, JSON.stringify(st));
  }

  function isUnlocked(nodeId, st = load()) {
    return st.unlocked.includes(nodeId);
  }

  function canUnlock(nodeId, st = load()) {
    const node = NODES.find(n => n.id === nodeId);
    if (!node || st.unlocked.includes(nodeId)) return false;
    if (st.cp < node.cost) return false;
    return node.prereqs.every(p => st.unlocked.includes(p));
  }

  function unlock() { return false; }

  function resetAll() {
    const st = load();
    const refunded = st.unlocked.reduce((sum, id) => {
      const n = NODES.find(x => x.id === id);
      return sum + (n ? n.cost : 0);
    }, 0);
    st.cp += refunded;
    st.unlocked = STARTER_IDS.slice();
    save(st);
    return st;
  }

  function awardMissionCP() { return 0; }

  function awardSkirmishCP() { return 0; }

  function getCurrentEpoch(st = load()) {
    let ep = 1;
    st.unlocked.forEach(id => {
      const n = NODES.find(x => x.id === id);
      if (n && n.epoch > ep) ep = n.epoch;
    });
    return ep;
  }

  function getBonuses(st = load()) {
    let hp = 1, buildHp = 1, dmg = 1, speed = 1, ore = 1, vision = 0, startCr = 0, salvage = 0;
    st.unlocked.forEach(id => {
      const n = NODES.find(x => x.id === id);
      if (!n || !n.bonus) return;
      if (n.bonus.hp) hp += n.bonus.hp;
      if (n.bonus.buildHp) buildHp += n.bonus.buildHp;
      if (n.bonus.dmg) dmg += n.bonus.dmg;
      if (n.bonus.speed) speed += n.bonus.speed;
      if (n.bonus.ore) ore += n.bonus.ore;
      if (n.bonus.vision) vision += n.bonus.vision;
      if (n.bonus.startCr) startCr += n.bonus.startCr;
      if (n.bonus.salvage) salvage += n.bonus.salvage;
    });
    return {
      hpMult: +hp.toFixed(2),
      buildHpMult: +buildHp.toFixed(2),
      dmgMult: +dmg.toFixed(2),
      speedMult: +speed.toFixed(2),
      oreMult: +ore.toFixed(2),
      visionBonus: vision,
      startCrBonus: startCr,
      salvageBonus: salvage
    };
  }


  // Faza 3: Aktivne doktrine koje se pojavljuju u tabu POTPORA tijekom bitke
  const ACTIVE_DOCTRINES = [
    {
      id: 'doc_evac',
      reqNode: 'e1_vozila',
      icon: '🚑',
      name: { hr: 'Taktičko izvlačenje', de: 'Taktischer Rückzug', en: 'Tactical Evac' },
      role: { hr: 'Liječi sve postrojbe (+35% HP) i ubrzava ih 12s', de: 'Heilt Einheiten (+35% HP) & +Tempo 12s', en: 'Heals all units (+35% HP) & +speed 12s' },
      cooldown: 65,
      duration: 12,
      effect: 'evac'
    },
    {
      id: 'doc_hold',
      reqNode: 'e2_urbana',
      icon: '🛡️',
      name: { hr: 'Čvrsta obrana', de: 'Feste Verteidigung', en: 'Hold the Line' },
      role: { hr: 'Smanjuje primljenu štetu za 40% na 15s', de: '-40% erlittener Schaden für 15s', en: '-40% incoming damage for 15s' },
      cooldown: 80,
      duration: 15,
      effect: 'hold'
    },
    {
      id: 'doc_raid',
      reqNode: 'e3_komb',
      icon: '⚡',
      name: { hr: 'Brzi prepad', de: 'Blitzüberfall', en: 'Rapid Raid' },
      role: { hr: '+35% brzine i +25% štete svim postrojbama 14s', de: '+35% Tempo & +25% Schaden für 14s', en: '+35% speed & +25% damage for 14s' },
      cooldown: 85,
      duration: 14,
      effect: 'raid'
    },
    {
      id: 'doc_pincer',
      reqNode: 'e5_klijesta',
      icon: '⚔️',
      name: { hr: 'Kliješta (Proboj)', de: 'Zangenangriff', en: 'Pincer Breakthrough' },
      role: { hr: '+40% brzine, +35% štete i +20% HP 16s', de: '+40% Tempo, +35% Schaden, +20% HP 16s', en: '+40% speed, +35% dmg & +20% HP 16s' },
      cooldown: 110,
      duration: 16,
      effect: 'pincer'
    },
    {
      id: 'doc_morale',
      reqNode: 'e5_ed_bpl',
      icon: '📡',
      name: { hr: 'Slom morala (ED)', de: 'Moralbruch (EK)', en: 'Morale Shock (EW)' },
      role: { hr: 'Ometa neprijatelja: -35% štete i brzine na 15s', de: 'Stört Feind: -35% Schaden & Tempo 15s', en: 'Jams enemy: -35% dmg & speed for 15s' },
      cooldown: 105,
      duration: 15,
      effect: 'morale'
    }
  ];

  // Cijena napredovanja u sljedeću epohu unutar Brze bitke (Skirmish)
  const SKIRMISH_EPOCH_COSTS = {
    2: 1800,
    3: 2800,
    4: 3800,
    5: 5000,
    6: 6500
  };

  function getUnlockedDoctrines(st = load()) {
    return ACTIVE_DOCTRINES.filter(d => !d.reqNode || st.unlocked.includes(d.reqNode));
  }

  function getNextSkirmishEpochCost(curEpoch) {
    const next = (Number(curEpoch) || 1) + 1;
    if (next > 6) return null;
    return { nextEpoch: next, cost: SKIRMISH_EPOCH_COSTS[next] || 4000 };
  }

  // Faza 4: Registracija Epoha VI (NATO) jedinica u window.RTS.DATA.UNITS
  function registerEpoch6Units() {
    if (!window.RTS || !window.RTS.DATA || !window.RTS.DATA.UNITS) return;
    const U = window.RTS.DATA.UNITS;
    const natoUnits = {
      patria: {
        id: 'patria', cat: 'vehicle', icon: '🚐', cost: 1150, hp: 480, speed: 12.5, sight: 28,
        req: ['warfactory', 'tech'],
        name: { hr: 'Patria AMV (VHS-2)', de: 'Patria AMV', en: 'Patria AMV IFV' },
        weapon: { dmg: 38, range: 24, rof: 0.55, proj: 'autocannon', target: 'both', antiInf: 1.5, antiArmor: 1.1, antiAir: 0.9 }
      },
      pzh2000: {
        id: 'pzh2000', cat: 'vehicle', icon: '🎯', cost: 1600, hp: 420, speed: 8.5, sight: 30,
        req: ['warfactory', 'tech'],
        name: { hr: 'PzH 2000 (155mm)', de: 'PzH 2000', en: 'PzH 2000 SPG' },
        weapon: { dmg: 145, range: 52, rof: 2.6, proj: 'arty', splash: 8.5, target: 'ground', antiBuild: 1.5, antiArmor: 1.25 }
      },
      kiowa: {
        id: 'kiowa', cat: 'air', isAir: true, airType: 'heli', icon: '🚁', cost: 1150, hp: 310, speed: 17, sight: 40,
        req: ['airfield', 'tech'],
        name: { hr: 'OH-58D Kiowa Warrior', de: 'OH-58D Kiowa', en: 'OH-58D Kiowa Warrior' },
        weapon: { dmg: 52, range: 28, rof: 0.85, proj: 'missile', target: 'ground', antiArmor: 1.45, antiBuild: 1.1 }
      },
      blackhawk: {
        id: 'blackhawk', cat: 'air', isAir: true, airType: 'heli', icon: '🦅', cost: 1750, hp: 520, speed: 15.5, sight: 34,
        req: ['airfield', 'tech'],
        name: { hr: 'UH-60M Black Hawk', de: 'UH-60M Black Hawk', en: 'UH-60M Black Hawk' },
        weapon: { dmg: 42, range: 25, rof: 0.45, burst: 2, proj: 'autocannon', target: 'both', antiInf: 1.5, antiArmor: 1.1 }
      },
      rafale: {
        id: 'rafale', cat: 'air', isAir: true, airType: 'jet', maxAmmo: 6, icon: '✈️', cost: 2400, hp: 460, speed: 30, sight: 42,
        req: ['airfield', 'tech'],
        name: { hr: 'Dassault Rafale', de: 'Dassault Rafale', en: 'Dassault Rafale' },
        weapon: { dmg: 155, range: 36, rof: 0.55, proj: 'missile', splash: 6.5, target: 'both', antiAir: 1.6, antiArmor: 1.4, antiBuild: 1.45 }
      },
      uav_drone: {
        id: 'uav_drone', cat: 'air', isAir: true, airType: 'heli', icon: '🛸', cost: 450, hp: 140, speed: 19, sight: 50,
        req: ['airfield', 'radar'],
        name: { hr: 'Taktički dron (UAV)', de: 'Taktische Drohne (UAV)', en: 'Tactical UAV Drone' },
        weapon: { dmg: 24, range: 26, rof: 1.1, proj: 'missile', target: 'ground', antiArmor: 1.2, antiInf: 1.2 }
      }
    };
    Object.keys(natoUnits).forEach(k => {
      if (!U[k]) U[k] = natoUnits[k];
    });
  }


  const EPOCH_NAMES_I18N = {
    1: { hr: 'Epoha I — Improvizacija (1991.)', de: 'Epoche I — Improvisation (1991)', en: 'Epoch I — Improvisation (1991)' },
    2: { hr: 'Epoha II — Otpor i zapljena (1991.)', de: 'Epoche II — Widerstand & Beute (1991)', en: 'Epoch II — Resistance & Seizure (1991)' },
    3: { hr: 'Epoha III — Profesionalizacija (92.–93.)', de: 'Epoche III — Professionalisierung (92–93)', en: 'Epoch III — Professionalization (92–93)' },
    4: { hr: 'Epoha IV — Specijalizacija (1994.)', de: 'Epoche IV — Spezialisierung (1994)', en: 'Epoch IV — Specialization (1994)' },
    5: { hr: 'Epoha V — Manevarska vojska (1995.)', de: 'Epoche V — Manöverarmee (1995)', en: 'Epoch V — Maneuver Force (1995)' },
    6: { hr: 'Epoha VI — NATO standard (Bonus)', de: 'Epoche VI — NATO-Standard (Bonus)', en: 'Epoch VI — NATO Standard (Bonus)' }
  };

  const BRANCH_I18N = {
    'Jedinice': { hr: 'Jedinice', de: 'Einheiten', en: 'Units' },
    'Oružje i tehnika': { hr: 'Oružje i tehnika', de: 'Waffen & Technik', en: 'Weapons & Tech' },
    'Nadogradnje': { hr: 'Nadogradnje', de: 'Upgrades', en: 'Upgrades' },
    'Doktrine': { hr: 'Doktrine', de: 'Doktrinen', en: 'Doctrines' }
  };

  function getEpochName(epochId, lang = 'hr') {
    const e = EPOCH_NAMES_I18N[epochId];
    return e ? (e[lang] || e.hr) : `E${epochId}`;
  }

  function getBranchName(branch, lang = 'hr') {
    const b = BRANCH_I18N[branch];
    return b ? (b[lang] || b.hr) : branch;
  }


  // v43: Automatsko otključavanje tehnologije kroz epohe i tijek kampanje (bez CP kupnje)
  function syncAutoProgress(targetEpoch = 1, subIndex = 1) {
    const st = load();
    const ep = Math.max(1, Math.min(6, Number(targetEpoch) || 1));
    const sub = Math.max(1, Number(subIndex) || 1);
    const unlockedSet = new Set(st.unlocked || []);

    // Sve prethodne epohe su potpuno otključane, a unutar trenutne epohe čvorovi se otvaraju postupno
    const epNodes = NODES.filter(n => n.epoch === ep);
    NODES.forEach(n => {
      if (n.epoch < ep) unlockedSet.add(n.id);
    });
    const allowCount = Math.min(epNodes.length, Math.max(1, Math.ceil((sub / 5) * epNodes.length)));
    epNodes.slice(0, allowCount).forEach(n => unlockedSet.add(n.id));

    st.unlocked = Array.from(unlockedSet);
    save(st);
    return st;
  }

  function isCpUnlockedForType() {
    return true; // v43: Auto-progress po epohama, bez ručnog CP zida
  }

  return {
    getEpochName,
    getBranchName,
    syncAutoProgress,
    isCpUnlockedForType,
    ACTIVE_DOCTRINES,
    SKIRMISH_EPOCH_COSTS,
    getUnlockedDoctrines,
    getNextSkirmishEpochCost,
    registerEpoch6Units,
    TECH_KEY,
    EPOCHS,
    NODES,
    UNIT_EVOLUTION,
    getEpochForOp,
    getUnitEvolution,
    getEpochGate,
    load,
    save,
    isUnlocked,
    canUnlock,
    unlock,
    resetAll,
    awardMissionCP,
    awardSkirmishCP,
    getCurrentEpoch,
    getBonuses,
    getStarterCP
  };
})();
