// Domovinski rat — 3D RTS. © 2026 Dalibor Grakalic. Sva prava pridržana. Vidi LICENSE.
// Prijevodi tehnologija i opisa zgrada (DE, EN). Izvornik ostaje na hrvatskom u data.js i techtree.js.
(() => {
  'use strict';
  const RTS = window.RTS, L = () => (RTS.I18N && RTS.I18N.lang) || 'hr';
  const T = { // id: [ime DE, opis DE, ime EN, opis EN]
    e1_mup: ['Reguläre Polizei (MUP)', 'Leichte Infanterie zum Start', 'Regular police (MUP)', 'Starting light infantry'],
    e1_straze: ['Örtliche Freiwilligenwachen', 'Straßenkontrolle und Deckung', 'Local volunteer guards', 'Road control and cover'],
    e1_atj: ['Spezialpolizei (ATJ Lučko)', '+8 % Infanterieschaden, +6 % Tempo', 'Special police (ATJ Lučko)', '+8% infantry damage, +6% speed'],
    e1_vozila: ['Zivilfahrzeuge und Transporter', '+8 % Tempo der Einheiten', 'Civilian vehicles and vans', '+8% unit speed'],
    e1_barikade: ['Improvisierte Barrikaden', '+12 % HP für Gebäude und Bunker', 'Improvised barricades', '+12% HP for buildings and bunkers'],
    e1_zasjeda: ['Hinterhalt und Kriegsnebel', '+4 Sicht, +6 % Schaden', 'Ambush and fog of war', '+4 vision, +6% damage'],
    e2_zng: ['Frühe Gardebrigaden / ZNG', '+12 % HP aller Einheiten', 'Early guard brigades / ZNG', '+12% HP for all units'],
    e2_po: ['Panzerabwehr (Osa, Zolja, RPG)', '+10 % Schaden gegen Panzer und Gebäude', 'Shoulder launchers (Osa, Zolja, RPG)', '+10% damage to armor and buildings'],
    e2_zapljena: ['Erbeutung (Kasernen)', 'Schaltet Panzer in E2 frei • +15 % Erz • +300 $ Start', 'Capture (barracks)', 'Unlocks armor in E2 • +15% ore • +$300 start'],
    e2_urbana: ['Stadtbefestigung und Minen', '+15 % HP der Verteidigung', 'Urban fortifications and mines', '+15% defense HP'],
    e2_reciklaza: ['Improvisation und Verwertung', '+12 % Erz • +45 $ je zerstörtem Fahrzeug', 'Improvisation and salvage', '+12% ore • +$45 per destroyed vehicle'],
    e3_gard: ['Professionelle Gardebrigaden', '+10 % HP, +8 % Schaden', 'Professional guard brigades', '+10% HP, +8% damage'],
    e3_inzenj: ['Pionierkompanien (Pontons)', '+10 % Gebäude-HP, +5 % Tempo', 'Engineer companies (pontoons)', '+10% building HP, +5% speed'],
    e3_bvp: ['Panzerkompanien und BVP M-80', '+10 % HP, +8 % Fahrzeugtempo', 'Tank companies and BVP M-80', '+10% HP, +8% vehicle speed'],
    e3_zemunik: ['Flughafen Zemunik (MiG-21/Mi-8)', '+5 Sicht, +400 Startkredite', 'Zemunik air base (MiG-21/Mi-8)', '+5 vision, +400 starting credits'],
    e3_komb: ['Koordinierter Durchbruch', '+10 % Schaden aller Einheiten', 'Combined-arms breakthrough', '+10% damage for all units'],
    e4_planin: ['Gebirgs- und Wintereinheiten', '+10 % Tempo, +8 % HP', 'Mountain and winter units', '+10% speed, +8% HP'],
    e4_docas: ['Unteroffiziere und Führungsgruppen', '+10 % Schaden, +10 % HP (Moral)', 'NCO corps and command groups', '+10% damage, +10% HP (morale)'],
    e4_veza: ['Gesicherter Funk und Nachtsicht', '+6 Sicht auf der Karte', 'Secure radio and night optics', '+6 vision on the map'],
    e4_konvoji: ['Versorgungskonvois im Gebirge', '+18 % Erz, +500 Startkredite', 'Mountain supply convoys', '+18% ore, +500 starting credits'],
    e5_meh: ['Mechanisierte Brigaden (M-84)', '+15 % HP, +12 % Schaden', 'Full mechanized brigades (M-84)', '+15% HP, +12% damage'],
    e5_ed_bpl: ['EloKa-Teams und Drohnenaufklärung', '+8 Sicht, +8 % Schaden', 'EW teams and drone recon', '+8 vision, +8% damage'],
    e5_rute: ['Schnelle Routen und Depots', '+12 % Tempo, +15 % Erz', 'Fast routes and depots', '+12% speed, +15% ore'],
    e5_klijesta: ['Zangendoktrin und Blitzdurchbruch', '+12 % Tempo, +12 % Schaden', 'Pincer doctrine and lightning breakthrough', '+12% speed, +12% damage'],
    e6_patria: ['Digitalisierte Kompanie (Patria / VHS-2)', '+15 % HP, +10 % Tempo, +5 Sicht', 'Digitized company (Patria / VHS-2)', '+15% HP, +10% speed, +5 vision'],
    e6_pzh: ['PzH 2000 und Rafale-Luftüberlegenheit', '+18 % Schaden aller Einheiten', 'PzH 2000 and Rafale air superiority', '+18% damage for all units'],
    e6_c4isr: ['Vernetzte Führung (C4ISR)', '+12 Sicht, +20 % Erz', 'Networked command (C4ISR)', '+12 vision, +20% ore']
  }, B = {
    hq: ['Hauptbasis, ermöglicht den Bau', 'Main base, enables construction'], power: ['+120 Strom für Basis und Verteidigung', '+120 power for base and defenses'], refinery: ['Kostenloser Laster + Erzverarbeitung', 'Free truck + ore processing'], barracks: ['Ausbildung von Infanterie und Spezialkräften', 'Trains infantry and special forces'],
    warfactory: ['Baut Schützenpanzer, Panzer und Raketenwerfer', 'Builds APCs, tanks and rocket launchers'], radar: ['Schaltet Minikarte, Flugplatz, Raketen und Artillerie frei', 'Unlocks minimap, airfield, rockets and artillery'], depot: ['Repariert Fahrzeuge + schaltet M-84A frei', 'Repairs vehicles + unlocks M-84A'], advpower: ['+300 Strom für schwere Verteidigung und Flugplatz', '+300 power for heavy defenses and airfield'],
    airfield: ['4 Plätze für Flugzeuge und Hubschrauber', '4 pads for jets and helicopters'], tech: ['+20 % Erz + schaltet Elite (Stufe 3) und Bomber frei', '+20% ore + unlocks tier 3 elite and bombers'], bunker: ['Schnellfeuer gegen Infanterie', 'Rapid fire against infantry'], aabattery: ['Schutz gegen Flugzeuge und Hubschrauber', 'Protection against jets and helicopters'], turret: ['Schweres Geschütz gegen Panzer (braucht Strom)', 'Heavy gun against tanks (needs power)']
  };
  const loc = (o, key, de, en) => { const hr = o[key]; Object.defineProperty(o, key, { configurable: true, enumerable: true, get: () => L() === 'de' ? de : L() === 'en' ? en : hr }); };
  const TT = RTS.TECH || RTS.TECHTREE; if (TT && TT.NODES) TT.NODES.forEach(n => { const t = T[n.id]; if (t) { loc(n, 'name', t[0], t[2]); loc(n, 'role', t[1], t[3]); } });
  for (const k in B) if (RTS.DATA.BUILDINGS[k]) loc(RTS.DATA.BUILDINGS[k], 'role', ...B[k]);
  window.addEventListener('DOMContentLoaded', () => {
    const E = RTS.ENGINE_REF, I = RTS.I18N; if (!E || !I) return;
    const TIP = { 'btn-advance-epoch': ['Napreduj u sljedeću epohu', 'Nächste Epoche', 'Advance to next epoch'], 'btn-music': ['Promijeni glazbu', 'Musik wechseln', 'Change music'] }, tips = () => { const i = Math.max(0, ['hr', 'de', 'en'].indexOf(L())); for (const k in TIP) { const e = document.getElementById(k); if (e) e.title = TIP[k][i]; } document.querySelectorAll('.top-actions .icon-btn').forEach(b => { if (b.textContent === '⛶') b.title = ['Cijeli ekran', 'Vollbild', 'Full screen'][i]; if (/[✨⚡]/.test(b.textContent)) b.title = ['Kvaliteta grafike', 'Grafikqualität', 'Graphics quality'][i]; }); };
    const s = I.setLang; I.setLang = function () { const r = s.apply(this, arguments); tips(); try { E.renderTechTree(); if (E.running) E.renderBuildGrid(); } catch (_) {} return r; }; tips();
  });
})();
