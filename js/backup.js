// Domovinski rat — 3D RTS. © 2026 Dalibor Grakalic. Sva prava pridržana. Vidi LICENSE.
// Sigurnosna kopija napretka u datoteku (preživi i brisanje podataka preglednika)
(() => {
  const KEYS = ['rts_progress_v1', 'rts_saves_v1', 'rts_medals', 'rts_tech_v1', 'rts_diff', 'rts_lang'];
  const TXT = {
    hr: { save: '⬇️ Kopija u datoteku', load: '⬆️ Vrati iz datoteke', ok: 'Napredak je vraćen.', bad: 'Ovo nije datoteka s kopijom igre.', note: 'Kopija ostaje u preuzimanjima (Downloads) i kad se podaci igre obrišu.' },
    de: { save: '⬇️ Sicherung als Datei', load: '⬆️ Aus Datei laden', ok: 'Der Fortschritt wurde wiederhergestellt.', bad: 'Das ist keine Sicherungsdatei des Spiels.', note: 'Die Sicherung bleibt unter Downloads, auch wenn die Spieldaten gelöscht werden.' },
    en: { save: '⬇️ Back up to file', load: '⬆️ Restore from file', ok: 'Progress restored.', bad: 'This is not a game backup file.', note: 'The backup stays in Downloads even if the game data is cleared.' }
  };
  const read = (k) => { try { return localStorage.getItem(k); } catch (_) { return null; } };
  const obj = (raw) => { try { return JSON.parse(raw) || {}; } catch (_) { return {}; } };

  window.addEventListener('DOMContentLoaded', () => {
    const E = window.RTS.ENGINE_REF, I18N = window.RTS.I18N;
    const tab = document.getElementById('tab-saves');
    if (!E || !tab) return;
    // Zamoli preglednik da podatke igre ne briše sam kad ponestane mjesta
    navigator.storage?.persist?.().catch(() => {});

    const box = document.createElement('div');
    box.className = 'json-io backup-io';
    box.innerHTML = '<button type="button" class="primary-btn bk-save"></button><button type="button" class="sec-btn bk-load"></button><input type="file" accept=".json,application/json" hidden />';
    const note = document.createElement('p');
    note.className = 'signature';
    tab.append(box, note);
    const [save, load, input] = box.children;
    const T = () => TXT[I18N.lang] || TXT.hr;
    const render = () => { save.textContent = T().save; load.textContent = T().load; note.textContent = T().note; };

    save.addEventListener('click', () => {
      const data = {};
      KEYS.forEach((k) => { const v = read(k); if (v !== null) data[k] = v; });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify({ game: 'domovinski-rat', data })], { type: 'application/json' }));
      a.download = `domovinski-rat-kopija-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    });
    load.addEventListener('click', () => input.click());
    input.addEventListener('change', async () => {
      const file = input.files[0];
      input.value = '';
      if (!file) return;
      try {
        const { game, data } = JSON.parse(await file.text());
        if (game !== 'domovinski-rat' || !data) throw new Error('format');
        KEYS.forEach((k) => {
          if (typeof data[k] !== 'string') return;
          let value = data[k];
          // Napredak i medalje se spajaju: vraćanje starije kopije ništa ne oduzima
          if (k === 'rts_progress_v1' || k === 'rts_medals') {
            const merged = obj(read(k));
            Object.entries(obj(value)).forEach(([id, n]) => { merged[id] = Math.max(merged[id] || 0, Number(n) || 0); });
            value = JSON.stringify(merged);
          } else if (k === 'rts_saves_v1') {
            value = JSON.stringify(Object.assign(obj(read(k)), obj(value)));
          }
          localStorage.setItem(k, value);
        });
        E.renderMissionList();
        E.renderSaveSlots('save-slots-menu', false);
        alert(T().ok);
      } catch (_) {
        alert(T().bad);
      }
    });
    document.querySelectorAll('.lang-btn').forEach((b) => b.addEventListener('click', render));
    render();
  });
})();
