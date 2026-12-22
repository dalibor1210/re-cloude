// Domovinski rat — 3D RTS. © 2026 Dalibor Grakalic. Sva prava pridržana. Vidi LICENSE.
window.RTS = window.RTS || {};

window.RTS.MODELS3D = {
  AIRFIELD_PADS: [
    { x: -3.4, z: -2.4 },
    { x:  3.4, z: -2.4 },
    { x: -3.4, z:  2.4 },
    { x:  3.4, z:  2.4 }
  ],

  createShockwave(radius = 4, color = 0xff9f1c) {
    const geo = new THREE.RingGeometry(radius * 0.25, radius * 0.55, 28);
    const mat = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, transparent: true, opacity: 0.92, depthWrite: false });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.x = -Math.PI / 2;
    return mesh;
  },

  createTracer(color = 0xffe680, length = 3.2) {
    const geo = new THREE.CylinderGeometry(0.11, 0.04, length, 6);
    geo.rotateX(Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.95 });
    return new THREE.Mesh(geo, mat);
  },

  FACTION_COLORS: {
    hv: { primary: 0x739a5c, trim: 0x3d9be8, light: 0x5dade2, dark: 0x4f6a45, stripe: 0xe74c3c },
    sv: { primary: 0x8a8c5a, trim: 0xd9483a, light: 0xe74c3c, dark: 0x5c6040, stripe: 0xf1c40f }
  },

  _mats: {},
  _tex: {},

  _getTex(kind) {
    if (this._tex[kind]) return this._tex[kind];
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.scale(2, 2);

    if (kind === 'camo') {
      ctx.fillStyle = '#e6e6e6';
      ctx.fillRect(0, 0, 128, 128);
      for (let i = 0; i < 46; i++) {
        ctx.fillStyle = ['#a9a9a9', '#c6b79c', '#8f958c'][i % 3];
        const x = Math.random() * 100 + 8, y = Math.random() * 100 + 8;
        for (let k = 0; k < 4; k++) {
          ctx.beginPath();
          ctx.arc(x + Math.random() * 14 - 7, y + Math.random() * 10 - 5, 3 + Math.random() * 6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (kind === 'concrete') {
      ctx.fillStyle = '#8b9094';
      ctx.fillRect(0, 0, 128, 128);
      for (let i = 0; i < 900; i++) {
        const v = 120 + Math.floor(Math.random() * 35);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(Math.random() * 128, Math.random() * 128, 2, 2);
      }
      ctx.strokeStyle = 'rgba(40,45,50,0.35)';
      ctx.lineWidth = 2;
      ctx.strokeRect(1, 1, 62, 62);
      ctx.strokeRect(65, 1, 62, 62);
      ctx.strokeRect(1, 65, 62, 62);
      ctx.strokeRect(65, 65, 62, 62);
    } else if (kind === 'metal') {
      ctx.fillStyle = '#9aa3ab';
      ctx.fillRect(0, 0, 128, 128);
      ctx.strokeStyle = 'rgba(30,35,40,0.3)';
      ctx.lineWidth = 2;
      for (let y = 0; y < 128; y += 32) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(128, y); ctx.stroke();
      }
      for (let x = 0; x < 128; x += 64) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 128); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      for (let y = 6; y < 128; y += 32) {
        for (let x = 6; x < 128; x += 32) {
          ctx.fillRect(x, y, 3, 3);
        }
      }
    } else if (kind === 'hazard') {
      ctx.fillStyle = '#f1c40f';
      ctx.fillRect(0, 0, 128, 128);
      ctx.fillStyle = '#222629';
      for (let i = -128; i < 256; i += 32) {
        ctx.beginPath();
        ctx.moveTo(i, 0); ctx.lineTo(i + 16, 0);
        ctx.lineTo(i - 112, 128); ctx.lineTo(i - 128, 128);
        ctx.closePath(); ctx.fill();
      }
    } else if (kind === 'flag_hv') {
      // Hrvatska trobojnica (crveno-bijelo-plavo) sa sahovnicom
      ctx.fillStyle = '#d92626'; ctx.fillRect(0, 0, 128, 43);
      ctx.fillStyle = '#f5f7fa'; ctx.fillRect(0, 43, 128, 42);
      ctx.fillStyle = '#1b5ec9'; ctx.fillRect(0, 85, 128, 43);
      const ox = 48, oy = 36, cell = 6.4;
      for (let r = 0; r < 5; r++) {
        for (let col = 0; col < 5; col++) {
          ctx.fillStyle = (r + col) % 2 === 0 ? '#c81d25' : '#ffffff';
          ctx.fillRect(ox + col * cell, oy + r * cell, cell, cell);
        }
      }
    } else if (kind === 'flag_sv') {
      // Jugoslovenska trobojnica (plavo-bijelo-crveno) sa crvenom petokrakom i zlatnim obrubom
      ctx.fillStyle = '#1b4fa3'; ctx.fillRect(0, 0, 128, 43);
      ctx.fillStyle = '#f4f6f9'; ctx.fillRect(0, 43, 128, 42);
      ctx.fillStyle = '#c81d25'; ctx.fillRect(0, 85, 128, 43);

      const drawStar = (cx, cy, spikes, outerR, innerR, fill, stroke, strokeW) => {
        let rot = Math.PI / 2 * 3;
        const step = Math.PI / spikes;
        ctx.beginPath();
        ctx.moveTo(cx, cy - outerR);
        for (let i = 0; i < spikes; i++) {
          ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
          rot += step;
          ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
          rot += step;
        }
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
        if (stroke && strokeW) {
          ctx.lineWidth = strokeW;
          ctx.strokeStyle = stroke;
          ctx.stroke();
        }
      };
      drawStar(64, 64, 5, 25, 10.5, '#d92626', '#f1c40f', 3.2);
    }

    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    if (THREE.SRGBColorSpace && 'colorSpace' in t) {
      t.colorSpace = THREE.SRGBColorSpace;
    } else if ('encoding' in t && THREE.sRGBEncoding) {
      t.encoding = THREE.sRGBEncoding;
    }
    t.needsUpdate = true;
    this._tex[kind] = t;
    return t;
  },

  _mat(key, opts) {
    if (!this._mats[key]) {
      this._mats[key] = new THREE.MeshStandardMaterial(opts);
      this._mats[key].userData.shared = true;
    }
    return this._mats[key];
  },

  _teamMat(faction, part) {
    const fc = this.FACTION_COLORS[faction] || this.FACTION_COLORS.hv;
    const key = `team_${faction}_${part}`;
    if (part === 'primary') return this._mat(key, { color: fc.primary, map: this._getTex('camo'), roughness: 0.62, metalness: 0.2 });
    if (part === 'dark')    return this._mat(key, { color: fc.dark, map: this._getTex('metal'), roughness: 0.75, metalness: 0.3 });
    if (part === 'trim')    return this._mat(key, { color: fc.trim, map: this._getTex('metal'), roughness: 0.45, metalness: 0.38 });
    if (part === 'glow')    return this._mat(key, { color: fc.light, emissive: fc.light, emissiveIntensity: 0.85, roughness: 0.25 });
    return this._mat(key, { color: fc.primary });
  },

  _commonMats() {
    return {
      concrete: this._mat('concrete', { color: 0x9aa0a6, map: this._getTex('concrete'), roughness: 0.62, metalness: 0.06 }),
      asphalt:  this._mat('asphalt',  { color: 0x50575e, roughness: 0.622, metalness: 0.05 }),
      steel:    this._mat('steel',    { color: 0x67727c, map: this._getTex('metal'), roughness: 0.42, metalness: 0.7 }),
      darkSteel:this._mat('dsteel',   { color: 0x4a535c, roughness: 0.5, metalness: 0.65 }),
      hazard:   this._mat('hazard',   { map: this._getTex('hazard'), roughness: 0.6, metalness: 0.15 }),
      glass:    this._mat('glass',    { color: 0x85c1e9, emissive: 0x1b4f72, emissiveIntensity: 0.5, roughness: 0.12, metalness: 0.88 }),
      windowLit:this._mat('winlit',   { color: 0xf9e79f, emissive: 0xf39c12, emissiveIntensity: 0.75, roughness: 0.2 }),
      rubber:   this._mat('rubber',   { color: 0x181a1c, roughness: 0.52, metalness: 0.05 }),
      skin:     this._mat('skin',     { color: 0xd9a882, roughness: 0.8 }),
      gold:     this._mat('gold',     { color: 0xf1c40f, emissive: 0x7d6608, emissiveIntensity: 0.45, roughness: 0.28, metalness: 0.72 }),
      sandbag:  this._mat('sandbag',  { color: 0xb09f7a, roughness: 0.52, metalness: 0.02 }),
      redGlow:  this._mat('redglow',  { color: 0xff3b30, emissive: 0xff2d20, emissiveIntensity: 0.95 }),
      greenGlow:this._mat('grnglow',  { color: 0x2ecc71, emissive: 0x27ae60, emissiveIntensity: 0.85 }),
      cyanGlow: this._mat('cynglow',  { color: 0x4fc3f7, emissive: 0x29b6f6, emissiveIntensity: 1.0 }),
      white:    this._mat('white',    { color: 0xecf0f1, roughness: 0.68 }),
      orange:   this._mat('orange',   { color: 0xe67e22, emissive: 0x9c4a00, emissiveIntensity: 0.45, roughness: 0.5 })
    };
  },

  addBaseFlag(group, faction = 'hv', x = 3.8, y = 4.2, z = 2.8, height = 5.2) {
    const M = this._commonMats();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, height, 8), M.steel);
    pole.position.set(x, y + height * 0.5, z);
    pole.castShadow = true;

    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), M.gold);
    finial.position.set(x, y + height + 0.12, z);

    const texKey = faction === 'sv' ? 'flag_sv' : 'flag_hv';
    const flagMat = new THREE.MeshBasicMaterial({
      map: this._getTex(texKey),
      color: 0xffffff,
      side: THREE.DoubleSide
    });
    const cloth = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.5, 10, 4), flagMat);
    cloth.position.set(x + 1.32, y + height - 0.85, z);

    group.add(pole, finial, cloth);
    group.userData.flags = group.userData.flags || [];
    group.userData.flags.push({ cloth, baseX: x + 1.32, phase: Math.random() * Math.PI * 2 });
  },

  updateFlags(mesh, time) {
    const flags = mesh && mesh.userData && mesh.userData.flags;
    if (!flags || !flags.length) return;
    for (const f of flags) {
      const pos = f.cloth.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const px = pos.getX(i);
        const normX = Math.max(0, (px + 1.3) / 2.6);
        const wave = Math.sin(time * 5.2 + f.phase - normX * 4.5) * 0.28 * normX;
        pos.setZ(i, wave);
      }
      pos.needsUpdate = true;
      f.cloth.rotation.y = Math.sin(time * 1.4 + f.phase) * 0.22;
    }
  },

  _attachOverlays(group, radius, hpHeight, faction) {
    const selColor = faction === 'hv' ? 0x2ecc71 : 0xe74c3c;
    const selRing = new THREE.Mesh(
      new THREE.RingGeometry(radius * 0.88, radius * 1.05, 28),
      new THREE.MeshBasicMaterial({ color: selColor, side: THREE.DoubleSide, transparent: true, opacity: 0.92 })
    );
    selRing.rotation.x = -Math.PI / 2;
    selRing.position.y = 0.12;
    selRing.visible = false;
    group.add(selRing);

    const vetRing = new THREE.Mesh(
      new THREE.RingGeometry(radius * 1.08, radius * 1.22, 24),
      new THREE.MeshBasicMaterial({ color: 0xf1c40f, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
    );
    vetRing.rotation.x = -Math.PI / 2;
    vetRing.position.y = 0.14;
    vetRing.visible = false;
    group.add(vetRing);

    const barW = Math.max(1.8, Math.min(6.0, radius * 1.45));
    const hpWrap = new THREE.Group();
    hpWrap.position.y = hpHeight;
    hpWrap.visible = false;

    const bg = new THREE.Mesh(
      new THREE.PlaneGeometry(barW + 0.14, 0.34),
      new THREE.MeshBasicMaterial({ color: 0x0b0f14, side: THREE.DoubleSide })
    );
    const fillMat = new THREE.MeshBasicMaterial({ color: 0x2ecc71, side: THREE.DoubleSide });
    const fill = new THREE.Mesh(new THREE.PlaneGeometry(barW, 0.22), fillMat);
    fill.position.z = 0.02;

    hpWrap.add(bg, fill);
    group.add(hpWrap);

    group.userData.selRing = selRing;
    group.userData.vetRing = vetRing;
    group.userData.hpWrap = hpWrap;
    group.userData.hpFill = fill;
    group.userData.hpBarW = barW;
  },

  updateHpBar(mesh, ratio, show, camera) {
    const ud = mesh && mesh.userData;
    if (!ud || !ud.hpWrap) return;
    const vis = show || ratio < 0.99;
    ud.hpWrap.visible = vis;
    if (!vis) return;

    const r = Math.max(0.01, Math.min(1, ratio));
    ud.hpFill.scale.x = r;
    ud.hpFill.position.x = -(1 - r) * (ud.hpBarW * 0.5);
    const mat = ud.hpFill.material;
    if (r > 0.55) mat.color.setHex(0x2ecc71);
    else if (r > 0.28) mat.color.setHex(0xf1c40f);
    else mat.color.setHex(0xe74c3c);

    if (camera) ud.hpWrap.quaternion.copy(mesh.quaternion).invert().multiply(camera.quaternion);
  },

  setVeterancyVisual(mesh, rank) {
    const ud = mesh && mesh.userData;
    if (!ud || !ud.vetRing) return;
    if (rank >= 2) {
      ud.vetRing.visible = true;
      ud.vetRing.material.color.setHex(0xf1c40f);
    } else if (rank === 1) {
      ud.vetRing.visible = true;
      ud.vetRing.material.color.setHex(0xbdc3c7);
    } else {
      ud.vetRing.visible = false;
    }
  },

  createBuilding(typeId, faction = 'hv') {
    const g = new THREE.Group();
    const M = this._commonMats();
    const prim = this._teamMat(faction, 'primary');
    const dark = this._teamMat(faction, 'dark');
    const trim = this._teamMat(faction, 'trim');
    const glow = this._teamMat(faction, 'glow');

    const addBox = (w, h, d, mat, x = 0, y = 0, z = 0, parent = g) => {
      const geo = window.RTS.GFX ? window.RTS.GFX.roundedBox(w, h, d) : new THREE.BoxGeometry(w, h, d);
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.castShadow = true;
      m.receiveShadow = true;
      parent.add(m);
      return m;
    };
    const addCyl = (rt, rb, h, seg, mat, x = 0, y = 0, z = 0, parent = g) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
      m.position.set(x, y, z);
      m.castShadow = true;
      m.receiveShadow = true;
      parent.add(m);
      return m;
    };

    const def = (window.RTS.DATA && window.RTS.DATA.BUILDINGS[typeId]) || { size: 4 };
    const sz = def.size || 4;
    let hpH = 6.5;

    switch (typeId) {
      case 'hq': {
        addBox(9.6, 0.7, 9.6, M.concrete, 0, 0.35, 0);
        addBox(9.8, 0.18, 0.35, M.hazard, 0, 0.72, 4.65);
        addBox(7.2, 3.4, 6.8, prim, 0, 2.3, 0);
        addBox(7.5, 0.45, 7.1, trim, 0, 4.15, 0);
        addBox(3.4, 2.2, 3.4, dark, -1.6, 5.1, -1.2);
        addBox(1.8, 0.7, 0.2, M.glass, -1.6, 5.3, 0.55);
        addBox(2.4, 0.9, 0.15, M.windowLit, 0, 2.5, 3.45);
        addBox(1.4, 1.8, 0.2, M.darkSteel, -2.2, 1.55, 3.45);
        addCyl(0.06, 0.08, 3.0, 6, M.steel, -2.8, 7.5, -2.2);
        const crane = new THREE.Group();
        crane.position.set(1.9, 4.4, 1.4);
        addBox(0.55, 3.0, 0.55, M.gold, 0, 1.5, 0, crane);
        const arm = addBox(4.5, 0.35, 0.42, M.gold, 1.6, 2.85, 0, crane);
        arm.rotation.z = 0.25;
        addBox(0.8, 0.6, 0.6, M.darkSteel, -0.8, 2.5, 0, crane);
        g.add(crane);
        g.userData.radarDish = crane;
        this.addBaseFlag(g, faction, 4.2, 0.7, 3.8, 7.6);
        hpH = 10.6;
        break;
      }
      case 'barracks': {
        addBox(7.4, 0.5, 6.8, M.concrete, 0, 0.25, 0);
        addBox(6.0, 2.8, 5.0, prim, 0, 1.85, 0);
        addBox(6.3, 0.45, 5.3, trim, 0, 3.4, 0);
        addBox(1.5, 1.9, 0.25, M.darkSteel, 0, 1.4, 2.55);
        addBox(1.1, 0.7, 0.2, M.windowLit, -1.9, 2.1, 2.55);
        addBox(1.1, 0.7, 0.2, M.windowLit,  1.9, 2.1, 2.55);
        addBox(1.6, 0.55, 0.45, M.sandbag, -2.2, 0.75, 3.05);
        addBox(1.6, 0.55, 0.45, M.sandbag,  2.2, 0.75, 3.05);
        addCyl(0.08, 0.08, 4.6, 6, M.steel, 2.85, 2.65, 2.6);
        addBox(1.45, 0.75, 0.12, glow, 3.5, 4.45, 2.6);
        this.addBaseFlag(g, faction, -3.2, 0.5, 2.9, 5.4);
        hpH = 7.4;
        break;
      }
      case 'airfield': {
        addBox(13.8, 0.35, 11.6, M.asphalt, 0, 0.18, 0);
        for (let i = -4.5; i <= 4.5; i += 2.2) {
          addBox(1.2, 0.06, 0.22, M.white, i, 0.38, 0);
        }
        for (const p of this.AIRFIELD_PADS) {
          addBox(4.2, 0.08, 3.4, M.concrete, p.x, 0.37, p.z);
          addBox(3.8, 0.09, 0.16, M.gold, p.x, 0.39, p.z - 1.5);
          addBox(3.8, 0.09, 0.16, M.gold, p.x, 0.39, p.z + 1.5);
          addBox(0.32, 0.32, 0.32, M.greenGlow, p.x - 1.9, 0.52, p.z);
          addBox(0.32, 0.32, 0.32, M.greenGlow, p.x + 1.9, 0.52, p.z);
        }
        addBox(2.4, 4.4, 2.4, prim, 0, 2.35, -4.6);
        addBox(3.0, 1.3, 3.0, M.glass, 0, 5.0, -4.6);
        addBox(3.2, 0.35, 3.2, trim, 0, 5.8, -4.6);
        const miniRadar = new THREE.Group();
        miniRadar.position.set(0, 6.2, -4.6);
        addBox(1.8, 0.3, 0.2, M.white, 0, 0.25, 0, miniRadar);
        g.add(miniRadar);
        g.userData.radarDish = miniRadar;
        g.userData.padOffsets = this.AIRFIELD_PADS;
        this.addBaseFlag(g, faction, 2.2, 5.9, -4.6, 4.4);
        hpH = 9.4;
        break;
      }
      case 'power': {
        addBox(6.4, 0.5, 6.4, M.concrete, 0, 0.25, 0);
        addBox(4.8, 2.4, 4.2, prim, 0, 1.6, 0.4);
        addBox(4.95, 0.35, 4.35, trim, 0, 2.85, 0.4);
        for (const sx of [-1.45, 1.45]) {
          addCyl(1.05, 1.45, 4.3, 12, M.steel, sx, 2.55, -1.0);
          addCyl(1.18, 1.18, 0.25, 12, M.cyanGlow, sx, 3.4, -1.0);
          addCyl(0.85, 0.85, 0.35, 12, M.cyanGlow, sx, 4.75, -1.0);
        }
        addBox(1.8, 0.7, 0.18, M.windowLit, 0, 1.7, 2.55);
        hpH = 6.2;
        break;
      }
      case 'advpower': {
        addBox(8.0, 0.6, 8.0, M.concrete, 0, 0.3, 0);
        addBox(6.2, 2.8, 5.8, dark, 0, 1.9, 0);
        for (const sx of [-1.85, 1.85]) {
          addCyl(1.35, 1.9, 6.1, 14, M.steel, sx, 3.45, -1.2);
          addCyl(1.55, 1.55, 0.28, 14, M.greenGlow, sx, 4.4, -1.2);
          addCyl(1.1, 1.1, 0.4, 14, M.greenGlow, sx, 6.55, -1.2);
        }
        addBox(2.4, 1.7, 2.4, trim, 0, 3.95, 1.4);
        addBox(1.5, 0.45, 1.5, M.cyanGlow, 0, 4.9, 1.4);
        hpH = 8.0;
        break;
      }
      case 'refinery': {
        addBox(9.4, 0.6, 8.4, M.concrete, 0, 0.3, 0);
        addBox(4.5, 3.8, 6.6, prim, -2.0, 2.4, 0);
        addBox(4.7, 0.45, 6.8, trim, -2.0, 4.45, 0);
        addCyl(1.35, 1.35, 4.2, 12, M.steel, 2.2, 2.6, -2.1);
        addCyl(1.4, 1.4, 0.4, 12, M.gold, 2.2, 3.8, -2.1);
        addBox(3.7, 0.25, 3.7, M.asphalt, 2.2, 0.7, 1.8);
        addBox(0.32, 0.3, 3.5, M.hazard, 0.5, 0.85, 1.8);
        addBox(0.32, 0.3, 3.5, M.hazard, 3.9, 0.85, 1.8);
        addCyl(0.42, 0.55, 6.0, 8, M.darkSteel, -3.2, 3.4, -2.2);
        addCyl(0.46, 0.46, 0.55, 8, M.redGlow, -3.2, 5.8, -2.2);
        addCyl(0.38, 0.48, 5.2, 8, M.darkSteel, -1.8, 3.0, -2.2);
        hpH = 7.4;
        break;
      }
      case 'warfactory': {
        addBox(10.2, 0.6, 9.0, M.concrete, 0, 0.3, 0);
        addBox(8.6, 3.8, 6.8, dark, 0, 2.4, -0.5);
        addBox(8.9, 0.55, 7.1, trim, 0, 4.5, -0.5);
        addBox(4.5, 2.8, 0.3, M.asphalt, 0, 1.9, 2.95);
        addBox(4.9, 0.38, 0.42, M.hazard, 0, 3.45, 3.02);
        addCyl(0.45, 0.58, 6.0, 8, M.steel, -3.4, 3.4, -2.8);
        addCyl(0.45, 0.58, 6.0, 8, M.steel, -2.0, 3.4, -2.8);
        addCyl(0.48, 0.48, 0.45, 8, M.redGlow, -3.4, 5.9, -2.8);
        hpH = 7.6;
        break;
      }
      case 'radar': {
        addBox(6.6, 0.5, 6.6, M.concrete, 0, 0.25, 0);
        addBox(4.4, 3.2, 4.4, prim, 0, 2.0, 0);
        addBox(4.65, 0.4, 4.65, trim, 0, 3.75, 0);
        addBox(2.2, 0.65, 0.2, M.windowLit, 0, 2.4, 2.25);
        const dishWrap = new THREE.Group();
        dishWrap.position.set(0, 4.5, 0);
        addCyl(0.4, 0.55, 1.1, 8, M.darkSteel, 0, 0.2, 0, dishWrap);
        const dish = new THREE.Mesh(new THREE.ConeGeometry(2.25, 0.95, 14, 1, true), M.white);
        dish.position.set(0, 1.15, 0.3);
        dish.rotation.x = Math.PI * 0.65;
        dish.castShadow = true;
        dishWrap.add(dish);
        const tip = addCyl(0.08, 0.08, 1.15, 6, M.redGlow, 0, 1.35, 0.75, dishWrap);
        tip.rotation.x = Math.PI * 0.35;
        g.add(dishWrap);
        g.userData.radarDish = dishWrap;
        hpH = 7.6;
        break;
      }
      case 'depot': {
        addBox(8.4, 0.45, 8.4, M.concrete, 0, 0.22, 0);
        addBox(6.0, 0.2, 6.0, M.asphalt, 0, 0.5, 0);
        addBox(5.6, 0.24, 0.35, M.hazard, 0, 0.52, -2.6);
        addBox(5.6, 0.24, 0.35, M.hazard, 0, 0.52,  2.6);
        addBox(2.2, 2.8, 6.2, prim, -2.9, 1.7, 0);
        addBox(2.4, 0.35, 6.4, trim, -2.9, 3.2, 0);
        addCyl(0.35, 0.35, 3.6, 8, M.steel, 2.8, 2.0, -2.6);
        const arm = addBox(3.4, 0.32, 0.32, M.gold, 1.2, 3.6, -2.6);
        arm.rotation.y = 0.25;
        hpH = 5.6;
        break;
      }
      case 'tech': {
        addBox(8.4, 0.6, 8.4, M.concrete, 0, 0.3, 0);
        addBox(6.4, 3.6, 6.4, dark, 0, 2.4, 0);
        addBox(6.65, 0.5, 6.65, trim, 0, 4.35, 0);
        addBox(4.6, 1.6, 4.6, M.glass, 0, 5.3, 0);
        addCyl(0.18, 0.35, 3.5, 8, M.steel, 0, 7.6, 0);
        const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.75, 0), M.cyanGlow);
        orb.position.set(0, 9.5, 0);
        g.add(orb);
        g.userData.radarDish = orb;
        hpH = 10.6;
        break;
      }
      case 'bunker': {
        addCyl(2.7, 3.1, 0.65, 8, M.sandbag, 0, 0.32, 0);
        addCyl(2.35, 2.75, 1.75, 8, M.concrete, 0, 0.95, 0);
        addCyl(2.2, 2.4, 0.52, 8, trim, 0, 2.02, 0);
        const turret = new THREE.Group();
        turret.position.set(0, 1.55, 0);
        addBox(1.2, 0.7, 1.3, M.darkSteel, 0, 0, 0, turret);
        const b1 = addCyl(0.12, 0.14, 1.9, 6, M.steel, -0.25, 0, 1.1, turret);
        const b2 = addCyl(0.12, 0.14, 1.9, 6, M.steel,  0.25, 0, 1.1, turret);
        b1.rotation.x = Math.PI / 2;
        b2.rotation.x = Math.PI / 2;
        g.add(turret);
        g.userData.turret = turret;
        hpH = 3.8;
        break;
      }
      case 'aabattery': {
        addBox(4.8, 0.6, 4.8, M.concrete, 0, 0.3, 0);
        addCyl(1.7, 2.0, 1.3, 10, dark, 0, 1.2, 0);
        const turret = new THREE.Group();
        turret.position.set(0, 2.1, 0);
        addBox(1.7, 1.1, 1.8, trim, 0, 0.3, 0, turret);
        for (const sx of [-0.45, 0.45]) {
          const barrel = addCyl(0.12, 0.16, 3.2, 8, M.steel, sx, 1.1, 1.1, turret);
          barrel.rotation.x = Math.PI * 0.28;
        }
        const dish = addBox(1.2, 0.5, 0.15, M.white, 0, 1.2, -0.7, turret);
        dish.rotation.x = -0.3;
        g.add(turret);
        g.userData.turret = turret;
        hpH = 5.2;
        break;
      }
      case 'turret': {
        addBox(5.2, 0.7, 5.2, M.concrete, 0, 0.35, 0);
        addCyl(1.9, 2.3, 1.6, 8, dark, 0, 1.45, 0);
        const turret = new THREE.Group();
        turret.position.set(0, 2.5, 0);
        addBox(2.2, 1.2, 2.6, prim, 0, 0.3, 0, turret);
        addBox(2.35, 0.25, 2.75, trim, 0, 0.95, 0, turret);
        const barrel = addCyl(0.2, 0.26, 4.1, 8, M.darkSteel, 0, 0.35, 2.35, turret);
        barrel.rotation.x = Math.PI / 2;
        g.add(turret);
        g.userData.turret = turret;
        hpH = 5.2;
        break;
      }
      default: {
        addBox(4, 3, 4, prim, 0, 1.5, 0);
        break;
      }
    }

    if (!['airfield', 'bunker', 'turret', 'aabattery'].includes(typeId)) {
      const edge = sz * 0.82;
      for (let i = 0; i < 3; i++) addBox(0.8, 0.8, 0.8, i === 2 ? M.sandbag : dark, edge, 0.85, -1.6 + i * 1.0).rotation.y = i * 0.3;
      for (let i = 0; i < 2; i++) addCyl(0.36, 0.36, 0.95, 10, i ? M.orange : M.darkSteel, -edge, 0.95, 1.2 + i * 0.85);
      for (let i = -2; i <= 2; i++) {
        addBox(0.14, 0.9, 0.14, M.steel, i * sz * 0.38, 0.9, -edge - 0.35);
      }
      addBox(sz * 1.55, 0.08, 0.08, M.steel, 0, 1.25, -edge - 0.35);
    }

    this._attachOverlays(g, sz * 1.02, hpH, faction);
    return g;
  },

  createUnit(typeId, faction = 'hv') {
    const g = new THREE.Group();
    const M = this._commonMats();
    const prim = this._teamMat(faction, 'primary');
    const dark = this._teamMat(faction, 'dark');
    const trim = this._teamMat(faction, 'trim');

    const def = (window.RTS.DATA && window.RTS.DATA.UNITS[typeId]) || { cat: 'infantry' };

    const addBox = (w, h, d, mat, x = 0, y = 0, z = 0, parent = g) => {
      const geo = window.RTS.GFX ? window.RTS.GFX.roundedBox(w, h, d) : new THREE.BoxGeometry(w, h, d);
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.castShadow = true;
      parent.add(m);
      return m;
    };
    const addCyl = (rt, rb, h, seg, mat, x = 0, y = 0, z = 0, parent = g) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
      m.position.set(x, y, z);
      m.castShadow = true;
      parent.add(m);
      return m;
    };

    if (def.cat === 'infantry') {
      const bodyMat = typeId === 'medic' ? M.white
        : typeId === 'commando' ? M.darkSteel
        : typeId === 'flamer' ? M.orange
        : prim;

      g.userData.legs = [-0.18, 0.18].map(x => {
        const hip = new THREE.Group();
        hip.position.set(x, 0.66, 0);
        addBox(0.24, 0.62, 0.26, dark, 0, -0.31, 0, hip);
        addBox(0.27, 0.16, 0.38, M.rubber, 0, -0.58, 0.06, hip);
        g.add(hip);
        return hip;
      });
      for (const x of [-0.43, 0.43]) addBox(0.18, 0.62, 0.22, bodyMat, x, 1.05, 0.08).rotation.x = -0.35;
      addBox(0.46, 0.5, 0.24, dark, 0, 1.06, -0.32);
      addBox(0.7, 0.1, 0.45, M.rubber, 0, 0.72, 0);
      addBox(0.68, 0.78, 0.42, bodyMat, 0, 1.02, 0);
      addBox(0.72, 0.22, 0.45, trim, 0, 1.2, 0);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.26, 8, 8), M.skin);
      head.position.set(0, 1.65, 0);
      head.castShadow = true;
      g.add(head);
      const helm = new THREE.Mesh(
        new THREE.SphereGeometry(0.29, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.6),
        typeId === 'engineer' ? M.gold : (typeId === 'medic' ? M.white : dark)
      );
      helm.position.set(0, 1.7, 0);
      g.add(helm);

      if (typeId === 'at' || typeId === 'aa_inf') {
        const tube = addCyl(0.11, 0.11, 1.7, 8, typeId === 'aa_inf' ? M.gold : M.darkSteel, 0.36, 1.38, 0.3);
        tube.rotation.x = typeId === 'aa_inf' ? Math.PI * 0.32 : Math.PI / 2;
      } else if (typeId === 'sniper') {
        const rifle = addCyl(0.05, 0.06, 1.9, 6, M.darkSteel, 0.28, 1.15, 0.72);
        rifle.rotation.x = Math.PI / 2;
      } else if (typeId === 'flamer') {
        addCyl(0.16, 0.16, 0.7, 8, M.redGlow, -0.16, 1.08, -0.34);
        addCyl(0.16, 0.16, 0.7, 8, M.redGlow,  0.16, 1.08, -0.34);
        const noz = addCyl(0.08, 0.09, 1.2, 6, M.steel, 0.3, 1.05, 0.55);
        noz.rotation.x = Math.PI / 2;
      } else if (typeId === 'medic') {
        addBox(0.36, 0.12, 0.08, M.redGlow, 0, 1.1, 0.24);
        addBox(0.12, 0.36, 0.08, M.redGlow, 0, 1.1, 0.24);
      } else if (typeId === 'engineer') {
        addBox(0.45, 0.38, 0.25, M.gold, 0, 1.02, -0.32);
      } else {
        const gun = addBox(0.1, 0.14, 1.1, M.darkSteel, 0.3, 1.08, 0.45);
        if (typeId === 'commando') gun.scale.set(1.2, 1.2, 1.25);
      }

      this._attachOverlays(g, 1.05, 2.55, faction);
      return g;
    }

    if (def.cat === 'vehicle') {
      let radius = 2.4;
      let hpH = 3.5;

      const addWheels = (zPositions, xOff, r = 0.5) => {
        for (const zp of zPositions) {
          for (const side of [-1, 1]) {
            const w = addCyl(r, r, 0.36, 10, M.rubber, side * xOff, r, zp);
            w.rotation.z = Math.PI / 2;
            addCyl(r * 0.48, r * 0.48, 0.06, 8, M.steel, side * (xOff + 0.2), r, zp).rotation.z = Math.PI / 2;
          }
        }
      };
      const addTracks = (len, xOff) => {
        addBox(0.62, 0.78, len, M.rubber, -xOff, 0.42, 0);
        addBox(0.62, 0.78, len, M.rubber,  xOff, 0.42, 0);
        for (const side of [-1, 1]) {
          for (let i = 0; i < 5; i++) {
            const w = addCyl(0.3, 0.3, 0.08, 10, M.steel, side * (xOff + 0.34), 0.4, -len * 0.4 + i * len * 0.2);
            w.rotation.z = Math.PI / 2;
          }
          addBox(0.74, 0.1, len * 1.02, dark, side * xOff, 0.88, 0);
        }
      };

      if (typeId === 'harvester') {
        addWheels([-1.7, 0.0, 1.7], 1.35, 0.58);
        addBox(2.4, 1.1, 4.4, M.steel, 0, 1.1, 0);
        addBox(2.2, 1.3, 1.5, trim, 0, 1.95, 1.35);
        addBox(2.0, 0.55, 0.15, M.glass, 0, 2.15, 2.12);
        const cargo = addBox(2.1, 1.0, 2.4, M.gold, 0, 1.9, -0.8);
        g.userData.cargoMesh = cargo;
        addBox(2.6, 0.75, 0.65, M.hazard, 0, 0.65, 2.45);
        radius = 2.8; hpH = 4.0;
      } else if (typeId === 'scout') {
        addWheels([-1.15, 1.15], 1.05, 0.46);
        addBox(1.9, 0.85, 3.2, prim, 0, 0.9, 0);
        addBox(1.5, 0.55, 1.4, trim, 0, 1.55, -0.1);
        addBox(1.3, 0.4, 0.12, M.glass, 0, 1.55, 0.62);
        const turret = new THREE.Group();
        turret.position.set(0, 1.88, -0.1);
        const mg = addCyl(0.07, 0.08, 1.35, 6, M.darkSteel, 0, 0.1, 0.55, turret);
        mg.rotation.x = Math.PI / 2;
        g.add(turret);
        g.userData.turret = turret;
        radius = 2.1; hpH = 3.1;
      } else if (typeId === 'apc') {
        addWheels([-1.5, 0.0, 1.5], 1.25, 0.5);
        addBox(2.3, 1.05, 4.2, prim, 0, 1.05, 0);
        addBox(2.35, 0.25, 4.25, trim, 0, 1.5, 0);
        addBox(2.25, 0.3, 1.1, prim, 0, 1.2, 2.25).rotation.x = 0.55;
        addBox(1.5, 0.22, 0.12, M.glass, 0, 1.36, 2.18);
        for (const side of [-1, 1]) for (let i = 0; i < 3; i++) addBox(0.06, 0.34, 0.6, dark, side * 1.18, 1.18, -1.1 + i * 0.95);
        const turret = new THREE.Group();
        turret.position.set(0, 1.65, 0.25);
        addBox(1.1, 0.65, 1.2, dark, 0, 0.3, 0, turret);
        const gun = addCyl(0.1, 0.12, 2.0, 8, M.steel, 0, 0.35, 1.2, turret);
        gun.rotation.x = Math.PI / 2;
        g.add(turret);
        g.userData.turret = turret;
        radius = 2.4; hpH = 3.4;
      } else if (typeId === 'aa_veh') {
        addWheels([-1.4, 0.0, 1.4], 1.22, 0.5);
        addBox(2.3, 1.0, 4.0, dark, 0, 1.0, 0);
        const turret = new THREE.Group();
        turret.position.set(0, 1.6, -0.1);
        addBox(1.35, 0.85, 1.35, trim, 0, 0.4, 0, turret);
        for (const sx of [-0.32, 0, 0.32]) {
          const b = addCyl(0.07, 0.09, 2.3, 6, M.steel, sx, 0.9, 0.9, turret);
          b.rotation.x = Math.PI * 0.28;
        }
        g.add(turret);
        g.userData.turret = turret;
        radius = 2.4; hpH = 3.8;
      } else if (typeId === 'patria') {
        // Patria AMV 8x8 oklopnjak s daljinski upravljanom stanicom
        addBox(2.35, 1.05, 4.4, prim, 0, 1.05, 0);
        addBox(2.15, 0.45, 1.3, dark, 0, 1.12, 2.25); // zakošeni prednji oklop
        for (const sx of [-1.2, 1.2]) {
          for (const sz of [-1.5, -0.5, 0.5, 1.5]) {
            const w = addCyl(0.45, 0.45, 0.32, 10, M.darkSteel, sx, 0.45, sz);
            w.rotation.z = Math.PI / 2;
          }
        }
        const turret = new THREE.Group();
        turret.position.set(0, 1.62, 0.2);
        addBox(0.95, 0.45, 1.1, dark, 0, 0.22, 0, turret);
        const gun = addCyl(0.07, 0.08, 1.9, 8, M.steel, 0, 0.28, 1.1, turret);
        gun.rotation.x = Math.PI / 2;
        g.add(turret);
        g.userData.turret = turret;
        radius = 2.4; hpH = 3.6;
      } else if (typeId === 'pzh2000') {
        // Samohodna haubica PzH 2000 (155mm)
        addTracks(4.9, 1.55);
        addBox(2.75, 0.95, 4.7, prim, 0, 0.92, 0);
        const turret = new THREE.Group();
        turret.position.set(0, 1.45, -0.55);
        addBox(2.25, 0.95, 2.6, dark, 0, 0.48, 0, turret);
        const barrel = addCyl(0.11, 0.14, 4.4, 8, M.steel, 0, 0.65, 2.4, turret);
        barrel.rotation.x = Math.PI * 0.42;
        g.add(turret);
        g.userData.turret = turret;
        radius = 2.9; hpH = 4.4;
      } else if (typeId === 'tank_med' || typeId === 'tank_heavy') {
        const heavy = typeId === 'tank_heavy';
        const s = heavy ? 1.18 : 1.0;
        addTracks(4.2 * s, 1.35 * s);
        addBox(2.45 * s, 0.9 * s, 4.1 * s, prim, 0, 0.85 * s, 0);
        addBox(2.5 * s, 0.22 * s, 1.1 * s, trim, 0, 1.3 * s, -1.2 * s);
        const turret = new THREE.Group();
        turret.position.set(0, 1.35 * s, 0.1 * s);
        addCyl(0.95 * s, 1.2 * s, 0.72 * s, 8, heavy ? dark : prim, 0, 0.36 * s, 0, turret);
        if (heavy) {
          addBox(2.1 * s, 0.35 * s, 1.4 * s, trim, 0, 0.45 * s, 0.2 * s, turret);
        }
        const barrel = addCyl(0.13 * s, 0.17 * s, 3.2 * s, 8, M.darkSteel, 0, 0.42 * s, 1.85 * s, turret);
        barrel.rotation.x = Math.PI / 2;
        // Kosi prednji oklop, bočne suknje, ispušne cijevi, kupola zapovjednika, plašt i kočnica cijevi
        addBox(2.35 * s, 0.28 * s, 1.15 * s, prim, 0, 1.06 * s, 2.0 * s).rotation.x = 0.42;
        for (const side of [-1, 1]) {
          for (let i = 0; i < 4; i++) addBox(0.09, 0.42 * s, 0.94 * s, i % 2 ? dark : prim, side * 1.72 * s, 0.82 * s, (-1.5 + i) * s);
          addBox(0.26 * s, 0.26 * s, 0.5 * s, M.darkSteel, side * 0.8 * s, 1.2 * s, -2.1 * s);
          addBox(0.34 * s, 0.34 * s, 0.9 * s, dark, side * 0.98 * s, 0.36 * s, -0.15 * s, turret).rotation.y = side * -0.22;
        }
        addBox(0.66 * s, 0.46 * s, 0.4 * s, dark, 0, 0.42 * s, 0.98 * s, turret);
        addBox(1.35 * s, 0.34 * s, 0.55 * s, dark, 0, 0.42 * s, -1.12 * s, turret);
        addCyl(0.3 * s, 0.33 * s, 0.24 * s, 10, dark, -0.42 * s, 0.82 * s, -0.2 * s, turret);
        addCyl(0.22 * s, 0.22 * s, 0.34 * s, 8, M.darkSteel, 0, 0.42 * s, 2.3 * s, turret).rotation.x = Math.PI / 2;
        addCyl(0.21 * s, 0.21 * s, 0.32 * s, 8, M.darkSteel, 0, 0.42 * s, 3.45 * s, turret).rotation.x = Math.PI / 2;
        g.add(turret);
        g.userData.turret = turret;
        radius = heavy ? 2.9 : 2.5;
        hpH = heavy ? 3.9 : 3.4;
      } else if (typeId === 'vbr') {
        addWheels([-1.6, 0.0, 1.6], 1.25, 0.52);
        addBox(2.2, 0.8, 4.5, dark, 0, 0.95, 0);
        addBox(2.1, 1.2, 1.4, prim, 0, 1.75, 1.45);
        addBox(1.9, 0.5, 0.12, M.glass, 0, 1.95, 2.18);
        const turret = new THREE.Group();
        turret.position.set(0, 1.8, -0.9);
        const pod = addBox(1.75, 1.15, 2.5, trim, 0, 0.55, 0, turret);
        pod.rotation.x = -0.38;
        g.add(turret);
        g.userData.turret = turret;
        radius = 2.6; hpH = 4.0;
      } else if (typeId === 'howitzer') {
        addTracks(4.8, 1.5);
        addBox(2.8, 1.1, 4.6, dark, 0, 1.0, 0);
        const turret = new THREE.Group();
        turret.position.set(0, 1.6, -0.35);
        addBox(2.2, 1.25, 2.6, prim, 0, 0.6, 0, turret);
        addBox(2.25, 0.25, 2.65, trim, 0, 1.25, 0, turret);
        const barrel = addCyl(0.18, 0.24, 4.6, 8, M.steel, 0, 1.1, 2.2, turret);
        barrel.rotation.x = Math.PI * 0.36;
        g.add(turret);
        g.userData.turret = turret;
        radius = 3.0; hpH = 4.5;
      }

      const top = g.userData.turret || g;
      const ty = top === g ? 1.6 : 0.8;
      addCyl(0.02, 0.035, 1.7, 5, M.darkSteel, -0.6, ty + 0.7, -0.5, top);
      addCyl(0.26, 0.3, 0.14, 10, dark, 0.35, ty + 0.02, -0.25, top);
      for (const x of [-0.7, 0.7]) {
        addBox(0.24, 0.16, 0.1, M.windowLit, x, 1.05, radius * 0.86);
        addBox(0.22, 0.14, 0.1, M.redGlow, x, 1.05, -radius * 0.86);
      }

      this._attachOverlays(g, radius, hpH, faction);
      return g;
    }

    if (def.airType === 'heli') {
      if (typeId === 'uav_drone') {
        // Taktički dron / UAV (bijelo-sivi, široka krila, dvostruki rep)
        addBox(0.55, 0.32, 2.6, M.white, 0, 0.6, 0);
        addBox(4.8, 0.1, 0.55, M.white, 0, 0.65, 0.1);
        addBox(0.12, 0.12, 1.8, M.darkSteel, -0.75, 0.62, -1.2);
        addBox(0.12, 0.12, 1.8, M.darkSteel,  0.75, 0.62, -1.2);
        addBox(1.6, 0.1, 0.35, trim, 0, 0.65, -2.05);
        const cam = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), M.darkSteel);
        cam.position.set(0, 0.36, 0.95);
        g.add(cam);
        this._attachOverlays(g, 1.8, 2.2, faction);
        return g;
      }
      if (typeId === 'kiowa') {
        // OH-58D Kiowa Warrior s prepoznatljivom MMS kupolom iznad rotora
        addBox(1.1, 1.05, 3.2, dark, 0, 0.95, 0);
        addBox(1.0, 0.72, 1.15, M.glass, 0, 1.0, 1.5);
        addBox(0.32, 0.38, 3.1, prim, 0, 1.1, -2.8);
        addBox(2.4, 0.16, 0.55, dark, 0, 0.8, 0.2);
        addCyl(0.16, 0.16, 1.0, 8, M.gold, -1.1, 0.65, 0.3).rotation.x = Math.PI / 2;
        addCyl(0.16, 0.16, 1.0, 8, M.gold,  1.1, 0.65, 0.3).rotation.x = Math.PI / 2;
        const rotor = new THREE.Group();
        rotor.position.set(0, 1.75, 0.1);
        addBox(5.4, 0.07, 0.24, M.darkSteel, 0, 0, 0, rotor);
        addBox(0.24, 0.07, 5.4, M.darkSteel, 0, 0, 0, rotor);
        const mms = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), M.white);
        mms.position.set(0, 0.35, 0);
        rotor.add(mms);
        g.add(rotor);
        g.userData.rotor = rotor;
        this._attachOverlays(g, 2.4, 3.6, faction);
        return g;
      }
      if (typeId === 'blackhawk') {
        // UH-60M Black Hawk — široki niski profil, bočni nosači
        addBox(1.85, 1.18, 4.9, dark, 0, 1.0, 0);
        addBox(1.65, 0.78, 1.35, M.glass, 0, 1.02, 2.2);
        addBox(0.42, 0.48, 3.9, dark, 0, 1.18, -3.9);
        addBox(0.18, 1.25, 0.85, trim, 0, 1.65, -5.5);
        addBox(3.6, 0.2, 0.75, prim, 0, 0.95, 0.5);
        const rotor = new THREE.Group();
        rotor.position.set(0, 1.85, 0.2);
        addBox(6.8, 0.08, 0.28, M.darkSteel, 0, 0, 0, rotor);
        addBox(0.28, 0.08, 6.8, M.darkSteel, 0, 0, 0, rotor);
        g.add(rotor);
        g.userData.rotor = rotor;
        this._attachOverlays(g, 3.0, 4.0, faction);
        return g;
      }
      const heavy = typeId === 'heli_attack';
      const s = heavy ? 1.2 : 0.92;
      addBox(1.4 * s, 1.25 * s, 4.0 * s, prim, 0, 1.0, 0);
      addBox(1.25 * s, 0.85 * s, 1.4 * s, M.glass, 0, 1.05, 1.9 * s);
      addBox(0.45 * s, 0.5 * s, 3.6 * s, dark, 0, 1.15, -3.4 * s);
      addBox(0.18 * s, 1.1 * s, 0.7 * s, trim, 0, 1.65, -4.9 * s);
      if (heavy) {
        addBox(4.4 * s, 0.22 * s, 0.9 * s, trim, 0, 0.95, 0.3 * s);
        addCyl(0.24 * s, 0.24 * s, 1.2 * s, 8, M.darkSteel, -1.7 * s, 0.65, 0.4 * s).rotation.x = Math.PI / 2;
        addCyl(0.24 * s, 0.24 * s, 1.2 * s, 8, M.darkSteel,  1.7 * s, 0.65, 0.4 * s).rotation.x = Math.PI / 2;
      }
      addBox(0.15, 0.15, 2.8 * s, M.steel, -0.8 * s, 0.15, 0.2);
      addBox(0.15, 0.15, 2.8 * s, M.steel,  0.8 * s, 0.15, 0.2);

      const rotorMain = new THREE.Group();
      rotorMain.position.set(0, 1.95 * s, 0.1);
      addCyl(0.18, 0.18, 0.45, 6, M.darkSteel, 0, -0.1, 0, rotorMain);
      addBox(6.8 * s, 0.07, 0.28, M.darkSteel, 0, 0.12, 0, rotorMain);
      addBox(0.28, 0.07, 6.8 * s, M.darkSteel, 0, 0.12, 0, rotorMain);
      g.add(rotorMain);
      g.userData.rotorMain = rotorMain;

      const rotorTail = new THREE.Group();
      rotorTail.position.set(0.32 * s, 1.65, -4.95 * s);
      addBox(0.06, 1.45 * s, 0.14, M.darkSteel, 0, 0, 0, rotorTail);
      g.add(rotorTail);
      g.userData.rotorTail = rotorTail;

      this._attachOverlays(g, 2.9 * s, 3.6, faction);
      return g;
    }

    const isBomber = typeId === 'jet_bomber';
    const js = isBomber ? 1.22 : 1.0;

    const fuse = addCyl(0.38 * js, 0.56 * js, 5.6 * js, 10, isBomber ? dark : M.steel, 0, 0.9, 0);
    fuse.rotation.x = Math.PI / 2;
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.38 * js, 1.5 * js, 10), trim);
    nose.rotation.x = Math.PI / 2;
    nose.position.set(0, 0.9, 3.55 * js);
    g.add(nose);

    addBox(0.55 * js, 0.48 * js, 1.45 * js, M.glass, 0, 1.25, 1.15 * js);
    const wing = addBox(isBomber ? 6.6 : 5.2, 0.14, isBomber ? 2.4 : 2.1, prim, 0, 0.85, -0.35 * js);
    wing.castShadow = true;
    addBox(isBomber ? 2.6 : 2.1, 0.12, 1.0, trim, 0, 0.9, -2.5 * js);
    addBox(0.16, 1.55 * js, 1.35 * js, trim, 0, 1.65, -2.25 * js);

    const burn = new THREE.Mesh(
      new THREE.ConeGeometry(0.32 * js, 1.5 * js, 8),
      M.orange
    );
    burn.rotation.x = -Math.PI / 2;
    burn.position.set(0, 0.9, -3.5 * js);
    g.add(burn);
    g.userData.afterburner = burn;

    this._attachOverlays(g, 3.1 * js, 3.4, faction);
    return g;
  },

  createCrater(radius = 2.6) {
    const g = new THREE.Group();
    const outer = new THREE.Mesh(
      new THREE.CircleGeometry(radius, 16),
      new THREE.MeshBasicMaterial({ color: 0x1a1714, transparent: true, opacity: 0.78, depthWrite: false })
    );
    outer.rotation.x = -Math.PI / 2;
    outer.position.y = 0.06;
    const inner = new THREE.Mesh(
      new THREE.CircleGeometry(radius * 0.55, 12),
      new THREE.MeshBasicMaterial({ color: 0x0b0908, transparent: true, opacity: 0.88, depthWrite: false })
    );
    inner.rotation.x = -Math.PI / 2;
    inner.position.y = 0.08;
    g.add(outer, inner);
    return g;
  },

  createWreck(scale = 1.0) {
    const g = new THREE.Group();
    const charMat = this._mat('charred', { color: 0x26221f, roughness: 0.9, metalness: 0.1 });
    const rustMat = this._mat('rust', { color: 0x4a2c1c, roughness: 0.95, metalness: 0.1 });
    const emberMat = this._mat('ember', { color: 0xff5722, emissive: 0xff3d00, emissiveIntensity: 0.9 });
    const yaw = Math.random() * 6.28;
    const part = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x * scale, y * scale, z * scale);
      m.rotation.set(rx, ry, rz);
      m.castShadow = true;
      body.add(m);
    };
    const body = new THREE.Group();
    body.rotation.y = yaw;
    g.add(body);
    part(new THREE.BoxGeometry(2.1 * scale, 0.8 * scale, 3.3 * scale), charMat, 0, 0.45, 0, 0.06, 0, -0.07);
    for (const x of [-1.2, 1.2]) part(new THREE.BoxGeometry(0.45 * scale, 0.5 * scale, 3.4 * scale), rustMat, x, 0.3, 0);
    part(new THREE.CylinderGeometry(0.75 * scale, 0.95 * scale, 0.55 * scale, 8), rustMat, 0.55, 1.05, -0.3, 0.22, 0.6, 0.35);
    part(new THREE.CylinderGeometry(0.11 * scale, 0.14 * scale, 2.2 * scale, 6), charMat, 0.9, 0.9, 0.9, 1.75, 0.5, 0);
    part(new THREE.BoxGeometry(0.9 * scale, 0.12 * scale, 0.7 * scale), charMat, -1.9, 0.08, 1.4, 0, 0.9, 0.1);
    part(new THREE.BoxGeometry(0.5 * scale, 0.1 * scale, 0.5 * scale), rustMat, 1.8, 0.06, -1.6, 0, 0.3, 0);

    const fire = new THREE.Mesh(new THREE.DodecahedronGeometry(0.45 * scale, 0), emberMat);
    fire.position.set(0, 0.9 * scale, 0);
    g.add(fire);
    g.userData.fireMesh = fire;
    return g;
  },

  createCrate() {
    const g = new THREE.Group();
    const M = this._commonMats();
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.6, 1.6), M.gold);
    box.position.y = 0.85;
    box.castShadow = true;
    const band = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.3, 1.68), M.darkSteel);
    band.position.y = 0.85;

    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.25, 0.9, 14, 10, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xf1c40f, transparent: true, opacity: 0.26, side: THREE.DoubleSide, depthWrite: false })
    );
    beam.position.y = 7.2;
    g.add(box, band, beam);
    g.userData.box = box;
    return g;
  },

  createProjectile(projType = 'bullet', isElite = false) {
    const colorMap = {
      bullet: 0xfff3a1,
      autocannon: 0xffc107,
      sniper: 0x85c1e9,
      shell: 0xff9800,
      arty: 0xff5722,
      rocket: 0xff7043,
      sam: 0xecf0f1,
      missile: 0x5dade2,
      flak: 0xffe082,
      flame: 0xff4500,
      bomb: 0x2c3e50
    };
    const col = isElite ? 0xffa000 : (colorMap[projType] || 0xffeb3b);
    const mat = new THREE.MeshBasicMaterial({ color: col });

    if (projType === 'rocket' || projType === 'sam' || projType === 'missile' || projType === 'bomb') {
      const m = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.16, projType === 'bomb' ? 1.1 : 1.5, 6),
        mat
      );
      m.rotation.x = Math.PI / 2;
      return m;
    }
    if (projType === 'flame') {
      return new THREE.Mesh(new THREE.SphereGeometry(0.45, 6, 6), mat);
    }
    if (projType === 'arty' || projType === 'shell') {
      return new THREE.Mesh(new THREE.SphereGeometry(isElite ? 0.34 : 0.25, 7, 7), mat);
    }
    return new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, projType === 'sniper' ? 2.4 : 1.0), mat);
  }
};
