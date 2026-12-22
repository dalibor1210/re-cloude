// Domovinski rat — 3D RTS. © 2026 Dalibor Grakalic. Sva prava pridržana. Vidi LICENSE.
window.RTS = window.RTS || {};

window.RTS.MISSIONS = (() => {
  const MAIN_MISSIONS = [
  {
    "year": 1991,
    "code": 1,
    "style": "RA1",
    "map": "plitvice",
    "archetype": "stealth_raid",
    "baseCredits": 0,
    "aiAggro": 0.35,
    "supportPower": "Recon Scan",
    "title": {
      "hr": "Krvavi Uskrs na Plitvicama",
      "de": "Blutige Ostern an den Plitvicer Seen",
      "en": "Plitvice Lakes Clash"
    },
    "type": {
      "hr": "Infiltracija, niska vidljivost, bez baze",
      "de": "Infiltration, geringe Sicht, ohne Basis",
      "en": "Infiltration, low visibility, no base"
    },
    "secondaryObj": {
      "hr": "Očisti sporedne kolibe bez alarma",
      "de": "Hütten ohne Alarm räumen",
      "en": "Clear side cabins without alarm"
    },
    "subs": [
      {
        "sub": "1.1",
        "map": "plitvice",
        "mode": "scripted_op1_1",
        "name": {
          "hr": "Bijeli koridor",
          "de": "Weißer Korridor",
          "en": "White Corridor"
        },
        "objText": {
          "hr": "Probij se kroz snijeg i maglu do ulaza u park bez otkrivanja",
          "de": "Durch Schnee & Nebel unentdeckt zum Parkeingang",
          "en": "Reach park entrance through snow & fog undetected"
        },
        "pBuilds": [],
        "pUnits": [
          "scout",
          "commando",
          "sniper",
          "medic"
        ],
        "eBuilds": [],
        "eUnits": [
          "rifle",
          "scout"
        ],
        "scriptId": "op1_1",
        "noBase": true,
        "limitedAmmo": true
      },
      {
        "sub": "1.2",
        "map": "lika",
        "mode": "scripted_op1_2",
        "name": {
          "hr": "Konvoj iz Rakitja",
          "de": "Konvoi aus Rakitje",
          "en": "Rakitje Convoy"
        },
        "objText": {
          "hr": "Prati policijski konvoj i ATJ Lučko do ulaza; očisti mine",
          "de": "Polizeikonvoi & Kommando eskortieren; Minen räumen",
          "en": "Escort police convoy & commandos to gate; clear mines"
        },
        "pBuilds": [],
        "pUnits": [
          "apc",
          "scout",
          "commando",
          "commando",
          "sniper",
          "medic"
        ],
        "eBuilds": [],
        "eUnits": [
          "rifle",
          "at"
        ],
        "scriptId": "op1_2",
        "noBase": true,
        "limitedAmmo": true
      },
      {
        "sub": "1.3",
        "map": "bosnia",
        "mode": "scripted_op1_3",
        "name": {
          "hr": "Šumska zasjeda",
          "de": "Waldhinterhalt",
          "en": "Forest Ambush"
        },
        "objText": {
          "hr": "Odbij 3 vala napada iz borove šume koristeći zaklone i bacače",
          "de": "3 Angriffswellen aus dem Kiefernwald abwehren",
          "en": "Repel 3 ambush waves from pine woods using cover & AT"
        },
        "pBuilds": [
          "bunker",
          "bunker"
        ],
        "pUnits": [
          "at",
          "at",
          "rifle",
          "rifle",
          "sniper",
          "medic"
        ],
        "eBuilds": [],
        "eUnits": [
          "rifle",
          "at",
          "apc"
        ],
        "scriptId": "op1_3",
        "noBase": true,
        "limitedAmmo": true
      },
      {
        "sub": "1.4",
        "map": "night",
        "mode": "scripted_op1_4",
        "name": {
          "hr": "Uprava parka",
          "de": "Parkverwaltung",
          "en": "Park Headquarters"
        },
        "objText": {
          "hr": "Očisti zgrade uprave i preuzmi radijski relej (otključava izviđanje)",
          "de": "Verwaltungsgebäude räumen & Funkrelais sichern",
          "en": "Clear Park HQ & capture radio relay (unlocks Recon Scan)"
        },
        "pBuilds": [],
        "pUnits": [
          "commando",
          "commando",
          "rifle",
          "rifle",
          "sniper",
          "medic"
        ],
        "eBuilds": [
          "hq",
          "bunker",
          "bunker"
        ],
        "eUnits": [
          "rifle",
          "scout",
          "apc"
        ],
        "scriptId": "op1_4",
        "noBase": true,
        "limitedAmmo": true
      },
      {
        "sub": "1.5",
        "map": "plitvice",
        "mode": "scripted_op1_5",
        "name": {
          "hr": "Tampon-linija",
          "de": "Pufferlinie",
          "en": "Buffer Line"
        },
        "objText": {
          "hr": "Zadrži kompleks do dolaska tampon-snaga (100s)",
          "de": "Komplex bis zum Eintreffen der Pufferkräfte halten (100s)",
          "en": "Hold complex until buffer forces arrive (100s)"
        },
        "pBuilds": [
          "bunker",
          "bunker"
        ],
        "pUnits": [
          "commando",
          "rifle",
          "rifle",
          "at",
          "at",
          "sniper",
          "medic"
        ],
        "eBuilds": [],
        "eUnits": [
          "rifle",
          "at",
          "apc"
        ],
        "scriptId": "op1_5",
        "noBase": true,
        "limitedAmmo": true,
        "surviveSec": 100
      }
    ]
  },
  {
    "year": 1991,
    "code": 2,
    "style": "RA1",
    "map": "urban",
    "archetype": "rescue_extract",
    "baseCredits": 0,
    "aiAggro": 0.55,
    "supportPower": "Smoke Screen / Medevac",
    "title": {
      "hr": "Masakr u Borovu Selu",
      "de": "Borovo Selo Evakuierung",
      "en": "Borovo Selo Extraction"
    },
    "type": {
      "hr": "Spašavanje i brza evakuacija pod vatrom",
      "de": "Rettung & schnelle Evakuierung unter Feuer",
      "en": "Rescue & rapid extraction under fire"
    },
    "secondaryObj": {
      "hr": "Izvuci oba zarobljena policajca bez gubitka vozila",
      "de": "Beide Polizisten ohne Fahrzeugverlust retten",
      "en": "Extract both officers without losing vehicles"
    },
    "subs": [
      {
        "sub": "2.1",
        "map": "night",
        "mode": "infiltration_rescue",
        "name": {
          "hr": "Trag u noći",
          "de": "Spur in der Nacht",
          "en": "Night Trail"
        },
        "objText": {
          "hr": "Lociraj dva zarobljena policajca i dovedi ih u zonu izvlačenja",
          "de": "Beide Polizisten lokalisieren & evakuieren",
          "en": "Locate both captured officers & reach EVAC zone"
        },
        "pBuilds": [],
        "pUnits": [
          "commando",
          "scout",
          "sniper",
          "medic"
        ],
        "eBuilds": [
          "bunker"
        ],
        "eUnits": [
          "rifle",
          "scout",
          "rifle"
        ],
        "noBase": true,
        "limitedAmmo": true
      },
      {
        "sub": "2.2",
        "map": "vukovar",
        "mode": "convoy_escort",
        "name": {
          "hr": "Ulazak iz Vinkovaca i Osijeka",
          "de": "Anmarsch & Linkup",
          "en": "Twin Linkup"
        },
        "objText": {
          "hr": "Provedi kolonu kroz barikade do glavnog raskrižja",
          "de": "Kolonne durch Barrikaden zur Kreuzung führen",
          "en": "Escort column through barricades to main junction"
        },
        "pBuilds": [],
        "pUnits": [
          "apc",
          "scout",
          "rifle",
          "rifle",
          "at",
          "medic"
        ],
        "eBuilds": [
          "bunker",
          "bunker"
        ],
        "eUnits": [
          "rifle",
          "at",
          "scout"
        ],
        "noBase": true
      },
      {
        "sub": "2.3",
        "map": "urban",
        "mode": "hero_defense",
        "name": {
          "hr": "Kućni pakao",
          "de": "Häuserkampf",
          "en": "House Gauntlet"
        },
        "objText": {
          "hr": "Preživi valove unakrsne vatre koristeći vozila kao štit",
          "de": "Wellen von Kreuzfeuer überleben",
          "en": "Survive crossfire waves using vehicles as shields"
        },
        "pBuilds": [
          "bunker",
          "bunker"
        ],
        "pUnits": [
          "apc",
          "apc",
          "rifle",
          "rifle",
          "at",
          "medic"
        ],
        "eBuilds": [],
        "eUnits": [
          "rifle",
          "at",
          "apc"
        ],
        "noBase": true,
        "surviveSec": 95,
        "waves": 3
      },
      {
        "sub": "2.4",
        "map": "vukovar",
        "mode": "infiltration_rescue",
        "name": {
          "hr": "Sanitetski krug",
          "de": "Medevac-Zone",
          "en": "Medevac Ring"
        },
        "objText": {
          "hr": "Osiguraj zonu ukrcaja, pokupi ranjene i izvuci snage",
          "de": "Landezone sichern, Verwundete aufnehmen & evakuieren",
          "en": "Secure pickup zone, load wounded & extract"
        },
        "pBuilds": [],
        "pUnits": [
          "apc",
          "medic",
          "medic",
          "commando",
          "rifle",
          "at"
        ],
        "eBuilds": [
          "bunker",
          "bunker"
        ],
        "eUnits": [
          "rifle",
          "scout",
          "apc"
        ],
        "noBase": true
      },
      {
        "sub": "2.5",
        "map": "slavonia",
        "mode": "convoy_escort",
        "name": {
          "hr": "Oklopni sat",
          "de": "Panzer-Countdown",
          "en": "Armor Clock"
        },
        "objText": {
          "hr": "Izvuci preživjele u vozilima izvan crvene zone prije tenkova",
          "de": "Überlebende vor Eintreffen der Panzer evakuieren",
          "en": "Extract survivors in vehicles before JNA tanks arrive"
        },
        "pBuilds": [],
        "pUnits": [
          "apc",
          "scout",
          "at",
          "at",
          "commando",
          "medic"
        ],
        "eBuilds": [
          "bunker",
          "turret"
        ],
        "eUnits": [
          "tank_med",
          "apc",
          "rifle"
        ],
        "noBase": true
      }
    ]
  },
  {
    "year": 1991,
    "code": 3,
    "style": "RA1-2",
    "map": "adriatic",
    "archetype": "base_capture",
    "baseCredits": 4500,
    "aiAggro": 0.72,
    "supportPower": "Coastal Battery Volley",
    "title": {
      "hr": "Bitka za vojarne i Rujanski rat",
      "de": "Kasernenschlacht & Septemberkrieg",
      "en": "Barracks Capture & Sept War"
    },
    "type": {
      "hr": "Osvajanje garnizona, zapljena arsenala i obala",
      "de": "Garnisonen erobern, Arsenale & Küste",
      "en": "Capture garrisons, seize arsenals & coast"
    },
    "secondaryObj": {
      "hr": "Sačuvaj skladišta streljiva netaknutima",
      "de": "Munitionsdepots unversehrt halten",
      "en": "Keep ammo depots intact during capture"
    },
    "subs": [
      {
        "sub": "3.1",
        "map": "slavonia",
        "mode": "capture_zones",
        "name": {
          "hr": "Opskrbni čvor",
          "de": "Versorgungsknoten",
          "en": "Supply Hub"
        },
        "objText": {
          "hr": "Presijeci i drži 3 opskrbne točke oko garnizona",
          "de": "3 Versorgungspunkte rund um die Garnison halten",
          "en": "Cut & hold 3 supply junctions around the garrison"
        },
        "pBuilds": [
          "hq",
          "power",
          "refinery",
          "barracks"
        ],
        "pUnits": [
          "engineer",
          "rifle",
          "rifle",
          "scout",
          "apc"
        ],
        "eBuilds": [
          "hq",
          "power",
          "refinery",
          "bunker"
        ],
        "eUnits": [
          "rifle",
          "apc"
        ]
      },
      {
        "sub": "3.2",
        "map": "urban",
        "mode": "siege_capture",
        "name": {
          "hr": "Osvajanje arsenala",
          "de": "Arsenal-Raub",
          "en": "Arsenal Seizure"
        },
        "objText": {
          "hr": "Opkoli i zauzmi vojarnu (otključava teški oklop)",
          "de": "Kaserne belagern & einnehmen (schaltet Panzer frei)",
          "en": "Siege & capture barracks (unlocks armor tier)"
        },
        "pBuilds": [
          "hq",
          "power",
          "refinery",
          "barracks"
        ],
        "pUnits": [
          "engineer",
          "engineer",
          "apc",
          "at",
          "rifle"
        ],
        "eBuilds": [
          "hq",
          "power",
          "barracks",
          "warfactory",
          "bunker"
        ],
        "eUnits": [
          "tank_med",
          "apc"
        ]
      },
      {
        "sub": "3.3",
        "map": "maslenica",
        "mode": "bridgehead_assault",
        "name": {
          "hr": "Most i obala",
          "de": "Brücke & Küste",
          "en": "Bridge & Coast"
        },
        "objText": {
          "hr": "Obrani Šibenski most i zauzmi obalne baterije",
          "de": "Brücke verteidigen & Küstenbatterien sichern",
          "en": "Defend Šibenik bridge & seize coastal batteries"
        },
        "pBuilds": [
          "hq",
          "power",
          "refinery",
          "barracks",
          "bunker"
        ],
        "pUnits": [
          "engineer",
          "at",
          "aa_inf",
          "apc",
          "rifle"
        ],
        "eBuilds": [
          "hq",
          "power",
          "warfactory",
          "turret"
        ],
        "eUnits": [
          "tank_med",
          "apc"
        ]
      },
      {
        "sub": "3.4",
        "map": "adriatic",
        "mode": "capture_zones",
        "name": {
          "hr": "Koridor Dalmacije",
          "de": "Dalmatien-Korridor",
          "en": "Dalmatia Corridor"
        },
        "objText": {
          "hr": "Zadrži ključne kote kod Zadra da mapa ne pukne napola",
          "de": "Schlüsselpunkte bei Zadar halten",
          "en": "Hold key sectors near Zadar to keep corridor open"
        },
        "pBuilds": [
          "hq",
          "power",
          "refinery",
          "barracks",
          "warfactory"
        ],
        "pUnits": [
          "tank_med",
          "apc",
          "at",
          "engineer"
        ],
        "eBuilds": [
          "hq",
          "power",
          "warfactory",
          "radar"
        ],
        "eUnits": [
          "tank_med",
          "vbr"
        ]
      },
      {
        "sub": "3.5",
        "map": "lika",
        "mode": "hero_defense",
        "name": {
          "hr": "Utvrđeni pojas",
          "de": "Befestigter Gürtel",
          "en": "Fortified Belt"
        },
        "objText": {
          "hr": "Utvrdi položaje i odbij završne oklopne valove",
          "de": "Stellungen befestigen & Wellen abwehren",
          "en": "Fortify belt & repel the final armored waves"
        },
        "pBuilds": [
          "hq",
          "power",
          "refinery",
          "barracks",
          "bunker",
          "turret"
        ],
        "pUnits": [
          "at",
          "rifle",
          "aa_inf",
          "tank_med",
          "medic"
        ],
        "eBuilds": [
          "hq",
          "power",
          "warfactory"
        ],
        "eUnits": [
          "tank_heavy",
          "apc"
        ],
        "surviveSec": 135,
        "waves": 4
      }
    ]
  },
  {
    "year": 1991,
    "code": 4,
    "style": "RA1",
    "map": "vukovar",
    "archetype": "last_stand",
    "baseCredits": 2800,
    "aiAggro": 1.0,
    "supportPower": "Night Supply Drop / AT Mines",
    "title": {
      "hr": "Bitka za Vukovar",
      "de": "Schlacht um Vukovar",
      "en": "Battle of Vukovar"
    },
    "type": {
      "hr": "Last Stand obrana uz manjak resursa",
      "de": "Last-Stand-Verteidigung bei Knappheit",
      "en": "Last-stand sector defense under scarcity"
    },
    "secondaryObj": {
      "hr": "Spasi konvoj ranjenika prije pada prstena",
      "de": "Verwundetenkonvoi retten",
      "en": "Save wounded convoy before outer ring falls"
    },
    "subs": [
      {
        "sub": "4.1",
        "map": "vukovar",
        "mode": "hero_defense",
        "name": {
          "hr": "Prvi val",
          "de": "Erste Welle",
          "en": "First Wave"
        },
        "objText": {
          "hr": "Postavi protutenkovsku obranu i odbij oklopne valove",
          "de": "Panzerabwehr aufbauen & Wellen stoppen",
          "en": "Set AT defense & stop armored waves"
        },
        "pBuilds": [
          "hq",
          "power",
          "barracks",
          "bunker",
          "bunker"
        ],
        "pUnits": [
          "at",
          "at",
          "rifle",
          "rifle",
          "medic"
        ],
        "eBuilds": [
          "hq",
          "power",
          "warfactory"
        ],
        "eUnits": [
          "tank_med",
          "apc"
        ],
        "surviveSec": 120,
        "waves": 3
      },
      {
        "sub": "4.2",
        "map": "vukovar",
        "mode": "capture_zones",
        "name": {
          "hr": "Četiri džepa",
          "de": "Vier Taschen",
          "en": "Four Pockets"
        },
        "objText": {
          "hr": "Brani i drži 3 gradska sektora istovremeno",
          "de": "3 Stadtsektoren gleichzeitig halten",
          "en": "Hold 3 urban pockets simultaneously"
        },
        "pBuilds": [
          "hq",
          "power",
          "barracks",
          "bunker",
          "turret"
        ],
        "pUnits": [
          "at",
          "flamer",
          "sniper",
          "medic",
          "rifle"
        ],
        "eBuilds": [
          "hq",
          "power",
          "refinery",
          "warfactory"
        ],
        "eUnits": [
          "tank_med",
          "apc",
          "vbr"
        ]
      },
      {
        "sub": "4.3",
        "map": "night",
        "mode": "hero_defense",
        "name": {
          "hr": "Suha rafinerija",
          "de": "Trockene Raffinerie",
          "en": "Dry Refinery"
        },
        "objText": {
          "hr": "Izdrži noćne napade bez rafinerije uz sanduke potpore",
          "de": "Nachtangriffe ohne Raffinerie durchstehen",
          "en": "Survive night assaults without refinery using drops"
        },
        "pBuilds": [
          "hq",
          "barracks",
          "bunker",
          "aabattery"
        ],
        "pUnits": [
          "rifle",
          "at",
          "aa_inf",
          "medic",
          "sniper"
        ],
        "eBuilds": [
          "hq",
          "power",
          "warfactory",
          "radar"
        ],
        "eUnits": [
          "tank_heavy",
          "vbr"
        ],
        "surviveSec": 130,
        "waves": 4
      },
      {
        "sub": "4.4",
        "map": "slavonia",
        "mode": "convoy_escort",
        "name": {
          "hr": "Proboj izvana",
          "de": "Entsatz von außen",
          "en": "Outside Relief"
        },
        "objText": {
          "hr": "Otvori uski koridor i provedi konvoj pomoći do grada",
          "de": "Korridor öffnen & Hilfskonvoi durchbringen",
          "en": "Open narrow corridor & escort relief convoy"
        },
        "pBuilds": [],
        "pUnits": [
          "tank_med",
          "apc",
          "at",
          "at",
          "commando",
          "medic"
        ],
        "eBuilds": [
          "bunker",
          "turret"
        ],
        "eUnits": [
          "tank_med",
          "apc",
          "rifle"
        ],
        "noBase": true
      },
      {
        "sub": "4.5",
        "map": "vukovar",
        "mode": "hero_defense",
        "name": {
          "hr": "Posljednji signal",
          "de": "Letztes Signal",
          "en": "Final Signal"
        },
        "objText": {
          "hr": "Drži posljednje uporište do isteka odbrojavanja",
          "de": "Letzten Stützpunkt bis Ablauf halten",
          "en": "Hold final strongpoint until timer expires"
        },
        "pBuilds": [
          "hq",
          "power",
          "bunker",
          "bunker",
          "turret"
        ],
        "pUnits": [
          "rifle",
          "at",
          "sniper",
          "medic",
          "flamer"
        ],
        "eBuilds": [
          "hq",
          "power",
          "refinery",
          "warfactory",
          "radar"
        ],
        "eUnits": [
          "tank_heavy",
          "howitzer"
        ],
        "surviveSec": 140,
        "waves": 4
      }
    ]
  },
  {
    "year": 1991,
    "code": 5,
    "style": "RA1",
    "map": "dubrovnik",
    "archetype": "siege_hero",
    "baseCredits": 3600,
    "aiAggro": 0.95,
    "supportPower": "Counter-Battery Flare",
    "title": {
      "hr": "Opsada Dubrovnika",
      "de": "Belagerung von Dubrovnik",
      "en": "Siege of Dubrovnik"
    },
    "type": {
      "hr": "Pomorsko-topnička opsada i obrana Srđa",
      "de": "Belagerung & Verteidigung des Srđ",
      "en": "Coastal siege & Imperial fortress defense"
    },
    "secondaryObj": {
      "hr": "Sačuvaj crpne i komunikacijske čvorove",
      "de": "Pump- & Funkknoten schützen",
      "en": "Protect water & comms relays"
    },
    "subs": [
      {
        "sub": "5.1",
        "map": "adriatic",
        "mode": "hero_defense",
        "name": {
          "hr": "Trostruki udar",
          "de": "Dreifachangriff",
          "en": "Three-Prong Siege"
        },
        "objText": {
          "hr": "Odbij kombinirane napade s kopna i zraka",
          "de": "Kombinierte Land- & Luftangriffe abwehren",
          "en": "Repel combined land & air assaults"
        },
        "pBuilds": [
          "hq",
          "power",
          "barracks",
          "bunker",
          "aabattery"
        ],
        "pUnits": [
          "rifle",
          "at",
          "aa_inf",
          "medic"
        ],
        "eBuilds": [
          "hq",
          "power",
          "warfactory",
          "radar"
        ],
        "eUnits": [
          "tank_med",
          "apc"
        ],
        "surviveSec": 125,
        "waves": 3
      },
      {
        "sub": "5.2",
        "map": "dubrovnik",
        "mode": "convoy_escort",
        "name": {
          "hr": "Jadranska magistrala",
          "de": "Küstenstraße",
          "en": "Coastal Highway"
        },
        "objText": {
          "hr": "Provedi evakuacijsku kolonu magistralom kroz zasjede",
          "de": "Evakuierungskonvoi über die Küstenstraße führen",
          "en": "Escort evacuation column through coastal ambushes"
        },
        "pBuilds": [
          "hq",
          "power",
          "refinery",
          "barracks"
        ],
        "pUnits": [
          "apc",
          "at",
          "engineer",
          "medic"
        ],
        "eBuilds": [
          "hq",
          "power",
          "bunker",
          "turret"
        ],
        "eUnits": [
          "tank_med",
          "apc"
        ]
      },
      {
        "sub": "5.3",
        "map": "night",
        "mode": "counter_battery",
        "name": {
          "hr": "Utišaj Žarkovicu",
          "de": "Rationierung",
          "en": "Rationing"
        },
        "objText": {
          "hr": "Ušutkaj 3 neprijateljske baterije na Žarkovici",
          "de": "3 feindliche Batterien ausschalten",
          "en": "Silence 3 enemy artillery batteries shelling the city"
        },
        "pBuilds": [
          "hq",
          "power",
          "barracks",
          "bunker"
        ],
        "pUnits": [
          "commando",
          "at",
          "aa_inf",
          "sniper",
          "medic"
        ],
        "eBuilds": [
          "hq",
          "power",
          "radar"
        ],
        "eUnits": [
          "vbr",
          "howitzer"
        ]
      },
      {
        "sub": "5.4",
        "map": "dubrovnik",
        "mode": "hero_defense",
        "name": {
          "hr": "Srđ ne pada",
          "de": "Srđ fällt nicht",
          "en": "Imperial Hold"
        },
        "objText": {
          "hr": "Obrani tvrđavu Imperial na Srđu od uzastopnih valova",
          "de": "Festung Imperial gegen Wellen halten",
          "en": "Defend Fort Imperial against assault waves"
        },
        "pBuilds": [
          "hq",
          "power",
          "bunker",
          "turret",
          "aabattery"
        ],
        "pUnits": [
          "at",
          "flamer",
          "sniper",
          "medic",
          "rifle"
        ],
        "eBuilds": [
          "hq",
          "power",
          "warfactory",
          "radar"
        ],
        "eUnits": [
          "tank_heavy",
          "tank_med"
        ],
        "surviveSec": 145,
        "waves": 4
      },
      {
        "sub": "5.5",
        "map": "adriatic",
        "mode": "hero_defense",
        "name": {
          "hr": "Čelični živci",
          "de": "Stählerne Nerven",
          "en": "Iron Nerve"
        },
        "objText": {
          "hr": "Izdrži završni baraž do prekida ofenzive",
          "de": "Abschlussfeuer bis Waffenstillstand durchstehen",
          "en": "Endure final barrage until offensive halts"
        },
        "pBuilds": [
          "hq",
          "power",
          "refinery",
          "barracks",
          "turret"
        ],
        "pUnits": [
          "tank_med",
          "aa_veh",
          "at",
          "medic"
        ],
        "eBuilds": [
          "hq",
          "power",
          "warfactory",
          "radar",
          "tech"
        ],
        "eUnits": [
          "tank_heavy",
          "howitzer"
        ],
        "surviveSec": 140,
        "waves": 4
      }
    ]
  },
  {
    "year": 1991,
    "code": 6,
    "style": "RA1-2",
    "map": "bosnia",
    "archetype": "forest_push",
    "baseCredits": 6200,
    "aiAggro": 0.92,
    "supportPower": "Forest Barrage / Repair Team",
    "title": {
      "hr": "Operacije Otkos 10 i Orkan 91",
      "de": "Operationen Otkos 10 & Orkan 91",
      "en": "Operations Otkos 10 & Orkan 91"
    },
    "type": {
      "hr": "Veliki prodor po šumama i brdima",
      "de": "Großvorstoß durch Wälder & Hügel",
      "en": "Major push through forests & hills"
    },
    "secondaryObj": {
      "hr": "Uništi sva skrivena topnička gnijezda",
      "de": "Versteckte Artillerienester zerstören",
      "en": "Destroy all hidden artillery nests"
    },
    "subs": [
      {
        "sub": "6.1",
        "map": "papuk",
        "mode": "bridgehead_assault",
        "name": {
          "hr": "Bilogorski klin",
          "de": "Bilogora-Keil",
          "en": "Bilogora Wedge"
        },
        "objText": {
          "hr": "Očisti šumske položaje i osiguraj mostobran",
          "de": "Waldstellungen räumen & Brückenkopf sichern",
          "en": "Clear forest positions & secure bridgehead"
        },
        "pBuilds": [
          "hq",
          "power",
          "refinery",
          "barracks",
          "warfactory"
        ],
        "pUnits": [
          "tank_med",
          "apc",
          "rifle",
          "engineer"
        ],
        "eBuilds": [
          "hq",
          "power",
          "bunker",
          "turret"
        ],
        "eUnits": [
          "tank_med",
          "apc"
        ]
      },
      {
        "sub": "6.2",
        "map": "slavonia",
        "mode": "counter_battery",
        "name": {
          "hr": "Paljba po bunkerima",
          "de": "Bunkerfeuer",
          "en": "Bunker Barrage"
        },
        "objText": {
          "hr": "Pronađi i uništi 3 skrivena topnička položaja",
          "de": "3 versteckte Geschützstellungen zerstören",
          "en": "Locate & destroy 3 hidden artillery nests"
        },
        "pBuilds": [
          "hq",
          "power",
          "refinery",
          "barracks",
          "warfactory",
          "radar"
        ],
        "pUnits": [
          "vbr",
          "tank_med",
          "apc",
          "sniper"
        ],
        "eBuilds": [
          "hq",
          "power",
          "radar",
          "turret"
        ],
        "eUnits": [
          "vbr",
          "tank_med"
        ]
      },
      {
        "sub": "6.3",
        "map": "papuk",
        "mode": "convoy_escort",
        "name": {
          "hr": "Papuk i Psunj",
          "de": "Papuk & Psunj",
          "en": "Papuk & Psunj"
        },
        "objText": {
          "hr": "Prati opskrbne kamione kroz šumske zasjede",
          "de": "Versorgungskonvoi durch Waldhinterhalte eskortieren",
          "en": "Escort supply trucks through dense forest ambushes"
        },
        "pBuilds": [
          "hq",
          "power",
          "refinery",
          "barracks"
        ],
        "pUnits": [
          "apc",
          "scout",
          "at",
          "medic",
          "rifle"
        ],
        "eBuilds": [
          "hq",
          "power",
          "bunker",
          "turret"
        ],
        "eUnits": [
          "apc",
          "rifle"
        ]
      },
      {
        "sub": "6.4",
        "map": "urban",
        "mode": "siege_capture",
        "name": {
          "hr": "Gradsko čišćenje",
          "de": "Stadträumung",
          "en": "Urban Clearance"
        },
        "objText": {
          "hr": "Oslobodi Lipik i zauzmi gradsko zapovjedništvo",
          "de": "Lipik befreien & Stadt-HQ sichern",
          "en": "Liberate Lipik & capture urban command center"
        },
        "pBuilds": [
          "hq",
          "power",
          "refinery",
          "barracks",
          "warfactory"
        ],
        "pUnits": [
          "engineer",
          "flamer",
          "tank_med",
          "medic"
        ],
        "eBuilds": [
          "hq",
          "power",
          "barracks",
          "turret"
        ],
        "eUnits": [
          "tank_med",
          "apc"
        ]
      },
      {
        "sub": "6.5",
        "map": "papuk",
        "mode": "capture_zones",
        "name": {
          "hr": "Zamrzavanje linije",
          "de": "Front einfrieren",
          "en": "Freeze the Line"
        },
        "objText": {
          "hr": "Zauzmi i drži 3 granične kote prije primirja",
          "de": "3 Frontsektoren vor Waffenstillstand halten",
          "en": "Capture & hold 3 front sectors before ceasefire"
        },
        "pBuilds": [
          "hq",
          "power",
          "refinery",
          "barracks",
          "warfactory",
          "turret"
        ],
        "pUnits": [
          "tank_med",
          "at",
          "aa_veh",
          "medic"
        ],
        "eBuilds": [
          "hq",
          "power",
          "warfactory",
          "radar"
        ],
        "eUnits": [
          "tank_heavy",
          "vbr"
        ]
      }
    ]
  },
  {
    "year": 1992,
    "code": 7,
    "style": "RA2",
    "map": "dinara",
    "archetype": "speed_raid",
    "baseCredits": 5500,
    "aiAggro": 0.96,
    "supportPower": "Rapid Demolitions",
    "title": {
      "hr": "Operacija Miljevački plato",
      "de": "Operation Miljevački Plato",
      "en": "Operation Miljevci Plateau"
    },
    "type": {
      "hr": "Munjeviti prepad kroz kanjone bez zrakoplovstva",
      "de": "Blitzüberfall durch Schluchten ohne Luftwaffe",
      "en": "Speedrun canyon raid without air support"
    },
    "secondaryObj": {
      "hr": "Zauzmi sela prije prvog topničkog udara",
      "de": "Dörfer vor erstem Artillerieschlag sichern",
      "en": "Capture villages before first artillery strike"
    },
    "subs": [
      {
        "sub": "7.1",
        "map": "night",
        "mode": "infiltration_rescue",
        "name": {
          "hr": "Kanjon bez buke",
          "de": "Stiller Canyon",
          "en": "Silent Canyon"
        },
        "objText": {
          "hr": "Prebaci izvidnike preko rijeke i osiguraj točku ulaza",
          "de": "Aufklärer lautlos über den Fluss bringen",
          "en": "Cross river undetected & reach canyon entry point"
        },
        "pBuilds": [],
        "pUnits": [
          "commando",
          "commando",
          "sniper",
          "scout",
          "medic"
        ],
        "eBuilds": [
          "bunker"
        ],
        "eUnits": [
          "rifle",
          "scout"
        ],
        "noBase": true
      },
      {
        "sub": "7.2",
        "map": "miljevci",
        "mode": "capture_zones",
        "name": {
          "hr": "Sedam zastava",
          "de": "Sieben Flaggen",
          "en": "Seven Flags"
        },
        "objText": {
          "hr": "Munjevito zauzmi 3 ključna sela na platou",
          "de": "3 Schlüsseldörfer blitzschnell erobern",
          "en": "Rapidly capture 3 key plateau villages"
        },
        "pBuilds": [
          "hq",
          "power",
          "refinery",
          "barracks",
          "warfactory"
        ],
        "pUnits": [
          "scout",
          "apc",
          "engineer",
          "tank_med"
        ],
        "eBuilds": [
          "hq",
          "power",
          "barracks",
          "turret"
        ],
        "eUnits": [
          "tank_med",
          "apc"
        ]
      },
      {
        "sub": "7.3",
        "map": "knin",
        "mode": "siege_capture",
        "name": {
          "hr": "Visinski nadzor",
          "de": "Höhenkontrolle",
          "en": "Ridge Overlook"
        },
        "objText": {
          "hr": "Zauzmi kote prema Drnišu i protuoklopno čvorište",
          "de": "Höhen gegen Drniš & Knotenpunkt sichern",
          "en": "Seize overlook ridge & anti-armor hub"
        },
        "pBuilds": [
          "hq",
          "power",
          "refinery",
          "barracks",
          "radar"
        ],
        "pUnits": [
          "at",
          "sniper",
          "aa_inf",
          "engineer",
          "tank_med"
        ],
        "eBuilds": [
          "hq",
          "power",
          "warfactory",
          "turret"
        ],
        "eUnits": [
          "tank_med",
          "apc"
        ]
      },
      {
        "sub": "7.4",
        "map": "miljevci",
        "mode": "counter_battery",
        "name": {
          "hr": "Kiša čelika",
          "de": "Stahlregen",
          "en": "Steel Rain"
        },
        "objText": {
          "hr": "Preživi vatru i ugasi 3 neprijateljske baterije",
          "de": "Feuer überstehen & 3 Batterien ausschalten",
          "en": "Survive barrage & destroy 3 artillery batteries"
        },
        "pBuilds": [
          "hq",
          "power",
          "refinery",
          "barracks",
          "warfactory",
          "radar"
        ],
        "pUnits": [
          "tank_med",
          "vbr",
          "aa_veh"
        ],
        "eBuilds": [
          "hq",
          "power",
          "radar",
          "turret"
        ],
        "eUnits": [
          "vbr",
          "howitzer"
        ]
      },
      {
        "sub": "7.5",
        "map": "miljevci",
        "mode": "hero_defense",
        "name": {
          "hr": "Novi bedem",
          "de": "Neuer Wall",
          "en": "New Rampart"
        },
        "objText": {
          "hr": "Utvrdi plato i odbij valove protunapada",
          "de": "Plateau befestigen & Gegenangriffe stoppen",
          "en": "Fortify plateau & repel counterattack waves"
        },
        "pBuilds": [
          "hq",
          "power",
          "refinery",
          "barracks",
          "warfactory",
          "turret"
        ],
        "pUnits": [
          "tank_med",
          "at",
          "aa_veh",
          "medic"
        ],
        "eBuilds": [
          "hq",
          "power",
          "warfactory",
          "radar"
        ],
        "eUnits": [
          "tank_heavy",
          "vbr"
        ],
        "surviveSec": 135,
        "waves": 4
      }
    ]
  },
  {
    "year": 1992,
    "code": 8,
    "style": "RA2",
    "map": "adriatic",
    "archetype": "amphib_arms",
    "baseCredits": 7800,
    "aiAggro": 1.02,
    "supportPower": "Amphibious Raid / Ridge Arty",
    "title": {
      "hr": "Operacija Tigar i deblokada Dubrovnika",
      "de": "Operation Tiger & Entsatz",
      "en": "Operation Tiger & Relief"
    },
    "type": {
      "hr": "Amfibijski desant i planinski proboj",
      "de": "Amphibische Landung & Gebirgsdurchbruch",
      "en": "Amphibious landing & mountain combined arms"
    },
    "secondaryObj": {
      "hr": "Oslobodi zaleđe bez gubitka desantnih jedinica",
      "de": "Hinterland ohne Landungsverluste sichern",
      "en": "Free hinterland without losing landing troops"
    },
    "subs": [
      {
        "sub": "8.1",
        "map": "dinara",
        "mode": "counter_battery",
        "name": {
          "hr": "Golubov kamen",
          "de": "Golubov Kamen",
          "en": "Golubov Kamen"
        },
        "objText": {
          "hr": "Osvoji dominantni vrh i ugasi 3 topničke baterije",
          "de": "Gipfel erobern & 3 Batterien ausschalten",
          "en": "Capture peak & silence 3 artillery batteries"
        },
        "pBuilds": [
          "hq",
          "power",
          "refinery",
          "barracks",
          "warfactory",
          "radar"
        ],
        "pUnits": [
          "commando",
          "sniper",
          "tank_med",
          "aa_veh"
        ],
        "eBuilds": [
          "hq",
          "power",
          "radar",
          "turret"
        ],
        "eUnits": [
          "tank_med",
          "apc"
        ]
      },
      {
        "sub": "8.2",
        "map": "dubrovnik",
        "mode": "convoy_escort",
        "name": {
          "hr": "Otvorena magistrala",
          "de": "Offene Küstenstraße",
          "en": "Open Highway"
        },
        "objText": {
          "hr": "Očisti Rijeku dubrovačku i provedi opskrbni konvoj",
          "de": "Küstenstraße räumen & Konvoi durchbringen",
          "en": "Clear highway & escort supply convoy"
        },
        "pBuilds": [
          "hq",
          "power",
          "refinery",
          "barracks",
          "warfactory"
        ],
        "pUnits": [
          "apc",
          "tank_med",
          "engineer",
          "medic"
        ],
        "eBuilds": [
          "hq",
          "power",
          "bunker",
          "turret"
        ],
        "eUnits": [
          "tank_med",
          "apc"
        ]
      },
      {
        "sub": "8.3",
        "map": "knin",
        "mode": "capture_zones",
        "name": {
          "hr": "Kršni marš",
          "de": "Karstmarsch",
          "en": "Karst March"
        },
        "objText": {
          "hr": "Probij zaleđe i osiguraj 3 planinske kote",
          "de": "Hinterland durchbrechen & 3 Gipfel sichern",
          "en": "Push through karst & secure 3 mountain ridges"
        },
        "pBuilds": [
          "hq",
          "power",
          "refinery",
          "barracks",
          "warfactory",
          "depot"
        ],
        "pUnits": [
          "engineer",
          "tank_heavy",
          "tank_med",
          "medic"
        ],
        "eBuilds": [
          "hq",
          "power",
          "refinery",
          "turret"
        ],
        "eUnits": [
          "tank_heavy",
          "apc"
        ]
      },
      {
        "sub": "8.4",
        "map": "adriatic",
        "mode": "infiltration_rescue",
        "name": {
          "hr": "Desant na Cavtat",
          "de": "Landung bei Cavtat",
          "en": "Cavtat Landing"
        },
        "objText": {
          "hr": "Iskrcaj specijalce iza leđa, sabotiraj radar i spoji se",
          "de": "Spezialeinheit absetzen, Radar sabotieren & verbinden",
          "en": "Land commandos behind lines, sabotage radar & link up"
        },
        "pBuilds": [],
        "pUnits": [
          "commando",
          "commando",
          "heli_attack",
          "sniper",
          "medic"
        ],
        "eBuilds": [
          "hq",
          "radar",
          "aabattery",
          "turret"
        ],
        "eUnits": [
          "tank_med",
          "heli_attack"
        ],
        "noBase": true
      },
      {
        "sub": "8.5",
        "map": "dubrovnik",
        "mode": "grand_offensive",
        "name": {
          "hr": "Krajnji jug",
          "de": "Äußerster Süden",
          "en": "Far South"
        },
        "objText": {
          "hr": "Slomi neprijateljski sektor i zatvori Prevlaku",
          "de": "Feindsektor zerschlagen & Prevlaka sichern",
          "en": "Crush enemy sector & secure Prevlaka peninsula"
        },
        "pBuilds": [
          "hq",
          "power",
          "advpower",
          "refinery",
          "barracks",
          "warfactory",
          "radar",
          "depot"
        ],
        "pUnits": [
          "tank_heavy",
          "vbr",
          "aa_veh",
          "medic"
        ],
        "eBuilds": [
          "hq",
          "power",
          "warfactory",
          "radar",
          "turret",
          "aabattery"
        ],
        "eUnits": [
          "tank_heavy",
          "vbr"
        ]
      }
    ]
  },
  {
    "year": 1993,
    "code": 9,
    "style": "RA2-3",
    "map": "maslenica",
    "archetype": "bridgehead_air",
    "baseCredits": 9200,
    "aiAggro": 1.12,
    "supportPower": "Airfield Strike / Spotter",
    "title": {
      "hr": "Operacija Maslenica",
      "de": "Operation Maslenica",
      "en": "Operation Maslenica"
    },
    "type": {
      "hr": "Mostobran, ponton i zračna luka Zemunik",
      "de": "Brückenkopf, Ponton & Flugplatz Zemunik",
      "en": "Bridgehead, pontoon & Zemunik airfield"
    },
    "secondaryObj": {
      "hr": "Zauzmi Zemunik bez uništenja hangara",
      "de": "Zemunik ohne Hangarzerstörung sichern",
      "en": "Capture Zemunik without destroying hangars"
    },
    "subs": [
      {
        "sub": "9.1",
        "map": "maslenica",
        "mode": "bridgehead_assault",
        "name": {
          "hr": "Ždrilo",
          "de": "Ždrilo",
          "en": "Ždrilo Crossing"
        },
        "objText": {
          "hr": "Probij obalu i osiguraj Novsko ždrilo",
          "de": "Küste durchbrechen & Novsko Ždrilo sichern",
          "en": "Breach coast & secure Novsko Ždrilo bridgehead"
        },
        "pBuilds": [
          "hq",
          "power",
          "refinery",
          "barracks",
          "warfactory"
        ],
        "pUnits": [
          "engineer",
          "tank_med",
          "apc",
          "rifle"
        ],
        "eBuilds": [
          "hq",
          "power",
          "warfactory",
          "turret"
        ],
        "eUnits": [
          "tank_med",
          "apc"
        ]
      },
      {
        "sub": "9.2",
        "map": "adriatic",
        "mode": "siege_capture",
        "name": {
          "hr": "Zemunik u funkciji",
          "de": "Zemunik Online",
          "en": "Zemunik Online"
        },
        "objText": {
          "hr": "Zauzmi zračnu luku Zemunik (otključava zračnu potporu)",
          "de": "Flugplatz Zemunik erobern (Luftschlag frei)",
          "en": "Capture Zemunik airfield (unlocks air support)"
        },
        "pBuilds": [
          "hq",
          "power",
          "advpower",
          "refinery",
          "barracks",
          "warfactory",
          "radar",
          "airfield"
        ],
        "pUnits": [
          "jet_fighter",
          "heli_attack",
          "tank_heavy",
          "aa_veh"
        ],
        "eBuilds": [
          "hq",
          "power",
          "radar",
          "airfield",
          "aabattery"
        ],
        "eUnits": [
          "jet_fighter",
          "heli_attack"
        ]
      },
      {
        "sub": "9.3",
        "map": "dinara",
        "mode": "counter_battery",
        "name": {
          "hr": "Velebitski snajper",
          "de": "Velebit-Scharfschütze",
          "en": "Velebit Spotter"
        },
        "objText": {
          "hr": "Očisti Tulove grede i uništi 3 baterije u dolini",
          "de": "Tulove Grede sichern & 3 Batterien zerstören",
          "en": "Secure Tulove Grede & destroy 3 valley batteries"
        },
        "pBuilds": [
          "hq",
          "power",
          "refinery",
          "barracks",
          "radar"
        ],
        "pUnits": [
          "sniper",
          "sniper",
          "at",
          "engineer",
          "tank_med"
        ],
        "eBuilds": [
          "hq",
          "power",
          "bunker",
          "turret"
        ],
        "eUnits": [
          "rifle",
          "apc"
        ]
      },
      {
        "sub": "9.4",
        "map": "knin",
        "mode": "capture_zones",
        "name": {
          "hr": "Kontraofenziva",
          "de": "Gegenoffensive",
          "en": "Counter-Offensive"
        },
        "objText": {
          "hr": "Drži 3 ključna položaja na crti Novigrad–Kašić–Paljuv",
          "de": "3 Stellungen an der Linie halten",
          "en": "Hold 3 key sectors along Novigrad–Kašić–Paljuv"
        },
        "pBuilds": [
          "hq",
          "power",
          "advpower",
          "refinery",
          "barracks",
          "warfactory",
          "radar",
          "turret"
        ],
        "pUnits": [
          "tank_heavy",
          "tank_med",
          "vbr",
          "aa_veh"
        ],
        "eBuilds": [
          "hq",
          "power",
          "refinery",
          "warfactory",
          "radar"
        ],
        "eUnits": [
          "tank_heavy",
          "vbr"
        ]
      },
      {
        "sub": "9.5",
        "map": "maslenica",
        "mode": "bridgehead_assault",
        "name": {
          "hr": "Ponton 100%",
          "de": "Ponton 100%",
          "en": "Pontoon 100%"
        },
        "objText": {
          "hr": "Štiti inženjerce i osiguraj pontonski most",
          "de": "Pioniere schützen & Pontonbrücke sichern",
          "en": "Protect engineers & secure pontoon bridge crossing"
        },
        "pBuilds": [
          "hq",
          "power",
          "advpower",
          "refinery",
          "barracks",
          "warfactory",
          "radar",
          "airfield",
          "aabattery"
        ],
        "pUnits": [
          "engineer",
          "engineer",
          "tank_heavy",
          "jet_fighter"
        ],
        "eBuilds": [
          "hq",
          "power",
          "refinery",
          "warfactory",
          "radar",
          "airfield"
        ],
        "eUnits": [
          "tank_heavy",
          "howitzer"
        ]
      }
    ]
  },
  {
    "year": 1993,
    "code": 10,
    "style": "RA2-3",
    "map": "lika",
    "archetype": "blitz_ceasefire",
    "baseCredits": 8600,
    "aiAggro": 1.15,
    "supportPower": "Precision SEAD / Extraction",
    "title": {
      "hr": "Operacija Medački džep",
      "de": "Operation Medački Džep",
      "en": "Operation Medak Pocket"
    },
    "type": {
      "hr": "Kirurški blitz, gašenje baterija i povlačenje",
      "de": "Chirurgischer Blitz & geordneter Rückzug",
      "en": "Surgical blitz, SEAD & ceasefire withdrawal"
    },
    "secondaryObj": {
      "hr": "Povlačenje bez gubitka zapovjednih vozila",
      "de": "Rückzug ohne Kommandoverluste",
      "en": "Withdraw without losing command vehicles"
    },
    "subs": [
      {
        "sub": "10.1",
        "map": "lika",
        "mode": "bridgehead_assault",
        "name": {
          "hr": "Bočni udar",
          "de": "Flankenstoß",
          "en": "Flank Strike"
        },
        "objText": {
          "hr": "Izvedi oklopno-gardijski proboj jugoistočno od Gospića",
          "de": "Panzer- & Gardestoß südöstlich von Gospić",
          "en": "Launch armored flank thrust SE of Gospić"
        },
        "pBuilds": [
          "hq",
          "power",
          "refinery",
          "barracks",
          "warfactory"
        ],
        "pUnits": [
          "tank_heavy",
          "tank_med",
          "apc",
          "rifle"
        ],
        "eBuilds": [
          "hq",
          "power",
          "barracks",
          "turret"
        ],
        "eUnits": [
          "tank_med",
          "apc"
        ]
      },
      {
        "sub": "10.2",
        "map": "plitvice",
        "mode": "capture_zones",
        "name": {
          "hr": "Trokut sela",
          "de": "Dörferdreieck",
          "en": "Village Triangle"
        },
        "objText": {
          "hr": "Zauzmi Divoselo, Čitluk i Počitelj",
          "de": "Divoselo, Čitluk & Počitelj einnehmen",
          "en": "Capture Divoselo, Čitluk & Počitelj triangle"
        },
        "pBuilds": [
          "hq",
          "power",
          "refinery",
          "barracks",
          "warfactory",
          "radar"
        ],
        "pUnits": [
          "engineer",
          "tank_heavy",
          "apc",
          "scout"
        ],
        "eBuilds": [
          "hq",
          "power",
          "warfactory",
          "turret"
        ],
        "eUnits": [
          "tank_med",
          "vbr"
        ]
      },
      {
        "sub": "10.3",
        "map": "night",
        "mode": "counter_battery",
        "name": {
          "hr": "Ušutkaj topove",
          "de": "Geschütze schweigen",
          "en": "Silence Guns"
        },
        "objText": {
          "hr": "Uništi 3 haubičke baterije koje gađaju Gospić",
          "de": "3 Haubitzenbatterien zerstören",
          "en": "Destroy 3 howitzer batteries shelling Gospić"
        },
        "pBuilds": [
          "hq",
          "power",
          "refinery",
          "barracks",
          "warfactory",
          "radar",
          "airfield"
        ],
        "pUnits": [
          "jet_fighter",
          "heli_attack",
          "tank_heavy",
          "commando"
        ],
        "eBuilds": [
          "hq",
          "power",
          "radar",
          "tech",
          "aabattery"
        ],
        "eUnits": [
          "howitzer",
          "vbr"
        ]
      },
      {
        "sub": "10.4",
        "map": "dinara",
        "mode": "hero_defense",
        "name": {
          "hr": "Velebitski bok",
          "de": "Velebit-Flanke",
          "en": "Velebit Flank"
        },
        "objText": {
          "hr": "Odbij valove protunapada s velebitskih padina",
          "de": "Gegenangriffe von den Hängen abwehren",
          "en": "Repel counterattack waves from Velebit slopes"
        },
        "pBuilds": [
          "hq",
          "power",
          "advpower",
          "refinery",
          "barracks",
          "warfactory",
          "turret"
        ],
        "pUnits": [
          "tank_heavy",
          "at",
          "aa_veh",
          "medic"
        ],
        "eBuilds": [
          "hq",
          "power",
          "refinery",
          "warfactory",
          "radar"
        ],
        "eUnits": [
          "tank_heavy",
          "apc"
        ],
        "surviveSec": 135,
        "waves": 4
      },
      {
        "sub": "10.5",
        "map": "lika",
        "mode": "convoy_escort",
        "name": {
          "hr": "Predaja sektora",
          "de": "Sektorübergabe",
          "en": "Sector Handover"
        },
        "objText": {
          "hr": "Izvuci zapovjednu kolonu na crtu predaje UNPROFOR-u",
          "de": "Kommandokolonne zur Übergabezone führen",
          "en": "Withdraw command convoy cleanly to handover zone"
        },
        "pBuilds": [
          "hq",
          "power",
          "barracks",
          "warfactory"
        ],
        "pUnits": [
          "apc",
          "tank_med",
          "medic",
          "engineer"
        ],
        "eBuilds": [
          "hq",
          "power",
          "bunker",
          "turret"
        ],
        "eUnits": [
          "rifle",
          "scout"
        ]
      }
    ]
  },
  {
    "year": 1994,
    "code": 11,
    "style": "RA3",
    "map": "lika",
    "archetype": "winter_ally",
    "baseCredits": 9400,
    "aiAggro": 1.18,
    "supportPower": "Thermal Shelter / Alpine Recon",
    "title": {
      "hr": "Operacija Zima '94",
      "de": "Operation Winter '94",
      "en": "Operation Winter '94"
    },
    "type": {
      "hr": "Mećava, saveznička koordinacija i zimska logistika",
      "de": "Schneesturm, Verbündete & Winterlogistik",
      "en": "Blizzard, allied AI & winter logistics"
    },
    "secondaryObj": {
      "hr": "Sačuvaj prednja skladišta za bonus 1995.",
      "de": "Vorderdepots für 1995 sichern",
      "en": "Preserve forward depots for 1995 bonus"
    },
    "subs": [
      {
        "sub": "11.1",
        "map": "plitvice",
        "mode": "capture_zones",
        "name": {
          "hr": "Zajednički raspored",
          "de": "Gemeinsamer Aufmarsch",
          "en": "Joint Deployment"
        },
        "objText": {
          "hr": "Uskladi HV i HVO snage te zauzmi 3 točke na Livanjskom polju",
          "de": "HV & HVO koordinieren und 3 Sektoren halten",
          "en": "Coordinate HV & HVO forces to hold 3 sectors"
        },
        "pBuilds": [
          "hq",
          "power",
          "refinery",
          "barracks",
          "warfactory"
        ],
        "pUnits": [
          "tank_med",
          "apc",
          "engineer",
          "rifle"
        ],
        "eBuilds": [
          "hq",
          "power",
          "barracks",
          "turret"
        ],
        "eUnits": [
          "tank_med",
          "apc"
        ],
        "allies": true
      },
      {
        "sub": "11.2",
        "map": "lika",
        "mode": "hero_defense",
        "name": {
          "hr": "Mećava",
          "de": "Schneesturm",
          "en": "Blizzard"
        },
        "objText": {
          "hr": "Održi zaklone i odbij zimske napade u mećavi",
          "de": "Unterstände halten & Winterwellen abwehren",
          "en": "Maintain shelters & repel blizzard waves"
        },
        "pBuilds": [
          "hq",
          "power",
          "advpower",
          "refinery",
          "barracks",
          "depot"
        ],
        "pUnits": [
          "medic",
          "medic",
          "rifle",
          "at",
          "tank_med"
        ],
        "eBuilds": [
          "hq",
          "power",
          "warfactory",
          "radar"
        ],
        "eUnits": [
          "tank_med",
          "vbr"
        ],
        "surviveSec": 140,
        "waves": 4,
        "allies": true
      },
      {
        "sub": "11.3",
        "map": "dinara",
        "mode": "counter_battery",
        "name": {
          "hr": "Greben Dinare",
          "de": "Dinara-Grat",
          "en": "Dinara Ridge"
        },
        "objText": {
          "hr": "Planinskim snagama ugasi 3 baterije na grebenu",
          "de": "3 Batterien am Dinara-Grat ausschalten",
          "en": "Use alpine squads to destroy 3 ridge batteries"
        },
        "pBuilds": [
          "hq",
          "power",
          "refinery",
          "barracks",
          "warfactory",
          "radar"
        ],
        "pUnits": [
          "sniper",
          "at",
          "aa_inf",
          "tank_heavy"
        ],
        "eBuilds": [
          "hq",
          "power",
          "radar",
          "turret"
        ],
        "eUnits": [
          "tank_med",
          "vbr"
        ],
        "allies": true
      },
      {
        "sub": "11.4",
        "map": "bosnia",
        "mode": "convoy_escort",
        "name": {
          "hr": "Mamac za rezerve",
          "de": "Reserve-Köder",
          "en": "Reserve Decoy"
        },
        "objText": {
          "hr": "Provedi oklopnu kolonu i veži neprijateljske rezerve",
          "de": "Panzerkolonne führen & Reserven binden",
          "en": "Escort armored column to pin enemy reserves"
        },
        "pBuilds": [
          "hq",
          "power",
          "refinery",
          "barracks",
          "warfactory"
        ],
        "pUnits": [
          "apc",
          "tank_med",
          "engineer",
          "medic"
        ],
        "eBuilds": [
          "hq",
          "power",
          "warfactory",
          "turret"
        ],
        "eUnits": [
          "tank_heavy",
          "apc"
        ],
        "allies": true
      },
      {
        "sub": "11.5",
        "map": "lika",
        "mode": "siege_capture",
        "name": {
          "hr": "Zimski trezor",
          "de": "Wintertresor",
          "en": "Winter Vault"
        },
        "objText": {
          "hr": "Zauzmi i osiguraj zimska skladišta za 1995.",
          "de": "Winterdepots für 1995 einnehmen",
          "en": "Capture & secure winter supply vaults for 1995"
        },
        "pBuilds": [
          "hq",
          "power",
          "advpower",
          "refinery",
          "barracks",
          "warfactory",
          "radar",
          "depot",
          "tech"
        ],
        "pUnits": [
          "engineer",
          "tank_heavy",
          "howitzer",
          "vbr"
        ],
        "eBuilds": [
          "hq",
          "power",
          "refinery",
          "warfactory",
          "radar",
          "turret"
        ],
        "eUnits": [
          "tank_heavy",
          "howitzer"
        ],
        "allies": true
      }
    ]
  },
  {
    "year": 1995,
    "code": 12,
    "style": "RA2-3",
    "map": "slavonia",
    "archetype": "pincer_blitz",
    "baseCredits": 12000,
    "aiAggro": 1.25,
    "supportPower": "Pincer Carpet Bomb / Highway Rush",
    "title": {
      "hr": "Operacija Bljesak",
      "de": "Operation Bljesak",
      "en": "Operation Flash"
    },
    "type": {
      "hr": "Dvostruki oklopni blitz i otvaranje autoceste",
      "de": "Doppelter Panzerblitz & Autobahn",
      "en": "Twin armor blitz & highway corridor"
    },
    "secondaryObj": {
      "hr": "Zauzmi Okučane unutar zlatnog praga",
      "de": "Okučani im Zeitlimit sichern",
      "en": "Capture Okučani within gold threshold"
    },
    "subs": [
      {
        "sub": "12.1",
        "map": "okucani",
        "mode": "bridgehead_assault",
        "name": {
          "hr": "Dvostruka oštrica",
          "de": "Doppelschneide",
          "en": "Twin Edge"
        },
        "objText": {
          "hr": "Pokreni oklopni proboj i osiguraj prijelaz uz zračni udar",
          "de": "Panzerstoß & Übergang mit Luftschlag sichern",
          "en": "Launch armored thrust & secure crossing with air support"
        },
        "pBuilds": [
          "hq",
          "power",
          "advpower",
          "refinery",
          "barracks",
          "warfactory",
          "radar",
          "airfield"
        ],
        "pUnits": [
          "tank_heavy",
          "tank_med",
          "apc",
          "jet_fighter"
        ],
        "eBuilds": [
          "hq",
          "power",
          "warfactory",
          "radar",
          "turret"
        ],
        "eUnits": [
          "tank_heavy",
          "apc"
        ]
      },
      {
        "sub": "12.2",
        "map": "okucani",
        "mode": "capture_zones",
        "name": {
          "hr": "Kliješta kod Okučana",
          "de": "Zange bei Okučani",
          "en": "Okučani Pincer"
        },
        "objText": {
          "hr": "Spoji kolone i presijeci džep zauzimanjem 3 točke",
          "de": "Kolonnen verbinden & 3 Punkte im Kessel sichern",
          "en": "Link columns & cut pocket by holding 3 zones"
        },
        "pBuilds": [
          "hq",
          "power",
          "refinery",
          "barracks",
          "warfactory",
          "depot"
        ],
        "pUnits": [
          "tank_heavy",
          "tank_heavy",
          "apc",
          "engineer"
        ],
        "eBuilds": [
          "hq",
          "power",
          "refinery",
          "warfactory",
          "turret"
        ],
        "eUnits": [
          "tank_heavy",
          "vbr"
        ]
      },
      {
        "sub": "12.3",
        "map": "okucani",
        "mode": "convoy_escort",
        "name": {
          "hr": "Autocesta otvorena",
          "de": "Autobahn Frei",
          "en": "Highway Open"
        },
        "objText": {
          "hr": "Očisti autocestu i provedi brzi opskrbni konvoj",
          "de": "Autobahn räumen & Schnellkonvoi eskortieren",
          "en": "Clear highway & escort hyper-supply convoy"
        },
        "pBuilds": [
          "hq",
          "power",
          "advpower",
          "refinery",
          "barracks",
          "warfactory",
          "radar"
        ],
        "pUnits": [
          "tank_heavy",
          "vbr",
          "aa_veh",
          "apc"
        ],
        "eBuilds": [
          "hq",
          "power",
          "radar",
          "aabattery"
        ],
        "eUnits": [
          "tank_med",
          "vbr"
        ]
      },
      {
        "sub": "12.4",
        "map": "slavonia",
        "mode": "bridgehead_assault",
        "name": {
          "hr": "Savski zid",
          "de": "Save-Wall",
          "en": "Sava Wall"
        },
        "objText": {
          "hr": "Zauzmi Jasenovac i blokiraj savski prijelaz",
          "de": "Jasenovac einnehmen & Save-Übergang sperren",
          "en": "Capture Jasenovac & seal Sava river crossing"
        },
        "pBuilds": [
          "hq",
          "power",
          "refinery",
          "barracks",
          "warfactory",
          "depot",
          "airfield"
        ],
        "pUnits": [
          "engineer",
          "tank_heavy",
          "heli_attack",
          "apc"
        ],
        "eBuilds": [
          "hq",
          "power",
          "warfactory",
          "radar",
          "turret"
        ],
        "eUnits": [
          "tank_heavy",
          "apc"
        ]
      },
      {
        "sub": "12.5",
        "map": "urban",
        "mode": "siege_capture",
        "name": {
          "hr": "Slom morala",
          "de": "Moralbruch",
          "en": "Morale Break"
        },
        "objText": {
          "hr": "Opkoli zapovjedništvo u Pakracu do predaje",
          "de": "HQ in Pakrac bis zur Kapitulation belagern",
          "en": "Encircle Pakrac command until enemy surrenders"
        },
        "pBuilds": [
          "hq",
          "power",
          "advpower",
          "refinery",
          "barracks",
          "warfactory",
          "radar",
          "depot",
          "airfield",
          "tech"
        ],
        "pUnits": [
          "tank_heavy",
          "howitzer",
          "vbr",
          "jet_bomber"
        ],
        "eBuilds": [
          "hq",
          "power",
          "refinery",
          "warfactory",
          "radar",
          "tech",
          "turret"
        ],
        "eUnits": [
          "tank_heavy",
          "howitzer",
          "vbr"
        ]
      }
    ]
  },
  {
    "year": 1995,
    "code": 13,
    "style": "RA3",
    "map": "dinara",
    "archetype": "flank_supply",
    "baseCredits": 12600,
    "aiAggro": 1.28,
    "supportPower": "Supply Interdiction / Mountain Arty",
    "title": {
      "hr": "Operacija Ljeto '95",
      "de": "Operation Sommer '95",
      "en": "Operation Summer '95"
    },
    "type": {
      "hr": "Planinski spust i presijecanje opskrbe",
      "de": "Gebirgsabstieg & Nachschubsperre",
      "en": "Mountain descent & supply interdiction"
    },
    "secondaryObj": {
      "hr": "Uništi neprijateljske konvoje Knin–Drvar",
      "de": "Feindliche Konvois stoppen",
      "en": "Destroy enemy convoys on Knin–Drvar road"
    },
    "subs": [
      {
        "sub": "13.1",
        "map": "dinara",
        "mode": "bridgehead_assault",
        "name": {
          "hr": "Silazak",
          "de": "Abstieg",
          "en": "Descent"
        },
        "objText": {
          "hr": "Spusti se s Dinare i osiguraj izlaz u dolinu",
          "de": "Von der Dinara absteigen & Talzugang sichern",
          "en": "Descend from Dinara & secure valley bridgehead"
        },
        "pBuilds": [
          "hq",
          "power",
          "advpower",
          "refinery",
          "barracks",
          "warfactory",
          "radar"
        ],
        "pUnits": [
          "tank_heavy",
          "tank_med",
          "vbr",
          "apc"
        ],
        "eBuilds": [
          "hq",
          "power",
          "warfactory",
          "turret"
        ],
        "eUnits": [
          "tank_heavy",
          "tank_med"
        ],
        "allies": true
      },
      {
        "sub": "13.2",
        "map": "bosnia",
        "mode": "convoy_escort",
        "name": {
          "hr": "Presječena cesta",
          "de": "Gesperrte Straße",
          "en": "Cut Road"
        },
        "objText": {
          "hr": "Zauzmi Bosansko Grahovo i provedi udarnu kolonu",
          "de": "Bosansko Grahovo sichern & Kolonne durchbringen",
          "en": "Seize Bosansko Grahovo & escort strike column"
        },
        "pBuilds": [
          "hq",
          "power",
          "refinery",
          "barracks",
          "warfactory",
          "depot"
        ],
        "pUnits": [
          "engineer",
          "tank_heavy",
          "aa_veh",
          "apc"
        ],
        "eBuilds": [
          "hq",
          "power",
          "refinery",
          "warfactory",
          "turret"
        ],
        "eUnits": [
          "tank_med",
          "vbr"
        ],
        "allies": true
      },
      {
        "sub": "13.3",
        "map": "knin",
        "mode": "counter_battery",
        "name": {
          "hr": "Šator i Glamoč",
          "de": "Šator & Glamoč",
          "en": "Šator & Glamoč"
        },
        "objText": {
          "hr": "Očisti uzvisine i uništi 3 topničke baterije",
          "de": "Höhen räumen & 3 Batterien ausschalten",
          "en": "Clear heights & destroy 3 artillery batteries"
        },
        "pBuilds": [
          "hq",
          "power",
          "advpower",
          "refinery",
          "barracks",
          "warfactory",
          "radar",
          "airfield",
          "tech"
        ],
        "pUnits": [
          "howitzer",
          "jet_bomber",
          "tank_heavy",
          "heli_attack"
        ],
        "eBuilds": [
          "hq",
          "power",
          "radar",
          "airfield",
          "aabattery"
        ],
        "eUnits": [
          "tank_heavy",
          "howitzer"
        ]
      },
      {
        "sub": "13.4",
        "map": "bosnia",
        "mode": "hero_defense",
        "name": {
          "hr": "Obrana Grahova",
          "de": "Grahovo Halten",
          "en": "Grahovo Hold"
        },
        "objText": {
          "hr": "Odbij snažne oklopne protunapade kod Grahova",
          "de": "Schwere Panzerangriffe bei Grahovo stoppen",
          "en": "Repel heavy armored counterattacks at Grahovo"
        },
        "pBuilds": [
          "hq",
          "power",
          "advpower",
          "refinery",
          "barracks",
          "warfactory",
          "radar",
          "depot",
          "turret"
        ],
        "pUnits": [
          "tank_heavy",
          "tank_heavy",
          "aa_veh",
          "jet_fighter"
        ],
        "eBuilds": [
          "hq",
          "power",
          "refinery",
          "warfactory",
          "radar",
          "tech"
        ],
        "eUnits": [
          "tank_heavy",
          "vbr",
          "jet_bomber"
        ],
        "surviveSec": 145,
        "waves": 4,
        "allies": true
      },
      {
        "sub": "13.5",
        "map": "knin",
        "mode": "capture_zones",
        "name": {
          "hr": "Poluprsten",
          "de": "Halbring",
          "en": "Half-Ring"
        },
        "objText": {
          "hr": "Zauzmi i drži 3 kote iznad Knina za završnu kartu",
          "de": "3 Höhen über Knin für das Finale halten",
          "en": "Hold 3 ridges overlooking Knin for final assault"
        },
        "pBuilds": [
          "hq",
          "power",
          "advpower",
          "refinery",
          "barracks",
          "warfactory",
          "radar",
          "depot",
          "airfield",
          "tech"
        ],
        "pUnits": [
          "tank_heavy",
          "howitzer",
          "vbr",
          "jet_fighter"
        ],
        "eBuilds": [
          "hq",
          "power",
          "refinery",
          "warfactory",
          "radar",
          "tech",
          "turret"
        ],
        "eUnits": [
          "tank_heavy",
          "howitzer",
          "vbr"
        ]
      }
    ]
  },
  {
    "year": 1995,
    "code": 14,
    "style": "RA2-3",
    "map": "knin",
    "archetype": "mega_blitz",
    "baseCredits": 15000,
    "aiAggro": 1.38,
    "supportPower": "SEAD / Storm Barrage / Morale Collapse",
    "title": {
      "hr": "Operacija Oluja",
      "de": "Operation Oluja",
      "en": "Operation Storm"
    },
    "type": {
      "hr": "Višefrontna završnica, uništenje radara i spajanje s korpusom",
      "de": "Mehrfronten-Finale, SEAD & Linkup",
      "en": "Multi-front finale, SEAD & corps linkup"
    },
    "secondaryObj": {
      "hr": "Osiguraj ključne mostove i zapovjedne centre",
      "de": "Schlüsselbrücken & HQ sichern",
      "en": "Secure key bridges & command centers"
    },
    "subs": [
      {
        "sub": "14.1",
        "map": "night",
        "mode": "counter_battery",
        "name": {
          "hr": "Radari i topnički baraž",
          "de": "SEAD & Sperrfeuer",
          "en": "SEAD & Barrage"
        },
        "objText": {
          "hr": "Uništi 3 neprijateljska radara i zapovjedne baterije",
          "de": "3 feindliche Radare & Batterien zerstören",
          "en": "Destroy 3 enemy radar & command batteries"
        },
        "pBuilds": [
          "hq",
          "power",
          "advpower",
          "refinery",
          "barracks",
          "warfactory",
          "radar",
          "airfield",
          "tech"
        ],
        "pUnits": [
          "howitzer",
          "vbr",
          "jet_fighter",
          "jet_bomber"
        ],
        "eBuilds": [
          "hq",
          "power",
          "radar",
          "airfield",
          "aabattery",
          "turret"
        ],
        "eUnits": [
          "tank_heavy",
          "howitzer",
          "jet_fighter"
        ]
      },
      {
        "sub": "14.2",
        "map": "knin",
        "mode": "siege_capture",
        "name": {
          "hr": "Tvrđava Knin",
          "de": "Festung Knin",
          "en": "Knin Fortress"
        },
        "objText": {
          "hr": "Probij obranu i podigni zastavu na tvrđavi Knin",
          "de": "Durchbrechen & Flagge auf Festung Knin hissen",
          "en": "Breach defenses & raise flag on Knin Fortress"
        },
        "pBuilds": [
          "hq",
          "power",
          "advpower",
          "refinery",
          "barracks",
          "warfactory",
          "radar",
          "depot",
          "airfield",
          "tech"
        ],
        "pUnits": [
          "tank_heavy",
          "tank_heavy",
          "heli_attack",
          "jet_bomber"
        ],
        "eBuilds": [
          "hq",
          "power",
          "refinery",
          "warfactory",
          "radar",
          "tech",
          "turret",
          "aabattery"
        ],
        "eUnits": [
          "tank_heavy",
          "vbr",
          "howitzer"
        ]
      },
      {
        "sub": "14.3",
        "map": "urban",
        "mode": "capture_zones",
        "name": {
          "hr": "Obilaznica Banovine",
          "de": "Banovina-Umgehung",
          "en": "Banovina Bypass"
        },
        "objText": {
          "hr": "Zaobiđi bunkere i oslobodi 3 gradska čvorišta",
          "de": "Bunker umgehen & 3 Stadtknoten befreien",
          "en": "Bypass bunkers & liberate 3 urban hubs"
        },
        "pBuilds": [
          "hq",
          "power",
          "advpower",
          "refinery",
          "barracks",
          "warfactory",
          "radar",
          "depot",
          "tech"
        ],
        "pUnits": [
          "tank_heavy",
          "apc",
          "commando",
          "howitzer"
        ],
        "eBuilds": [
          "hq",
          "power",
          "refinery",
          "warfactory",
          "radar",
          "turret"
        ],
        "eUnits": [
          "tank_heavy",
          "tank_med",
          "vbr"
        ]
      },
      {
        "sub": "14.4",
        "map": "plitvice",
        "mode": "convoy_escort",
        "name": {
          "hr": "Most do Bihaća",
          "de": "Brücke nach Bihać",
          "en": "Bridge to Bihać"
        },
        "objText": {
          "hr": "Provedi kolonu preko Slunja do spajanja s 5. korpusom",
          "de": "Kolonne zum Linkup mit dem 5. Korps führen",
          "en": "Escort column across Slunj to link with 5th Corps"
        },
        "pBuilds": [
          "hq",
          "power",
          "advpower",
          "refinery",
          "barracks",
          "warfactory",
          "radar",
          "depot",
          "airfield"
        ],
        "pUnits": [
          "engineer",
          "tank_heavy",
          "heli_attack",
          "aa_veh"
        ],
        "eBuilds": [
          "hq",
          "power",
          "refinery",
          "warfactory",
          "radar",
          "turret"
        ],
        "eUnits": [
          "tank_heavy",
          "vbr",
          "apc"
        ],
        "allies": true
      },
      {
        "sub": "14.5",
        "map": "bosnia",
        "mode": "grand_offensive",
        "name": {
          "hr": "Kapitulacija",
          "de": "Kapitulation",
          "en": "Capitulation"
        },
        "objText": {
          "hr": "Zatvori obruč i slomi otpor 21. korpusa",
          "de": "Kessel schließen & 21. Korps bezwingen",
          "en": "Close encirclement & break 21st Corps resistance"
        },
        "pBuilds": [
          "hq",
          "power",
          "advpower",
          "refinery",
          "barracks",
          "warfactory",
          "radar",
          "depot",
          "airfield",
          "tech"
        ],
        "pUnits": [
          "tank_heavy",
          "tank_heavy",
          "howitzer",
          "vbr",
          "jet_fighter",
          "jet_bomber"
        ],
        "eBuilds": [
          "hq",
          "power",
          "refinery",
          "warfactory",
          "radar",
          "airfield",
          "tech",
          "turret",
          "aabattery"
        ],
        "eUnits": [
          "tank_heavy",
          "howitzer",
          "vbr",
          "heli_attack"
        ],
        "allies": true
      }
    ]
  },
  {
    "year": 1995,
    "code": 15,
    "style": "RA3",
    "map": "bosnia",
    "archetype": "coop_epilogue",
    "baseCredits": 17000,
    "aiAggro": 1.45,
    "supportPower": "Grid Blackout / Allied Air Corridor",
    "title": {
      "hr": "Operacije Maestral i Južni potez",
      "de": "Operationen Maestral & Južni Potez",
      "en": "Operations Maestral & Southern Move"
    },
    "type": {
      "hr": "Koalicijski pohod HV, HVO i ARBiH do Manjače",
      "de": "Koalitionsmarsch bis Manjača",
      "en": "Three-faction coalition push to Manjača"
    },
    "secondaryObj": {
      "hr": "Oslobodi čvorišta bez rušenja glavnih mostova",
      "de": "Knoten ohne Brückenzerstörung sichern",
      "en": "Liberate hubs without destroying main bridges"
    },
    "subs": [
      {
        "sub": "15.1",
        "map": "bosnia",
        "mode": "bridgehead_assault",
        "name": {
          "hr": "Saveznički klin",
          "de": "Alliierter Keil",
          "en": "Allied Wedge"
        },
        "objText": {
          "hr": "Vodi saveznički proboj kroz zapadnu Bosnu",
          "de": "Alliierten Durchbruch in Westbosnien führen",
          "en": "Lead coalition wedge through Western Bosnia"
        },
        "pBuilds": [
          "hq",
          "power",
          "advpower",
          "refinery",
          "barracks",
          "warfactory",
          "radar",
          "depot",
          "airfield",
          "tech"
        ],
        "pUnits": [
          "tank_heavy",
          "tank_heavy",
          "vbr",
          "heli_attack",
          "jet_fighter"
        ],
        "eBuilds": [
          "hq",
          "power",
          "refinery",
          "warfactory",
          "radar",
          "turret"
        ],
        "eUnits": [
          "tank_heavy",
          "tank_med",
          "vbr"
        ],
        "allies": true
      },
      {
        "sub": "15.2",
        "map": "maslenica",
        "mode": "capture_zones",
        "name": {
          "hr": "Čelični mostovi",
          "de": "Stahlbrücken",
          "en": "Steel Bridges"
        },
        "objText": {
          "hr": "Oslobodi 3 prijelaza (Drvar, Šipovo, Jajce)",
          "de": "3 Übergänge (Drvar, Šipovo, Jajce) sichern",
          "en": "Secure 3 key river crossings intact"
        },
        "pBuilds": [
          "hq",
          "power",
          "advpower",
          "refinery",
          "barracks",
          "warfactory",
          "radar",
          "depot",
          "airfield"
        ],
        "pUnits": [
          "engineer",
          "engineer",
          "tank_heavy",
          "howitzer"
        ],
        "eBuilds": [
          "hq",
          "power",
          "refinery",
          "warfactory",
          "radar",
          "turret",
          "aabattery"
        ],
        "eUnits": [
          "tank_heavy",
          "howitzer",
          "vbr"
        ],
        "allies": true
      },
      {
        "sub": "15.3",
        "map": "dinara",
        "mode": "counter_battery",
        "name": {
          "hr": "Skretanje na sjever",
          "de": "Schwenk nach Norden",
          "en": "Northward Shift"
        },
        "objText": {
          "hr": "Prebaci oklop i ugasi 3 teške baterije na sjeveru",
          "de": "Panzer verlegen & 3 schwere Batterien zerstören",
          "en": "Shift heavy armor & destroy 3 northern batteries"
        },
        "pBuilds": [
          "hq",
          "power",
          "advpower",
          "refinery",
          "barracks",
          "warfactory",
          "radar",
          "depot",
          "airfield",
          "tech"
        ],
        "pUnits": [
          "howitzer",
          "vbr",
          "jet_fighter",
          "jet_bomber",
          "tank_heavy"
        ],
        "eBuilds": [
          "hq",
          "power",
          "radar",
          "airfield",
          "tech",
          "turret",
          "aabattery"
        ],
        "eUnits": [
          "tank_heavy",
          "howitzer",
          "jet_fighter"
        ],
        "allies": true
      },
      {
        "sub": "15.4",
        "map": "manjaca",
        "mode": "siege_capture",
        "name": {
          "hr": "Mrkonjić i Bočac",
          "de": "Mrkonjić & Bočac",
          "en": "Mrkonjić & Bočac"
        },
        "objText": {
          "hr": "Zauzmi hidroelektranu Bočac (ruši protivničku struju)",
          "de": "Kraftwerk Bočac erobern (Stromausfall)",
          "en": "Capture Bočac Hydro Plant (triggers enemy blackout)"
        },
        "pBuilds": [
          "hq",
          "power",
          "advpower",
          "refinery",
          "barracks",
          "warfactory",
          "radar",
          "depot",
          "airfield",
          "tech"
        ],
        "pUnits": [
          "tank_heavy",
          "commando",
          "jet_bomber",
          "howitzer"
        ],
        "eBuilds": [
          "hq",
          "power",
          "refinery",
          "warfactory",
          "radar",
          "tech",
          "turret",
          "aabattery"
        ],
        "eUnits": [
          "tank_heavy",
          "howitzer",
          "vbr"
        ],
        "allies": true,
        "blackout": true
      },
      {
        "sub": "15.5",
        "map": "manjaca",
        "mode": "grand_offensive",
        "name": {
          "hr": "Pogled na Manjaču",
          "de": "Blick auf Manjača",
          "en": "Overlooking Manjača"
        },
        "objText": {
          "hr": "Zauzmi visove iznad Banje Luke i završi kampanju",
          "de": "Höhen über Banja Luka erobern — Finale",
          "en": "Seize Manjača heights & complete the campaign"
        },
        "pBuilds": [
          "hq",
          "power",
          "advpower",
          "refinery",
          "barracks",
          "warfactory",
          "radar",
          "depot",
          "airfield",
          "tech"
        ],
        "pUnits": [
          "tank_heavy",
          "tank_heavy",
          "tank_heavy",
          "howitzer",
          "vbr",
          "jet_fighter",
          "jet_bomber",
          "heli_attack"
        ],
        "eBuilds": [
          "hq",
          "power",
          "refinery",
          "warfactory",
          "radar",
          "airfield",
          "tech",
          "turret",
          "aabattery"
        ],
        "eUnits": [
          "tank_heavy",
          "howitzer",
          "vbr",
          "jet_bomber",
          "heli_attack"
        ],
        "allies": true
      }
    ]
  }
];

  const SECONDARY = {
    cabins: { hr: 'očisti sporedne kolibe bez alarma', de: 'Hütten ohne Alarm räumen', en: 'clear the side cabins without raising the alarm' },
    infiltration_rescue: { hr: 'izvuci se s najviše 2 izgubljene postrojbe', de: 'höchstens 2 Einheiten verlieren', en: 'lose no more than 2 units' },
    convoy_escort: { hr: 'dovedi sva vozila kolone na cilj', de: 'alle Konvoifahrzeuge ans Ziel bringen', en: 'get every convoy vehicle through' },
    capture_zones: { hr: 'na kraju drži sve točke', de: 'am Ende alle Punkte halten', en: 'hold all points at the end' },
    siege_capture: { hr: 'zauzmi uz najviše 5 izgubljenih postrojbi', de: 'höchstens 5 Einheiten verlieren', en: 'capture with no more than 5 losses' },
    bridgehead_assault: { hr: 'osiguraj mostobran uz najviše 6 gubitaka', de: 'höchstens 6 Verluste', en: 'no more than 6 losses' },
    counter_battery: { hr: 'uništi baterije uz najviše 4 gubitka', de: 'höchstens 4 Verluste', en: 'no more than 4 losses' },
    hero_defense: { hr: 'obrani se uz najviše 10 gubitaka', de: 'höchstens 10 Verluste', en: 'no more than 10 losses' },
    grand_offensive: { hr: 'pobijedi uz najviše 12 gubitaka', de: 'höchstens 12 Verluste', en: 'no more than 12 losses' }
  };
  function secondary(s, lang, label) {
    const key = s.scriptId ? (['op1_1', 'op1_4'].includes(s.scriptId) ? 'cabins' : null) : s.mode;
    return SECONDARY[key] ? ` ${label}: ${SECONDARY[key][lang]}.` : '';
  }

  const ALL = [];
  let seq = 1;
  MAIN_MISSIONS.forEach((mm, mIdx) => {
    mm.subs.forEach((s, sIdx) => {
      const id = seq++;
      const mutators = [];
      if (s.map === 'night') mutators.push('night');
      if (s.map === 'plitvice' || s.map === 'bosnia') mutators.push('fog');
      if (s.map === 'lika' || s.map === 'plitvice') mutators.push('snow');
      const isOp1 = Boolean(s.scriptId);
      ALL.push({
        id,
        code: s.sub,
        scriptId: s.scriptId || null,
        scripted: isOp1,
        directorMode: isOp1 ? null : s.mode,
        noBase: Boolean(s.noBase || s.pBuilds.length === 0),
        noWaves: isOp1 || ['infiltration_rescue', 'convoy_escort', 'counter_battery'].includes(s.mode),
        limitedAmmo: Boolean(s.limitedAmmo),
        allies: Boolean(s.allies),
        blackout: Boolean(s.blackout),
        waves: s.waves || 3,
        year: mm.year,
        mainIndex: mm.code,
        subIndex: sIdx + 1,
        style: mm.style,
        archetype: mm.archetype,
        supportPower: mm.supportPower,
        secondaryObj: mm.secondaryObj,
        faction: 'hv',
        enemyFaction: 'sv',
        map: s.map || mm.map,
        objType: s.mode,
        objText: s.objText,
        surviveSec: s.surviveSec || 0,
        credits: s.noBase ? 0 : Math.round(mm.baseCredits * (0.88 + sIdx * 0.08)),
        aiAggro: +(mm.aiAggro * (1 + mIdx * 0.03 + sIdx * 0.02)).toFixed(2),
        mutators,
        aiDoctrine: mm.archetype,
        pBuilds: s.pBuilds.slice(),
        pUnits: s.pUnits.slice(),
        eBuilds: s.eBuilds.slice(),
        eUnits: s.eUnits.slice(),
        title: {
          hr: `${s.sub} ${s.name.hr}`,
          de: `${s.sub} ${s.name.de}`,
          en: `${s.sub} ${s.name.en}`
        },
        groupTitle: mm.title,
        groupType: mm.type,
        desc: {
          hr: `${mm.year}. — ${mm.title.hr}. ${s.objText.hr}.${secondary(s, 'hr', 'Sekundarni cilj (medalja)')}`,
          de: `${mm.year} — ${mm.title.de}. ${s.objText.de}.${secondary(s, 'de', 'Nebenziel (Medaille)')}`,
          en: `${mm.year} — ${mm.title.en}. ${s.objText.en}.${secondary(s, 'en', 'Secondary goal (medal)')}`
        }
      });
    });
  });

  const DIFF_BALANCE = {
    easy:      { pCreditMult: 1.00, eCreditMult: 0.72, eAggroMult: 0.82, eBuildCap: 0.80, eUnitMult: 0.85, waveIntervalMult: 1.25, aiTickMult: 1.30, aiIncome: 80 },
    medium:    { pCreditMult: 0.78, eCreditMult: 1.02, eAggroMult: 1.02, eBuildCap: 1.00, eUnitMult: 1.12, waveIntervalMult: 1.00, aiTickMult: 1.00, aiIncome: 115 },
    hard:      { pCreditMult: 0.60, eCreditMult: 1.32, eAggroMult: 1.22, eBuildCap: 1.00, eUnitMult: 1.40, waveIntervalMult: 0.80, aiTickMult: 0.80, aiIncome: 160 },
    brutal:    { pCreditMult: 0.48, eCreditMult: 1.62, eAggroMult: 1.42, eBuildCap: 1.00, eUnitMult: 1.70, waveIntervalMult: 0.64, aiTickMult: 0.64, aiIncome: 215 },
    hell:      { pCreditMult: 0.38, eCreditMult: 1.95, eAggroMult: 1.65, eBuildCap: 1.00, eUnitMult: 2.00, waveIntervalMult: 0.52, aiTickMult: 0.52, aiIncome: 275 },
    nightmare: { pCreditMult: 0.30, eCreditMult: 2.35, eAggroMult: 1.90, eBuildCap: 1.00, eUnitMult: 2.35, waveIntervalMult: 0.42, aiTickMult: 0.42, aiIncome: 350 }
  };


  const EPOCH_ROSTER = {
    1: {
      hr: 'Slobodno: izvidnik, ATJ Lučko, snajper, sanitet, policija/APC (1991. početak)',
      de: 'Frei: Aufklärer, Kommando, Scharfschütze, Sanitäter, APC (1991 Start)',
      en: 'Free: scout, commando, sniper, medic, APC (1991 start)'
    },
    2: {
      hr: 'Novo otključano: ZNG pješadija, AT bacači, bunkeri, zaplijenjeni oklop, PZO pješadija',
      de: 'Neu frei: Infanterie, Panzerabwehr, Bunker, Beutepanzer, Flak-Infanterie',
      en: 'Newly unlocked: infantry, AT squads, bunkers, captured armor, AA infantry'
    },
    3: {
      hr: 'Novo otključano: srednji/teški tenkovi, VBR, PZO vozila, izviđački/napadni helikopteri, lovci',
      de: 'Neu frei: Kampfpanzer, Raketenwerfer, Flak-Fahrzeuge, Hubschrauber, Jäger',
      en: 'Newly unlocked: MBT/heavy tanks, MLRS, AA vehicles, helicopters, fighters'
    },
    4: {
      hr: 'Novo otključano: zimska logistika, skladišta, saveznička HVO potpora, pojačani oklop',
      de: 'Neu frei: Winterlogistik, Depots, HVO-Unterstützung, verstärkter Panzer',
      en: 'Newly unlocked: winter logistics, depots, HVO support, reinforced armor'
    },
    5: {
      hr: 'Novo otključano: haubice, bombarderi, koalicijske snage HV/HVO/ARBiH, puni blitz roster',
      de: 'Neu frei: Haubitzen, Bomber, Koalitionskräfte, voller Blitz-Roster',
      en: 'Newly unlocked: howitzers, bombers, coalition forces, full blitz roster'
    },
    6: {
      hr: 'Novo otključano: NATO standard (Patria, PzH 2000, Kiowa, Black Hawk, Rafale, UAV)',
      de: 'Neu frei: NATO-Standard (Patria, PzH 2000, Kiowa, Black Hawk, Rafale, UAV)',
      en: 'Newly unlocked: NATO standard (Patria, PzH 2000, Kiowa, Black Hawk, Rafale, UAV)'
    }
  };

  function getEpochForMissionId(missionId) {
    const m = ALL.find(x => x.id === Number(missionId));
    const op = m ? m.mainIndex : Math.ceil(Number(missionId) / 5);
    if (op <= 2) return 1;
    if (op <= 6) return 2;
    if (op <= 10) return 3;
    if (op <= 11) return 4;
    if (op <= 15) return 5;
    return 6;
  }

  function getEpochRoster(epochId, lang = 'hr') {
    const e = EPOCH_ROSTER[Number(epochId)] || EPOCH_ROSTER[1];
    return e[lang] || e.hr;
  }

  function isUnlocked(missionId, progressMap = {}) {
    const id = Number(missionId);
    if (!id || id < 1) return false;
    if (id === 1) return true;
    // Misije idu redom i preko operacija; već odigrane ostaju otvorene
    return (progressMap[id] || 0) > 0 || (progressMap[id - 1] || 0) > 0;
  }


  function forDifficulty(mission, diff = 'easy') {
    const cfg = DIFF_BALANCE[diff] || DIFF_BALANCE.easy;
    return {
      ...mission,
      difficulty: diff,
      credits: mission.noBase ? 0 : Math.round(mission.credits * cfg.pCreditMult),
      aiAggro: +(mission.aiAggro * cfg.eAggroMult).toFixed(2),
      eCreditMult: cfg.eCreditMult,
      waveIntervalMult: cfg.waveIntervalMult,
      aiTickMult: cfg.aiTickMult,
      aiIncome: cfg.aiIncome,
      isStealth: mission.noBase
    };
  }

  return {
    MAIN_MISSIONS,
    ALL,
    DIFF_BALANCE,
    EPOCH_ROSTER,
    getEpochForMissionId,
    getEpochRoster,
    isUnlocked,
    forDifficulty,
    getById(id) { return ALL.find(m => m.id === Number(id)) || ALL[0]; },
    getByFaction(faction) { return faction === 'sv' ? [] : ALL.slice(); },
    getObjText(mission, lang = 'hr') {
      if (mission && mission.objText) return mission.objText[lang] || mission.objText.hr;
      return '';
    }
  };
})();
