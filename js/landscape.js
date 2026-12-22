// Domovinski rat — 3D RTS. © 2026 Dalibor Grakalic. Sva prava pridržana. Vidi LICENSE.
// Hrvatski krajolici: okolni reljef, polja, sela, krš, more i prepoznatljive znamenitosti
(() => {
  const MAPS = window.RTS.MAPS;

  const hash = (x, z) => { const h = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return h - Math.floor(h); };
  function noise(x, z) {
    const ix = Math.floor(x), iz = Math.floor(z), fx = x - ix, fz = z - iz;
    const u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
    return (hash(ix, iz) * (1 - u) + hash(ix + 1, iz) * u) * (1 - v) + (hash(ix, iz + 1) * (1 - u) + hash(ix + 1, iz + 1) * u) * v;
  }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

  // Krajobrazni karakter svake karte
  const THEMES = {
    plitvice:  { kind: 'lakeland', water: 0x17908f, mountains: 34, trees: 900, snow: true },
    slavonia:  { kind: 'fields',   water: 0x4f7f78, mountains: 7,  trees: 320, villages: 5 },
    vukovar:   { kind: 'fields',   water: 0x5c7a70, mountains: 4,  trees: 220, villages: 6 },
    okucani:   { kind: 'fields',   mountains: 16, trees: 420, villages: 4 },
    urban:     { kind: 'fields',   mountains: 6,  trees: 250, villages: 8 },
    dubrovnik: { kind: 'coast',    water: 0x0f7fc0, mountains: 46, trees: 260, villages: 5 },
    adriatic:  { kind: 'coast',    water: 0x10a0c4, mountains: 40, trees: 300, villages: 6 },
    maslenica: { kind: 'karst',    water: 0x1488bc, mountains: 55, trees: 130, villages: 3 },
    knin:      { kind: 'karst',    water: 0x2a9c8c, mountains: 52, trees: 220, villages: 4 },
    dinara:    { kind: 'karst',    mountains: 85, trees: 130, villages: 2 },
    miljevci:  { kind: 'karst',    water: 0x19a592, mountains: 24, trees: 240, villages: 3 },
    lika:      { kind: 'highland', mountains: 48, trees: 700, villages: 4, snow: true },
    papuk:     { kind: 'highland', mountains: 36, trees: 950, villages: 2 },
    bosnia:    { kind: 'highland', water: 0x2f8a80, mountains: 55, trees: 700, villages: 3 },
    manjaca:   { kind: 'highland', water: 0x2f8a80, mountains: 50, trees: 650, villages: 3 },
    night:     { kind: 'highland', mountains: 30, trees: 450, villages: 3 }
  };

  function prismGeo() {
    const p = [[-.5, 0, -.5], [.5, 0, -.5], [0, 1, -.5], [-.5, 0, .5], [.5, 0, .5], [0, 1, .5]];
    const tri = [0, 2, 1, 3, 4, 5, 0, 3, 5, 0, 5, 2, 1, 2, 5, 1, 5, 4];
    const v = [];
    tri.forEach(i => v.push(...p[i]));
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    g.computeVertexNormals();
    return g;
  }

  // Skuplja istovrsne oblike u InstancedMesh (malo poziva crtanja i na mobitelu)
  function Batch(group) {
    const lists = {};
    const geos = {
      box: () => new THREE.BoxGeometry(1, 1, 1),
      roof: prismGeo,
      cone: () => new THREE.ConeGeometry(0.5, 1, 7),
      cyl: () => new THREE.CylinderGeometry(0.5, 0.5, 1, 8),
      blob: () => new THREE.IcosahedronGeometry(0.5, 1),
      rock: () => new THREE.DodecahedronGeometry(0.5, 0)
    };
    const o = new THREE.Object3D();
    return {
      add(type, color, x, y, z, sx, sy, sz, ry = 0) {
        (lists[type] || (lists[type] = [])).push({ color, x, y, z, sx, sy, sz, ry });
      },
      flush(shadows) {
        Object.keys(lists).forEach(type => {
          const list = lists[type];
          const mat = new THREE.MeshStandardMaterial({ roughness: 0.9, flatShading: type !== 'box', side: type === 'roof' ? THREE.DoubleSide : THREE.FrontSide });
          const im = new THREE.InstancedMesh(geos[type](), mat, list.length);
          const c = new THREE.Color();
          list.forEach((d, i) => {
            o.position.set(d.x, d.y, d.z);
            o.scale.set(d.sx, d.sy, d.sz);
            o.rotation.set(0, d.ry, 0);
            o.updateMatrix();
            im.setMatrixAt(i, o.matrix);
            im.setColorAt(i, c.setHex(d.color));
          });
          im.castShadow = shadows;
          im.receiveShadow = true;
          im.frustumCulled = false;
          group.add(im);
        });
      }
    };
  }

  MAPS.buildFullLandscape = function (scene, map, mission) {
    const def = map.def, theme = THEMES[map.id] || THEMES.slavonia;
    const low = !window.RTS.GFX || window.RTS.GFX.quality === 'low';
    const night = map.id === 'night' || ((mission && mission.mutators) || []).includes('night');
    const snowy = theme.snow || ((mission && mission.mutators) || []).includes('snow');
    const group = new THREE.Group();
    scene.add(group);
    const batch = Batch(group);
    let seed = 71;
    for (const ch of map.id) seed = (seed * 31 + ch.charCodeAt(0)) % 2147483647;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const between = (a, b) => a + rand() * (b - a);
    const pick = a => a[Math.floor(rand() * a.length)];
    const half = map.half;

    // ---------- okolni teren izvan igrive karte ----------
    const wm = def.waterMode || 'none';
    const outerWater = (x, z) => {
      if (wm === 'south_coast') return z > 88 + Math.sin(x * 0.028) * 14;
      if (wm === 'strait') return Math.abs(z - Math.sin(x * 0.022) * 8) < 15 + Math.max(0, Math.abs(x) - half) * 0.12;
      if (wm === 'lakes') return false;
      return wm !== 'none' && map.isWater(x, z);
    };
    const outerHeight = (x, z) => {
      const ex = clamp(x, -half, half), ez = clamp(z, -half, half);
      const d = Math.hypot(x - ex, z - ez);
      if (outerWater(x, z)) {
        // Jadranski otoci
        if (wm === 'south_coast' && d > 55) {
          const isle = noise(x * 0.018 + 3, z * 0.018 + 9) - 0.66;
          if (isle > 0) return isle * 55;
        }
        return -2.6;
      }
      const base = map.getHeight(ex, ez);
      const rise = clamp((d - 14) / 140, 0, 1);
      const ridge = noise(x * 0.016, z * 0.016) * 0.7 + noise(x * 0.05, z * 0.05) * 0.3;
      return Math.max(0, base * (1 - rise) + rise * theme.mountains * (0.35 + ridge));
    };
    const palette = {
      fields:   { low: [0.36, 0.50, 0.20], high: [0.20, 0.34, 0.16], top: [0.30, 0.40, 0.24] },
      coast:    { low: [0.50, 0.52, 0.32], high: [0.62, 0.60, 0.50], top: [0.76, 0.75, 0.70] },
      karst:    { low: [0.50, 0.50, 0.36], high: [0.64, 0.62, 0.55], top: [0.80, 0.79, 0.75] },
      highland: { low: [0.30, 0.45, 0.20], high: [0.16, 0.29, 0.16], top: [0.46, 0.45, 0.40] },
      lakeland: { low: [0.34, 0.46, 0.26], high: [0.15, 0.30, 0.20], top: [0.55, 0.57, 0.55] }
    }[theme.kind];
    const groundColor = (x, z, h) => {
      let c = mix(palette.low, palette.high, clamp(h / 18, 0, 1));
      c = mix(c, palette.top, clamp((h - theme.mountains * 0.6) / (theme.mountains * 0.35), 0, 1));
      if (snowy) c = mix(c, [0.80, 0.83, 0.87], clamp(noise(x * 0.04, z * 0.04) * 1.5 - 0.35 + h / 60, 0, 0.92));
      if (night) c = c.map(v => v * 0.55);
      const m = 0.86 + noise(x * 0.11, z * 0.11) * 0.28;
      return c.map(v => Math.min(1, v * m));
    };
    // ---------- boje tla na samoj karti ----------
    const rs = def.roadStyle;
    const onRoad = (x, z) => {
      if (rs === 'highway') return Math.abs(z) < 9 || Math.abs(x) < 7;
      if (rs === 'crossroads') return Math.abs(x) < 7 || Math.abs(z) < 7;
      if (rs === 'urban_grid') return Math.abs((x + 150) % 50 - 25) < 6 || Math.abs((z + 150) % 50 - 25) < 6;
      if (rs === 'winding') return Math.abs(z - (-x * 0.92 + Math.sin(x * 0.04) * 18)) < 7;
      return false;
    };
    const spawns = [map.playerSpawn, map.enemySpawn];
    const free = (x, z, baseGap = 36) =>
      !map.isWater(x, z) && !map.isOnBridge(x, z) && !onRoad(x, z) &&
      spawns.every(s => Math.hypot(x - s.x, z - s.z) > baseGap) &&
      map.oreFields.every(o => Math.hypot(x - o.x, z - o.z) > 14) &&
      map.bridges.every(b => Math.hypot(x - b.x, z - b.z) > 24);

    const CROPS = [[0.78, 0.62, 0.22], [0.34, 0.52, 0.16], [0.46, 0.33, 0.20], [0.62, 0.66, 0.24], [0.28, 0.44, 0.18]];
    const parcel = (x, z) => {
      const px = Math.floor((x + 400) / 34), pz = Math.floor((z + 400 + (px % 2) * 17) / 27);
      return { crop: Math.floor(hash(px, pz) * CROPS.length), edge: ((x + 400) % 34) < 1.6 || ((z + 400 + (px % 2) * 17) % 27) < 1.6 };
    };
    const ground = map.groundMesh;
    if (ground) {
      const pos = ground.geometry.attributes.position, col = ground.geometry.attributes.color;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
        // Udubine na suhom ne smiju izgledati kao lokve
        if (y < -0.3 && !map.isWater(x, z)) pos.setY(i, -0.3);
        if (y < -1.5 || onRoad(x, z) || map.isOnBridge(x, z)) continue;
        let c = [col.getX(i), col.getY(i), col.getZ(i)];
        if (theme.kind === 'fields' && y < 3.5 && !snowy) {
          const p = parcel(x, z);
          c = p.edge ? [0.34, 0.44, 0.16] : mix(c, CROPS[p.crop], 0.72 * (0.9 + noise(x * 0.3, z * 0.3) * 0.2));
          if (night) c = c.map(v => v * 0.6);
        } else if (theme.kind === 'karst' || theme.kind === 'coast') {
          // Bijeli vapnenac i crvenica
          const stone = noise(x * 0.11, z * 0.11) * 0.7 + noise(x * 0.37, z * 0.37) * 0.3;
          if (stone > 0.6) c = mix(c, [0.82, 0.80, 0.74], clamp((stone - 0.6) * 5, 0, 0.85));
          const soil = noise(x * 0.045 + 20, z * 0.045);
          if (soil > 0.66 && y < 5) c = mix(c, [0.62, 0.32, 0.18], clamp((soil - 0.66) * 4, 0, 0.7));
        } else if (theme.kind === 'highland' || theme.kind === 'lakeland') {
          const meadow = noise(x * 0.03 + 11, z * 0.03 + 5);
          if (meadow > 0.55 && !snowy) c = mix(c, [0.56, 0.60, 0.24], clamp((meadow - 0.55) * 3, 0, 0.6));
          if (theme.kind === 'lakeland') {
            const thaw = noise(x * 0.05, z * 0.05);
            if (thaw > 0.5) c = mix(c, [0.36, 0.40, 0.24], clamp((thaw - 0.5) * 4, 0, 0.8));
          }
        }
        col.setXYZ(i, c[0], c[1], c[2]);
      }
      col.needsUpdate = true;
      pos.needsUpdate = true;
    }

    {
      const size = 880, segs = low ? 90 : 150;
      const geo = new THREE.PlaneGeometry(size, size, segs, segs);
      geo.rotateX(-Math.PI / 2);
      const pos = geo.attributes.position, col = new Float32Array(pos.count * 3), cell = size / segs;
      for (let i = 0; i < pos.count; i++) {
        let x = pos.getX(i), z = pos.getZ(i);
        if (Math.abs(Math.abs(x) - half) <= cell / 2) { x = Math.sign(x) * half; pos.setX(i, x); }
        if (Math.abs(Math.abs(z) - half) <= cell / 2) { z = Math.sign(z) * half; pos.setZ(i, z); }
        const inside = Math.abs(x) < half - 0.1 && Math.abs(z) < half - 0.1;
        // Unutarnji vrhovi ostaju ispod karte, a rubni se poklapaju s njom
        const rim = Math.abs(Math.max(Math.abs(x), Math.abs(z)) - half) < 0.01;
        const h = inside ? -9 : rim ? map.getHeight(x, z) - 0.03 : outerHeight(x, z);
        pos.setY(i, h);
        let c = groundColor(x, z, h);
        const ex = clamp(x, -half, half), ez = clamp(z, -half, half), d = Math.hypot(x - ex, z - ez);
        if (ground) {
          const gc = ground.geometry.attributes.color, n = Math.round(Math.sqrt(gc.count)) - 1;
          const gi = Math.round((ez + half) / map.size * n) * (n + 1) + Math.round((ex + half) / map.size * n);
          const edge = [gc.getX(gi), gc.getY(gi), gc.getZ(gi)].map(v => v * 0.9);
          let far = c;
          if (theme.kind === 'fields' && h < 9 && !snowy) {
            const p = parcel(x, z);
            far = (p.edge ? [0.30, 0.40, 0.15] : mix(c, CROPS[p.crop], 0.7)).map(v => v * (night ? 0.55 : 0.9));
          }
          c = mix(edge, far, clamp((d - 2) / 28, 0, 1));
        }
        col.set(c, i * 3);
      }
      geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
      geo.computeVertexNormals();
      const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96 }));
      mesh.receiveShadow = true;
      group.add(mesh);
    }

    // ---------- voda ----------
    if (map.waterMesh && theme.water !== undefined) {
      const m = map.waterMesh.material;
      m.color.setHex(night ? 0x14324a : theme.water);
      m.emissive.setHex(night ? 0x0a1c2c : theme.water);
      // Voda se proteže i izvan karte; jezera ostaju samo unutar nje
      if (wm !== 'lakes') {
        map.waterMesh.scale.set(880 / map.size, 1, 880 / map.size);
        if (m.normalMap) m.normalMap.repeat.set(52, 52);
      }
    }

    // ---------- građevni elementi ----------
    const tint = c => {
      if (!night) return c;
      return ((((c >> 16) & 255) >> 1) << 16) | ((((c >> 8) & 255) >> 1) << 8) | ((c & 255) >> 1);
    };
    const add = (type, color, ...a) => batch.add(type, tint(color), ...a);
    const heightAt = (x, z) => (Math.abs(x) <= half && Math.abs(z) <= half) ? map.getHeight(x, z) : outerHeight(x, z);

    const stoneStyle = theme.kind === 'coast' || theme.kind === 'karst';
    function house(x, z, ry, s = 1, base) {
      const y = base === undefined ? heightAt(x, z) : base;
      const wall = stoneStyle ? pick([0xd9ceb4, 0xc9bfa6, 0xe4dcc6])
        : theme.kind === 'fields' ? pick([0xf0ead8, 0xe8d49a, 0xe9e2cf, 0xd9b98a]) : pick([0x8a6a48, 0xd8d0bc, 0x75573c]);
      const roof = snowy ? 0xe4ecf2 : stoneStyle ? pick([0xc4562f, 0xb84a28, 0xd06a3a]) : theme.kind === 'fields' ? pick([0x9c3b2a, 0x84392c, 0xb0502f]) : 0x5a4038;
      const w = between(4.2, 5.2) * s, d = between(6, 9) * s, h = between(2.8, 3.6) * s;
      const steep = stoneStyle ? 1.7 : 2.8;
      add('box', wall, x, y + h / 2 - 0.2, z, w, h + 0.4, d, ry);
      add('roof', roof, x, y + h, z, w + 0.7, steep * s, d + 0.5, ry);
      const c = Math.cos(ry), sn = Math.sin(ry);
      const local = (lx, ly, lz, col, bx, by, bz) => add('box', col, x + lx * c + lz * sn, y + ly, z - lx * sn + lz * c, bx, by, bz, ry);
      for (const side of [-1, 1]) for (const k of [-0.28, 0.28]) local(side * (w / 2 + 0.02), h * 0.55, k * d, 0x26313a, 0.1, 0.9 * s, 0.8 * s);
      local(0, 0.9 * s, d / 2 + 0.02, 0x4a3020, 1.0 * s, 1.8 * s, 0.1);
      local(w * 0.22, h + steep * s * 0.7, -d * 0.2, 0x8a4a38, 0.55, 1.4, 0.55);
    }
    function church(x, z, ry) {
      const y = heightAt(x, z), wall = stoneStyle ? 0xddd3bc : 0xf2ecd9, roof = snowy ? 0xe4ecf2 : stoneStyle ? 0xb95532 : 0x7d2f24;
      const c = Math.cos(ry), sn = Math.sin(ry);
      add('box', wall, x, y + 2.6, z, 6, 5.4, 11, ry);
      add('roof', roof, x, y + 5.3, z, 6.8, 3.4, 11.6, ry);
      const tx = x + 7 * sn, tz = z + 7 * c;
      add('box', wall, tx, y + 6, tz, 3.4, 12.2, 3.4, ry);
      add('cone', stoneStyle ? roof : 0x2f6257, tx, y + 15, tz, 4.6, stoneStyle ? 3.6 : 6, 4.6, ry + Math.PI / 4);
      for (const side of [-1, 1]) add('box', 0x26313a, tx + side * 1.72 * c, y + 10, tz - side * 1.72 * sn, 0.1, 1.6, 0.9, ry);
    }
    function tree(x, z) {
      const y = heightAt(x, z), s = between(0.75, 1.35);
      const trunk = () => add('cyl', 0x513a27, x, y + 0.9 * s, z, 0.55 * s, 1.8 * s, 0.55 * s);
      if (theme.kind === 'coast') {
        const k = rand();
        if (k < 0.35) add('cone', 0x1f4a2c, x, y + 3.4 * s, z, 1.5 * s, 7 * s, 1.5 * s);        // čempres
        else if (k < 0.68) { add('cyl', 0x5c4230, x, y + 1.7 * s, z, 0.5, 3.4 * s, 0.5); add('blob', 0x35663a, x, y + 4 * s, z, 5.2 * s, 2.1 * s, 5.2 * s); } // pinija
        else { trunk(); add('blob', 0x7f9270, x, y + 2.3 * s, z, 3 * s, 2.2 * s, 3 * s); }        // maslina
      } else if (theme.kind === 'karst') {
        if (rand() < 0.5) add('blob', pick([0x56703a, 0x6b7a42, 0x48602f]), x, y + 0.8 * s, z, 2.6 * s, 1.7 * s, 2.6 * s, rand() * 6);
        else { trunk(); add('blob', 0x4f6b34, x, y + 2.8 * s, z, 3 * s, 2.6 * s, 3 * s, rand() * 6); }
      } else if (theme.kind === 'fields') {
        if (rand() < 0.25) { trunk(); add('blob', 0x4f7a2e, x, y + 4.8 * s, z, 1.9 * s, 7.4 * s, 1.9 * s); }   // jablan
        else { trunk(); add('blob', pick([0x3f6b2a, 0x517a30, 0x35602a]), x, y + 3.2 * s, z, 4.2 * s, 3.6 * s, 4.2 * s, rand() * 6); }
      } else {
        const fir = rand() < (map.id === 'papuk' ? 0.3 : 0.7);
        trunk();
        if (fir) {
          add('cone', 0x234a2e, x, y + 3.2 * s, z, 3.8 * s, 3.8 * s, 3.8 * s);
          add('cone', snowy ? 0xbcd2da : 0x2b5836, x, y + 5.2 * s, z, 2.6 * s, 3.2 * s, 2.6 * s);
        } else add('blob', snowy ? 0x8b8275 : pick([0x3c6b2c, 0x4a7a30, 0x5d8434]), x, y + 3.6 * s, z, 4 * s, 4.2 * s, 4 * s, rand() * 6);
      }
    }
    function wallLine(x, z, ang, len) {
      for (let i = 0; i < len; i += 1.4) {
        const wx = x + Math.cos(ang) * i, wz = z - Math.sin(ang) * i;
        if (Math.abs(wx) > half - 4 || Math.abs(wz) > half - 4 || !free(wx, wz, 30)) continue;
        add('box', pick([0xbdb8aa, 0xa9a497, 0xcac5b6]), wx, heightAt(wx, wz) + 0.35, wz, 1.5, between(0.6, 0.95), 0.75, ang + between(-0.12, 0.12));
      }
    }
    function fortress(cx, cz, rx, rz, color, roofColor) {
      const n = 40;
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2, b = (i + 1) / n * Math.PI * 2;
        const x = cx + Math.cos(a) * rx, z = cz + Math.sin(a) * rz, x2 = cx + Math.cos(b) * rx, z2 = cz + Math.sin(b) * rz;
        const mx = (x + x2) / 2, mz = (z + z2) / 2, y = heightAt(mx, mz);
        if (map.isWater(mx, mz)) continue;
        add('box', color, mx, y + 1.6, mz, Math.hypot(x2 - x, z2 - z) + 0.4, 4.6, 1.5, -Math.atan2(z2 - z, x2 - x));
        if (i % 8 === 0) {
          add('cyl', color, x, heightAt(x, z) + 3, z, 4.6, 7.4, 4.6);
          if (roofColor) add('cone', roofColor, x, heightAt(x, z) + 8, z, 5.2, 2.8, 5.2);
        }
      }
    }
    // Zgrade unutar karte postaju prepreke za kretanje
    const solidHouse = (x, z, ry, s) => { house(x, z, ry, s); map.obstacles.push({ x, z, r: 4 * s }); };

    // ---------- sela ----------
    const around = (cx, cz, n) => {
      for (let i = 0; i < n; i++) {
        const x = cx + (i % 4) * 9 - 14 + between(-1.5, 1.5), z = cz + Math.floor(i / 4) * 12 - 6 + between(-2, 2);
        if (!outerWater(x, z) && !map.isWater(x, z)) house(x, z, between(-0.25, 0.25) + (i % 2 ? Math.PI / 2 : 0));
      }
    };
    let villages = 0;
    for (let tries = 0; tries < 300 && villages < (theme.villages || 0); tries++) {
      const side = Math.floor(rand() * 4), t = between(-130, 130), off = half + between(16, 40);
      const cx = side === 0 ? t : side === 1 ? t : side === 2 ? -off : off;
      const cz = side === 0 ? -off : side === 1 ? off : t;
      if (outerWater(cx, cz) || outerWater(cx + 14, cz + 8) || outerHeight(cx, cz) > 22) continue;
      around(cx, cz, 7);
      church(cx + 22, cz, rand() * 6);
      villages++;
    }
    // U brzoj bitci ima i zaselaka unutar karte (misije imaju zadane položaje pa ih tamo ne diramo)
    if (!mission && theme.kind !== 'lakeland') {
      let placed = 0;
      for (let tries = 0; tries < 200 && placed < 6; tries++) {
        const x = between(-115, 115), z = between(-115, 115);
        if (!free(x, z, 55) || Math.hypot(x, z) < 30 || map.getHeight(x, z) > 4) continue;
        solidHouse(x, z, rand() * 6, 0.8);
        placed++;
      }
    }

    // ---------- šume i drveće ----------
    const forest = Math.round(theme.trees * (low ? 0.45 : 1));
    for (let i = 0, tries = 0; i < forest && tries < forest * 4; tries++) {
      const x = between(-330, 330), z = between(-330, 330);
      if (Math.abs(x) < half + 6 && Math.abs(z) < half + 6) continue;
      if (outerWater(x, z) || noise(x * 0.025, z * 0.025) < 0.38) continue;
      const h = outerHeight(x, z);
      if (h > theme.mountains * (theme.kind === 'highland' ? 0.95 : 0.7)) continue;
      tree(x, z);
      i++;
    }
    // Grmlje i stabalca na karti (prolazno, samo ukras)
    const inner = low ? 70 : 170;
    for (let i = 0, tries = 0; i < inner && tries < 2000; tries++) {
      const x = between(-138, 138), z = between(-138, 138);
      if (!free(x, z) || noise(x * 0.05 + 9, z * 0.05) < 0.55) continue;
      const y = map.getHeight(x, z), s = between(0.6, 1.3);
      add('blob', snowy ? 0x9aa7a0 : theme.kind === 'karst' ? 0x5d7038 : 0x3f6a2c, x, y + 0.35 * s, z, 1.8 * s, 1.0 * s, 1.8 * s, rand() * 6);
      if (!snowy && rand() < 0.35) for (let k = 0; k < 5; k++)
        add('rock', pick([0xf2e14c, 0xffffff, 0xd2473c, 0x9a6fd0]), x + between(-2.5, 2.5), y + 0.2, z + between(-2.5, 2.5), 0.35, 0.3, 0.35);
      i++;
    }

    // ---------- detalji po tipu krajolika ----------
    if (theme.kind === 'karst' || theme.kind === 'coast') {
      for (let i = 0; i < (low ? 14 : 30); i++) wallLine(between(-130, 130), between(-130, 130), pick([0.35, -0.6, 1.25]) + between(-0.2, 0.2), between(10, 30));
      for (let i = 0; i < (low ? 90 : 240); i++) {
        const x = between(-140, 140), z = between(-140, 140);
        if (!free(x, z)) continue;
        const s = between(0.6, 2.2);
        add('rock', pick([0xd6d2c4, 0xc2bdae, 0xe2ded2]), x, heightAt(x, z) + s * 0.12, z, s * 1.4, s * 0.6, s, rand() * 6);
      }
    }
    if (theme.kind === 'coast') {
      // Vinogradi
      for (let v = 0, tries = 0; v < 6 && tries < 200; tries++) {
        const cx = between(-110, 110), cz = between(-100, 70);
        if (!free(cx, cz, 45) || map.getHeight(cx, cz) > 7) continue;
        for (let r = 0; r < 6; r++) for (let k = 0; k < 11; k++) {
          const x = cx - 8 + k * 1.6, z = cz - 7 + r * 2.8;
          if (free(x, z, 30)) add('blob', 0x4f7c2a, x, map.getHeight(x, z) + 0.5, z, 1.3, 1.0, 0.8);
        }
        v++;
      }
    }
    if (theme.kind === 'fields' && !snowy) {
      // Bale sijena i kukuruz
      const rows = low ? 500 : 1800;
      for (let i = 0; i < rows * 3; i++) {
        const x = between(-140, 140), z = between(-140, 140);
        if (!free(x, z, 30)) continue;
        const p = parcel(x, z);
        if (p.edge) continue;
        const y = map.getHeight(x, z);
        if (y > 3.5) continue;
        if (p.crop === 1 && i % 2 === 0) {
          const gx = Math.round(x / 1.8) * 1.8;
          add('cone', 0x6d9a2c, gx, y + 0.75, z, 0.8, 1.5, 0.8);
        } else if (p.crop === 0 && i % 14 === 0) add('cyl', 0xd6b050, x, y + 0.7, z, 1.9, 1.4, 1.9, rand() * 6);
      }
    }
    if (map.waterMesh && !snowy) {
      // Trska uz obale
      for (let i = 0; i < (low ? 1500 : 5000); i++) {
        const x = between(-140, 140), z = between(-140, 140);
        if (theme.kind === 'coast' || map.isWater(x, z) || map.isOnBridge(x, z)) continue;
        if (!(map.isWater(x + 2.2, z) || map.isWater(x - 2.2, z) || map.isWater(x, z + 2.2) || map.isWater(x, z - 2.2))) continue;
        add('cone', 0x7f8f3c, x, map.getHeight(x, z) + 0.7, z, 0.5, between(1.2, 2.2), 0.5);
      }
    }

    // ---------- znamenitosti ----------
    if (map.id === 'plitvice' && def.lakes) {
      const foam = [];
      def.lakes.forEach((lk, n) => {
        // Sedrena barijera sa slapovima na južnom rubu jezera
        for (let a = 0.6; a < 2.55; a += 0.085) {
          const x = lk.x + Math.cos(a) * lk.rx, z = lk.z + Math.sin(a) * lk.rz;
          add('rock', 0x8d8468, x, -0.2, z, 3.6, 2.6, 3.2, rand() * 6);
          add('blob', 0x39663a, x + between(-1, 1), 1.1, z + 1.8, 2.4, 1.5, 2.4);
          const fall = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.3, 0.35),
            new THREE.MeshBasicMaterial({ color: 0xe6fbff, transparent: true, opacity: 0.78 }));
          fall.position.set(x, 0.1, z - 1.7);
          group.add(fall);
          foam.push(fall);
          add('blob', 0xf4feff, x + between(-0.6, 0.6), -0.5, z - 2.4, 1.9, 0.5, 1.4);
        }
        // Drvena staza preko jezera
        for (let k = -lk.rx + 2; k < lk.rx - 2; k += 1.25) {
          const z = lk.z - lk.rz * 0.25 + Math.sin(k * 0.12 + n) * 3;
          add('box', k % 2 < 1 ? 0x9a7248 : 0x86603c, lk.x + k, -0.2, z, 1.1, 0.25, 3.2);
          if (Math.floor(k) % 5 === 0) add('cyl', 0x5a4030, lk.x + k, 0.3, z + 1.7, 0.3, 1.2, 0.3);
        }
      });
      // Smreke i jele oko jezera
      def.lakes.forEach(lk => {
        for (let i = 0; i < 46; i++) {
          const a = i / 46 * Math.PI * 2, x = lk.x + Math.cos(a) * (lk.rx + between(4, 11)), z = lk.z + Math.sin(a) * (lk.rz + between(4, 11));
          if (free(x, z, 30) && Math.abs(x) < 140 && Math.abs(z) < 140 && i % 3 !== 0) {
            const y = map.getHeight(x, z), s = between(0.6, 0.95);
            add('cyl', 0x513a27, x, y + 0.8 * s, z, 0.5 * s, 1.6 * s, 0.5 * s);
            add('cone', 0x234a2e, x, y + 3.2 * s, z, 3.4 * s, 4 * s, 3.4 * s);
            add('cone', 0x2b5836, x, y + 5.3 * s, z, 2.2 * s, 3 * s, 2.2 * s);
          }
        }
      });
    }
    if (map.id === 'knin') fortress(72, -66, 22, 15, 0xc8bea4);
    if (map.id === 'dubrovnik') {
      fortress(-30, 112 + half * 0.18, 48, 24, 0xd8cba8, 0xc4562f);
      fortress(0, -48, 9, 9, 0xcfc4a6);
      // Stari grad na hridi uz zidine
      for (let i = 0; i < 34; i++) {
        const x = -30 + between(-38, 38), z = 112 + half * 0.18 + between(-16, 16);
        add('box', 0x9a9484, x, -1, z, 9, 4, 8);
        house(x, z, between(-0.2, 0.2), 0.85, 1);
      }
      add('box', 0xf2f2ee, 6, heightAt(6, -52) + 9, -52, 1.3, 14, 1.3);
      add('box', 0xf2f2ee, 6, heightAt(6, -52) + 12.5, -52, 6.5, 1.3, 1.3);
    }
    if (map.id === 'maslenica') {
      // Lučni most preko Novskog ždrila (izvan igrive zone)
      const bx = 176, span = 58;
      for (let i = 0; i <= 24; i++) {
        const t = i / 24 * 2 - 1, z = t * span / 2 + Math.sin(bx * 0.022) * 8, ya = 14 * (1 - t * t);
        add('box', 0xb9372c, bx, ya + 0.5, z, 3, 1.4, 3.6);
        add('box', 0x8e2b23, bx, (ya + 16) / 2, z, 0.8, Math.max(0.5, 16 - ya), 0.8);
        add('box', 0x55595e, bx, 16.5, z, 7, 1, 3.4);
      }
      for (const s of [-1, 1]) add('box', 0xc2bdae, bx, 7, s * (span / 2 + 6) + Math.sin(bx * 0.022) * 8, 10, 20, 10);
    }
    if (map.id === 'vukovar') {
      // Vodotoranj
      const x = -40, z = -(half + 16), y = heightAt(x, z);
      add('cyl', 0xc9b49a, x, y + 15, z, 7, 30, 7);
      add('cyl', 0xa8563c, x, y + 33, z, 17, 6, 17);
      add('cone', 0x7d6a58, x, y + 38.5, z, 18, 5, 18);
      for (let i = 0; i < 9; i++) add('box', 0x1e1a18, x + Math.cos(i * 2.4) * 8.4, y + 31 + (i % 3) * 1.8, z + Math.sin(i * 2.4) * 8.4, 1.6, 1.4, 1.6, i);
    }
    if (rs === 'highway' || rs === 'crossroads') {
      const lines = rs === 'highway' ? [['x', 0], ['z', 0]] : [['x', 0], ['z', 0]];
      lines.forEach(([axis]) => {
        for (let t = -140; t <= 140; t += 7) {
          const x = axis === 'x' ? t : 0, z = axis === 'x' ? 0 : t;
          if (map.isWater(x, z) || map.isOnBridge(x, z) || Math.abs(t) < 6) continue;
          add('box', 0xe8e4d4, x, map.getHeight(x, z) + 0.08, z, axis === 'x' ? 3 : 0.45, 0.08, axis === 'x' ? 0.45 : 3);
        }
      });
    }

    batch.flush(!low);
    return [{ group }];
  };
})();
