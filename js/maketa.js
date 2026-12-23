// Domovinski rat — 3D RTS. © 2026 Dalibor Grakalic. Sva prava pridržana. Vidi LICENSE.
// MAKETA: novi izgled igre (maketa na radnom stolu). Mijenja samo prikaz, pravila i misije ostaju u engine.js.
// Isključivanje: ukloni ovu skriptu iz index.html.
(() => {
  'use strict';
  const T3 = THREE, RTS = window.RTS, MAPS = RTS.MAPS, MODELS = RTS.MODELS3D, GFX = RTS.GFX, PI = Math.PI;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  let seed = 91; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, rr = (a, b) => a + rnd() * (b - a), R = (a, b) => a + Math.random() * (b - a);
  const hash = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
  const noise = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = smooth(0, 1, x - i), v = smooth(0, 1, z - j); return lerp(lerp(hash(i, j), hash(i + 1, j), u), lerp(hash(i, j + 1), hash(i + 1, j + 1), u), v); };
  const C = h => new T3.Color(h).convertSRGBToLinear(), uTime = { value: 0 };

  // ---------- pečenje geometrije ----------
  const mats = { matte: new T3.MeshStandardMaterial({ vertexColors: true, roughness: .8 }), paint: new T3.MeshStandardMaterial({ vertexColors: true, roughness: .42, metalness: .05 }) };
  for (const k in mats) mats[k].userData.shared = true;
  const _m = new T3.Matrix4(), _q = new T3.Quaternion(), _e = new T3.Euler(), _v = new T3.Vector3(), _s = new T3.Vector3(1, 1, 1), _c = new T3.Color(), _n = new T3.Matrix3();
  class Bake {
    constructor() { this.o = {}; this.base = new T3.Matrix4(); }
    at(x, y, z, ry = 0, s = 1) { this.base.compose(new T3.Vector3(x, y, z), new T3.Quaternion().setFromEuler(new T3.Euler(0, ry, 0)), new T3.Vector3(s, s, s)); return this; }
    add(geo, col, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, mat = 'matte', ao = 0) {
      const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position, n = g.attributes.normal, o = this.o[mat] || (this.o[mat] = { p: [], n: [], c: [] });
      _m.compose(_v.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s).premultiply(this.base); _n.getNormalMatrix(_m); _c.set(col).convertSRGBToLinear();
      for (let i = 0; i < p.count; i++) { _v.fromBufferAttribute(p, i); const k = ao ? 1 - ao * clamp(.5 - _v.y / 3, 0, 1) : 1; _v.applyMatrix4(_m); o.p.push(_v.x, _v.y, _v.z); _v.fromBufferAttribute(n, i).applyMatrix3(_n).normalize(); o.n.push(_v.x, _v.y, _v.z); o.c.push(_c.r * k, _c.g * k, _c.b * k); }
      return this;
    }
    geos() { const r = {}; for (const m in this.o) { const g = r[m] = new T3.BufferGeometry(), o = this.o[m]; g.setAttribute('position', new T3.Float32BufferAttribute(o.p, 3)); g.setAttribute('normal', new T3.Float32BufferAttribute(o.n, 3)); g.setAttribute('color', new T3.Float32BufferAttribute(o.c, 3)); } return r; }
    build(parent) { return meshes(this.geos(), parent); }
  }
  function meshes(geos, parent) { const G = new T3.Group(); for (const m in geos) { const q = new T3.Mesh(geos[m], mats[m]); q.castShadow = q.receiveShadow = true; G.add(q); } if (parent) parent.add(G); return G; }
  const gc = {}, memo = (k, f) => gc[k] || (gc[k] = f());
  const box = (w, h, d) => memo('b' + [w, h, d], () => new T3.BoxGeometry(w, h, d).toNonIndexed()), cyl = (a, b, h, s = 12) => memo('c' + [a, b, h, s], () => new T3.CylinderGeometry(a, b, h, s).toNonIndexed());
  const sph = (r, s = 12) => memo('s' + [r, s], () => new T3.SphereGeometry(r, s, Math.ceil(s * .7)).toNonIndexed()), ico = (r, d = 0) => memo('i' + [r, d], () => new T3.IcosahedronGeometry(r, d));
  const dome = (r, a) => memo('d' + [r, a], () => new T3.SphereGeometry(r, 16, 8, 0, 6.2832, 0, a).toNonIndexed());
  const rbox = (w, h, d, r = .1) => memo('r' + [w, h, d, r], () => { const g = new T3.BoxGeometry(1, 1, 1, 3, 3, 3), p = g.attributes.position, n = g.attributes.normal, s = [w / 2, h / 2, d / 2];
    for (let i = 0; i < p.count; i++) { const q = [], e = []; [p.getX(i), p.getY(i), p.getZ(i)].forEach((v, k) => { const sg = Math.sign(v); q[k] = sg * (s[k] - r); e[k] = Math.abs(v) > .4 ? sg : 0; }); const l = Math.hypot(...e) || 1; p.setXYZ(i, q[0] + e[0] / l * r, q[1] + e[1] / l * r, q[2] + e[2] / l * r); n.setXYZ(i, e[0] / l, e[1] / l, e[2] / l); } return g.toNonIndexed(); });
  const textTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 4; return t; };

  // Stari materijali: boje su zadane za prikaz bez gama korekcije
  const oldMat = MODELS._mat;
  MODELS._mat = function (key, o) { if (this._mats[key]) return this._mats[key]; o = Object.assign({}, o); for (const k of ['color', 'emissive']) if (o[k] !== undefined) o[k] = C(o[k]); if (o.map) o.map.encoding = T3.sRGBEncoding; return oldMat.call(this, key, o); };

  // ---------- figurice ----------
  const SIDE = { hv: { u: '#6f7f3f', d: '#4c5a2c', base: '#2f6fb3', rim: '#8fc3f2' }, sv: { u: '#8a8779', d: '#5d5a50', base: '#a32a26', rim: '#f0937f' } }, SKIN = '#e9b48c', GUN = '#2c2a27';
  const cache = {}, part = (key, f) => meshes(cache[key] || (cache[key] = (() => { const b = new Bake(); f(b); return b.geos(); })()));
  function soldier(type, side) {
    const g = new T3.Group(), k = SIDE[side] || SIDE.hv, inn = new T3.Group(); inn.scale.setScalar(1.42); g.add(inn);
    const u = { commando: '#3d4438', medic: '#efeadd', sniper: side === 'hv' ? '#7f8a55' : '#8f8a6c', engineer: '#c58a35', flamer: '#a8552c' }[type] || k.u;
    const base = part('base' + side, b => b.add(cyl(.62, .7, .12, 22), k.base, 0, .06, 0, 0, 0, 0, 'paint').add(cyl(.6, .6, .02, 22), k.rim, 0, .125, 0, 0, 0, 0, 'paint').add(cyl(.54, .54, .03, 22), '#cfd6d6', 0, .13, 0)); inn.add(base);
    const man = new T3.Group(); man.position.y = .12; inn.add(man);
    man.add(part(type + side, b => {
      b.add(rbox(.6, .58, .4, .13), u, 0, .9, 0).add(rbox(.64, .11, .44, .05), '#3b2b1c', 0, .64, 0).add(rbox(.13, .11, .05, .02), '#d9b04a', 0, .64, .23, 0, 0, 0, 'paint');
      b.add(rbox(.42, .42, .22, .08), type === 'medic' ? '#3b8a6d' : '#7d6340', 0, .93, -.3).add(new T3.TorusGeometry(.19, .07, 7, 14), side === 'hv' ? '#c9b27c' : '#7c3030', 0, 1.22, 0, 1.57, 0, 0);
      for (const s of [-1, 1]) b.add(rbox(.18, .44, .2, .08), u, s * .35, .93, .13, -.85, 0, s * .1).add(sph(.1, 8), SKIN, s * .3, .82, .36);
      b.add(sph(.35, 16), SKIN, 0, 1.5, 0); for (const s of [-1, 1]) b.add(sph(.045, 7), '#2a1c14', s * .13, 1.49, .325); b.add(sph(.05, 7), '#dd9c74', 0, 1.42, .345);
      if (type === 'commando') { b.add(dome(.37, 1.35), '#1f2a22', 0, 1.58, -.03, -.12).add(cyl(.4, .37, .1, 16), '#1f2a22', .05, 1.72, -.02, .1, 0, -.18).add(sph(.05, 6), '#e2b13b', .18, 1.7, .32, 0, 0, 0, 'paint').add(rbox(.5, .1, .1, .03), '#2b2a26', 0, 1.36, .3); }
      else if (type === 'sniper') { b.add(dome(.42, 1.75), '#c9cfc4', 0, 1.5, -.04, -.25); for (let i = 0; i < 16; i++) { const a = i * .8; b.add(box(.07, .22, .04), i % 2 ? '#9aa07a' : '#e9ece6', Math.cos(a) * .36, 1.05 + (i % 4) * .17, Math.sin(a) * .3 - .06, .3, a, .2); } }
      else { const hc = type === 'medic' ? '#f4f1e8' : type === 'engineer' ? '#e8b93c' : k.d; b.add(dome(.42, 1.55), hc, 0, 1.53, -.02, -.08, 0, 0, 'paint').add(cyl(.45, .47, .055, 18), hc, 0, 1.54, -.02, -.08, 0, 0, 'paint'); }
      if (side === 'hv' && type !== 'sniper' && type !== 'medic' && type !== 'commando') for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) b.add(box(.055, .055, .02), (i + j) % 2 ? '#fff' : '#d3212c', (i - 1) * .055, 1.67 + j * .055, .375 - j * .022);
      if (side === 'sv' && type !== 'medic') b.add(box(.13, .13, .02), '#c0262b', 0, 1.73, .365, -.3, 0, .78, 'paint');
      if (type === 'medic') b.add(box(.2, .065, .02), '#2f8f6c', 0, 1.74, .37, -.3).add(box(.065, .2, .02), '#2f8f6c', 0, 1.74, .372, -.3).add(rbox(.46, .32, .24, .05), '#f4f1e8', .45, .6, .1).add(box(.2, .06, .26), '#2f8f6c', .45, .62, .1);
      else if (type === 'at' || type === 'aa_inf') b.add(cyl(.11, .11, 1.5, 12), type === 'at' ? '#59643a' : '#8a8f7a', .33, 1.26, .12, type === 'at' ? 1.57 : 1.05, 0, 0, 'paint').add(cyl(.15, .12, .22, 12), GUN, .33, 1.26, .86, 1.57).add(cyl(.12, .16, .2, 12), GUN, .33, 1.26, -.6, 1.57);
      else if (type === 'sniper') b.add(rbox(.08, .12, .7, .03), '#6b4a2e', .1, .92, .42).add(cyl(.03, .035, 1.1, 8), GUN, .1, .96, 1.05, 1.57).add(cyl(.055, .055, .32, 8), GUN, .1, 1.06, .5, 1.57);
      else if (type === 'flamer') b.add(cyl(.13, .13, .6, 10), '#b23a2c', -.15, .98, -.42, 0, 0, 0, 'paint').add(cyl(.13, .13, .6, 10), '#b23a2c', .15, .98, -.42, 0, 0, 0, 'paint').add(cyl(.05, .06, 1, 8), GUN, .1, .85, .7, 1.57);
      else b.add(rbox(.08, .13, .75, .03), type === 'commando' ? GUN : '#6b4a2e', .08, .9, .45, -.1, -.25).add(cyl(.03, .03, .5, 7), GUN, -.05, .96, .95, 1.47, -.25).add(rbox(.07, .26, .1, .03), GUN, .06, .76, .52, -.35);
    }));
    g.userData.legs = [-.15, .15].map(x => { const h = part('leg' + side + (type === 'commando'), b => b.add(rbox(.22, .42, .25, .07), type === 'commando' ? '#30362c' : k.d, 0, -.2, 0).add(rbox(.24, .18, .36, .07), '#2b2119', 0, -.5, .05)); h.position.set(x, .62, 0); man.add(h); return h; });
    g.userData.man = man; MODELS._attachOverlays(g, 1.3, 3.5, side); return g;
  }
  const wheel = (b, x, y, z, r, w = .4) => b.add(cyl(r, r, w, 16), '#25211e', x, y, z, 0, 0, 1.57).add(cyl(r * .5, r * .5, w + .06, 10), '#a5a898', x, y, z, 0, 0, 1.57, 'paint');
  function vehicle(type, side) {
    const g = new T3.Group(), k = SIDE[side] || SIDE.hv, c = side === 'hv' ? '#74834a' : '#85867a', c2 = side === 'hv' ? '#535f33' : '#605f56', tu = new T3.Group(); let r = 2.5, h = 3.9;
    const plate = b => b.add(rbox(1.3, .5, .05, .02), k.base, 0, 0, 0, 0, 0, 0, 'paint');
    if (type === 'scout') { r = 2.3; h = 4;
      g.add(part('jeep' + side, b => { for (const x of [-1, 1]) for (const z of [-1.15, 1.2]) wheel(b, x, .52, z, .52); b.add(rbox(1.9, .55, 3.6, .14), c, 0, .86, 0, 0, 0, 0, 'paint').add(rbox(1.6, .3, 1.2, .1), c, 0, 1.2, 1.1, 0, 0, 0, 'paint').add(box(1.6, .62, .07), '#7fa7b5', 0, 1.6, .46, -.25, 0, 0, 'paint').add(rbox(1.75, .09, .12, .03), c2, 0, 1.92, .36).add(rbox(.6, .5, .2, .06), '#4a3a28', -.4, 1.35, -.35).add(rbox(.6, .5, .2, .06), '#4a3a28', .4, 1.35, -.35);
        b.add(sph(.33, 14), SKIN, -.4, 1.95, 0).add(dome(.39, 1.55), k.d, -.4, 1.98, -.02, 0, 0, 0, 'paint').add(rbox(.5, .5, .35, .1), k.u, -.4, 1.5, -.02); for (const x of [-.65, .65]) b.add(sph(.15, 8), '#ffe9a8', x, 1.05, 1.76, 0, 0, 0, 'paint'); b.add(cyl(.5, .5, .24, 14), '#25211e', 0, 1.05, -1.9, 1.57).add(rbox(.5, .3, .06, .02), k.base, 0, 1.36, 1.2, -1.57, 0, 0, 'paint').add(rbox(1.9, .16, .16, .04), c2, 0, .7, 1.85); }));
      tu.position.set(.1, 1.75, -.85); tu.add(part('jeepmg' + side, b => b.add(cyl(.05, .05, .9, 6), GUN, 0, -.2, 0).add(rbox(.16, .2, .7, .04), GUN, 0, .28, .1).add(cyl(.05, .05, 1, 8), GUN, 0, .32, .85, 1.57)));
    } else if (type === 'apc') { r = 2.8; h = 4.2;
      g.add(part('apc' + side, b => { for (const x of [-1.15, 1.15]) for (const z of [-1.6, 0, 1.6]) wheel(b, x, .58, z, .58, .46); b.add(rbox(2.3, .8, 4.9, .2), c, 0, 1.15, 0, 0, 0, 0, 'paint').add(rbox(1.9, .5, 3.6, .2), c, 0, 1.7, -.3, 0, 0, 0, 'paint').add(rbox(2, .5, .9, .16), c2, 0, 1.3, 2.05, .5, 0, 0, 'paint'); for (const s of [-1, 1]) { b.add(rbox(.05, .5, .8, .02), k.base, s * 1.17, 1.2, -.9, 0, 0, 0, 'paint').add(sph(.15, 8), '#ffe9a8', s * .8, 1.2, 2.42, 0, 0, 0, 'paint'); } b.add(cyl(.02, .02, 1.6, 5), GUN, -.8, 2.6, -1.6); }));
      tu.position.set(0, 1.95, .4); tu.add(part('apctu' + side, b => b.add(cyl(.5, .7, .5, 16), c2, 0, .22, 0, 0, 0, 0, 'paint').add(cyl(.07, .08, 1.6, 8), GUN, 0, .28, 1, 1.57)));
    } else { r = 3; h = 4.4;
      g.add(part('tank' + side, b => { b.add(rbox(2.5, .75, 4.4, .2), c, 0, 1.05, 0, 0, 0, 0, 'paint').add(rbox(2.3, .5, 1, .18), c, 0, .85, 1.95, .5, 0, 0, 'paint'); for (const s of [-1, 1]) { b.add(rbox(.66, .95, 4.6, .3), '#2c2a27', s * 1.38, .55, 0).add(rbox(.78, .1, 4.5, .04), c2, s * 1.38, 1.1, 0, 0, 0, 0, 'paint').add(rbox(.05, .4, 1, .02), k.base, s * 1.76, .9, .6, 0, 0, 0, 'paint'); for (let i = 0; i < 5; i++) b.add(cyl(.33, .33, .72, 14), c2, s * 1.38, .42, -1.6 + i * .8, 0, 0, 1.57, 'paint'); } }));
      tu.position.y = 1.42; tu.add(part('tanktu' + side, b => b.add(cyl(.75, 1.15, .62, 18), c, 0, .3, 0, 0, 0, 0, 'paint').add(cyl(.36, .4, .22, 14), c2, -.32, .7, -.15, 0, 0, 0, 'paint').add(cyl(.12, .15, 2.9, 12), c2, 0, .32, 2.3, 1.57, 0, 0, 'paint').add(cyl(.18, .18, .34, 12), c, 0, .32, 3.65, 1.57, 0, 0, 'paint')));
    }
    g.add(tu); g.userData.turret = tu; MODELS._attachOverlays(g, r, h, side); return g;
  }
  const oldUnit = MODELS.createUnit, OWN = { scout: 1, apc: 1, tank: 1, t55: 1, m84: 1, mbt: 1 };
  MODELS.createUnit = function (type, side = 'hv') { const d = RTS.DATA.UNITS[type]; if (d && d.cat === 'infantry') return soldier(type, side); if (d && d.cat === 'vehicle' && OWN[type]) return vehicle(type, side); return oldUnit.apply(this, arguments); };

  // ---------- krajolik ----------
  const PAL = { // a,b,c = tri nijanse trave
    snow: { a: '#edf2f6', b: '#dbe5ee', c: '#f8fbfd', road: '#8a6d4c', rock: '#a39f98', shore: '#bfae84', water: '#1f9a9c', tree: 'pine' },
    plains: { a: '#6f9a32', b: '#8dac3e', c: '#517f2a', road: '#b08a58', rock: '#a09a8c', shore: '#c4a56c', water: '#2f7f86', tree: 'leaf', fields: .5 },
    forest: { a: '#5c8a33', b: '#7b9c3c', c: '#43702a', road: '#977348', rock: '#9b978c', shore: '#b39862', water: '#2a7a80', tree: 'pine', fields: .1 },
    karst: { a: '#7f9a40', b: '#a0a850', c: '#5f8236', road: '#c2a677', rock: '#c9c4b6', shore: '#d6c69c', water: '#2492a6', tree: 'leaf', stony: 1 },
    mediterranean: { a: '#789a3e', b: '#9dab4c', c: '#587f34', road: '#c9ab78', rock: '#d3cdbd', shore: '#e2cf9e', water: '#1c8db0', tree: 'cypress', stony: 1 },
    urban: { a: '#6d8e3e', b: '#8a9c4c', c: '#557834', road: '#928b80', rock: '#a29c90', shore: '#b5a57e', water: '#3a7580', tree: 'leaf', fields: .15 },
    night: { a: '#4f7a4c', b: '#658a56', c: '#3b6440', road: '#7d6e56', rock: '#8b8b88', shore: '#857c62', water: '#265a78', tree: 'pine' }
  };
  // Pločice s detaljima (svjetlina oko 0.5; boju daje paleta). Rubovi se nastavljaju jedan na drugi.
  const TILE = {};
  function tile(k) { if (TILE[k]) return TILE[k]; const S = 512, cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d'); let q = 77; const n = () => (q = (q * 16807) % 2147483647) / 2147483647, gray = (v, a = 1) => { v = Math.round(clamp(v, 0, 1) * 255); return `rgba(${v},${v},${v},${a})`; };
    const wrap = (x, y, m, f) => { for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) if (x + dx > -m && x + dx < S + m && y + dy > -m && y + dy < S + m) f(x + dx, y + dy); };
    g.fillStyle = gray(k === 'snow' ? .5 : k === 'grass' ? .36 : .46); g.fillRect(0, 0, S, S);
    const spots = (c, r0, r1, v0, v1, al) => { for (let i = 0; i < c; i++) { const x = n() * S, y = n() * S, rad = r0 + n() * (r1 - r0), v = v0 + n() * (v1 - v0); wrap(x, y, rad, (X, Y) => { const d = g.createRadialGradient(X, Y, 0, X, Y, rad); d.addColorStop(0, gray(v, al)); d.addColorStop(1, gray(v, 0)); g.fillStyle = d; g.beginPath(); g.arc(X, Y, rad, 0, 7); g.fill(); }); } };
    const stone = (x, y, rad, v) => { const c = 6 + Math.floor(n() * 3), a0 = n() * 6, k2 = Array.from({ length: c }, () => .78 + n() * .4); wrap(x, y, rad * 2, (X, Y) => { const path = (o, f) => { g.beginPath(); k2.forEach((z, i) => { const a = a0 + i / c * 6.283; g[i ? 'lineTo' : 'moveTo'](X + o + Math.cos(a) * rad * z * f, Y + o + Math.sin(a) * rad * z * f); }); g.closePath(); g.fill(); }; g.fillStyle = gray(.16, .6); path(rad * .22, 1.08); g.fillStyle = gray(v); path(0, 1); g.fillStyle = gray(v + .14); path(-rad * .16, .66); }); };
    if (k === 'grass') { spots(60, 40, 90, .2, .55, .35); for (let i = 0; i < 15000; i++) { const x = n() * S, y = n() * S, l = 9 + n() * 15, a = -1.57 + (n() - .5) * 1.9, v = .24 + (i / 15000) * .42 + (n() - .5) * .2, b = (n() - .5) * 7; g.strokeStyle = gray(v); g.lineWidth = 1.2 + n() * 1.7; wrap(x, y, 26, (X, Y) => { g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo(X + Math.cos(a) * l * .5 + b, Y + Math.sin(a) * l * .5, X + Math.cos(a) * l, Y + Math.sin(a) * l); g.stroke(); }); } }
    if (k === 'dirt') { spots(90, 20, 80, .3, .62, .35); for (let i = 0; i < 5200; i++) { const x = n() * S, y = n() * S; g.fillStyle = gray(.28 + n() * .42, .7); g.fillRect(x, y, 1 + n() * 2.4, 1 + n() * 2.4); } for (let i = 0; i < 330; i++) stone(n() * S, n() * S, 1.6 + n() * n() * 8, .46 + n() * .24); }
    if (k === 'rock') { spots(70, 30, 90, .3, .65, .4); for (let i = 0; i < 260; i++) stone(n() * S, n() * S, 12 + n() * 26, .4 + n() * .2); for (let i = 0; i < 2600; i++) { g.fillStyle = gray(.25 + n() * .5, .4); g.fillRect(n() * S, n() * S, 1 + n() * 2, 1 + n() * 2); } }
    if (k === 'snow') { spots(110, 18, 70, .43, .57, .55); for (let i = 0; i < 1500; i++) { g.fillStyle = gray(.62, .6); g.fillRect(n() * S, n() * S, 1.4, 1.4); } }
    const t = new T3.CanvasTexture(cv); t.wrapS = t.wrapT = T3.RepeatWrapping; t.anisotropy = 8; return TILE[k] = t; }
  const CN = 1024, enc = d => clamp(Math.round((d / 24 + .5) * 255), 0, 255);
  function groundMat(P, snow, ctl) {
    const m = new T3.MeshStandardMaterial({ roughness: .95 }), U = { tG: { value: tile('grass') }, tD: { value: tile('dirt') }, tR: { value: tile('rock') }, tS: { value: tile('snow') }, ctl: { value: ctl }, snow: { value: snow ? 1 : 0 }, stony: { value: P.stony ? 1 : 0 }, asph: { value: P.asph ? 1 : 0 }, peak: { value: P.peak || 99 } };
    for (const [u, k] of [['cA', 'a'], ['cB', 'b'], ['cC', 'c'], ['cRd', 'road'], ['cRk', 'rock'], ['cSh', 'shore'], ['cW', 'water']]) U[u] = { value: C(P[k]) };
    m.onBeforeCompile = s => { Object.assign(s.uniforms, U);
      s.vertexShader = 'attribute vec4 gw;varying vec4 vG;varying vec3 vP;\n' + s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed=position;vG=gw;vP=position;');
      s.fragmentShader = `varying vec4 vG;varying vec3 vP;uniform sampler2D tG,tD,tR,tS,ctl;uniform vec3 cA,cB,cC,cRd,cRk,cSh,cW;uniform float snow,stony,asph,peak;float gH;
        float h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.55);}
        float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
        float tl(sampler2D t,vec2 p,float k){return mix(texture2D(t,p*k).g,texture2D(t,vec2(p.y,-p.x)*k*.61+.37).g,.38);}
        vec3 land(){vec2 p=vP.xz;float wy=vP.y*smoothstep(.0,.12,vG.z);vec4 k=texture2D(ctl,p/300.+.5);float rd=(k.r-.5)*24.,pd=(k.g-.5)*24.;
          float n=vn(p*.055),n2=vn(p*.21+7.),n3=vn(p*.9);
          float g=tl(tG,p,.088),d=tl(tD,p,.11),r=tl(tR,p,.075),sn=tl(tS,p,.06);
          // trava ili snijeg
          vec3 tint=mix(mix(cA,cB,smoothstep(.45,.75,n)),cC,smoothstep(.55,.25,n2)*.75);float dt=mix(g,mix(.5,sn,.8),snow);vec3 c=tint*mix(.42+1.2*g,.9+.22*(sn-.5)*2.,snow);
          if(snow>.5){float gp=smoothstep(.70,.78,n2*.7+n*.3+(g-.5)*.35);c=mix(c,vec3(.27,.29,.10)*(.4+1.3*g),gp*.85);}
          float hh=dt;
          // oranice i usjevi
          if(k.b>.02){float ty=k.a*4.;vec2 q=ty>2.?p.yx:p;float row=sin(q.x*3.6+vn(p*.4)*.8);float w=smoothstep(.35,.62,k.b+(g-.5)*.25);vec3 f=ty<1.5?mix(vec3(.17,.095,.045),vec3(.34,.20,.10),row*.5+.5)*(.55+.95*d):ty<2.5?mix(vec3(.42,.27,.06),vec3(.80,.58,.17),row*.5+.5)*(.5+1.05*g):mix(vec3(.13,.17,.04),vec3(.22,.42,.08),smoothstep(-.3,.5,row))*(.5+1.1*g);c=mix(c,f,w);hh=mix(hh,row*.35+.5,w);}
          // kamen: strmine i kameniti krš
          float rk=vG.x+stony*smoothstep(.62,.72,n*.55+n3*.18+n2*.32)*.9;rk=smoothstep(.42,.58,rk+(r-.5)*.5);c=mix(c,cRk*(.35+1.25*r),rk);hh=mix(hh,r*1.6,rk);
          float pk=smoothstep(peak,peak+1.6,vP.y+(n2-.5)*5.+(r-.5)*3.);c=mix(c,vec3(.86,.90,.95)*(.85+.3*(sn-.5)),pk);
          // obala
          float sh=smoothstep(.10,.24,vG.y+(d-.5)*.16);c=mix(c,cSh*(.5+1.*d),sh);hh=mix(hh,d,sh);
          // cesta i staze s kolotrazima
          float jag=(d-.5)*1.5+(n3-.5)*1.1;float dry=1.-smoothstep(-.35,-.6,wy);
          float a=smoothstep(.55,-.05,rd+jag)*dry,b=smoothstep(.45,-.05,pd+jag*.75)*dry*(1.-a);
          vec3 e=cRd*(.45+1.1*d);float rut=smoothstep(.5,.12,abs(rd+2.1))+smoothstep(.5,.12,abs(rd+1.05))*.4;vec3 ec=e*(1.-.3*min(rut,1.));ec=mix(ec,ec*1.13,smoothstep(-2.7,-3.6,rd));
          float edge=smoothstep(.9,.3,rd+jag)*(1.-a);c*=1.-.28*edge*dry;if(asph>.5){float cr=smoothstep(.035,.0,abs(vn(p*.55+3.)-.5))*smoothstep(.45,.7,vn(p*.16));vec3 as=cRd*(.72+.42*d+.18*(n3-.5));as=mix(as,cRd*.32,cr);float ho=smoothstep(.77,.80,vn(p*.33+31.));as=mix(as,vec3(.17,.125,.08)*(.6+.8*d),ho);ec=mix(as,e*.8,smoothstep(-.9,-.1,rd));}
          c=mix(c,ec,a);hh=mix(hh,d*1.2-rut*.3*(1.-asph*.8),a);
          vec3 pc=e*1.05*(1.-.22*smoothstep(.3,.05,abs(pd+.75)));float mid=smoothstep(-1.15,-1.35,pd+(g-.5)*.5)*(1.-snow);pc=mix(pc,tint*(.42+1.2*g),mid*.55);c*=1.-.2*smoothstep(.8,.3,pd+jag*.75)*(1.-b)*dry;c=mix(c,pc,b);hh=mix(hh,d*1.1,b);
          // dno
          float u=smoothstep(-.45,-1.7,wy);c=mix(c,mix(cSh*(.4+d),cW*.6,.35+.65*u),smoothstep(-.35,-.7,wy));
          gH=hh;return max(c,0.);}
        vec3 bmp(vec3 pos,vec3 N,float h,float s){vec3 X=dFdx(pos),Y=dFdy(pos);vec3 a=cross(Y,N),b=cross(N,X);float D=dot(X,a);vec3 G=sign(D)*(dFdx(h)*a+dFdy(h)*b)*s;return normalize(abs(D)*N-G);}
      ` + s.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb=land();').replace('#include <normal_fragment_maps>', 'normal=bmp(-vViewPosition,normal,gH,mix(.55,.35,snow));'); };
    m.extensions = { derivatives: true }; return m; }
  function roadAt(def, x, z) { const s = def.roadStyle; if (s === 'highway') return Math.min(Math.abs(z) - 7.5, Math.abs(x) - 5.5); if (s === 'crossroads') return Math.min(Math.abs(x), Math.abs(z)) - 5.5;
    if (s === 'urban_grid') return Math.min(Math.abs((x + 150) % 50 - 25), Math.abs((z + 150) % 50 - 25)) - 4.5; if (s === 'winding') return Math.abs(z - (-x * .92 + Math.sin(x * .04) * 18)) * .75 - 3.6; return 99; }
  const DIRS = [[1, 0], [.7, .7], [0, 1], [-.7, .7], [-1, 0], [-.7, -.7], [0, -1], [.7, -.7]];

  function world(E, w) {
    const map = E.map, def = map.def, P = Object.assign({}, PAL[def.biome] || PAL.plains, (RTS.MAKETA.palette || {})[map.id]), snow = def.biome === 'snow' || w.isSnow, HF = map.half, G = new T3.Group(); seed = 4711; let hid = 0;
    const ore = new Set(map.oreFields.map(o => o.mesh));
    map.group.children.slice().forEach(c => { if (c === map.groundMesh || c === map.waterMesh || ore.has(c)) return; map.group.remove(c); hid++; c.traverse(o => o.geometry && o.geometry.dispose()); });
    map.group.add(G); if (E.mission && E.mission.noBase) ore.forEach(m => { m.visible = false; });
    const hgt = map.getHeight, wet = (x, z) => map.isWater(x, z), shore = (x, z, d) => DIRS.reduce((n, k) => n + (wet(x + k[0] * d, z + k[1] * d) ? 1 : 0), 0) / 8, RING = []; for (let j = 0; j < 4; j++) for (let i = 0; i < 12; i++) { const a = (i + j * .29) / 12 * 6.2832, q = Math.sqrt((j + .6) / 4); RING.push([Math.cos(a) * q, Math.sin(a) * q]); }
    const fine = (x, z, d) => { const e = shore(x, z, d), m = wet(x, z) ? 1 : 0; if (e === m) return m; let n = 0; for (const k of RING) if (wet(x + k[0] * d, z + k[1] * d)) n++; return n / 48; };
    const HS = (x, z) => { const h = hgt(x, z), s = fine(x, z, 4); if (s >= 1 || map.isOnBridge(x, z)) return h; if (s <= 0) return h < -.3 && fine(x, z, 13) > 0 ? -.3 : h; let l = 0, n = 0; for (const k of RING) { const X = clamp(x + k[0] * 4, -HF, HF), Z = clamp(z + k[1] * 4, -HF, HF); if (!wet(X, Z) && !map.isOnBridge(X, Z)) { l += Math.max(-.3, hgt(X, Z)); n++; } } return lerp(n ? l / n : 0, -2.4, smooth(.12, .88, s)); };

    // tlo
    const N = 240, geo = new T3.PlaneGeometry(HF * 2, HF * 2, N, N); geo.rotateX(-PI / 2); const p = geo.attributes.position, gw = new Float32Array(p.count * 4), K = { water: C(P.water) };
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), h = HS(x, z); p.setY(i, h); const sl = Math.abs(hgt(clamp(x + 2, -HF, HF), z) - hgt(clamp(x - 2, -HF, HF), z)) + Math.abs(hgt(x, clamp(z + 2, -HF, HF)) - hgt(x, clamp(z - 2, -HF, HF))); gw[i * 4] = h > 1 ? smooth(1.7, 3.4, sl) : 0; gw[i * 4 + 1] = fine(x, z, 5.5); gw[i * 4 + 2] = fine(x, z, 4); }
    geo.setAttribute('gw', new T3.BufferAttribute(gw, 4)); geo.setAttribute('color', new T3.BufferAttribute(new Float32Array(p.count * 3).fill(1), 3)); geo.computeVertexNormals(); map.groundMesh.geometry.dispose(); map.groundMesh.geometry = geo;
    // karta tla: R cesta, G staze, B polje, A vrsta polja
    const cd = new Uint8Array(CN * CN * 4), at = (x, z) => (clamp(Math.round((z / 300 + .5) * CN), 0, CN - 1) * CN + clamp(Math.round((x / 300 + .5) * CN), 0, CN - 1)) * 4;
    for (let j = 0; j < CN; j++) for (let i = 0; i < CN; i++) { const x = ((i + .5) / CN - .5) * 300, z = ((j + .5) / CN - .5) * 300, k = (j * CN + i) * 4; cd[k] = enc(roadAt(def, x, z)); cd[k + 1] = 255; }
    const ctl = new T3.DataTexture(cd, CN, CN, T3.RGBAFormat); ctl.magFilter = ctl.minFilter = T3.LinearFilter; ctl.needsUpdate = true; if (E._mkCtl) E._mkCtl.dispose(); E._mkCtl = ctl; map.groundMesh.material = groundMat(P, snow, ctl); map.groundMesh.receiveShadow = true;
    const pathD = (x, z) => (cd[at(x, z) + 1] / 255 - .5) * 24, field = (x, z) => cd[at(x, z) + 2] > 20;
    // presjek tla
    const V = [], VC = [], lay = [[0, snow ? '#f4f7f9' : '#6d5533'], [1, '#6d5030'], [3.4, '#8a6540'], [6, '#a8855c'], [8.5, '#8b8378']], bot = -14;
    const side = (ax, az, bx, bz) => { for (let i = 0; i < 120; i++) { const u = i / 120, v = (i + 1) / 120, x0 = lerp(ax, bx, u), z0 = lerp(az, bz, u), x1 = lerp(ax, bx, v), z1 = lerp(az, bz, v); lay.forEach((l, k) => { const y = (x, z, q) => q >= lay.length ? bot : HS(x, z) - lay[q][0] + (q ? (noise(x * .13 + q * 9, z * .13) - .5) * 1.7 : 0), a = y(x0, z0, k), b = y(x1, z1, k), d = y(x0, z0, k + 1), e = y(x1, z1, k + 1); V.push(x0, a, z0, x0, d, z0, x1, e, z1, x0, a, z0, x1, e, z1, x1, b, z1); const q = C(l[1]).multiplyScalar(.86 + hash(i, k) * .2); for (let j = 0; j < 6; j++) VC.push(q.r, q.g, q.b); }); } };
    side(-HF, HF, HF, HF); side(HF, HF, HF, -HF); side(HF, -HF, -HF, -HF); side(-HF, -HF, -HF, HF); const sg = new T3.BufferGeometry(); sg.setAttribute('position', new T3.Float32BufferAttribute(V, 3)); sg.setAttribute('color', new T3.Float32BufferAttribute(VC, 3)); sg.computeVertexNormals(); G.add(new T3.Mesh(sg, new T3.MeshStandardMaterial({ vertexColors: true, roughness: .9 })));
    // voda
    if (map.waterMesh) { const wg = new T3.PlaneGeometry(HF * 2, HF * 2, 100, 100); wg.rotateX(-PI / 2); { const q = wg.attributes.position, a = new Float32Array(q.count), d = new Float32Array(q.count); for (let i = 0; i < q.count; i++) { const e = fine(q.getX(i), q.getZ(i), 7); a[i] = e > 0 ? 1 : 0; d[i] = fine(q.getX(i), q.getZ(i), 5); } wg.setAttribute('wn', new T3.BufferAttribute(a, 1)); wg.setAttribute('wd', new T3.BufferAttribute(d, 1)); } map.waterMesh.geometry.dispose(); map.waterMesh.geometry = wg; const wm = new T3.MeshStandardMaterial({ color: K.water, roughness: .07, metalness: .1, transparent: true, opacity: .8, emissiveIntensity: 0 });
      wm.onBeforeCompile = s => { s.uniforms.uTime = uTime; s.vertexShader = 'uniform float uTime;varying vec2 wp;attribute float wn,wd;varying float vW,vD;\n' + s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed=position;wp=position.xz;vW=wn;vD=wd;'); s.fragmentShader = 'uniform float uTime;varying vec2 wp;varying float vW,vD;\n' + s.fragmentShader.replace('#include <normal_fragment_maps>', `if(vW<.5)discard;{float w=vD+.035*sin(uTime*1.1+wp.x*.35+wp.y*.27)+.03*sin(wp.x*1.7+sin(wp.y*1.3)*2.);float fo=smoothstep(.60,.63,w)*smoothstep(.70,.65,w)*smoothstep(.25,.6,sin(wp.x*.9+sin(wp.y*.7)*2.)+.9)*step(vD,.97);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.97,.98),fo*.6);diffuseColor.a=mix(diffuseColor.a,.95,fo*.4);}float a=wp.x*.55+uTime*1.1+sin(wp.y*.3),b=wp.y*.8-uTime*.9+sin(wp.x*.21)*1.4,d=(wp.x+wp.y)*1.3+uTime*1.6;
        normal=normalize(normal+(viewMatrix*vec4(.07*cos(a)+.035*cos(d),0.,.07*cos(b)+.035*cos(d),0.)).xyz);`); }; map.waterMesh.material = wm; map.waterMesh.receiveShadow = true; }

    // stol, okvir, pribor
    const t = new Bake(), TY = -19; for (let i = -12; i <= 12; i++) t.add(box(1700, 2, 65), ['#a4713f', '#ad7845', '#9a6c3a'][(i + 12) % 3], 0, TY - 1, i * 65.6);
    for (const s of [-1, 1]) t.add(rbox(HF * 2 + 12, 7, 6, 1.2), '#5b3119', 0, bot - 1, s * (HF + 3), 0, 0, 0, 'paint').add(rbox(6, 7, HF * 2, 1.2), '#5b3119', s * (HF + 3), bot - 1, 0, 0, 0, 0, 'paint');
    const pot = (x, z, k) => t.at(x, TY, z).add(cyl(20, 20, 34, 30), '#e9e4d8', 0, 17, 0, 0, 0, 0, 'paint').add(cyl(20.3, 20.3, 15, 30), k, 0, 17, 0, 0, 0, 0, 'paint').add(cyl(17, 17, 1, 30), k, 0, 34, 0, 0, 0, 0, 'paint'); pot(40, -200, '#c22a2e'); pot(92, -214, '#e8e2d2'); pot(145, -198, '#27509b'); pot(205, 30, '#5d6b38'); pot(-205, -70, '#d79a2b');
    t.at(-196, TY + 4, 70, .3).add(cyl(4, 4, 150, 6), '#e0b13a', 0, 0, 0, 1.57, 0, 0, 'paint').add(cyl(0, 4, 15, 6), '#e6c79a', 0, 0, 82, 1.57).at(-60, TY + 4, -196, 1.3).add(cyl(2.4, 3.6, 130, 12), '#2f6b4d', 0, 0, 0, 1.57, 0, 0, 'paint').add(cyl(4, 3, 16, 12), '#d8d2c4', 0, 0, -72, 1.57, 0, 0, 'paint').add(cyl(4.2, .5, 22, 10), '#7b2d22', 0, 0, -90, -1.57);
    const tg = t.at(0, 0, 0).build(G); tg.children.forEach(m => { m.castShadow = false; });
    const pl = new T3.Mesh(new T3.PlaneGeometry(74, 5), new T3.MeshStandardMaterial({ roughness: .4, metalness: .4, map: textTex(1024, 70, (q, a, b) => { q.fillStyle = '#d8b061'; q.fillRect(0, 0, a, b); q.fillStyle = '#3a240f'; q.font = '700 40px Arial'; q.textAlign = 'center'; q.fillText('DOMOVINSKI RAT  ·  DALIBOR GRAKALIC', a / 2, 50); }) })); pl.position.set(0, bot - 1, HF + 6.1); G.add(pl);

    // mostovi
    const B = new Bake(); (def.bridges || []).forEach((b, i) => { const q = map.bridges[i], ry = b.u !== undefined ? PI / 4 : 0; if (RTS.MAKETA.bridge && RTS.MAKETA.bridge[map.id]) { B.at(q.x, 0, q.z, ry); RTS.MAKETA.bridge[map.id](B, b); return; } const n = Math.round(b.halfL * 2 / 1.1); B.at(q.x, 0, q.z, ry); for (let k = 0; k < n; k++) B.add(rbox(b.halfW * 2, .4, 1, .08), ['#9a6b3e', '#8a5d34', '#a87849'][k % 3], 0, .72, -b.halfL + (k + .5) * 1.1); for (const s of [-1, 1]) { for (let k = 0; k <= 8; k++) B.add(rbox(.5, 2, .5, .08), '#71482a', s * (b.halfW - .4), 1.6, -b.halfL + k * b.halfL / 4).add(cyl(.5, .6, 4, 8), '#5f3d24', s * (b.halfW - 1), -1.4, -b.halfL + k * b.halfL / 4); B.add(rbox(.35, .35, b.halfL * 2, .06), '#7d5230', s * (b.halfW - .4), 2.4, 0); } });

    // slapovi i drvene staze (Plitvice)
    const falls = []; if (['plitvice', 'miljevci', 'manjaca'].includes(map.id)) {
      const cliff = (cx, cz, n, h) => { for (let i = 0; i < n; i++) { const u = i - (n - 1) / 2, x = cx + u * 4.6, z = cz - Math.abs(u) * .7, y = h * (1 - Math.abs(u) / n * .9); B.at(x, -.5, z); for (let k = 0; k < 5; k++) B.add(ico(rr(2, 3), 1), ['#b9ab88', '#a79a7c', '#8f8a72', '#7f8a5a'][k % 4], rr(-1.4, 1.4), y * (k / 5) + .4, -2 + rr(-1, .6) - k * .3, rr(0, 3), rr(0, 3), 0); B.add(rbox(5, 1.2, 5.4, .5), snow ? '#f4f7fa' : '#7f9c3c', 0, y + 1.4, -3.4).add(ico(1.6, 1), '#fafcfd', rr(-2, 2), y + 1.6, -3); map.obstacles.push({ x, z: z - 3, r: 3.4 });
          if (i % 2 === 1 || n < 5) falls.push([x, z + 1, 3.1, y + 1.6]); } };
      if (map.id === 'plitvice') { cliff(-34, -46, 9, 9); cliff(54, 37, 7, 7); } else if (map.id === 'miljevci') { cliff(-64, -49, 9, 8); cliff(64, 19, 8, 7); }
      const walk = (lk, a0, a1, k) => { const L = Math.abs(a1 - a0) * (lk.rx + lk.rz) / 2 * k, n = Math.round(L / .85); for (let i = 0; i < n; i++) { const a = lerp(a0, a1, i / n), x = lk.x + Math.cos(a) * lk.rx * k, z = lk.z + Math.sin(a) * lk.rz * k, ry = Math.atan2(-Math.sin(a) * lk.rx, Math.cos(a) * lk.rz); B.at(x, .15, z, ry); B.add(rbox(2.6, .18, .78, .04), ['#9a6b3e', '#8a5d34', '#a87849'][i % 3]); if (i % 5 === 0) for (const s of [-1.2, 1.2]) B.add(cyl(.11, .13, 3, 6), '#5f3d24', s, -.6, 0).add(rbox(.12, 1.1, .12, .02), '#71482a', s, .55, 0); if (i % 5 === 2) for (const s of [-1.2, 1.2]) B.add(rbox(.08, .1, 4.3, .02), '#7d5230', s, 1, 0); if (snow && hash(i, a) > .6) B.add(rbox(1.2, .1, .7, .04), '#f7fafb', rr(-.6, .6), .13, 0); } };
      if (map.id === 'plitvice') { walk(def.lakes[0], .15, 2.6, .88); walk(def.lakes[1], 2.2, 4.4, .87); walk(def.lakes[2], .4, 2.5, .86); } else if (map.id === 'miljevci') def.lakes.forEach(q => walk(q, .3, 2.6, .86));
      if (map.id === 'plitvice') {
      // ulaz u park
      const gx = 62, gz = -62; const GR = .3; B.at(gx, hgt(gx, gz), gz, GR); for (const s of [-6, 6]) B.add(cyl(.5, .62, 8, 9), '#6b4526', s, 4, 0).add(rbox(2.2, 1.4, 2.2, .3), '#a39a8c', s, .5, 0).add(cyl(.62, .62, .3, 9), '#f7fafb', s, 8.1, 0); B.add(rbox(15, .8, .8, .2), '#7d5230', 0, 7.2, 0).add(rbox(9.4, 2, .4, .1), '#5b3a1f', 0, 5.6, 0).add(rbox(15.4, .3, 1.2, .12), '#f7fafb', 0, 7.7, 0);
      for (const s of [-1, 1]) { const sm = new T3.Mesh(new T3.PlaneGeometry(9, 1.7), new T3.MeshStandardMaterial({ roughness: .7, map: textTex(512, 96, (q, a, b) => { q.fillStyle = '#5b3a1f'; q.fillRect(0, 0, a, b); q.fillStyle = '#f6e7c6'; q.font = '700 46px Arial'; q.textAlign = 'center'; q.fillText('PLITVIČKA JEZERA', a / 2, 64); }) })); const off = s * .23; sm.position.set(gx + Math.sin(GR) * off, hgt(gx, gz) + 5.6, gz + Math.cos(GR) * off); sm.rotation.y = GR + (s < 0 ? PI : 0); G.add(sm); } }
    }
    falls.forEach(f => { const m = new T3.Mesh(new T3.PlaneGeometry(f[2], f[3] + 1, 1, 8), new T3.ShaderMaterial({ transparent: true, side: T3.DoubleSide, uniforms: { t: uTime }, vertexShader: 'varying vec2 u;void main(){u=uv;vec3 p=position;p.z+=pow(1.-uv.y,1.6)*1.3;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}', fragmentShader: 'varying vec2 u;uniform float t;float h(float x){return fract(sin(x*91.7)*437.5);}void main(){float c=floor(u.x*9.);float s=fract(u.y*1.6+t*(.9+h(c)*.5)+h(c+3.));float k=.72+.28*smoothstep(.2,.6,s)*smoothstep(1.,.7,s);float e=smoothstep(0.,.08,u.x)*smoothstep(1.,.92,u.x);gl_FragColor=vec4(mix(vec3(.62,.85,.88),vec3(1.),k*k),e*.93);}' })); m.position.set(f[0], f[3] / 2 - .2, f[1]); G.add(m); });
    E._mkFalls = falls;

    // stijene na preprekama (ista mjesta kao u pravilima igre)
    map.obstacles.forEach(o => { if (falls.some(f => Math.hypot(f[0] - o.x, f[1] - o.z) < 9)) return; B.at(o.x, hgt(o.x, o.z), o.z); if (def.urbanBlocks && o.r > 2.4) { (RTS.MAKETA.ruinBlock || house)(B, o.r * 1.35, o.r * 1.35, 3.6 + hash(o.x, o.z) * 2.5, snow, hash(o.z, o.x)); return; } for (let i = 0; i < 4; i++) { const a = i * 1.7, q = o.r * (i ? .45 : .72); B.add(ico(q, 1), ['#a19c90', '#8e897e', '#b0aa9b'][i % 3], i ? Math.cos(a) * o.r * .5 : 0, q * .5, i ? Math.sin(a) * o.r * .5 : 0, i, i * 2, 0, 'matte', .3); } if (snow) B.add(ico(o.r * .5, 1), '#f7fafb', 0, o.r * .72, 0); });
    E._mkSmoke = []; E._mkFlags = []; E._mkAvoid = []; if (RTS.MAKETA.mapArt) RTS.MAKETA.mapArt({ E, map, def, B, G, hgt, wet, road: (x, z) => roadAt(def, x, z), HF, snow });
    B.at(0, 0, 0).build(G);
    E._mkInst = []; E._mkPlants = () => { const B = new Bake();
    const spots = [[62, -62, 13], [-52, 16, 11], [18, -50, 11], [-76, 76, 16], [-72, 72, 18], [map.playerSpawn.x, map.playerSpawn.z, 24], [map.enemySpawn.x, map.enemySpawn.z, 24]];
    // staze: od baze preko kuća do neprijatelja, po stvarno prohodnom terenu
    const draw = (A, B2, hw) => { let q; try { q = RTS.PATH.find({ ...map }, A.x, A.z, B2.x, B2.z); } catch (_) { return; } if (!q || q.length < 1) return; q = [{ x: A.x, z: A.z }, ...q]; for (let k = 0; k < 3; k++) { const o = [q[0]]; for (let i = 0; i < q.length - 1; i++) { const a = q[i], b = q[i + 1]; o.push({ x: lerp(a.x, b.x, .25), z: lerp(a.z, b.z, .25) }, { x: lerp(a.x, b.x, .75), z: lerp(a.z, b.z, .75) }); } o.push(q[q.length - 1]); q = o; }
      q = q.map(a => ({ x: a.x + (noise(a.x * .09, a.z * .09) - .5) * 4, z: a.z + (noise(a.z * .09 + 40, a.x * .09) - .5) * 4 }));
      for (let i = 0; i < q.length - 1; i++) { const a = q[i], b = q[i + 1], dx = b.x - a.x, dz = b.z - a.z, L2 = dx * dx + dz * dz || 1, M = 8, px = v => (v / 300 + .5) * CN - .5; for (let j = Math.max(0, Math.floor(px(Math.min(a.z, b.z) - M))); j <= Math.min(CN - 1, px(Math.max(a.z, b.z) + M)); j++) for (let c = Math.max(0, Math.floor(px(Math.min(a.x, b.x) - M))); c <= Math.min(CN - 1, px(Math.max(a.x, b.x) + M)); c++) { const x = ((c + .5) / CN - .5) * 300, z = ((j + .5) / CN - .5) * 300, t = clamp(((x - a.x) * dx + (z - a.z) * dz) / L2, 0, 1), v = enc(Math.hypot(x - a.x - dx * t, z - a.z - dz * t) - hw), k = (j * CN + c) * 4 + 1; if (v < cd[k]) cd[k] = v; } } };
    const ps = map.playerSpawn, es = map.enemySpawn, hs = map.neutrals.filter(o => o.type === 'house').map(o => ({ x: o.x, z: o.z, t: (o.x - ps.x) * (es.x - ps.x) + (o.z - ps.z) * (es.z - ps.z) })).sort((a, b) => a.t - b.t); let prev = ps; hs.forEach(h => { draw(prev, h, 1.55); prev = h; }); draw(prev, es, 1.55); map.oreFields.forEach(o => { if (o.mesh.visible) draw(Math.hypot(o.x - ps.x, o.z - ps.z) < Math.hypot(o.x - es.x, o.z - es.z) ? ps : es, o, 1.7); });
    // polja s međama
    if (P.fields) for (let u = -140; u < 130; u += 31) for (let v = -140; v < 130; v += 25) { const f = hash(u, v); if (f > P.fields) continue; const x0 = u + 2, x1 = u + 29, z0 = v + 2, z1 = v + 23, ty = 1 + Math.floor(hash(v, u) * 3); for (let z = z0; z < z1; z += .28) for (let x = x0; x < x1; x += .28) { if (roadAt(def, x, z) < 1.4 || pathD(x, z) < 1.2 || wet(x, z) || hgt(x, z) > 2.2 || Math.min(Math.hypot(x - ps.x, z - ps.z), Math.hypot(x - es.x, z - es.z)) < 27 || map.neutrals.some(o => Math.hypot(x - o.x, z - o.z) < 6)) continue; const k = at(x, z), e = Math.min(x - x0, x1 - x, z - z0, z1 - z); cd[k + 2] = Math.round(clamp(e / 1.2, .1, 1) * 255); cd[k + 3] = Math.round(ty / 4 * 255); } }
    ctl.needsUpdate = true;
    const av = E._mkAvoid || [], free = (x, z, m) => !av.some(o => Math.hypot(x - o[0], z - o[1]) < o[2] + .6 + m * .4) && Math.abs(x) < HF - 3 && Math.abs(z) < HF - 3 && !wet(x, z) && !shore(x, z, m) && !map.isOnBridge(x, z) && roadAt(def, x, z) > m && pathD(x, z) > m * .7 && !field(x, z) && !map.neutrals.some(o => Math.hypot(x - o.x, z - o.z) < 3.6 + m) && !map.oreFields.some(o => o.mesh.visible && Math.hypot(x - o.x, z - o.z) < 9 + m) && !spots.some(s => Math.hypot(x - s[0], z - s[1]) < s[2]) && !map.obstacles.some(o => Math.hypot(x - o.x, z - o.z) < o.r + m);
    for (let i = 0; i < 90; i++) { const x = rr(-HF, HF), z = rr(-HF, HF); if (!free(x, z, 1.5)) continue; const s = rr(.4, 1.1); B.at(x, hgt(x, z), z); if (i % 5) B.add(ico(s, 1), '#a39e92', 0, s * .4, 0, i, i, 0, 'matte', .3).add(ico(s * .7, 1), snow ? '#f7fafb' : '#8a9a4a', 0, s * .72, 0); else B.at(x, hgt(x, z), z, i).add(cyl(.42, .46, 3.6, 10), '#6d4a2f', 0, .42, 0, 0, 0, 1.57).add(cyl(.36, .36, 3.64, 10), '#cfa976', 0, .42, 0, 0, 0, 1.57).add(rbox(3, .16, .5, .06), snow ? '#f7fafb' : '#7f9c3c', 0, .84, 0); }
    B.at(0, 0, 0).build(G);

    // drveće
    const inst = (b, L, sway, cast = true) => { const g = b.geos().matte, mt = new T3.MeshStandardMaterial({ vertexColors: true, roughness: .85, side: cast ? T3.DoubleSide : T3.FrontSide }); mt.onBeforeCompile = s => { s.uniforms.uTime = uTime; s.vertexShader = 'uniform float uTime;\n' + s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed=position;\n#ifdef USE_INSTANCING\nfloat ph=instanceMatrix[3].x*.2+instanceMatrix[3].z*.3;transformed.x+=position.y*${sway.toFixed(3)}*sin(uTime*1.4+ph);transformed.z+=position.y*${sway.toFixed(3)}*.6*cos(uTime*1.1+ph);\n#endif`); };
      const cells = {}; L.forEach(q => { const k = Math.floor((q[0] + 150) / 100) + '_' + Math.floor((q[1] + 150) / 100); (cells[k] || (cells[k] = [])).push(q); }); // po poljima, da se crta samo ono što je u kadru
      for (const k in cells) { const l = cells[k], ig = g.clone(), im = new T3.InstancedMesh(ig, mt, l.length), o = new T3.Object3D(); let mx = 0, mz = 0; l.forEach(q => { mx += q[0] / l.length; mz += q[1] / l.length; }); l.forEach((q, i) => { o.position.set(q[0], hgt(q[0], q[1]) - .1, q[1]); o.rotation.y = hash(q[0], q[1]) * 6.28; o.scale.setScalar(q[2]); o.updateMatrix(); im.setMatrixAt(i, o.matrix); const v = .86 + hash(q[1], q[0]) * .28; im.setColorAt(i, _c.setRGB(v, v, v)); }); ig.boundingSphere = new T3.Sphere(new T3.Vector3(mx, 4, mz), 78); im.castShadow = cast; im.receiveShadow = true; G.add(im); (E._mkInst || (E._mkInst = [])).push({ im, l }); } };
    const pine = b => { b.add(cyl(.2, .36, 2, 7), '#6a4a30', 0, .9, 0); for (let k = 0; k < 5; k++) { const r = 2.05 - k * .37, y = 2 + k * 1.15, g = new T3.ConeGeometry(r, 1.9, 10, 1), q = g.attributes.position; for (let i = 0; i < q.count; i++) if (q.getY(i) < 0) { const a = Math.atan2(q.getZ(i), q.getX(i)), z = 1 + .13 * Math.cos(a * 5 + k * 2); q.setXYZ(i, q.getX(i) * z, q.getY(i) - .12 * Math.cos(a * 5 + k * 2), q.getZ(i) * z); } g.computeVertexNormals(); b.add(g, ['#2f5f45', '#376a4a', '#3f7450', '#477c55', '#50865c'][k], 0, y, 0, 0, k, 0); if (snow) { const s = new T3.ConeGeometry(r * .72, 1.25, 9, 1); b.add(s, '#f4f8fb', .06, y + .42, .04, .04, k * 1.3, .04); } } };
    const LC = P.leaf || ['#7f9a35', '#8fa53c', '#74902f', '#9db045'], leaf = b => { b.add(cyl(.22, .4, 3, 7), '#6d4a2f', 0, 1.4, 0); [[1.9, 0, 4.2, 0, LC[0]], [1.4, 1.1, 3.6, .5, LC[1]], [1.25, -1, 3.8, -.5, LC[2]], [1.1, .1, 5.6, .1, LC[3]]].forEach(q => { const g = new T3.IcosahedronGeometry(q[0], 1), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), s = 1 + (noise(x * 2.4 + 20, z * 2.4 + y * 2 + 20) - .5) * .4; a.setXYZ(i, x * s, y * s, z * s); } g.computeVertexNormals(); b.add(g, q[4], q[1], q[2], q[3], 0, 0, 0, 'matte', .3); }); };
    const cyp = b => { b.add(cyl(.2, .3, 1.4, 7), '#6d4a2f', 0, .6, 0); for (let k = 0; k < 5; k++) b.add(ico(1.05 - k * .15, 1), ['#35582f', '#3d6335', '#456d3b'][k % 3], 0, 1.7 + k * 1.15, 0); };
    const bush = b => { for (let i = 0; i < 9; i++) b.add(cyl(.015, .05, 1.5, 4), i % 2 ? '#7a5a3a' : '#96704a', Math.cos(i * .7) * .2, .6, Math.sin(i * .7) * .2, Math.sin(i * .7) * .5, 0, -Math.cos(i * .7) * .5); if (snow) b.add(ico(.3, 1), '#f4f8fb', 0, .1, 0); };
    const tuft = b => { for (let i = 0; i < 6; i++) b.add(cyl(.01, .06, .8, 3), i % 2 ? '#b5a860' : '#8f9550', Math.cos(i * 1.05) * .14, .35, Math.sin(i * 1.05) * .14, Math.sin(i * 1.05) * .4, 0, -Math.cos(i * 1.05) * .4); };
    const reed = b => { for (let i = 0; i < 4; i++) b.add(cyl(.03, .045, 2.2, 4), '#a89a58', i * .2 - .3, 1, hash(i, 2) * .4, .06 * i, 0, .08).add(cyl(.08, .08, .45, 6), '#6a4020', i * .2 - .2, 2.1, hash(i, 2) * .4); };
    const put = (n, m, s0, s1, thr) => { const L = []; for (let i = 0; i < n; i++) { const x = rr(-HF, HF), z = rr(-HF, HF); if (free(x, z, m) && noise(x * .045 + 3, z * .045 + 8) > (thr === .52 && P.dense || thr)) L.push([x, z, rr(s0, s1)]); } return L; };
    const mix = P.mix, TR = { pine, leaf, cypress: cyp }; let L = []; put(2300, 3, .8, 1.4, .52).forEach(q => { if (!L.some(o => Math.hypot(o[0] - q[0], o[1] - q[1]) < 3.4)) L.push(q); }); L = L.slice(0, P.dense ? 560 : 520); let b = new Bake(); TR[P.tree](b); inst(b, L, .006);
    if (P.tree !== 'leaf' && !snow) { b = new Bake(); leaf(b); inst(b, put(mix || 110, 3, .7, 1.1, .35), .008); }
    b = new Bake(); bush(b); inst(b, put(500, 1, .8, 1.5, .3), .02); b = new Bake(); tuft(b); inst(b, put(snow ? 1300 : 2600, .5, .7, 1.4, .2), .05);
    if (map.waterMesh) { L = []; for (let i = 0; i < 5000 && L.length < 420; i++) { const x = rr(-HF, HF), z = rr(-HF, HF); if (!wet(x, z)) continue; const s = shore(x, z, 2.2); if (s > .2 && s < .7 && !map.isOnBridge(x, z)) L.push([x, z, rr(1.2, 1.7)]); } b = new Bake(); reed(b); const g0 = L; inst(b, g0, .03); }
    // gusta trava, cvijeće, kamenčići uz puteve, suhozidi i ograde
    if (!snow) { const c1 = '#' + C0(P.c, 1.12), c2 = '#' + C0(P.a, 1.14), c3 = '#' + C0(P.b, 1.14), blade = (b, n, h, sp) => { for (let i = 0; i < n; i++) { const a = i * 2.4, q = sp * Math.sqrt(i / n), l = .34 + (i % 3) * .14, x = Math.cos(a) * q, z = Math.sin(a) * q, hh = h * (.7 + hash(i, 5) * .5), g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute([-.075 * Math.sin(a), 0, .075 * Math.cos(a), .075 * Math.sin(a), 0, -.075 * Math.cos(a), Math.cos(a) * l * hh, hh, Math.sin(a) * l * hh, .075 * Math.sin(a), 0, -.075 * Math.cos(a), -.075 * Math.sin(a), 0, .075 * Math.cos(a), Math.cos(a) * l * hh, hh, Math.sin(a) * l * hh], 3)); g.setAttribute('normal', new T3.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); b.add(g, [c1, c2, c3][i % 3], x, 0, z); } };
      b = new Bake(); blade(b, 10, .8, .55); inst(b, put(15000, .25, .7, 1.35, .3), .05, false); b = new Bake(); blade(b, 8, 1.2, .35); inst(b, put(2600, .4, .8, 1.3, .45), .06, false);
      b = new Bake(); for (let i = 0; i < 6; i++) { const x = Math.cos(i * 2.4) * .16 * i, z = Math.sin(i * 2.4) * .16 * i, h = .5 + hash(i, 9) * .35; b.add(cyl(.018, .025, h, 3), c1, x, h / 2, z).add(ico(.095, 0), ['#fffaf0', '#f2c53d', '#fffaf0', '#d8402f', '#f2c53d', '#8f6fc4'][i], x, h, z); } inst(b, put(900, .5, .8, 1.3, .5), .05, false); }
    const st = b2 => { b2.add(ico(.34, 0), '#' + C0(P.rock, 1), 0, .12, 0, 1, 2, 0).add(ico(.2, 0), '#' + C0(P.rock, .88), .5, .07, .2, 2, 1, 0).add(ico(.15, 0), '#' + C0(P.rock, 1.08), -.3, .06, .42, .5, 1, 1); }; b = new Bake(); st(b); L = []; for (let i = 0; i < 16000 && L.length < 750; i++) { const x = rr(-HF + 3, HF - 3), z = rr(-HF + 3, HF - 3), a = Math.min(roadAt(def, x, z), pathD(x, z)); if (a > .1 && a < 1.1 && !wet(x, z) && !map.isOnBridge(x, z) && !field(x, z)) L.push([x, z, rr(.6, 1.5)]); } if (L.length) inst(b, L, 0, false);
    const F = new Bake(); let cnt = 0; for (let i = 0; i < 260 && cnt < (P.stony ? 34 : 18); i++) { const x = rr(-120, 120), z = rr(-120, 120), a = rr(0, 3.14), n = 6 + Math.floor(rr(0, 8)); let ok = true; for (let k = 0; k <= n; k++) if (!free(x + Math.cos(a) * k * 1.5, z + Math.sin(a) * k * 1.5, 1)) { ok = false; break; } if (!ok) continue; cnt++; for (let k = 0; k <= n; k++) { const X = x + Math.cos(a) * k * 1.5, Z = z + Math.sin(a) * k * 1.5; F.at(X, hgt(X, Z), Z, -a); if (P.stony) for (let j = 0; j < 5; j++) F.add(box([.58, .7, .82][(j + k) % 3], [.34, .44][k % 2], [.52, .66][j % 2]), '#' + C0(P.rock, rr(.82, 1.08)), -.6 + (j % 3) * .55 + (j > 2 ? .28 : 0), .2 + (j > 2 ? .4 : 0), rr(-.08, .08), 0, rr(-.2, .2), rr(-.1, .1)); else { F.add(rbox(.16, 1.15, .16, .03), '#7d5a38', 0, .5, 0, 0, 0, rr(-.06, .06)); if (k < n) for (const y of [.45, .85]) F.add(rbox(1.5, .11, .07, .02), y > .5 ? '#96704a' : '#87633f', .75, y, .06, 0, 0, rr(-.03, .03)); } } } F.at(0, 0, 0).build(G);
    };
  }
  // boja kao heksadecimalni zapis, posvijetljena ili potamnjena
  function C0(h, k) { const c = new T3.Color(h); c.setRGB(Math.min(1, c.r * k), Math.min(1, c.g * k), Math.min(1, c.b * k)); return c.getHexString(); }
  // kuća: lokalno središte u (0,0,0) trenutnog Bake.at
  function house(b, w, l, hw, snow, h = .5, wall) { const wc = wall || ['#e9d9b4', '#d3dad0', '#e3b98a', '#dfae9b'][Math.floor(h * 4) % 4], rh = w * .42, a = Math.atan2(rh, w / 2), L = (w / 2 + .5) / Math.cos(a), rows = Math.max(4, Math.round(L / .7)), cols = Math.max(3, Math.round((l + 1) / .95)), tw = (l + 1) / cols, tc = new T3.Color();
    b.add(rbox(w + .3, 1, l + .3, .1), '#8d8375', 0, .2, 0).add(rbox(w, hw, l, .08), wc, 0, hw / 2 + .3, 0, 0, 0, 0, 'matte', .25); const s = new T3.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, rh); const g = new T3.ExtrudeGeometry(s, { depth: l - .1, bevelEnabled: false }); b.add(g, wc, 0, hw + .28, -l / 2 + .05);
    for (const sd of [-1, 1]) for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) { const u = (r + .5) / rows * L, sn = snow && noise(k * .5 + h * 30, r * .6 + sd * 5) > .36; tc.set(sn ? '#f3f7fa' : '#b0502f').offsetHSL(0, 0, rr(-.04, .03)); b.add(box(L / rows + .12, sn ? .26 : .16, tw - .03), tc, sd * u * Math.cos(a), hw + .38 + rh - u * Math.sin(a), -(l + 1) / 2 + (k + .5) * tw, 0, 0, -sd * (a - .06)); }
    b.add(rbox(.7, 1.5, .7, .06), '#a4553c', w * .2, hw + rh + .2, -l * .2); if (snow) b.add(rbox(.85, .2, .85, .06), '#f7fafb', w * .2, hw + rh + 1, -l * .2);
    for (const f of [-1, 1]) for (const u of [-1, 1]) { b.add(rbox(1.1, 1.25, .16, .04), '#f4eddc', u * w * .27, 2, f * l / 2).add(box(.82, .96, .22), '#35505c', u * w * .27, 2, f * l / 2, 0, 0, 0, 'paint').add(box(.08, .96, .26), '#f4eddc', u * w * .27, 2, f * l / 2); for (const e of [-1, 1]) b.add(rbox(.34, 1.2, .24, .03), '#3f6b4a', u * w * .27 + e * .76, 2, f * l / 2); }
    b.add(rbox(1, 1.9, .24, .05), '#6c4123', 0, 1.2, l / 2 + .02); }
  function cabin(b) { for (let i = 0; i < 7; i++) { for (const s of [-1, 1]) b.add(cyl(.27, .27, 6.4, 9), i % 2 ? '#8a5d34' : '#7a5029', 0, .4 + i * .5, s * 2.3, 0, 0, 1.57).add(cyl(.27, .27, 5.2, 9), i % 2 ? '#7a5029' : '#8a5d34', s * 2.8, .62 + i * .5, 0, 1.57); }
    b.add(box(5.4, 3.4, 4.4), '#4a321d', 0, 1.8, 0).add(rbox(1.2, 2.2, .3, .05), '#4f3219', -1, 1.3, 2.55).add(rbox(1.3, 1.1, .3, .05), '#d9c59a', 1.3, 2, 2.55).add(box(1, .8, .34), '#ffd27a', 1.3, 2, 2.55, 0, 0, 0, 'paint'); const s = new T3.Shape(); s.moveTo(-2.4, 0); s.lineTo(2.4, 0); s.lineTo(0, 2); b.add(new T3.ExtrudeGeometry(s, { depth: 5.8, bevelEnabled: false }), '#6b4526', -2.9, 3.8, 0, 0, 1.57);
    for (const d of [-1, 1]) for (let i = 0; i < 5; i++) b.add(rbox(7.2, .26, .85, .06), i < 1 ? '#6b4a2e' : '#f1f6f9', 0, 3.75 + i * .5, d * (2.95 - i * .62), d * .7); b.add(rbox(7.3, .4, 1, .15), '#f7fafb', 0, 6.15, 0).add(rbox(.8, 1.8, .8, .08), '#8f877a', 1.9, 6.2, -.8).add(cyl(.5, .5, 1.4, 9), '#8a5d34', -3.8, .5, 2, 0, 0, 1.57).add(cyl(.5, .5, 1.4, 9), '#7a5029', -3.8, .5, .9, 0, 0, 1.57).add(cyl(.5, .5, 1.4, 9), '#94683d', -3.8, 1.35, 1.45, 0, 0, 1.57); }

  // ---------- čestice od vate ----------
  const PN = 340, Q = []; let pm, pi = 0; const o3 = new T3.Object3D();
  function puff(x, y, z, vx, vy, vz, s, l, c, g = 0, grow = 1) { if (!pm) return; const i = pi++ % PN; Q[i] = { x, y, z, vx, vy, vz, s, l, t: l, g, grow }; pm.setColorAt(i, _c.set(c).convertSRGBToLinear()); pm.instanceColor.needsUpdate = true; }
  function parts(dt) { for (let i = 0; i < PN; i++) { const p = Q[i]; if (p && p.t > 0) { p.t -= dt; p.vy -= p.g * dt; const k = Math.exp(-1.4 * dt); p.vx *= k; p.vz *= k; if (!p.g) p.vy *= Math.exp(-.5 * dt); p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const u = 1 - p.t / p.l; o3.position.set(p.x, p.y, p.z); o3.rotation.set(i, i * 2 + u, 0); o3.scale.setScalar(Math.max(.001, p.s * (p.grow ? Math.min(1, u * 5 + .3) * (1 - u * u * u) * (1 + u * .8) : 1 - u))); } else o3.scale.setScalar(.0001); o3.updateMatrix(); pm.setMatrixAt(i, o3.matrix); } pm.instanceMatrix.needsUpdate = true; }

  // ---------- slika ----------
  let rt, qs, qc, qm; const sz = new T3.Vector2();
  function makePost(r) { qs = new T3.Scene(); qc = new T3.OrthographicCamera(-1, 1, 1, -1, 0, 1); qm = new T3.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: { t: { value: null }, r: { value: new T3.Vector2() } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: `varying vec2 u;uniform sampler2D t;uniform vec2 r;void main(){vec3 c=texture2D(t,u).rgb;float b=smoothstep(.36,.6,abs(u.y-.5));if(b>.03){vec3 s=c;for(int i=0;i<8;i++){float f=float(i);float a=f*2.399;s+=texture2D(t,u+vec2(cos(a),sin(a))*sqrt((f+.5)/8.)*b*r).rgb;}c=s/9.;}float g=dot(c,vec3(.3,.59,.11));c=mix(vec3(g),c,1.12);vec2 v=u-.5;c*=1.-dot(v,v)*.22;gl_FragColor=vec4(c,1.);}` }); qs.add(new T3.Mesh(new T3.PlaneGeometry(2, 2), qm)); }
  GFX.render = function (E) { const r = E.renderer; if (!E.running || GFX.level < 1) return r.render(E.scene, E.camera); if (!qm) makePost(r); r.getDrawingBufferSize(sz); if (!rt || rt.width !== sz.x || rt.height !== sz.y) { if (rt) rt.dispose(); const X = r.capabilities.isWebGL2 ? T3.WebGLMultisampleRenderTarget : T3.WebGLRenderTarget; rt = new X(sz.x, sz.y, { encoding: T3.sRGBEncoding }); qm.uniforms.t.value = rt.texture; qm.uniforms.r.value.set(.0055 * sz.y / sz.x, .0055); } r.setRenderTarget(rt); r.render(E.scene, E.camera); r.setRenderTarget(null); r.render(qs, qc); };

  let ENG; const init = GFX.init;
  GFX.init = function (E) {
    init.call(this, E); ENG = E; const r = E.renderer; r.outputEncoding = T3.sRGBEncoding; r.toneMapping = T3.NoToneMapping;
    const es = new T3.Scene(); es.add(new T3.Mesh(new T3.SphereGeometry(50, 16, 12), new T3.ShaderMaterial({ side: T3.BackSide, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;void main(){vec3 c=mix(vec3(.30,.20,.12),vec3(.60,.61,.63),smoothstep(-.3,.6,p.y));c+=vec3(5.,4.4,3.4)*smoothstep(.88,.96,dot(p,normalize(vec3(.55,.68,.45))));gl_FragColor=vec4(c,1.);\n#include <encodings_fragment>\n}' })));
    E.scene.environment = new T3.PMREMGenerator(r).fromScene(es, .03).texture; r.toneMapping = T3.ACESFilmicToneMapping; r.toneMappingExposure = .6;
    pm = new T3.InstancedMesh(new T3.IcosahedronGeometry(1, 1), new T3.MeshStandardMaterial({ roughness: 1 }), PN); pm.frustumCulled = false; for (let i = 0; i < PN; i++) pm.setColorAt(i, _c.set('#fff')); E.scene.add(pm); parts(0);
    if (GFX.level === 2) { r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); r.setSize(innerWidth, innerHeight); }
    E.camera.fov = 34; E.camera.near = 4; E.camera.far = 1500; E.camera.updateProjectionMatrix();
  };
  const onWorld = GFX.onWorld;
  GFX.onWorld = function (E, w) { onWorld.call(this, E, w); world(E, w); const n = w.isNight; E.sunLight.color.copy(C(n ? '#a9c2f0' : '#ffe0b4')); E.sunLight.intensity = n ? 1.3 : (w.isSnow || E.map.def.biome === 'snow') ? 2.15 : 2.9; E.ambLight.color.copy(C(n ? '#6d86c0' : '#d4e4ff')); E.ambLight.groundColor.copy(C('#8a6a42')); E.ambLight.intensity = n ? .7 : .55; E.renderer.toneMappingExposure = n ? .62 : E.map.def.biome === 'snow' ? .6 : .55; E.scene.environment && (E.map.groundMesh.material.envMapIntensity = .8);
    E.scene.fog.color.copy(C(n ? '#2a2c3c' : '#d9b184')); E.scene.fog.near = 260; E.scene.fog.far = 900; E.scene.children.forEach(o => { const u = o.material && o.material.uniforms; if (u && u.horizon && u.top) { u.horizon.value.set(n ? '#3a3444' : '#dcb488'); u.top.value.set(n ? '#14182a' : '#efd3a6'); u.ground.value.set(n ? '#2a2430' : '#a87c4c'); } }); };
  const frame = GFX.frame;
  GFX.frame = function (E, dt, raw) { frame.call(this, E, dt, raw); uTime.value += raw; if (!E.running) return; if (dt) { for (const f of E._mkFalls || []) if (Math.random() < dt * 5) puff(f[0] + R(-1.5, 1.5), 0, f[1] + 1.5, R(-1, 1), R(.8, 2), R(.4, 1.6), R(.25, .6), R(.7, 1.2), '#f2fbfb');
      for (const u of E.units) { const m = u.mesh && u.mesh.userData.man; if (!m || u.dead) continue; const s = Math.abs(u.mesh.userData.legs[0].rotation.x); m.position.y = .12 + (s ? (.65 - s) * .16 : 0); m.rotation.x = s ? .1 : 0; if (s && Math.random() < dt * 3) puff(u.x, u.y + .2, u.z, R(-.4, .4), R(.4, .9), R(-.4, .4), R(.12, .24), .5, E.map.def.biome === 'snow' ? '#eef3f6' : '#cdb58d'); }
      for (const e of E.effects) if (e.kind === 'topple') { const t = 4 - e.life; e.mesh.rotation.x = -Math.min(1.5, t * t * 9); e.mesh.position.y = e.y + (e.life < .8 ? (e.life - .8) * 2 : .1); } }
    parts(dt); };
  const wind = (x, y, z, r, k = 1) => { for (let i = 0; i < 15 * k; i++) { const a = R(0, 6.28), v = R(.6, 1.7) * r; puff(x, y + .4, z, Math.cos(a) * v, R(2, 7), Math.sin(a) * v, R(.16, .32) * r, R(.6, 1.5), ['#ffdf8a', '#ff9c3a', '#5a4d43', '#8b7d70'][i % 4]); } for (let i = 0; i < 9; i++) { const a = R(0, 6.28); puff(x, y + .2, z, Math.cos(a) * R(3, 9), R(6, 12), Math.sin(a) * R(3, 9), R(.12, .3), R(.7, 1.2), i % 2 ? '#5f4327' : '#e9eef2', 20, 0); } };
  GFX.explosion = (x, y, z, r) => wind(x, y, z, r); GFX.smoke = (x, y, z, d = true) => puff(x + R(-.5, .5), y, z + R(-.5, .5), .6, R(1.6, 2.6), .2, R(.5, .9), R(1.6, 2.6), d ? '#57504a' : '#d6cfc2');
  GFX.spark = (x, y, z) => { for (let i = 0; i < 4; i++) puff(x, y, z, R(-4, 4), R(2, 6), R(-4, 4), R(.08, .16), .4, i % 2 ? '#ffd35a' : '#fff3c8', 14, 0); };
  GFX.muzzle = (x, y, z, h) => { for (let i = 0; i < (h ? 7 : 2); i++) puff(x, y, z, R(-1, 1), R(.3, 1.6), R(-1, 1), h ? R(.35, .7) : R(.16, .28), h ? .7 : .3, i % 2 ? '#e8dfd0' : '#ffc55a'); };

  // ---------- kućice, sanduci, kraj borca, kamera ----------
  window.addEventListener('DOMContentLoaded', () => {
    const E = RTS.ENGINE_REF; if (!E) return;
    const dry = (x, z) => { for (let r = 0; r < 24; r += 1) for (const d of DIRS) if (DIRS.every(k => !E.map.isWater(x + d[0] * r + k[0] * 5, z + d[1] * r + k[1] * 5))) return [x + d[0] * r, z + d[1] * r]; return [x, z]; };
    const cab = E._spawnScriptCabin; E._spawnScriptCabin = function (x, z) { const n = this.scriptState.meshes.length; cab.apply(this, arguments); const g = this.scriptState.meshes[n]; if (g) { g.children.forEach(c => { c.visible = false; }); const b = new Bake(); cabin(b); b.build(g).rotation.y = .5; } };
    const pick = E._spawnScriptPickup; E._spawnScriptPickup = function (kind, x, z) { const q = dry(x, z); pick.call(this, kind, q[0], q[1]); const p = this.scriptState.pickups[this.scriptState.pickups.length - 1]; if (!p) return; p.box.geometry.dispose(); p.box.geometry = new T3.BufferGeometry(); const a = kind === 'ammo'; p.box.add(part('pk' + kind, b => b.add(rbox(2.4, 1.3, 1.6, .14), a ? '#59643a' : '#f4f1e8', 0, 0, 0, 0, 0, 0, 'paint').add(box(.4, 1.34, 1.64), a ? '#e2b13b' : '#3b8a6d', 0, 0, 0, 0, 0, 0, 'paint').add(rbox(.8, .22, .22, .06), '#3a2b1c', 0, .75, 0))); };
    const mine = E._spawnScriptMine; E._spawnScriptMine = function (x, z, r) { const q = dry(x, z); return mine.call(this, q[0], q[1], r); };
    const die = E.destroyUnit; E.destroyUnit = function (u) { const inf = u && !u.dead && u.def.cat === 'infantry' && !u.garrisonedIn && u.mesh && u.mesh.visible, x = u.x, y = u.y, z = u.z, ry = u.rotY; const r = die.apply(this, arguments); if (inf && u.dead) { const m = MODELS.createUnit(u.typeId, u.faction); m.rotation.order = 'YXZ'; m.position.set(x, y, z); m.rotation.y = ry || 0; this.scene.add(m); this.effects.push({ kind: 'topple', mesh: m, y, life: 4, maxLife: 4 }); } return r; };
    const land = MAPS.buildFullLandscape, houses = map => map.neutrals.forEach(n => { if (n.type !== 'house' || n._mk) return; n._mk = 1; const k = n.mesh.children; k.forEach((c, i) => { if (i < k.length - 2) c.visible = false; }); const b = new Bake(); (RTS.MAKETA.ruinHouse || house)(b, 5, 5.6, 3, map.def.biome === 'snow', hash(n.x, n.z)); b.build(n.mesh); });
    // Vanjski krajolik zamjenjuje stol; kuće za pješadiju postavlja houses.js pa im samo mijenjamo izgled
    MAPS.buildFullLandscape = function (scene, map) { const gp = map.groundMesh.geometry.attributes.position, keep = gp.array.slice(), wm = map.waterMesh, wc = wm && wm.material.color.clone(); const o = land.apply(this, arguments); gp.array.set(keep); gp.needsUpdate = true; if (wm) { wm.material.color.copy(wc); wm.material.emissive.setHex(0); wm.scale.set(1, 1, 1); } map.neutrals.slice().forEach(n => { if (n.type !== 'house' || !DIRS.concat([[0, 0]]).some(k => map.isOnBridge(n.x + k[0] * 4, n.z + k[1] * 4))) return; map.neutrals.splice(map.neutrals.indexOf(n), 1); const i = map.obstacles.findIndex(q => q.x === n.x && q.z === n.z); if (i >= 0) map.obstacles.splice(i, 1); map.group.remove(n.mesh); }); (o || []).forEach(p => { if (p.group) p.group.visible = false; }); houses(map); if (E._mkPlants) { const f = E._mkPlants; E._mkPlants = null; f(); } return o; };
    const props = MAPS.buildMissionProps; MAPS.buildMissionProps = function () { const o = props.apply(this, arguments) || []; o.forEach(p => { if (!p.group) return; const [sc, fl] = p.group.children; if (sc) { sc.scale.setScalar(.5); sc.material.color.copy(C('#4a3a2c')); sc.material.opacity = .6; } if (fl) { fl.material.color.copy(C('#ff9c3a')); fl.material.opacity = .95; } p.group.add(part('fire', b => { for (let i = 0; i < 5; i++) b.add(cyl(.2, .24, 2.2, 8), i % 2 ? '#4a3220' : '#5f4327', Math.cos(i * 1.26) * .5, .35, Math.sin(i * 1.26) * .5, 1.1, -i * 1.26 + 1.57, 0); for (let i = 0; i < 9; i++) b.add(ico(.35, 1), '#8f897c', Math.cos(i * .7) * 1.6, .15, Math.sin(i * .7) * 1.6); })); }); return o; };
    // oko zgrada se krči drveće i trava
    const clear = (x, z, r) => { const m0 = new T3.Matrix4().makeScale(0, 0, 0); (E._mkInst || []).forEach(q => { let c = false; q.l.forEach((t, i) => { if (Math.abs(t[0] - x) < r && Math.abs(t[1] - z) < r) { q.im.setMatrixAt(i, m0); c = true; } }); if (c) q.im.instanceMatrix.needsUpdate = true; }); };
    const sb = E.spawnBuilding; E.spawnBuilding = function (type, side, x, z, first) { const sz = (RTS.DATA.BUILDINGS[type] || {}).size || 4;
      // početne zgrade ne smiju stajati u stijeni, ruševini ni vodi: pomakni na najbliže slobodno mjesto
      if (first && this.map) { const ok = (X, Z) => Math.abs(X) < 140 && Math.abs(Z) < 140 && !this.map.isWater(X, Z) && !DIRS.some(d => this.map.isWater(X + d[0] * sz * .8, Z + d[1] * sz * .8)) && !this.map.obstacles.some(o => Math.hypot(o.x - X, o.z - Z) < o.r + sz * .85) && !this.buildings.some(b => !b.dead && Math.hypot(b.x - X, b.z - Z) < b.radius + sz * .9), bad = !ok(x, z) && (this.map.isWater(x, z) || this.map.obstacles.some(o => Math.hypot(o.x - x, o.z - z) < o.r + sz * .7)); if (bad) find: for (let r = 2; r < 26; r += 2) for (let i = 0; i < 16; i++) { const X = x + Math.cos(i * .3927) * r, Z = z + Math.sin(i * .3927) * r; if (ok(X, Z)) { x = X; z = Z; break find; } } }
      const b = sb.call(this, type, side, x, z, first); if (b) clear(x, z, (b.def.size || 4) + 2.6); return b; };
    const pl = MAPS.buildFullLandscape; MAPS.buildFullLandscape = function () { const o = pl.apply(this, arguments); E.buildings.forEach(b => { if (!b.dead) clear(b.x, b.z, (b.def.size || 4) + 2.6); }); return o; };
    // promjena jezika usred bitke: naziv misije, cilj i gumb "svi"
    const ALL = { hr: 'SVI', de: 'ALLE', en: 'ALL' }, SK = { hr: ['Brza bitka', 'Uništi neprijateljsku bazu'], de: ['Schnellgefecht', 'Zerstöre die feindliche Basis'], en: ['Skirmish', 'Destroy enemy base'] };
    const relabel = () => { const l = SK[RTS.I18N.lang] ? RTS.I18N.lang : 'hr', q = (id, t) => { const e = document.getElementById(id); if (e && t) e.textContent = t; }; document.querySelectorAll('#quick-controls button').forEach(b => { if (Object.values(ALL).includes(b.textContent.trim())) b.textContent = ALL[l]; }); if (!E.running) return; const m = E.mission; q('hud-mission-name', m ? m.title[l] || m.title.hr : SK[l][0]); q('hud-objective', m ? RTS.MISSIONS.getObjText(m, l) : SK[l][1]); };
    const sl = RTS.I18N.setLang; RTS.I18N.setLang = function () { const o = sl.apply(this, arguments); relabel(); return o; };
    // nitko ne smije početi misiju u jezeru
    const ss = E._setupScriptedMission; E._setupScriptedMission = function () { const o = ss.apply(this, arguments); this.units.forEach(u => { if (u.def.isAir || !this.map.isWater(u.x, u.z)) return; const d = dry(u.x, u.z); u.x = d[0]; u.z = d[1]; u.y = this.getHeight(u.x, u.z); u.mesh.position.set(u.x, u.y, u.z); }); return o; };
    const fin = E._finalizeStart; E._finalizeStart = function () { const r = fin.apply(this, arguments), tall = innerWidth < innerHeight; this.camDist = tall ? 60 : 55; this.camPitch = .74; relabel(); return r; };
    const bar = document.querySelector('.top-actions'), H = document.documentElement, rq = H.requestFullscreen || H.webkitRequestFullscreen;
    if (bar && rq && (document.fullscreenEnabled || document.webkitFullscreenEnabled)) { const f = document.createElement('button'); f.className = 'icon-btn'; f.title = 'Cijeli ekran'; f.textContent = '⛶'; f.onclick = () => { try { const q = document.fullscreenElement || document.webkitFullscreenElement ? (document.exitFullscreen || document.webkitExitFullscreen).call(document) : rq.call(H, { navigationUI: 'hide' }); if (q && q.catch) q.catch(() => {}); } catch (_) {} }; bar.prepend(f); }
  });
  RTS.MAKETA = { mats, Bake, part, meshes, box, cyl, sph, ico, dome, rbox, wheel, SIDE, SKIN, GUN, C, puff, R, hash, noise };
  RTS.MAKETA.bridge = {}; Object.assign(RTS.MAKETA, { smooth, lerp, clamp, textTex, plainHouse: house });
})();
