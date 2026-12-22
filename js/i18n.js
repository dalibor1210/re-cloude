// Domovinski rat — 3D RTS. © 2026 Dalibor Grakalic. Sva prava pridržana. Vidi LICENSE.
window.RTS = window.RTS || {};

window.RTS.I18N = {
  lang: localStorage.getItem('rts_lang') || 'hr',

  dict: {
    hr: {
      gameTitle: "DOMOVINSKI RAT — 3D RTS",
      gameSubtitle: "Gardijske brigade • Aerodrom i zrakoplovstvo • 50 misija",
      tabCampaign: "KAMPANJA (50)",
      tabSkirmish: "BRZA BITKA",
      tabSaves: "SPREMLJENO",
      factionHV: "Hrvatska vojska (1–25)",
      factionSV: "SV / JNA (26–50)",
      diffEasy: "Lako",
      diffMedium: "Srednje",
      diffHard: "Teško",
      lblFaction: "Strana:",
      lblDifficulty: "Težina AI:",
      lblResources: "Početni resursi:",
      lblMap: "Karta / Pejsaž:",
      lblFog: "Magla rata:",
      lblObjective: "Cilj:",
      lblUnits: "Ključne snage:",
      fogEnabled: "Uključeno",
      btnStartBattle: "POKRENI BITKU",
      btnExport: "📋 Kopiraj JSON",
      btnImport: "📥 Uvezi JSON",
      btnBack: "Natrag",
      btnLaunch: "KRENI U MISIJU",
      btnClose: "Zatvori",
      btnMenu: "Izbornik",
      btnNextMission: "Sljedeća misija",
      saveTitle: "Špajhapunkti (Spremi / Učitaj)",
      catBuild: "ZGRADE",
      catDef: "OBRANA",
      catInf: "PJEŠADIJA",
      catVeh: "OKLOP",
      catAir: "ZRAK",
      catSup: "POTPORA",
      needReq: "Traži:",
      lowPower: "NISKA STRUJA!",
      noCredits: "Nedovoljno kredita!",
      noAirPad: "Nema slobodne piste na Aerodromu!",
      buildReady: "Gradnja završena.",
      unitReady: "Postrojba spremna.",
      airReady: "Zrakoplov spreman na pisti.",
      underAttack: "Baza je pod napadom!",
      victory: "POBJEDA!",
      defeat: "PORAZ!",
      savedOk: "Napredak spremljen!",
      loadedOk: "Napredak učitan!"
    },
    de: {
      gameTitle: "DOMOVINSKI RAT — 3D RTS",
      gameSubtitle: "Gardebrigaden • Flugplatz & Luftwaffe • 50 Missionen",
      tabCampaign: "KAMPAGNE (50)",
      tabSkirmish: "GEFECHT",
      tabSaves: "SPEICHERPUNKTE",
      factionHV: "Kroatische Armee (1–25)",
      factionSV: "SV / JNA (26–50)",
      diffEasy: "Leicht",
      diffMedium: "Mittel",
      diffHard: "Schwer",
      lblFaction: "Fraktion:",
      lblDifficulty: "KI-Stufe:",
      lblResources: "Startressourcen:",
      lblMap: "Karte / Landschaft:",
      lblFog: "Nebel des Krieges:",
      lblObjective: "Ziel:",
      lblUnits: "Einheiten:",
      fogEnabled: "Aktiviert",
      btnStartBattle: "GEFECHT STARTEN",
      btnExport: "📋 JSON kopieren",
      btnImport: "📥 JSON importieren",
      btnBack: "Zurück",
      btnLaunch: "MISSION STARTEN",
      btnClose: "Schließen",
      btnMenu: "Menü",
      btnNextMission: "Nächste Mission",
      saveTitle: "Speicherpunkte (Speichern / Laden)",
      catBuild: "BAUEN",
      catDef: "ABWEHR",
      catInf: "INFANTERIE",
      catVeh: "PANZER",
      catAir: "LUFT",
      catSup: "SUPPORT",
      needReq: "Benötigt:",
      lowPower: "WENIG ENERGIE!",
      noCredits: "Nicht genug Credits!",
      noAirPad: "Kein freier Hangar am Flugplatz!",
      buildReady: "Konstruktion abgeschlossen.",
      unitReady: "Einheit bereit.",
      airReady: "Flugzeug startklar.",
      underAttack: "Unsere Basis wird angegriffen!",
      victory: "SIEG!",
      defeat: "NIEDERLAGE!",
      savedOk: "Spielstand gespeichert!",
      loadedOk: "Spielstand geladen!"
    },
    en: {
      gameTitle: "DOMOVINSKI RAT — 3D RTS",
      gameSubtitle: "Guard Brigades • Airfield & Air Force • 50 Missions",
      tabCampaign: "CAMPAIGN (50)",
      tabSkirmish: "SKIRMISH",
      tabSaves: "SAVES",
      factionHV: "Croatian Army (1–25)",
      factionSV: "SV / JNA (26–50)",
      diffEasy: "Easy",
      diffMedium: "Medium",
      diffHard: "Hard",
      lblFaction: "Faction:",
      lblDifficulty: "AI Difficulty:",
      lblResources: "Starting Credits:",
      lblMap: "Map / Terrain:",
      lblFog: "Fog of War:",
      lblObjective: "Objective:",
      lblUnits: "Key Forces:",
      fogEnabled: "Enabled",
      btnStartBattle: "START BATTLE",
      btnExport: "📋 Copy JSON",
      btnImport: "📥 Import JSON",
      btnBack: "Back",
      btnLaunch: "LAUNCH MISSION",
      btnClose: "Close",
      btnMenu: "Menu",
      btnNextMission: "Next Mission",
      saveTitle: "Checkpoints (Save / Load)",
      catBuild: "BASE",
      catDef: "DEFENSE",
      catInf: "INFANTRY",
      catVeh: "ARMOR",
      catAir: "AIR",
      catSup: "SUPPORT",
      needReq: "Needs:",
      lowPower: "LOW POWER!",
      noCredits: "Insufficient funds!",
      noAirPad: "No free Airfield pad!",
      buildReady: "Construction complete.",
      unitReady: "Unit ready.",
      airReady: "Aircraft ready on runway.",
      underAttack: "Base under attack!",
      victory: "VICTORY!",
      defeat: "DEFEAT!",
      savedOk: "Progress saved!",
      loadedOk: "Progress loaded!"
    }
  },

  t(key) {
    const d = this.dict[this.lang] || this.dict.hr;
    return d[key] || this.dict.hr[key] || key;
  },

  setLang(lang) {
    if (!this.dict[lang]) return;
    this.lang = lang;
    localStorage.setItem('rts_lang', lang);
    this.applyDOM();
  },

  applyDOM() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
      el.textContent = this.t(el.getAttribute('data-i18n'));
    });
    document.querySelectorAll('.lang-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.lang === this.lang);
    });
  },

  voiceLocale() {
    return this.lang === 'de' ? 'de-DE' : this.lang === 'en' ? 'en-US' : 'hr-HR';
  }
};
