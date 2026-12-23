// Domovinski rat — 3D RTS. © 2026 Dalibor Grakalic. Sva prava pridržana. Vidi LICENSE.
window.RTS = window.RTS || {};

window.RTS.AIRFORCE = {
  activeStrikes: [],
  parachutes: [],
  _strikeSeq: 1,

  _kill(mesh) {
    const E = window.RTS.ENGINE_REF;
    if (E) E._discard(mesh);
  },

  reset(scene) {
    if (scene) {
      this.activeStrikes.forEach(s => { if (s.mesh) this._kill(s.mesh); });
      this.parachutes.forEach(p => { if (p.mesh) this._kill(p.mesh); });
    }
    this.activeStrikes = [];
    this.parachutes = [];
  },

  initAirfield(building) {
    if (!building || building.typeId !== 'airfield') return;
    const padCount = (building.def && building.def.airPads) || 4;
    if (!Array.isArray(building.pads) || building.pads.length !== padCount) {
      building.pads = new Array(padCount).fill(null);
    }
  },

  getPadWorldPos(airfield, padIndex, engine) {
    const offsets = (window.RTS.MODELS3D && window.RTS.MODELS3D.AIRFIELD_PADS) || [
      { x: -3.4, z: -2.4 }, { x: 3.4, z: -2.4 },
      { x: -3.4, z:  2.4 }, { x: 3.4, z:  2.4 }
    ];
    const off = offsets[padIndex % offsets.length];
    const wx = airfield.x + off.x;
    const wz = airfield.z + off.z;
    const wy = (engine && engine.getHeight ? engine.getHeight(wx, wz) : 0) + 0.45;
    return { x: wx, y: wy, z: wz };
  },

  findFreePad(engine, faction) {
    if (!engine || !engine.buildings) return null;
    for (const b of engine.buildings) {
      if (b.dead || b.faction !== faction || b.typeId !== 'airfield') continue;
      this.initAirfield(b);
      for (let i = 0; i < b.pads.length; i++) {
        const occId = b.pads[i];
        if (occId) {
          const alive = engine.units.some(u => !u.dead && u.id === occId);
          if (!alive) b.pads[i] = null;
        }
        if (b.pads[i] === null) {
          const pos = this.getPadWorldPos(b, i, engine);
          return { airfield: b, padIndex: i, x: pos.x, y: pos.y, z: pos.z };
        }
      }
    }
    return null;
  },

  assignPad(unit, airfield, padIndex) {
    this.initAirfield(airfield);
    airfield.pads[padIndex] = unit.id;
    unit.homeAirfieldId = airfield.id;
    unit.padIndex = padIndex;
  },

  releasePad(unit, engine) {
    if (!unit || !unit.homeAirfieldId || !engine) return;
    const af = engine.buildings.find(b => b.id === unit.homeAirfieldId);
    if (af && Array.isArray(af.pads)) {
      for (let i = 0; i < af.pads.length; i++) {
        if (af.pads[i] === unit.id) af.pads[i] = null;
      }
    }
    unit.homeAirfieldId = null;
    unit.padIndex = -1;
  },

  onAirfieldDestroyed(airfield, engine) {
    if (!airfield || !Array.isArray(airfield.pads) || !engine) return;
    for (let i = 0; i < airfield.pads.length; i++) {
      const uid = airfield.pads[i];
      if (!uid) continue;
      const u = engine.units.find(x => !x.dead && x.id === uid);
      airfield.pads[i] = null;
      if (!u) continue;

      u.homeAirfieldId = null;
      u.padIndex = -1;

      if (u.airState === 'parked' || u.airState === 'rearming') {
        engine.damageEntity(u, u.maxHp * 0.55, null);
        if (!u.dead) u.airState = 'takeoff';
      }
      const alt = this.findFreePad(engine, u.faction);
      if (alt) this.assignPad(u, alt.airfield, alt.padIndex);
    }
  },

  initAircraft(unit, engine) {
    if (!unit || !unit.def || !unit.def.isAir) return;
    unit.maxAmmo = unit.def.maxAmmo || 0;
    unit.ammo = unit.maxAmmo;
    unit.rearmTimer = 0;
    unit.bankAngle = 0;
    unit.pitchAngle = 0;
    unit.orbitAngle = Math.random() * Math.PI * 2;

    if (unit.def.airType === 'jet') {
      const pad = this.findFreePad(engine, unit.faction);
      if (pad) {
        this.assignPad(unit, pad.airfield, pad.padIndex);
        unit.x = pad.x;
        unit.y = pad.y;
        unit.z = pad.z;
        unit.airState = 'parked';
      } else {
        unit.y = (engine.getHeight(unit.x, unit.z) || 0) + (unit.def.flyAlt || 18);
        unit.airState = 'flying';
      }
    } else {
      const gy = engine.getHeight(unit.x, unit.z) || 0;
      unit.y = gy + (unit.def.flyAlt || 11);
      unit.airState = 'flying';
    }
    if (unit.mesh) {
      unit.mesh.position.set(unit.x, unit.y, unit.z);
    }
  },

  orderMove(unit, tx, tz, engine) {
    if (!unit || !unit.def || !unit.def.isAir) return;
    unit.attackTarget = null;
    unit.moveTarget = { x: tx, z: tz };
    if (unit.def.airType === 'jet') {
      if (unit.airState === 'parked' || unit.airState === 'rearming' || unit.airState === 'landing') {
        unit.airState = 'takeoff';
        if (window.RTS.AUDIO) window.RTS.AUDIO.playSfx('jet', 0.55);
      } else {
        unit.airState = 'flying';
      }
    }
  },

  orderAttack(unit, target, engine) {
    if (!unit || !unit.def || !unit.def.isAir || !target || target.dead) return;
    if (unit.def.airType === 'jet' && unit.maxAmmo > 0 && unit.ammo <= 0) {
      unit.queuedTarget = target;
      this.orderReturn(unit, engine);
      return;
    }
    unit.attackTarget = target;
    unit.moveTarget = { x: target.x, z: target.z };
    if (unit.def.airType === 'jet') {
      if (unit.airState === 'parked' || unit.airState === 'rearming' || unit.airState === 'landing') {
        unit.airState = 'takeoff';
        if (window.RTS.AUDIO) window.RTS.AUDIO.playSfx('jet', 0.65);
      } else {
        unit.airState = 'attack_run';
      }
    }
  },

  orderReturn(unit, engine) {
    if (!unit || !unit.def || !unit.def.isAir) return;
    unit.attackTarget = null;
    unit.moveTarget = null;
    if (unit.def.airType === 'jet') {
      if (unit.airState !== 'parked' && unit.airState !== 'rearming') {
        unit.airState = 'returning';
      }
    } else {
      const af = this._findNearestAirfield(unit, engine);
      if (af) unit.moveTarget = { x: af.x, z: af.z };
    }
  },

  _findNearestAirfield(unit, engine) {
    let best = null, bestD = Infinity;
    for (const b of engine.buildings) {
      if (b.dead || b.faction !== unit.faction || b.typeId !== 'airfield') continue;
      const d = Math.hypot(b.x - unit.x, b.z - unit.z);
      if (d < bestD) { bestD = d; best = b; }
    }
    return best;
  },

  _getHomePad(unit, engine) {
    let af = unit.homeAirfieldId
      ? engine.buildings.find(b => !b.dead && b.id === unit.homeAirfieldId)
      : null;

    if (!af) {
      const free = this.findFreePad(engine, unit.faction);
      if (free) {
        this.assignPad(unit, free.airfield, free.padIndex);
        return free;
      }
      return null;
    }
    const pos = this.getPadWorldPos(af, unit.padIndex >= 0 ? unit.padIndex : 0, engine);
    return { airfield: af, padIndex: unit.padIndex, x: pos.x, y: pos.y, z: pos.z };
  },

  updateAll(dt, engine) {
    if (!engine) return;
    for (const u of engine.units) {
      if (u.dead || !u.def || !u.def.isAir) continue;
      if (u.def.airType === 'jet') {
        this._updateJet(u, dt, engine);
      } else {
        this._updateHeli(u, dt, engine);
      }
    }
    this._updateStrikes(dt, engine);
    this._updateParachutes(dt, engine);
  },

  _angleDiff(target, current) {
    let d = target - current;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return d;
  },

  _updateHeli(u, dt, engine) {
    const def = u.def;
    const ud = u.mesh ? u.mesh.userData : {};

    if (ud.rotorMain) ud.rotorMain.rotation.y += dt * 22;
    if (ud.rotorTail) ud.rotorTail.rotation.x += dt * 28;

    const gy = engine.getHeight(u.x, u.z) || 0;
    const targetAlt = gy + (def.flyAlt || 11) + Math.sin(engine.time * 2.5 + u.id) * 0.35;
    u.y += (targetAlt - u.y) * Math.min(1, dt * 4.5);

    let destX = null, destZ = null, stopDist = 1.5;
    if (u.attackTarget && !u.attackTarget.dead) {
      destX = u.attackTarget.x;
      destZ = u.attackTarget.z;
      stopDist = (def.weapon ? def.weapon.range * 0.82 : 14);
    } else if (u.moveTarget) {
      destX = u.moveTarget.x;
      destZ = u.moveTarget.z;
    }

    let moving = false;
    if (destX !== null) {
      const dx = destX - u.x;
      const dz = destZ - u.z;
      const dist = Math.hypot(dx, dz);
      const desiredRot = Math.atan2(dx, dz);
      const diff = this._angleDiff(desiredRot, u.rotY || 0);
      u.rotY = (u.rotY || 0) + Math.max(-dt * 4.2, Math.min(dt * 4.2, diff));

      if (dist > stopDist) {
        const step = Math.min(dist - stopDist * 0.5, def.speed * dt);
        u.x += (dx / dist) * step;
        u.z += (dz / dist) * step;
        moving = true;
      } else if (!u.attackTarget) {
        u.moveTarget = null;
      }
    }

    if (u.hp < u.maxHp) {
      const af = this._findNearestAirfield(u, engine);
      if (af && Math.hypot(af.x - u.x, af.z - u.z) < 12) {
        u.hp = Math.min(u.maxHp, u.hp + 26 * dt);
      }
    }

    const targetPitch = moving ? 0.16 : 0;
    u.pitchAngle = (u.pitchAngle || 0) + (targetPitch - (u.pitchAngle || 0)) * Math.min(1, dt * 5);

    if (u.hp < u.maxHp * 0.45 && engine.spawnSmoke) {
      u.smokeTimer = (u.smokeTimer || 0) - dt;
      if (u.smokeTimer <= 0) {
        u.smokeTimer = 0.25;
        engine.spawnSmoke(u.x, u.y + 0.4, u.z);
      }
    }

    if (u.mesh) {
      u.mesh.position.set(u.x, u.y, u.z);
      u.mesh.rotation.set(u.pitchAngle, u.rotY || 0, 0);
    }
  },

  _updateJet(u, dt, engine) {
    const def = u.def;
    const ud = u.mesh ? u.mesh.userData : {};
    const burn = ud.afterburner;
    const cruiseAlt = def.flyAlt || 18;
    const maxAmmo = u.maxAmmo || def.maxAmmo || 2;

    if (u.attackTarget && u.attackTarget.dead) {
      u.attackTarget = null;
      if (u.ammo <= 0) u.airState = 'returning';
      else if (u.airState === 'attack_run') u.airState = 'flying';
    }

    if (u.airState === 'parked' || u.airState === 'rearming') {
      if (burn) burn.visible = false;
      u.bankAngle = 0;
      u.pitchAngle = 0;

      const pad = this._getHomePad(u, engine);
      if (pad) {
        u.x = pad.x; u.y = pad.y; u.z = pad.z;
      }

      if (u.hp < u.maxHp) {
        u.hp = Math.min(u.maxHp, u.hp + 38 * dt);
      }
      if (u.ammo < maxAmmo) {
        u.airState = 'rearming';
        u.rearmTimer = (u.rearmTimer || 0) + dt;
        if (u.rearmTimer >= 1.7) {
          u.rearmTimer = 0;
          u.ammo++;
          if (u.ammo >= maxAmmo) {
            u.airState = 'parked';
            if (u.faction === engine.playerFaction && window.RTS.AUDIO) {
              window.RTS.AUDIO.eva('airReady');
            }
            if (u.queuedTarget && !u.queuedTarget.dead) {
              const qt = u.queuedTarget;
              u.queuedTarget = null;
              this.orderAttack(u, qt, engine);
            }
          }
        }
      } else {
        u.airState = 'parked';
      }

      if (u.mesh) {
        u.mesh.position.set(u.x, u.y, u.z);
        u.mesh.rotation.set(0, u.rotY || 0, 0);
      }
      return;
    }

    if (burn) {
      burn.visible = true;
      burn.scale.set(1, 1, 0.85 + Math.random() * 0.45);
    }

    const gy = engine.getHeight(u.x, u.z) || 0;

    if (u.airState === 'takeoff') {
      const targetY = gy + cruiseAlt;
      const climbSpeed = def.speed * 0.72;
      u.x += Math.sin(u.rotY || 0) * climbSpeed * dt;
      u.z += Math.cos(u.rotY || 0) * climbSpeed * dt;
      u.y += Math.min(targetY - u.y, 11.5 * dt);
      u.pitchAngle = -0.28;
      u.bankAngle = 0;

      if (u.y >= targetY - 1.2) {
        u.airState = u.attackTarget ? 'attack_run' : 'flying';
      }
      this._applyJetMesh(u, dt, engine);
      return;
    }

    if (u.airState === 'landing') {
      const pad = this._getHomePad(u, engine);
      if (!pad) {
        u.airState = 'flying';
        return;
      }
      const dx = pad.x - u.x;
      const dz = pad.z - u.z;
      const dist = Math.hypot(dx, dz);
      if (dist > 0.4) {
        const desiredRot = Math.atan2(dx, dz);
        u.rotY = (u.rotY || 0) + this._angleDiff(desiredRot, u.rotY || 0) * Math.min(1, dt * 5);
        const spd = Math.max(5.5, Math.min(def.speed * 0.5, dist * 1.4));
        u.x += (dx / dist) * spd * dt;
        u.z += (dz / dist) * spd * dt;
      }
      u.y += (pad.y - u.y) * Math.min(1, dt * 3.8);
      u.pitchAngle = 0.1;
      u.bankAngle *= 0.85;

      if (dist < 1.3 && Math.abs(u.y - pad.y) < 1.0) {
        u.x = pad.x; u.y = pad.y; u.z = pad.z;
        u.airState = u.ammo < maxAmmo ? 'rearming' : 'parked';
      }
      this._applyJetMesh(u, dt, engine);
      return;
    }

    if (u.airState === 'returning') {
      const pad = this._getHomePad(u, engine);
      if (!pad) {
        const bx = u.faction === engine.playerFaction ? -60 : 60;
        const bz = u.faction === engine.playerFaction ? 60 : -60;
        this._steerJetTowards(u, bx, bz, dt, def.speed * 0.85, 2.3);
        u.y += ((gy + cruiseAlt) - u.y) * Math.min(1, dt * 2.5);
      } else {
        const dist = Math.hypot(pad.x - u.x, pad.z - u.z);
        this._steerJetTowards(u, pad.x, pad.z, dt, def.speed * 0.9, 2.8);
        const approachAlt = dist < 24 ? (pad.y + (dist / 24) * cruiseAlt) : (gy + cruiseAlt);
        u.y += (approachAlt - u.y) * Math.min(1, dt * 2.8);
        if (dist < 7.5) {
          u.airState = 'landing';
        }
      }
      this._applyJetMesh(u, dt, engine);
      return;
    }

    u.y += ((gy + cruiseAlt) - u.y) * Math.min(1, dt * 3.0);

    if (u.attackTarget && !u.attackTarget.dead && u.ammo > 0) {
      const t = u.attackTarget;
      const dx = t.x - u.x;
      const dz = t.z - u.z;
      const dist = Math.hypot(dx, dz);

      this._steerJetTowards(u, t.x, t.z, dt, def.speed, 2.5);

      const w = def.weapon;
      if (w && dist <= w.range && (u.fireCd || 0) <= 0) {
        const aimAngle = Math.atan2(dx, dz);
        if (Math.abs(this._angleDiff(aimAngle, u.rotY || 0)) < 0.65) {
          engine.spawnProjectile(u, t);
          u.ammo--;
          u.fireCd = w.rof || 0.4;
          if (u.ammo <= 0) {
            u.queuedTarget = !t.dead ? t : null;
            u.attackTarget = null;
            u.airState = 'returning';
          }
        }
      }
    } else if (u.ammo <= 0) {
      u.airState = 'returning';
    } else {
      const cx = u.moveTarget ? u.moveTarget.x : u.x;
      const cz = u.moveTarget ? u.moveTarget.z : u.z;
      const distToCenter = Math.hypot(cx - u.x, cz - u.z);
      if (distToCenter > 22) {
        this._steerJetTowards(u, cx, cz, dt, def.speed, 2.4);
      } else {
        u.orbitAngle = (u.orbitAngle || 0) + dt * 1.1;
        const ox = cx + Math.cos(u.orbitAngle) * 18;
        const oz = cz + Math.sin(u.orbitAngle) * 18;
        this._steerJetTowards(u, ox, oz, dt, def.speed * 0.85, 2.6);
      }
    }

    this._applyJetMesh(u, dt, engine);
  },

  _steerJetTowards(u, tx, tz, dt, speed, turnRate) {
    const dx = tx - u.x;
    const dz = tz - u.z;
    const desired = Math.atan2(dx, dz);
    const diff = this._angleDiff(desired, u.rotY || 0);
    const turn = Math.max(-turnRate * dt, Math.min(turnRate * dt, diff));
    u.rotY = (u.rotY || 0) + turn;

    const targetBank = Math.max(-0.72, Math.min(0.72, -diff * 0.9));
    u.bankAngle = (u.bankAngle || 0) + (targetBank - (u.bankAngle || 0)) * Math.min(1, dt * 6);
    u.pitchAngle = (u.pitchAngle || 0) * 0.9;

    u.x += Math.sin(u.rotY) * speed * dt;
    u.z += Math.cos(u.rotY) * speed * dt;
  },

  _applyJetMesh(u, dt, engine) {
    const lim = 128;
    u.x = Math.max(-lim, Math.min(lim, u.x));
    u.z = Math.max(-lim, Math.min(lim, u.z));

    if (u.hp < u.maxHp * 0.5 && engine.spawnSmoke) {
      u.smokeTimer = (u.smokeTimer || 0) - dt;
      if (u.smokeTimer <= 0) {
        u.smokeTimer = 0.14;
        engine.spawnSmoke(u.x, u.y, u.z);
      }
    }

    if (u.mesh) {
      u.mesh.position.set(u.x, u.y, u.z);
      u.mesh.rotation.order = 'YXZ';
      u.mesh.rotation.set(u.pitchAngle || 0, u.rotY || 0, u.bankAngle || 0);
    }
  },

  launchSupport(supportId, faction, tx, tz, engine) {
    if (!engine) return false;

    if (supportId === 'artillery') {
      if (window.RTS.AUDIO) window.RTS.AUDIO.playSfx('arty', 0.85);
      for (let i = 0; i < 6; i++) {
        engine.later((400 + i * 260) / 1000, () => {
          if (!engine.running) return;
          const ox = tx + (Math.random() - 0.5) * 14;
          const oz = tz + (Math.random() - 0.5) * 14;
          const oy = engine.getHeight(ox, oz) || 0;
          engine.spawnExplosion(ox, oy + 0.5, oz, 6.2, true);
          engine.damageRadius(ox, oz, 8.5, 165, faction, true);
        });
      }
      return true;
    }

    if (supportId === 'airstrike') {
      if (window.RTS.AUDIO) window.RTS.AUDIO.playSfx('jet', 0.8);
      const startEdge = faction === engine.playerFaction ? { x: -125, z: 125 } : { x: 125, z: -125 };
      const ang = Math.atan2(tx - startEdge.x, tz - startEdge.z);
      const perpX = Math.cos(ang);
      const perpZ = -Math.sin(ang);

      for (const side of [-1, 1]) {
        const sx = startEdge.x + perpX * side * 6;
        const sz = startEdge.z + perpZ * side * 6;
        const mesh = window.RTS.MODELS3D.createUnit('jet_bomber', faction);
        mesh.position.set(sx, 21, sz);
        mesh.rotation.y = ang;
        engine.scene.add(mesh);

        this.activeStrikes.push({
          id: 'strike_' + (this._strikeSeq++),
          kind: 'airstrike',
          faction,
          isAir: true,
          dead: false,
          hp: 360,
          maxHp: 360,
          x: sx, y: 21, z: sz,
          vx: Math.sin(ang) * 34,
          vz: Math.cos(ang) * 34,
          rotY: ang,
          tx: tx + perpX * side * 3.5,
          tz: tz + perpZ * side * 3.5,
          dropped: false,
          mesh
        });
      }
      return true;
    }

    if (supportId === 'paratroop') {
      if (window.RTS.AUDIO) window.RTS.AUDIO.playSfx('jet', 0.7);
      const startEdge = faction === engine.playerFaction ? { x: -125, z: 95 } : { x: 125, z: -95 };
      const ang = Math.atan2(tx - startEdge.x, tz - startEdge.z);
      const mesh = window.RTS.MODELS3D.createUnit('jet_bomber', faction);
      mesh.scale.set(1.25, 1.25, 1.25);
      mesh.position.set(startEdge.x, 23, startEdge.z);
      mesh.rotation.y = ang;
      engine.scene.add(mesh);

      this.activeStrikes.push({
        id: 'para_' + (this._strikeSeq++),
        kind: 'paratroop',
        faction,
        isAir: true,
        dead: false,
        hp: 420,
        maxHp: 420,
        x: startEdge.x, y: 23, z: startEdge.z,
        vx: Math.sin(ang) * 24,
        vz: Math.cos(ang) * 24,
        rotY: ang,
        tx, tz,
        dropped: false,
        mesh
      });
      return true;
    }

    return false;
  },

  getInterceptableStrikes(enemyOfFaction) {
    return this.activeStrikes.filter(s => !s.dead && s.faction !== enemyOfFaction);
  },

  _updateStrikes(dt, engine) {
    for (let i = this.activeStrikes.length - 1; i >= 0; i--) {
      const s = this.activeStrikes[i];
      if (s.dead || s.hp <= 0) {
        s.dead = true;
        engine.spawnExplosion(s.x, s.y, s.z, 5.5, true);
        if (s.mesh) engine._discard(s.mesh);
        this.activeStrikes.splice(i, 1);
        continue;
      }

      s.x += s.vx * dt;
      s.z += s.vz * dt;
      if (s.mesh) {
        s.mesh.position.set(s.x, s.y, s.z);
        s.mesh.rotation.y = s.rotY;
        if (window.RTS.MODELS3D) {
          window.RTS.MODELS3D.updateHpBar(s.mesh, s.hp / s.maxHp, false, engine.camera);
        }
      }

      if (!s.dropped && Math.hypot(s.tx - s.x, s.tz - s.z) < 9.5) {
        s.dropped = true;
        if (s.kind === 'airstrike') {
          for (let b = 0; b < 3; b++) {
            engine.later(b * 0.18, () => {
              if (!engine.running) return;
              const bx = s.tx + (Math.random() - 0.5) * 9;
              const bz = s.tz + (Math.random() - 0.5) * 9;
              const by = engine.getHeight(bx, bz) || 0;
              engine.spawnExplosion(bx, by + 0.5, bz, 6.8, true);
              engine.damageRadius(bx, bz, 9.5, 220, s.faction, true);
            });
          }
        } else if (s.kind === 'paratroop') {
          const dropTypes = ['rifle', 'rifle', 'rifle', 'at', 'aa_inf'];
          dropTypes.forEach((ut, idx) => {
            const px = s.tx + (Math.random() - 0.5) * 11;
            const pz = s.tz + (Math.random() - 0.5) * 11;
            this._spawnParachute(ut, s.faction, px, 21 - idx * 1.1, pz, engine);
          });
        }
      }

      if (Math.abs(s.x) > 145 || Math.abs(s.z) > 145) {
        if (s.mesh) engine._discard(s.mesh);
        this.activeStrikes.splice(i, 1);
      }
    }
  },

  _spawnParachute(unitType, faction, x, y, z, engine) {
    const g = new THREE.Group();
    const chute = new THREE.Mesh(
      new THREE.SphereGeometry(1.5, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.55),
      new THREE.MeshStandardMaterial({ color: faction === 'hv' ? 0xecf0f1 : 0xd5d8dc, side: THREE.DoubleSide })
    );
    chute.position.y = 2.6;
    const soldier = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 1.2, 0.4),
      new THREE.MeshStandardMaterial({ color: faction === 'hv' ? 0x2980b9 : 0xc0392b })
    );
    soldier.position.y = 0.6;
    if (window.RTS.MAKETA) window.RTS.MAKETA.chute(g, unitType, faction);
    else g.add(chute, soldier);
    g.position.set(x, y, z);
    engine.scene.add(g);

    this.parachutes.push({ unitType, faction, x, y, z, mesh: g });
  },

  _updateParachutes(dt, engine) {
    for (let i = this.parachutes.length - 1; i >= 0; i--) {
      const p = this.parachutes[i];
      p.y -= 5.8 * dt;
      p.x += Math.sin(engine.time * 3 + i) * 0.8 * dt;
      const gy = engine.getHeight(p.x, p.z) || 0;

      if (p.mesh) {
        p.mesh.position.set(p.x, p.y, p.z);
        p.mesh.rotation.z = Math.sin(engine.time * 3 + i) * 0.14;
      }

      if (p.y <= gy + 0.2) {
        if (p.mesh) engine._discard(p.mesh);
        if (!engine.map.isWater(p.x, p.z)) {
          engine.spawnUnit(p.unitType, p.faction, p.x, p.z);
        }
        this.parachutes.splice(i, 1);
      }
    }
  }
};
