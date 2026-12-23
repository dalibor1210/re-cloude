// Domovinski rat — 3D RTS. © 2026 Dalibor Grakalic. Sva prava pridržana. Vidi LICENSE.
// Upute „Kako igrati” (pri prvoj misiji i iz izbornika) i prijevod natpisa koji su bili samo na hrvatskom
(() => {
  'use strict';
  const RTS = window.RTS, KEY = 'rts_upute_v1', KOFI = 'https://ko-fi.com/coffeencannons';
  const TXT = {
    hr: {
      title: 'Kako igrati', open: 'Kako igrati', close: 'Razumijem, kreni', back: 'Zatvori', all: 'SVI', map: 'KARTA', coffee: '☕ Časti me kavom', hint: 'Niska: za starije mobitele • Visoka: za novije', low: 'Grafika niska', high: 'Grafika visoka', reload: 'Igra će se ponovno učitati. Bitka u tijeku sprema se u Auto-Save (kartica SPREMLJENO).',
      touch: [['Odabir', 'Dodirni svog vojnika ili vozilo. <b>SVI</b> bira cijelu vojsku, dvostruki dodir sve iste vrste na ekranu.'],
        ['Više njih', 'Drži prst pa povuci okvir, ili dodirni <b>⬚</b> pa povuci.'],
        ['Kretanje', 'S odabranima dodirni tlo.'], ['Napad', 'S odabranima dodirni neprijatelja.'],
        ['Kamera', 'Povuci prstom za pomicanje, s dva prsta zumiraj. <b>↻</b> okreće, <b>🏠</b> vraća na bazu, dodir na malu kartu skače tamo.'],
        ['Stani', '<b>✋</b> zaustavlja odabrane.']],
      mouse: [['Odabir', 'Klikni svog vojnika ili vozilo. <b>SVI</b> bira cijelu vojsku.'], ['Više njih', 'Drži <b>Shift</b> i povuci okvir.'],
        ['Kretanje i napad', 'Klikni (lijevo ili desno) na tlo ili neprijatelja.'], ['Kamera', 'Povlači mišem ili WASD i strelice, kotačić zumira.'], ['Stani', '<b>✋</b> zaustavlja odabrane.']],
      both: [['Grafika', 'Na početnom zaslonu odaberi <b>Grafika niska</b> za starije mobitele ili <b>Grafika visoka</b> za novije. Ako igra trza, vrati na nisku.'],
        ['Gradnja', 'Dolje odaberi zgradu pa dodirni tlo blizu svojih zgrada. <b>🔨</b> otvara izbornik ako je skriven.'],
        ['Vojska', 'Kartice <b>PJEŠADIJA</b> i <b>OKLOP</b>. Kamion sam skuplja rudu i donosi novac.'],
        ['Kuće', 'Odaberi pješadiju i dodirni kuću. Za izlazak odaberi kuću pa <b>🚪</b>.'],
        ['Zalihe', 'Gdje je streljivo ograničeno, dovedi vojsku do 🔫 i ➕.'],
        ['Popravak i spremanje', '<b>🔧</b> popravlja, <b>💲</b> prodaje zgradu, <b>💾</b> sprema igru.'],
        ['Cilj', 'Zadatak piše gore lijevo.']]
    },
    de: {
      title: 'So wird gespielt', open: 'So wird gespielt', close: 'Verstanden, los', back: 'Schließen', all: 'ALLE', map: 'KARTE', coffee: '☕ Spendier mir einen Kaffee', hint: 'Niedrig: für ältere Handys • Hoch: für neuere', low: 'Grafik niedrig', high: 'Grafik hoch', reload: 'Das Spiel wird neu geladen. Das laufende Gefecht wird im Auto-Save gespeichert (Reiter SPEICHERPUNKTE).',
      touch: [['Auswählen', 'Tippe auf deinen Soldaten oder dein Fahrzeug. <b>ALLE</b> wählt die ganze Armee, Doppeltipp alle gleichen auf dem Bildschirm.'],
        ['Mehrere', 'Finger halten und einen Rahmen ziehen, oder <b>⬚</b> antippen und ziehen.'],
        ['Bewegen', 'Mit Auswahl auf den Boden tippen.'], ['Angreifen', 'Mit Auswahl auf den Gegner tippen.'],
        ['Kamera', 'Mit dem Finger ziehen, mit zwei Fingern zoomen. <b>↻</b> dreht, <b>🏠</b> springt zur Basis, die kleine Karte springt an jede Stelle.'],
        ['Halt', '<b>✋</b> stoppt die Auswahl.']],
      mouse: [['Auswählen', 'Klicke auf deinen Soldaten oder dein Fahrzeug. <b>ALLE</b> wählt die ganze Armee.'], ['Mehrere', '<b>Shift</b> halten und einen Rahmen ziehen.'],
        ['Bewegen und angreifen', 'Links- oder Rechtsklick auf Boden oder Gegner.'], ['Kamera', 'Mit der Maus ziehen oder WASD und Pfeile, Mausrad zoomt.'], ['Halt', '<b>✋</b> stoppt die Auswahl.']],
      both: [['Grafik', 'Auf dem Startbildschirm <b>Grafik niedrig</b> für ältere oder <b>Grafik hoch</b> für neuere Handys wählen. Ruckelt das Spiel, wieder auf niedrig stellen.'],
        ['Bauen', 'Unten ein Gebäude wählen, dann nahe deinen Gebäuden auf den Boden tippen. <b>🔨</b> öffnet das Menü, falls es versteckt ist.'],
        ['Truppen', 'Reiter für Infanterie und Panzer. Der Erz-LKW sammelt selbstständig und bringt Geld.'],
        ['Häuser', 'Infanterie wählen und ein Haus antippen. Zum Verlassen das Haus wählen, dann <b>🚪</b>.'],
        ['Nachschub', 'Bei begrenzter Munition die Truppen zu 🔫 und ➕ führen.'],
        ['Reparieren und speichern', '<b>🔧</b> repariert, <b>💲</b> verkauft ein Gebäude, <b>💾</b> speichert.'],
        ['Ziel', 'Der Auftrag steht oben links.']]
    },
    en: {
      title: 'How to play', open: 'How to play', close: 'Got it, start', back: 'Close', all: 'ALL', map: 'MAP', coffee: '☕ Buy me a coffee', hint: 'Low: older phones • High: newer phones', low: 'Low graphics', high: 'High graphics', reload: 'The game will reload. The current battle is stored in Auto-Save (SAVES tab).',
      touch: [['Select', 'Tap your soldier or vehicle. <b>ALL</b> selects the whole army, double tap selects all of that type on screen.'],
        ['Several', 'Hold your finger and drag a box, or tap <b>⬚</b> and drag.'],
        ['Move', 'With units selected, tap the ground.'], ['Attack', 'With units selected, tap an enemy.'],
        ['Camera', 'Drag to pan, pinch to zoom. <b>↻</b> rotates, <b>🏠</b> returns to base, tap the minimap to jump.'],
        ['Stop', '<b>✋</b> stops the selected units.']],
      mouse: [['Select', 'Click your soldier or vehicle. <b>ALL</b> selects the whole army.'], ['Several', 'Hold <b>Shift</b> and drag a box.'],
        ['Move and attack', 'Left or right click the ground or an enemy.'], ['Camera', 'Drag with the mouse or use WASD and arrows, wheel zooms.'], ['Stop', '<b>✋</b> stops the selected units.']],
      both: [['Graphics', 'On the start screen choose <b>Low graphics</b> for older phones or <b>High graphics</b> for newer ones. If the game stutters, go back to low.'],
        ['Build', 'Pick a building below, then tap the ground near your buildings. <b>🔨</b> opens the menu if hidden.'],
        ['Army', 'Use the infantry and armor tabs. The ore truck collects on its own and earns money.'],
        ['Houses', 'Select infantry and tap a house. To leave, select the house, then <b>🚪</b>.'],
        ['Supplies', 'When ammo is limited, lead your troops to 🔫 and ➕.'],
        ['Repair and save', '<b>🔧</b> repairs, <b>💲</b> sells a building, <b>💾</b> saves.'],
        ['Goal', 'Your objective is shown top left.']]
    }
  };
  const seen = () => { try { return localStorage.getItem(KEY) === '1'; } catch (_) { return false; } };
  const remember = () => { try { localStorage.setItem(KEY, '1'); } catch (_) {} };

  window.addEventListener('DOMContentLoaded', () => {
    const E = RTS.ENGINE_REF, I18N = RTS.I18N;
    const T = () => TXT[I18N.lang] || TXT.hr;
    const modal = document.createElement('div');
    modal.id = 'help-modal';
    modal.className = 'overlay hidden';
    document.body.appendChild(modal);
    let resume = false;

    const show = inGame => {
      const t = T(), rows = (matchMedia('(pointer: coarse)').matches ? t.touch : t.mouse).concat(t.both);
      modal.innerHTML = `<div class="modal-card help-card"><h2>${t.title}</h2><dl>${rows.map(r => `<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join('')}</dl>
        <div class="modal-actions"><button type="button" class="primary-btn help-close">${inGame ? t.close : t.back}</button></div></div>`;
      modal.classList.remove('hidden');
      modal.firstElementChild.scrollTop = 0;
      // Dok čitaš, igra stoji
      if (inGame && E && !E.paused) { E.paused = true; resume = true; }
    };
    modal.addEventListener('click', e => {
      if (!e.target.closest('.help-close')) return;
      modal.classList.add('hidden');
      remember();
      if (resume) { E.paused = false; resume = false; }
    });

    // Dobrovoljna donacija: na izborniku i u prozoru „O igri”
    const coffee = (parent, before) => {
      if (!parent) return;
      let a = parent.querySelector('.coffee-link');
      if (!a) {
        a = document.createElement('a');
        a.className = 'coffee-link';
        a.href = KOFI; a.target = '_blank'; a.rel = 'noopener noreferrer';
        parent.insertBefore(a, before || null);
      }
      a.textContent = T().coffee;
    };

    // Izbor grafike na početnom zaslonu
    const graphics = foot => {
      if (!RTS.GFX) return;
      let row = document.getElementById('gfx-choice');
      if (!row) {
        row = document.createElement('div');
        row.id = 'gfx-choice';
        row.className = 'btn-group';
        row.innerHTML = '<button type="button" class="seg-btn" data-gfx="low"></button><button type="button" class="seg-btn" data-gfx="high"></button>';
        row.addEventListener('click', e => {
          const b = e.target.closest('[data-gfx]');
          if (!b || b.dataset.gfx === RTS.GFX.quality) return;
          // running ostaje true i dok je otvoren izbornik usred bitke
          if (E && E.running && !E.endShown) {
            if (!confirm(T().reload)) return;
            E.saveToSlot('auto', true);
          }
          try { localStorage.setItem('rts_gfx', b.dataset.gfx); sessionStorage.setItem('rts_skip_intro', '1'); } catch (_) {}
          location.reload();
        });
        foot.after(row);
        const hint = document.createElement('div');
        hint.id = 'gfx-hint';
        row.after(hint);
      }
      document.getElementById('gfx-hint').textContent = T().hint;
      row.querySelectorAll('[data-gfx]').forEach(b => {
        b.textContent = T()[b.dataset.gfx];
        b.classList.toggle('active', b.dataset.gfx === RTS.GFX.quality);
      });
    };

    const labels = () => {
      const t = T();
      const all = document.getElementById('qc-all'); if (all) all.textContent = t.all;
      const map = document.querySelector('.tab-btn[data-tab="map"]'); if (map) map.textContent = t.map;
      const foot = document.querySelector('#main-menu .menu-header + .signature');
      if (!foot) return;
      let b = foot.querySelector('.help-link');
      if (!b) {
        b = document.createElement('button');
        b.type = 'button';
        b.className = 'about-link help-link';
        b.addEventListener('click', () => show(false));
        foot.append(' · ', b);
      }
      b.textContent = t.open;
      coffee(foot);
      graphics(foot);
    };
    // author.js na promjenu jezika ponovno iscrta potpis, zato natpise postavljamo nakon njega
    document.querySelectorAll('.lang-btn').forEach(b => b.addEventListener('click', () => setTimeout(labels, 0)));
    labels();

    if (E) {
      const finalize = E._finalizeStart;
      E._finalizeStart = function () {
        const r = finalize.apply(this, arguments);
        if (!seen()) show(true);
        return r;
      };
    }
  });
})();
