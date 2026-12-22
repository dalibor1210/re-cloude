// Domovinski rat — 3D RTS. © 2026 Dalibor Grakalic. Sva prava pridržana. Vidi LICENSE.
// Potpuno spremanje i učitavanje bitke (uključujući skripte misija)
window.RTS = window.RTS || {};
window.RTS.SAVESTATE = (() => {
  const FIELDS = ['time', 'surviveLeft', 'nextId', 'aiTimer', 'aiWaveTimer', 'crateTimer', 'eventTimer', 'eventCount',
    'autosaveTimer', 'extractProgress', 'extractSquadSpawned', 'capturedArmorUnlocked'];
  const OBJECTS = ['credits', 'stats', 'aiBrain', 'supportCd', 'doctrineCd', 'activeBuffs', 'ext', 'supply'];
  const copy = o => JSON.parse(JSON.stringify(o === undefined ? null : o));
  const isEntity = v => v && (v.kind === 'unit' || v.kind === 'building') && v.id !== undefined;

  function primitives(e) {
    const o = {};
    for (const k in e) {
      const v = e[k];
      if (v === null || ['number', 'string', 'boolean'].includes(typeof v)) o[k] = v;
    }
    return o;
  }
  function encode(v) {
    if (v === null || typeof v !== 'object') return v;
    if (isEntity(v)) return { $e: v.id };
    if (v.isObject3D) {
      const o = { vis: v.visible, gone: !v.parent };
      if (v.material && v.material.color) { o.color = v.material.color.getHex(); o.opacity = v.material.opacity; }
      return { $o: o };
    }
    if (Array.isArray(v)) return v.map(encode);
    const o = {};
    for (const k in v) o[k] = encode(v[k]);
    return o;
  }
  function decode(s, fresh, byId, E) {
    if (s === null || typeof s !== 'object') return s;
    if (s.$e !== undefined) return byId.get(s.$e) || { id: s.$e, dead: true, x: 0, z: 0 };
    if (s.$o) {
      if (!fresh || !fresh.isObject3D) return null;
      fresh.visible = s.$o.vis;
      if (s.$o.color !== undefined && fresh.material) { fresh.material.color.setHex(s.$o.color); fresh.material.opacity = s.$o.opacity; }
      if (s.$o.gone) E._discard(fresh);
      return fresh;
    }
    if (Array.isArray(s)) return s.map((x, i) => decode(x, fresh && fresh[i], byId, E));
    const o = {};
    for (const k in s) o[k] = decode(s[k], fresh && fresh[k], byId, E);
    return o;
  }

  return {
    capture(E) {
      const s = { v: 2, engine: {} };
      FIELDS.forEach(k => { s.engine[k] = E[k]; });
      OBJECTS.forEach(k => { s.engine[k] = copy(E[k]); });
      s.buildings = E.buildings.filter(b => !b.dead).map(b => Object.assign(primitives(b), { pads: b.pads ? b.pads.slice() : undefined }));
      s.units = E.units.filter(u => !u.dead).map(u => Object.assign(primitives(u), {
        moveTarget: u.moveTarget ? { x: u.moveTarget.x, z: u.moveTarget.z } : null,
        orders: u.moveTarget ? ['captureBuilding', 'captureNeutral', 'enterHouse'].reduce((o, k) => { if (u.moveTarget[k]) o[k] = u.moveTarget[k].id; return o; }, {}) : {},
        attackId: u.attackTarget && !u.attackTarget.dead && u.attackTarget.id !== undefined ? u.attackTarget.id : null,
        garrisonId: u.garrisonedIn ? u.garrisonedIn.id : null
      }));
      s.ore = E.map.oreFields.map(o => o.amount);
      s.neutrals = (E.map.neutrals || []).map(n => ({ id: n.id, owner: n.owner, hp: n.hp }));
      s.convoy = (E.convoyTrucks || []).map(u => u.id);
      s.script = E.scriptState ? encode(E.scriptState) : null;
      s.director = E.dirState ? encode(E.dirState) : null;
      return s;
    },

    // Poziva se nakon _finalizeStart (svijet i misija su već postavljeni)
    restore(E, s, MODELS) {
      E.units.forEach(u => E._discard(u.mesh));
      E.buildings.forEach(b => E._discard(b.mesh));
      E.units = []; E.buildings = []; E.selected = [];
      window.RTS.AIRFORCE.reset(E.scene);

      const byId = new Map();
      const neutral = id => (E.map.neutrals || []).find(n => n.id === id);
      s.buildings.forEach(d => {
        const b = E.spawnBuilding(d.typeId, d.faction, d.x, d.z, true);
        if (!b) return;
        const mesh = b.mesh;
        Object.assign(b, d, { mesh });
        if (b.constructing && mesh) mesh.scale.y = 0.05 + (b.buildProgress / b.buildTime) * 0.95;
        byId.set(b.id, b);
      });
      // Zgrade koje same stvaraju jedinice (npr. kamion uz rafineriju) ne smiju ih duplicirati
      E.units.forEach(u => E._discard(u.mesh));
      E.units = [];
      s.units.forEach(d => {
        const u = E.spawnUnit(d.typeId, d.faction, d.x, d.z);
        if (!u) return;
        const mesh = u.mesh;
        const data = Object.assign({}, d);
        delete data.orders; delete data.attackId; delete data.garrisonId;
        Object.assign(u, data, { mesh, attackTarget: null, garrisonedIn: null });
        if (mesh) { mesh.position.set(u.x, u.y, u.z); mesh.rotation.y = u.rotY; MODELS.setVeterancyVisual(mesh, u.rank); }
        byId.set(u.id, u);
      });
      // Piste se postavljaju tek nakon što su sve jedinice dobile stare ID-ove
      s.buildings.forEach(d => { const b = byId.get(d.id); if (b && d.pads) b.pads = d.pads.slice(); });
      s.units.forEach(d => {
        const u = byId.get(d.id);
        if (!u) return;
        if (d.attackId !== null) u.attackTarget = byId.get(d.attackId) || null;
        if (u.moveTarget) {
          if (d.orders.captureBuilding !== undefined) u.moveTarget.captureBuilding = byId.get(d.orders.captureBuilding);
          if (d.orders.captureNeutral !== undefined) u.moveTarget.captureNeutral = neutral(d.orders.captureNeutral);
          if (d.orders.enterHouse !== undefined) u.moveTarget.enterHouse = neutral(d.orders.enterHouse);
        }
        const h = d.garrisonId !== null && neutral(d.garrisonId);
        if (h && h.garrison) { u.garrisonedIn = h; h.garrison.push(u); if (u.mesh) u.mesh.visible = false; }
      });

      FIELDS.forEach(k => { if (s.engine[k] !== undefined) E[k] = s.engine[k]; });
      OBJECTS.forEach(k => { if (s.engine[k]) E[k] = copy(s.engine[k]); });
      E.map.oreFields.forEach((o, i) => {
        if (s.ore[i] === undefined) return;
        o.amount = s.ore[i];
        o.mesh.scale.set(1, Math.max(0.25, o.amount / o.maxAmount), 1);
      });
      s.neutrals.forEach(nd => {
        const n = neutral(nd.id);
        if (!n) return;
        n.owner = nd.owner; n.hp = nd.hp;
        if (n.owner !== 'neutral') E._colorNeutralFlag(n, n.owner === 'hv' ? 0x3498db : 0xe74c3c);
      });
      E.convoyTrucks = s.convoy.map(id => byId.get(id) || { id, dead: true });
      if (s.script) E.scriptState = decode(s.script, E.scriptState, byId, E);
      if (s.director) E.dirState = decode(s.director, E.dirState, byId, E);
      E.recalcPower();
      E.updateFog();
      E._updateVisibilityByFog();
      E.renderBuildGrid();
      E.updateHud();
    }
  };
})();
