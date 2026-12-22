// Domovinski rat — 3D RTS. © 2026 Dalibor Grakalic. Sva prava pridržana. Vidi LICENSE.
// Dulje misije: nakon glavnog cilja slijede protunapad (valovi) i završni udar na neprijateljski položaj.
window.addEventListener('DOMContentLoaded', () => {
  const E = window.RTS.ENGINE_REF, DATA = window.RTS.DATA, AIR = window.RTS.AIRFORCE, AUDIO = window.RTS.AUDIO, I18N = window.RTS.I18N;
  if (!E) return;
  const PREP = 45, GAP = 45;
  const TXT = {
    hr: { counter: 'Cilj ostvaren! Neprijatelj sprema protunapad', prep: 'Pripremi obranu', wave: 'Val', of: 'od', hold: 'Odbij protunapad',
      assault: 'Završni udar: uništi neprijateljski položaj (crveni krug)', left: 'Preostalo', reinf: 'Stigla su pojačanja!' },
    de: { counter: 'Ziel erreicht! Der Feind bereitet einen Gegenangriff vor', prep: 'Verteidigung vorbereiten', wave: 'Welle', of: 'von', hold: 'Gegenangriff abwehren',
      assault: 'Endangriff: feindliche Stellung zerstören (roter Kreis)', left: 'Übrig', reinf: 'Verstärkung ist da!' },
    en: { counter: 'Objective done! The enemy is preparing a counter-attack', prep: 'Prepare your defence', wave: 'Wave', of: 'of', hold: 'Repel the counter-attack',
      assault: 'Final assault: destroy the enemy position (red circle)', left: 'Left', reinf: 'Reinforcements arrived!' }
  };
  const T = () => TXT[I18N.lang] || TXT.hr;
  const clamp = v => Math.max(-134, Math.min(134, v));

  // Uvodne misije 1.1 – 1.3 ostaju kratke
  const extends_ = m => m && !(m.mainIndex === 1 && m.subIndex <= 3);
  const noBase = () => !E.mission.pBuilds || E.mission.pBuilds.length === 0;
  const mine = list => list.filter(e => !e.dead && e.faction === E.playerFaction);
  const anchor = () => mine(E.buildings)[0] || mine(E.units)[0];
  const level = () => Math.max(0, ['easy', 'medium', 'hard', 'brutal', 'hell', 'nightmare'].indexOf(E.difficulty));

  function place(type, faction, x, z) {
    for (let r = 0; r <= 30; r += 5) for (let a = 0; a < 6.28; a += 0.8) {
      const px = clamp(x + Math.cos(a) * r), pz = clamp(z + Math.sin(a) * r);
      if (E.map.isPassable(px, pz, false)) return E.spawnUnit(type, faction, px, pz);
    }
    return null;
  }

  function reinforce(big) {
    const ep = E.battleEpoch || 1;
    let list = ep <= 1 ? ['rifle', 'rifle', 'at', 'apc'] : ep === 2 ? ['apc', 'at', 'tank_med', 'rifle'] : ['tank_med', 'tank_med', 'apc', 'at', 'vbr'];
    if (noBase()) list = list.concat('medic', 'at');
    if (big) list = list.concat(ep <= 1 ? ['apc', 'at', 'rifle'] : ['tank_med', 'apc', 'at']);
    const ps = E.map.playerSpawn, a = anchor() || ps;
    const bx = noBase() ? a.x : ps.x + (ps.x < 0 ? 14 : -14), bz = noBase() ? a.z : ps.z + (ps.z < 0 ? 14 : -14);
    list.forEach((t, i) => place(t, E.playerFaction, bx + (i % 4) * 4, bz + Math.floor(i / 4) * 4));
    AUDIO.playSfx('promote', 0.8);
    AUDIO.eva(T().reinf, true);
  }

  // Valovi dolaze iz tri smjera
  function waveOrigin(n) {
    const es = E.map.enemySpawn, ps = E.map.playerSpawn;
    return [es, { x: -ps.x * 0.9, z: ps.z * 0.9 }, { x: ps.x * 0.9, z: -ps.z * 0.9 }][n % 3];
  }

  function spawnWave(x) {
    const ep = E.battleEpoch || 1, n = ++x.wave, o = waveOrigin(n - 1), target = anchor();
    if (!target) return;
    const kinds = [
      ['rifle', 'rifle', 'at', 'scout', 'flamer'],
      ep <= 1 ? ['apc', 'rifle', 'at'] : ['tank_med', 'apc', 'at'],
      ep >= 3 ? ['heli_attack', 'tank_med', 'apc', 'vbr'] : ['apc', 'sniper', 'rifle', 'at'],
      ep <= 1 ? ['apc', 'apc', 'at', 'rifle'] : ep === 2 ? ['tank_med', 'tank_med', 'vbr', 'apc'] : ['tank_heavy', 'tank_med', 'vbr', 'at']
    ];
    const pool = kinds[(n - 1) % kinds.length];
    let size = [3, 4, 5, 6, 7, 8][level()] + Math.floor(n / 2);
    if (noBase()) size = Math.ceil(size * 0.6);
    for (let i = 0; i < size; i++) {
      const u = place(pool[i % pool.length], E.enemyFaction, o.x + (i % 3 - 1) * 5, o.z + Math.floor(i / 3) * 5);
      if (u) x.ids.push(u.id);
    }
    E.credits[E.playerFaction] += 600;
    AUDIO.eva(`${T().wave} ${n} ${T().of} ${x.total}`, true);
    order(x);
  }

  // Valovi koji ostanu bez mete idu na sljedeću
  function order(x) {
    const target = anchor();
    if (!target) return;
    for (const u of E.units) {
      if (u.dead || u.faction !== E.enemyFaction || !x.ids.includes(u.id) || (u.attackTarget && !u.attackTarget.dead)) continue;
      if (u.def.isAir) AIR.orderAttack(u, target, E);
      else if (!u.moveTarget) { u.attackTarget = target; u.moveTarget = { x: target.x, z: target.z }; }
    }
  }

  function startAssault(x) {
    x.phase = 'assault';
    const es = E.map.enemySpawn, ps = E.map.playerSpawn, own = mine(E.units);
    const spots = [es, { x: -ps.x * 0.85, z: ps.z * 0.85 }, { x: ps.x * 0.85, z: -ps.z * 0.85 }];
    const far = p => Math.min(999, ...own.map(u => Math.hypot(u.x - p.x, u.z - p.z)));
    const spot = far(es) > 40 ? es : spots.slice().sort((a, b) => far(b) - far(a))[0];
    const plan = [['hq', 0, 0], ['barracks', 13, 6], ['bunker', -11, 9], ['bunker', 10, -11]];
    if (level() >= 2) plan.push(['turret', -12, -8]);
    x.targets = [];
    for (const [type, dx, dz] of plan) {
      for (let k = 0; k < 40; k++) {
        const px = clamp(spot.x + dx + (k % 5) * 4 * (k % 2 ? 1 : -1)), pz = clamp(spot.z + dz + Math.floor(k / 5) * 4 * (spot.z < 0 ? 1 : -1));
        if (!E.map.isPassable(px, pz, false) || E.buildings.some(b => !b.dead && Math.hypot(b.x - px, b.z - pz) < 9)) continue;
        const b = E.spawnBuilding(type, E.enemyFaction, px, pz, true);
        if (b) x.targets.push(b.id);
        break;
      }
    }
    ['rifle', 'rifle', 'at', 'apc', 'at'].forEach((t, i) => place(t, E.enemyFaction, spot.x + (i - 2) * 5, spot.z + 12));
    x.spot = { x: spot.x, z: spot.z };
    E.credits[E.playerFaction] += 1500;
    reinforce(true);
    AUDIO.eva(T().assault, true);
  }

  function update(dt) {
    const x = E.ext;
    if (E.endShown) return;
    if (mine(E.units).length === 0 && (noBase() || mine(E.buildings).length === 0)) { E._finishBattle(false); return; }
    x.t -= dt;
    x.tick = (x.tick || 0) - dt;
    if (x.phase === 'waves') {
      if (x.wave < x.total && x.t <= 0) {
        spawnWave(x);
        x.t = x.wave < x.total ? GAP : 75;
        if (x.wave === 3) reinforce(false);
      } else if (x.wave >= x.total && (x.t <= 0 || !E.units.some(u => !u.dead && x.ids.includes(u.id)))) {
        startAssault(x);
      }
      if (x.tick <= 0) { x.tick = 5; order(x); }
    } else if (x.phase === 'assault') {
      if (!x.beacon) {
        const m = E._makeScriptBeacon(x.spot.x, x.spot.z, 15, 0xff3b30, true);
        if (!m.parent) E.scene.add(m);
        E.missionProps.push({ group: m, phase: 0 });
        Object.defineProperty(x, 'beacon', { value: m, enumerable: false, configurable: true });
      }
      if (!E.buildings.some(b => !b.dead && x.targets.includes(b.id))) E._finishBattle(true);
    }
  }

  function start() {
    const hero = E.dirState && E.dirState.mode === 'hero_defense';
    E.ext = { phase: 'waves', wave: 0, total: noBase() ? 2 : 4, t: PREP, ids: [], targets: [] };
    E.surviveLeft = 0;
    document.getElementById('hud-timer-wrap').style.display = 'none';
    E.credits[E.playerFaction] += 1500;
    AUDIO.eva(T().counter, true);
    // Obrana je već imala svoje valove pa odmah slijedi protunapad na neprijatelja
    if (hero) startAssault(E.ext);
    else reinforce(false);
    E.updateHud();
  }

  const wrap = (name, fn) => { const orig = E[name]; E[name] = function (...a) { return fn.call(this, orig, ...a); }; };

  wrap('_finishBattle', function (orig, victory) {
    if (victory && this.mode === 'campaign' && extends_(this.mission)) {
      if (!this.ext) return start();
      if (this.ext.phase !== 'assault' || this.buildings.some(b => !b.dead && this.ext.targets.includes(b.id))) return;
    }
    return orig.call(this, victory);
  });
  wrap('_updateDirectorMission', function (orig, dt) { return this.ext ? update(dt) : orig.call(this, dt); });
  wrap('_updateScriptedMission', function (orig, dt) { return this.ext ? update(dt) : orig.call(this, dt); });
  wrap('_checkWinLose', function (orig) { if (!this.ext) return orig.call(this); });
  wrap('_clearBattle', function (orig) { this.ext = null; return orig.call(this); });
  wrap('updateHud', function (orig) {
    orig.call(this);
    const x = this.ext, el = document.getElementById('hud-objective');
    if (!x || !el) return;
    const t = T(), sec = Math.max(0, Math.ceil(x.t));
    el.textContent = x.phase === 'assault'
      ? `${t.assault} • ${t.left}: ${this.buildings.filter(b => !b.dead && x.targets.includes(b.id)).length}`
      : x.wave === 0 ? `${t.prep} • ${sec}s`
      : `${t.hold} • ${t.wave} ${x.wave} ${t.of} ${x.total}${x.wave < x.total ? ` • ${sec}s` : ''}`;
  });
});
