// Domovinski rat — 3D RTS. © 2026 Dalibor Grakalic. Sva prava pridržana. Vidi LICENSE.
// Zalihe u misijama s ograničenim streljivom i natpisi na karti
(() => {
  const TXT = {
    hr: { ammo: '🔫 STRELJIVO', med: '➕ SANITET', crate: '📦 SANDUK', ore: '💰 RUDA', oil: '🛢️ NAFTA', hospital: '🏥 BOLNICA', rescue: '🆘 ZAROBLJENI', evac: '🚩 IZVLAČENJE', goal: '🎯 CILJ', relay: '📡 RELEJ', cabin: '🏚️ KOLIBA', house: '🏠 KUĆA', convoy: '🚚 KOLONA', zone: '⚑ TOČKA', zonemine: '✅ NAŠA TOČKA', battery: '💥 BATERIJA', enemyhq: '⭐ NEPR. STOŽER', base: '🏠 TVOJ STOŽER' },
    de: { ammo: '🔫 MUNITION', med: '➕ SANITÄT', crate: '📦 KISTE', ore: '💰 ERZ', oil: '🛢️ ÖL', hospital: '🏥 SPITAL', rescue: '🆘 GEFANGENE', evac: '🚩 EVAKUIERUNG', goal: '🎯 ZIEL', relay: '📡 RELAIS', cabin: '🏚️ HÜTTE', house: '🏠 HAUS', convoy: '🚚 KOLONNE', zone: '⚑ PUNKT', zonemine: '✅ UNSER PUNKT', battery: '💥 BATTERIE', enemyhq: '⭐ FEINDL. STAB', base: '🏠 DEIN STAB' },
    en: { ammo: '🔫 AMMO', med: '➕ MEDKIT', crate: '📦 CRATE', ore: '💰 ORE', oil: '🛢️ OIL', hospital: '🏥 HOSPITAL', rescue: '🆘 CAPTIVES', evac: '🚩 EVAC', goal: '🎯 TARGET', relay: '📡 RELAY', cabin: '🏚️ CABIN', house: '🏠 HOUSE', convoy: '🚚 CONVOY', zone: '⚑ POINT', zonemine: '✅ OUR POINT', battery: '💥 BATTERY', enemyhq: '⭐ ENEMY HQ', base: '🏠 YOUR HQ' }
  };
  const RESPAWN = 60; // sekundi do nove zalihe na istom mjestu

  window.addEventListener('DOMContentLoaded', () => {
    const E = window.RTS.ENGINE_REF, I18N = window.RTS.I18N, AUDIO = window.RTS.AUDIO, hud = document.getElementById('hud');
    if (!E || !hud) return;
    E.supply = [];
    let meshes = [];
    const wrap = (name, fn) => { const orig = E[name]; E[name] = function (...a) { return fn.call(this, orig, ...a); }; };

    const clearMeshes = () => { meshes.forEach(m => E._discard(m)); meshes = []; };
    const makeMesh = s => {
      const col = s.kind === 'ammo' ? 0xf1c40f : 0x2ecc71, g = new THREE.Group();
      const box = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.6, 2.2), new THREE.MeshStandardMaterial({ color: col, roughness: 0.4, metalness: 0.2 }));
      box.position.y = 1;
      const ring = new THREE.Mesh(new THREE.RingGeometry(2, 2.6, 18), new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide, transparent: true, opacity: 0.7 }));
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.15;
      if (window.RTS.MAKETA) window.RTS.MAKETA.supply(box, s.kind);
      g.add(box, ring);
      g.position.set(s.x, E.getHeight(s.x, s.z), s.z);
      E.scene.add(g);
      return g;
    };
    const passable = (x, z) => {
      for (let r = 0; r <= 30; r += 3) {
        for (let a = 0; a < 6.28; a += 0.5) {
          const px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r;
          if (E.map.isPassable(px, pz, false)) return { x: px, z: pz };
        }
      }
      return { x, z };
    };

    wrap('_clearBattle', function (orig) { clearMeshes(); E.supply = []; return orig.call(this); });
    wrap('startMission', function (orig, ...args) {
      const result = orig.apply(this, args);
      const m = this.mission, ds = this.dirState;
      // Skriptirane misije imaju vlastite zalihe; ostale s ograničenim streljivom dobivaju ih ovdje
      if (!m || !m.limitedAmmo || this.scriptState || !ds || !ds.targetZone || !ds.rescueZone || this.supply.length) return result;
      const a = ds.targetZone, b = ds.rescueZone;
      this.supply = [['ammo', 0.1, 7], ['med', 0.3, -9], ['ammo', 0.45, 10], ['med', 0.65, 8], ['ammo', 0.72, -10]].map(([kind, t, side]) => {
        const len = Math.hypot(b.x - a.x, b.z - a.z) || 1;
        const p = passable(a.x + (b.x - a.x) * t - (b.z - a.z) / len * side, a.z + (b.z - a.z) * t + (b.x - a.x) / len * side);
        return { kind, x: p.x, z: p.z, wait: 0 };
      });
      return result;
    });

    // Skupljanje zaliha (poziva se u svakom koraku igre)
    wrap('_updateCrates', function (orig, dt) {
      orig.call(this, dt);
      if (meshes.length !== this.supply.length) { clearMeshes(); meshes = this.supply.map(makeMesh); }
      this.supply.forEach((s, i) => {
        s.wait = Math.max(0, s.wait - dt);
        meshes[i].visible = !s.wait;
        if (s.wait) return;
        meshes[i].children[0].rotation.y += dt * 1.8;
        const mine = this.units.filter(u => !u.dead && u.faction === this.playerFaction);
        const finder = mine.find(u => Math.hypot(u.x - s.x, u.z - s.z) <= 5.5);
        // Puni odredi zalihu ne troše
        const need = s.kind === 'ammo' ? mine.some(u => u.unitMaxAmmo > 0 && u.unitAmmo < u.unitMaxAmmo) : mine.some(u => u.hp < u.maxHp);
        if (!finder || !need) return;
        s.wait = RESPAWN;
        AUDIO.playSfx('crate');
        if (s.kind === 'ammo') {
          mine.forEach(u => { if (u.unitMaxAmmo > 0) { u.unitAmmo = u.unitMaxAmmo; u._ammoWarned = false; } });
          AUDIO.eva(this._ext('op1AmmoPickup', 'Ammo resupplied!'), true);
        } else {
          mine.forEach(u => { u.hp = Math.min(u.maxHp, u.hp + Math.round(u.maxHp * 0.55)); });
          AUDIO.eva(this._ext('op1MedPickup', 'Squad healed!'), true);
        }
        this.renderBuildGrid();
      });
    });

    // Sve što se na karti isplati označiti
    const items = () => {
      const out = [], add = (kind, x, z, edge) => out.push({ kind, x, z, edge });
      const st = E.scriptState, ds = E.dirState;
      E.supply.forEach(s => { if (!s.wait) add(s.kind, s.x, s.z, true); });
      if (st) {
        st.pickups.forEach(p => { if (!p.taken) add(p.kind, p.x, p.z, true); });
        (st.cabins || []).forEach(c => { if (c.discovered && !c.guards.every(g => g.dead)) add('cabin', c.x, c.z); });
        if (st.targetZone && (st.id === 'op1_2' || st.targetZone.discovered)) add('goal', st.targetZone.x, st.targetZone.z, true);
        if (st.relayZone && st.relayZone.discovered && !st.relayCaptured) add('relay', st.relayZone.x, st.relayZone.z, true);
      }
      if (ds && !E.ext) {
        if (ds.rescueZone && ds.rescueZone.discovered && !ds.rescued) add('rescue', ds.rescueZone.x, ds.rescueZone.z, true);
        if (ds.targetZone && (ds.mode !== 'infiltration_rescue' || ds.rescued)) add(ds.mode === 'infiltration_rescue' ? 'evac' : 'goal', ds.targetZone.x, ds.targetZone.z, true);
      }
      E.crates.forEach(c => add('crate', c.x, c.z));
      E.units.forEach(u => { if (!u.dead && u.isConvoyTruck && u.faction === E.playerFaction) add('convoy', u.x, u.z, true); });
      if (ds && !E.ext) {
        (ds.zones || []).forEach(z => add(z.owner === E.playerFaction ? 'zonemine' : 'zone', z.x, z.z, z.owner !== E.playerFaction));
        (ds.batteries || []).forEach(b => { if (!b.dead) add('battery', b.x, b.z, true); });
      }
      if (E.extractZone && E.mission && E.mission.objType === 'sabotage_extract') add('evac', E.extractZone.x, E.extractZone.z, true);
      // Protunapad na kraju dulje misije
      if (E.ext && E.ext.phase === 'assault' && E.ext.spot) add('goal', E.ext.spot.x, E.ext.spot.z, true);
      E.buildings.forEach(b => { if (!b.dead && b.typeId === 'hq') add(b.faction === E.playerFaction ? 'base' : 'enemyhq', b.x, b.z, b.faction !== E.playerFaction); });
      (E.map.neutrals || []).forEach(n => { if (n.type === 'oil' || n.type === 'hospital' || (n.type === 'house' && n.hp > 0)) add(n.type, n.x, n.z); });
      if (!(E.mission && E.mission.noBase)) E.map.oreFields.forEach(o => { if (o.amount > 0) add('ore', o.x, o.z); });
      return out;
    };

    const layer = document.createElement('div');
    layer.id = 'map-labels';
    hud.prepend(layer);
    const tags = [];
    const v = () => new THREE.Vector3();
    let vec = null;
    const draw = () => {
      requestAnimationFrame(draw);
      if (!E.map || !E.camera || hud.classList.contains('hidden')) return;
      const T = TXT[I18N.lang] || TXT.hr, W = window.innerWidth, H = window.innerHeight;
      const top = 110, bottom = H - (document.getElementById('bottom-bar')?.offsetHeight || 0) - 24;
      vec = vec || v();
      // Za strelice izvan zaslona dovoljna je jedna (najbliža) po vrsti
      const near = {};
      const list = items().map(it => {
        vec.set(it.x, E.getHeight(it.x, it.z) + 3.5, it.z).project(E.camera);
        const x = (vec.x + 1) / 2 * W, y = (1 - vec.y) / 2 * H, inside = vec.z < 1 && x > 10 && x < W - 10 && y > top && y < bottom;
        const d = Math.hypot(it.x - E.camTarget.x, it.z - E.camTarget.z);
        if (!inside && it.edge && (!near[it.kind] || d < near[it.kind].d)) near[it.kind] = { it, d };
        return { it, x, y, inside };
      }).filter(o => {
        if (o.inside) return true;
        if (!near[o.it.kind] || near[o.it.kind].it !== o.it) return false;
        // smjer prema cilju na tlu, neovisno o projekciji iza kamere
        vec.set(E.camTarget.x, E.getHeight(E.camTarget.x, E.camTarget.z), E.camTarget.z).project(E.camera);
        const cx = (vec.x + 1) / 2 * W, cy = (1 - vec.y) / 2 * H;
        const len = Math.hypot(o.it.x - E.camTarget.x, o.it.z - E.camTarget.z) || 1;
        const k = Math.min(25, len) / len;
        vec.set(E.camTarget.x + (o.it.x - E.camTarget.x) * k, E.getHeight(E.camTarget.x, E.camTarget.z), E.camTarget.z + (o.it.z - E.camTarget.z) * k).project(E.camera);
        const dx = (vec.x + 1) / 2 * W - cx, dy = (1 - vec.y) / 2 * H - cy;
        const mx = W / 2, my = (top + bottom) / 2;
        const s = Math.min((W / 2 - 62) / (Math.abs(dx) || 1), ((bottom - top) / 2 - 8) / (Math.abs(dy) || 1));
        o.x = mx + dx * s;
        o.y = my + dy * s;
        o.arrow = Math.abs(dx) * (bottom - top) > Math.abs(dy) * W ? (dx > 0 ? '▶' : '◀') : (dy > 0 ? '▼' : '▲');
        return true;
      });
      // Natpisi se ne smiju prekrivati: svaki sljedeći pomakni iznad prethodnog
      list.forEach((o, i) => {
        for (let j = 0; j < i; j++) {
          if (Math.abs(o.x - list[j].x) < 75 && Math.abs(o.y - list[j].y) < 14) { o.y = list[j].y - 15; j = -1; }
        }
      });
      list.forEach((o, i) => {
        const el = tags[i] || (tags[i] = layer.appendChild(document.createElement('span')));
        const text = (o.arrow ? o.arrow + ' ' : '') + T[o.it.kind];
        if (el.textContent !== text) el.textContent = text;
        el.className = `tag tag-${o.it.kind}${o.arrow ? ' edge' : ''}`;
        el.style.transform = `translate(${Math.round(o.x)}px, ${Math.round(o.y)}px) translate(-50%, -100%)`;
        el.hidden = false;
      });
      for (let i = list.length; i < tags.length; i++) tags[i].hidden = true;
    };
    requestAnimationFrame(draw);

    // Ista mjesta na maloj karti
    wrap('_drawMinimap', function (orig) {
      orig.call(this);
      const mm = document.getElementById('minimap');
      if (!mm || !this.map) return;
      const ctx = mm.getContext('2d'), SIZE = window.RTS.MAPS.SIZE, HALF = window.RTS.MAPS.HALF;
      const col = { ammo: '#ffd21f', med: '#3dff8b', crate: '#ffffff', rescue: '#00e5ff', evac: '#3dff8b', goal: '#ff6b5a', enemyhq: '#ff3b30', battery: '#ff9f43', convoy: '#f1c40f', zone: '#ffffff', house: '#c9a27e' };
      items().forEach(it => {
        if (!col[it.kind]) return;
        const x = (it.x + HALF) / SIZE * mm.width, y = (it.z + HALF) / SIZE * mm.height;
        ctx.fillStyle = '#000';
        ctx.fillRect(x - 5, y - 5, 10, 10);
        ctx.fillStyle = col[it.kind];
        ctx.fillRect(x - 3.5, y - 3.5, 7, 7);
      });
    });
  });
})();
