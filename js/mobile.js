// Domovinski rat — 3D RTS. © 2026 Dalibor Grakalic. Sva prava pridržana. Vidi LICENSE.
// Upravljanje prstom i sklopivi izbornik gradnje
(() => {
  window.addEventListener('DOMContentLoaded', () => {
    const E = window.RTS.ENGINE_REF;
    const canvas = document.getElementById('game-canvas');
    const hud = document.getElementById('hud');
    if (!E || !canvas || !hud) return;

    const toggle = document.createElement('button');
    toggle.className = 'hud-toggle';
    const setMin = min => {
      document.body.classList.toggle('hud-min', min);
      toggle.textContent = min ? '🔨' : '▼';
    };
    toggle.addEventListener('click', () => setMin(!document.body.classList.contains('hud-min')));
    // Na mobitelu je gumb dio mreže brzih komandi
    (document.getElementById('quick-controls') || hud).appendChild(toggle);
    setMin(false);

    // Misije bez baze počinju sa sklopljenim izbornikom
    const finalize = E._finalizeStart;
    E._finalizeStart = function (text) {
      setMin(Boolean(this.mission && this.mission.noBase));
      return finalize.call(this, text);
    };

    let hold = null, lastTap = null, start = null;
    const cancel = () => { clearTimeout(hold); hold = null; };

    canvas.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'touch') return;
      start = { x: e.clientX, y: e.clientY, t: Date.now() };
      cancel();
      // Dugi pritisak pa povlačenje = označavanje okvirom
      hold = setTimeout(() => {
        if (!E.pointerDown) return;
        E.dragKind = 'box';
        if (navigator.vibrate) navigator.vibrate(30);
      }, 380);
    });
    canvas.addEventListener('pointermove', e => {
      if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 10) cancel();
    });
    // Dva prsta služe samo za zumiranje: ne smiju izdati naredbu kretanja
    canvas.addEventListener('touchstart', e => {
      if (e.touches.length > 1) { cancel(); E.pointerDown = false; E.dragKind = null; start = null; }
    }, { passive: true });
    window.addEventListener('pointercancel', () => { cancel(); E.pointerDown = false; });

    // Dvostruki dodir na svoju jedinicu označava sve takve na zaslonu
    window.addEventListener('pointerup', e => {
      cancel();
      if (!start || e.pointerType !== 'touch' || !E.running) return;
      const moved = Math.hypot(e.clientX - start.x, e.clientY - start.y) > 12;
      const t = Date.now();
      start = null;
      if (moved || e.target !== canvas) return;
      const hit = E._pickEntityAt(e.clientX, e.clientY).entity;
      const own = hit && hit.kind === 'unit' && hit.faction === E.playerFaction;
      if (own && lastTap && lastTap.type === hit.typeId && t - lastTap.t < 350) {
        const v = new THREE.Vector3();
        E.clearSelection();
        E.units.forEach(u => {
          if (u.dead || u.faction !== E.playerFaction || u.typeId !== hit.typeId || u.garrisonedIn) return;
          v.set(u.x, u.y, u.z).project(E.camera);
          if (Math.abs(v.x) < 1 && Math.abs(v.y) < 1) E.selectEntity(u, true);
        });
      }
      lastTap = own ? { type: hit.typeId, t } : null;
    });
  });
})();
