// Domovinski rat — 3D RTS. © 2026 Dalibor Grakalic. Sva prava pridržana. Vidi LICENSE.
// Potpis autora i uvodni zaslon
(() => {
  const AUTHOR = 'Dalibor Grakalic';
  const TXT = {
    hr: { note: 'Ovo je igra, a ne udžbenik povijesti ni politička poruka. Inspirirana je stvarnim događajima, pojednostavljenima radi igranja. Nije joj cilj vrijeđati ni poticati mržnju prema bilo kojem narodu ili osobi.' },
    de: { note: 'Dies ist ein Spiel, kein Geschichtsbuch und keine politische Botschaft. Es ist von wahren Ereignissen inspiriert, die für das Spiel vereinfacht wurden. Es soll niemanden beleidigen und keinen Hass gegen Völker oder Personen schüren.' },
    en: { note: 'This is a game, not a history book or a political statement. It is inspired by real events, simplified for gameplay. It is not meant to offend anyone or to incite hatred against any people or person.' }
  };
  window.addEventListener('DOMContentLoaded', () => {
    const I18N = window.RTS.I18N;
    const card = document.querySelector('#main-menu .menu-card');
    if (!card) return;
    const foot = document.createElement('div');
    foot.className = 'signature';
    // odmah ispod naslova, da se autor vidi bez pomicanja
    const header = card.querySelector('.menu-header');
    header.after(foot);
    const end = document.createElement('div');
    end.className = 'signature';
    end.textContent = `© 2026 ${AUTHOR}`;
    document.querySelector('#end-modal .modal-card')?.appendChild(end);
    const render = () => { foot.innerHTML = `© 2026 <b>${AUTHOR}</b>`; };
    // Promjena jezika
    document.querySelectorAll('.lang-btn').forEach(b => b.addEventListener('click', render));
    render();

    // Uvodni zaslon pri pokretanju: zatvara se sam nakon 8 sekundi ili dodirom
    // Nakon promjene grafike stranica se učita ponovno, tada se uvod preskače
    try { if (sessionStorage.getItem('rts_skip_intro')) { sessionStorage.removeItem('rts_skip_intro'); return; } } catch (_) {}
    const intro = document.createElement('div');
    intro.id = 'intro-screen';
    intro.className = 'overlay';
    intro.innerHTML = `<div class="modal-card center">
      <h2>DOMOVINSKI RAT</h2>
      <p class="about-by"><b>${AUTHOR}</b></p>
      ${['hr', 'de', 'en'].map(l => `<div class="intro-lang" lang="${l}"><p class="about-note">${TXT[l].note}</p></div>`).join('')}
      <div class="intro-bar"><i></i></div>
    </div>`;
    document.body.appendChild(intro);
    const done = () => intro.remove();
    intro.addEventListener('click', done);
    setTimeout(done, 8000);
  });
})();
