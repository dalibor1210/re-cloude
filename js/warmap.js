// Domovinski rat — 3D RTS. © 2026 Dalibor Grakalic. Sva prava pridržana. Vidi LICENSE.
// Karta napretka: Hrvatska na kojoj se vidi što je u igri dovršeno i oslobođeno
(() => {
  const K = 100, COS = 0.707;
  const P = (lon, lat) => [((lon - 13.35) * COS * K).toFixed(1), ((46.65 - lat) * K).toFixed(1)];
  const path = pts => 'M' + pts.map(p => P(p[0], p[1]).join(' ')).join('L') + 'Z';

  // Pojednostavljeni obris (zemljopisna dužina, širina)
  const LAND = [
    [[13.6,45.48],[13.9,45.43],[14.15,45.47],[14.4,45.47],[14.57,45.67],[14.9,45.48],[15.3,45.45],[15.35,45.7],[15.65,45.86],[15.7,46.2],[16.05,46.35],[16.3,46.39],[16.35,46.55],[16.6,46.48],[16.87,46.35],[17.3,45.97],[17.7,45.93],[18.1,45.78],[18.45,45.76],[18.82,45.91],[18.9,45.57],[19.1,45.52],[19.0,45.37],[19.43,45.2],[19.13,45.13],[19.0,44.86],[18.75,45.05],[18.2,45.08],[17.85,45.05],[17.45,45.13],[16.95,45.24],[16.53,45.22],[16.3,45.0],[15.95,45.22],[15.76,45.17],[15.79,44.72],[16.12,44.52],[16.2,44.2],[16.45,44.02],[16.9,43.75],[17.3,43.45],[17.65,43.17],[17.58,42.95],[17.45,43.0],[17.0,43.3],[16.6,43.45],[16.45,43.51],[15.95,43.52],[15.9,43.75],[15.6,43.9],[15.2,44.1],[15.12,44.27],[15.55,44.27],[15.1,44.55],[14.9,45.0],[14.55,45.3],[14.3,45.35],[14.2,45.15],[13.95,44.8],[13.65,45.05],[13.55,45.3]],
    [[17.7,42.93],[17.85,42.82],[18.1,42.65],[18.4,42.48],[18.54,42.42],[18.45,42.58],[18.2,42.73],[17.95,42.87],[17.72,43.0]],
    [[17.65,42.9],[17.05,43.02],[17.02,42.97],[17.35,42.8],[17.65,42.78]],
    [[14.45,45.2],[14.75,45.05],[14.6,44.93],[14.45,45.05]], [[14.3,45.15],[14.45,44.95],[14.47,44.6],[14.35,44.75]],
    [[16.4,43.37],[16.9,43.33],[16.85,43.27],[16.45,43.3]], [[16.38,43.2],[16.75,43.13],[17.2,43.12],[16.7,43.1],[16.4,43.15]],
    [[16.65,42.98],[17.18,42.93],[17.1,42.88],[16.7,42.9]]
  ];

  // Približna okupirana područja i operacija koja ih u igri oslobađa (0 = cijela kampanja)
  const ZONES = [
    { op: 6, pts: [[17.0,45.4],[17.2,45.75],[17.65,45.65],[17.75,45.42],[17.35,45.38]] },
    { op: 12, pts: [[16.85,45.15],[16.9,45.42],[17.35,45.4],[17.45,45.1]] },
    { op: 14, pts: [[15.3,45.2],[15.6,45.4],[16.0,45.3],[16.45,45.42],[16.8,45.3],[16.7,45.0],[15.6,44.9]] },
    { op: 14, pts: [[15.35,44.9],[15.95,45.0],[16.2,44.5],[16.0,44.3],[15.65,44.35],[15.3,44.65]] },
    { op: 14, pts: [[15.65,44.3],[16.3,44.35],[16.55,44.0],[16.2,43.9],[15.75,44.0]] },
    { op: 10, pts: [[15.38,44.55],[15.62,44.55],[15.68,44.38],[15.42,44.38]] },
    { op: 9, pts: [[15.3,44.3],[15.65,44.32],[15.75,44.05],[15.5,44.08]] },
    { op: 7, pts: [[15.85,43.93],[16.15,43.95],[16.2,43.78],[15.9,43.75]] },
    { op: 8, pts: [[17.75,43.0],[18.6,42.6],[18.5,42.38],[18.1,42.55],[17.8,42.85]] },
    { op: 0, pts: [[18.5,45.95],[19.0,45.95],[19.5,45.2],[19.1,45.0],[18.8,45.15],[18.85,45.5],[18.55,45.65]] }
  ];
  // Položaji oznaka operacija (malo razmaknuti da se ne preklapaju)
  const PINS = [[15.6,44.88],[19.22,45.5],[16.6,45.92],[19.08,45.24],[18.0,42.62],[17.3,45.66],[15.98,43.73],[18.4,42.85],[14.8,43.88],[14.6,44.4],[16.95,43.85],[17.05,45.24],[16.6,44.14],[16.18,44.04],[16.85,44.55]];
  const CITIES = [['Zagreb',15.98,45.81],['Osijek',18.69,45.55,-34,-6],['Rijeka',14.44,45.33],['Zadar',15.23,44.12],['Split',16.44,43.51]];

  // Oznake pomaknute od mjesta operacije dobivaju crtu do njega
  const LEADS = { 9: [15.5,44.17], 10: [15.52,44.46] };

  // Nazivi područja, istim redom kao ZONES
  const NAMES = [
    ['Bilogora i Papuk', 'Bilogora und Papuk', 'Bilogora and Papuk'],
    ['Zapadna Slavonija', 'Westslawonien', 'Western Slavonia'],
    ['Banovina i Kordun', 'Banovina und Kordun', 'Banovina and Kordun'],
    ['Lika', 'Lika', 'Lika'],
    ['Knin i sjeverna Dalmacija', 'Knin und Norddalmatien', 'Knin and northern Dalmatia'],
    ['Medački džep', 'Kessel von Medak', 'Medak Pocket'],
    ['Zadarsko zaleđe', 'Hinterland von Zadar', 'Zadar hinterland'],
    ['Miljevački plato', 'Miljevci-Plateau', 'Miljevci plateau'],
    ['Dubrovačko zaleđe', 'Hinterland von Dubrovnik', 'Dubrovnik hinterland'],
    ['Hrvatsko Podunavlje', 'Kroatisches Donaugebiet', 'Croatian Danube region']
  ];
  // Operacije koje na karti ne mijenjaju područje
  const DEEDS = {
    1: ['Plitvice – prvi sukob Domovinskog rata', 'Plitvice – der erste Zusammenstoß des Krieges', 'Plitvice – the first clash of the war'],
    2: ['Borovo Selo – operacija dovršena', 'Borovo Selo – Operation abgeschlossen', 'Borovo Selo – operation completed'],
    3: ['Vojarne zauzete – stiglo je oružje', 'Kasernen eingenommen – Waffen für die Verteidigung', 'Barracks taken – weapons for the defence'],
    4: ['Vukovar – 87 dana otpora', 'Vukovar – 87 Tage Widerstand', 'Vukovar – 87 days of resistance'],
    5: ['Dubrovnik se nije predao', 'Dubrovnik hat sich nicht ergeben', 'Dubrovnik did not surrender'],
    11: ['Otvoren put prema Kninu', 'Der Weg nach Knin ist offen', 'The way to Knin is open'],
    13: ['Knin je u poluokruženju', 'Knin ist halb eingeschlossen', 'Knin is half encircled'],
    15: ['Napredovanje u zapadnoj Bosni', 'Vormarsch in Westbosnien', 'Advance in western Bosnia']
  };
  const RV = {
    hr: { title: 'Operacija {n} dovršena', freed: 'Oslobođeno', next: 'Slijedi', go: 'Na operaciju {n} ▶', end: 'Natrag na kartu ▶', again: '↻ Ponovi', show: '🗺️ Pokaži kartu', hint: 'Dodirni područje ili broj za više.' },
    de: { title: 'Operation {n} abgeschlossen', freed: 'Befreit', next: 'Als Nächstes', go: 'Zu Operation {n} ▶', end: 'Zurück zur Karte ▶', again: '↻ Nochmal', show: '🗺️ Karte zeigen', hint: 'Tippe auf ein Gebiet oder eine Zahl.' },
    en: { title: 'Operation {n} completed', freed: 'Liberated', next: 'Next up', go: 'To operation {n} ▶', end: 'Back to the map ▶', again: '↻ Replay', show: '🗺️ Show map', hint: 'Tap an area or a number for more.' }
  };

  const TXT = {
    hr: { tab: 'KARTA', done: 'misija', stars: 'zvjezdica', medals: 'medalja', open: '▶ Otvori misije', freed: 'Oslobođeno', held: 'Okupirano', fin: 'Dovršeno', todo: 'Nedovršeno', next: 'Sljedeća', note: 'Karta i područja su pojednostavljeni. Boje prikazuju tvoj napredak u igri. Podunavlje je vraćeno mirnim putem – poplavi kad dovršiš sve operacije.', all: 'Cijela kampanja je dovršena. Slava braniteljima!' },
    de: { tab: 'KARTE', done: 'Missionen', stars: 'Sterne', medals: 'Medaillen', open: '▶ Missionen öffnen', freed: 'Befreit', held: 'Besetzt', fin: 'Abgeschlossen', todo: 'Offen', next: 'Als Nächstes', note: 'Karte und Gebiete sind vereinfacht. Die Farben zeigen deinen Spielfortschritt. Das Donaugebiet wurde friedlich wiedereingegliedert – es wird blau, wenn alle Operationen abgeschlossen sind.', all: 'Die gesamte Kampagne ist abgeschlossen. Ehre den Verteidigern!' },
    en: { tab: 'MAP', done: 'missions', stars: 'stars', medals: 'medals', open: '▶ Open missions', freed: 'Liberated', held: 'Occupied', fin: 'Completed', todo: 'Unfinished', next: 'Next', note: 'Map and areas are simplified. Colours show your progress in the game. The Danube region was reintegrated peacefully – it turns blue once all operations are completed.', all: 'The whole campaign is complete. Honour to the defenders!' }
  };

  window.addEventListener('DOMContentLoaded', () => {
    const E = window.RTS.ENGINE_REF, I18N = window.RTS.I18N, M = window.RTS.MISSIONS;
    const box = document.getElementById('war-map');
    if (!E || !box) return;
    let selected = null;

    const stats = () => {
      const prog = E.getProgress(), medals = E._getMedals();
      return M.MAIN_MISSIONS.map((mm, i) => {
        const subs = M.ALL.filter(m => m.mainIndex === i + 1);
        return {
          mm, n: i + 1, total: subs.length,
          done: subs.filter(m => prog[m.id] > 0).length,
          stars: subs.reduce((a, m) => a + (prog[m.id] || 0), 0),
          medals: subs.filter(m => medals[m.id]).length
        };
      });
    };

    const mapSVG = (clip, isFree, pinClass, ops, lang) => {
      const land = LAND.map(path).join('');
      const zones = ZONES.map((z, i) => `<path class="wm-zone ${isFree(z) ? 'free' : 'held'}" data-op="${z.op}" data-z="${i}" d="${path(z.pts)}"/>`).join('');
      const cities = CITIES.map(c => {
        const [x, y] = P(c[1], c[2]);
        return `<circle class="wm-city" cx="${x}" cy="${y}" r="2.5"/><text class="wm-label" x="${+x + (c[3] ?? 5)}" y="${+y + (c[4] ?? 3.5)}">${c[0]}</text>`;
      }).join('');
      const pins = ops.map((o, i) => {
        const [x, y] = P(PINS[i][0], PINS[i][1]);
        return `<g class="wm-pin ${pinClass(o)}" data-op="${o.n}" role="button" aria-label="${o.mm.title[lang]}">
          <circle class="wm-hit" cx="${x}" cy="${y}" r="17"/><circle class="wm-dot" cx="${x}" cy="${y}" r="12"/>
          <text x="${x}" y="${+y + 4}">${o.n}</text></g>`;
      }).join('');
      const leads = Object.entries(LEADS).map(([n, t]) => `<path class="wm-lead" d="M${P(...PINS[n - 1]).join(' ')}L${P(...t).join(' ')}"/>`).join('');
      return `<svg viewBox="0 0 445 440" class="wm-svg">
          <defs><clipPath id="${clip}"><path d="${land}"/></clipPath></defs>
          <path class="wm-land" d="${land}"/>
          <g clip-path="url(#${clip})">${zones}</g>
          <path class="wm-border" d="${land}"/>
          ${leads}
          <text class="wm-abroad" x="${P(17.35, 44.3)[0]}" y="${P(17.35, 44.3)[1]}">BiH</text>
          <g class="wm-fx"></g>
          ${cities}${pins}</svg>`;
    };

    // ---------- Prikaz nakon dovršene operacije ----------
    const overlay = document.createElement('div');
    overlay.id = 'wm-reveal';
    overlay.className = 'overlay hidden';
    document.body.appendChild(overlay);
    let timers = [], frame = 0;
    const stop = () => { timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(frame); };
    const later = (ms, fn) => timers.push(setTimeout(fn, ms));

    const zoom = (svg, to, ms) => {
      const from = svg.getAttribute('viewBox').split(' ').map(Number), t0 = performance.now();
      cancelAnimationFrame(frame);
      const tick = now => {
        const k = Math.min(1, (now - t0) / ms), e = k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k);
        svg.setAttribute('viewBox', from.map((v, i) => (v + (to[i] - v) * e).toFixed(1)).join(' '));
        if (k < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };

    const ring = (svg, x, y, color) => {
      svg.querySelector('.wm-fx').insertAdjacentHTML('beforeend',
        `<circle cx="${x}" cy="${y}" r="12" fill="none" stroke="${color}" stroke-width="3" opacity="0">
          <animate attributeName="r" values="12;48" dur="1.3s" begin="indefinite" repeatCount="3"/>
          <animate attributeName="opacity" values="1;0" dur="1.3s" begin="indefinite" repeatCount="3"/></circle>`);
      svg.querySelector('.wm-fx').lastElementChild.querySelectorAll('animate').forEach(a => a.beginElement());
    };

    const where = (target, box2, ops, lang) => {
      const out = box2.querySelector('.wm-where');
      const zone = target.closest('.wm-zone'), pin = target.closest('.wm-pin');
      if (!out || (!zone && !pin)) return;
      const i = ['hr', 'de', 'en'].indexOf(lang);
      const n = pin ? +pin.dataset.op : +zone.dataset.op;
      const title = n ? `${n}. ${ops[n - 1].mm.title[lang] || ops[n - 1].mm.title.hr}` : '';
      const name = zone ? NAMES[+zone.dataset.z][i] : '';
      out.textContent = [name, title].filter(Boolean).join(' · ');
    };

    const reveal = (n, onDone) => {
      stop();
      const lang = TXT[I18N.lang] ? I18N.lang : 'hr', i = ['hr', 'de', 'en'].indexOf(lang), T = TXT[lang], V = RV[lang];
      const ops = stats(), complete = o => o.done === o.total, all = ops.every(complete);
      const op = ops[n - 1];
      const next = ops.slice(n).find(o => !complete(o)) || ops.find(o => !complete(o));
      const mine = ZONES.map((z, k) => ({ z, k })).filter(({ z }) => z.op === n || (all && z.op === 0));
      const names = mine.map(({ k }) => NAMES[k][i]);
      const deed = [names.length ? `${V.freed}: ${names.join(', ')}` : '', DEEDS[n]?.[i] || ''].filter(Boolean).join(' · ');
      // Početno stanje: onako kako je karta izgledala prije ove operacije
      const wasFree = z => z.op !== n && (z.op ? complete(ops[z.op - 1]) : false);
      overlay.innerHTML = `<div class="modal-card center wm-card">
          <h2>${V.title.replace('{n}', n)}</h2>
          <div class="wm-name">${op.mm.title[lang] || op.mm.title.hr}</div>
          ${mapSVG('wm-clip2', wasFree, o => o.n === n ? 'next sel' : (complete(o) ? 'fin' : 'todo'), ops, lang)}
          <div class="wm-deed">${deed}</div>
          <div class="wm-after">${all ? T.all : (next ? `${V.next}: <b>${next.n}. ${next.mm.title[lang] || next.mm.title.hr}</b>` : '')}</div>
          <div class="wm-where" aria-live="polite">${V.hint}</div>
          <div class="signature">© 2026 Dalibor Grakalic</div>
          <div class="modal-actions">
            <button type="button" class="sec-btn wm-again">${V.again}</button>
            <button type="button" class="primary-btn wm-go">${next ? V.go.replace('{n}', next.n) : V.end}</button>
          </div>
        </div>`;
      overlay.classList.remove('hidden');
      overlay.firstElementChild.scrollTop = 0;
      overlay.onclick = e => {
        if (e.target.closest('.wm-go')) { stop(); overlay.classList.add('hidden'); onDone(next ? next.n : 0); return; }
        if (e.target.closest('.wm-again')) { reveal(n, onDone); return; }
        where(e.target, overlay, ops, lang);
      };

      const svg = overlay.querySelector('.wm-svg');
      const pin = svg.querySelector(`.wm-pin[data-op="${n}"]`);
      const [x, y] = P(...PINS[n - 1]).map(Number);
      // Uvećaj prema mjestu operacije i njezinim područjima
      const pts = [[x, y], ...ZONES.filter(z => z.op === n).flatMap(z => z.pts.map(p => P(p[0], p[1]).map(Number)))];
      const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
      const size = Math.min(440, Math.max(170, 1.5 * Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys))));
      const cx = (Math.max(...xs) + Math.min(...xs)) / 2, cy = (Math.max(...ys) + Math.min(...ys)) / 2;

      later(500, () => zoom(svg, [cx - size / 2, cy - size / 2, size, size], 1100));
      later(1800, () => {
        mine.forEach(({ k }) => svg.querySelector(`.wm-zone[data-z="${k}"]`).classList.replace('held', 'free'));
        mine.forEach(({ k }) => svg.querySelector(`.wm-zone[data-z="${k}"]`).classList.add('flash'));
        pin.setAttribute('class', 'wm-pin fin sel');
        ring(svg, x, y, '#ffe27a');
        overlay.querySelector('.wm-deed').classList.add('on');
        window.RTS.AUDIO?.playSfx('promote');
      });
      later(4200, () => zoom(svg, [0, 0, 445, 440], 1100));
      later(5400, () => {
        overlay.querySelector('.wm-after').classList.add('on');
        if (!next) return;
        const [nx, ny] = P(...PINS[next.n - 1]).map(Number);
        const d = Math.hypot(nx - x, ny - y) || 1, ux = (nx - x) / d, uy = (ny - y) / d;
        const ax = x + ux * 15, ay = y + uy * 15, bx = nx - ux * 17, by = ny - uy * 17;
        if (d > 34) svg.querySelector('.wm-fx').innerHTML =
          `<path class="wm-arrow" d="M${ax} ${ay}L${bx} ${by}" pathLength="1"/>
           <path class="wm-head" d="M${bx + ux * 5} ${by + uy * 5}L${bx - ux * 5 - uy * 5} ${by - uy * 5 + ux * 5}L${bx - ux * 5 + uy * 5} ${by - uy * 5 - ux * 5}Z"/>`;
        svg.querySelector(`.wm-pin[data-op="${next.n}"]`).setAttribute('class', 'wm-pin next');
        ring(svg, nx, ny, '#ff6b5a');
      });
    };

    // Kad je operacija dovršena, „Sljedeća misija” najprije pokazuje kartu
    const nextBtn = document.getElementById('btn-end-next');
    let pending = 0;
    const opDone = n => { const o = stats()[n - 1]; return o.done === o.total; };
    const finish = E._finishBattle;
    E._finishBattle = function (victory) {
      const m = this.mode === 'campaign' ? this.mission : null;
      const before = m ? opDone(m.mainIndex) : false;
      finish.call(this, victory);
      pending = victory && m && this.endShown && opDone(m.mainIndex) && (!before || m.subIndex === 5) ? m.mainIndex : 0;
      const lang = TXT[I18N.lang] ? I18N.lang : 'hr';
      nextBtn.textContent = pending ? RV[lang].show : I18N.t('btnNextMission');
    };
    nextBtn.addEventListener('click', e => {
      if (!pending) return;
      e.stopImmediatePropagation();
      const n = pending;
      pending = 0;
      E.returnToMenu();
      document.getElementById('end-modal').classList.add('hidden');
      reveal(n, nextOp => {
        if (!nextOp) { document.querySelector('.tab-btn[data-tab="map"]').click(); return; }
        const todo = M.ALL.find(x => x.mainIndex === nextOp && !(E.getProgress()[x.id] > 0));
        if (!todo) return;
        document.querySelector('.tab-btn[data-tab="campaign"]').click();
        E.openBriefing(todo);
      });
    }, true);

    const render = () => {
      const lang = TXT[I18N.lang] ? I18N.lang : 'hr', T = TXT[lang];
      const tab = document.querySelector('.tab-btn[data-tab="map"]');
      if (tab) tab.textContent = T.tab;
      const ops = stats();
      const complete = o => o.done === o.total;
      const all = ops.every(complete);
      const next = ops.find(o => !complete(o));
      if (!selected) selected = (next || ops[0]).n;
      const sum = k => ops.reduce((a, o) => a + o[k], 0);
      const o = ops[selected - 1];
      box.innerHTML = `
        <div class="wm-total"><b>${sum('done')}/${sum('total')}</b> ${T.done} · <b>${sum('stars')}</b> ⭐ · <b>${sum('medals')}</b> 🎖️
          <div class="wm-bar"><i style="width:${100 * sum('done') / sum('total')}%"></i></div></div>
        ${all ? `<div class="wm-all">${T.all}</div>` : ''}
        ${mapSVG('wm-clip', z => (z.op ? complete(ops[z.op - 1]) : all), o => (complete(o) ? 'fin' : (o === next ? 'next' : (o.done ? 'part' : 'todo'))) + (o.n === selected ? ' sel' : ''), ops, lang)}
        <div class="wm-where" aria-live="polite"></div>
        <div class="wm-legend"><span><i class="held"></i>${T.held}</span><span><i class="free"></i>${T.freed}</span><span><i class="next"></i>${T.next}</span><span><i class="fin"></i>${T.fin}</span></div>
        <div class="wm-info">
          <small>${o.mm.year}. · ${o === next ? T.next : (complete(o) ? T.fin : T.todo)}</small>
          <strong>${o.n}. ${o.mm.title[lang] || o.mm.title.hr}</strong>
          <span>${o.done}/${o.total} ${T.done} · ${o.stars}/${o.total * 3} ⭐ · ${o.medals}/${o.total} 🎖️</span>
          <button type="button" class="primary-btn compact-btn wm-open">${T.open}</button>
        </div>
        <p class="wm-note">${T.note}</p>`;
    };

    box.addEventListener('click', e => {
      where(e.target, box, stats(), TXT[I18N.lang] ? I18N.lang : 'hr');
      const pin = e.target.closest('.wm-pin');
      if (pin) {
        selected = +pin.dataset.op;
        window.RTS.AUDIO?.playSfx('click');
        render();
        box.querySelector('.wm-info').scrollIntoView({ block: 'nearest' });
        return;
      }
      if (e.target.closest('.wm-open')) {
        const mm = M.MAIN_MISSIONS[selected - 1];
        E.expandedOps[mm.code] = true;
        E.renderMissionList();
        document.querySelector('.tab-btn[data-tab="campaign"]').click();
        document.querySelectorAll('#mission-list .op-folder')[selected - 1]?.scrollIntoView({ block: 'start' });
      }
    });

    // Lista misija se iscrtava nakon svake promjene napretka ili jezika
    const renderList = E.renderMissionList;
    E.renderMissionList = function () {
      renderList.call(this);
      render();
    };
    // Pri otvaranju karte predloži sljedeću operaciju
    document.querySelector('.tab-btn[data-tab="map"]')?.addEventListener('click', () => { selected = null; render(); });
    render();
  });
})();
