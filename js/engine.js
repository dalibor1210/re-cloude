// Domovinski rat — 3D RTS. © 2026 Dalibor Grakalic. Sva prava pridržana. Vidi LICENSE.
window.RTS = window.RTS || {};

window.RTS.ENGINE = (() => {
  const DATA = window.RTS.DATA;
  const I18N = window.RTS.I18N;
  const AUDIO = window.RTS.AUDIO;
  const MAPS = window.RTS.MAPS;
  const MODELS = window.RTS.MODELS3D;
  const AIR = window.RTS.AIRFORCE;
  const MISSIONS = window.RTS.MISSIONS;
  const TECH = window.RTS.TECH;

  const SAVE_KEY = 'rts_saves_v1';
  const PROG_KEY = 'rts_progress_v1';
  const FOG_N = 56;

  const ROLE_HINTS = {
    // Pješadija
    rifle:      { hr: 'Protiv pješadije • Ulazi u kuće',       en: 'Anti-infantry • Can garrison',      de: 'Gegen Infanterie • Besetzt Häuser' },
    at:         { hr: 'Protiv tenkova i oklopa',               en: 'Anti-tank & armor',                 de: 'Gegen Panzer & Fahrzeuge' },
    aa_inf:     { hr: 'PZO • Ruši helikoptere i avione',       en: 'AA • Shoots down aircraft',         de: 'Flak • Gegen Luftziele' },
    sniper:     { hr: 'Dalekometni • Protiv pješadije',        en: 'Long-range anti-infantry',          de: 'Scharfschütze • Gegen Infanterie' },
    flamer:     { hr: 'Čisti pješadiju i zgrade',              en: 'Clears infantry & buildings',       de: 'Stark gegen Infanterie & Gebäude' },
    medic:      { hr: 'Liječi obližnju pješadiju',             en: 'Heals nearby infantry',             de: 'Heilt nahe Infanterie' },
    engineer:   { hr: 'Zauzima zgrade i bušotine',             en: 'Captures buildings & oil wells',    de: 'Erobert Gebäude & Ölquellen' },
    commando:   { hr: 'Specijalac • Brzi prepadi i zgrade',    en: 'Commando • Raids & structures',     de: 'Kommando • Überfälle & Gebäude' },
    // Vozila
    harvester:  { hr: 'Skuplja rudu za kredite',               en: 'Harvests ore for credits',          de: 'Sammelt Erz für Kredite' },
    scout:      { hr: 'Brzo izviđanje • Protiv pješadije',     en: 'Fast recon • Anti-infantry',        de: 'Schnelle Aufklärung • Infanterie' },
    apc:        { hr: 'Oklopnjak • Protiv pješadije',          en: 'APC • Anti-infantry support',       de: 'Schützenpanzer • Gegen Infanterie' },
    aa_veh:     { hr: 'Mobilni PZO • Ruši avione',             en: 'Mobile AA • Anti-aircraft',         de: 'Mobile Flak • Gegen Flugzeuge' },
    tank_med:   { hr: 'Svestrani tenk • Protiv vozila',        en: 'Versatile tank • Anti-armor',       de: 'Kampfpanzer • Gegen Fahrzeuge' },
    tank_heavy: { hr: 'Teški proboj • Tenkovi i baze',         en: 'Heavy armor • Tanks & bases',       de: 'Schwerer Panzer • Panzer & Basen' },
    vbr:        { hr: 'Raketni bacač • Veliko područje',       en: 'Rocket artillery • Area splash',    de: 'Raketenwerfer • Flächenschaden' },
    howitzer:   { hr: 'Dalekometno topništvo • Ruši baze',     en: 'Long-range artillery • Anti-base',  de: 'Artillerie • Gegen Basen' },
    // Zrakoplovstvo
    heli_scout: { hr: 'Izviđački heli • Brza potpora',         en: 'Recon heli • Fast support',         de: 'Aufklärungsheli • Schnelle Hilfe' },
    heli_attack:{ hr: 'Jurišni heli • Protiv oklopa',          en: 'Attack heli • Anti-armor',          de: 'Kampfheli • Gegen Panzer' },
    jet_fighter:{ hr: 'Lovac • Ruši neprijateljske avione',    en: 'Fighter • Air superiority',         de: 'Jäger • Lufthoheit' },
    patria:     { hr: 'NATO 8×8 oklopnjak • Brz i svestran',      en: 'NATO 8x8 IFV • Fast & versatile',       de: 'NATO 8x8 Radpanzer • Schnell' },
    pzh2000:    { hr: 'NATO 155mm haubica • Ogroman domet',       en: 'NATO 155mm SPG • Extreme range',        de: 'NATO 155mm Haubitze • Fernkampf' },
    kiowa:      { hr: 'NATO izviđački/PO heli • Veliki vidokrug', en: 'NATO recon/AT heli • High vision',      de: 'NATO Aufklärungs-/Kampfheli' },
    blackhawk:  { hr: 'NATO taktički heli • Snažna potpora',      en: 'NATO tactical heli • Heavy support',    de: 'NATO Mehrzweckheli • Unterstützung' },
    rafale:     { hr: 'NATO lovac-bombarder • Zračna nadmoć',     en: 'NATO multirole jet • Air dominance',    de: 'NATO Mehrzweckjäger • Lufthoheit' },
    uav_drone:  { hr: 'NATO UAV dron • Ogromna vidljivost',       en: 'NATO UAV drone • Huge sight radius',    de: 'NATO UAV Drohne • Aufklärung' },
    jet_bomber: { hr: 'Bombarder • Teški udari po bazama',     en: 'Bomber • Heavy base strikes',       de: 'Bomber • Schwere Basisschläge' },
    // Zgrade
    hq:         { hr: 'Glavna baza • Omogućuje gradnju',       en: 'Main base • Enables building',      de: 'Hauptbasis • Ermöglicht Bau' },
    power:      { hr: 'Proizvodi struju za bazu',              en: 'Generates base power',              de: 'Erzeugt Strom für die Basis' },
    advpower:   { hr: 'Veliki izvor struje',                   en: 'High-output power plant',           de: 'Großkraftwerk' },
    refinery:   { hr: 'Prerađuje rudu (+ kamion)',             en: 'Refines ore (+ harvester)',         de: 'Verarbeitet Erz (+ Sammler)' },
    barracks:   { hr: 'Obučava pješadiju',                     en: 'Trains infantry units',             de: 'Bildet Infanterie aus' },
    warfactory: { hr: 'Proizvodi vozila i tenkove',            en: 'Produces vehicles & tanks',         de: 'Produziert Fahrzeuge & Panzer' },
    radar:      { hr: 'Otkriva kartu i potporu',               en: 'Reveals map & supports',            de: 'Deckt Karte & Hilfe auf' },
    depot:      { hr: 'Popravlja vozila • Teški oklop',        en: 'Repairs vehicles • Heavy armor',    de: 'Repariert Fahrzeuge' },
    airfield:   { hr: 'Pista za helikoptere i avione',         en: 'Pad for helis & jets',              de: 'Flugplatz für Luftwaffe' },
    tech:       { hr: 'Najjače jedinice (+20% rude)',          en: 'Top-tier units (+20% ore)',         de: 'Hightech-Einheiten (+20% Erz)' },
    bunker:     { hr: 'Obrana protiv pješadije',               en: 'Anti-infantry defense',             de: 'Abwehr gegen Infanterie' },
    aabattery:  { hr: 'PZO obrana protiv aviona',              en: 'Anti-aircraft defense',             de: 'Flak gegen Flugzeuge' },
    turret:     { hr: 'Teški top protiv tenkova',              en: 'Heavy anti-tank turret',            de: 'Schweres Geschütz gegen Panzer' },
    // Potpore
    artillery:  { hr: 'Topnički udar po označenoj zoni',       en: 'Artillery barrage on target',       de: 'Artillerieschlag auf Ziel' },
    airstrike:  { hr: 'Zračni udar bombardera',                en: 'Bomber airstrike',                  de: 'Luftschlag' },
    paratroops: { hr: 'Spušta padobrance na lokaciju',         en: 'Drops paratroopers on target',      de: 'Fallschirmjäger absetzen' },
    recon:      { hr: 'Otkriva skriveni dio karte',            en: 'Reveals hidden map area',           de: 'Deckt Kartenbereich auf' }
  };

  const E = {
    scene: null,
    camera: null,
    renderer: null,
    sunLight: null,
    ambLight: null,
    raycaster: new THREE.Raycaster(),
    map: null,

    running: false,
    paused: false,
    time: 0,
    lastFrame: 0,
    autosaveTimer: 0,
    nextId: 1,

    mode: 'skirmish', // 'campaign' | 'skirmish'
    mission: null,
    mapId: 'slavonia',
    difficulty: 'easy',
    diffCfg: (DATA.DIFFICULTY && DATA.DIFFICULTY.easy) || { bonusCr: 0, playerHpMult: 1, aiDmg: 1, aiBuildMult: 1, aiGraceSec: 14, oreMult: 1 },
    playerFaction: 'hv',
    enemyFaction: 'sv',
    fogEnabled: true,

    credits: { hv: 6000, sv: 6000 },
    power: { hv: { gen: 0, use: 0 }, sv: { gen: 0, use: 0 } },
    supportCd: { hv: {}, sv: {} },

    buildings: [],
    units: [],
    projectiles: [],
    effects: [],
    crates: [],
    selected: [],
    selectedHouse: null,

    // UI / alati
    activeCat: 'building',
    placingType: null,
    placeGhost: null,
    supportAim: null,
    toolMode: null, // 'repair' | 'sell' | null
    boxMode: false,

    // Kamera
    camTarget: new THREE.Vector3(-60, 0, 60),
    camDist: 72,
    camAngle: Math.PI * 0.25,
    camPitch: 0.78,
    keys: {},

    // Pointer / Touch
    pointerDown: false,
    dragKind: null, // 'pan' | 'box'
    pStart: { x: 0, y: 0 },
    pLast: { x: 0, y: 0 },
    pinchDist: 0,

    // Fog of war (0 = neistraženo, 1 = istraženo, 2 = trenutno vidljivo)
    fogGrid: new Uint8Array(FOG_N * FOG_N),
    fogTimer: 0,

    // AI tajmeri
    aiTimer: 0,
    aiWaveTimer: 0,
    crateTimer: 28,
    oilTimer: 0,
    stats: { kills: 0, lost: 0, built: 0 },
    surviveLeft: 0,
    endShown: false,
    eventTimer: 26,
    eventCount: 0,
    aiPatrolTimer: 12,
    gameSpeed: 1,
    extractZone: null,
    extractProgress: 0,
    extractSquadSpawned: false,
    missionProps: [],
    landProps: [],
    convoyTrucks: [],
    scriptState: null,
    dirState: null,
    aiBrain: null,

    // Menu state
    menuCampFaction: 'hv',
    menuCampDiff: (() => { try { return localStorage.getItem('rts_diff') || 'easy'; } catch (_) { return 'easy'; } })(),
    menuSkFaction: 'hv',
    menuSkDiff: 'easy',
    menuSkRes: 6000,
    briefingMission: null,
    expandedOps: { 1: true },
    techSelectedEpoch: 1,
    battleEpoch: 1,
    capturedArmorUnlocked: false,
    doctrineCd: {},
    activeBuffs: { evac: 0, hold: 0, raid: 0, pincer: 0, morale: 0 },

    init() {
      if (TECH && TECH.registerEpoch6Units) TECH.registerEpoch6Units();
      window.RTS.ENGINE_REF = this;
      this._initThree();
      if (window.RTS.GFX) window.RTS.GFX.init(this);
      this._initMenuUI();
      this._initHudUI();
      this._initInput();
      I18N.applyDOM();
      this.renderMissionList();
      this.renderSaveSlots('save-slots-menu', false);
      this.lastFrame = performance.now();
      requestAnimationFrame(t => this._loop(t));
    },

    // =========================================================
    // THREE.JS INICIJALIZACIJA
    // =========================================================
    _initThree() {
      const canvas = document.getElementById('game-canvas');
      this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.setSize(window.innerWidth, window.innerHeight);
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      if (THREE.ACESFilmicToneMapping !== undefined) {
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.18;
      }
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      if (THREE.ACESFilmicToneMapping !== undefined) {
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.12;
      }

      this.scene = new THREE.Scene();
      this.scene.background = new THREE.Color(0x0b1015);

      this.camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 1, 520);

      this.ambLight = new THREE.HemisphereLight(0xdbeeff, 0x3b4d32, 0.6);
      this.scene.add(this.ambLight);

      this.sunLight = new THREE.DirectionalLight(0xfff5e0, 1.15);
      this.sunLight.position.set(75, 110, 55);
      this.sunLight.castShadow = true;
      this.sunLight.shadow.mapSize.set(2048, 2048);
      const d = 120;
      this.sunLight.shadow.camera.left = -d;
      this.sunLight.shadow.camera.right = d;
      this.sunLight.shadow.camera.top = d;
      this.sunLight.shadow.camera.bottom = -d;
      this.sunLight.shadow.camera.near = 10;
      this.sunLight.shadow.camera.far = 280;
      this.scene.add(this.sunLight);

      window.addEventListener('resize', () => {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
      });
    },

    // Ponašanje AI-a za svaku od 6 razina (prije su Brutalno/Pakao/Noćna mora dobivale vrijednosti kao Lako)
    _ai() {
      const i = Math.max(0, ['easy', 'medium', 'hard', 'brutal', 'hell', 'nightmare'].indexOf(this.difficulty));
      const T = {
        maxDef: [1, 2, 3, 3, 4, 4], cap: [16, 26, 36, 42, 48, 56], stealthCap: [4, 5, 7, 8, 9, 10],
        microCd: [2.6, 1.5, 1.2, 1.0, 0.8, 0.7], minGroup: [4, 5, 6, 6, 7, 7], strikeCd: [36, 24, 18, 16, 14, 12],
        harass: [0, 58, 42, 36, 30, 26], pincer: [0, 44, 32, 28, 24, 22], patrol: [30, 22, 16, 14, 12, 10],
        interval: [68, 48, 35, 30, 27, 24], survive: [90, 70, 55, 48, 42, 38], minWave: [40, 30, 28, 24, 22, 20],
        waveCount: [2, 3, 5, 6, 7, 8], share: [0.5, 0.72, 0.85, 0.9, 0.95, 0.95], artCd: [0, 130, 115, 90, 75, 60],
        raid: [1, 2, 3, 4, 5, 6], eventIvl: [46, 42, 32, 30, 28, 26], survEvent: [70, 70, 55, 52, 50, 46],
        supply: [750, 450, 450, 350, 300, 250], grace: [60, 40, 28, 22, 18, 14], sight: [24, 28, 32, 34, 36, 38],
        repair: [0, 4, 7, 9, 11, 14], rally: [0, 9, 9, 8, 7, 6],
        ceil: [20, 30, 40, 46, 52, 60]
      };
      const o = { level: i };
      Object.keys(T).forEach(k => { o[k] = T[k][i]; });
      return o;
    },

    _enemyHpMult() {
      return ({ easy: 0.85, medium: 1.0, hard: 1.15, brutal: 1.3, hell: 1.45, nightmare: 1.6 })[this.difficulty] * 0.75 || 0.75;
    },

    _getDiffCfg(diff) {
      const base = (DATA.DIFFICULTY && DATA.DIFFICULTY[diff]) || (DATA.DIFFICULTY && DATA.DIFFICULTY.hard) || {
        bonusCr: 0, playerHpMult: 1, aiDmg: 1, aiBuildMult: 1, aiGraceSec: 14, oreMult: 1
      };
      const extra = {
        easy:      { bonusCr: 400,   playerHpMult: 1.15, aiDmg: 0.80, aiBuildMult: 1.25, aiGraceSec: 16, oreMult: 0.72 },
        medium:    { bonusCr: 0,     playerHpMult: 1.00, aiDmg: 1.05, aiBuildMult: 1.00, aiGraceSec: 14, oreMult: 0.55 },
        hard:      { bonusCr: -400,  playerHpMult: 0.90, aiDmg: 1.30, aiBuildMult: 0.80, aiGraceSec: 12, oreMult: 0.42 },
        brutal:    { bonusCr: -800,  playerHpMult: 0.82, aiDmg: 1.60, aiBuildMult: 0.65, aiGraceSec: 10, oreMult: 0.34 },
        hell:      { bonusCr: -1200, playerHpMult: 0.75, aiDmg: 1.95, aiBuildMult: 0.52, aiGraceSec: 8,  oreMult: 0.28 },
        nightmare: { bonusCr: -1500, playerHpMult: 0.68, aiDmg: 2.35, aiBuildMult: 0.40, aiGraceSec: 6,  oreMult: 0.24 }
      };
      const cfg = Object.assign({}, base, extra[diff] || {});
      cfg.aiDmg *= 0.75;
      return cfg;
    },

    _ext(key, fallback = '') {
      const lang = I18N.lang || 'hr';
      const extra = window.RTS.I18N_EXTRA;
      if (extra && extra[lang] && extra[lang][key] !== undefined) return extra[lang][key];
      return fallback;
    },

    _discard(obj) {
      if (!obj) return;
      if (obj.parent) obj.parent.remove(obj);
      if (!obj.traverse) return;
      obj.traverse(o => {
        if (o.geometry && o.geometry.dispose && !o.isSprite) o.geometry.dispose();
        (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => {
          if (m && m.dispose && !(m.userData && m.userData.shared)) m.dispose();
        });
      });
    },

    // Odgoda u vremenu igre (poštuje pauzu i brzinu)
    later(sec, fn) {
      (this.timers || (this.timers = [])).push({ t: sec, fn });
    },

    _updateTimers(dt) {
      if (!this.timers || !this.timers.length) return;
      const due = [];
      this.timers = this.timers.filter(tm => ((tm.t -= dt) > 0 ? true : (due.push(tm), false)));
      due.forEach(tm => tm.fn());
    },

    _buildSpatial() {
      const g = this._spatial = new Map();
      for (const u of this.units) {
        if (u.dead || u.garrisonedIn) continue;
        const k = Math.floor(u.x / 20) * 1000 + Math.floor(u.z / 20);
        let c = g.get(k);
        if (!c) g.set(k, c = []);
        c.push(u);
      }
    },

    _unitsNear(x, z, r) {
      if (!this._spatial) return this.units;
      const out = [], pad = r + 3;
      for (let cx = Math.floor((x - pad) / 20); cx <= Math.floor((x + pad) / 20); cx++)
        for (let cz = Math.floor((z - pad) / 20); cz <= Math.floor((z + pad) / 20); cz++) {
          const c = this._spatial.get(cx * 1000 + cz);
          if (c) for (const u of c) out.push(u);
        }
      return out;
    },

    getHeight(x, z) {
      return this.map ? this.map.getHeight(x, z) : 0;
    },

    getDisplayUnitName(def, faction, lang = I18N.lang) {
      if (TECH && faction === 'hv' && lang === 'hr') {
        const ev = TECH.getUnitEvolution(def.id, this.battleEpoch, faction);
        if (ev && ev.name) return ev.name;
      }
      return DATA.getUnitName(def, faction, lang);
    },



    // =========================================================
    // IZBORNICI, KAMPANJA I BRIFING
    // =========================================================
    _initMenuUI() {
      // Jezici
      document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          AUDIO.playSfx('click');
          I18N.setLang(btn.dataset.lang);
          I18N.applyDOM();
          this.renderMissionList();
          this._showDiffInfo();
          this.renderTechTree();
          this.renderSaveSlots('save-slots-menu', false);
      this._updateMapSelectNames();
          if (this.running) this.renderBuildGrid();
        });
      });

      // Tabovi glavnog izbornika
      document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          AUDIO.playSfx('click');
          document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
          document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
          btn.classList.add('active');
          const panel = document.getElementById('tab-' + btn.dataset.tab);
          if (panel) panel.classList.add('active');
          if (btn.dataset.tab === 'saves') this.renderSaveSlots('save-slots-menu', false);
          if (btn.dataset.tab === 'tech') this.renderTechTree();
        });
      });

      // Kampanja: strana & težina
      this._bindSegGroup('#camp-faction-group', 'faction', val => {
        this.menuCampFaction = val;
        this.renderMissionList();
      });
      this._bindSegGroup('#camp-diff-group', 'diff', val => {
        this.menuCampDiff = val;
        try { localStorage.setItem('rts_diff', val); } catch (_) {}
        this._showDiffInfo();
      });
      document.querySelectorAll('#camp-diff-group .seg-btn').forEach(b => b.classList.toggle('active', b.dataset.diff === this.menuCampDiff));
      this._showDiffInfo();

      // Brza bitka postavke
      this._bindSegGroup('#sk-faction', 'val', val => { this.menuSkFaction = val; });
      this._bindSegGroup('#sk-diff', 'val', val => { this.menuSkDiff = val; });
      this._bindSegGroup('#sk-res', 'val', val => { this.menuSkRes = Number(val); });

      document.getElementById('btn-start-skirmish').addEventListener('click', () => {
        AUDIO.init();
        AUDIO.playSfx('click');
        const mapId = document.getElementById('sk-map').value;
        const fog = document.getElementById('sk-fog').checked;
        this.startSkirmish({
          faction: this.menuSkFaction,
          difficulty: this.menuSkDiff,
          credits: this.menuSkRes,
          mapId,
          fog
        });
      });

      // Brifing
      document.getElementById('btn-br-cancel').addEventListener('click', () => {
        document.getElementById('briefing-modal').classList.add('hidden');
      });
      document.getElementById('btn-br-launch').addEventListener('click', () => {
        AUDIO.init();
        AUDIO.playSfx('click');
        document.getElementById('briefing-modal').classList.add('hidden');
        if (this.briefingMission) {
          this.startMission(this.briefingMission.id, this.menuCampDiff);
        }
      });

      const btnResume = document.getElementById('btn-resume-mission');
      if (btnResume) btnResume.addEventListener('click', () => { AUDIO.playSfx('click'); this.resumeActiveMission(); });
      const btnMenuSave = document.getElementById('btn-menu-quicksave');
      if (btnMenuSave) btnMenuSave.addEventListener('click', () => {
        AUDIO.playSfx('click');
        this.saveToSlot('slot1', false);
        this.updateMenuActiveBanner();
      });
      const btnExpAll = document.getElementById('btn-expand-all');
      if (btnExpAll) btnExpAll.addEventListener('click', () => {
        AUDIO.playSfx('click');
        (MISSIONS.MAIN_MISSIONS || []).forEach(mm => { this.expandedOps[mm.code] = true; });
        this.renderMissionList();
      });
      const btnColAll = document.getElementById('btn-collapse-all');
      if (btnColAll) btnColAll.addEventListener('click', () => {
        AUDIO.playSfx('click');
        this.expandedOps = {};
        this.renderMissionList();
      });
      const btnTechReset = document.getElementById('btn-tech-reset');
      if (btnTechReset) btnTechReset.addEventListener('click', () => {
        if (!TECH) return;
        AUDIO.playSfx('click');
        TECH.resetAll();
        this.renderTechTree();
      });
      const btnQsNow = document.getElementById('btn-quicksave-now');
      if (btnQsNow) btnQsNow.addEventListener('click', () => {
        AUDIO.playSfx('click');
        this.saveToSlot('slot1', false);
        this.updateMenuActiveBanner();
      });

            // Export / Import JSON
      document.getElementById('btn-export-json').addEventListener('click', () => this.exportJSON());
      document.getElementById('btn-import-json').addEventListener('click', () => this.importJSON());
      this._updateMapSelectNames();
    },

    _bindSegGroup(selector, dataAttr, cb) {
      const wrap = document.querySelector(selector);
      if (!wrap) return;
      wrap.querySelectorAll('.seg-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          AUDIO.playSfx('click');
          wrap.querySelectorAll('.seg-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          cb(btn.dataset[dataAttr]);
        });
      });
    },

    _updateMapSelectNames() {
      const sel = document.getElementById('sk-map');
      if (!sel) return;
      const lang = I18N.lang;
      Array.from(sel.options).forEach(opt => {
        const m = MAPS.LIST[opt.value];
        if (m) opt.textContent = m.name[lang] || m.name.hr;
      });
    },

    getProgress() {
      try { return JSON.parse(localStorage.getItem(PROG_KEY) || '{}'); }
      catch (_) { return {}; }
    },

    saveMissionStar(missionId, stars) {
      const prog = this.getProgress();
      prog[missionId] = Math.max(prog[missionId] || 0, stars);
      localStorage.setItem(PROG_KEY, JSON.stringify(prog));
      this.renderMissionList();
    },

    updateMenuActiveBanner() {
      const banner = document.getElementById('menu-active-banner');
      if (!banner) return;
      const hasActive = Boolean(this.mission || this.buildings.length || this.units.length);
      if (!hasActive || this.endShown) {
        banner.classList.add('hidden');
        return;
      }
      const lang = I18N.lang;
      const title = this.mission ? (this.mission.title[lang] || this.mission.title.hr) : 'Brza bitka';
      const obj = this.mission ? MISSIONS.getObjText(this.mission, lang) : 'Uništi neprijateljsku bazu';
      document.getElementById('amb-title').textContent = title;
      document.getElementById('amb-status').textContent = obj;
      banner.classList.remove('hidden');
    },

    resumeActiveMission() {
      if (!this.mission && !this.buildings.length && !this.units.length) return;
      AUDIO.init();
      this.paused = false;
      this.running = !this.endShown;
      this.lastFrame = performance.now();
      document.getElementById('main-menu').classList.add('hidden');
      document.getElementById('save-modal').classList.add('hidden');
      document.getElementById('hud').classList.remove('hidden');
      this.updateHud();
    },

    renderMissionList() {
      const listEl = document.getElementById('mission-list');
      if (!listEl) return;
      const lang = I18N.lang;
      const prog = this.getProgress();
      const ops = MISSIONS.MAIN_MISSIONS || [];

      listEl.innerHTML = '';
      let seqId = 1;
      ops.forEach(mm => {
        const opSubs = mm.subs.map((s, idx) => {
          const id = seqId++;
          return MISSIONS.getById ? MISSIONS.getById(id) : null;
        }).filter(Boolean);

        const opUnlocked = opSubs.some(m => MISSIONS.isUnlocked ? MISSIONS.isUnlocked(m.id, prog) : true);
        const opStars = opSubs.reduce((acc, m) => acc + (prog[m.id] || 0), 0);
        const maxStars = opSubs.length * 3;
        const isOpen = Boolean(this.expandedOps[mm.code]);

        const folder = document.createElement('div');
        folder.className = 'op-folder' + (isOpen ? ' open' : '') + (opUnlocked ? '' : ' locked-op');

        const header = document.createElement('button');
        header.type = 'button';
        header.className = 'op-header';
        header.innerHTML = `
          <div class="op-title-wrap">
            <span class="op-year">${mm.year}. • ${lang === 'hr' ? 'OPERACIJA' : 'OPERATION'} ${mm.code} • ${lang === 'de' ? 'EPOCHE' : lang === 'en' ? 'EPOCH' : 'EPOHA'} ${TECH ? TECH.getEpochForOp(mm.code) : 1}</span>
            <span class="op-title">${mm.title[lang] || mm.title.hr}</span>
          </div>
          <div class="op-meta">
            <span>${opUnlocked ? `⭐ ${opStars}/${maxStars}` : '🔒'}</span>
            <span>${isOpen ? '▾' : '▸'}</span>
          </div>
        `;
        header.addEventListener('click', () => {
          AUDIO.playSfx('click');
          this.expandedOps[mm.code] = !this.expandedOps[mm.code];
          this.renderMissionList();
        });

        const body = document.createElement('div');
        body.className = 'op-body';

        opSubs.forEach(m => {
          const stars = prog[m.id] || 0;
          const unlocked = MISSIONS.isUnlocked ? MISSIONS.isUnlocked(m.id, prog) : true;
          const mapDef = MAPS.LIST[m.map] || MAPS.LIST.slavonia;
          const tile = document.createElement('button');
          tile.className = 'mission-tile' + (unlocked ? '' : ' locked');
          tile.disabled = !unlocked;
          tile.innerHTML = `
            <div class="m-top">
              <span>${m.code || ('#' + String(m.id).padStart(2, '0'))}</span>
              <span>${this._getMedals()[m.id] ? '🎖️ ' : ''}${unlocked ? (stars ? '⭐'.repeat(stars) : '☆☆☆') : '🔒'}</span>
            </div>
            <div class="m-name">${m.title[lang] || m.title.hr}</div>
            <div class="m-map">${(mapDef.name[lang] || mapDef.name.hr).split('(')[0].trim()}</div>
          `;
          tile.addEventListener('click', () => {
            if (!unlocked) return;
            AUDIO.playSfx('click');
            this.openBriefing(m);
          });
          body.appendChild(tile);
        });

        folder.appendChild(header);
        folder.appendChild(body);
        listEl.appendChild(folder);
      });

      this.updateMenuActiveBanner();
    },

    renderTechTree() {
      if (!TECH) return;
      const st = TECH.load();
      const bonuses = TECH.getBonuses(st);
      const curEp = TECH.getCurrentEpoch(st);
      const lang = I18N.lang || 'hr';

      const cpEl = document.getElementById('tech-cp-val');
      if (cpEl) {
        cpEl.textContent = this._ext('techAutoLabel', 'AUTO-PROGRESS');
      }
      const epEl = document.getElementById('tech-epoch-label');
      if (epEl) epEl.textContent = `${this._ext('cpEpochActive', 'Epoch')} ${curEp}`;

      const sumEl = document.getElementById('tech-bonus-summary');
      if (sumEl) {
        const pills = [
          `❤️ +${Math.round((bonuses.hpMult - 1) * 100)}% ${this._ext('cpBonusHp', 'HP')}`,
          `💥 +${Math.round((bonuses.dmgMult - 1) * 100)}% ${this._ext('cpBonusDmg', 'DMG')}`,
          `⚡ +${Math.round((bonuses.speedMult - 1) * 100)}% ${this._ext('cpBonusSpd', 'SPD')}`,
          `💰 +${Math.round((bonuses.oreMult - 1) * 100)}% ${this._ext('cpBonusOre', 'ORE')}`,
          `👁️ +${bonuses.visionBonus} ${this._ext('cpBonusVis', 'VIS')}`
        ];
        if (bonuses.startCrBonus > 0) pills.push(`🏦 +${bonuses.startCrBonus}$ ${this._ext('cpBonusStart', 'START')}`);
        const rosterTxt = (MISSIONS && MISSIONS.getEpochRoster) ? MISSIONS.getEpochRoster(this.techSelectedEpoch || curEp, lang) : '';
        sumEl.innerHTML = pills.map(p => `<span class="tech-bonus-pill">${p}</span>`).join('')
          + (rosterTxt ? `<div class="tech-roster-note" style="margin-top:6px;font-size:0.78rem;opacity:0.92;">${rosterTxt}</div>` : '');
      }

      const pillsWrap = document.getElementById('tech-epoch-pills');
      if (pillsWrap) {
        pillsWrap.innerHTML = '';
        TECH.EPOCHS.forEach(ep => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'tech-ep-btn' + (this.techSelectedEpoch === ep.id ? ' active' : '');
          b.textContent = `${ep.code} (${ep.id})`;
          b.addEventListener('click', () => {
            AUDIO.playSfx('click');
            this.techSelectedEpoch = ep.id;
            this.renderTechTree();
          });
          pillsWrap.appendChild(b);
        });
      }

      const listEl = document.getElementById('tech-node-list');
      if (!listEl) return;
      listEl.innerHTML = '';
      const nodes = TECH.NODES.filter(n => n.epoch === this.techSelectedEpoch);
      nodes.forEach(n => {
        const isUnl = TECH.isUnlocked(n.id, st);
        const canBuy = TECH.canUnlock(n.id, st);
        const card = document.createElement('div');
        card.className = 'tech-node-card ' + (isUnl ? 'unlocked' : canBuy ? 'available' : 'locked');

        const missingReqs = n.prereqs
          .filter(pid => !st.unlocked.includes(pid))
          .map(pid => {
            const pn = TECH.NODES.find(x => x.id === pid);
            return pn ? pn.name : pid;
          });

        const branchLabel = TECH.getBranchName ? TECH.getBranchName(n.branch, lang) : n.branch;
        card.innerHTML = `
          <div class="tn-head">
            <span>${branchLabel}</span>
            <span>${n.cost === 0 ? this._ext('cpStarter', 'STARTER') : n.cost + ' CP'}</span>
          </div>
          <div class="tn-name">${n.name}</div>
          <div class="tn-role">${n.role}</div>
          ${missingReqs.length ? `<div class="tn-req">${this._ext('cpMissing', 'Requires')}: ${missingReqs.join(', ')}</div>` : ''}
          <button type="button" class="tn-btn ${isUnl ? 'done' : canBuy ? 'buy' : 'dis'}" ${!canBuy ? 'disabled' : ''}>
            ${isUnl ? this._ext('cpUnlocked', '✓ Unlocked') : canBuy ? `${this._ext('cpUnlockBtn', 'Unlock')} (${n.cost} CP)` : (st.cp < n.cost ? `${this._ext('cpNeedBtn', 'Need')} (${n.cost})` : this._ext('cpLockedBtn', 'Locked'))}
          </button>
        `;
        const btn = card.querySelector('.tn-btn');
        if (btn && canBuy) {
          btn.addEventListener('click', () => {
            if (TECH.unlock(n.id)) {
              AUDIO.playSfx('promote', 0.7);
              this.renderTechTree();
            }
          });
        }
        listEl.appendChild(card);
      });
    },

    _diffName(d) {
      const b = document.querySelector(`#camp-diff-group .seg-btn[data-diff="${d}"]`);
      return b ? b.textContent.trim() : d;
    },

    _showDiffInfo() {
      const el = document.getElementById('diff-info');
      if (!el) return;
      const lang = ['de', 'en'].includes(I18N.lang) ? I18N.lang : 'hr';
      const T = {
        easy: ['Slabiji neprijatelj, prvi napad nakon 60 s, mali valovi bez topništva.', 'Schwacher Gegner, erste Welle nach 60 s, kleine Wellen ohne Artillerie.', 'Weak enemy, first wave after 60 s, small waves, no artillery.'],
        medium: ['Okuplja se prije napada, gađa slabo branjene zgrade, popravlja bazu.', 'Sammelt sich vor dem Angriff, zielt auf schwach verteidigte Gebäude, repariert.', 'Regroups before attacking, targets weakly defended buildings, repairs.'],
        hard: ['Veća vojska, češći valovi, kliješta i topništvo.', 'Größere Armee, häufigere Wellen, Zangenangriffe und Artillerie.', 'Bigger army, more frequent waves, pincers and artillery.'],
        brutal: ['Jači i izdržljiviji neprijatelj, brzi prepadi na tvoju ekonomiju.', 'Stärkerer, zäherer Gegner, schnelle Überfälle auf deine Wirtschaft.', 'Tougher enemy, fast raids on your economy.'],
        hell: ['Veliki valovi svakih pola minute ili brže. Gradi obranu odmah.', 'Große Wellen alle 30 s oder schneller. Sofort verteidigen.', 'Big waves every 30 s or faster. Build defences at once.'],
        nightmare: ['Sve protiv tebe: najveća vojska, najmanje novca, bez milosti.', 'Alles gegen dich: größte Armee, wenigstes Geld.', 'Everything against you: biggest army, least money.']
      };
      el.textContent = (T[this.menuCampDiff] || T.easy)[lang === 'de' ? 1 : lang === 'en' ? 2 : 0];
    },

    openBriefing(m) {
      this.briefingMission = m;
      const lang = I18N.lang;
      const mapDef = MAPS.LIST[m.map] || MAPS.LIST.slavonia;
      const mEp = TECH ? TECH.getEpochForOp(m.mainIndex) : 1;
      document.getElementById('br-num').textContent = `${I18N.lang === 'hr' ? 'MISIJA' : 'MISSION'} ${m.code || String(m.id).padStart(2, '0')} • ${I18N.lang === 'de' ? 'EPOCHE' : I18N.lang === 'en' ? 'EPOCH' : 'EPOHA'} ${mEp} • ${m.faction.toUpperCase()}`;
      document.getElementById('br-title').textContent = m.title[lang] || m.title.hr;
      document.getElementById('br-desc').textContent = m.desc[lang] || m.desc.hr;
      document.getElementById('br-map').textContent = mapDef.name[lang] || mapDef.name.hr;
      document.getElementById('br-obj').textContent = MISSIONS.getObjText(m, lang);

      const uniqUnits = [...new Set(m.pUnits)].map(uid => {
        const d = DATA.UNITS[uid];
        if (!d) return uid;
        if (TECH && m.faction === 'hv' && lang === 'hr') {
          const ev = TECH.getUnitEvolution(d.id, mEp, 'hv');
          if (ev && ev.name) return ev.name;
        }
        return DATA.getUnitName(d, m.faction, lang);
      });
      document.getElementById('br-units').textContent = uniqUnits.join(', ');

      const dfEl = document.getElementById('br-diffname');
      if (dfEl) dfEl.textContent = this._diffName(this.menuCampDiff);
      const mutEl = document.getElementById('br-mutators');
      if (mutEl) {
        const mutNames = (m.mutators || []).map(k => {
          const mapK = { night: 'cpMutNight', fog: 'cpMutFog', snow: 'cpMutSnow', supply: 'cpMutSupply', mines: 'cpMutMines' };
          return this._ext(mapK[k], k);
        });
        mutEl.textContent = mutNames.join(', ');
        mutEl.parentNode.classList.toggle('hidden', !mutNames.length);
      }
      document.getElementById('briefing-modal').classList.remove('hidden');
    },

    // =========================================================
    // HUD I BRZE KONTROLE
    // =========================================================
    _initHudUI() {
      document.getElementById('btn-music').addEventListener('click', () => AUDIO.toggleMusic());
      const btnSp = document.getElementById('btn-speed');
      if (btnSp) {
        btnSp.addEventListener('click', () => {
          AUDIO.playSfx('click');
          this.gameSpeed = this.gameSpeed === 1 ? 2 : (this.gameSpeed === 2 ? 4 : 1);
          btnSp.textContent = this.gameSpeed + '×';
          btnSp.classList.toggle('fast', this.gameSpeed > 1);
          AUDIO.eva(I18N.lang === 'de' ? `Geschwindigkeit ${this.gameSpeed}×` : I18N.lang === 'en' ? `Speed ${this.gameSpeed}×` : `Brzina ${this.gameSpeed}×`, true);
        });
      }
      const btnAdvEp = document.getElementById('btn-advance-epoch');
      if (btnAdvEp) btnAdvEp.addEventListener('click', () => this.advanceSkirmishEpoch());
      document.getElementById('btn-save-open').addEventListener('click', () => {
        this.paused = true;
        this.renderSaveSlots('save-slots-ingame', true);
        document.getElementById('save-modal').classList.remove('hidden');
      });
      document.getElementById('btn-save-close').addEventListener('click', () => {
        document.getElementById('save-modal').classList.add('hidden');
        this.paused = false;
      });
      document.getElementById('btn-menu-open').addEventListener('click', () => {
        this.returnToMenu();
      });

      // Kraj bitke
      document.getElementById('btn-end-menu').addEventListener('click', () => this.returnToMenu());
      document.getElementById('btn-end-next').addEventListener('click', () => {
        document.getElementById('end-modal').classList.add('hidden');
        if (this.mode === 'campaign' && this.mission) {
          const maxId = (MISSIONS.ALL && MISSIONS.ALL.length) || 75;
          const nextId = this.mission.id < maxId ? this.mission.id + 1 : 1;
          this.startMission(nextId, this.menuCampDiff);
        } else {
          this.startSkirmish({
            faction: this.playerFaction,
            difficulty: this.difficulty,
            credits: this.menuSkRes,
            mapId: this.mapId,
            fog: this.fogEnabled
          });
        }
      });

      // Kategorije gradnje
      document.querySelectorAll('.cmd-tab').forEach(tab => {
        tab.addEventListener('click', () => {
          AUDIO.playSfx('click');
          document.querySelectorAll('.cmd-tab').forEach(t => t.classList.remove('active'));
          tab.classList.add('active');
          this.activeCat = tab.dataset.cat;
          this.cancelPlaceAndTools();
          this.renderBuildGrid();
        });
      });

      // Popravak / Prodaja
      document.getElementById('btn-repair').addEventListener('click', () => {
        AUDIO.playSfx('click');
        this.toggleTool('repair');
      });
      document.getElementById('btn-sell').addEventListener('click', () => {
        AUDIO.playSfx('click');
        this.toggleTool('sell');
      });

      // Brze taktičke kontrole (desni rub ekrana)
      document.getElementById('qc-all').addEventListener('click', () => {
        this.clearSelection();
        this.units.forEach(u => {
          if (!u.dead && u.faction === this.playerFaction && !u.def.isHarvester) {
            this.selectEntity(u, true);
          }
        });
        if (this.selected.length) AUDIO.unitVoice('select');
      });

      document.getElementById('qc-box').addEventListener('click', () => {
        this.boxMode = !this.boxMode;
        document.getElementById('qc-box').classList.toggle('active', this.boxMode);
      });

      document.getElementById('qc-base').addEventListener('click', () => {
        const hq = this.buildings.find(b => !b.dead && b.faction === this.playerFaction && b.typeId === 'hq')
          || this.buildings.find(b => !b.dead && b.faction === this.playerFaction);
        if (hq) this.camTarget.set(hq.x, 0, hq.z);
        else this.camTarget.set(-70, 0, 70);
      });

      document.getElementById('qc-eject').addEventListener('click', () => {
        if (this.selectedHouse) this.ejectHouse(this.selectedHouse);
      });

      document.getElementById('qc-rot').addEventListener('click', () => {
        this.camAngle += Math.PI / 4;
      });
      document.getElementById('qc-zin').addEventListener('click', () => {
        this.camDist = Math.max(28, this.camDist - 12);
      });
      document.getElementById('qc-zout').addEventListener('click', () => {
        this.camDist = Math.min(130, this.camDist + 12);
      });
      document.getElementById('qc-stop').addEventListener('click', () => {
        this.cancelPlaceAndTools();
        this.selected.forEach(ent => {
          if (ent.kind === 'unit') {
            if (ent.def.isAir) AIR.orderReturn(ent, this);
            else { ent.moveTarget = null; ent.attackTarget = null; }
          }
        });
      });

      // Klik na minimapu pomiče kameru
      const mm = document.getElementById('minimap');
      const jumpMinimap = (ev) => {
        if (!this.map) return;
        const rect = mm.getBoundingClientRect();
        const clientX = ev.touches ? ev.touches[0].clientX : ev.clientX;
        const clientY = ev.touches ? ev.touches[0].clientY : ev.clientY;
        const nx = (clientX - rect.left) / rect.width;
        const ny = (clientY - rect.top) / rect.height;
        const wx = (nx - 0.5) * this.map.size;
        const wz = (ny - 0.5) * this.map.size;
        this.camTarget.set(
          Math.max(-138, Math.min(138, wx)),
          0,
          Math.max(-138, Math.min(138, wz))
        );
      };
      mm.addEventListener('pointerdown', jumpMinimap);
    },

    returnToMenu() {
      this.running = false;
      const _esb = document.getElementById('epoch-start-banner');
      if (_esb) _esb.classList.remove('show');
      this.paused = true;
      this.cancelPlaceAndTools();
      document.getElementById('hud').classList.add('hidden');
      document.getElementById('save-modal').classList.add('hidden');
      document.getElementById('end-modal').classList.add('hidden');
      document.getElementById('main-menu').classList.remove('hidden');
      this.renderMissionList();
      this.renderSaveSlots('save-slots-menu', false);
    },

    // =========================================================
    // POKRETANJE MISIJE / BRZE BITKE / ČIŠĆENJE SCENE
    // =========================================================
    _clearBattle() {
      this.cancelPlaceAndTools();
      this.clearSelection();
      AIR.reset(this.scene);
      this.timers = [];
      this._spatial = null;
      if (window.RTS.GFX) window.RTS.GFX.clear();

      if (this.map && this.map.group) {
        this._discard(this.map.group);
        this.map = null;
      }
      this.buildings.forEach(b => { if (b.mesh) this._discard(b.mesh); });
      this.units.forEach(u => { if (u.mesh) this._discard(u.mesh); });
      this.projectiles.forEach(p => { if (p.mesh) this._discard(p.mesh); });
      this.effects.forEach(e => { if (e.mesh) this._discard(e.mesh); });
      this.crates.forEach(c => { if (c.mesh) this._discard(c.mesh); });

      this.buildings = [];
      this.units = [];
      this.projectiles = [];
      this.effects = [];
      this.crates = [];
      this.selected = [];
      this.selectedHouse = null;
      this.time = 0;
      this.nextId = 1;
      this.endShown = false;
      this.eventTimer = 26;
      this.eventCount = 0;
      this.paused = false;
      this.stats = { kills: 0, lost: 0, built: 0 };
      this.fogGrid.fill(0);
      this.supportCd = { hv: {}, sv: {} };
      this.doctrineCd = {};
      this.activeBuffs = { evac: 0, hold: 0, raid: 0, pincer: 0, morale: 0 };
      this.extractZone = null;
      this.extractProgress = 0;
      this.extractSquadSpawned = false;
      if (this._extractMesh) { this._discard(this._extractMesh); this._extractMesh = null; }
      (this.missionProps || []).forEach(p => { if (p.group) this._discard(p.group); });
      (this.landProps || []).forEach(p => { if (p.group) this._discard(p.group); });
      this.landProps = [];
      this.missionProps = [];
      this.convoyTrucks = [];
      if (this.scriptState && this.scriptState.meshes) {
        this.scriptState.meshes.forEach(m => { if (m) this._discard(m); });
      }
      this.scriptState = null;
      if (this.dirState && this.dirState.meshes) {
        this.dirState.meshes.forEach(m => { if (m) this._discard(m); });
      }
      this.dirState = null;
      this.aiBrain = { microCd: 1.5, strikeCd: 18, harassCd: 42, warnedArmor: false, warnedAir: false, lastStrikeSize: 0 };
    },

    startSkirmish(opts) {
      this._clearBattle();
      this.mode = 'skirmish';
      this.mission = null;
      this.playerFaction = opts.faction || 'hv';
      this.enemyFaction = this.playerFaction === 'hv' ? 'sv' : 'hv';
      this.difficulty = opts.difficulty || 'easy';
      this.diffCfg = this._getDiffCfg(this.difficulty);
      this.mapId = opts.mapId || 'slavonia';
      this.fogEnabled = opts.fog !== false;
      this.surviveLeft = 0;
      this.battleEpoch = 1;
      this.capturedArmorUnlocked = true;

      const techB = TECH ? TECH.getBonuses() : { startCrBonus: 0 };
      const diffFloorSk = ({ easy: 2200, medium: 1700, hard: 1300, brutal: 1050, hell: 900, nightmare: 800 })[this.difficulty] || 1500;
      const startCr = Math.max(diffFloorSk, (opts.credits || 6000) + this.diffCfg.bonusCr + techB.startCrBonus);
      this.credits[this.playerFaction] = startCr;
      this.credits[this.enemyFaction] = Math.max(4000, opts.credits || 6000);

      this._setupWorld();
      // Početne baze
      this._spawnPresetBase(this.playerFaction, this.map.playerSpawn, ['hq', 'power', 'refinery', 'barracks'], ['rifle', 'rifle', 'scout']);
      this._spawnPresetBase(this.enemyFaction, this.map.enemySpawn, ['hq', 'power', 'refinery', 'barracks', 'bunker'], ['rifle', 'rifle', 'scout']);

      this._finalizeStart(I18N.lang === 'de' ? 'Zerstöre die feindliche Basis' : I18N.lang === 'en' ? 'Destroy enemy base' : 'Uništi neprijateljsku bazu');
    },

    startMission(missionId, diff = 'easy') {
      const m = MISSIONS.getById(missionId);
      if (!m) return;
      const prog = this.getProgress();
      if (MISSIONS.isUnlocked && !MISSIONS.isUnlocked(m.id, prog)) return;
      this._clearBattle();
      const bm = MISSIONS.forDifficulty ? MISSIONS.forDifficulty(m, diff || 'easy') : m;
      this.mode = 'campaign';
      this.mission = bm;
      this.playerFaction = bm.faction;
      this.enemyFaction = bm.enemyFaction;
      this.difficulty = diff || 'easy';
      this.diffCfg = this._getDiffCfg(this.difficulty);
      this.mapId = bm.map;
      this.fogEnabled = true;
      this.surviveLeft = bm.objType === 'survive' ? (bm.surviveSec || 210) : 0;
      this.battleEpoch = TECH ? TECH.getEpochForOp(bm.mainIndex) : 1;
      if (TECH && TECH.syncAutoProgress) TECH.syncAutoProgress(this.battleEpoch, bm.subIndex || 1);
      this.capturedArmorUnlocked = this.battleEpoch >= 3
        || Boolean(bm.pBuilds && bm.pBuilds.includes('warfactory'))
        || Boolean(TECH && TECH.isUnlocked('e2_zapljena'));

      const isStealth = Boolean(bm.isStealth || !bm.pBuilds || bm.pBuilds.length === 0);
      const techB = TECH ? TECH.getBonuses() : { startCrBonus: 0 };
      const diffFloorMs = ({ easy: 2400, medium: 1850, hard: 1450, brutal: 1150, hell: 950, nightmare: 850 })[this.difficulty] || 1600;
      this.credits[this.playerFaction] = isStealth ? 0 : Math.max(diffFloorMs, bm.credits + this.diffCfg.bonusCr + techB.startCrBonus);
      const eMult = bm.eCreditMult != null ? bm.eCreditMult : 0.7;
      this.credits[this.enemyFaction] = isStealth ? 0 : Math.round(bm.credits * eMult);

      this._setupWorld();
      if (bm.scripted) {
        this._setupScriptedMission(bm);
      } else {
        this._spawnPresetBase(this.playerFaction, this.map.playerSpawn, bm.pBuilds, bm.pUnits);
        this._spawnPresetBase(this.enemyFaction, this.map.enemySpawn, bm.eBuilds, bm.eUnits);
      }

      this._finalizeStart(MISSIONS.getObjText(bm, I18N.lang));
    },

    _setupWorld() {
      this.map = MAPS.build(this.scene, this.mapId);
      const muts = (this.mission && this.mission.mutators) || [];
      const isNight = muts.includes('night') || this.mapId === 'night';
      const isSnow = muts.includes('snow') || this.mapId === 'lika';
      const hasFog = muts.includes('fog') || this.mapId === 'plitvice';

      this.sunLight.color.setHex(isNight ? 0xb5d0ff : (isSnow ? 0xf4f9ff : (this.map.def.sunColor || 0xfff5e0)));
      this.sunLight.intensity = isNight ? 1.15 : (this.map.def.sunInt || 1.48);
      this.ambLight.intensity = isNight ? 0.92 : (isSnow ? 1.08 : (this.map.def.ambInt || 0.98));

      const fogColor = isNight ? 0x0d1726 : (hasFog ? 0x9fb5c4 : (this.map.def.fog || 0x8eb8d6));
      const fogNear = hasFog ? 58 : 120;
      const fogFar = isNight ? 215 : (hasFog ? 250 : 340);
      this.scene.background = new THREE.Color(isNight ? 0x070c14 : (this.map.def.sky || 0x7cb3de));
      this.scene.fog = new THREE.Fog(fogColor, fogNear, fogFar);
      if (window.RTS.GFX) window.RTS.GFX.onWorld(this, { isNight, isSnow, hasFog, fogColor });
    },


    _showEpochStartBanner(epochId) {
      const lang = I18N.lang || 'hr';
      const epNum = Math.max(1, Math.min(6, Number(epochId) || 1));
      const epTitle = (TECH && TECH.getEpochName) ? TECH.getEpochName(epNum, lang) : `Epoha ${epNum}`;
      const roster = (MISSIONS && MISSIONS.getEpochRoster) ? MISSIONS.getEpochRoster(epNum, lang) : '';
      const tag = this._ext('epochBannerTag', 'Epoch Start');

      let el = document.getElementById('epoch-start-banner');
      if (!el) {
        el = document.createElement('div');
        el.id = 'epoch-start-banner';
        document.body.appendChild(el);
      }
      el.innerHTML = `<div class="esb-head"><span>🏛️ ${tag}</span><span>•</span><span>${epTitle}</span></div><div class="esb-roster">${roster}</div>`;
      if (this._epochBannerTimer) clearTimeout(this._epochBannerTimer);
      requestAnimationFrame(() => el.classList.add('show'));
      this._epochBannerTimer = setTimeout(() => {
        el.classList.remove('show');
      }, 5500);
    },

    _finalizeStart(objText) {
      this.recalcPower();
      this.updateFog();
      if (this.mission && this.mission.scripted && this.scriptState && this.scriptState.camStart) {
        this.camTarget.set(this.scriptState.camStart.x, 0, this.scriptState.camStart.z);
      } else {
        this.camTarget.set(this.map.playerSpawn.x + 8, 0, this.map.playerSpawn.z - 8);
      }
      this.camDist = window.innerWidth < window.innerHeight ? 54 : 72;
      this.camAngle = Math.PI * 0.25;

      this.aiTimer = 6;
      this.aiWaveTimer = this._ai().grace;
      this.crateTimer = 25;
      this.autosaveTimer = 60;

      document.getElementById('main-menu').classList.add('hidden');
      document.getElementById('end-modal').classList.add('hidden');
      document.getElementById('hud').classList.remove('hidden');
      const lang = I18N.lang;
      const codeEl = document.getElementById('hud-mission-code');
      const nameEl = document.getElementById('hud-mission-name');
      if (codeEl) codeEl.textContent = (this.mission ? (this.mission.code || ('#' + this.mission.id)) : 'PVP') + ' • E' + (this.battleEpoch || 1) + ' • ' + this._diffName(this.difficulty);
      if (nameEl) nameEl.textContent = this.mission ? (this.mission.title[lang] || this.mission.title.hr) : (lang === 'de' ? 'Schnellgefecht' : lang === 'en' ? 'Skirmish' : 'Brza bitka');
      document.getElementById('hud-objective').textContent = objText;
      const oldMut = document.getElementById('hud-mutators');
      if (oldMut) { oldMut.textContent = ''; oldMut.classList.add('hidden'); }

      const isTimedMode = this.mission && ['survive', 'convoy', 'control_points', 'siege_surrender'].includes(this.mission.objType);
      if (isTimedMode && this.surviveLeft <= 0) this.surviveLeft = (this.mission && this.mission.surviveSec) || 140;
      const timerWrap = document.getElementById('hud-timer-wrap');
      timerWrap.style.display = (this.surviveLeft > 0 || isTimedMode) ? '' : 'none';

      this.running = true;
      this.renderBuildGrid();
      if (this.mission && this.mission.objType === 'sabotage_extract' && this.map) {
        const ps = this.map.playerSpawn || { x: -60, z: 60 };
        const ex = Math.max(-132, Math.min(132, ps.x * 0.45));
        const ez = Math.max(-132, Math.min(132, ps.z * 0.45));
        this.extractZone = { x: ex, z: ez, r: 16 };
        const ringGeo = new THREE.RingGeometry(13.5, 16.0, 36);
        const ringMat = new THREE.MeshBasicMaterial({ color: 0x2ecc71, side: THREE.DoubleSide, transparent: true, opacity: 0.85 });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(ex, this.getHeight(ex, ez) + 0.35, ez);
        this.scene.add(ring);
        this._extractMesh = ring;
      }
      if (this.mission && MAPS.buildMissionProps) {
        this.missionProps = MAPS.buildMissionProps(this.scene, this.map, this.mission);
      }
      if (MAPS.buildFullLandscape) {
        this.landProps = MAPS.buildFullLandscape(this.scene, this.map, this.mission);
      }
      if (this.mission && !this.mission.scripted && this.mission.objType === 'convoy' && this.map) {
        const ps = this.map.playerSpawn || { x: -60, z: 60 };
        const es = this.map.enemySpawn || { x: 60, z: -60 };
        for (let k = 0; k < 2; k++) {
          const tr = this.spawnUnit('harvester', this.playerFaction, ps.x + 8 + k * 5, ps.z - 8 - k * 5);
          if (tr) {
            tr.isConvoyTruck = true;
            tr.moveTarget = { x: es.x * 0.65, z: es.z * 0.65 };
            this.convoyTrucks.push(tr);
          }
        }
      }
      if (this.mission && this.mission.directorMode) {
        this._setupDirectorMission(this.mission);
      }
      this.updateHud();
      if (this.mission && (this.mission.subIndex === 1 || this.mission.mainIndex === 1)) {
        this._showEpochStartBanner(this.battleEpoch || 1);
      }
      AUDIO.eva(objText, true);
    },


    // =========================================================
    // SKRIPTIRANI ENGINE ZA OPERACIJU 1 (1.1 – 1.5)
    // =========================================================
    _initUnitAmmo(u) {
      if (!u || !this.mission || !this.mission.limitedAmmo || u.faction !== this.playerFaction) return;
      if (u.def.healer || !u.def.weapon) { u.unitAmmo = 0; u.unitMaxAmmo = 0; return; }
      const mapMax = { commando: 22, sniper: 16, rifle: 24, at: 10, scout: 26, apc: 28 };
      const mx = mapMax[u.typeId] || 18;
      u.unitMaxAmmo = mx;
      u.unitAmmo = mx;
      u._ammoWarned = false;
    },

    _makeScriptBeacon(x, z, r, colorHex, withBeam = true) {
      const g = new THREE.Group();
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(r * 0.82, r, 32),
        new THREE.MeshBasicMaterial({ color: colorHex, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.25;
      g.add(ring);
      if (withBeam) {
        const beam = new THREE.Mesh(
          new THREE.CylinderGeometry(0.45, 1.2, 16, 8),
          new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.35 })
        );
        beam.position.y = 8;
        g.add(beam);
      }
      g.position.set(x, this.getHeight(x, z), z);
      this.scene.add(g);
      return g;
    },

    _spawnScriptPickup(kind, x, z) {
      const g = new THREE.Group();
      const col = kind === 'ammo' ? 0xf1c40f : 0x2ecc71;
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(2.2, 1.6, 2.2),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.4, metalness: 0.2 })
      );
      box.position.y = 1.0;
      g.add(box);
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(2.0, 2.6, 18),
        new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide, transparent: true, opacity: 0.7 })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.15;
      g.add(ring);
      g.position.set(x, this.getHeight(x, z), z);
      this.scene.add(g);
      this.scriptState.meshes.push(g);
      this.scriptState.pickups.push({ kind, x, z, taken: false, mesh: g, box });
    },

    _spawnScriptMine(x, z, r = 6.0) {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(r * 0.6, r, 22),
        new THREE.MeshBasicMaterial({ color: 0xff4757, side: THREE.DoubleSide, transparent: true, opacity: 0.0 })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(x, this.getHeight(x, z) + 0.22, z);
      this.scene.add(ring);
      this.scriptState.meshes.push(ring);
      this.scriptState.mines.push({ x, z, r, armed: true, revealed: false, disarmed: false, mesh: ring });
    },

    _spawnScriptCabin(x, z, guards = ['rifle']) {
      const g = new THREE.Group();
      const base = new THREE.Mesh(
        new THREE.BoxGeometry(5.5, 3.2, 4.5),
        new THREE.MeshStandardMaterial({ color: 0x6e4f3a, roughness: 0.85 })
      );
      base.position.y = 1.6;
      g.add(base);
      const roof = new THREE.Mesh(
        new THREE.ConeGeometry(4.4, 2.6, 4),
        new THREE.MeshStandardMaterial({ color: 0x8c3b2b, roughness: 0.8 })
      );
      roof.position.y = 4.4;
      roof.rotation.y = Math.PI / 4;
      g.add(roof);
      g.position.set(x, this.getHeight(x, z), z);
      this.scene.add(g);
      this.scriptState.meshes.push(g);
      const guardUnits = [];
      guards.forEach((t, i) => {
        const eu = this.spawnUnit(t, this.enemyFaction, x + (i - 0.5) * 4, z + 4.5);
        if (eu) {
          eu._cabinGuard = true;
          guardUnits.push(eu);
        }
      });
      this.scriptState.cabins.push({ x, z, guards: guardUnits, cleared: false });
    },

    _setupScriptedMission(bm) {
      const sid = bm.scriptId;
      const st = {
        id: sid,
        meshes: [],
        mines: [],
        pickups: [],
        cabins: [],
        patrols: [],
        convoy: [],
        waypoints: [],
        targetZone: null,
        relayZone: null,
        relayProgress: 0,
        relayCaptured: false,
        reconUnlocked: sid === 'op1_5',
        alarmTriggered: false,
        secObjDone: false,
        wavesSpawned: 0,
        totalWaves: 0,
        ambushDone: {},
        lossDone: false,
        bufferArrived: false,
        bufferEndTimer: 0,
        convoyHintCd: 0,
        aiTacticCd: 2.0,
        camStart: { x: -70, z: 70 }
      };
      this.scriptState = st;

      const safeSpawnUnit = (typeId, faction, x, z) => {
        let sx = Math.max(-136, Math.min(136, x));
        let sz = Math.max(-136, Math.min(136, z));
        if (this.map && this.map.isWater(sx, sz)) {
          sx += (sx < 0 ? 12 : -12);
          sz += (sz < 0 ? 12 : -12);
        }
        const u = this.spawnUnit(typeId, faction, sx, sz);
        if (u) this._initUnitAmmo(u);
        return u;
      };

      const br = (this.map && this.map.bridges && this.map.bridges.length)
        ? this.map.bridges[0]
        : { x: 0, z: 0 };

      if (sid === 'op1_1') {
        // 1.1 Bijeli koridor: snježna infiltracija preko mosta, 4 mine, 2 kolibe, 3 patrole + blokada mosta
        st.camStart = { x: -72, z: 72 };
        ['scout', 'commando', 'sniper', 'medic'].forEach((t, i) => {
          safeSpawnUnit(t, this.playerFaction, -76 + i * 3.5, 76 - (i % 2) * 3.5);
        });
        this._spawnScriptPickup('ammo', -44, 48);
        this._spawnScriptPickup('med', br.x - 14, br.z + 14);
        this._spawnScriptMine(-48, 48, 6.2);
        this._spawnScriptMine(br.x - 12, br.z + 12, 6.2);
        this._spawnScriptMine(br.x + 14, br.z - 14, 6.2);
        this._spawnScriptMine(38, -38, 6.2);

        this._spawnScriptCabin(-52, 16, ['rifle', 'rifle']);
        this._spawnScriptCabin(18, -50, ['rifle', 'scout']);

        // Čuvar mosta + 2 pokretne patrole
        safeSpawnUnit('rifle', this.enemyFaction, br.x + 10, br.z - 10);
        safeSpawnUnit('at', this.enemyFaction, br.x + 14, br.z - 14);
        const p1 = safeSpawnUnit('rifle', this.enemyFaction, -22, 34);
        if (p1) st.patrols.push({ u: p1, a: { x: -30, z: 38 }, b: { x: br.x - 16, z: br.z + 16 }, toB: true });
        const p2 = safeSpawnUnit('scout', this.enemyFaction, 28, -22);
        if (p2) st.patrols.push({ u: p2, a: { x: br.x + 18, z: br.z - 18 }, b: { x: 52, z: -48 }, toB: true });

        const b11 = this._makeScriptBeacon(62, -62, 14, 0x2ecc71, true);
        b11.visible = false;
        st.targetZone = { x: 62, z: -62, r: 14, discovered: false, mesh: b11 };
        st.meshes.push(b11);
        st.heat = 0;
        st.heatAlerted = false;
        safeSpawnUnit('rifle', this.enemyFaction, 48, -48);
        safeSpawnUnit('at', this.enemyFaction, 54, -52);
        safeSpawnUnit('sniper', this.enemyFaction, 36, -34);
        safeSpawnUnit('scout', this.enemyFaction, 14, 18);
        const p3 = safeSpawnUnit('rifle', this.enemyFaction, -44, 24);
        if (p3) st.patrols.push({ u: p3, a: { x: -56, z: 32 }, b: { x: -24, z: 8 }, toB: true });
      } else if (sid === 'op1_2') {
        // 1.2 Konvoj iz Rakitja: ruta ide TOČNO preko mosta (br.x, br.z), konvoj čeka pratnju i staje pred blokadom!
        st.camStart = { x: -70, z: 70 };
        st.waypoints = [
          { x: -46, z: 46 },
          { x: br.x - 16, z: br.z + 16 },
          { x: br.x, z: br.z },
          { x: br.x + 18, z: br.z - 18 },
          { x: 46, z: -46 },
          { x: 66, z: -66 }
        ];
        const v1 = safeSpawnUnit('apc', this.playerFaction, -72, 72);
        const v2 = safeSpawnUnit('scout', this.playerFaction, -78, 76);
        [v1, v2].forEach(v => {
          if (!v) return;
          v.isConvoyTruck = true;
          v.maxHp = Math.round(v.maxHp * 1.55);
          v.hp = v.maxHp;
          v._wpIdx = 0;
          st.convoy.push(v);
        });
        ['commando', 'commando', 'sniper', 'medic'].forEach((t, i) => {
          safeSpawnUnit(t, this.playerFaction, -64 + i * 3.5, 66 - i * 2);
        });
        this._spawnScriptMine(-48, 48, 6.5);
        this._spawnScriptMine(br.x - 14, br.z + 14, 6.5);
        this._spawnScriptMine(br.x + 16, br.z - 16, 6.5);
        this._spawnScriptMine(42, -42, 6.5);

        this._spawnScriptPickup('ammo', -36, 44);
        this._spawnScriptPickup('med', br.x - 18, br.z + 24);
        this._spawnScriptPickup('ammo', br.x + 22, br.z - 16);
        this._spawnScriptPickup('med', 48, -36);

        // 2 utvrđene blokade na cesti (prije i poslije mosta)
        this.spawnBuilding('bunker', this.enemyFaction, br.x + 14, br.z - 14, true);
        safeSpawnUnit('rifle', this.enemyFaction, br.x + 10, br.z - 18);
        safeSpawnUnit('at', this.enemyFaction, br.x + 18, br.z - 10);
        this.spawnBuilding('bunker', this.enemyFaction, 50, -50, true);
        safeSpawnUnit('rifle', this.enemyFaction, 46, -54);
        safeSpawnUnit('at', this.enemyFaction, 54, -46);

        st.targetZone = { x: 66, z: -66, r: 16 };
        st.meshes.push(this._makeScriptBeacon(66, -66, 16, 0xf1c40f, true));
      } else if (sid === 'op1_3') {
        // 1.3 Šumska zasjeda: 3 pametna vala (flank, AT+APC, kliješta)
        st.camStart = { x: -10, z: 10 };
        st.totalWaves = 3;
        this.spawnBuilding('bunker', this.playerFaction, -18, 8, true);
        this.spawnBuilding('bunker', this.playerFaction, -4, 18, true);
        ['at', 'at', 'rifle', 'rifle', 'sniper', 'medic'].forEach((t, i) => {
          safeSpawnUnit(t, this.playerFaction, -15 + (i % 3) * 4.5, 10 + Math.floor(i / 3) * 4.5);
        });
        this._spawnScriptPickup('ammo', -12, 24);
        this._spawnScriptPickup('med', -24, 16);
        this._spawnScriptPickup('ammo', 4, 10);
        this._spawnScriptPickup('med', -8, -2);
      } else if (sid === 'op1_4') {
        // 1.4 Uprava parka: 3 zgrade uprave + radijski relej (Recon Scan) + 2 kolibe + garnizon koji uzvraća
        st.camStart = { x: -68, z: 68 };
        ['commando', 'commando', 'rifle', 'rifle', 'sniper', 'medic'].forEach((t, i) => {
          safeSpawnUnit(t, this.playerFaction, -74 + (i % 3) * 4, 74 - Math.floor(i / 3) * 4);
        });
        this._spawnScriptPickup('ammo', -42, 42);
        this._spawnScriptPickup('med', br.x - 10, br.z + 14);
        this._spawnScriptPickup('ammo', 18, -10);

        this._spawnScriptCabin(-45, 10, ['rifle', 'rifle']);
        this._spawnScriptCabin(10, -48, ['rifle', 'scout']);

        this.spawnBuilding('hq', this.enemyFaction, 54, -54, true);
        this.spawnBuilding('bunker', this.enemyFaction, 42, -46, true);
        this.spawnBuilding('bunker', this.enemyFaction, 52, -38, true);
        ['rifle', 'rifle', 'at', 'scout', 'apc'].forEach((t, i) => {
          safeSpawnUnit(t, this.enemyFaction, 44 + i * 3.5, -42 - (i % 2) * 5);
        });

        const b14 = this._makeScriptBeacon(24, -24, 12, 0x00d2d3, true);
        b14.visible = false;
        st.relayZone = { x: 24, z: -24, r: 12, discovered: false, mesh: b14 };
        st.meshes.push(b14);
      } else if (sid === 'op1_5') {
        // 1.5 Tampon-linija: 100s obrana kompleksa protiv 4 eskalirajuća udara + skriptirani gubitak na 35s
        st.camStart = { x: 0, z: 0 };
        this.surviveLeft = 100;
        this.spawnBuilding('bunker', this.playerFaction, -10, -8, true);
        this.spawnBuilding('bunker', this.playerFaction, 10, 8, true);
        ['commando', 'rifle', 'rifle', 'at', 'at', 'sniper', 'medic'].forEach((t, i) => {
          safeSpawnUnit(t, this.playerFaction, -6 + (i % 4) * 4, -4 + Math.floor(i / 4) * 5);
        });
        this._spawnScriptPickup('ammo', -14, 6);
        this._spawnScriptPickup('med', 14, -6);
        this._spawnScriptPickup('ammo', 0, 14);
        this._spawnScriptPickup('med', 0, -14);
      }
    },

    _getScriptedHudText() {
      const st = this.scriptState;
      const lang = I18N.lang || 'hr';
      const base = MISSIONS.getObjText(this.mission, lang);
      if (!st) return base;
      if (st.id === 'op1_2') {
        const alive = st.convoy.filter(v => !v.dead).length;
        return `${base} • ${this._ext('op1ConvoyAlive', 'Convoy')}: ${alive}/${st.convoy.length}`;
      }
      if (st.id === 'op1_3') {
        const eLeft = this.units.filter(u => !u.dead && u.faction === this.enemyFaction).length;
        return `${base} • ${this._ext('op1WaveOf', 'Wave')} ${st.wavesSpawned} ${{ de: 'von', en: 'of' }[I18N.lang] || 'od'} ${st.totalWaves} • ${this._ext('cpTargetsPrefix', 'Targets')}: ${eLeft}`;
      }
      if (st.id === 'op1_4') {
        const bLeft = this.buildings.filter(b => !b.dead && b.faction === this.enemyFaction).length;
        return `${base} • ${this._ext('cpTargetsPrefix', 'Targets')}: ${bLeft} • ${this._ext('op1RelayProg', 'Relay')}: ${Math.round(st.relayProgress)}%`;
      }
      if (st.id === 'op1_5') {
        return `${base} • ${this._ext('op1BufferIn', 'Buffer in')}: ${Math.ceil(this.surviveLeft)}s`;
      }
      return base;
    },

    _updateScriptedMission(dt) {
      const st = this.scriptState;
      if (!st || this.endShown) return;

      const pUnits = this.units.filter(u => !u.dead && u.faction === this.playerFaction);
      const eUnits = this.units.filter(u => !u.dead && u.faction === this.enemyFaction);
      const eBuilds = this.buildings.filter(b => !b.dead && b.faction === this.enemyFaction);

      if (pUnits.length === 0) {
        this._finishBattle(false);
        return;
      }

      // Pametni taktički AI: fokusira ranjene/konvoj/sanitet i pregrupira besposlene neprijatelje
      st.aiTacticCd -= dt;
      if (st.aiTacticCd <= 0) {
        st.aiTacticCd = this._ai().microCd + 0.8;
        const prioTarget = pUnits.find(u => u.isConvoyTruck) || pUnits.find(u => u.def.healer) || pUnits[0];
        eUnits.forEach(eu => {
          if (eu.dead || eu._cabinGuard) return;
          const nearP = pUnits.find(pu => Math.hypot(pu.x - eu.x, pu.z - eu.z) <= this._ai().sight);
          if (nearP && !eu.attackTarget) {
            eu.attackTarget = prioTarget && Math.hypot(prioTarget.x - eu.x, prioTarget.z - eu.z) <= 32 ? prioTarget : nearP;
            eu.moveTarget = { x: eu.attackTarget.x, z: eu.attackTarget.z };
          }
        });
      }

      // v47: Otkrivanje skrivenih stealth ciljeva i koliba tek kad im se priđe
      if (st.targetZone && !st.targetZone.discovered && pUnits.some(u => Math.hypot(u.x - st.targetZone.x, u.z - st.targetZone.z) <= 38)) {
        st.targetZone.discovered = true;
        if (st.targetZone.mesh) st.targetZone.mesh.visible = true;
        AUDIO.eva(this._ext('stealthTargetFound', 'Target located!'), true);
      }
      if (st.relayZone && !st.relayZone.discovered && pUnits.some(u => Math.hypot(u.x - st.relayZone.x, u.z - st.relayZone.z) <= 38)) {
        st.relayZone.discovered = true;
        if (st.relayZone.mesh) st.relayZone.mesh.visible = true;
        AUDIO.eva(this._ext('stealthTargetFound', 'Target located!'), true);
      }
      (st.cabins || []).forEach(cb => {
        if (!cb.discovered && pUnits.some(u => Math.hypot(u.x - cb.x, u.z - cb.z) <= 34)) {
          cb.discovered = true;
        }
      });

      // Pickups (Streljivo i Med-paketi)
      st.pickups.forEach(pk => {
        if (pk.taken) return;
        if (pk.box) pk.box.rotation.y += dt * 1.8;
        const finder = pUnits.find(u => Math.hypot(u.x - pk.x, u.z - pk.z) <= 5.5);
        if (finder) {
          pk.taken = true;
          if (pk.mesh) pk.mesh.visible = false;
          AUDIO.playSfx('crate');
          if (pk.kind === 'ammo') {
            pUnits.forEach(u => {
              if (u.unitMaxAmmo > 0) { u.unitAmmo = u.unitMaxAmmo; u._ammoWarned = false; }
            });
            AUDIO.eva(this._ext('op1AmmoPickup', 'Ammo resupplied!'), true);
          } else {
            pUnits.forEach(u => { u.hp = Math.min(u.maxHp, u.hp + Math.round(u.maxHp * 0.55)); });
            AUDIO.eva(this._ext('op1MedPickup', 'Squad healed!'), true);
          }
          this.renderBuildGrid();
        }
      });

      // Minska polja (otkrivanje izviđačem/komandosom, deminiranje komandosom, eksplozija na gaženje)
      st.mines.forEach(mn => {
        if (!mn.armed || mn.disarmed) return;
        const revealer = pUnits.find(u => (u.typeId === 'scout' || u.typeId === 'commando') && !u.isConvoyTruck && Math.hypot(u.x - mn.x, u.z - mn.z) <= 20);
        if (revealer && !mn.revealed) {
          mn.revealed = true;
          if (mn.mesh) mn.mesh.material.opacity = 0.78;
          AUDIO.eva(this._ext('op1MineFound', 'Mine revealed!'), true);
        }
        if (mn.revealed) {
          const disarmer = pUnits.find(u => u.typeId === 'commando' && Math.hypot(u.x - mn.x, u.z - mn.z) <= 7.5);
          if (disarmer) {
            mn.disarmed = true;
            mn.armed = false;
            if (mn.mesh) {
              mn.mesh.material.color.setHex(0x2ecc71);
              mn.mesh.material.opacity = 0.25;
            }
            AUDIO.playSfx('capture', 0.6);
            AUDIO.eva(this._ext('op1MineDisarmed', 'Mine disarmed!'), true);
            return;
          }
        }
        const victim = pUnits.find(u => Math.hypot(u.x - mn.x, u.z - mn.z) <= mn.r * 0.62);
        if (victim) {
          mn.armed = false;
          if (mn.mesh) mn.mesh.material.opacity = 0.1;
          this.spawnExplosion(mn.x, this.getHeight(mn.x, mn.z) + 1, mn.z, 6.0, true);
          AUDIO.playSfx('explosion', 0.9);
          this.damageEntity(victim, 75, null);
          AUDIO.eva(this._ext('op1MineBoom', 'Mine detonated!'), true);
        }
      });

      // Patrole i Stealth / Alarm (1.1 i 1.4) — alarm zove brzi interventni odred!
      st.patrols.forEach(pt => {
        if (!pt.u || pt.u.dead) return;
        if (!pt.u.attackTarget && !pt.u.moveTarget) {
          const dst = pt.toB ? pt.b : pt.a;
          pt.u.moveTarget = { x: dst.x, z: dst.z };
          pt.toB = !pt.toB;
        }
      });

      // v48: Dinamična razina otkrivanja (Heat) u stealth misijama
      if (st.id === 'op1_1' || st.id === 'op1_4') {
        st.heat = st.heat || 0;
        let maxThreat = 0;
        pUnits.forEach(pu => {
          eUnits.forEach(eu => {
            if (eu.dead) return;
            const d = Math.hypot(pu.x - eu.x, pu.z - eu.z);
            const effRange = pu.typeId === 'scout' ? 13 : (pu.moveTarget ? 22 : 16);
            if (d < effRange) maxThreat = Math.max(maxThreat, (1 - d / effRange) * (pu.moveTarget ? 34 : 18));
          });
        });
        if (maxThreat > 0) st.heat = Math.min(100, st.heat + maxThreat * dt);
        else st.heat = Math.max(0, st.heat - 11 * dt);

        if (st.heat >= 100 && !st.heatAlerted) {
          st.heatAlerted = true;
          const anchor = pUnits[0];
          if (anchor) {
            ['sniper', 'at', 'rifle'].forEach((t, i) => {
              const sp = this.spawnUnit(t, this.enemyFaction, anchor.x + 28 + i * 4, anchor.z - 26);
              if (sp) { sp.attackTarget = anchor; sp.moveTarget = { x: anchor.x, z: anchor.z }; }
            });
            AUDIO.eva(this._ext('stealthFlare', 'Flare fired — reinforcements inbound!'), true);
          }
        }
      }

      if ((st.id === 'op1_1' || st.id === 'op1_4') && !st.alarmTriggered) {
        const spotted = (st.heat || 0) >= 100 || eUnits.some(eu => !eu._cabinGuard && pUnits.some(pu => Math.hypot(pu.x - eu.x, pu.z - eu.z) <= 15));
        if (spotted) {
          st.alarmTriggered = true;
          AUDIO.playSfx('alert', 0.85);
          AUDIO.eva(this._ext('op1AlarmReinforce', 'ALARM! Enemy deploying quick-reaction squad!'), true);
          const anchor = pUnits[0];
          // Brzi interventni odred sa sjevera
          ['rifle', 'rifle', 'scout'].forEach((t, i) => {
            const qrf = this.spawnUnit(t, this.enemyFaction, 58 + i * 3, -58);
            if (qrf && anchor) {
              qrf.attackTarget = anchor;
              qrf.moveTarget = { x: anchor.x, z: anchor.z };
            }
          });
          eUnits.forEach(eu => {
            if (!eu.dead && anchor) {
              eu.attackTarget = anchor;
              eu.moveTarget = { x: anchor.x, z: anchor.z };
            }
          });
        }
      }

      // Sekundarni cilj: kolibe bez alarma
      if (st.cabins.length > 0 && !st.secObjDone && !st.alarmTriggered) {
        if (st.cabins.every(cb => cb.guards.every(g => g.dead))) {
          st.secObjDone = true;
          AUDIO.playSfx('promote', 0.8);
          AUDIO.eva(this._ext('op1SecDone', 'Secondary objective completed!'), true);
          
          this.renderBuildGrid();
        }
      }

      // Logika po podmisiji
      if (st.id === 'op1_1') {
        const tz = st.targetZone;
        if (tz && pUnits.some(u => Math.hypot(u.x - tz.x, u.z - tz.z) <= tz.r)) {
          this._finishBattle(true);
        }
      } else if (st.id === 'op1_2') {
        const aliveConvoy = st.convoy.filter(v => !v.dead);
        if (aliveConvoy.length === 0) {
          this._finishBattle(false);
          return;
        }
        const escorts = pUnits.filter(u => !u.isConvoyTruck);
        st.convoyHintCd = Math.max(0, st.convoyHintCd - dt);

        // Ako igrač stoji u žutom krugu samo s pješadijom bez konvoja, podsjeti ga!
        const tz = st.targetZone;
        if (tz && escorts.some(u => Math.hypot(u.x - tz.x, u.z - tz.z) <= tz.r) && !aliveConvoy.some(v => Math.hypot(v.x - tz.x, v.z - tz.z) <= tz.r)) {
          if (st.convoyHintCd <= 0) {
            st.convoyHintCd = 12;
            AUDIO.eva(this._ext('op1BringConvoy', 'Bring the convoy vehicles into the yellow zone!'), true);
          }
        }

        // Pametni konvoj: napreduje kad je pratnja u blizini (28 jed.) i kad nema neprijatelja na 16 jed.
        aliveConvoy.forEach(v => {
          const escortNear = escorts.length === 0 || escorts.some(e => Math.hypot(e.x - v.x, e.z - v.z) <= 28);
          const enemyBlocking = eUnits.some(e => Math.hypot(e.x - v.x, e.z - v.z) <= 18) || eBuilds.some(b => Math.hypot(b.x - v.x, b.z - v.z) <= 20);
          if (!escortNear) {
            v.moveTarget = null;
            if (st.convoyHintCd <= 0) {
              st.convoyHintCd = 14;
              AUDIO.eva(this._ext('op1ConvoyWait', 'Convoy waiting for escort!'), true);
            }
            return;
          }
          if (enemyBlocking) {
            v.moveTarget = null;
            return;
          }
          const wp = st.waypoints[v._wpIdx || 0];
          if (wp) {
            const d = Math.hypot(v.x - wp.x, v.z - wp.z);
            if (d < 9.5 && v._wpIdx < st.waypoints.length - 1) {
              v._wpIdx++;
            }
            const tgtWp = st.waypoints[v._wpIdx];
            v.moveTarget = { x: tgtWp.x, z: tgtWp.z };
          }
          // Zasjeda 1 prije mosta
          if (!st.ambushDone.a1 && v._wpIdx >= 1) {
            st.ambushDone.a1 = true;
            ['rifle', 'rifle', 'at'].forEach((t, i) => {
              const eu = this.spawnUnit(t, this.enemyFaction, v.x - 14 + i * 5, v.z - 16);
              if (eu) { eu.attackTarget = v; eu.moveTarget = { x: v.x, z: v.z }; }
            });
            AUDIO.eva(this._ext('op1Ambush', 'AMBUSH!'), true);
          }
          // Zasjeda 2 poslije mosta
          if (!st.ambushDone.a2 && v._wpIdx >= 4) {
            st.ambushDone.a2 = true;
            ['rifle', 'at', 'apc'].forEach((t, i) => {
              const eu = this.spawnUnit(t, this.enemyFaction, 52, -26 - i * 4);
              if (eu) { eu.attackTarget = v; eu.moveTarget = { x: v.x, z: v.z }; }
            });
            AUDIO.eva(this._ext('op1Ambush', 'AMBUSH!'), true);
          }
        });

        if (tz && aliveConvoy.some(v => Math.hypot(v.x - tz.x, v.z - tz.z) <= tz.r)) {
          this._finishBattle(true);
        }
      } else if (st.id === 'op1_3') {
        const spawnWave = (num, list, ox, oz) => {
          st.wavesSpawned = num;
          const tgt = pUnits[0];
          list.forEach((t, i) => {
            const eu = this.spawnUnit(t, this.enemyFaction, ox + (i - 1) * 4, oz + (i % 2) * 4);
            if (eu && tgt) { eu.attackTarget = tgt; eu.moveTarget = { x: tgt.x, z: tgt.z }; }
          });
          AUDIO.eva(`${this._ext('op1Ambush', 'AMBUSH!')} (${num}/3)`, true);
        };
        if (st.wavesSpawned < 1 && this.time >= 4)  spawnWave(1, ['rifle', 'rifle', 'at', 'scout'], 28, -22);
        if (st.wavesSpawned < 2 && this.time >= 32) spawnWave(2, ['apc', 'rifle', 'rifle', 'at', 'scout'], -44, -26);
        if (st.wavesSpawned < 3 && this.time >= 62) spawnWave(3, ['apc', 'apc', 'rifle', 'at', 'sniper'], 32, 34);
        if (st.wavesSpawned >= 3 && eUnits.length === 0) {
          this._finishBattle(true);
        }
      } else if (st.id === 'op1_4') {
        const rz = st.relayZone;
        if (rz && !st.relayCaptured) {
          const inRelay = pUnits.some(u => Math.hypot(u.x - rz.x, u.z - rz.z) <= rz.r);
          if (inRelay) {
            st.relayProgress = Math.min(100, st.relayProgress + dt * 22);
            if (st.relayProgress >= 100) {
              st.relayCaptured = true;
              st.reconUnlocked = true;
              this.supportCd[this.playerFaction].recon = 0;
              if (AIR && AIR.launchSupport) AIR.launchSupport('recon', this.playerFaction, 48, -48, this);
              AUDIO.playSfx('promote', 0.9);
              AUDIO.eva(this._ext('op1RelayCapt', 'Recon Scan unlocked!'), true);
              this.renderBuildGrid();
            }
          }
        }
        if (eBuilds.length === 0 && st.relayCaptured) {
          this._finishBattle(true);
        }
      } else if (st.id === 'op1_5') {
        const pushEnemy = (key, tAt, list, ox, oz) => {
          if (!st.ambushDone[key] && this.time >= tAt) {
            st.ambushDone[key] = true;
            const tgt = pUnits[0];
            list.forEach((t, i) => {
              const eu = this.spawnUnit(t, this.enemyFaction, ox + i * 4, oz);
              if (eu && tgt) { eu.attackTarget = tgt; eu.moveTarget = { x: tgt.x, z: tgt.z }; }
            });
          }
        };
        pushEnemy('w1', 6,  ['rifle', 'rifle', 'scout', 'at'], 46, -46);
        pushEnemy('w2', 32, ['apc', 'rifle', 'at', 'sniper'], -46, -38);
        pushEnemy('w3', 58, ['apc', 'apc', 'rifle', 'at'], 48, 34);
        pushEnemy('w4', 80, ['apc', 'rifle', 'rifle', 'at', 'scout'], -42, 42);

        if (!st.lossDone && this.time >= 35 && pUnits.length > 1) {
          st.lossDone = true;
          const victim = pUnits.find(u => u.typeId === 'rifle') || pUnits[pUnits.length - 1];
          if (victim) {
            this.spawnExplosion(victim.x, victim.y + 1, victim.z, 6.5, true);
            this.destroyUnit(victim, true);
            AUDIO.eva(this._ext('op1LossTwist', 'Vanguard unit lost!'), true);
          }
        }

        if (!st.bufferArrived && this.surviveLeft <= 0) {
          st.bufferArrived = true;
          st.bufferEndTimer = 3.0;
          ['apc', 'apc', 'scout'].forEach((t, i) => {
            const bu = this.spawnUnit(t, this.playerFaction, -62 + i * 5, 62 - i * 3);
            if (bu) bu.moveTarget = { x: -6 + i * 5, z: 6 };
          });
          AUDIO.playSfx('promote', 0.95);
          AUDIO.eva(this._ext('op1BufferHere', 'Buffer forces arrived!'), true);
        }
        if (st.bufferArrived) {
          st.bufferEndTimer -= dt;
          if (st.bufferEndTimer <= 0) {
            this._finishBattle(true);
          }
        }
      }
    },


    // =========================================================
    // UNIVERZALNI TAKTIČKI DIRECTOR ZA OPERACIJE 2 – 15 (v41)
    // =========================================================
    _setupDirectorMission(bm) {
      const mode = bm.directorMode;
      const br = (this.map && this.map.bridges && this.map.bridges.length)
        ? this.map.bridges[0]
        : { x: 0, z: 0 };
      const ps = (this.map && this.map.playerSpawn) || { x: -65, z: 65 };
      const es = (this.map && this.map.enemySpawn) || { x: 65, z: -65 };

      const ds = {
        mode,
        meshes: [],
        zones: [],
        batteries: [],
        convoy: [],
        waypoints: [],
        targetZone: null,
        rescueZone: null,
        rescued: false,
        progress: 0,
        wavesSpawned: 0,
        totalWaves: mode === 'hero_defense' ? 7 : (bm.waves || 3),
        waveCd: mode === 'hero_defense' ? 90 : 14,
        allyTimer: bm.allies ? 35 : 0,
        allySpawned: false,
        batteryFireCd: 18,
        ambushDone: {},
        secAwarded: false
      };
      this.dirState = ds;

      const addRing = (x, z, r, col, beam = true) => {
        const m = this._makeScriptBeacon(x, z, r, col, beam);
        ds.meshes.push(m);
        return m;
      };

      if (mode === 'infiltration_rescue') {
        const rx = es.x * 0.58;
        const rz = es.z * 0.58;
        const rMesh = addRing(rx, rz, 13, 0x00e5ff, true);
        rMesh.visible = false; // Skriveno dok izvidnica ne pronađe cilj!
        const eMesh = addRing(ps.x * 0.82, ps.z * 0.82, 15, 0x2ecc71, true);
        eMesh.visible = false; // EVAC se pali tek nakon spašavanja!

        ds.rescueZone = { x: rx, z: rz, r: 13, discovered: false, mesh: rMesh };
        ds.targetZone = { x: ps.x * 0.82, z: ps.z * 0.82, r: 15, mesh: eMesh };
        ds.patrols = [];
        ds.alarmed = false;

        // Snažan garnizon oko cilja + 3 pokretne patrole po karti
        this.spawnBuilding('bunker', this.enemyFaction, rx - 14, rz + 12, true);
        this.spawnBuilding('bunker', this.enemyFaction, rx + 14, rz - 10, true);
        ['rifle', 'rifle', 'at', 'scout', 'apc'].forEach((t, i) => {
          this.spawnUnit(t, this.enemyFaction, rx + (i - 2) * 5, rz + (i % 2 === 0 ? 8 : -8));
        });
        const patrolPts = [
          { a: { x: -35, z: 35 }, b: { x: 15, z: -10 } },
          { a: { x: 10, z: 30 },  b: { x: 45, z: -20 } },
          { a: { x: -20, z: -30 }, b: { x: 30, z: -55 } }
        ];
        patrolPts.forEach((pp, idx) => {
          const u1 = this.spawnUnit(idx === 2 ? 'apc' : 'rifle', this.enemyFaction, pp.a.x, pp.a.z);
          const u2 = this.spawnUnit('scout', this.enemyFaction, pp.a.x + 4, pp.a.z + 3);
          if (u1) ds.patrols.push({ u: u1, a: pp.a, b: pp.b, toB: true });
          if (u2) ds.patrols.push({ u: u2, a: pp.a, b: pp.b, toB: true });
        });
      } else if (mode === 'convoy_escort') {
        ds.waypoints = [
          { x: ps.x * 0.65, z: ps.z * 0.65 },
          { x: br.x - 14, z: br.z + 14 },
          { x: br.x, z: br.z },
          { x: br.x + 16, z: br.z - 16 },
          { x: es.x * 0.72, z: es.z * 0.72 }
        ];
        ds.targetZone = { x: es.x * 0.72, z: es.z * 0.72, r: 16 };
        addRing(ds.targetZone.x, ds.targetZone.z, 16, 0xf1c40f, true);
        for (let i = 0; i < 2; i++) {
          const v = this.spawnUnit(i === 0 ? 'apc' : 'scout', this.playerFaction, ps.x + 6 + i * 5, ps.z - 6 - i * 4);
          if (v) {
            v.isConvoyTruck = true;
            v.maxHp = Math.round(v.maxHp * 1.6);
            v.hp = v.maxHp;
            v._wpIdx = 0;
            ds.convoy.push(v);
          }
        }
      } else if (mode === 'capture_zones') {
        const pts = [
          { x: -32, z: 26 },
          { x: 0, z: 0 },
          { x: 32, z: -26 }
        ];
        pts.forEach(pt => {
          const rx = this.map && this.map.isWater(pt.x, pt.z) ? br.x + 12 : pt.x;
          const rz = this.map && this.map.isWater(pt.x, pt.z) ? br.z - 12 : pt.z;
          const mesh = addRing(rx, rz, 13, 0xf1c40f, false);
          ds.zones.push({ x: rx, z: rz, r: 13, owner: 'neutral', mesh });
        });
      } else if (mode === 'siege_capture') {
        ds.targetZone = { x: es.x * 0.85, z: es.z * 0.85, r: 18 };
        addRing(ds.targetZone.x, ds.targetZone.z, 18, 0x00d2d3, true);
      } else if (mode === 'bridgehead_assault') {
        ds.targetZone = { x: br.x + 16, z: br.z - 16, r: 16 };
        addRing(ds.targetZone.x, ds.targetZone.z, 16, 0xf1c40f, true);
      } else if (mode === 'counter_battery') {
        const bCoords = [
          { x: es.x * 0.65, z: es.z * 0.85 },
          { x: es.x * 0.85, z: es.z * 0.55 },
          { x: es.x * 0.45, z: es.z * 0.45 }
        ];
        bCoords.forEach(c => {
          const b = this.spawnBuilding('turret', this.enemyFaction, c.x, c.z, true);
          if (b) {
            b.maxHp = Math.round(b.maxHp * 1.25);
            b.hp = b.maxHp;
            ds.batteries.push(b);
          }
        });
      } else if (mode === 'hero_defense') {
        this.surviveLeft = 90 + 40 * ds.totalWaves;
        ds.targetZone = { x: ps.x, z: ps.z, r: 18 };
        addRing(ps.x, ps.z, 18, 0x3498db, false);
      } else if (mode === 'grand_offensive') {
        ds.targetZone = { x: es.x, z: es.z, r: 20 };
        addRing(es.x, es.z, 20, 0xe74c3c, true);
      }
    },

    _getDirectorHudText() {
      const ds = this.dirState;
      const base = MISSIONS.getObjText(this.mission, I18N.lang);
      if (!ds) return base;
      if (ds.mode === 'convoy_escort') {
        const alive = ds.convoy.filter(v => !v.dead).length;
        return `${base} • ${this._ext('op1ConvoyAlive', 'Convoy')}: ${alive}/${ds.convoy.length}`;
      }
      if (ds.mode === 'capture_zones') {
        const held = ds.zones.filter(z => z.owner === this.playerFaction).length;
        return `${base} • ${this._ext('dirZoneHeld', 'Zones')}: ${held}/${ds.zones.length} (${Math.round(ds.progress)}%)`;
      }
      if (ds.mode === 'siege_capture') {
        return `${base} • ${this._ext('dirSiegeProg', 'Capture')}: ${Math.round(ds.progress)}%`;
      }
      if (ds.mode === 'bridgehead_assault') {
        return `${base} • ${this._ext('dirBridgeProg', 'Bridgehead')}: ${Math.round(ds.progress)}%`;
      }
      if (ds.mode === 'counter_battery') {
        const left = ds.batteries.filter(b => b && !b.dead).length;
        return `${base} • ${this._ext('dirBatteriesLeft', 'Batteries')}: ${left}/${ds.batteries.length}`;
      }
      if (ds.mode === 'hero_defense') {
        return `${base} • ${this._ext('op1WaveOf', 'Wave')} ${ds.wavesSpawned} ${{ de: 'von', en: 'of' }[I18N.lang] || 'od'} ${ds.totalWaves} • ${Math.ceil(this.surviveLeft)}s`;
      }
      if (ds.mode === 'infiltration_rescue') {
        return `${base} • ${ds.rescued ? this._ext('hudEvac', 'IZVLAČENJE!') : this._ext('hudLocate', 'PRONAĐI')}`;
      }
      const eLeft = this.buildings.filter(b => !b.dead && b.faction === this.enemyFaction).length;
      return `${base} • ${this._ext('cpTargetsPrefix', 'Targets')}: ${eLeft}`;
    },

    _awardDirectorSecondary() {
      const ds = this.dirState;
      if (!ds || ds.secAwarded) return;
      ds.secAwarded = true;
      
      AUDIO.eva(this._ext('dirSecBonus', 'Secondary goal completed – medal earned!'), true);
    },

    _updateDirectorMission(dt) {
      const ds = this.dirState;
      if (!ds || this.endShown) return;

      const pBuilds = this.buildings.filter(b => !b.dead && b.faction === this.playerFaction);
      const pUnits = this.units.filter(u => !u.dead && u.faction === this.playerFaction);
      const eBuilds = this.buildings.filter(b => !b.dead && b.faction === this.enemyFaction);
      const eUnits = this.units.filter(u => !u.dead && u.faction === this.enemyFaction);

      if ((pBuilds.length === 0 && pUnits.length === 0) || (this.mission.noBase && pUnits.length === 0)) {
        this._finishBattle(false);
        return;
      }

      // Saveznička pojačanja (Op 11, 13, 14, 15)
      if (ds.allyTimer > 0 && !ds.allySpawned && this.time >= ds.allyTimer) {
        ds.allySpawned = true;
        const ps = (this.map && this.map.playerSpawn) || { x: -65, z: 65 };
        ['tank_med', 'apc', 'rifle', 'at'].forEach((t, i) => {
          this.spawnUnit(t, this.playerFaction, ps.x + 8 + i * 4, ps.z - 8);
        });
        AUDIO.playSfx('promote', 0.85);
        AUDIO.eva(this._ext('dirAlliesArrive', 'Allied forces entering sector!'), true);
      }

      const mode = ds.mode;
      if (mode === 'infiltration_rescue') {
        if (pUnits.length === 0) { this._finishBattle(false); return; }

        // Aktivne neprijateljske patrole
        (ds.patrols || []).forEach(pt => {
          if (!pt.u || pt.u.dead) return;
          if (!pt.u.attackTarget && !pt.u.moveTarget) {
            const dst = pt.toB ? pt.b : pt.a;
            pt.u.moveTarget = { x: dst.x, z: dst.z };
            pt.toB = !pt.toB;
          }
        });

        // Otkrivanje skrivenog cilja tek kad igrač priđe unutar 38 jed.
        if (ds.rescueZone && !ds.rescueZone.discovered) {
          if (pUnits.some(u => Math.hypot(u.x - ds.rescueZone.x, u.z - ds.rescueZone.z) <= 38)) {
            ds.rescueZone.discovered = true;
            if (ds.rescueZone.mesh) ds.rescueZone.mesh.visible = true;
            AUDIO.eva(this._ext('stealthTargetFound', 'Target located!'), true);
          }
        }

        // Alarm ako neprijatelj spazi igrača blizu -> obližnje patrole kreću u lov
        if (!ds.alarmed) {
          const spotted = eUnits.some(eu => pUnits.some(pu => Math.hypot(pu.x - eu.x, pu.z - eu.z) <= 20));
          if (spotted) {
            ds.alarmed = true;
            const anchor = pUnits[0];
            eUnits.forEach(eu => {
              if (!eu.dead && Math.hypot(eu.x - anchor.x, eu.z - anchor.z) < 75) {
                eu.attackTarget = anchor;
                eu.moveTarget = { x: anchor.x, z: anchor.z };
              }
            });
            AUDIO.eva(this._ext('stealthHunters', 'Alert! Enemy hunter squads converging!'), true);
          }
        }

        if (!ds.rescued && ds.rescueZone) {
          if (pUnits.some(u => Math.hypot(u.x - ds.rescueZone.x, u.z - ds.rescueZone.z) <= ds.rescueZone.r)) {
            ds.rescued = true;
            ds.rescueZone.discovered = true;
            if (ds.rescueZone.mesh) ds.rescueZone.mesh.visible = false;
            if (ds.targetZone && ds.targetZone.mesh) ds.targetZone.mesh.visible = true;

            ['rifle', 'medic'].forEach((t, i) => {
              this.spawnUnit(t, this.playerFaction, ds.rescueZone.x + i * 3, ds.rescueZone.z);
            });

            // Presretači koji pokušavaju zatvoriti put prema EVAC zoni!
            const midX = (ds.rescueZone.x + ds.targetZone.x) * 0.5;
            const midZ = (ds.rescueZone.z + ds.targetZone.z) * 0.5;
            ['apc', 'rifle', 'rifle', 'at'].forEach((t, i) => {
              const hu = this.spawnUnit(t, this.enemyFaction, midX + (i - 1.5) * 6, midZ + 12);
              if (hu) hu.moveTarget = { x: ds.rescueZone.x, z: ds.rescueZone.z };
            });

            AUDIO.playSfx('capture', 0.85);
            AUDIO.eva(this._ext('stealthEvacRevealed', 'Hostages secured! Fight to EVAC!'), true);
          }
        } else if (ds.rescued && ds.targetZone) {
          if (pUnits.some(u => Math.hypot(u.x - ds.targetZone.x, u.z - ds.targetZone.z) <= ds.targetZone.r)) {
            if (this.stats.lost <= 2) this._awardDirectorSecondary();
            this._finishBattle(true);
          }
        }
      } else if (mode === 'convoy_escort') {
        const alive = ds.convoy.filter(v => !v.dead);
        if (alive.length === 0) { this._finishBattle(false); return; }
        const escorts = pUnits.filter(u => !u.isConvoyTruck);
        alive.forEach(v => {
          const escortNear = escorts.length === 0 || escorts.some(e => Math.hypot(e.x - v.x, e.z - v.z) <= 30);
          const blocked = eUnits.some(e => Math.hypot(e.x - v.x, e.z - v.z) <= 18);
          if (!escortNear || blocked) { v.moveTarget = null; return; }
          const wp = ds.waypoints[v._wpIdx || 0];
          if (wp) {
            if (Math.hypot(v.x - wp.x, v.z - wp.z) < 10 && v._wpIdx < ds.waypoints.length - 1) v._wpIdx++;
            const tgt = ds.waypoints[v._wpIdx];
            v.moveTarget = { x: tgt.x, z: tgt.z };
          }
          if (!ds.ambushDone.a1 && v._wpIdx >= 2) {
            ds.ambushDone.a1 = true;
            ['rifle', 'at', 'apc'].forEach((t, i) => {
              const eu = this.spawnUnit(t, this.enemyFaction, v.x + 12 + i * 3, v.z - 14);
              if (eu) { eu.attackTarget = v; eu.moveTarget = { x: v.x, z: v.z }; }
            });
            AUDIO.eva(this._ext('op1Ambush', 'AMBUSH!'), true);
          }
        });
        if (ds.targetZone && alive.some(v => Math.hypot(v.x - ds.targetZone.x, v.z - ds.targetZone.z) <= ds.targetZone.r)) {
          if (alive.length === ds.convoy.length) this._awardDirectorSecondary();
          this._finishBattle(true);
        }
      } else if (mode === 'capture_zones') {
        let pHeld = 0;
        ds.zones.forEach(z => {
          const pIn = pUnits.some(u => Math.hypot(u.x - z.x, u.z - z.z) <= z.r);
          const eIn = eUnits.some(u => Math.hypot(u.x - z.x, u.z - z.z) <= z.r);
          if (pIn && !eIn) z.owner = this.playerFaction;
          else if (eIn && !pIn) z.owner = this.enemyFaction;
          if (z.owner === this.playerFaction) pHeld++;
          if (z.mesh && z.mesh.children && z.mesh.children[0]) {
            z.mesh.children[0].material.color.setHex(
              z.owner === this.playerFaction ? 0x2ecc71 : (z.owner === this.enemyFaction ? 0xe74c3c : 0xf1c40f)
            );
          }
        });
        // v43: AI aktivno šalje udarne odrede da preotme tvoje zone!
        ds.contestCd = (ds.contestCd || 18) - dt;
        if (ds.contestCd <= 0 && pHeld >= 1) {
          ds.contestCd = 24;
          const targetZ = ds.zones.find(z => z.owner === this.playerFaction);
          if (targetZ) {
            const idleE = eUnits.filter(u => !u.attackTarget).slice(0, 4);
            idleE.forEach(eu => { eu.moveTarget = { x: targetZ.x, z: targetZ.z }; });
            if (idleE.length < 2) {
              const es = (this.map && this.map.enemySpawn) || { x: 65, z: -65 };
              const pArmor = pUnits.filter(u => ['tank_med', 'tank_heavy', 'apc'].includes(u.typeId)).length;
              const sq = pArmor >= 2 ? ['at', 'at', 'tank_med'] : ['apc', 'rifle', 'at'];
              sq.forEach((t, i) => {
                const eu = this.spawnUnit(t, this.enemyFaction, es.x + (i - 1) * 4, es.z);
                if (eu) eu.moveTarget = { x: targetZ.x, z: targetZ.z };
              });
            }
            AUDIO.eva(this._ext('aiContestZone', 'Enemy contesting your zone!'), true);
          }
        }
        if (pHeld >= 2) ds.progress = Math.min(100, ds.progress + dt * (pHeld === ds.zones.length ? 2.8 : 1.5));
        if (ds.progress >= 100 || (eBuilds.length === 0 && eUnits.length === 0)) {
          if (pHeld === ds.zones.length) this._awardDirectorSecondary();
          this._finishBattle(true);
        }
      } else if (mode === 'siege_capture') {
        const tz = ds.targetZone;
        const pIn = tz && pUnits.some(u => Math.hypot(u.x - tz.x, u.z - tz.z) <= tz.r);
        if (pIn) ds.progress = Math.min(100, ds.progress + dt * 5.0);
        if (ds.progress >= 100 || eBuilds.length === 0) {
          if (this.mission.blackout) {
            this.power[this.enemyFaction] = { gen: 0, use: 200 };
            AUDIO.eva(this._ext('dirBlackout', 'Enemy grid blackout!'), true);
          }
          this.capturedArmorUnlocked = true;
          if (this.stats.lost <= 10) this._awardDirectorSecondary();
          this._finishBattle(true);
        }
      } else if (mode === 'bridgehead_assault') {
        const tz = ds.targetZone;
        const pIn = tz && pUnits.some(u => Math.hypot(u.x - tz.x, u.z - tz.z) <= tz.r);
        if (pIn) ds.progress = Math.min(100, ds.progress + dt * 6.0);
        if (ds.progress >= 100 && eBuilds.length <= 1) {
          if (this.stats.lost <= 6) this._awardDirectorSecondary();
          this._finishBattle(true);
        }
      } else if (mode === 'counter_battery') {
        const aliveB = ds.batteries.filter(b => b && !b.dead);
        ds.batteryFireCd -= dt;
        if (ds.batteryFireCd <= 0 && aliveB.length > 0) {
          ds.batteryFireCd = 24;
          const tgt = pUnits[0] || pBuilds[0];
          if (tgt && AIR && AIR.launchSupport) {
            AIR.launchSupport('artillery', this.enemyFaction, tgt.x, tgt.z, this);
            AUDIO.eva(this._ext('dirBatteryFire', 'Enemy battery firing!'), true);
          }
        }
        if (aliveB.length === 0) {
          if (this.stats.lost <= 4) this._awardDirectorSecondary();
          this._finishBattle(true);
        }
      } else if (mode === 'hero_defense') {
        ds.waveCd -= dt;
        if (ds.waveCd <= 0 && ds.wavesSpawned < ds.totalWaves) {
          ds.wavesSpawned++;
          ds.waveCd = 40;
          const es = (this.map && this.map.enemySpawn) || { x: 65, z: -65 };
          const tgt = pBuilds[0] || pUnits[0];
          const ep = this.battleEpoch || 1;
          const pArmorCnt = pUnits.filter(u => ['tank_med', 'tank_heavy', 'apc'].includes(u.typeId)).length;
          const pAirCnt = pUnits.filter(u => u.def.isAir).length;
          const pool = pAirCnt >= 1
            ? ['aa_veh', 'aa_inf', 'tank_med', 'apc']
            : (pArmorCnt >= 2
                ? (ep <= 2 ? ['at', 'at', 'apc', 'tank_med'] : ['tank_heavy', 'at', 'vbr', 'tank_med'])
                : (ep <= 2 ? ['apc', 'rifle', 'flamer', 'at'] : ['tank_med', 'vbr', 'apc', 'sniper']));
          for (let i = 0; i < 3 + ds.wavesSpawned; i++) {
            const t = pool[i % pool.length];
            const eu = this.spawnUnit(t, this.enemyFaction, es.x + (i - 2) * 4, es.z);
            if (eu && tgt) { eu.attackTarget = tgt; eu.moveTarget = { x: tgt.x, z: tgt.z }; }
          }
          AUDIO.eva(`${this._ext('op1WaveOf', 'Wave')} ${ds.wavesSpawned} ${{ de: 'von', en: 'of' }[I18N.lang] || 'od'} ${ds.totalWaves}`, true);
        }
        if (this.surviveLeft <= 0) {
          if (this.stats.lost <= 10) this._awardDirectorSecondary();
          this._finishBattle(true);
        }
      } else if (mode === 'grand_offensive') {
        if (eBuilds.length === 0) {
          if (this.stats.lost <= 12) this._awardDirectorSecondary();
          this._finishBattle(true);
        }
      }
    },

    _spawnPresetBase(faction, origin, buildList, unitList) {
      const dir = origin.x < 0 ? 1 : -1;
      const slots = [
        [0, 0],
        [-13 * dir, 2 * dir],
        [13 * dir, 4 * dir],
        [12 * dir, -11 * dir],
        [-12 * dir, -12 * dir],
        [0, -14 * dir],
        [-22 * dir, -6 * dir],
        [22 * dir, -2 * dir],
        [-4 * dir, 14 * dir],
        [14 * dir, 14 * dir],
        [20 * dir, -15 * dir],
        [-20 * dir, 12 * dir],
        [6 * dir, -22 * dir],
        [24 * dir, -20 * dir],
        [-14 * dir, -22 * dir],
        [26 * dir, 10 * dir]
      ];

      buildList.forEach((bType, idx) => {
        const sl = slots[idx % slots.length];
        let bx = origin.x + sl[0];
        let bz = origin.z + sl[1];
        bx = Math.max(-140, Math.min(140, bx));
        bz = Math.max(-140, Math.min(140, bz));
        this.spawnBuilding(bType, faction, bx, bz, true);
      });

      unitList.forEach((uType, idx) => {
        const ang = (idx / Math.max(1, unitList.length)) * Math.PI * 2;
        const rad = 11 + (idx % 3) * 3.5;
        let ux = origin.x + Math.cos(ang) * rad + dir * 10;
        let uz = origin.z + Math.sin(ang) * rad - dir * 10;
        ux = Math.max(-140, Math.min(140, ux));
        uz = Math.max(-140, Math.min(140, uz));
        if (this.map.isWater(ux, uz) && !(DATA.UNITS[uType] && DATA.UNITS[uType].isAir)) {
          ux = origin.x + dir * 8;
          uz = origin.z - dir * 8;
        }
        this.spawnUnit(uType, faction, ux, uz);
      });
    },

    // =========================================================
    // STVARANJE ZGRADA I JEDINICA
    // =========================================================
    spawnBuilding(typeId, faction, x, z, isInitial = false) {
      const def = DATA.BUILDINGS[typeId];
      if (!def) return null;
      const mesh = MODELS.createBuilding(typeId, faction);
      const y = this.getHeight(x, z);
      mesh.position.set(x, y, z);

      const constructing = !isInitial;
      const buildTime = def.buildTime || Math.max(2, Math.min(9, +(1 + (def.cost || 600) / 320).toFixed(1)));
      if (constructing) {
        mesh.scale.y = 0.05;
      }
      this.scene.add(mesh);

      const techB = (TECH && faction === this.playerFaction) ? TECH.getBonuses() : { buildHpMult: 1.0 };
      const hpMult = faction === this.playerFaction ? this.diffCfg.playerHpMult * techB.buildHpMult : this._enemyHpMult();
      const maxHp = Math.round(def.hp * hpMult);
      const b = {
        id: this.nextId++,
        kind: 'building',
        typeId, def, faction,
        x, y, z,
        hp: constructing ? Math.max(1, Math.round(maxHp * 0.1)) : maxHp,
        maxHp,
        radius: def.size * 0.95,
        fireCd: 0,
        constructing,
        buildTime,
        buildProgress: constructing ? 0 : buildTime,
        dead: false,
        mesh
      };

      this.buildings.push(b);

      if (!constructing) {
        if (typeId === 'airfield') AIR.initAirfield(b);
        this.recalcPower();
        // Rafinerija automatski daje besplatnog kamiona za rudu
        if (def.spawnsHarvester && (!isInitial || !this.units.some(u => u.faction === faction && u.typeId === 'harvester'))) {
          const hx = x + (faction === this.playerFaction ? 7 : -7);
          const hz = z + (faction === this.playerFaction ? -5 : 5);
          this.spawnUnit('harvester', faction, hx, hz);
        }
      }
      return b;
    },

    _onBuildingComplete(b) {
      if (b.dead) return;
      if (b.typeId === 'airfield') AIR.initAirfield(b);
      this.recalcPower();

      if (b.def.spawnsHarvester) {
        const hx = b.x + (b.faction === this.playerFaction ? 7 : -7);
        const hz = b.z + (b.faction === this.playerFaction ? -5 : 5);
        this.spawnUnit('harvester', b.faction, hx, hz);
      }

      if (b.faction === this.playerFaction) {
        AUDIO.playSfx('build', 0.8);
        AUDIO.eva('buildReady');
        this.renderBuildGrid();
        this.updateHud();
      }
    },

    spawnUnit(typeId, faction, x, z) {
      const def = DATA.UNITS[typeId];
      if (!def) return null;
      const mesh = MODELS.createUnit(typeId, faction);
      const y = this.getHeight(x, z);
      mesh.position.set(x, y, z);
      this.scene.add(mesh);

      const techB = (TECH && faction === this.playerFaction) ? TECH.getBonuses() : { hpMult: 1.0 };
      const evo = (TECH && faction === 'hv') ? TECH.getUnitEvolution(typeId, this.battleEpoch, faction) : null;
      const evoHp = evo ? evo.hp : 1.0;
      const hpMult = faction === this.playerFaction ? this.diffCfg.playerHpMult * techB.hpMult * evoHp : this._enemyHpMult();
      const u = {
        id: this.nextId++,
        kind: 'unit',
        typeId, def, faction,
        x, y, z,
        rotY: faction === this.playerFaction ? Math.PI * 0.25 : -Math.PI * 0.75,
        hp: Math.round(def.hp * hpMult),
        maxHp: Math.round(def.hp * hpMult),
        radius: def.cat === 'infantry' ? 0.9 : 2.2,
        moveTarget: null,
        attackTarget: null,
        fireCd: 0,
        kills: 0,
        rank: 0,
        cargo: 0,
        harvestState: def.isHarvester ? 'to_ore' : null,
        garrisonedIn: null,
        dead: false,
        mesh
      };

      if (def.isAir) {
        AIR.initAircraft(u, this);
      }
      if (this.mission && this.mission.limitedAmmo && faction === this.playerFaction && this._initUnitAmmo) {
        this._initUnitAmmo(u);
      }
      this.units.push(u);
      return u;
    },

    hasReqs(faction, reqList) {
      if (!reqList || !reqList.length) return true;
      return reqList.every(r => this.buildings.some(b => !b.dead && !b.constructing && b.faction === faction && b.typeId === r));
    },

    recalcPower() {
      ['hv', 'sv'].forEach(f => {
        let gen = 0, use = 0;
        this.buildings.forEach(b => {
          if (b.dead || b.constructing || b.faction !== f) return;
          const p = b.def.power || 0;
          if (p >= 0) gen += p;
          else use += Math.abs(p);
        });
        this.power[f] = { gen, use };
      });
    },

    isLowPower(faction) {
      const p = this.power[faction];
      return p && p.use > p.gen;
    },

    // =========================================================
    // GRADNJA, OBUKA, POTPORE I ALATI
    // =========================================================
    renderBuildGrid() {
      const grid = document.getElementById('build-grid');
      if (!grid) return;
      grid.innerHTML = '';
      const lang = I18N.lang;
      const f = this.playerFaction;

      if (this.mission && this.mission.noBase) {
        if (this.activeCat === 'support') {
          const sup = DATA.SUPPORTS.recon;
          if (sup) {
            const ok = Boolean(this.scriptState && this.scriptState.reconUnlocked);
            const cd = Math.ceil(this.supportCd[f].recon || 0);
            const card = document.createElement('div');
            card.className = 'build-card' + (!ok || cd > 0 ? ' locked' : '') + (this.supportAim === 'recon' ? ' active-place' : '');
            card.innerHTML = `
              <div class="bc-icon">${sup.icon}</div>
              <div class="bc-name">${sup.name[lang] || sup.name.hr}</div>
              <div class="bc-cost">${cd > 0 ? cd + 's' : (ok ? 'READY' : '🔒')}</div>
              ${!ok ? `<div class="bc-req">${this._ext('op1RelayProg', 'Relay')}</div>` : ''}
            `;
            card.addEventListener('click', () => {
              if (!ok || cd > 0) return;
              AUDIO.playSfx('click');
              this.cancelPlaceAndTools();
              this.supportAim = 'recon';
              this.renderBuildGrid();
            });
            grid.appendChild(card);
          }
          return;
        }
        const infoCard = document.createElement('div');
        infoCard.className = 'build-card';
        infoCard.style.minWidth = '220px';
        infoCard.style.maxWidth = '320px';
        infoCard.style.textAlign = 'left';
        const pUnits = this.units.filter(u => !u.dead && u.faction === f && u.unitMaxAmmo > 0);
        const totAmmo = pUnits.reduce((a, u) => a + (u.unitAmmo || 0), 0);
        const maxAmmo = pUnits.reduce((a, u) => a + (u.unitMaxAmmo || 0), 0);
        const secDone = this.scriptState && this.scriptState.secObjDone;
        const secFail = this.scriptState && this.scriptState.alarmTriggered;
        const secBadge = secDone ? '✅' : (secFail ? '❌' : '⬜');
        infoCard.innerHTML = `
          <div class="bc-name" style="color:#f1c40f;font-size:0.74rem;">${this._ext('op1NoBaseTitle', 'No-Base Infiltration')}</div>
          <div class="bc-req" style="color:#d5dbdb;font-size:0.65rem;">${this._ext('op1NoBaseDesc', 'Manage ammo & medkits.')}</div>
          ${this.mission.limitedAmmo ? `<div class="bc-cost" style="font-size:0.7rem;">🔫 ${this._ext('op1AmmoLabel', 'Ammo')}: ${totAmmo}/${maxAmmo} • ${secBadge}</div>` : ''}
        `;
        grid.appendChild(infoCard);
        return;
      }

      if (this.activeCat === 'support') {
        Object.values(DATA.SUPPORTS).forEach(sup => {
          const ok = this.hasReqs(f, sup.req);
          const cd = Math.ceil(this.supportCd[f][sup.id] || 0);
          const card = document.createElement('div');
          card.className = 'build-card' + (!ok || cd > 0 ? ' locked' : '') + (this.supportAim === sup.id ? ' active-place' : '');
          card.innerHTML = `
            <div class="bc-icon">${sup.icon}</div>
            <div class="bc-name">${sup.name[lang] || sup.name.hr}</div>
            <div class="bc-cost">${cd > 0 ? cd + 's' : (ok ? 'READY' : '')}</div>
            ${!ok ? `<div class="bc-req">${I18N.t('needReq')} ${sup.req.map(r => DATA.BUILDINGS[r].icon).join(' ')}</div>` : ''}
          `;
          card.addEventListener('pointerenter', () => this._showCardInfo(sup.icon, sup.name[lang] || sup.name.hr, sup.id));
          card.addEventListener('click', () => {
            this._showCardInfo(sup.icon, sup.name[lang] || sup.name.hr, sup.id);
            if (!ok || cd > 0) return;
            AUDIO.playSfx('click');
            this.cancelPlaceAndTools();
            this.supportAim = sup.id;
            AUDIO.eva((sup.name[lang] || sup.name.hr) + ' — ' + (lang === 'en' ? 'select target' : 'odaberi metu'));
            this.renderBuildGrid();
          });
          grid.appendChild(card);
        });

        // Faza 3: Aktivne doktrine iz stabla tehnologija
        if (TECH && TECH.ACTIVE_DOCTRINES) {
          const st = TECH.load();
          TECH.ACTIVE_DOCTRINES.forEach(doc => {
            const unlocked = !doc.reqNode || st.unlocked.includes(doc.reqNode);
            const cd = Math.ceil(this.doctrineCd[doc.id] || 0);
            const activeLeft = Math.ceil(this.activeBuffs[doc.effect] || 0);
            const card = document.createElement('div');
            card.className = 'build-card doctrine-card'
              + (!unlocked || cd > 0 ? ' locked' : '')
              + (activeLeft > 0 ? ' active-buff' : '');
            const dName = doc.name[lang] || doc.name.hr;
            const dRole = doc.role[lang] || doc.role.hr;
            const statusTxt = activeLeft > 0 ? `AKT ${activeLeft}s` : (cd > 0 ? `${cd}s` : (unlocked ? 'DOKTRINA' : '🔒'));
            card.innerHTML = `
              <div class="bc-icon">${doc.icon}</div>
              <div class="bc-name">${dName}</div>
              <div class="bc-cost">${statusTxt}</div>
              ${!unlocked ? `<div class="bc-req">Stablo</div>` : ''}
            `;
            card.addEventListener('pointerenter', () => {
              const nameEl = document.getElementById('sel-name');
              const statsEl = document.getElementById('sel-stats');
              const roleEl = this._getRoleEl();
              if (nameEl) nameEl.textContent = `${doc.icon} ${dName}`;
              if (statsEl) statsEl.textContent = unlocked ? (cd > 0 ? `Hlađenje: ${cd}s` : 'Spremno') : 'Otključaj u Tehnologijama';
              if (roleEl) roleEl.textContent = dRole;
            });
            card.addEventListener('click', () => {
              const nameEl = document.getElementById('sel-name');
              const statsEl = document.getElementById('sel-stats');
              const roleEl = this._getRoleEl();
              if (nameEl) nameEl.textContent = `${doc.icon} ${dName}`;
              if (statsEl) statsEl.textContent = unlocked ? (cd > 0 ? `Hlađenje: ${cd}s` : 'Aktivirano!') : 'Otključaj u Tehnologijama';
              if (roleEl) roleEl.textContent = dRole;
              if (!unlocked || cd > 0) return;
              AUDIO.playSfx('click');
              this.activateDoctrine(doc);
            });
            grid.appendChild(card);
          });
        }
        return;
      }

      if (this.activeCat === 'building' || this.activeCat === 'defense') {
        Object.values(DATA.BUILDINGS)
          .filter(b => b.cat === this.activeCat)
          .forEach(b => {
            const hasEx = this.buildings.some(x => !x.dead && x.faction === f && x.typeId === b.id);
            const gate = TECH ? TECH.getEpochGate('building', b.id, this.battleEpoch, this.capturedArmorUnlocked, this.mode, hasEx) : { allowed: true, reason: '' };
            const ok = gate.allowed && this.hasReqs(f, b.req);
            const reqText = !gate.allowed
              ? `${I18N.t('needReq')} ${gate.reason}`
              : (!this.hasReqs(f, b.req) ? `${I18N.t('needReq')} ${b.req.map(r => DATA.BUILDINGS[r].icon).join(' ')}` : '');
            const card = document.createElement('div');
            card.className = 'build-card' + (!ok ? ' locked' : '') + (this.placingType === b.id ? ' active-place' : '');
            card.title = b.role || '';
            card.innerHTML = `
              <div class="bc-icon">${b.icon}</div>
              <div class="bc-name">${b.name[lang] || b.name.hr}</div>
              <div class="bc-cost">${b.cost}$</div>
              ${reqText ? `<div class="bc-req">${reqText}</div>` : ''}
            `;
            card.addEventListener('pointerenter', () => this._showCardInfo(b.icon, b.name[lang] || b.name.hr, b.id));
            card.addEventListener('click', () => {
              this._showCardInfo(b.icon, b.name[lang] || b.name.hr, b.id);
              if (!ok) return;
              if (this.credits[f] < b.cost) { AUDIO.eva('noCredits'); return; }
              AUDIO.playSfx('click');
              this.startPlacing(b.id);
            });
            grid.appendChild(card);
          });
        return;
      }

      // Jedinice: infantry / vehicle / air
      Object.values(DATA.UNITS)
        .filter(u => u.cat === this.activeCat)
        .forEach(u => {
          const gate = TECH ? TECH.getEpochGate('unit', u.id, this.battleEpoch, this.capturedArmorUnlocked, this.mode, false) : { allowed: true, reason: '' };
          const cpOk = true;
          const ok = gate.allowed && cpOk && (this.mode === 'campaign' ? true : this.hasReqs(f, u.req));
          const reqText = !gate.allowed
            ? `${I18N.t('needReq')} ${gate.reason}`
            : (!cpOk ? `${I18N.t('needReq')} CP` : '');
          const dispName = this.getDisplayUnitName(u, f, lang);
          const card = document.createElement('div');
          card.className = 'build-card' + (!ok ? ' locked' : '');
          card.innerHTML = `
            <div class="bc-icon">${u.icon}</div>
            <div class="bc-name">${dispName}</div>
            <div class="bc-cost">${u.cost}$</div>
            ${reqText ? `<div class="bc-req">${reqText}</div>` : ''}
          `;
          card.addEventListener('pointerenter', () => this._showCardInfo(u.icon, dispName, u.id));
          card.addEventListener('click', () => {
            this._showCardInfo(u.icon, dispName, u.id);
            if (!ok) return;
            this.trainUnit(u.id, f);
          });
          grid.appendChild(card);
        });
    },

    trainUnit(typeId, faction) {
      const def = DATA.UNITS[typeId];
      if (!def) return false;
      if (faction === this.playerFaction && TECH) {
        const gate = TECH.getEpochGate('unit', typeId, this.battleEpoch, this.capturedArmorUnlocked, this.mode, false);
        if (!gate.allowed) return false;
        if (TECH.isCpUnlockedForType && !TECH.isCpUnlockedForType('unit', typeId)) return false;
      } else if (this.mode !== 'campaign' && !this.hasReqs(faction, def.req)) {
        return false;
      }
      if (this.credits[faction] < def.cost) {
        if (faction === this.playerFaction) AUDIO.eva('noCredits');
        return false;
      }

      // Mlazni avioni zahtijevaju slobodnu pistu na Aerodromu
      if (def.airType === 'jet') {
        const pad = AIR.findFreePad(this, faction);
        if (!pad) {
          if (faction === this.playerFaction) AUDIO.eva('noAirPad');
          return false;
        }
      }

      // Pronađi odgovarajuću zgradu za izlaz jedinice (u kampanji dopusti izlaz i kod HQ/sidra ako nema vojarne)
      const prodType = def.cat === 'infantry' ? 'barracks' : def.cat === 'air' ? 'airfield' : 'warfactory';
      let prod = this.buildings.find(b => !b.dead && !b.constructing && b.faction === faction && b.typeId === prodType);
      if (!prod && faction === this.playerFaction && this.mode === 'campaign') {
        prod = this.buildings.find(b => !b.dead && b.faction === faction && b.typeId === 'hq')
          || this.buildings.find(b => !b.dead && b.faction === faction);
      }
      let sx, sz;
      if (prod) {
        sx = prod.x + (Math.random() - 0.5) * 6;
        sz = prod.z + (faction === this.playerFaction ? -prod.radius - 2.5 : prod.radius + 2.5);
      } else if (faction === this.playerFaction && this.mode === 'campaign') {
        const anchor = this.units.find(x => !x.dead && x.faction === faction) || (this.map && this.map.playerSpawn) || { x: -60, z: 60 };
        sx = anchor.x + (Math.random() - 0.5) * 8;
        sz = anchor.z + (Math.random() - 0.5) * 8;
      } else {
        return false;
      }
      this.credits[faction] -= def.cost;
      const u = this.spawnUnit(typeId, faction, sx, sz);
      if (faction === this.playerFaction) {
        this.stats.built++;
        AUDIO.playSfx('build', 0.7);
        AUDIO.eva(def.isAir ? 'airReady' : 'unitReady');
        this.updateHud();
      }
      return u;
    },

    startPlacing(typeId) {
      this.cancelPlaceAndTools();
      this.placingType = typeId;
      const def = DATA.BUILDINGS[typeId];
      const ghost = new THREE.Mesh(
        new THREE.BoxGeometry(def.size * 1.8, 2.5, def.size * 1.8),
        new THREE.MeshBasicMaterial({ color: 0x2ecc71, transparent: true, opacity: 0.45, wireframe: false })
      );
      ghost.position.set(this.camTarget.x, 1.25, this.camTarget.z);
      this.scene.add(ghost);
      this.placeGhost = ghost;
      this.renderBuildGrid();
    },

    canPlaceBuilding(typeId, faction, x, z) {
      const def = DATA.BUILDINGS[typeId];
      if (!def || !this.map) return false;
      const lim = (this.map.half || 150) - 8;
      if (Math.abs(x) > lim || Math.abs(z) > lim) return false;
      if (this.map.isWater(x, z) || this.map.getHeight(x, z) > 7.5) return false;

      // Mora biti unutar radijusa baze (46 jed. od neke vlastite zgrade)
      const nearOwn = this.buildings.some(b => !b.dead && b.faction === faction && Math.hypot(b.x - x, b.z - z) < 46);
      if (!nearOwn) return false;

      // Ne smije se preklapati s drugom zgradom
      for (const b of this.buildings) {
        if (b.dead) continue;
        if (Math.hypot(b.x - x, b.z - z) < (b.radius + def.size * 0.95 + 1.5)) return false;
      }
      return true;
    },

    toggleTool(mode) {
      const next = this.toolMode === mode ? null : mode;
      this.cancelPlaceAndTools();
      this.toolMode = next;
      document.getElementById('btn-repair').classList.toggle('active', this.toolMode === 'repair');
      document.getElementById('btn-sell').classList.toggle('active', this.toolMode === 'sell');
    },

    cancelPlaceAndTools() {
      this.placingType = null;
      this.supportAim = null;
      this.toolMode = null;
      if (this.placeGhost) {
        this._discard(this.placeGhost);
        this.placeGhost = null;
      }
      const rBtn = document.getElementById('btn-repair');
      const sBtn = document.getElementById('btn-sell');
      if (rBtn) rBtn.classList.remove('active');
      if (sBtn) sBtn.classList.remove('active');
    },

    // =========================================================
    // KONTROLE (MIŠ, TIPKOVNICA, TOUCH)
    // =========================================================
    advanceSkirmishEpoch() {
      if (this.mode !== 'skirmish' || !TECH || !TECH.getNextSkirmishEpochCost) return;
      const info = TECH.getNextSkirmishEpochCost(this.battleEpoch);
      if (!info) return;
      const f = this.playerFaction;
      if (this.credits[f] < info.cost) {
        AUDIO.eva('noCredits');
        return;
      }
      this.credits[f] -= info.cost;
      this.battleEpoch = info.nextEpoch;

      // Blago pojačaj postojeće vlastite jedinice pri prijelazu u novu epohu
      this.units.forEach(u => {
        if (!u.dead && u.faction === f) {
          u.maxHp = Math.round(u.maxHp * 1.08);
          u.hp = Math.min(u.maxHp, u.hp + Math.round(u.maxHp * 0.25));
        }
      });

      const codeEl = document.getElementById('hud-mission-code');
      if (codeEl) codeEl.textContent = 'PVP • E' + this.battleEpoch;
      const epObj = TECH.EPOCHS.find(e => e.id === this.battleEpoch);
      AUDIO.playSfx('promote', 0.9);
      AUDIO.eva(epObj ? `Napredak: ${epObj.name}!` : `Epoha ${this.battleEpoch}!`, true);
      this.renderBuildGrid();
      this.updateHud();
    },

    activateDoctrine(doc) {
      if (!doc) return;
      if ((this.doctrineCd[doc.id] || 0) > 0) return;
      this.doctrineCd[doc.id] = doc.cooldown;
      this.activeBuffs[doc.effect] = doc.duration;

      const f = this.playerFaction;
      if (doc.effect === 'evac') {
        this.units.forEach(u => {
          if (!u.dead && u.faction === f) {
            u.hp = Math.min(u.maxHp, u.hp + Math.round(u.maxHp * 0.35));
          }
        });
      } else if (doc.effect === 'pincer') {
        this.units.forEach(u => {
          if (!u.dead && u.faction === f) {
            u.hp = Math.min(u.maxHp, u.hp + Math.round(u.maxHp * 0.20));
          }
        });
      }

      const lang = I18N.lang;
      const title = doc.name[lang] || doc.name.hr;
      AUDIO.playSfx('promote', 0.85);
      AUDIO.eva(`${doc.icon} ${title} (${doc.duration}s)!`, true);
      this.renderBuildGrid();
    },

    _initInput() {
      const canvas = document.getElementById('game-canvas');
      const selBox = document.getElementById('selection-box');

      window.addEventListener('keydown', e => {
        this.keys[e.code] = true;
        if (e.code === 'Escape') this.cancelPlaceAndTools();
      });
      window.addEventListener('keyup', e => { this.keys[e.code] = false; });

      canvas.addEventListener('contextmenu', e => e.preventDefault());

      canvas.addEventListener('wheel', e => {
        if (!this.running) return;
        this.camDist = Math.max(28, Math.min(130, this.camDist + e.deltaY * 0.05));
      }, { passive: true });

      // Pinch-to-zoom za mobitel
      canvas.addEventListener('touchstart', e => {
        if (e.touches.length === 2) {
          this.pinchDist = Math.hypot(
            e.touches[0].clientX - e.touches[1].clientX,
            e.touches[0].clientY - e.touches[1].clientY
          );
          this.dragKind = null;
        }
      }, { passive: true });

      canvas.addEventListener('touchmove', e => {
        if (e.touches.length === 2 && this.pinchDist > 0) {
          const d = Math.hypot(
            e.touches[0].clientX - e.touches[1].clientX,
            e.touches[0].clientY - e.touches[1].clientY
          );
          this.camDist = Math.max(28, Math.min(130, this.camDist - (d - this.pinchDist) * 0.2));
          this.pinchDist = d;
        }
      }, { passive: true });

      canvas.addEventListener('pointerdown', e => {
        if (!this.running || this.paused) return;
        AUDIO.init();
        if (e.button === 2) {
          // Desni klik na PC: naredba kretanja / napada ili otkaz gradnje
          if (this.placingType || this.supportAim || this.toolMode) {
            this.cancelPlaceAndTools();
            this.renderBuildGrid();
            return;
          }
          this._handleActionAtScreen(e.clientX, e.clientY, true);
          return;
        }

        this.pointerDown = true;
        this.pStart = { x: e.clientX, y: e.clientY };
        this.pLast = { x: e.clientX, y: e.clientY };
        this.dragKind = this.boxMode ? 'box' : (e.shiftKey ? 'box' : 'pan');
      });

      canvas.addEventListener('pointermove', e => {
        if (!this.running || this.paused) return;

        // Pomiči duh zgrade kod postavljanja
        if (this.placingType && this.placeGhost) {
          const pt = this._screenToGround(e.clientX, e.clientY);
          if (pt) {
            this.placeGhost.position.set(pt.x, this.getHeight(pt.x, pt.z) + 1.25, pt.z);
            const ok = this.canPlaceBuilding(this.placingType, this.playerFaction, pt.x, pt.z);
            this.placeGhost.material.color.setHex(ok ? 0x2ecc71 : 0xe74c3c);
          }
        }

        if (!this.pointerDown) return;
        const dx = e.clientX - this.pLast.x;
        const dy = e.clientY - this.pLast.y;
        const total = Math.hypot(e.clientX - this.pStart.x, e.clientY - this.pStart.y);

        if (this.dragKind === 'box' && total > 8) {
          const x = Math.min(this.pStart.x, e.clientX);
          const y = Math.min(this.pStart.y, e.clientY);
          const w = Math.abs(e.clientX - this.pStart.x);
          const h = Math.abs(e.clientY - this.pStart.y);
          selBox.style.display = 'block';
          selBox.style.left = x + 'px';
          selBox.style.top = y + 'px';
          selBox.style.width = w + 'px';
          selBox.style.height = h + 'px';
        } else if (this.dragKind === 'pan' && total > 8) {
          const spd = this.camDist * 0.0022;
          const sinA = Math.sin(this.camAngle);
          const cosA = Math.cos(this.camAngle);
          this.camTarget.x -= (dx * cosA + dy * sinA) * spd;
          this.camTarget.z -= (-dx * sinA + dy * cosA) * spd;
          this.camTarget.x = Math.max(-142, Math.min(142, this.camTarget.x));
          this.camTarget.z = Math.max(-142, Math.min(142, this.camTarget.z));
        }

        this.pLast = { x: e.clientX, y: e.clientY };
      });

      window.addEventListener('pointerup', e => {
        if (!this.pointerDown) return;
        this.pointerDown = false;
        selBox.style.display = 'none';

        const total = Math.hypot(e.clientX - this.pStart.x, e.clientY - this.pStart.y);
        if (this.dragKind === 'box' && total > 12) {
          this._selectInRect(
            Math.min(this.pStart.x, e.clientX),
            Math.min(this.pStart.y, e.clientY),
            Math.max(this.pStart.x, e.clientX),
            Math.max(this.pStart.y, e.clientY)
          );
          if (this.boxMode) {
            this.boxMode = false;
            document.getElementById('qc-box').classList.remove('active');
          }
        } else if (total <= 12) {
          this._handleActionAtScreen(e.clientX, e.clientY, false);
        }
        this.dragKind = null;
      });
    },

    _screenToGround(cx, cy) {
      if (!this.map || !this.map.groundMesh) return null;
      const ndc = new THREE.Vector2(
        (cx / window.innerWidth) * 2 - 1,
        -(cy / window.innerHeight) * 2 + 1
      );
      this.raycaster.setFromCamera(ndc, this.camera);
      const hits = this.raycaster.intersectObject(this.map.groundMesh, false);
      return hits.length ? hits[0].point : null;
    },

    _pickEntityAt(cx, cy) {
      const pt = this._screenToGround(cx, cy);
      if (!pt) return { pt: null, entity: null, neutral: null };

      // Prvo provjeri zrakoplove u projekciji ekrana (jer su visoko u zraku)
      let bestAir = null, bestAirPx = 32;
      const proj = new THREE.Vector3();
      for (const u of this.units) {
        if (u.dead || !u.def.isAir) continue;
        proj.set(u.x, u.y, u.z).project(this.camera);
        const sx = (proj.x * 0.5 + 0.5) * window.innerWidth;
        const sy = (-proj.y * 0.5 + 0.5) * window.innerHeight;
        const dpx = Math.hypot(sx - cx, sy - cy);
        if (dpx < bestAirPx) { bestAirPx = dpx; bestAir = u; }
      }
      if (bestAir) return { pt, entity: bestAir, neutral: null };

      // Jedinice na tlu
      let best = null, bestD = 4.5;
      for (const u of this.units) {
        if (u.dead || u.def.isAir || u.garrisonedIn) continue;
        const d = Math.hypot(u.x - pt.x, u.z - pt.z);
        if (d < Math.max(2.6, u.radius + 1.2) && d < bestD) { bestD = d; best = u; }
      }
      if (best) return { pt, entity: best, neutral: null };

      // Zgrade
      for (const b of this.buildings) {
        if (b.dead) continue;
        const d = Math.hypot(b.x - pt.x, b.z - pt.z);
        if (d < b.radius + 1.6) return { pt, entity: b, neutral: null };
      }

      // Neutralni objekti (bušotine, bolnica, kuće)
      if (this.map && this.map.neutrals) {
        for (const n of this.map.neutrals) {
          if (n.hp <= 0) continue;
          if (Math.hypot(n.x - pt.x, n.z - pt.z) < n.radius + 1.8) {
            return { pt, entity: null, neutral: n };
          }
        }
      }

      return { pt, entity: null, neutral: null };
    },

    _handleActionAtScreen(cx, cy, isRightClick) {
      const { pt, entity, neutral } = this._pickEntityAt(cx, cy);
      if (!pt) return;

      // 1. Postavljanje zgrade
      if (this.placingType) {
        const def = DATA.BUILDINGS[this.placingType];
        if (this.canPlaceBuilding(this.placingType, this.playerFaction, pt.x, pt.z)) {
          if (this.credits[this.playerFaction] >= def.cost) {
            this.credits[this.playerFaction] -= def.cost;
            this.spawnBuilding(this.placingType, this.playerFaction, pt.x, pt.z, false);
            this.stats.built++;
            AUDIO.playSfx('build');
            this.cancelPlaceAndTools();
            this.renderBuildGrid();
            this.updateHud();
          } else {
            AUDIO.eva('noCredits');
          }
        } else {
          AUDIO.playSfx('alert', 0.6);
        }
        return;
      }

      // 2. Ciljanje zapovjedne potpore
      if (this.supportAim) {
        const sup = DATA.SUPPORTS[this.supportAim];
        if (sup) {
          AIR.launchSupport(sup.id, this.playerFaction, pt.x, pt.z, this);
          this.supportCd[this.playerFaction][sup.id] = sup.cooldown;
        }
        this.cancelPlaceAndTools();
        this.renderBuildGrid();
        return;
      }

      // 3. Alati popravka i prodaje
      if (this.toolMode && entity && entity.kind === 'building' && entity.faction === this.playerFaction) {
        if (this.toolMode === 'sell') {
          if (entity.typeId === 'hq') return;
          this.credits[this.playerFaction] += Math.round(entity.def.cost * 0.5);
          this.destroyBuilding(entity, false);
          AUDIO.playSfx('click');
          this.updateHud();
          this.renderBuildGrid();
        } else if (this.toolMode === 'repair') {
          const missing = entity.maxHp - entity.hp;
          if (missing > 1 && !entity.constructing) {
            const cost = Math.max(40, Math.round(missing * 0.25));
            if (this.credits[this.playerFaction] >= cost) {
              this.credits[this.playerFaction] -= cost;
              entity.hp = entity.maxHp;
              AUDIO.playSfx('build', 0.6);
              this.updateHud();
            } else {
              AUDIO.eva('noCredits');
            }
          }
        }
        return;
      }

      const selUnits = this.selected.filter(e => e.kind === 'unit' && !e.dead);

      // 4. Klik na neutralni objekt (kuća / bušotina / bolnica)
      if (neutral) {
        if (neutral.type === 'house') {
          // Ako su odabrani vojnici koji mogu ući u kuću -> uđi!
          const canEnter = selUnits.filter(u => u.def.garrisonable && (!neutral.owner || neutral.owner === 'neutral' || neutral.owner === this.playerFaction));
          if (canEnter.length > 0 && neutral.garrison.length < neutral.capacity) {
            canEnter.forEach(u => {
              u.moveTarget = { x: neutral.x, z: neutral.z, enterHouse: neutral };
              u.attackTarget = null;
            });
            AUDIO.unitVoice('move');
            return;
          }
          // Inače označi kuću (da se prikaže gumb 🚪 za izlazak)
          this.clearSelection();
          if (neutral.owner === this.playerFaction && neutral.garrison.length > 0) {
            this.selectedHouse = neutral;
            this._updateSelInfo();
          }
          return;
        } else {
          // Naftna bušotina ili bolnica -> pošalji inženjerca da zauzme!
          const engs = selUnits.filter(u => u.def.captures);
          if (engs.length > 0) {
            engs.forEach(u => { u.moveTarget = { x: neutral.x, z: neutral.z, captureNeutral: neutral }; });
            AUDIO.unitVoice('move');
            return;
          }
        }
      }

      // 5. Klik na neprijatelja -> NAPAD (ili zauzimanje inženjercem)
      if (entity && entity.faction !== this.playerFaction) {
        if (selUnits.length > 0) {
          selUnits.forEach(u => {
            if (u.def.captures && entity.kind === 'building') {
              u.moveTarget = { x: entity.x, z: entity.z, captureBuilding: entity };
              u.attackTarget = null;
            } else if (u.def.isAir) {
              AIR.orderAttack(u, entity, this);
            } else {
              u.attackTarget = entity;
              u.moveTarget = { x: entity.x, z: entity.z };
            }
          });
          AUDIO.unitVoice('attack');
        }
        return;
      }

      // 6. Klik na vlastitu jedinicu ili zgradu
      if (!isRightClick && entity && entity.faction === this.playerFaction) {
        // Ako je klik na vlastiti Aerodrom dok su odabrani zrakoplovi -> povratak na pistu!
        if (entity.kind === 'building' && entity.typeId === 'airfield' && !entity.constructing && selUnits.some(u => u.def.isAir)) {
          selUnits.forEach(u => { if (u.def.isAir) AIR.orderReturn(u, this); });
          AUDIO.unitVoice('move');
          return;
        }
        this.clearSelection();
        this.selectEntity(entity, true);
        if (entity.kind === 'unit') AUDIO.unitVoice('select');
        else AUDIO.playSfx('select', 0.6);
        return;
      }

      // 7. Klik na slobodno tlo -> KRETANJE odabranih jedinica
      if (selUnits.length > 0) {
        const cols = Math.ceil(Math.sqrt(selUnits.length));
        selUnits.forEach((u, idx) => {
          const ox = ((idx % cols) - (cols - 1) / 2) * 3.4;
          const oz = (Math.floor(idx / cols) - (cols - 1) / 2) * 3.4;
          const tx = Math.max(-142, Math.min(142, pt.x + ox));
          const tz = Math.max(-142, Math.min(142, pt.z + oz));
          if (u.def.isAir) {
            AIR.orderMove(u, tx, tz, this);
          } else {
            u.attackTarget = null;
            u.moveTarget = { x: tx, z: tz };
          }
        });
        this._spawnClickRing(pt.x, pt.z);
        AUDIO.unitVoice('move');
      } else {
        this.clearSelection();
      }
    },

    _selectInRect(x1, y1, x2, y2) {
      this.clearSelection();
      const v = new THREE.Vector3();
      this.units.forEach(u => {
        if (u.dead || u.faction !== this.playerFaction || u.garrisonedIn) return;
        v.set(u.x, u.y + 1, u.z).project(this.camera);
        const sx = (v.x * 0.5 + 0.5) * window.innerWidth;
        const sy = (-v.y * 0.5 + 0.5) * window.innerHeight;
        if (sx >= x1 && sx <= x2 && sy >= y1 && sy <= y2) {
          this.selectEntity(u, true);
        }
      });
      if (this.selected.length) AUDIO.unitVoice('select');
    },

    selectEntity(ent, add = false) {
      if (!add) this.clearSelection();
      if (!this.selected.includes(ent)) {
        this.selected.push(ent);
        if (ent.mesh && ent.mesh.userData.selRing) ent.mesh.userData.selRing.visible = true;
      }
      this._updateSelInfo();
    },

    clearSelection() {
      this.selected.forEach(ent => {
        if (ent.mesh && ent.mesh.userData.selRing) ent.mesh.userData.selRing.visible = false;
      });
      this.selected = [];
      this.selectedHouse = null;
      this._updateSelInfo();
    },

    _getRoleHint(typeId, lang = I18N.lang) {
      const h = ROLE_HINTS[typeId];
      return h ? (h[lang] || h.hr) : '';
    },

    _getRoleEl() {
      let el = document.getElementById('sel-role');
      if (!el) {
        const wrap = document.getElementById('sel-info');
        if (wrap) {
          el = document.createElement('div');
          el.id = 'sel-role';
          el.style.cssText = 'font-size:0.62rem;color:#85c1e9;line-height:1.15;white-space:normal;margin-top:1px;';
          wrap.appendChild(el);
        }
      }
      return el;
    },

    _showCardInfo(icon, name, typeId) {
      const nameEl = document.getElementById('sel-name');
      const statsEl = document.getElementById('sel-stats');
      const roleEl = this._getRoleEl();
      if (nameEl) nameEl.textContent = `${icon} ${name}`;
      if (statsEl) statsEl.textContent = '';
      if (roleEl) roleEl.textContent = this._getRoleHint(typeId);
    },

    _updateSelInfo() {
      const nameEl = document.getElementById('sel-name');
      const statsEl = document.getElementById('sel-stats');
      const roleEl = this._getRoleEl();
      const ejBtn = document.getElementById('qc-eject');
      const lang = I18N.lang;

      if (this.selectedHouse) {
        nameEl.textContent = `🏠 ${lang === 'en' ? 'House' : lang === 'de' ? 'Haus' : 'Kuća'} (${this.selectedHouse.garrison.length}/${this.selectedHouse.capacity})`;
        statsEl.textContent = `HP ${Math.round(this.selectedHouse.hp)}/${this.selectedHouse.maxHp}`;
        if (roleEl) roleEl.textContent = lang === 'en' ? 'Infantry shelter • Bonus range' : lang === 'de' ? 'Deckung • Mehr Reichweite' : 'Zaklon pješadije • Veći domet';
        ejBtn.classList.remove('hidden');
        return;
      }
      ejBtn.classList.add('hidden');

      if (!this.selected.length) {
        nameEl.textContent = lang === 'en' ? 'No selection' : lang === 'de' ? 'Keine Auswahl' : 'Nema odabira';
        statsEl.textContent = '';
        if (roleEl) roleEl.textContent = '';
        return;
      }
      if (this.selected.length === 1) {
        const e = this.selected[0];
        if (e.kind === 'building') {
          nameEl.textContent = `${e.def.icon} ${e.def.name[lang] || e.def.name.hr}`;
          if (e.constructing) {
            const pct = Math.round((e.buildProgress / e.buildTime) * 100);
            statsEl.textContent = `🏗️ ${pct}% • HP ${Math.round(e.hp)}/${e.maxHp}`;
          } else {
            statsEl.textContent = `HP ${Math.round(e.hp)}/${e.maxHp}`;
          }
          if (roleEl) roleEl.textContent = this._getRoleHint(e.typeId, lang);
        } else {
          const stars = e.rank === 2 ? ' ⭐⭐' : e.rank === 1 ? ' ⭐' : '';
          nameEl.textContent = `${e.def.icon} ${this.getDisplayUnitName(e.def, e.faction, lang)}${stars}`;
          let extra = '';
          if (e.def.airType === 'jet') extra = ` • 🚀 ${e.ammo}/${e.maxAmmo}`;
          else if (e.def.isHarvester) extra = ` • 💰 ${Math.round(e.cargo)}`;
          else if (e.unitMaxAmmo > 0) extra = ` • 🔫 ${e.unitAmmo}/${e.unitMaxAmmo}`;
          statsEl.textContent = `HP ${Math.round(e.hp)}/${e.maxHp}${extra}`;
          if (roleEl) roleEl.textContent = this._getRoleHint(e.typeId, lang);
        }
      } else {
        nameEl.textContent = `${this.selected.length} ${lang === 'en' ? 'units selected' : lang === 'de' ? 'Einheiten' : 'odabranih postrojbi'}`;
        statsEl.textContent = '';
        const firstType = this.selected[0] && this.selected[0].typeId;
        const sameType = this.selected.every(x => x.typeId === firstType);
        if (roleEl) roleEl.textContent = sameType ? this._getRoleHint(firstType, lang) : '';
      }
    },

    ejectHouse(house) {
      if (!house || !house.garrison.length) return;
      house.garrison.forEach((u, i) => {
        u.garrisonedIn = null;
        const ang = (i / house.garrison.length) * Math.PI * 2;
        u.x = house.x + Math.cos(ang) * 5.2;
        u.z = house.z + Math.sin(ang) * 5.2;
        u.y = this.getHeight(u.x, u.z);
        if (u.mesh) {
          u.mesh.visible = true;
          u.mesh.position.set(u.x, u.y, u.z);
        }
      });
      house.garrison = [];
      house.owner = 'neutral';
      this._colorNeutralFlag(house, 0xbdc3c7);
      this.selectedHouse = null;
      this._updateSelInfo();
      AUDIO.unitVoice('move');
    },

    _colorNeutralFlag(n, hex) {
      if (!n.mesh) return;
      const fl = n.mesh.getObjectByName('flag');
      if (fl && fl.material) fl.material.color.setHex(hex);
    },

    // =========================================================
    // GLAVNA PETLJA IGRE
    // =========================================================
    _loop(now) {
      requestAnimationFrame(t => this._loop(t));
      const rawDt = Math.min(0.05, (now - this.lastFrame) / 1000);
      const dt = rawDt * (this.gameSpeed || 1);
      this.lastFrame = now;

      if (this.running && !this.paused) {
        this.time += dt;
        this._updateCamera(dt);
        if (this.map) this.map.update(dt, this.time);
        if (this._extractMesh) {
          const s = 1 + Math.sin(this.time * 4) * 0.06;
          this._extractMesh.scale.set(s, s, 1);
        }
        (this.missionProps || []).forEach(p => {
          const fl = p.group && p.group.getObjectByName('flame');
          if (fl) {
            const sc = 0.8 + Math.sin(this.time * 10 + p.phase) * 0.35;
            fl.scale.set(sc, sc * 1.2, sc);
          }
        });

        this._buildSpatial();
        this._pathBudget = 14;
        this._updateTimers(dt);
        this._updateSupports(dt);
        this._updateBuildings(dt);
        this._updateGroundUnits(dt);
        AIR.updateAll(dt, this);
        this._updateCombat(dt);
        this._updateProjectiles(dt);
        this._updateEffects(dt);
        this._updateCrates(dt);
        this._updateNeutrals(dt);
        this._updateDynamicEvents(dt);
        this._updateAI(dt);

        this.fogTimer -= dt;
        if (this.fogTimer <= 0) {
          this.fogTimer = 0.25;
          this.updateFog();
          this._updateVisibilityByFog();
          this.updateHud();
        }

        if (this.surviveLeft > 0) {
          this.surviveLeft = Math.max(0, this.surviveLeft - dt);
        }

        this.autosaveTimer -= dt;
        if (this.autosaveTimer <= 0) {
          this.autosaveTimer = 60;
          this.saveToSlot('auto', true);
        }

        if (this.mission && this.mission.scripted) {
          this._updateScriptedMission(dt);
        } else if (this.mission && this.mission.directorMode) {
          this._updateDirectorMission(dt);
        }
        this._checkWinLose();
        this._drawMinimap();
      } else if (this.running) {
        this._updateCamera(dt);
      }

      if (window.RTS.GFX) window.RTS.GFX.frame(this, this.running && !this.paused ? dt : 0, rawDt);
      if (window.RTS.GFX) window.RTS.GFX.render(this);
      else this.renderer.render(this.scene, this.camera);
    },

    _updateCamera(dt) {
      const panSpd = this.camDist * 0.85 * dt;
      const sinA = Math.sin(this.camAngle);
      const cosA = Math.cos(this.camAngle);
      if (this.keys.KeyW || this.keys.ArrowUp)    { this.camTarget.x -= sinA * panSpd; this.camTarget.z -= cosA * panSpd; }
      if (this.keys.KeyS || this.keys.ArrowDown)  { this.camTarget.x += sinA * panSpd; this.camTarget.z += cosA * panSpd; }
      if (this.keys.KeyA || this.keys.ArrowLeft)  { this.camTarget.x -= cosA * panSpd; this.camTarget.z += sinA * panSpd; }
      if (this.keys.KeyD || this.keys.ArrowRight) { this.camTarget.x += cosA * panSpd; this.camTarget.z -= sinA * panSpd; }
      if (this.keys.KeyQ) this.camAngle -= 1.4 * dt;
      if (this.keys.KeyE) this.camAngle += 1.4 * dt;

      this.camTarget.x = Math.max(-142, Math.min(142, this.camTarget.x));
      this.camTarget.z = Math.max(-142, Math.min(142, this.camTarget.z));

      const cx = this.camTarget.x + Math.sin(this.camAngle) * Math.cos(this.camPitch) * this.camDist;
      const cy = Math.sin(this.camPitch) * this.camDist;
      const cz = this.camTarget.z + Math.cos(this.camAngle) * Math.cos(this.camPitch) * this.camDist;
      this.camera.position.set(cx, cy, cz);
      this.camera.lookAt(this.camTarget);
    },

    _updateSupports(dt) {
      let changed = false;
      ['hv', 'sv'].forEach(f => {
        Object.keys(this.supportCd[f]).forEach(k => {
          if (this.supportCd[f][k] > 0) {
            this.supportCd[f][k] = Math.max(0, this.supportCd[f][k] - dt);
            if (f === this.playerFaction) changed = true;
          }
        });
      });
      Object.keys(this.doctrineCd).forEach(k => {
        if (this.doctrineCd[k] > 0) {
          this.doctrineCd[k] = Math.max(0, this.doctrineCd[k] - dt);
          changed = true;
        }
      });
      Object.keys(this.activeBuffs).forEach(k => {
        if (this.activeBuffs[k] > 0) {
          this.activeBuffs[k] = Math.max(0, this.activeBuffs[k] - dt);
          changed = true;
        }
      });
      if (changed && this.activeCat === 'support' && Math.floor(this.time * 2) !== Math.floor((this.time - dt) * 2)) {
        this.renderBuildGrid();
      }
    },

    _updateBuildings(dt) {
      for (const b of this.buildings) {
        if (b.dead) continue;

        if (b.mesh && MODELS.updateFlags) {
          MODELS.updateFlags(b.mesh, this.time);
        }

        if (b.constructing) {
          const prevFrac = b.buildProgress / b.buildTime;
          b.buildProgress = Math.min(b.buildTime, b.buildProgress + dt);
          const frac = b.buildProgress / b.buildTime;

          if (b.mesh) {
            b.mesh.scale.y = 0.05 + frac * 0.95;
          }
          b.hp = Math.min(b.maxHp, b.hp + (frac - prevFrac) * b.maxHp * 0.9);

          if (b.buildProgress >= b.buildTime) {
            b.constructing = false;
            if (b.mesh) b.mesh.scale.y = 1;
            this._onBuildingComplete(b);
          }

          MODELS.updateHpBar(b.mesh, frac, true, this.camera);
          continue;
        }

        const ud = b.mesh ? b.mesh.userData : {};
        if (ud.radarDish) ud.radarDish.rotation.y += dt * 1.1;

        // Servisna radionica automatski popravlja obližnja prijateljska vozila
        if (b.def.repairRadius) {
          for (const u of this.units) {
            if (u.dead || u.faction !== b.faction || u.def.cat !== 'vehicle') continue;
            if (u.hp < u.maxHp && Math.hypot(u.x - b.x, u.z - b.z) <= b.def.repairRadius) {
              u.hp = Math.min(u.maxHp, u.hp + b.def.repairRate * dt);
            }
          }
        }

        MODELS.updateHpBar(b.mesh, b.hp / b.maxHp, this.selected.includes(b), this.camera);
      }
    },

    _updateGroundUnits(dt) {
      for (const u of this.units) {
        if (u.dead || u.def.isAir || u.garrisonedIn) continue;

        // Elita se polako sama oporavlja
        if (u.rank >= 2 && u.hp < u.maxHp) {
          u.hp = Math.min(u.maxHp, u.hp + 4.5 * dt);
        }

        // Sanitet liječi obližnju pješadiju
        if (u.def.healer) {
          for (const ally of this.units) {
            if (ally.dead || ally.faction !== u.faction || ally.def.cat !== 'infantry' || ally.hp >= ally.maxHp) continue;
            if (Math.hypot(ally.x - u.x, ally.z - u.z) <= u.def.healRadius) {
              ally.hp = Math.min(ally.maxHp, ally.hp + u.def.healRate * dt);
            }
          }
        }

        // Kamion za rudu (automatsko rudarenje)
        if (u.def.isHarvester) {
          this._updateHarvester(u, dt);
        } else {
          this._idleBrain(u);
          this._moveGroundUnit(u, dt);
        }

        MODELS.updateHpBar(u.mesh, u.hp / u.maxHp, this.selected.includes(u), this.camera);
      }
    },

    _updateHarvester(u, dt) {
      const cap = u.def.capacity || 700;
      if (u.harvestState === 'to_ore') {
        const ore = this._nearestOre(u.x, u.z);
        if (!ore) return;
        const d = Math.hypot(ore.x - u.x, ore.z - u.z);
        if (d < 8.5) {
          const take = Math.min(cap - u.cargo, ore.amount, 65 * dt);
          u.cargo += take;
          ore.amount -= take;
          // Smanji kristale kad se polje troši
          const sc = Math.max(0.25, ore.amount / ore.maxAmount);
          ore.mesh.scale.set(1, sc, 1);
          if (u.cargo >= cap - 1 || ore.amount <= 1) {
            u.harvestState = 'to_ref';
          }
        } else {
          u.moveTarget = { x: ore.x, z: ore.z };
          this._moveGroundUnit(u, dt);
        }
      } else {
        const ref = this._nearestBuilding(u.faction, 'refinery', u.x, u.z);
        if (!ref) return;
        const d = Math.hypot(ref.x - u.x, ref.z - u.z);
        if (d < 9.5) {
          const hasTech = this.hasReqs(u.faction, ['tech']);
          const techOre = (TECH && u.faction === this.playerFaction) ? TECH.getBonuses().oreMult : 1.0;
          const mult = (u.faction === this.playerFaction ? this.diffCfg.oreMult * techOre : 1.0) * (hasTech ? 1.2 : 1.0);
          this.credits[u.faction] += Math.round(u.cargo * mult);
          u.cargo = 0;
          u.harvestState = 'to_ore';
        } else {
          u.moveTarget = { x: ref.x, z: ref.z };
          this._moveGroundUnit(u, dt);
        }
      }
      if (u.mesh && u.mesh.userData.cargoMesh) {
        u.mesh.userData.cargoMesh.scale.y = Math.max(0.15, u.cargo / cap);
      }
    },

    _moveGroundUnit(u, dt) {
      let dest = u.moveTarget;
      let stopDist = 1.6;

      if (u.attackTarget && !u.attackTarget.dead) {
        dest = { x: u.attackTarget.x, z: u.attackTarget.z };
        stopDist = u.def.weapon ? u.def.weapon.range * 0.85 : 3;
      }

      if (dest) {
        const dx = dest.x - u.x;
        const dz = dest.z - u.z;
        const dist = Math.hypot(dx, dz);

        // Provjeri posebne akcije kod dolaska (ulazak u kuću / zauzimanje inženjercem)
        if (dest.enterHouse && dist < 7.5) {
          const h = dest.enterHouse;
          if (h.hp > 0 && h.garrison.length < h.capacity && (h.owner === 'neutral' || h.owner === u.faction)) {
            h.owner = u.faction;
            h.garrison.push(u);
            u.garrisonedIn = h;
            u.moveTarget = null;
            if (u.mesh) u.mesh.visible = false;
            this._colorNeutralFlag(h, u.faction === 'hv' ? 0x3498db : 0xe74c3c);
            this.selected = this.selected.filter(e => e !== u);
            this._updateSelInfo();
            AUDIO.playSfx('capture', 0.7);
            return;
          }
          u.moveTarget = null;
          return;
        }
        if (dest.captureNeutral && dist < 6.0) {
          const n = dest.captureNeutral;
          if (n.hp > 0) {
            n.owner = u.faction;
            this._colorNeutralFlag(n, u.faction === 'hv' ? 0x3498db : 0xe74c3c);
            AUDIO.playSfx('capture');
            this.destroyUnit(u, false);
          }
          return;
        }
        if (dest.captureBuilding && dist < dest.captureBuilding.radius + 4.2) {
          const tb = dest.captureBuilding;
          if (!tb.dead && tb.faction !== u.faction) {
            const wasPlayer = u.faction === this.playerFaction;
            tb.faction = u.faction;
            this._discard(tb.mesh);
            tb.mesh = MODELS.createBuilding(tb.typeId, u.faction);
            tb.mesh.position.set(tb.x, tb.y, tb.z);
            this.scene.add(tb.mesh);
            this.recalcPower();

            // MEHANIKA ZAPLJENE (Faza 2): Zauzimanje zgrade/vojarne donosi zarobljene tenkove i otključava oklop!
            if (wasPlayer) {
              this.capturedArmorUnlocked = true;
              this.credits[this.playerFaction] += 500;
              const isMilitary = ['barracks', 'warfactory', 'hq'].includes(tb.typeId);
              const prizes = isMilitary ? ['tank_med', 'tank_med'] : ['tank_med', 'apc'];
              prizes.forEach((pType, idx) => {
                const px = Math.max(-140, Math.min(140, tb.x + (idx === 0 ? -5.5 : 5.5)));
                const pz = Math.max(-140, Math.min(140, tb.z + 5.5));
                if (this.map && this.map.isPassable(px, pz, false)) {
                  this.spawnUnit(pType, this.playerFaction, px, pz);
                }
              });
              AUDIO.eva(
                I18N.lang === 'en'
                  ? 'SEIZURE! Captured arsenal: +2 Tanks & +500$!'
                  : '⚔️ ZAPLJENA! Zarobljen arsenal: +2 tenka i +500$!',
                true
              );
            }

            this.renderBuildGrid();
            this.updateHud();
            AUDIO.playSfx('capture');
            this.destroyUnit(u, false);
          }
          return;
        }

        if (dist > stopDist) {
          let spdMult = (TECH && u.faction === this.playerFaction) ? TECH.getBonuses().speedMult : 1.0;
          if (u.faction === this.playerFaction) {
            if (this.activeBuffs.evac > 0) spdMult *= 1.30;
            if (this.activeBuffs.raid > 0) spdMult *= 1.35;
            if (this.activeBuffs.pincer > 0) spdMult *= 1.40;
          } else if (this.activeBuffs.morale > 0) {
            spdMult *= 0.65;
          }
          const step = Math.min(dist - stopDist * 0.3, u.def.speed * spdMult * dt);
          const wp = this._nextWaypoint(u, dest, dt);
          const wx = wp.x - u.x, wz = wp.z - u.z;
          const wd = Math.hypot(wx, wz) || 1;
          const nx = u.x + (wx / wd) * step;
          const nz = u.z + (wz / wd) * step;
          if (this.map.isPassable(nx, nz, false)) {
            u.x = nx; u.z = nz;
          } else {
            const sideX = u.x + (-wz / wd) * step;
            const sideZ = u.z + (wx / wd) * step;
            if (this.map.isPassable(sideX, sideZ, false)) { u.x = sideX; u.z = sideZ; }
            u._path = null;
          }
          // Glatko okretanje u smjeru vožnje
          const want = Math.atan2(wx, wz);
          const diff = Math.atan2(Math.sin(want - u.rotY), Math.cos(want - u.rotY));
          u.rotY += diff * Math.min(1, dt * 12);
        } else if (!u.attackTarget) {
          u.moveTarget = null;
        }
      }

      // Blago razdvajanje da se jedinice ne slažu jedna u drugu
      for (const other of this._unitsNear(u.x, u.z, u.radius + 3)) {
        if (other === u || other.dead || other.def.isAir || other.garrisonedIn) continue;
        const dx = u.x - other.x, dz = u.z - other.z;
        const minD = u.radius + other.radius + 0.25;
        const d2 = dx * dx + dz * dz;
        if (d2 > 0.001 && d2 < minD * minD) {
          const d = Math.sqrt(d2);
          const push = (minD - d) * 0.35;
          const px = u.x + (dx / d) * push;
          const pz = u.z + (dz / d) * push;
          if (this.map.isPassable(px, pz, false)) { u.x = px; u.z = pz; }
        }
      }

      u.y = this.getHeight(u.x, u.z);
      if (u.mesh) {
        u.mesh.position.set(u.x, u.y, u.z);
        u.mesh.rotation.y = u.rotY;
      }
    },

    // =========================================================
    // BORBA, PROJEKTILI, VETERANSTVO I OŠTEĆENJA
    // =========================================================
    _nextWaypoint(u, dest, dt) {
      u._repath = (u._repath || 0) - dt;
      const moved = !u._pathGoal || Math.hypot(u._pathGoal.x - dest.x, u._pathGoal.z - dest.z) > 6;
      if ((!u._path || (moved && u._repath <= 0)) && this._pathBudget > 0) {
        this._pathBudget--;
        u._path = window.RTS.PATH.find(this.map, u.x, u.z, dest.x, dest.z);
        u._pathGoal = { x: dest.x, z: dest.z };
        u._repath = 0.5;
      }
      const p = u._path;
      if (!p || !p.length || moved) return dest;
      while (p.length > 1 && Math.hypot(p[0].x - u.x, p[0].z - u.z) < 1.8) p.shift();
      return p.length > 1 ? p[0] : (Math.hypot(u._pathGoal.x - dest.x, u._pathGoal.z - dest.z) < 2 && this.map.isPassable(dest.x, dest.z, false) ? dest : p[0]);
    },

    _canHit(weapon, target) {
      if (!weapon || !target || target.dead) return false;
      const tAir = Boolean(target.isAir || (target.def && target.def.isAir));
      if (tAir && (Number(this.battleEpoch) || 1) <= 2 && weapon.target === 'ground') {
        return true; // U ranim epohama pješadija i bunkeri mogu uzvratiti niskoletećim helikopterima
      }
      if (weapon.target === 'air' && !tAir) return false;
      if (weapon.target === 'ground' && tAir) return false;
      return true;
    },

    _findTargetFor(attacker, weapon) {
      const range = weapon.range;
      const smart = attacker.faction === this.playerFaction || this._ai().level > 0;
      let best = null, bestScore = Infinity;

      // 1. Presretanje aviona zračnog udara / padobranskog transporta (za PZO)
      if (weapon.target === 'air' || weapon.target === 'both') {
        const strikes = AIR.getInterceptableStrikes(attacker.faction);
        for (const s of strikes) {
          const d = Math.hypot(s.x - attacker.x, s.z - attacker.z);
          if (d <= range + 4 && d < bestScore) { bestScore = d; best = s; }
        }
      }

      // 2. Neprijateljske jedinice
      for (const u of this._unitsNear(attacker.x, attacker.z, range)) {
        if (u.dead || u.faction === attacker.faction || u.garrisonedIn) continue;
        if (!this._canHit(weapon, u)) continue;
        const d = Math.hypot(u.x - attacker.x, u.z - attacker.z);
        if (d > range) continue;
        // Niži rezultat = bolja meta: oružje bira ono protiv čega je jako, ranjene i naoružane
        const score = !smart ? d : d - 12 * (this._calcTypeDamage(1, weapon, u) - 1) - 7 * (1 - u.hp / u.maxHp) - (u.def.weapon ? 4 : 0);
        if (score < bestScore) { bestScore = score; best = u; }
      }
      if (best) return best;

      // 3. Neprijateljske zgrade
      if (weapon.target !== 'air') {
        for (const b of this.buildings) {
          if (b.dead || b.faction === attacker.faction) continue;
          const d = Math.hypot(b.x - attacker.x, b.z - attacker.z) - b.radius;
          if (d <= range && d < bestScore) { bestScore = d; best = b; }
        }
      }
      return best;
    },

    _updateCombat(dt) {
      // Obrambene zgrade
      for (const b of this.buildings) {
        if (b.dead || b.constructing || !b.def.weapon) continue;
        if (b.def.needsPower && this.isLowPower(b.faction)) continue;
        b.fireCd = Math.max(0, b.fireCd - dt);
        const tgt = this._findTargetFor(b, b.def.weapon);
        if (tgt) {
          if (b.mesh && b.mesh.userData.turret) {
            b.mesh.userData.turret.rotation.y = Math.atan2(tgt.x - b.x, tgt.z - b.z);
          }
          if (b.fireCd <= 0) {
            this.spawnProjectile(b, tgt);
            b.fireCd = b.def.weapon.rof;
          }
        }
      }

      // Jedinice (pješadija, oklop, helikopteri; mlaznjaci pucaju u airforce.js)
      for (const u of this.units) {
        if (u.dead || u.garrisonedIn || !u.def.weapon) continue;
        u.fireCd = Math.max(0, u.fireCd - dt);
        if (u.def.airType === 'jet') continue;

        let tgt = (u.attackTarget && !u.attackTarget.dead && this._canHit(u.def.weapon, u.attackTarget))
          ? u.attackTarget : null;

        if (!tgt) {
          tgt = this._findTargetFor(u, u.def.weapon);
        }
        if (!tgt) continue;

        const d = Math.hypot(tgt.x - u.x, tgt.z - u.z) - (tgt.radius || 0);
        if (d <= u.def.weapon.range) {
          const aim = Math.atan2(tgt.x - u.x, tgt.z - u.z);
          if (u.mesh && u.mesh.userData.turret) {
            u.mesh.userData.turret.rotation.y = aim - (u.rotY || 0);
          } else {
            u.rotY = aim;
          }
          if (u.fireCd <= 0) {
            if (this.mission && this.mission.limitedAmmo && u.faction === this.playerFaction && u.unitMaxAmmo > 0) {
              if ((u.unitAmmo || 0) <= 0) {
                u.fireCd = 2.0;
                if (!u._ammoWarned) {
                  u._ammoWarned = true;
                  AUDIO.eva(this._ext('op1AmmoEmpty', 'Out of ammo!'), true);
                }
                continue;
              }
              u.unitAmmo = Math.max(0, (u.unitAmmo || 0) - 1);
            }
            const burst = u.def.weapon.burst || 1;
            for (let k = 0; k < burst; k++) {
              this.spawnProjectile(u, tgt, k * 0.12);
            }
            const rofMult = u.rank >= 2 ? 0.78 : u.rank === 1 ? 0.9 : 1.0;
            u.fireCd = u.def.weapon.rof * rofMult;
          }
        }
      }
    },

    spawnProjectile(attacker, target, delay = 0) {
      const w = attacker.def ? attacker.def.weapon : null;
      if (!w || !target) return;
      if (delay > 0) {
        this.later(delay, () => { if (this.running && !attacker.dead && !target.dead) this.spawnProjectile(attacker, target, 0); });
        return;
      }

      const isElite = (attacker.rank || 0) >= 2;
      const mesh = MODELS.createProjectile(w.proj, isElite);
      const sy = (attacker.y || 0) + (attacker.kind === 'building' ? 2.8 : attacker.def.isAir ? 0.4 : 1.5);
      mesh.position.set(attacker.x, sy, attacker.z);
      this.scene.add(mesh);
      if (window.RTS.GFX) {
        const heavy = ['shell', 'arty', 'rocket', 'sam', 'missile'].includes(w.proj);
        const dir = Math.atan2(target.x - attacker.x, target.z - attacker.z);
        const reach = attacker.kind === 'building' ? 3 : attacker.def.cat === 'infantry' ? 1 : 3.2;
        attacker._kick = heavy ? 0.5 : 0;
        window.RTS.GFX.muzzle(attacker.x + Math.sin(dir) * reach, sy, attacker.z + Math.cos(dir) * reach, heavy);
        window.RTS.GFX.projectile(mesh, heavy ? 0xff8a30 : 0xffe9a0, heavy ? 2.2 : 0.9);
      }

      const speedMap = { bullet: 80, sniper: 120, autocannon: 72, flak: 85, shell: 52, rocket: 42, sam: 68, missile: 64, arty: 36, bomb: 28, flame: 30 };
      const spd = speedMap[w.proj] || 55;

      // Izračun štete (s težinom i veteranstvom)
      let dmg = w.dmg;
      if (attacker.faction === this.enemyFaction) {
        dmg *= this.diffCfg.aiDmg;
        if (this.activeBuffs.morale > 0) dmg *= 0.65;
      }
      else if (TECH) {
        dmg *= TECH.getBonuses().dmgMult;
        if (attacker.kind === 'unit' && attacker.faction === 'hv') {
          const evo = TECH.getUnitEvolution(attacker.typeId, this.battleEpoch, 'hv');
          if (evo) dmg *= evo.dmg;
        }
        if (this.activeBuffs.raid > 0) dmg *= 1.25;
        if (this.activeBuffs.pincer > 0) dmg *= 1.35;
      }
      if (attacker.rank === 1) dmg *= 1.22;
      if (attacker.rank >= 2) dmg *= 1.48;

      this.projectiles.push({
        attacker,
        faction: attacker.faction,
        weapon: w,
        dmg,
        target,
        tx: target.x,
        ty: (target.y || this.getHeight(target.x, target.z)) + (target.isAir || (target.def && target.def.isAir) ? 0.5 : 1.2),
        tz: target.z,
        x: attacker.x,
        y: sy,
        z: attacker.z,
        startDist: Math.max(1, Math.hypot(target.x - attacker.x, target.z - attacker.z)),
        arc: w.proj === 'arty' ? 14 : w.proj === 'rocket' ? 4 : 0,
        speed: spd,
        mesh
      });

      AUDIO.playSfx(w.proj, attacker.faction === this.playerFaction ? 0.75 : 0.42);
    },

    _updateProjectiles(dt) {
      for (let i = this.projectiles.length - 1; i >= 0; i--) {
        const p = this.projectiles[i];
        // Prati pokretnu metu ako je navođena raketa ili metak
        if (p.target && !p.target.dead && p.weapon.proj !== 'arty' && p.weapon.proj !== 'bomb') {
          p.tx = p.target.x;
          p.ty = (p.target.y || 0) + (p.target.isAir || (p.target.def && p.target.def.isAir) ? 0.5 : 1.2);
          p.tz = p.target.z;
        }

        const dx = p.tx - p.x, dy = p.ty - p.y, dz = p.tz - p.z;
        const dist = Math.hypot(dx, dy, dz);
        const step = p.speed * dt;

        if (dist <= step + 0.6) {
          // Pogodak!
          if (p.weapon.splash) {
            this.spawnExplosion(p.tx, p.ty, p.tz, p.weapon.splash * 0.75, p.weapon.proj === 'arty' || p.weapon.proj === 'bomb');
            this.damageRadius(p.tx, p.tz, p.weapon.splash, p.dmg, p.faction, true, p.attacker, p.weapon);
          } else if (p.target && !p.target.dead) {
            this.damageEntity(p.target, this._calcTypeDamage(p.dmg, p.weapon, p.target), p.attacker);
            this._spawnSpark(p.tx, p.ty, p.tz);
          }
          this._discard(p.mesh);
          this.projectiles.splice(i, 1);
          continue;
        }

        p.x += (dx / dist) * step;
        p.y += (dy / dist) * step;
        p.z += (dz / dist) * step;

        let arcOff = 0;
        if (p.arc > 0) {
          const prog = 1 - Math.min(1, dist / p.startDist);
          arcOff = Math.sin(prog * Math.PI) * p.arc;
        }
        p.mesh.position.set(p.x, p.y + arcOff, p.z);
        p.mesh.lookAt(p.tx, p.ty, p.tz);
      }
    },

    _calcTypeDamage(baseDmg, weapon, target) {
      if (!weapon || !target) return baseDmg;
      let m = 1.0;
      if (target.kind === 'building') {
        m = weapon.antiBuild || 1.0;
      } else if (target.isAir || (target.def && target.def.isAir)) {
        m = weapon.antiAir || 1.0;
      } else if (target.def && target.def.cat === 'infantry') {
        m = weapon.antiInf || 1.0;
      } else if (target.def && target.def.cat === 'vehicle') {
        m = weapon.antiArmor || 1.0;
      }
      return baseDmg * m;
    },

    damageRadius(x, z, radius, dmg, attackerFaction, hitBuildings = true, attacker = null, weapon = null) {
      if (!attacker && !weapon && attackerFaction === this.enemyFaction) dmg *= 0.75;
      for (const u of this.units) {
        if (u.dead || u.faction === attackerFaction || u.garrisonedIn) continue;
        const d = Math.hypot(u.x - x, u.z - z);
        if (d <= radius) {
          const falloff = 1 - (d / (radius * 1.25));
          this.damageEntity(u, this._calcTypeDamage(dmg * falloff, weapon, u), attacker);
        }
      }
      if (hitBuildings) {
        for (const b of this.buildings) {
          if (b.dead || b.faction === attackerFaction) continue;
          const d = Math.hypot(b.x - x, b.z - z) - b.radius;
          if (d <= radius) {
            const falloff = Math.max(0.4, 1 - Math.max(0, d) / (radius * 1.4));
            this.damageEntity(b, this._calcTypeDamage(dmg * falloff, weapon, b), attacker);
          }
        }
      }
    },

    damageEntity(ent, amount, attacker) {
      if (!ent || ent.dead) return;
      const dmgFinal = (ent.faction === this.playerFaction && this.activeBuffs.hold > 0) ? amount * 0.60 : amount;
      ent.hp -= dmgFinal;
      this._reactToHit(ent, attacker);

      // Upozorenje ako neprijatelj napada igračevu bazu
      if (ent.kind === 'building' && ent.faction === this.playerFaction) {
        AUDIO.eva('underAttack');
      }

      if (ent.hp <= 0) {
        if (attacker && attacker.kind === 'unit' && !attacker.dead) {
          attacker.kills = (attacker.kills || 0) + 1;
          const newRank = attacker.kills >= 5 ? 2 : attacker.kills >= 2 ? 1 : 0;
          if (newRank > (attacker.rank || 0)) {
            attacker.rank = newRank;
            attacker.maxHp = Math.round(attacker.maxHp * 1.15);
            attacker.hp = attacker.maxHp;
            MODELS.setVeterancyVisual(attacker.mesh, newRank);
            if (attacker.faction === this.playerFaction) AUDIO.playSfx('promote', 0.8);
          }
        }

        if (ent.kind === 'building') this.destroyBuilding(ent, true);
        else if (ent.kind === 'unit') this.destroyUnit(ent, true);
        else ent.dead = true; // presretnuti avion iz AIRFORCE.activeStrikes
      }
    },

    destroyBuilding(b, explode = true) {
      if (b.dead) return;
      b.dead = true;
      if (b.typeId === 'airfield') AIR.onAirfieldDestroyed(b, this);
      if (b.mesh) this._discard(b.mesh);
      this.selected = this.selected.filter(e => e !== b);
      this.recalcPower();

      if (explode) {
        this.spawnExplosion(b.x, b.y + 1.5, b.z, b.radius * 1.3, true);
        AUDIO.playSfx('big_explosion', 0.9);
      }
      if (b.faction === this.enemyFaction) this.stats.kills++;
      else this.stats.lost++;
      if (b.faction === this.playerFaction) this.renderBuildGrid();
      this._updateSelInfo();
    },

    destroyUnit(u, explode = true) {
      if (u.dead) return;
      u.dead = true;
      if (u.def.isAir) AIR.releasePad(u, this);
      if (u.mesh) this._discard(u.mesh);
      this.selected = this.selected.filter(e => e !== u);

      if (explode) {
        const big = u.def.cat !== 'infantry';
        this.spawnExplosion(u.x, u.y + 0.8, u.z, big ? 3.5 : 1.4, big && !u.def.isAir);
        if (big && !u.def.isAir) {
          const wr = MODELS.createWreck(u.radius * 0.45);
          wr.position.set(u.x, this.getHeight(u.x, u.z), u.z);
          this.scene.add(wr);
          this.effects.push({ kind: 'wreck', mesh: wr, life: 16, maxLife: 16 });
        }
        AUDIO.playSfx(big ? 'explosion' : 'bullet', big ? 0.8 : 0.4);
      }
      if (u.faction === this.enemyFaction) {
        this.stats.kills++;
        if (explode && u.def.cat === 'vehicle' && TECH) {
          const salv = TECH.getBonuses().salvageBonus;
          if (salv > 0) this.credits[this.playerFaction] += salv;
        }
      } else {
        this.stats.lost++;
      }
      this._updateSelInfo();
    },

    // =========================================================
    // EFEKTI, KRATERI, DIM, SANDUCI I NEUTRALNI OBJEKTI
    // =========================================================
    spawnExplosion(x, y, z, radius = 3.5, makeCrater = false) {
      if (window.RTS.GFX) window.RTS.GFX.explosion(x, y, z, radius);
      else {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(radius * 0.45, 14, 12),
        new THREE.MeshBasicMaterial({ color: 0xff7b00, transparent: true, opacity: 0.96 })
      );
      m.position.set(x, y, z);
      this.scene.add(m);
      this.effects.push({ kind: 'exp', mesh: m, life: 0.48, maxLife: 0.48 });
      }

      if (MODELS.createShockwave) {
        const sw = MODELS.createShockwave(radius * 1.15, radius >= 4 ? 0xffb703 : 0xff7b00);
        sw.position.set(x, this.getHeight(x, z) + 0.25, z);
        this.scene.add(sw);
        this.effects.push({ kind: 'ring', mesh: sw, life: 0.55, maxLife: 0.55 });
      }

      if (makeCrater && this.map && !this.map.isWater(x, z)) {
        const cr = MODELS.createCrater(Math.min(5, radius * 0.65));
        cr.position.set(x, this.getHeight(x, z) + 0.04, z);
        this.scene.add(cr);
        this.effects.push({ kind: 'crater', mesh: cr, life: 35, maxLife: 35 });
      }
    },

    spawnSmoke(x, y, z) {
      if (window.RTS.GFX) return window.RTS.GFX.smoke(x, y, z);
      const m = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.6, 0),
        new THREE.MeshBasicMaterial({ color: 0x343a40, transparent: true, opacity: 0.65 })
      );
      m.position.set(x, y, z);
      this.scene.add(m);
      this.effects.push({ kind: 'smoke', mesh: m, life: 1.2, maxLife: 1.2 });
    },

    _spawnSpark(x, y, z) {
      if (window.RTS.GFX) return window.RTS.GFX.spark(x, y, z);
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(0.45, 6, 6),
        new THREE.MeshBasicMaterial({ color: 0xffe082, transparent: true, opacity: 0.9 })
      );
      m.position.set(x, y, z);
      this.scene.add(m);
      this.effects.push({ kind: 'exp', mesh: m, life: 0.18, maxLife: 0.18 });
    },

    _spawnClickRing(x, z) {
      const m = new THREE.Mesh(
        new THREE.RingGeometry(0.6, 1.1, 18),
        new THREE.MeshBasicMaterial({ color: 0x2ecc71, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
      );
      m.rotation.x = -Math.PI / 2;
      m.position.set(x, this.getHeight(x, z) + 0.15, z);
      this.scene.add(m);
      this.effects.push({ kind: 'ring', mesh: m, life: 0.45, maxLife: 0.45 });
    },

    _updateEffects(dt) {
      for (let i = this.effects.length - 1; i >= 0; i--) {
        const ef = this.effects[i];
        ef.life -= dt;
        const p = 1 - Math.max(0, ef.life / ef.maxLife);
        if (ef.kind === 'exp') {
          ef.mesh.scale.setScalar(1 + p * 2.1);
          ef.mesh.material.opacity = 1 - p;
        } else if (ef.kind === 'smoke') {
          ef.mesh.position.y += 2.2 * dt;
          ef.mesh.scale.setScalar(1 + p * 1.4);
          ef.mesh.material.opacity = 0.65 * (1 - p);
        } else if (ef.kind === 'ring') {
          ef.mesh.scale.setScalar(1 + p * 1.6);
          ef.mesh.material.opacity = 1 - p;
        } else if (ef.kind === 'wreck' && ef.mesh.userData.fireMesh) {
          ef.mesh.userData.fireMesh.scale.setScalar(0.8 + Math.sin(this.time * 12 + i) * 0.25);
        }
        if (ef.life <= 0) {
          this._discard(ef.mesh);
          this.effects.splice(i, 1);
        }
      }
    },

    _updateCrates(dt) {
      if (this.mission && (this.mission.scripted || this.mission.directorMode)) return;
      this.crateTimer -= dt;
      if (this.crateTimer <= 0 && this.crates.length < 3 && this.map) {
        this.crateTimer = 38;
        for (let tries = 0; tries < 10; tries++) {
          const cx = (Math.random() - 0.5) * 140;
          const cz = (Math.random() - 0.5) * 140;
          if (this.map.isPassable(cx, cz, false)) {
            const mesh = MODELS.createCrate();
            mesh.position.set(cx, this.getHeight(cx, cz), cz);
            this.scene.add(mesh);
            this.crates.push({ x: cx, z: cz, mesh });
            break;
          }
        }
      }

      for (let i = this.crates.length - 1; i >= 0; i--) {
        const c = this.crates[i];
        if (c.mesh && c.mesh.userData.box) c.mesh.userData.box.rotation.y += dt * 1.4;
        const finder = this.units.find(u => !u.dead && !u.def.isAir && !u.garrisonedIn && Math.hypot(u.x - c.x, u.z - c.z) < 4.5);
        if (finder) {
          const r = Math.random();
          if (r < 0.45) {
            this.credits[finder.faction] += 1500;
            if (finder.faction === this.playerFaction) AUDIO.eva('💰 +1500 Kredita!', true);
          } else if (r < 0.75) {
            finder.rank = Math.min(2, (finder.rank || 0) + 1);
            finder.hp = finder.maxHp;
            MODELS.setVeterancyVisual(finder.mesh, finder.rank);
            if (finder.faction === this.playerFaction) AUDIO.eva('⭐ Postrojba unaprijeđena!', true);
          } else {
            this.spawnUnit('tank_heavy', finder.faction, c.x + 2, c.z + 2);
            if (finder.faction === this.playerFaction) AUDIO.eva('⚔️ Pojačanje: Teški tenk!', true);
          }
          AUDIO.playSfx('crate');
          this._discard(c.mesh);
          this.crates.splice(i, 1);
        }
      }
    },

    _updateNeutrals(dt) {
      if (!this.map || !this.map.neutrals) return;
      this.oilTimer += dt;
      const payOil = this.oilTimer >= 4.0;
      if (payOil) this.oilTimer = 0;

      for (const n of this.map.neutrals) {
        if (n.hp <= 0) continue;
        if (n.type === 'oil' && payOil && n.owner !== 'neutral') {
          this.credits[n.owner] += 60;
        }
        if (n.type === 'hospital' && n.owner !== 'neutral') {
          this.units.forEach(u => {
            if (!u.dead && u.faction === n.owner && u.def.cat === 'infantry' && u.hp < u.maxHp) {
              u.hp = Math.min(u.maxHp, u.hp + 5 * dt);
            }
          });
        }
        // Garrisonirana pješadija u kući puca s većim dometom i zaštitom!
        if (n.type === 'house' && n.garrison.length > 0 && n.owner !== 'neutral') {
          n.fireCd = Math.max(0, (n.fireCd || 0) - dt);
          if (n.fireCd <= 0) {
            const shooter = n.garrison[0];
            if (shooter && shooter.def.weapon) {
              const fake = { ...shooter, x: n.x, y: this.getHeight(n.x, n.z) + 1.5, z: n.z };
              const boostW = { ...shooter.def.weapon, range: shooter.def.weapon.range + 8 };
              const tgt = this._findTargetFor(fake, boostW);
              if (tgt) {
                this.spawnProjectile(fake, tgt);
                n.fireCd = Math.max(0.35, shooter.def.weapon.rof / Math.sqrt(n.garrison.length));
              }
            }
          }
        }
      }
    },

    // =========================================================
    // PAMETNI NEPRIJATELJSKI AI
    // =========================================================
    _updateDynamicEvents(dt) {
      if (this.mission && (this.mission.scripted || this.mission.directorMode || this.mission.noBase)) return;
      this.eventTimer -= dt;
      if (this.eventTimer > 0) return;
      this.eventCount++;
      const isSurv = Boolean(this.mission && this.mission.objType === 'survive');
      this.eventTimer = isSurv ? this._ai().survEvent : this._ai().eventIvl;

      const isStealth = Boolean(this.mission && (this.mission.isStealth || !this.mission.pBuilds || this.mission.pBuilds.length === 0));
      const pAnchor = this.buildings.find(b => !b.dead && b.faction === this.playerFaction)
        || this.units.find(u => !u.dead && u.faction === this.playerFaction);
      const eAnchor = this.buildings.find(b => !b.dead && b.faction === this.enemyFaction)
        || this.units.find(u => !u.dead && u.faction === this.enemyFaction);
      if (!pAnchor || !eAnchor) return;

      const roll = this.eventCount % 3;
      if (roll === 1) {
        // Saveznička opskrba / pojačanje (uvijek pomaže da igrač može probiti)
        this.credits[this.playerFaction] += this._ai().supply;
        const reinType = isStealth ? 'medic' : (this.eventCount % 6 === 1 ? 'apc' : 'at');
        const rx = Math.max(-136, Math.min(136, pAnchor.x + (Math.random() - 0.5) * 14));
        const rz = Math.max(-136, Math.min(136, pAnchor.z + (Math.random() - 0.5) * 14));
        if (this.map && this.map.isPassable(rx, rz, false)) {
          this.spawnUnit(reinType, this.playerFaction, rx, rz);
        }
        AUDIO.eva(I18N.lang === 'en' ? 'Supply drop & reinforcements!' : 'Stiže opskrba i pojačanje!', true);
      } else if (roll === 2) {
        // Bočni neprijateljski prepad (skaliran po težini)
        const count = this._ai().raid;
        const pool = isStealth ? ['rifle', 'scout'] : ['rifle', 'at', 'apc'];
        for (let i = 0; i < count; i++) {
          const t = pool[Math.floor(Math.random() * pool.length)];
          const sx = Math.max(-136, Math.min(136, eAnchor.x + (Math.random() - 0.5) * 18));
          const sz = Math.max(-136, Math.min(136, eAnchor.z + (Math.random() - 0.5) * 18));
          if (this.map && this.map.isPassable(sx, sz, false)) {
            const u = this.spawnUnit(t, this.enemyFaction, sx, sz);
            if (u) {
              u.attackTarget = pAnchor;
              u.moveTarget = { x: pAnchor.x, z: pAnchor.z };
            }
          }
        }
        AUDIO.eva(I18N.lang === 'en' ? 'Flank raid detected!' : 'Ubačeni bočni prepad!', true);
      } else {
        // Zračni / topnički pritisak na srednjoj i teškoj težini
        if (this.difficulty !== 'easy' && AIR && AIR.launchSupport) {
          const tx = pAnchor.x + (Math.random() - 0.5) * 26;
          const tz = pAnchor.z + (Math.random() - 0.5) * 26;
          AIR.launchSupport('artillery', this.enemyFaction, tx, tz, this);
          AUDIO.eva(I18N.lang === 'en' ? 'Incoming artillery!' : 'Dolazi topnički baraž!', true);
        } else {
          this.credits[this.playerFaction] += 400;
          AUDIO.eva(I18N.lang === 'de' ? 'Zusätzliche Logistik-Credits (+400$)' : I18N.lang === 'en' ? 'Logistics bonus credits (+400$)' : 'Dodatni krediti za logistiku (+400$)', true);
        }
      }
    },

    _updateAI(dt) {
      if (this.mission && this.mission.scripted) return;
      const f = this.enemyFaction;
      const aggro = this.mission ? this.mission.aiAggro : 1.0;

      const isStealth = Boolean(this.mission && (this.mission.isStealth || !this.mission.pBuilds || this.mission.pBuilds.length === 0));
      const eMult = (this.mission && this.mission.eCreditMult != null) ? this.mission.eCreditMult : 1.0;
      const tickMult = (this.mission && this.mission.aiTickMult != null) ? this.mission.aiTickMult : 1.0;
      const waveMult = (this.mission && this.mission.waveIntervalMult != null) ? this.mission.waveIntervalMult : 1.0;
      const aiIncome = (this.mission && this.mission.aiIncome != null) ? this.mission.aiIncome : 130;

      this.aiTimer -= dt;
      if (this.aiTimer <= 0) {
        this.aiTimer = (isStealth ? 11 : 3.8 * this.diffCfg.aiBuildMult * tickMult) / Math.max(0.6, aggro);
        if (!isStealth) {
          this.credits[f] += Math.round(aiIncome * aggro * eMult);
        }

        const hq = !isStealth && this.buildings.find(b => !b.dead && b.faction === f && b.typeId === 'hq');
        if (hq) {
          const plan = ['power', 'refinery', 'barracks', 'warfactory', 'bunker', 'radar', 'aabattery', 'advpower', 'depot', 'airfield', 'turret', 'tech'];
          for (const bType of plan) {
            const bDef = DATA.BUILDINGS[bType];
            const count = this.buildings.filter(b => !b.dead && b.faction === f && b.typeId === bType).length;
            const maxDef = this._ai().maxDef;
            const want = (bType === 'power' && this.isLowPower(f))
              ? count + 1
              : (bType === 'bunker' || bType === 'aabattery' || bType === 'turret')
                ? maxDef
                : 1;
            if (count < want && this.hasReqs(f, bDef.req) && this.credits[f] >= bDef.cost) {
              const pt = this._findAIBuildSpot(hq.x, hq.z, bType, f);
              if (pt) {
                this.credits[f] -= bDef.cost;
                this.spawnBuilding(bType, f, pt.x, pt.z, false);
                break;
              }
            }
          }
        }

        // 2. v43 Pametni Counter-AI: analizira igračevu vojsku i bira izravan protuodgovor
        const pUnitsNow = this.units.filter(u => !u.dead && u.faction === this.playerFaction && !u.def.isHarvester);
        const pBuildsNow = this.buildings.filter(b => !b.dead && b.faction === this.playerFaction);
        const pArmor = pUnitsNow.filter(u => ['tank_med', 'tank_heavy', 'apc', 'patria'].includes(u.typeId)).length;
        const pInf   = pUnitsNow.filter(u => ['rifle', 'at', 'sniper', 'commando', 'flamer', 'medic'].includes(u.typeId)).length;
        const pAir   = pUnitsNow.filter(u => u.def.isAir).length;
        const pDef   = pBuildsNow.filter(b => ['bunker', 'turret', 'aabattery'].includes(b.typeId)).length;

        const combatUnits = this.units.filter(u => !u.dead && u.faction === f && !u.def.isHarvester);
        const baseCap = this._ai().cap;
        const cap = isStealth
          ? this._ai().stealthCap
          : Math.min(this._ai().ceil, Math.max(8, Math.round(baseCap * aggro)));

        if (combatUnits.length < cap) {
          const pool = ['rifle', 'at', 'apc'];
          if (pArmor >= 2 || pBuildsNow.some(b => b.typeId === 'warfactory')) {
            pool.push('at', 'at', 'tank_med');
            if (this.hasReqs(f, ['depot'])) pool.push('tank_heavy', 'tank_heavy');
            if (this.hasReqs(f, ['airfield']) && (Number(this.battleEpoch) || 1) >= 3) pool.push('heli_attack');
          }
          if (pInf >= 4) {
            pool.push('apc', 'apc', 'flamer');
            if (this.hasReqs(f, ['radar'])) pool.push('vbr', 'sniper');
          }
          if (pAir >= 1 || pBuildsNow.some(b => b.typeId === 'airfield')) {
            pool.push('aa_inf', 'aa_inf');
            if (this.hasReqs(f, ['aabattery'])) pool.push('aa_veh', 'aa_veh');
            if (this.hasReqs(f, ['airfield'])) pool.push('jet_fighter');
          }
          if (pDef >= 3) {
            if (this.hasReqs(f, ['radar'])) pool.push('vbr', 'vbr');
            if (this.hasReqs(f, ['tech'])) pool.push('howitzer', 'jet_bomber');
          }
          if (this.hasReqs(f, ['depot'])) pool.push('tank_heavy');
          if (this.hasReqs(f, ['tech'])) pool.push('howitzer', 'commando');
          const pick = pool[Math.floor(Math.random() * pool.length)];
          if (!this.trainUnit(pick, f)) {
            const origin = (this.map && this.map.enemySpawn) || { x: 70, z: -70 };
            const sx = Math.max(-136, Math.min(136, origin.x + (Math.random() - 0.5) * 16));
            const sz = Math.max(-136, Math.min(136, origin.z + (Math.random() - 0.5) * 16));
            if (this.map && this.map.isPassable(sx, sz, false)) this.spawnUnit(pick, f, sx, sz);
          }
        }
      }

      // 3a. v46 TAKTIČKI AI MOZAK (predviđanje, fokusirana vatra, povlačenje ranjenih, koordinirani udari)
      if (!this.aiBrain) {
        this.aiBrain = { microCd: 1.2, strikeCd: 14, harassCd: 34, warnedArmor: false, warnedAir: false, readyAnnounced: false };
      }
      if (!this.aiBrain.readyAnnounced && !isStealth && this.time > 12) {
        this.aiBrain.readyAnnounced = true;
        AUDIO.eva(this._ext('aiReadyAll', 'AI ready: AA, AT & flank patrols active!'), false);
      }
      this.aiBrain.microCd -= dt;
      this.aiBrain.strikeCd -= dt;
      this.aiBrain.harassCd -= dt;

      const eCombat = this.units.filter(u => !u.dead && u.faction === f && !u.def.isHarvester);
      const pAllUnits = this.units.filter(u => !u.dead && u.faction === this.playerFaction);
      const pAllBuilds = this.buildings.filter(b => !b.dead && b.faction === this.playerFaction);
      const eHQ = this.buildings.find(b => !b.dead && b.faction === f && b.typeId === 'hq');
      const eOrigin = eHQ ? { x: eHQ.x, z: eHQ.z } : ((this.map && this.map.enemySpawn) || { x: 100, z: -100 });

      // Predviđanje na temelju igračevih zgrada (prije nego što jedinice uopće izađu!)
      const playerHasWF = pAllBuilds.some(b => b.typeId === 'warfactory');
      const playerHasAir = pAllBuilds.some(b => b.typeId === 'airfield') || pAllUnits.some(u => u.def.isAir);
      if (playerHasWF && !this.aiBrain.warnedArmor && this.time > 20) {
        this.aiBrain.warnedArmor = true;
        AUDIO.eva(this._ext('aiBrainPreemptArmor', 'AI anticipates your armor!'), false);
      }
      if (playerHasAir && !this.aiBrain.warnedAir && this.time > 20) {
        this.aiBrain.warnedAir = true;
        AUDIO.eva(this._ext('aiBrainPreemptAir', 'AI reinforces AA!'), false);
      }

      // Taktički mikro svakih 1.6s: fokusirana vatra + povlačenje oštećenih vozila + hitna obrana baze
      if (this.aiBrain.microCd <= 0 && eCombat.length > 0 && pAllUnits.length > 0) {
        this.aiBrain.microCd = this._ai().microCd;
        this._aiUpkeep();

        // 1) Hitna obrana baze ako igrač napada AI zgrade
        const threatNearBase = eHQ && pAllUnits.find(pu => Math.hypot(pu.x - eHQ.x, pu.z - eHQ.z) < 44);
        if (threatNearBase) {
          eCombat.forEach(eu => {
            if (!eu.attackTarget && Math.hypot(eu.x - eHQ.x, eu.z - eHQ.z) < 75) {
              eu.attackTarget = threatNearBase;
              eu.moveTarget = { x: threatNearBase.x, z: threatNearBase.z };
            }
          });
        }

        // 2) Fokusirana vatra i taktičko povlačenje oštećenih oklopnjaka
        eCombat.forEach(eu => {
          if (eu.def.isAir) return;
          // Oštećeno vozilo (<28% HP) povlači se kratko unazad prema bazi da ne pogine besplatno
          if (eu.hp < eu.maxHp * 0.28 && ['tank_med', 'tank_heavy', 'apc', 'vbr', 'howitzer'].includes(eu.typeId) && !eu._retreating) {
            eu._retreating = true;
            eu.attackTarget = null;
            eu.moveTarget = {
              x: Math.max(-138, Math.min(138, eOrigin.x + (Math.random() - 0.5) * 18)),
              z: Math.max(-138, Math.min(138, eOrigin.z + (Math.random() - 0.5) * 18))
            };
            return;
          }
          if (eu._retreating && eu.hp > eu.maxHp * 0.45) eu._retreating = false;

          // Odabir najpametnije mete u dometu (prvo sanitet / artiljerija / najranjeniji tenk)
          const inSight = pAllUnits.filter(pu => Math.hypot(pu.x - eu.x, pu.z - eu.z) <= 34);
          if (inSight.length > 0) {
            inSight.sort((a, b) => {
              const score = u => (u.def.healer ? 45 : 0)
                + (['vbr', 'howitzer', 'sniper'].includes(u.typeId) ? 35 : 0)
                + (u.isConvoyTruck ? 30 : 0)
                + ((1 - u.hp / u.maxHp) * 40);
              return score(b) - score(a);
            });
            eu.attackTarget = inSight[0];
          }
        });
      }

      // 3b. Koordinirani udarni val (grupiranje 4–7 jedinica umjesto slanja po 1!)
      const minGroup = this._ai().minGroup;
      if (this.aiBrain.strikeCd <= 0 && !isStealth) {
        const readySquad = eCombat.filter(u => !u.attackTarget && !u._retreating);
        if (readySquad.length >= minGroup && (pAllUnits.length > 0 || pAllBuilds.length > 0)) {
          this.aiBrain.strikeCd = this._ai().strikeCd;
          // Cilj: ili aktivna zona koju igrač drži, ili najslabiji bok baze
          let targetPt = null;
          if (this.dirState && this.dirState.zones && this.dirState.zones.length) {
            const pZone = this.dirState.zones.find(z => z.owner === this.playerFaction) || this.dirState.zones[0];
            if (pZone) targetPt = { x: pZone.x, z: pZone.z };
          }
          if (!targetPt) {
            const ref = pAllBuilds.find(b => b.typeId === 'refinery' || b.typeId === 'power') || pAllBuilds[0] || pAllUnits[0];
            if (ref) targetPt = { x: ref.x, z: ref.z };
          }
          if (targetPt) {
            const strikeGroup = readySquad.slice(0, Math.min(8, readySquad.length));
            const flankAngle = (Math.random() < 0.5 ? 1 : -1) * 0.45;
            strikeGroup.forEach((u, idx) => {
              if (u.def.isAir) {
                const airTgt = pAllUnits.find(pu => ['tank_heavy', 'howitzer', 'vbr'].includes(pu.typeId)) || pAllBuilds[0];
                if (airTgt) AIR.orderAttack(u, airTgt, this);
              } else {
                const spread = (idx - strikeGroup.length / 2) * 3.5;
                u.moveTarget = {
                  x: Math.max(-138, Math.min(138, targetPt.x + Math.cos(flankAngle) * spread)),
                  z: Math.max(-138, Math.min(138, targetPt.z + Math.sin(flankAngle) * spread))
                };
              }
            });
            AUDIO.eva(this._ext('aiBrainFlank', 'Enemy launching coordinated flank!'), false);
          }
        } else {
          this.aiBrain.strikeCd = 8;
        }
      }

      // 3c. Povremeni brzi prepad na igračeve harvestere/ekonomiju (samo medium+ težina)
      if (this.aiBrain.harassCd <= 0 && !isStealth && this.difficulty !== 'easy') {
        this.aiBrain.harassCd = this._ai().harass;
        const pHarv = pAllUnits.find(u => u.def.isHarvester);
        const fastRaiders = eCombat.filter(u => !u.attackTarget && ['scout', 'apc', 'heli_attack', 'tank_med'].includes(u.typeId)).slice(0, 3);
        if (pHarv && fastRaiders.length >= 2) {
          fastRaiders.forEach(r => {
            r.attackTarget = pHarv;
            r.moveTarget = { x: pHarv.x, z: pHarv.z };
          });
          AUDIO.eva(this._ext('aiBrainHarass', 'Enemy raiding your economy!'), true);
        }
      }

      // 3c-extra. v49 VRHUNSKI TAKTIČKI AI:
      // - Zaštita vlastitih harvestera i popravak ugroženih zgrada
      // - Dvosmjerna kliješta (pincer) na glavnu metu
      // - Prioritetno suzbijanje igračevih bunkera/kula i artiljerije
      if (!this.aiBrain.pincerCd) this.aiBrain.pincerCd = 26;
      this.aiBrain.pincerCd -= dt;

      const eHarvs = this.units.filter(u => !u.dead && u.faction === f && u.def.isHarvester);
      eHarvs.forEach(eh => {
        const raider = pAllUnits.find(pu => Math.hypot(pu.x - eh.x, pu.z - eh.z) < 28);
        if (raider) {
          const guard = eCombat.find(eu => !eu.def.isAir && Math.hypot(eu.x - eh.x, eu.z - eh.z) < 55);
          if (guard) {
            guard.attackTarget = raider;
            guard.moveTarget = { x: raider.x, z: raider.z };
          }
        }
      });

      // Fokus na igračevu artiljeriju i obrambene kule kad su u dometu
      eCombat.forEach(eu => {
        if (eu.dead || eu.def.isAir || eu._retreating) return;
        const hiBuild = pAllBuilds.find(b => ['turret', 'aabattery', 'howitzer'].includes(b.typeId) && Math.hypot(b.x - eu.x, b.z - eu.z) < 36);
        if (hiBuild && (!eu.attackTarget || eu.attackTarget.kind === 'unit')) {
          eu.attackTarget = hiBuild;
        }
      });

      // Dvosmjerna kliješta (pincer) na težinama medium+
      if (this.aiBrain.pincerCd <= 0 && !isStealth && this.difficulty !== 'easy') {
        const ready = eCombat.filter(u => !u.attackTarget && !u._retreating && !u.def.isAir);
        const mainTgt = pAllBuilds.find(b => b.typeId === 'hq' || b.typeId === 'warfactory') || pAllBuilds[0] || pAllUnits[0];
        if (ready.length >= 6 && mainTgt) {
          this.aiBrain.pincerCd = this._ai().pincer;
          const half = Math.floor(ready.length / 2);
          const baseAng = Math.atan2(mainTgt.z - eOrigin.z, mainTgt.x - eOrigin.x);
          ready.slice(0, half).forEach((u, i) => {
            const ang = baseAng + 0.65;
            u.moveTarget = {
              x: Math.max(-138, Math.min(138, mainTgt.x + Math.cos(ang) * (20 + (i % 3) * 4))),
              z: Math.max(-138, Math.min(138, mainTgt.z + Math.sin(ang) * (20 + (i % 3) * 4)))
            };
          });
          ready.slice(half, half * 2).forEach((u, i) => {
            const ang = baseAng - 0.65;
            u.moveTarget = {
              x: Math.max(-138, Math.min(138, mainTgt.x + Math.cos(ang) * (20 + (i % 3) * 4))),
              z: Math.max(-138, Math.min(138, mainTgt.z + Math.sin(ang) * (20 + (i % 3) * 4)))
            };
          });
          AUDIO.eva(this._ext('aiBrainPincer', 'AI executing a two-flank pincer!'), true);
        } else {
          this.aiBrain.pincerCd = 10;
        }
      }

      // 3d. Pametne patrole i bočni izvidnici
      this.aiPatrolTimer -= dt;
      if (this.aiPatrolTimer <= 0) {
        this.aiPatrolTimer = this._ai().patrol;
        const eUnits = this.units.filter(u => !u.dead && u.faction === f && !u.def.isHarvester && !u.moveTarget && !u.attackTarget);
        const pTargets = this.buildings.filter(b => !b.dead && b.faction === this.playerFaction);
        if (eUnits.length > 0 && pTargets.length > 0) {
          const flankTarget = pTargets[Math.floor(Math.random() * pTargets.length)];
          eUnits.slice(0, Math.max(1, Math.min(4, Math.ceil(eUnits.length * 0.4)))).forEach((u, i) => {
            if (u.def.isAir) {
              AIR.orderAttack(u, flankTarget, this);
            } else {
              const ang = (i / 4) * Math.PI * 2;
              u.moveTarget = {
                x: Math.max(-136, Math.min(136, flankTarget.x + Math.cos(ang) * 24)),
                z: Math.max(-136, Math.min(136, flankTarget.z + Math.sin(ang) * 24))
              };
            }
          });
        }
      }

      // 4. Aktivni valovi napada (uvijek koračaju prema igračevoj bazi/jedinicama)
      if (this.mission && (this.mission.noWaves || this.mission.directorMode)) return;
      this.aiWaveTimer -= dt;
      if (this.aiWaveTimer <= 0) {
        const isSurvive = Boolean(this.mission && this.mission.objType === 'survive');
        const totalSec = (this.mission && this.mission.surviveSec) || 900;
        const elapsed = Math.max(0, totalSec - (this.surviveLeft || 0));
        const progress = isSurvive ? Math.min(1, elapsed / Math.max(1, totalSec)) : 0.5;

        const prof = this._ai();
        const baseInterval = isSurvive ? prof.survive : prof.interval;
        this.aiWaveTimer = Math.max(prof.minWave, (baseInterval * waveMult) / Math.max(0.7, Math.min(1.4, aggro)));

        const target = this._pickRaidTarget(f);
        if (!target) return;

        const phaseMult = progress < 0.25 ? 0.80 : progress < 0.65 ? 1.05 : 1.30;
        const diffCount = prof.waveCount;
        const alive = this.units.filter(u => !u.dead && u.faction === f && !u.def.isHarvester).length;
        const waveSpawnCount = Math.max(0, Math.min(Math.round(prof.ceil * 1.2) - alive, Math.max(2, Math.round(diffCount * phaseMult))));
        const ep = Number(this.battleEpoch) || 1;
        let pool;
        if (ep <= 1) {
          pool = ['rifle', 'scout', 'rifle'];
        } else if (ep === 2) {
          pool = progress < 0.5 ? ['rifle', 'at', 'apc', 'scout'] : ['tank_med', 'apc', 'at'];
        } else if (ep === 3) {
          pool = progress < 0.5 ? ['tank_med', 'apc', 'at', 'vbr'] : ['tank_heavy', 'vbr', 'tank_med'];
        } else {
          pool = progress < 0.35 ? ['tank_med', 'apc', 'vbr'] : ['tank_heavy', 'vbr', 'howitzer', 'heli_attack'];
        }

        const origin = (this.map && this.map.enemySpawn) || { x: 70, z: -70 };
        const spawned = [];
        for (let i = 0; i < waveSpawnCount; i++) {
          const t = pool[Math.floor(Math.random() * pool.length)];
          const sx = Math.max(-136, Math.min(136, origin.x + (Math.random() - 0.5) * 20));
          const sz = Math.max(-136, Math.min(136, origin.z + (Math.random() - 0.5) * 20));
          const nu = this.spawnUnit(t, f, sx, sz);
          if (nu) spawned.push(nu);
        }

        // Pošalji sve nove jedinice + većinu postojećih neprijateljskih snaga u napad
        const attackers = this.units.filter(u => !u.dead && u.faction === f && !u.def.isHarvester);
        const share = prof.share;
        const waveSize = Math.max(spawned.length, Math.ceil(attackers.length * share));
        const waveGroup = [...new Set([...spawned, ...attackers.slice(0, waveSize)])];
        this._sendWave(waveGroup, target, origin);

        const waveNum = Math.min(8, Math.max(1, Math.floor(progress * 7) + 1));
        const waveBonus = ({ easy: 240, medium: 140, hard: 80, brutal: 40, hell: 0, nightmare: 0 })[this.difficulty] || 0;
        this.credits[this.playerFaction] += waveBonus;
        AUDIO.eva(
          I18N.lang === 'en'
            ? `Wave ${waveNum} incoming — rebuild & hold!`
            : `Val ${waveNum} u dolasku — popravi i obrani!`,
          true
        );

        if (this.difficulty !== 'easy' && !(this.supportCd[f].artillery > 0)) {
          AIR.launchSupport('artillery', f, target.x, target.z, this);
          this.supportCd[f].artillery = prof.artCd;
        }
      }
    },

    // Cilja najvrjedniju, a najslabije branjenu zgradu (na Lakom samo prvu koju nađe)
    _pickRaidTarget(f) {
      const builds = this.buildings.filter(b => !b.dead && b.faction === this.playerFaction);
      const units = this.units.filter(u => !u.dead && u.faction === this.playerFaction);
      if (!builds.length) return units[0];
      if (this._ai().level === 0) return builds[0];
      const value = { refinery: 40, warfactory: 36, airfield: 36, power: 32, advpower: 30, tech: 30, hq: 26, radar: 24, barracks: 22 };
      const origin = (this.map && this.map.enemySpawn) || { x: 70, z: -70 };
      let best = builds[0], bestScore = -Infinity;
      for (const b of builds) {
        let guard = 0;
        for (const u of units) if (u.def.weapon && Math.hypot(u.x - b.x, u.z - b.z) < 26) guard += 5;
        for (const d of builds) if (d.def.weapon && Math.hypot(d.x - b.x, d.z - b.z) < 24) guard += 9;
        const score = (value[b.typeId] || 12) - guard - Math.hypot(b.x - origin.x, b.z - origin.z) * 0.08 + Math.random() * 6;
        if (score > bestScore) { bestScore = score; best = b; }
      }
      return best;
    },

    // Val se prvo okupi na pola puta pa udari zajedno
    _sendWave(group, target, origin) {
      const prof = this._ai();
      const spread = (idx) => ({ x: ((idx % 4) - 1.5) * 4.5, z: (Math.floor(idx / 4) - 1) * 4.5 });
      const clamp = v => Math.max(-136, Math.min(136, v));
      const attack = list => list.forEach((u, idx) => {
        if (u.dead || target.dead) return;
        if (u.def.isAir) { AIR.orderAttack(u, target, this); return; }
        const j = spread(idx);
        u.attackTarget = target;
        u.moveTarget = { x: target.x + j.x, z: target.z + j.z };
      });
      const rx = clamp(origin.x + (target.x - origin.x) * 0.5);
      const rz = clamp(origin.z + (target.z - origin.z) * 0.5);
      if (!prof.rally || !this.map.isPassable(rx, rz, false)) { attack(group); return; }
      group.forEach((u, idx) => {
        if (u.def.isAir) return;
        const j = spread(idx);
        u.attackTarget = null;
        u.moveTarget = { x: clamp(rx + j.x), z: clamp(rz + j.z) };
      });
      this.later(prof.rally, () => { if (this.running) attack(group); });
    },

    // AI obnavlja kamion za rudu i popravlja zgrade kad nije pod vatrom
    _aiUpkeep() {
      if (this.mission && (this.mission.scripted || this.mission.directorMode || this.mission.noBase)) return;
      const f = this.enemyFaction, prof = this._ai();
      const ref = this.buildings.find(b => !b.dead && !b.constructing && b.faction === f && b.typeId === 'refinery');
      const harv = DATA.UNITS.harvester;
      if (prof.level > 0 && ref && harv && this.credits[f] >= harv.cost
        && !this.units.some(u => !u.dead && u.faction === f && u.def.isHarvester)) {
        this.credits[f] -= harv.cost;
        this.spawnUnit('harvester', f, ref.x + 7, ref.z + 7);
      }
      if (!prof.repair) return;
      for (const b of this.buildings) {
        if (b.dead || b.constructing || b.faction !== f || b.hp >= b.maxHp || this.credits[f] < 20) continue;
        if (this.time - (b._hitAt || -99) < 8) continue;
        b.hp = Math.min(b.maxHp, b.hp + prof.repair * prof.microCd);
        this.credits[f] -= 12;
      }
    },

    // Pametnije postrojbe: uzvraćaju vatru, pomažu jedna drugoj, kamion bježi kući
    _reactToHit(ent, attacker) {
      ent._hitAt = this.time;
      if (ent.kind !== 'unit' || !attacker || attacker.dead || !attacker.kind || attacker.faction === ent.faction) return;
      if (ent.def.isHarvester) { if (ent.cargo > 0) ent.harvestState = 'to_ref'; return; }
      // U tihim misijama (mine, zasjede) igračeve postrojbe ne kreću same
      if (ent.faction === this.playerFaction && this.mission && (this.mission.scripted || this.mission.noBase)) return;
      if (attacker.isAir || (attacker.def && attacker.def.isAir)) return;
      const help = [ent, ...this._unitsNear(ent.x, ent.z, 14).filter(o => o !== ent && !o.dead && o.faction === ent.faction && Math.hypot(o.x - ent.x, o.z - ent.z) < 14)];
      for (const u of help) {
        const w = u.def.weapon;
        if (!w || u.def.isAir || u.def.isHarvester || u.garrisonedIn || u.moveTarget || u.attackTarget || !this._canHit(w, attacker)) continue;
        const d = Math.hypot(attacker.x - u.x, attacker.z - u.z);
        if (d <= w.range || d > w.range + 18) continue;
        u._guard = { x: u.x, z: u.z };
        u.attackTarget = attacker;
      }
    },

    // Sanitet sam prilazi ranjenima; postrojba se nakon potjere vraća na položaj
    _idleBrain(u) {
      if (u._guard) {
        const t = u.attackTarget;
        const lost = !t || t.dead || Math.hypot(u.x - u._guard.x, u.z - u._guard.z) > 24;
        if (t && !lost && !u.moveTarget) return;
        if (lost && (!t || t.kind === 'unit')) {
          u.attackTarget = null;
          u.moveTarget = { x: u._guard.x, z: u._guard.z };
        }
        u._guard = null;
        return;
      }
      if (u.def.healer && !u.moveTarget && !u.attackTarget) {
        let best = null, bd = 24;
        for (const a of this.units) {
          if (a === u || a.dead || a.garrisonedIn || a.faction !== u.faction || a.def.cat !== 'infantry' || a.hp > a.maxHp * 0.8) continue;
          const d = Math.hypot(a.x - u.x, a.z - u.z);
          if (d < bd) { bd = d; best = a; }
        }
        if (best && bd > u.def.healRadius * 0.7) u.moveTarget = { x: best.x, z: best.z };
      }
    },

    _findAIBuildSpot(hx, hz, bType, faction) {
      for (let i = 0; i < 18; i++) {
        const ang = Math.random() * Math.PI * 2;
        const rad = 11 + Math.random() * 24;
        const x = Math.max(-140, Math.min(140, hx + Math.cos(ang) * rad));
        const z = Math.max(-140, Math.min(140, hz + Math.sin(ang) * rad));
        if (this.canPlaceBuilding(bType, faction, x, z)) return { x, z };
      }
      return null;
    },

    // =========================================================
    // MAGLA RATA (FOG OF WAR) I MINIMAPA
    // =========================================================
    updateFog() {
      if (!this.fogEnabled) {
        this.fogGrid.fill(2);
        return;
      }
      for (let i = 0; i < this.fogGrid.length; i++) {
        if (this.fogGrid[i] === 2) this.fogGrid[i] = 1;
      }
      const reveal = (wx, wz, sight) => {
        const gx = Math.floor(((wx + MAPS.HALF) / MAPS.SIZE) * FOG_N);
        const gz = Math.floor(((wz + MAPS.HALF) / MAPS.SIZE) * FOG_N);
        const r = Math.ceil((sight / MAPS.SIZE) * FOG_N);
        for (let dz = -r; dz <= r; dz++) {
          const nz = gz + dz;
          if (nz < 0 || nz >= FOG_N) continue;
          for (let dx = -r; dx <= r; dx++) {
            const nx = gx + dx;
            if (nx < 0 || nx >= FOG_N) continue;
            if (dx * dx + dz * dz <= r * r) this.fogGrid[nz * FOG_N + nx] = 2;
          }
        }
      };

      this.buildings.forEach(b => {
        if (!b.dead && b.faction === this.playerFaction) reveal(b.x, b.z, b.typeId === 'radar' ? 46 : 32);
      });
      const visB = TECH ? TECH.getBonuses().visionBonus : 0;
      this.units.forEach(u => {
        if (!u.dead && u.faction === this.playerFaction) reveal(u.x, u.z, (u.def.sight || 24) + visB);
      });
    },

    isVisibleToPlayer(wx, wz) {
      if (!this.fogEnabled) return true;
      const gx = Math.max(0, Math.min(FOG_N - 1, Math.floor(((wx + MAPS.HALF) / MAPS.SIZE) * FOG_N)));
      const gz = Math.max(0, Math.min(FOG_N - 1, Math.floor(((wz + MAPS.HALF) / MAPS.SIZE) * FOG_N)));
      return this.fogGrid[gz * FOG_N + gx] === 2;
    },

    _updateVisibilityByFog() {
      this.units.forEach(u => {
        if (u.dead || u.garrisonedIn || !u.mesh) return;
        u.mesh.visible = u.faction === this.playerFaction || this.isVisibleToPlayer(u.x, u.z);
      });
      this.buildings.forEach(b => {
        if (b.dead || !b.mesh) return;
        const gx = Math.max(0, Math.min(FOG_N - 1, Math.floor(((b.x + MAPS.HALF) / MAPS.SIZE) * FOG_N)));
        const gz = Math.max(0, Math.min(FOG_N - 1, Math.floor(((b.z + MAPS.HALF) / MAPS.SIZE) * FOG_N)));
        b.mesh.visible = b.faction === this.playerFaction || !this.fogEnabled || this.fogGrid[gz * FOG_N + gx] >= 1;
      });
    },

    _drawMinimap() {
      const mm = document.getElementById('minimap');
      if (!mm || !this.map) return;
      const ctx = mm.getContext('2d');
      const w = mm.width, h = mm.height;

      // Teren
      this.map.drawMinimapBg(ctx, w, h);

      const hasRadar = this.hasReqs(this.playerFaction, ['radar']) && !this.isLowPower(this.playerFaction);
      const toMM = (wx, wz) => [((wx + MAPS.HALF) / MAPS.SIZE) * w, ((wz + MAPS.HALF) / MAPS.SIZE) * h];

      // Ruda
      ctx.fillStyle = '#f1c40f';
      this.map.oreFields.forEach(o => {
        if (o.amount <= 0) return;
        const [mx, my] = toMM(o.x, o.z);
        ctx.fillRect(mx - 2, my - 2, 4, 4);
      });

      // Zgrade i jedinice
      this.buildings.forEach(b => {
        if (b.dead) return;
        if (b.faction !== this.playerFaction && !this.isVisibleToPlayer(b.x, b.z) && !hasRadar) return;
        const [mx, my] = toMM(b.x, b.z);
        ctx.fillStyle = b.faction === this.playerFaction ? '#2ecc71' : '#e74c3c';
        ctx.fillRect(mx - 3, my - 3, 6, 6);
      });

      this.units.forEach(u => {
        if (u.dead || u.garrisonedIn) return;
        if (u.faction !== this.playerFaction && !this.isVisibleToPlayer(u.x, u.z)) return;
        const [mx, my] = toMM(u.x, u.z);
        ctx.fillStyle = u.faction === this.playerFaction ? (u.def.isAir ? '#5dade2' : '#7bed9f') : '#ff6b6b';
        ctx.fillRect(mx - 1.5, my - 1.5, 3, 3);
      });

      // Magla rata na minimapi
      if (this.fogEnabled) {
        const cw = w / FOG_N, ch = h / FOG_N;
        for (let gz = 0; gz < FOG_N; gz++) {
          for (let gx = 0; gx < FOG_N; gx++) {
            const v = this.fogGrid[gz * FOG_N + gx];
            if (v === 0) {
              ctx.fillStyle = 'rgba(6, 10, 14, 0.92)';
              ctx.fillRect(gx * cw, gz * ch, cw + 0.5, ch + 0.5);
            } else if (v === 1) {
              ctx.fillStyle = 'rgba(6, 10, 14, 0.45)';
              ctx.fillRect(gx * cw, gz * ch, cw + 0.5, ch + 0.5);
            }
          }
        }
      }

      // v40: Prikaz ciljeva, releja, koliba, mina i konvoja na minimapi
      if (this.mission && this.mission.scripted && this.scriptState) {
        const st = this.scriptState;
        const pulse = 0.5 + 0.5 * Math.sin(this.time * 6);
        const drawPin = (wx, wz, col, r = 4.5) => {
          const [mx, my] = toMM(wx, wz);
          ctx.strokeStyle = col;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(mx, my, r + pulse * 2.5, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = col;
          ctx.fillRect(mx - 2, my - 2, 4, 4);
        };
        if (st.targetZone && (st.id === 'op1_2' || st.targetZone.discovered)) {
          drawPin(st.targetZone.x, st.targetZone.z, st.id === 'op1_2' ? '#f1c40f' : '#2ecc71', 5);
        }
        if (st.relayZone && !st.relayCaptured && st.relayZone.discovered) {
          drawPin(st.relayZone.x, st.relayZone.z, '#00d2d3', 5);
        }
        (st.cabins || []).forEach(cb => {
          if (cb.discovered && !cb.guards.every(g => g.dead)) drawPin(cb.x, cb.z, '#ff9f43', 3.5);
        });
        (st.mines || []).forEach(mn => {
          if (mn.revealed && mn.armed) {
            const [mx, my] = toMM(mn.x, mn.z);
            ctx.fillStyle = '#ff4757';
            ctx.fillRect(mx - 1.8, my - 1.8, 3.6, 3.6);
          }
        });
        (st.convoy || []).forEach(v => {
          if (!v.dead) {
            const [mx, my] = toMM(v.x, v.z);
            ctx.fillStyle = '#00e5ff';
            ctx.fillRect(mx - 2.8, my - 2.8, 5.6, 5.6);
          }
        });
      }

      // v41: Prikaz Director ciljeva (zone, baterije, konvoj, opsada, mostobran) na minimapi
      if (this.mission && this.mission.directorMode && this.dirState) {
        const ds = this.dirState;
        const pulse = 0.5 + 0.5 * Math.sin(this.time * 6);
        const drawPin = (wx, wz, col, r = 4.5) => {
          const [mx, my] = toMM(wx, wz);
          ctx.strokeStyle = col;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(mx, my, r + pulse * 2.5, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = col;
          ctx.fillRect(mx - 2, my - 2, 4, 4);
        };
        (ds.zones || []).forEach(z => {
          const col = z.owner === this.playerFaction ? '#2ecc71' : (z.owner === this.enemyFaction ? '#e74c3c' : '#f1c40f');
          drawPin(z.x, z.z, col, 4.5);
        });
        (ds.batteries || []).forEach(bt => {
          if (bt && !bt.dead) drawPin(bt.x, bt.z, '#ff4757', 4.5);
        });
        if (ds.targetZone && (ds.mode !== 'infiltration_rescue' || ds.rescued)) {
          drawPin(ds.targetZone.x, ds.targetZone.z, ds.mode === 'convoy_escort' ? '#f1c40f' : (ds.mode === 'infiltration_rescue' ? '#2ecc71' : '#00d2d3'), 5);
        }
        if (ds.rescueZone && !ds.rescued && ds.rescueZone.discovered) {
          drawPin(ds.rescueZone.x, ds.rescueZone.z, '#00e5ff', 5);
        }
        (ds.convoy || []).forEach(v => {
          if (!v.dead) {
            const [mx, my] = toMM(v.x, v.z);
            ctx.fillStyle = '#00e5ff';
            ctx.fillRect(mx - 2.8, my - 2.8, 5.6, 5.6);
          }
        });
      }

      // Okvir kamere
      const [cx, cy] = toMM(this.camTarget.x, this.camTarget.z);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(cx - 12, cy - 9, 24, 18);
    },

    // =========================================================
    // HUD AŽURIRANJE I UVJETI POBJEDE / PORAZA
    // =========================================================
    updateHud() {
      const f = this.playerFaction;
      document.getElementById('hud-credits').textContent = Math.floor(this.credits[f]);
      const p = this.power[f];
      document.getElementById('hud-power').textContent = `${p.gen}/${p.use}`;
      const low = p.use > p.gen;
      document.getElementById('hud-power-wrap').classList.toggle('low-power', low);
      const pct = p.gen <= 0 ? 0 : Math.min(100, Math.round((p.gen / Math.max(1, p.use + 40)) * 100));
      document.getElementById('power-fill').style.height = Math.max(8, pct) + '%';

      if (this.surviveLeft > 0) {
        const m = Math.floor(this.surviveLeft / 60);
        const s = String(Math.floor(this.surviveLeft % 60)).padStart(2, '0');
        document.getElementById('hud-timer').textContent = `${String(m).padStart(2, '0')}:${s}`;
      }
      const objEl = document.getElementById('hud-objective');
      if (objEl && this.mission && this.mission.scripted && this.scriptState) {
        objEl.textContent = this._getScriptedHudText();
        const mutHud = document.getElementById('hud-mutators');
        if (mutHud) {
          const ms = (this.mission.mutators || []).map(k => {
            const mapK = { night: 'cpMutNight', fog: 'cpMutFog', snow: 'cpMutSnow' };
            return this._ext(mapK[k], k);
          });
          if (this.scriptState.alarmTriggered) ms.push('🚨 ' + this._ext('cpAlarmBadge', 'ALARM'));
          mutHud.classList.toggle('hidden', ms.length === 0);
          mutHud.textContent = ms.join(' · ');
        }
      } else if (objEl && this.mission && this.mission.directorMode && this.dirState) {
        objEl.textContent = this._getDirectorHudText();
        const mutHud = document.getElementById('hud-mutators');
        if (mutHud) {
          const ms = (this.mission.mutators || []).map(k => {
            const mapK = { night: 'cpMutNight', fog: 'cpMutFog', snow: 'cpMutSnow' };
            return this._ext(mapK[k], k);
          });
          mutHud.classList.toggle('hidden', ms.length === 0);
          mutHud.textContent = ms.join(' · ');
        }
      } else if (objEl && this.mission) {
        const baseObj = MISSIONS.getObjText(this.mission, I18N.lang);
        const eLeft = this.buildings.filter(b => !b.dead && b.faction === this.enemyFaction).length;
        const wPref = this._ext('cpWavePrefix', 'Wave');
        const tPref = this._ext('cpTargetsPrefix', 'Targets');
        if (this.mission.objType === 'survive') {
          const waveEst = Math.min(8, Math.max(1, Math.floor((this.time / 110)) + 1));
          objEl.textContent = `${baseObj} • ${wPref} ${waveEst}`;
        } else if (this.mission.objType === 'convoy') {
          const pct = Math.min(100, Math.round((this.time / 140) * 100));
          objEl.textContent = `${baseObj} • ${this._ext('cpConvoyPrefix', 'Convoy')} ${pct}%`;
        } else if (this.mission.objType === 'control_points') {
          const held = Math.min(3, Math.floor(this.time / 45) + 1);
          objEl.textContent = `${baseObj} • ${this._ext('cpControlPrefix', 'Zones')} ${held}/3`;
        } else if (this.mission.objType === 'sabotage_extract' && eLeft === 0) {
          objEl.textContent = `${this._ext('cpExtractReady', 'Extract forces at EVAC zone!')} • ${Math.round(this.extractProgress)}%`;
        } else {
          objEl.textContent = `${baseObj} • ${tPref}: ${eLeft}`;
        }
        const mutHud = document.getElementById('hud-mutators');
        if (mutHud) {
          const ms = (this.mission.mutators || []).map(k => {
            const mapK = { night: 'cpMutNight', fog: 'cpMutFog', snow: 'cpMutSnow', supply: 'cpMutSupply', mines: 'cpMutMines' };
            return this._ext(mapK[k], k);
          });
          if (ms.length) {
            mutHud.classList.remove('hidden');
            mutHud.textContent = ms.join(' · ');
          } else {
            mutHud.classList.add('hidden');
          }
        }
      }
      const advBtn = document.getElementById('btn-advance-epoch');
      if (advBtn) {
        if (this.mode === 'skirmish' && TECH && TECH.getNextSkirmishEpochCost) {
          const info = TECH.getNextSkirmishEpochCost(this.battleEpoch);
          if (info) {
            advBtn.classList.remove('hidden');
            advBtn.textContent = `⬆ E${info.nextEpoch} (${info.cost}$)`;
            advBtn.disabled = this.credits[f] < info.cost;
          } else {
            advBtn.classList.add('hidden');
          }
        } else {
          advBtn.classList.add('hidden');
        }
      }
      this._updateSelInfo();
    },

    _checkWinLose() {
      if (this.endShown) return;
      if (this.mission && this.mission.scripted) return;

      const pBuilds = this.buildings.filter(b => !b.dead && b.faction === this.playerFaction);
      const pUnits = this.units.filter(u => !u.dead && u.faction === this.playerFaction);
      const eBuilds = this.buildings.filter(b => !b.dead && b.faction === this.enemyFaction);
      const eUnits = this.units.filter(u => !u.dead && u.faction === this.enemyFaction);

      // Poraz: igrač izgubio sve zgrade i borbene jedinice (ili HQ u survive misiji)
      const pHQ = pBuilds.some(b => b.typeId === 'hq');
      const isSpecialObj = this.mission && ['sabotage_extract', 'convoy', 'control_points', 'siege_surrender', 'bridgehead', 'counter_battery'].includes(this.mission.objType);
      const convoyDead = this.mission && this.mission.objType === 'convoy' && this.convoyTrucks.length > 0 && this.convoyTrucks.every(t => t.dead);
      if ((this.mission && this.mission.objType === 'survive' && !pHQ) || convoyDead || (pBuilds.length === 0 && pUnits.length === 0) || (this.mission && ['convoy', 'sabotage_extract'].includes(this.mission.objType) && pUnits.length === 0)) {
        this._finishBattle(false);
        return;
      }

      // Provjera cilja pobjede
      let won = false;
      if (this.mission && this.mission.objType === 'sabotage_extract') {
        if (eBuilds.length === 0 && !this.extractSquadSpawned && this.map) {
          this.extractSquadSpawned = true;
          const ps = this.map.playerSpawn || { x: -60, z: 60 };
          ['commando', 'medic', 'rifle', 'rifle'].forEach((t, i) => {
            const sx = Math.max(-138, Math.min(138, ps.x + (i - 1.5) * 4));
            const sz = Math.max(-138, Math.min(138, ps.z + 4));
            const u = this.spawnUnit(t, this.playerFaction, sx, sz);
            if (u && this.extractZone) {
              u.moveTarget = { x: this.extractZone.x + (i - 1.5) * 3, z: this.extractZone.z };
            }
          });
          AUDIO.eva(this._ext('cpForcesSpawned', 'Extraction forces deployed!'), true);
        }
        if (this.extractZone && eBuilds.length === 0) {
          const inZone = pUnits.filter(u => Math.hypot(u.x - this.extractZone.x, u.z - this.extractZone.z) <= this.extractZone.r).length;
          if (inZone >= 1) {
            this.extractProgress = Math.min(100, this.extractProgress + 1.8);
          }
        }
        won = eBuilds.length === 0 && pUnits.length > 0 && (this.extractProgress >= 100 || this.time >= 110);
      } else if (this.mission && this.mission.objType === 'convoy') {
        const es = (this.map && this.map.enemySpawn) || { x: 60, z: -60 };
        const arrived = (this.convoyTrucks || []).some(t => !t.dead && Math.hypot(t.x - es.x * 0.55, t.z - es.z * 0.55) < 22);
        won = (arrived || this.time >= 140) && (this.convoyTrucks || []).some(t => !t.dead);
      } else if (this.mission && this.mission.objType === 'control_points') {
        won = this.time >= 135 && (pBuilds.length > 0 || pUnits.length > 0);
      } else if (this.mission && this.mission.objType === 'siege_surrender') {
        won = eBuilds.length === 0 && this.time >= 30;
      } else if (this.mission && this.mission.objType === 'bridgehead') {
        won = eBuilds.length === 0 && this.time >= 20;
      } else if (this.mission && this.mission.objType === 'counter_battery') {
        won = eBuilds.length === 0 && this.stats.kills >= 4;
      } else if (!this.mission || this.mission.objType === 'destroy_hq') {
        won = !eBuilds.some(b => b.typeId === 'hq') || eBuilds.length === 0;
      } else if (this.mission.objType === 'destroy_all') {
        won = eBuilds.length === 0 && eUnits.length <= 2;
      } else if (this.mission.objType === 'survive') {
        won = this.surviveLeft <= 0 && pHQ;
      } else if (this.mission.objType === 'capture_oil') {
        const oils = (this.map && this.map.neutrals ? this.map.neutrals : []).filter(n => n.type === 'oil');
        won = oils.length > 0 ? oils.every(o => o.owner === this.playerFaction) : (eBuilds.length === 0);
      } else if (this.mission.objType === 'destroy_air') {
        won = !eBuilds.some(b => b.typeId === 'airfield' || b.typeId === 'radar');
      } else if (this.mission.objType === 'commando') {
        won = !eBuilds.some(b => b.typeId === 'hq' || b.typeId === 'radar');
      }
      if (isSpecialObj && eBuilds.length === 0 && !won) {
        // Čeka se faza izvlačenja / potvrde cilja
      }

      if (won) this._finishBattle(true);
    },

    _getMedals() {
      try { return JSON.parse(localStorage.getItem('rts_medals')) || {}; } catch (_) { return {}; }
    },

    _finishBattle(victory) {
      this.endShown = true;
      this.running = false;
      AUDIO.playSfx(victory ? 'promote' : 'big_explosion');

      let stars = 0;
      let gainedCP = 0;
      if (victory) {
        const k = this.ext ? 4 : 1; // dulje misije dopuštaju više gubitaka
        stars = this.stats.lost <= 3 * k ? 3 : this.stats.lost <= 10 * k ? 2 : 1;
        if (this.mode === 'campaign' && this.mission) {
          this.saveMissionStar(this.mission.id, stars);
          if (TECH) {
            const baseCP = TECH.awardMissionCP(this.mission.id, stars);
            const dMult = ({ easy: 1.0, medium: 0.85, hard: 0.65, brutal: 0.55, hell: 0.45, nightmare: 0.40 })[this.difficulty] ?? 0.65;
            gainedCP = Math.max(1, Math.round(baseCP * dMult));
          }
        } else if (TECH) {
          gainedCP = TECH.awardSkirmishCP(this.difficulty);
        }
      }

      const medal = victory && this.mode === 'campaign' && this.mission
        && Boolean((this.dirState && this.dirState.secAwarded) || (this.scriptState && this.scriptState.secObjDone));
      if (medal) {
        const got = this._getMedals();
        got[this.mission.id] = 1;
        try { localStorage.setItem('rts_medals', JSON.stringify(got)); } catch (_) {}
      }
      document.getElementById('end-title').textContent = I18N.t(victory ? 'victory' : 'defeat');
      document.getElementById('end-stars').textContent = victory ? '⭐'.repeat(stars) : '💥';
      document.getElementById('end-stats').textContent =
        `⏱ ${Math.floor(this.time)}s • 🎯 ${this.stats.kills} • 💀 ${this.stats.lost} • 🏗️ ${this.stats.built}` +
        (medal ? ' • 🎖️' : '');
      document.getElementById('end-modal').classList.remove('hidden');
    },

    // =========================================================
    // POMOĆNE FUNKCIJE
    // =========================================================
    _nearestOre(x, z) {
      if (!this.map) return null;
      let best = null, bestD = Infinity;
      for (const o of this.map.oreFields) {
        if (o.amount <= 1) continue;
        const d = Math.hypot(o.x - x, o.z - z);
        if (d < bestD) { bestD = d; best = o; }
      }
      return best;
    },

    _nearestBuilding(faction, typeId, x, z) {
      let best = null, bestD = Infinity;
      for (const b of this.buildings) {
        if (b.dead || b.constructing || b.faction !== faction || b.typeId !== typeId) continue;
        const d = Math.hypot(b.x - x, b.z - z);
        if (d < bestD) { bestD = d; best = b; }
      }
      return best;
    },

    // =========================================================
    // ŠPAJHAPUNKTI (SAVE / LOAD / JSON EXPORT-IMPORT)
    // =========================================================
    _getSaves() {
      try { return JSON.parse(localStorage.getItem(SAVE_KEY) || '{}'); }
      catch (_) { return {}; }
    },

    saveToSlot(slotId, silent = false) {
      if (!this.running && !this.paused) return;
      const saves = this._getSaves();
      if (this.endShown || !this.map) return;
      saves[slotId] = Object.assign({
        ts: new Date().toLocaleString(),
        mode: this.mode,
        missionId: this.mission ? this.mission.id : null,
        mapId: this.mapId,
        difficulty: this.difficulty,
        playerFaction: this.playerFaction,
        enemyFaction: this.enemyFaction,
        fogEnabled: this.fogEnabled,
        battleEpoch: this.battleEpoch
      }, window.RTS.SAVESTATE.capture(this));
      localStorage.setItem(SAVE_KEY, JSON.stringify(saves));
      if (!silent) {
        AUDIO.eva('savedOk', true);
        this.renderSaveSlots('save-slots-ingame', true);
        this.renderSaveSlots('save-slots-menu', false);
        const st = document.getElementById('amb-status');
        if (st) st.textContent = `${this._ext('cpSavedMsg', 'Saved')} (${saves[slotId].ts})`;
      }
    },

    loadFromSlot(slotId) {
      const saves = this._getSaves();
      const s = saves[slotId];
      if (!s) return;
      // Stara spremanja nemaju stanje skripte: misija se pokreće ispočetka da ostane igriva
      if (s.v !== 2 && s.missionId) {
        document.getElementById('save-modal').classList.add('hidden');
        alert('Ovo spremanje je iz stare verzije i ne sadrži stanje misije. Misija kreće od početka.');
        this.startMission(s.missionId, s.difficulty || 'easy');
        return;
      }

      this._clearBattle();
      this.mode = s.mode || 'skirmish';
      this.mission = s.missionId ? MISSIONS.getById(s.missionId) : null;
      if (this.mission && MISSIONS.forDifficulty) this.mission = MISSIONS.forDifficulty(this.mission, s.difficulty || 'easy');
      this.mapId = s.mapId || 'slavonia';
      this.difficulty = s.difficulty || 'easy';
      this.diffCfg = this._getDiffCfg(this.difficulty);
      this.playerFaction = s.playerFaction || 'hv';
      this.enemyFaction = s.enemyFaction || 'sv';
      this.fogEnabled = s.fogEnabled !== false;
      this.battleEpoch = s.battleEpoch || (this.mission && TECH ? TECH.getEpochForOp(this.mission.mainIndex) : 1);
      this.capturedArmorUnlocked = Boolean(s.capturedArmorUnlocked);
      this.credits = { ...(s.engine ? s.engine.credits : s.credits) };
      this.surviveLeft = 0;

      this._setupWorld();
      if (this.mission && this.mission.scripted) this._setupScriptedMission(this.mission);

      document.getElementById('save-modal').classList.add('hidden');
      const obj = this.mission ? MISSIONS.getObjText(this.mission, I18N.lang) : 'Nastavak bitke';
      this._finalizeStart(obj);

      if (s.v === 2) {
        window.RTS.SAVESTATE.restore(this, s, MODELS);
      } else {
        (s.buildings || []).forEach(bd => {
          const b = this.spawnBuilding(bd.typeId, bd.faction, bd.x, bd.z, true);
          if (b) b.hp = Math.min(b.maxHp, bd.hp);
        });
        (s.units || []).forEach(ud => {
          const u = this.spawnUnit(ud.typeId, ud.faction, ud.x, ud.z);
          if (u) { u.hp = Math.min(u.maxHp, ud.hp); u.rank = ud.rank || 0; u.kills = ud.kills || 0; }
        });
      }
      AUDIO.eva('loadedOk', true);
    },

    renderSaveSlots(containerId, inGame) {
      const wrap = document.getElementById(containerId);
      if (!wrap) return;
      const saves = this._getSaves();
      const slotPrefix = this._ext('cpSlotPrefix', 'Špajhapunkt');
      const slots = [
        { id: 'slot1', label: `${slotPrefix} 1` },
        { id: 'slot2', label: `${slotPrefix} 2` },
        { id: 'slot3', label: `${slotPrefix} 3` },
        { id: 'auto',  label: 'Auto-Save (60s)' }
      ];

      wrap.innerHTML = '';
      slots.forEach(sl => {
        const data = saves[sl.id];
        const row = document.createElement('div');
        row.className = 'save-slot';
        const info = data
          ? `${data.mode === 'campaign' ? 'Misija #' + data.missionId : 'Brza bitka'} (${data.mapId}) • ${data.ts}`
          : this._ext('cpEmpty', 'Empty');

        row.innerHTML = `
          <div class="save-meta"><strong>${sl.label}</strong><small>${info}</small></div>
          <div class="btn-group">
            ${inGame && sl.id !== 'auto' ? `<button class="seg-btn act-save">${this._ext('cpSaveBtn', 'Save')}</button>` : ''}
            ${data ? `<button class="seg-btn active act-load">${this._ext('cpLoadBtn', 'Load')}</button>` : ''}
          </div>
        `;
        const bSave = row.querySelector('.act-save');
        const bLoad = row.querySelector('.act-load');
        if (bSave) bSave.addEventListener('click', () => this.saveToSlot(sl.id, false));
        if (bLoad) bLoad.addEventListener('click', () => this.loadFromSlot(sl.id));
        wrap.appendChild(row);
      });
    },

    exportJSON() {
      const payload = JSON.stringify({
        progress: this.getProgress(),
        saves: this._getSaves()
      });
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(payload).then(() => alert('JSON kopiran u međuspremnik!'));
      } else {
        prompt('Kopiraj svoj JSON:', payload);
      }
    },

    importJSON() {
      const raw = prompt('Zalijepi spremljeni JSON:');
      if (!raw) return;
      try {
        const obj = JSON.parse(raw);
        if (obj.progress) localStorage.setItem(PROG_KEY, JSON.stringify(obj.progress));
        if (obj.saves) localStorage.setItem(SAVE_KEY, JSON.stringify(obj.saves));
        this.renderMissionList();
        this.renderSaveSlots('save-slots-menu', false);
        alert('Podaci uspješno uvezeni!');
      } catch (_) {
        alert('Neispravan JSON format.');
      }
    }
  };

  window.addEventListener('DOMContentLoaded', () => E.init());
  return E;
})();
