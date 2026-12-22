// Domovinski rat — 3D RTS. © 2026 Dalibor Grakalic. Sva prava pridržana. Vidi LICENSE.
window.RTS = window.RTS || {};

window.RTS.DATA = {
  DIFFICULTY: {
    easy:   { aiDmg: 0.55, aiBuildMult: 1.6, aiGraceSec: 110, playerHpMult: 1.30, oreMult: 1.35, bonusCr: 2500 },
    medium: { aiDmg: 0.90, aiBuildMult: 1.0, aiGraceSec: 55,  playerHpMult: 1.00, oreMult: 1.00, bonusCr: 0 },
    hard:   { aiDmg: 1.25, aiBuildMult: 0.72, aiGraceSec: 25, playerHpMult: 0.95, oreMult: 0.95, bonusCr: -500 }
  },

  BUILDINGS: {
    hq: {
      id: 'hq', cat: 'none', tier: 1, icon: '🏛️', cost: 2500, hp: 2200, size: 5.5,
      power: 30, req: [],
      name: { hr: 'Zapovjedništvo', de: 'Bauhof', en: 'Construction Yard' },
      role: 'Glavna baza — omogućuje gradnju'
    },
    power: {
      id: 'power', cat: 'building', tier: 1, icon: '⚡', cost: 400, hp: 700, size: 3.6,
      power: 120, req: ['hq'],
      name: { hr: 'Elektrana', de: 'Kraftwerk', en: 'Power Plant' },
      role: '+120 struje za bazu i obranu'
    },
    refinery: {
      id: 'refinery', cat: 'building', tier: 1, icon: '🏭', cost: 1200, hp: 1100, size: 5.0,
      power: -35, req: ['power'], spawnsHarvester: true,
      name: { hr: 'Rafinerija', de: 'Raffinerie', en: 'Ore Refinery' },
      role: 'Besplatni kamion + obrada rude'
    },
    barracks: {
      id: 'barracks', cat: 'building', tier: 1, icon: '🪖', cost: 550, hp: 900, size: 4.0,
      power: -20, req: ['power'],
      name: { hr: 'Vojarna', de: 'Kaserne', en: 'Barracks' },
      role: 'Obuka pješadije i specijalaca'
    },
    warfactory: {
      id: 'warfactory', cat: 'building', tier: 2, icon: '🚜', cost: 1600, hp: 1500, size: 5.6,
      power: -45, req: ['refinery', 'barracks'],
      name: { hr: 'Tvornica oklopa', de: 'Waffenfabrik', en: 'War Factory' },
      role: 'Proizvodnja oklopnjaka, tenkova i VBR-a'
    },
    radar: {
      id: 'radar', cat: 'building', tier: 2, icon: '📡', cost: 1100, hp: 850, size: 3.8,
      power: -55, req: ['warfactory'], enablesMinimap: true,
      name: { hr: 'Radarski centar', de: 'Radarzentrum', en: 'Radar Dome' },
      role: 'Otključava minimapu, Aerodrom, VBR i Topništvo'
    },
    depot: {
      id: 'depot', cat: 'building', tier: 2, icon: '🔧', cost: 950, hp: 950, size: 4.5,
      power: -30, req: ['warfactory'], repairRadius: 18, repairRate: 18,
      name: { hr: 'Servisna radionica', de: 'Reparaturwerkstatt', en: 'Service Depot' },
      role: 'Auto-popravak vozila + otključava M-84A'
    },
    advpower: {
      id: 'advpower', cat: 'building', tier: 2, icon: '🔋', cost: 900, hp: 1000, size: 4.4,
      power: 300, req: ['radar'],
      name: { hr: 'Termoelektrana', de: 'Großkraftwerk', en: 'Advanced Power' },
      role: '+300 struje za tešku obranu i Aerodrom'
    },
    airfield: {
      id: 'airfield', cat: 'building', tier: 2, icon: '🛫', cost: 1900, hp: 1400, size: 7.2,
      power: -70, req: ['radar'], airPads: 4,
      name: { hr: 'Aerodrom', de: 'Flugplatz', en: 'Airfield' },
      role: '4 piste za avione (MiG-21, Orao) i helikoptere'
    },
    tech: {
      id: 'tech', cat: 'building', tier: 3, icon: '🛰️', cost: 2200, hp: 1200, size: 4.6,
      power: -85, req: ['radar', 'depot'], oreBonus: 0.20,
      name: { hr: 'Glavni stožer (Tech)', de: 'Technologiezentrum', en: 'Tech Center' },
      role: '+20% prihod rude + otključava Tier 3 elitu i bombardere'
    },
    bunker: {
      id: 'bunker', cat: 'defense', tier: 1, icon: '🧱', cost: 450, hp: 850, size: 2.6,
      power: -10, req: ['barracks'],
      weapon: { dmg: 16, range: 20, rof: 0.45, target: 'ground', antiInf: 1.5, proj: 'bullet' },
      name: { hr: 'Bunker', de: 'Bunker', en: 'Pillbox' },
      role: 'Brza paljba protiv pješadije'
    },
    aabattery: {
      id: 'aabattery', cat: 'defense', tier: 2, icon: '🎯', cost: 700, hp: 750, size: 2.8,
      power: -35, req: ['barracks'],
      weapon: { dmg: 34, range: 34, rof: 0.65, target: 'air', proj: 'flak', splash: 3 },
      name: { hr: 'PZO Bitnica (Bofors)', de: 'Flak-Stellung', en: 'AA Battery' },
      role: 'Protuavionska zaštita protiv aviona i helikoptera'
    },
    turret: {
      id: 'turret', cat: 'defense', tier: 2, icon: '💣', cost: 1050, hp: 1150, size: 3.0,
      power: -55, req: ['radar'], needsPower: true,
      weapon: { dmg: 75, range: 28, rof: 1.9, target: 'ground', antiArmor: 1.5, proj: 'shell', splash: 3.2 },
      name: { hr: 'Teška bitnica', de: 'Geschützturm', en: 'Heavy Turret' },
      role: 'Teški top protiv tenkova (traži struju)'
    }
  },

  UNITS: {
    rifle: {
      id: 'rifle', cat: 'infantry', tier: 1, icon: '🪖', cost: 100, hp: 110, speed: 6.2,
      req: ['barracks'], garrisonable: true, sight: 22,
      weapon: { dmg: 12, range: 14, rof: 0.55, target: 'ground', antiInf: 1.3, proj: 'bullet' },
      hvName: '1. GBR Tigrovi', svName: 'Pješaštvo', deName: 'Infanterie', enName: 'Rifle Squad'
    },
    at: {
      id: 'at', cat: 'infantry', tier: 1, icon: '🚀', cost: 220, hp: 105, speed: 5.5,
      req: ['barracks'], garrisonable: true, sight: 22,
      weapon: { dmg: 38, range: 17, rof: 1.7, target: 'ground', antiArmor: 1.6, proj: 'rocket' },
      hvName: '2. GBR Gromovi (PO)', svName: 'PO Tim (Maljutka)', deName: 'Panzerjäger', enName: 'Anti-Tank Team'
    },
    aa_inf: {
      id: 'aa_inf', cat: 'infantry', tier: 1, icon: '🏹', cost: 260, hp: 100, speed: 5.4,
      req: ['barracks'], garrisonable: true, sight: 26,
      weapon: { dmg: 32, range: 27, rof: 1.3, target: 'air', proj: 'sam' },
      hvName: 'PZO Tim (Strijela-2M)', svName: 'PZO Strijele', deName: 'Fliegerfaust-Team', enName: 'MANPADS AA Team'
    },
    medic: {
      id: 'medic', cat: 'infantry', tier: 1, icon: '⚕️', cost: 240, hp: 120, speed: 6.0,
      req: ['barracks'], healer: true, healRadius: 11, healRate: 14, sight: 20,
      weapon: null,
      hvName: 'Sanitet HV', svName: 'Sanitet', deName: 'Sanitäter', enName: 'Field Medic'
    },
    engineer: {
      id: 'engineer', cat: 'infantry', tier: 1, icon: '🛠️', cost: 350, hp: 95, speed: 5.6,
      req: ['barracks'], captures: true, sight: 18,
      weapon: null,
      hvName: 'Inženjerija HV', svName: 'Inženjerci', deName: 'Ingenieur', enName: 'Combat Engineer'
    },
    flamer: {
      id: 'flamer', cat: 'infantry', tier: 2, icon: '🔥', cost: 320, hp: 160, speed: 5.3,
      req: ['barracks', 'refinery'], sight: 18,
      weapon: { dmg: 26, range: 10, rof: 0.45, target: 'ground', antiInf: 2.0, antiBuild: 1.6, proj: 'flame', splash: 3 },
      hvName: 'Jurišni plamenobacač', svName: 'Bacač plamena', deName: 'Flammenwerfer', enName: 'Flamethrower'
    },
    sniper: {
      id: 'sniper', cat: 'infantry', tier: 2, icon: '🎯', cost: 380, hp: 100, speed: 6.4,
      req: ['barracks', 'radar'], garrisonable: true, sight: 34,
      weapon: { dmg: 70, range: 28, rof: 2.2, target: 'ground', antiInf: 2.2, antiArmor: 0.25, proj: 'sniper' },
      hvName: '9. GBR Vukovi (Snajper)', svName: 'Snajperist', deName: 'Scharfschütze', enName: 'Sniper'
    },
    commando: {
      id: 'commando', cat: 'infantry', tier: 3, icon: '🥷', cost: 750, hp: 230, speed: 7.4,
      req: ['barracks', 'tech'], c4: true, sight: 28,
      weapon: { dmg: 60, range: 18, rof: 0.6, target: 'ground', antiInf: 2.5, antiBuild: 3.5, proj: 'bullet' },
      hvName: 'ATJ Lučko (Specijalci)', svName: 'Specijalna postrojba', deName: 'Kommandosoldat', enName: 'Spec-Ops Commando'
    },
    harvester: {
      id: 'harvester', cat: 'vehicle', tier: 1, icon: '🚛', cost: 900, hp: 750, speed: 6.5,
      req: ['warfactory', 'refinery'], isHarvester: true, capacity: 700, sight: 20,
      weapon: null,
      hvName: 'Kamion za rudu', svName: 'Kamion za rudu', deName: 'Erzsammler', enName: 'Ore Harvester'
    },
    scout: {
      id: 'scout', cat: 'vehicle', tier: 1, icon: '🚙', cost: 350, hp: 260, speed: 12.5,
      req: ['warfactory'], sight: 38,
      weapon: { dmg: 15, range: 16, rof: 0.4, target: 'ground', antiInf: 1.5, proj: 'bullet' },
      hvName: '7. GBR Pume (LOV-1)', svName: 'BRDM-2 Izviđač', deName: 'Spähwagen', enName: 'Recon Scout'
    },
    apc: {
      id: 'apc', cat: 'vehicle', tier: 1, icon: '🚐', cost: 520, hp: 460, speed: 9.2,
      req: ['warfactory'], sight: 26,
      weapon: { dmg: 22, range: 19, rof: 0.55, target: 'ground', antiInf: 1.6, proj: 'autocannon' },
      hvName: '3. GBR Kune (BOV 20mm)', svName: 'BVP M-80', deName: 'Schützenpanzer', enName: 'IFV / APC'
    },
    aa_veh: {
      id: 'aa_veh', cat: 'vehicle', tier: 2, icon: '📡', cost: 650, hp: 420, speed: 8.8,
      req: ['warfactory', 'aabattery'], sight: 30,
      weapon: { dmg: 28, range: 30, rof: 0.55, target: 'both', antiAir: 1.8, proj: 'flak', splash: 2.5 },
      hvName: 'Mobilni PZO (BOV-3)', svName: 'Praga M53/59', deName: 'Flakpanzer', enName: 'Mobile AA'
    },
    tank_med: {
      id: 'tank_med', cat: 'vehicle', tier: 1, icon: '🛡️', cost: 720, hp: 620, speed: 7.4,
      req: ['warfactory'], sight: 25,
      weapon: { dmg: 55, range: 21, rof: 1.8, target: 'ground', antiArmor: 1.35, proj: 'shell' },
      hvName: '5. GBR Sokolovi (T-55A)', svName: 'Tenk T-55', deName: 'Mittlerer Panzer', enName: 'T-55 Tank'
    },
    tank_heavy: {
      id: 'tank_heavy', cat: 'vehicle', tier: 2, icon: '⚔️', cost: 1150, hp: 1050, speed: 7.0,
      req: ['warfactory', 'depot'], sight: 27,
      weapon: { dmg: 92, range: 24, rof: 2.0, target: 'ground', antiArmor: 1.55, proj: 'shell', splash: 2.2 },
      hvName: '4. GBR Pauci (M-84A)', svName: 'Tenk M-84', deName: 'Schwerer Panzer M-84', enName: 'M-84A Heavy Tank'
    },
    vbr: {
      id: 'vbr', cat: 'vehicle', tier: 2, icon: '🎆', cost: 1050, hp: 380, speed: 6.4,
      req: ['warfactory', 'radar'], sight: 26,
      weapon: { dmg: 38, burst: 4, range: 36, rof: 4.5, target: 'ground', antiBuild: 1.5, proj: 'rocket', splash: 4.5 },
      hvName: 'VBR Grad (122mm)', svName: 'VBR M-77 Oganj', deName: 'Raketenwerfer', enName: 'MLRS Rocket Truck'
    },
    howitzer: {
      id: 'howitzer', cat: 'vehicle', tier: 3, icon: '💥', cost: 1450, hp: 520, speed: 5.2,
      req: ['warfactory', 'tech'], sight: 28,
      weapon: { dmg: 140, range: 44, rof: 4.8, target: 'ground', antiBuild: 1.9, proj: 'arty', splash: 6.0 },
      hvName: 'Haubica 155mm', svName: '2S1 Gvozdika', deName: 'Panzerhaubitze', enName: 'Self-Propelled Artillery'
    },
    heli_scout: {
      id: 'heli_scout', cat: 'air', tier: 2, icon: '🚁', cost: 750, hp: 340, speed: 15.5,
      req: ['airfield'], isAir: true, airType: 'heli', flyAlt: 10, sight: 40,
      weapon: { dmg: 18, range: 20, rof: 0.45, target: 'ground', antiInf: 1.6, proj: 'bullet' },
      hvName: 'HRZ Bell Izviđač', svName: 'Helikopter Gazela', deName: 'Aufklärungs-Heli', enName: 'Scout Helicopter'
    },
    heli_attack: {
      id: 'heli_attack', cat: 'air', tier: 2, icon: '🚁', cost: 1300, hp: 620, speed: 13.0,
      req: ['airfield'], isAir: true, airType: 'heli', flyAlt: 12, sight: 34,
      weapon: { dmg: 48, burst: 2, range: 24, rof: 1.7, target: 'both', antiArmor: 1.4, proj: 'rocket', splash: 3.0 },
      hvName: 'HRZ Mi-24 Hind', svName: 'Borbeni Mi-24V', deName: 'Kampfhubschrauber', enName: 'Mi-24 Gunship'
    },
    jet_fighter: {
      id: 'jet_fighter', cat: 'air', tier: 2, icon: '✈️', cost: 1450, hp: 480, speed: 28.0,
      req: ['airfield'], isAir: true, airType: 'jet', flyAlt: 18, maxAmmo: 4, sight: 36,
      weapon: { dmg: 85, range: 26, rof: 0.35, target: 'both', antiAir: 2.0, proj: 'missile', splash: 2.5 },
      hvName: 'HRZ MiG-21bis (Lovac)', svName: 'MiG-21 Lovac', deName: 'Abfangjäger MiG-21', enName: 'MiG-21 Fighter'
    },
    jet_bomber: {
      id: 'jet_bomber', cat: 'air', tier: 3, icon: '🛩️', cost: 1950, hp: 680, speed: 23.0,
      req: ['airfield', 'tech'], isAir: true, airType: 'jet', flyAlt: 20, maxAmmo: 2, sight: 34,
      weapon: { dmg: 210, range: 20, rof: 0.5, target: 'ground', antiBuild: 1.8, antiArmor: 1.5, proj: 'bomb', splash: 7.5 },
      hvName: 'Jurišnik / Bombarder', svName: 'J-22 Orao', deName: 'Jagdbomber', enName: 'Strike Bomber'
    }
  },

  SUPPORTS: {
    artillery: {
      id: 'artillery', icon: '☄️', req: ['radar'], cooldown: 55,
      name: { hr: 'Topnički udar', de: 'Artillerieschlag', en: 'Artillery Barrage' }
    },
    paratroop: {
      id: 'paratroop', icon: '🪂', req: ['airfield'], cooldown: 70,
      name: { hr: 'Padobranski desant', de: 'Fallschirmjäger', en: 'Paratroop Drop' }
    },
    airstrike: {
      id: 'airstrike', icon: '✈️', req: ['airfield', 'tech'], cooldown: 85,
      name: { hr: 'Masovni zračni udar', de: 'Luftangriff', en: 'Heavy Airstrike' }
    }
  },

  getUnitName(unitDef, faction, lang) {
    if (lang === 'de') return unitDef.deName;
    if (lang === 'en') return unitDef.enName;
    return faction === 'sv' ? unitDef.svName : unitDef.hvName;
  }
};
