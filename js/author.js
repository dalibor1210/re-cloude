// Domovinski rat — 3D RTS. © 2026 Dalibor Grakalic. Sva prava pridržana. Vidi LICENSE.
// Potpis autora i zaslon „O igri”
(() => {
  const AUTHOR = 'Dalibor Grakalic';
  const TXT = {
    hr: { about: 'O igri', by: 'Autor igre', ded: 'Posvećeno hrvatskim braniteljima i svim žrtvama Domovinskog rata.', note: 'Ovo je igra, a ne udžbenik povijesti ni politička poruka. Inspirirana je stvarnim događajima, pojednostavljenima radi igranja. Nije joj cilj vrijeđati ni poticati mržnju prema bilo kojem narodu ili osobi.', rights: 'Sva prava pridržana. Kopiranje i ponovno objavljivanje nije dopušteno bez pisanog dopuštenja autora.', close: 'Zatvori' },
    de: { about: 'Über das Spiel', by: 'Autor des Spiels', ded: 'Den kroatischen Verteidigern und allen Opfern des Heimatkrieges gewidmet.', note: 'Dies ist ein Spiel, kein Geschichtsbuch und keine politische Botschaft. Es ist von wahren Ereignissen inspiriert, die für das Spiel vereinfacht wurden. Es soll niemanden beleidigen und keinen Hass gegen Völker oder Personen schüren.', rights: 'Alle Rechte vorbehalten. Kopieren und erneutes Veröffentlichen ist ohne schriftliche Erlaubnis des Autors nicht gestattet.', close: 'Schließen' },
    en: { about: 'About', by: 'Game by', ded: 'Dedicated to the Croatian defenders and to all victims of the Homeland War.', note: 'This is a game, not a history book or a political statement. It is inspired by real events, simplified for gameplay. It is not meant to offend anyone or to incite hatred against any people or person.', rights: 'All rights reserved. Copying or republishing is not allowed without the author’s written permission.', close: 'Close' }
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
    const about = document.createElement('div');
    about.id = 'about-modal';
    about.className = 'overlay hidden';
    document.body.appendChild(about);

    const render = () => {
      const T = TXT[I18N.lang] || TXT.hr;
      foot.innerHTML = `© 2026 <b>${AUTHOR}</b> · <button type="button" class="about-link">${T.about}</button>`;
      about.innerHTML = `<div class="modal-card center">
        <h2>DOMOVINSKI RAT</h2>
        <p class="about-by">${T.by}<br><b>${AUTHOR}</b></p>
        <p>${T.ded}</p>
        <p class="about-note">${T.note}</p>
        <p class="about-rights">© 2026 ${AUTHOR}. ${T.rights}</p>
        <div class="modal-actions"><button type="button" class="primary-btn about-close">${T.close}</button></div>
      </div>`;
    };
    foot.addEventListener('click', e => { if (e.target.closest('.about-link')) about.classList.remove('hidden'); });
    about.addEventListener('click', e => { if (e.target === about || e.target.closest('.about-close')) about.classList.add('hidden'); });
    // Promjena jezika
    document.querySelectorAll('.lang-btn').forEach(b => b.addEventListener('click', render));
    render();

    // Uvodni zaslon pri pokretanju: zatvara se sam nakon 8 sekundi ili dodirom
    const intro = document.createElement('div');
    intro.id = 'intro-screen';
    intro.className = 'overlay';
    intro.innerHTML = `<div class="modal-card center">
      <h2>DOMOVINSKI RAT</h2>
      <p class="about-by"><b>${AUTHOR}</b></p>
      ${['hr', 'de', 'en'].map(l => `<div class="intro-lang" lang="${l}"><p>${TXT[l].ded}</p><p class="about-note">${TXT[l].note}</p></div>`).join('')}
      <div class="intro-bar"><i></i></div>
    </div>`;
    document.body.appendChild(intro);
    const done = () => intro.remove();
    intro.addEventListener('click', done);
    setTimeout(done, 8000);
  });
})();
