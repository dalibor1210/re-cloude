// Domovinski rat — 3D RTS. © 2026 Dalibor Grakalic. Sva prava pridržana. Vidi LICENSE.
// Kuće na karti u koje pješadija može ući: zaklon i veći domet
(() => {
  const CAPACITY = 5, HP = 650;

  window.addEventListener('DOMContentLoaded', () => {
    const E = window.RTS.ENGINE_REF, MAPS = window.RTS.MAPS, AUDIO = window.RTS.AUDIO;
    if (!E) return;
    Object.values(window.RTS.DATA.UNITS).forEach(u => { if (u.cat === 'infantry') u.garrisonable = true; });

    const makeHouse = (x, y, z, ry) => {
      const g = new THREE.Group();
      const mat = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 });
      const box = (w, h, d, c, px, py, pz) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c)); m.position.set(px, py, pz); g.add(m); return m; };
      box(5.2, 3.2, 4.4, 0xe4dcc6, 0, 1.6, 0).name = 'wall';
      const roof = new THREE.Mesh(new THREE.ConeGeometry(4.2, 2.2, 4), mat(0xb0432c));
      roof.rotation.y = Math.PI / 4;
      roof.scale.set(1, 1, 0.86);
      roof.position.y = 4.3;
      roof.name = 'roof';
      g.add(roof);
      box(1.1, 1.8, 0.15, 0x4a3020, 0, 0.9, 2.22);
      [-1.7, 1.7].forEach(wx => { box(0.9, 0.9, 0.12, 0x26313a, wx, 2, 2.22); box(0.9, 0.9, 0.12, 0x26313a, wx, 2, -2.22); });
      box(0.16, 3, 0.16, 0x8d99a3, 2.3, 4.6, 1.8);
      box(1.3, 0.8, 0.08, 0xbdc3c7, 3, 5.7, 1.8).name = 'flag';
      g.position.set(x, y, z);
      g.rotation.y = ry;
      return g;
    };

    // Položaji ovise samo o karti, da spremljena igra nađe iste kuće
    const build = map => {
      if (!map || !map.neutrals || map.neutrals.some(n => n.type === 'house')) return;
      let seed = 977;
      for (const ch of map.id) seed = (seed * 31 + ch.charCodeAt(0)) % 2147483647;
      const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const ps = map.playerSpawn || { x: -60, z: 60 }, es = map.enemySpawn || { x: 60, z: -60 };
      // Mjesta na kojima misije postavljaju ciljeve i bunkere
      const keep = [[ps, 1, 24], [es, 1, 24], [ps, 0.82, 16], [es, 0.58, 24], [es, 0.85, 20], [es, 0.72, 18]]
        .map(([p, k, r]) => ({ x: p.x * k, z: p.z * k, r }));
      const open = (x, z) => {
        if (keep.some(k => Math.hypot(x - k.x, z - k.z) < k.r)) return false;
        if (map.neutrals.some(n => Math.hypot(x - n.x, z - n.z) < 20)) return false;
        if (map.oreFields.some(o => Math.hypot(x - o.x, z - o.z) < 16)) return false;
        for (let a = 0; a < 6.3; a += 0.78) if (!map.isPassable(x + Math.cos(a) * 6, z + Math.sin(a) * 6, false)) return false;
        return map.isPassable(x, z, false);
      };
      // Po dvije-tri uz put od tvoje baze prema neprijatelju
      const spots = [[0.14, 14], [0.2, -18], [0.36, 12], [0.44, -16], [0.52, 20], [0.62, -12], [0.74, 18], [0.82, -20]];
      const len = Math.hypot(es.x - ps.x, es.z - ps.z) || 1, nx = -(es.z - ps.z) / len, nz = (es.x - ps.x) / len;
      spots.forEach(([t, side]) => {
        for (let tries = 0; tries < 40; tries++) {
          const spread = tries * 0.7;
          const x = ps.x + (es.x - ps.x) * t + nx * side + (rand() - 0.5) * spread * 2;
          const z = ps.z + (es.z - ps.z) * t + nz * side + (rand() - 0.5) * spread * 2;
          if (!open(x, z)) continue;
          // Kuća mora biti dostupna pješice (kopija karte da se mreža puteva ne zapamti prerano)
          const path = window.RTS.PATH.find({ ...map }, ps.x, ps.z, x, z), end = path[path.length - 1];
          if (Math.hypot(end.x - x, end.z - z) > 6) continue;
          const mesh = makeHouse(x, map.getHeight(x, z), z, rand() * 6.28);
          map.group.add(mesh);
          map.obstacles.push({ x, z, r: 2.4 });
          map.neutrals.push({ id: 'house' + map.neutrals.length, type: 'house', x, z, radius: 3.6, hp: HP, maxHp: HP, capacity: CAPACITY, garrison: [], owner: 'neutral', mesh });
          return;
        }
      });
    };

    const landscape = MAPS.buildFullLandscape;
    MAPS.buildFullLandscape = function (scene, map, mission) {
      const result = landscape.apply(this, arguments);
      build(map);
      return result;
    };

    const ruin = h => {
      h.mesh.userData.ruined = true;
      h.mesh.children.forEach(c => { c.visible = c.name === 'wall'; });
      const wall = h.mesh.getObjectByName('wall');
      wall.scale.y = 0.3;
      wall.position.y = 0.5;
      wall.material.color.setHex(0x4a4540);
    };

    const neutrals = E._updateNeutrals;
    E._updateNeutrals = function (dt) {
      neutrals.call(this, dt);
      (this.map && this.map.neutrals || []).forEach(h => {
        if (h.type !== 'house') return;
        h.garrison = h.garrison.filter(u => !u.dead);
        if (h.hp <= 0) { if (h.mesh && !h.mesh.userData.ruined) ruin(h); return; }
        if (!h.garrison.length) {
          if (h.owner !== 'neutral') { h.owner = 'neutral'; this._colorNeutralFlag(h, 0xbdc3c7); }
          return;
        }
        // Kroz prozor puca prva naoružana postrojba
        h.garrison.sort((a, b) => Boolean(b.def.weapon) - Boolean(a.def.weapon));
        // Neprijatelj u blizini tuče po kući pa zaklon nije neuništiv
        let damage = 0;
        this.units.forEach(u => {
          const w = u.def.weapon;
          if (u.dead || u.garrisonedIn || u.faction === h.owner || !w || w.target === 'air' || u.attackTarget) return;
          if (Math.hypot(u.x - h.x, u.z - h.z) > w.range + 3) return;
          damage += w.dmg / w.rof * 0.3 * dt;
          u._siege = (u._siege || 0) - dt;
          if (u._siege <= 0) {
            u._siege = Math.max(0.5, w.rof);
            window.RTS.GFX?.muzzle(u.x, (u.y || 0) + 1.5, u.z, false);
          }
        });
        h.hp -= damage;
        if (h.hp <= 0) {
          const inside = h.garrison.slice();
          this.ejectHouse(h);
          h.hp = 0;
          inside.forEach(u => { u.hp = Math.max(1, Math.round(u.hp * 0.5)); });
          ruin(h);
          AUDIO.playSfx('big_explosion');
        }
      });
    };
  });
})();
