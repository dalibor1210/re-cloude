// Domovinski rat — 3D RTS. © 2026 Dalibor Grakalic. Sva prava pridržana. Vidi LICENSE.
// Povijesne kartice uz operacije i vukovarski epilog
(() => {
  const OPS = {
    1: ['Uskrs, 31. ožujka 1991. Hrvatska policija na Plitvicama se sukobila s pobunjenim Srbima. Poginuo je redarstvenik Josip Jović, prvi hrvatski branitelj pao u Domovinskom ratu.',
        'Ostern, 31. März 1991. In Plitvice stieß die kroatische Polizei mit aufständischen Serben zusammen. Der Polizist Josip Jović fiel als erster kroatischer Verteidiger des Krieges.',
        'Easter, 31 March 1991. Croatian police clashed with rebel Serbs at Plitvice. Officer Josip Jović became the first Croatian defender killed in the war.'],
    2: ['2. svibnja 1991. hrvatski redarstvenici upali su u zasjedu u Borovu Selu kod Vukovara. Ubijeno ih je dvanaest, a više od dvadeset ranjeno.',
        'Am 2. Mai 1991 gerieten kroatische Polizisten in Borovo Selo bei Vukovar in einen Hinterhalt. Zwölf wurden getötet, mehr als zwanzig verwundet.',
        'On 2 May 1991 Croatian police were ambushed in Borovo Selo near Vukovar. Twelve were killed and more than twenty wounded.'],
    3: ['U rujnu 1991. počela je blokada vojarni JNA. Zauzimanjem vojarni i skladišta hrvatske su snage do kraja godine došle do prijeko potrebnog oružja.',
        'Im September 1991 begann die Blockade der JNA-Kasernen. Mit den eroberten Depots kamen die kroatischen Kräfte bis Jahresende an dringend benötigte Waffen.',
        'In September 1991 the blockade of JNA barracks began. By the end of the year the captured depots gave Croatian forces badly needed weapons.'],
    4: ['Vukovar se branio 87 dana, od 25. kolovoza do 18. studenoga 1991. Oko 1.800 branitelja zadržavalo je višestruko jačeg napadača i dalo Hrvatskoj dragocjeno vrijeme.',
        'Vukovar hielt 87 Tage stand, vom 25. August bis 18. November 1991. Rund 1.800 Verteidiger banden einen weit überlegenen Angreifer und verschafften Kroatien wertvolle Zeit.',
        'Vukovar held out for 87 days, from 25 August to 18 November 1991. About 1,800 defenders tied down a far stronger attacker and won Croatia precious time.'],
    5: ['Opsada Dubrovnika počela je 1. listopada 1991. U najžešćem napadu 6. prosinca granatirana je stara gradska jezgra, a branitelji su obranili tvrđavu Imperial na Srđu.',
        'Die Belagerung Dubrovniks begann am 1. Oktober 1991. Beim schwersten Angriff am 6. Dezember wurde die Altstadt beschossen; die Verteidiger hielten das Fort Imperial auf dem Srđ.',
        'The siege of Dubrovnik began on 1 October 1991. In the heaviest attack on 6 December the Old Town was shelled, while defenders held Fort Imperial on Mount Srđ.'],
    6: ['Operacije Otkos 10 (31. listopada – 4. studenoga 1991.) i Orkan 91 (do 3. siječnja 1992.) oslobodile su velik dio Bilogore i zapadne Slavonije.',
        'Die Operationen Otkos 10 (31. Oktober – 4. November 1991) und Orkan 91 (bis 3. Januar 1992) befreiten große Teile der Bilogora und Westslawoniens.',
        'Operations Otkos 10 (31 October – 4 November 1991) and Orkan 91 (until 3 January 1992) liberated large parts of Bilogora and western Slavonia.'],
    7: ['21. i 22. lipnja 1992. hrvatske su snage oslobodile Miljevački plato između Krke i Čikole, kod Drniša.',
        'Am 21. und 22. Juni 1992 befreiten kroatische Kräfte das Miljevci-Plateau zwischen Krka und Čikola bei Drniš.',
        'On 21–22 June 1992 Croatian forces liberated the Miljevci plateau between the Krka and Čikola rivers near Drniš.'],
    8: ['Tijekom 1992. Hrvatska vojska probila je opsadu i oslobodila dubrovačko zaleđe. Opsada grada skinuta je krajem svibnja, a u listopadu se JNA povukla s Prevlake.',
        '1992 durchbrach die kroatische Armee die Belagerung und befreite das Hinterland Dubrovniks. Die Belagerung endete Ende Mai; im Oktober zog die JNA von Prevlaka ab.',
        'In 1992 the Croatian Army broke the siege and freed Dubrovnik’s hinterland. The siege ended in late May, and in October the JNA withdrew from Prevlaka.'],
    9: ['22. siječnja 1993. počela je operacija Maslenica kod Zadra. Cilj je bio ponovno povezati sjever i jug Hrvatske; postignut je uz teške gubitke.',
        'Am 22. Januar 1993 begann die Operation Maslenica bei Zadar, um Nord- und Südkroatien wieder zu verbinden. Das Ziel wurde unter schweren Verlusten erreicht.',
        'On 22 January 1993 Operation Maslenica began near Zadar to reconnect northern and southern Croatia. It succeeded, at a heavy cost.'],
    10: ['Od 9. do 17. rujna 1993. trajala je akcija u Medačkom džepu kod Gospića. Počinjeni su i zločini nad srpskim civilima, zbog čega je hrvatski sud osudio generala Mirka Norca.',
         'Vom 9. bis 17. September 1993 lief die Aktion im Kessel von Medak bei Gospić. Dabei kam es auch zu Verbrechen an serbischen Zivilisten; ein kroatisches Gericht verurteilte General Mirko Norac.',
         'The Medak Pocket action near Gospić ran from 9 to 17 September 1993. Crimes against Serb civilians were also committed, for which a Croatian court convicted General Mirko Norac.'],
    11: ['Operacija Zima ’94 (29. studenoga – 24. prosinca 1994.) vođena je u dubokom snijegu na Dinari i Livanjskom polju i otvorila je put prema Kninu.',
         'Die Operation Winter ’94 (29. November – 24. Dezember 1994) wurde in tiefem Schnee an der Dinara und im Livno-Feld geführt und öffnete den Weg nach Knin.',
         'Operation Winter ’94 (29 November – 24 December 1994) was fought in deep snow on the Dinara and Livno field and opened the way towards Knin.'],
    12: ['Operacija Bljesak (1.–3. svibnja 1995.) oslobodila je zapadnu Slavoniju. Stradali su i civili, među njima i u raketiranju Zagreba kojim je odgovoreno na operaciju.',
         'Die Operation Blitz (1.–3. Mai 1995) befreite Westslawonien. Auch Zivilisten kamen ums Leben, darunter beim Raketenbeschuss Zagrebs als Vergeltung.',
         'Operation Flash (1–3 May 1995) liberated western Slavonia. Civilians also died, some in the rocket attacks on Zagreb launched in retaliation.'],
    13: ['Operacija Ljeto ’95 (25.–30. srpnja 1995.) donijela je oslobođenje Bosanskog Grahova i Glamoča. Knin se našao u poluokruženju.',
         'Die Operation Sommer ’95 (25.–30. Juli 1995) brachte Bosansko Grahovo und Glamoč unter Kontrolle. Knin war nun halb eingeschlossen.',
         'Operation Summer ’95 (25–30 July 1995) took Bosansko Grahovo and Glamoč, leaving Knin half encircled.'],
    14: ['Oluja je počela 4. kolovoza 1995. i za nekoliko dana oslobodila Knin i veći dio okupiranog područja. Stradali su i srpski civili, a mnogi Srbi napustili su Hrvatsku. Haški sud je 2012. u žalbenom postupku oslobodio generale Gotovinu i Markača.',
         'Die Operation Sturm begann am 4. August 1995 und befreite in wenigen Tagen Knin und den Großteil der besetzten Gebiete. Auch serbische Zivilisten kamen ums Leben, viele Serben verließen Kroatien. Das Haager Tribunal sprach die Generäle Gotovina und Markač 2012 in der Berufung frei.',
         'Operation Storm began on 4 August 1995 and within days freed Knin and most of the occupied land. Serb civilians were also killed, and many Serbs left Croatia. In 2012 the Hague tribunal acquitted Generals Gotovina and Markač on appeal.'],
    15: ['Operacije Maestral (8.–15. rujna) i Južni potez (8.–12. listopada 1995.) u zapadnoj Bosni pridonijele su kraju rata. Hrvatsko Podunavlje vraćeno je mirnim putem do 15. siječnja 1998.',
         'Die Operationen Maestral (8.–15. September) und Južni potez (8.–12. Oktober 1995) in Westbosnien trugen zum Kriegsende bei. Das kroatische Donaugebiet wurde bis zum 15. Januar 1998 friedlich wiedereingegliedert.',
         'Operations Maestral (8–15 September) and Southern Move (8–12 October 1995) in western Bosnia helped end the war. The Croatian Danube region was peacefully reintegrated by 15 January 1998.']
  };
  const EPILOGUE = [
    'Vukovar je pao 18. studenoga 1991. Više od 200 ljudi odvedenih iz vukovarske bolnice, ranjenika, civila i branitelja, ubijeno je na Ovčari. Za nekim nestalima traga se i danas. Grad je mirnom reintegracijom vraćen Hrvatskoj 1998. Vječna slava braniteljima i pokoj svim žrtvama.',
    'Vukovar fiel am 18. November 1991. Mehr als 200 aus dem Krankenhaus verschleppte Menschen – Verwundete, Zivilisten und Verteidiger – wurden in Ovčara ermordet. Manche Vermisste werden bis heute gesucht. 1998 kehrte die Stadt friedlich zu Kroatien zurück. Ehre den Verteidigern, Ruhe allen Opfern.',
    'Vukovar fell on 18 November 1991. More than 200 people taken from the city hospital – wounded, civilians and defenders – were murdered at Ovčara. Some of the missing are still being searched for. The city was peacefully returned to Croatia in 1998. Honour to the defenders, and rest to all the victims.'
  ];
  const HEAD = [['Povijest', 'Misije su igra nadahnuta stvarnim događajima; njihov tijek je izmišljen.', 'Vukovar — da se ne zaboravi'],
    ['Geschichte', 'Die Missionen sind von realen Ereignissen inspiriert; ihr Ablauf ist erfunden.', 'Vukovar – nicht vergessen'],
    ['History', 'The missions are a game inspired by real events; how they play out is fictional.', 'Vukovar – lest we forget']];
  window.RTS.HISTORY = { OPS, EPILOGUE };

  window.addEventListener('DOMContentLoaded', () => {
    const E = window.RTS.ENGINE_REF, I18N = window.RTS.I18N;
    if (!E) return;
    const lang = () => Math.max(0, ['hr', 'de', 'en'].indexOf(I18N.lang));
    const card = (id, before) => {
      let el = document.getElementById(id);
      if (!el) {
        el = document.createElement('div');
        el.id = id;
        el.className = 'history-card';
        before.parentNode.insertBefore(el, before);
      }
      return el;
    };

    const openBriefing = E.openBriefing;
    E.openBriefing = function (m) {
      openBriefing.call(this, m);
      const el = card('br-history', document.querySelector('#briefing-modal .briefing-meta'));
      const l = lang(), text = OPS[m.mainIndex];
      el.classList.toggle('hidden', !text);
      if (text) el.innerHTML = `<strong>${HEAD[l][0]}</strong><p>${text[l]}</p><small>${HEAD[l][1]}</small>`;
      const box = document.querySelector('#briefing-modal .modal-card');
      if (box) box.scrollTop = 0;
    };

    const finish = E._finishBattle;
    E._finishBattle = function (victory) {
      finish.call(this, victory);
      const stats = document.getElementById('end-stats');
      const old = document.getElementById('end-history');
      if (old) old.classList.add('hidden');
      const m = this.mission;
      if (!this.endShown || this.mode !== 'campaign' || !m || m.mainIndex !== 4 || m.subIndex !== 5) return;
      const el = card('end-history', stats.nextSibling || stats), l = lang();
      el.classList.remove('hidden');
      el.innerHTML = `<strong>${HEAD[l][2]}</strong><p>${EPILOGUE[l]}</p>`;
    };
  });
})();
