// Domovinski rat — 3D RTS. © 2026 Dalibor Grakalic. Sva prava pridržana. Vidi LICENSE.
// Grafički sloj: nebo, osvjetljenje, sjene, teren, voda, vegetacija i efekti (Three.js r128)
window.RTS = window.RTS || {};
window.RTS.GFX = (() => {
  // Razine: 2 = visoka (obrada slike, sjene, trava), 0 = niska (najbrže).
  // Igra kreće na niskoj; visoku igrač uključuje sam (gumb u izborniku ili u bitci).
  let manual = 'low', level = 0;
  try {
    manual = localStorage.getItem('rts_gfx') === 'high' ? 'high' : 'low';
    level = manual === 'high' ? 2 : 0;
  } catch (_) {}
  const high = () => level === 2;
  let perfT = 0, perfSum = 0, perfN = 0, warm = 4;

  let E, sky, grass, fxGroup, time = 0, sunDir;
  const parts = [], free = [], lights = [], tex = {}, geos = {}, windU = { value: 0 };

  function canvasTex(key, size, draw, repeat = true) {
    if (tex[key]) return tex[key];
    const c = document.createElement('canvas');
    c.width = c.height = size;
    draw(c.getContext('2d'), size);
    const t = new THREE.CanvasTexture(c);
    if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 4;
    return (tex[key] = t);
  }
  const radial = (key, stops) => canvasTex(key, 64, (g, s) => {
    const gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    stops.forEach(([o, c]) => gr.addColorStop(o, c));
    g.fillStyle = gr; g.fillRect(0, 0, s, s);
  }, false);

  // Šum koji se ponavlja bez šavova i bez vidljivih pruga (za normal mape)
  function heightAt(x, y, s) {
    let sum = 0;
    for (const [cells, amp] of [[8, 0.6], [16, 0.3], [32, 0.15]]) {
      const gx = x / s * cells, gy = y / s * cells, ix = Math.floor(gx), iy = Math.floor(gy);
      const fx = gx - ix, fy = gy - iy, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
      const h = (i, j) => hash(((i % cells) + cells) % cells + cells, ((j % cells) + cells) % cells);
      sum += amp * ((h(ix, iy) * (1 - u) + h(ix + 1, iy) * u) * (1 - v) + (h(ix, iy + 1) * (1 - u) + h(ix + 1, iy + 1) * u) * v);
    }
    return sum * 2;
  }
  const normalTex = (key, strength) => canvasTex(key, 128, (g, s) => {
    const img = g.createImageData(s, s);
    for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
      const dx = (heightAt(x + 1, y, s) - heightAt(x - 1, y, s)) * strength;
      const dy = (heightAt(x, y + 1, s) - heightAt(x, y - 1, s)) * strength;
      const l = Math.hypot(dx, dy, 1), i = (y * s + x) * 4;
      img.data[i] = (-dx / l * 0.5 + 0.5) * 255;
      img.data[i + 1] = (dy / l * 0.5 + 0.5) * 255;
      img.data[i + 2] = (1 / l * 0.5 + 0.5) * 255;
      img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
  });
  const grainTex = () => canvasTex('grain', 256, (g, s) => {
    g.fillStyle = '#e8e8e8'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 7000; i++) {
      const v = 185 + Math.floor(Math.random() * 70);
      g.fillStyle = `rgba(${v},${v},${v},0.7)`;
      const r = 1 + Math.random() * 2.5;
      g.fillRect(Math.random() * s, Math.random() * s, r, r);
    }
  });

  const hash = (x, z) => { const h = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return h - Math.floor(h); };
  function noise(x, z) {
    const ix = Math.floor(x), iz = Math.floor(z), fx = x - ix, fz = z - iz;
    const u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
    return (hash(ix, iz) * (1 - u) + hash(ix + 1, iz) * u) * (1 - v) + (hash(ix, iz + 1) * (1 - u) + hash(ix + 1, iz + 1) * u) * v;
  }

  // Zaobljena kocka: daje rubovima odsjaj umjesto oštrih bridova
  function roundedBox(w, h, d) {
    const key = `${w.toFixed(2)}_${h.toFixed(2)}_${d.toFixed(2)}`;
    if (geos[key]) return geos[key];
    const r = Math.min(0.16, Math.min(w, h, d) * 0.22);
    const geo = new THREE.BoxGeometry(w, h, d, 3, 3, 3);
    const p = geo.attributes.position, n = geo.attributes.normal;
    const half = [w / 2, h / 2, d / 2], v = [0, 0, 0], c = [0, 0, 0];
    for (let i = 0; i < p.count; i++) {
      v[0] = p.getX(i); v[1] = p.getY(i); v[2] = p.getZ(i);
      for (let a = 0; a < 3; a++) {
        const s = Math.sign(v[a]), edge = Math.abs(v[a]) > half[a] * 0.66;
        v[a] = s * (edge ? half[a] : half[a] - r);
        c[a] = s * (half[a] - r);
      }
      const dx = v[0] - c[0], dy = v[1] - c[1], dz = v[2] - c[2], l = Math.hypot(dx, dy, dz) || 1;
      p.setXYZ(i, c[0] + dx / l * r, c[1] + dy / l * r, c[2] + dz / l * r);
      n.setXYZ(i, dx / l, dy / l, dz / l);
    }
    return (geos[key] = geo);
  }

  function makeSky() {
    return new THREE.Mesh(
      new THREE.SphereGeometry(430, 32, 16),
      new THREE.ShaderMaterial({
        side: THREE.BackSide, depthWrite: false, fog: false,
        uniforms: { top: { value: new THREE.Color(0x3f7fc4) }, horizon: { value: new THREE.Color(0xbdd8ee) },
          ground: { value: new THREE.Color(0x4a4e3c) }, sunColor: { value: new THREE.Color(0xfff2cc) },
          sunDir: { value: new THREE.Vector3(0.5, 0.7, 0.4).normalize() } },
        vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
        fragmentShader: `uniform vec3 top, horizon, ground, sunColor, sunDir; varying vec3 vP;
          void main(){ vec3 d = normalize(vP);
            vec3 c = d.y > 0.0 ? mix(horizon, top, pow(d.y, 0.55)) : mix(horizon, ground, min(1.0, -d.y * 4.0));
            float s = max(dot(d, sunDir), 0.0);
            c += sunColor * (pow(s, 600.0) * 1.5 + pow(s, 12.0) * 0.25);
            gl_FragColor = vec4(c, 1.0); }`
      })
    );
  }

  function enhanceTerrain(map, w) {
    const mesh = map.groundMesh;
    if (!mesh) return;
    const geo = mesh.geometry, p = geo.attributes.position, c = geo.attributes.color, n = geo.attributes.normal;
    const biome = map.def.biome;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      let r = c.getX(i), g = c.getY(i), b = c.getZ(i);
      const m = 0.82 + noise(x * 0.07, z * 0.07) * 0.26 + noise(x * 0.31, z * 0.31) * 0.16;
      r *= m; g *= m; b *= m;
      const patch = Math.max(0, noise(x * 0.035 + 40, z * 0.035 + 7) - 0.55) * 1.6;
      if (biome !== 'snow' && biome !== 'night') { r += (0.46 - r) * patch * 0.5; g += (0.37 - g) * patch * 0.5; b += (0.22 - b) * patch * 0.5; }
      const slope = Math.min(1, Math.max(0, (1 - n.getY(i) - 0.07) * 5));
      const rock = biome === 'snow' ? [0.48, 0.5, 0.54] : biome === 'night' ? [0.2, 0.21, 0.25] : [0.46, 0.43, 0.37];
      r += (rock[0] - r) * slope; g += (rock[1] - g) * slope; b += (rock[2] - b) * slope;
      const nearWater = y > -0.5 && y < 1.5 && !map.isOnBridge(x, z) &&
        (map.isWater(x + 4, z) || map.isWater(x - 4, z) || map.isWater(x, z + 4) || map.isWater(x, z - 4));
      if (nearWater && biome !== 'snow') { r += (0.66 - r) * 0.7; g += (0.58 - g) * 0.7; b += (0.4 - b) * 0.7; }
      const cap = biome === 'snow' ? 0.8 : 1;
      c.setXYZ(i, Math.min(cap, r * 1.05), Math.min(cap, g * 1.05), Math.min(cap, b * 1.05));
    }
    c.needsUpdate = true;
    const grain = grainTex(), bump = normalTex('groundN', 1.4);
    grain.repeat.set(36, 36); bump.repeat.set(36, 36);
    mesh.material.map = grain;
    mesh.material.normalMap = bump;
    mesh.material.normalScale.set(0.28, 0.28);
    mesh.material.roughness = 0.95;
    mesh.material.needsUpdate = true;

    if (map.waterMesh) {
      const wn = normalTex('waterN', 2.2);
      wn.repeat.set(18, 18);
      const m = map.waterMesh.material;
      m.normalMap = wn;
      m.normalScale.set(0.45, 0.45);
      m.roughness = 0.08;
      m.metalness = 0.15;
      m.opacity = 0.82;
      m.needsUpdate = true;
    }
  }

  function makeGrass(map) {
    const biome = map.def.biome;
    if (!high() || biome === 'snow' || biome === 'urban' || map.id === 'slavonia' || map.id === 'vukovar' || map.id === 'okucani') return null;
    const blade = new THREE.BufferGeometry();
    const v = [];
    for (let k = 0; k < 3; k++) {
      const a = k * 2.1, ox = Math.cos(a) * 0.3, oz = Math.sin(a) * 0.3, sx = Math.sin(a) * 0.13, sz = -Math.cos(a) * 0.13;
      v.push(ox - sx, 0, oz - sz, ox + sx, 0, oz + sz, ox * 1.6, 0.75, oz * 1.6);
    }
    blade.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    const up = [];
    for (let i = 0; i < 9; i++) up.push(0, 1, 0);
    blade.setAttribute('normal', new THREE.Float32BufferAttribute(up, 3));
    const col = { plains: 0x7b9a3c, forest: 0x4f7a32, karst: 0x8d8a55, mediterranean: 0x86924a, night: 0x2c4a38 }[biome] || 0x6f8f3a;
    const mat = new THREE.MeshLambertMaterial({ color: col, emissive: new THREE.Color(col).multiplyScalar(0.42), side: THREE.DoubleSide });
    mat.onBeforeCompile = sh => {
      sh.uniforms.uTime = windU;
      sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\n transformed.x += sin(uTime * 1.8 + instanceMatrix[3].x * 0.2 + instanceMatrix[3].z * 0.15) * 0.18 * position.y;');
    };
    const max = 5000;
    const im = new THREE.InstancedMesh(blade, mat, max);
    const o = new THREE.Object3D();
    let n = 0;
    for (let i = 0; i < 14000 && n < max; i++) {
      const cx = (hash(i, 1) - 0.5) * (map.size - 16), cz = (hash(i, 2) - 0.5) * (map.size - 16);
      if (noise(cx * 0.05, cz * 0.05) < 0.45 || !map.isPassable(cx, cz, false) || map.isOnBridge(cx, cz)) continue;
      o.position.set(cx, map.getHeight(cx, cz) - 0.05, cz);
      o.rotation.y = hash(i, 3) * 6.28;
      o.scale.setScalar(0.55 + hash(i, 4) * 0.6);
      o.updateMatrix();
      im.setMatrixAt(n++, o.matrix);
    }
    im.count = n;
    im.receiveShadow = true;
    im.frustumCulled = false;
    return im;
  }

  function spawn(o) {
    if (!fxGroup) return;
    if (parts.length > (high() ? 450 : 160)) return;
    let s = free.pop();
    if (!s) s = new THREE.Sprite(new THREE.SpriteMaterial({ depthWrite: false, transparent: true }));
    const m = s.material;
    m.map = o.map;
    m.blending = o.add ? THREE.AdditiveBlending : THREE.NormalBlending;
    m.color.setHex(o.color === undefined ? 0xffffff : o.color);
    m.opacity = o.a === undefined ? 1 : o.a;
    s.position.set(o.x, o.y, o.z);
    s.scale.setScalar(o.size);
    fxGroup.add(s);
    parts.push({ s, life: o.life, max: o.life, size: o.size, grow: o.grow || 0, a: m.opacity,
      vx: o.vx || 0, vy: o.vy || 0, vz: o.vz || 0, g: o.g || 0 });
  }
  const fireT = () => radial('fire', [[0, 'rgba(255,255,230,1)'], [0.3, 'rgba(255,200,60,0.95)'], [0.65, 'rgba(230,80,10,0.6)'], [1, 'rgba(120,20,0,0)']]);
  const smokeT = () => radial('smoke', [[0, 'rgba(255,255,255,0.85)'], [0.6, 'rgba(255,255,255,0.45)'], [1, 'rgba(255,255,255,0)']]);
  const sparkT = () => radial('spark', [[0, 'rgba(255,255,255,1)'], [0.35, 'rgba(255,220,120,0.9)'], [1, 'rgba(255,140,0,0)']]);
  const rnd = a => (Math.random() - 0.5) * a;

  function flash(x, y, z, intensity, dist, life) {
    if (!lights.length) return;
    const l = lights.reduce((a, b) => (a.life < b.life ? a : b));
    l.light.position.set(x, y, z);
    l.light.distance = dist;
    l.peak = intensity; l.life = l.max = life;
  }

  // ---------- Obrada slike: sjaj, boje, zatamnjeni rubovi ----------
  let post = null, look = { bloom: 0.55, threshold: 0.82, sat: 1.18, contrast: 1.08 };
  const VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
  const pass = (uniforms, frag) => new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: 'varying vec2 vUv;' + frag, depthTest: false, depthWrite: false });
  function makePost(renderer) {
    const Scene = renderer.capabilities.isWebGL2 && THREE.WebGLMultisampleRenderTarget ? THREE.WebGLMultisampleRenderTarget : THREE.WebGLRenderTarget;
    const main = new Scene(4, 4), a = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false }), b = a.clone();
    const bright = pass({ src: { value: null }, th: { value: 0.8 } },
      'uniform sampler2D src; uniform float th; void main(){ vec3 c = texture2D(src, vUv).rgb; float l = dot(c, vec3(0.35, 0.5, 0.15)); gl_FragColor = vec4(c * smoothstep(th, 1.0, l), 1.0); }');
    const blur = pass({ src: { value: null }, dir: { value: new THREE.Vector2() } },
      `uniform sampler2D src; uniform vec2 dir; void main(){ vec3 c = texture2D(src, vUv).rgb * 0.227;
        c += (texture2D(src, vUv + dir*1.385).rgb + texture2D(src, vUv - dir*1.385).rgb) * 0.316;
        c += (texture2D(src, vUv + dir*3.231).rgb + texture2D(src, vUv - dir*3.231).rgb) * 0.070;
        gl_FragColor = vec4(c, 1.0); }`);
    const final = pass({ src: { value: null }, glow: { value: null }, amount: { value: 0.5 }, sat: { value: 1.15 }, contrast: { value: 1.08 } },
      `uniform sampler2D src, glow; uniform float amount, sat, contrast; void main(){
        vec3 c = texture2D(src, vUv).rgb + texture2D(glow, vUv).rgb * amount;
        float l = dot(c, vec3(0.299, 0.587, 0.114));
        c = mix(vec3(l), c, sat);
        c = (c - 0.45) * contrast + 0.45;
        c *= mix(vec3(0.97, 0.99, 1.06), vec3(1.05, 1.01, 0.94), smoothstep(0.15, 0.75, l));
        vec2 d = vUv - 0.5; c *= 1.0 - smoothstep(0.28, 0.80, dot(d, d) * 1.7) * 0.30;
        gl_FragColor = vec4(c, 1.0); }`);
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), bright);
    const scene = new THREE.Scene(); scene.add(quad);
    const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const size = new THREE.Vector2();
    const run = (mat, target) => { quad.material = mat; renderer.setRenderTarget(target); renderer.render(scene, cam); };
    return {
      render(world, camera) {
        renderer.getDrawingBufferSize(size);
        if (main.width !== size.x || main.height !== size.y) {
          main.setSize(size.x, size.y);
          a.setSize(Math.max(2, size.x >> 2), Math.max(2, size.y >> 2));
          b.setSize(a.width, a.height);
        }
        renderer.setRenderTarget(main);
        renderer.render(world, camera);
        bright.uniforms.src.value = main.texture; bright.uniforms.th.value = look.threshold; run(bright, a);
        blur.uniforms.src.value = a.texture; blur.uniforms.dir.value.set(1 / a.width, 0); run(blur, b);
        blur.uniforms.src.value = b.texture; blur.uniforms.dir.value.set(0, 1 / a.height); run(blur, a);
        final.uniforms.src.value = main.texture; final.uniforms.glow.value = a.texture;
        final.uniforms.amount.value = look.bloom; final.uniforms.sat.value = look.sat; final.uniforms.contrast.value = look.contrast;
        run(final, null);
      }
    };
  }

  function applyLevel() {
    const r = E.renderer, shadows = level > 0;
    r.setPixelRatio(level === 2 ? Math.min(window.devicePixelRatio || 1, 1.5) : level === 1 ? Math.min(window.devicePixelRatio || 1, 1.25) : 1);
    r.setSize(window.innerWidth, window.innerHeight);
    if (r.shadowMap.enabled !== shadows) {
      r.shadowMap.enabled = shadows;
      E.scene.traverse(o => { if (o.material) [].concat(o.material).forEach(m => { m.needsUpdate = true; }); });
    }
    if (grass) grass.visible = level === 2;
  }

  function watchSpeed(dt) {
    if (manual || level === 0 || document.hidden) return;
    if (warm > 0) { warm -= dt; return; }
    perfT += dt; perfSum += dt; perfN++;
    if (perfT < 4) return;
    if (perfSum / perfN > 0.036) {
      level--; warm = 3;
      applyLevel();
      try { localStorage.setItem('rts_gfx_auto', String(level)); } catch (_) {}
    }
    perfT = perfSum = perfN = 0;
  }

  // ---------- Sjene pod postrojbama i tragovi gusjenica ----------
  let blobs, tracks, trackAt = 0;
  const MAXB = 500, MAXT = 700, dummy = () => new THREE.Object3D();
  const obj = { o: null };
  function makeDecals() {
    obj.o = dummy();
    const flat = new THREE.PlaneGeometry(1, 1); flat.rotateX(-Math.PI / 2);
    blobs = new THREE.InstancedMesh(flat, new THREE.MeshBasicMaterial({ map: radial('blob', [[0, 'rgba(0,0,0,0.62)'], [0.55, 'rgba(0,0,0,0.38)'], [1, 'rgba(0,0,0,0)']]), transparent: true, depthWrite: false }), MAXB);
    const strip = canvasTex('track', 64, (g, s) => {
      g.clearRect(0, 0, s, s);
      g.fillStyle = 'rgba(40,30,18,0.5)';
      for (let y = 2; y < s; y += 10) { g.fillRect(6, y, 14, 6); g.fillRect(44, y, 14, 6); }
    }, false);
    tracks = new THREE.InstancedMesh(flat, new THREE.MeshBasicMaterial({ map: strip, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), MAXT);
    [tracks, blobs].forEach(m => { m.count = 0; m.frustumCulled = false; E.scene.add(m); });
  }
  function put(mesh, i, x, y, z, ry, sx, sz) {
    const o = obj.o;
    o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.scale.set(sx, 1, sz); o.updateMatrix();
    mesh.setMatrixAt(i, o.matrix);
  }
  function updateDecals(engine) {
    let n = 0;
    if (engine.running && engine.map) {
      for (const u of engine.units) {
        if (u.dead || !u.mesh || !u.mesh.visible || n >= MAXB) continue;
        const s = (u.radius || 1) * (u.def.isAir ? 2.2 : 2.6);
        put(blobs, n++, u.x, engine.getHeight(u.x, u.z) + 0.12, u.z, u.rotY || 0, s, s * 1.15);
        if (u.def.cat !== 'vehicle' || u.def.isAir) continue;
        if (u._tx === undefined) { u._tx = u.x; u._tz = u.z; continue; }
        const d = Math.hypot(u.x - u._tx, u.z - u._tz);
        if (d < 1.6) continue;
        if (d < 6 && !engine.map.isOnBridge(u.x, u.z)) {
          put(tracks, trackAt, u.x, engine.getHeight(u.x, u.z) + 0.09, u.z, Math.atan2(u.x - u._tx, u.z - u._tz), 2.5, 1.8);
          trackAt = (trackAt + 1) % MAXT;
          tracks.count = Math.max(tracks.count, trackAt || MAXT);
          tracks.instanceMatrix.needsUpdate = true;
        }
        u._tx = u.x; u._tz = u.z;
      }
    }
    blobs.count = n;
    blobs.instanceMatrix.needsUpdate = true;
  }

  // ---------- Sjene oblaka koje putuju preko krajolika ----------
  function cloudShadows(map, isNight) {
    const mesh = map.groundMesh;
    if (!mesh || isNight) return;
    const clouds = canvasTex('clouds', 128, (g, s) => {
      const img = g.createImageData(s, s);
      for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
        const v = Math.max(0, Math.min(255, (heightAt(x, y, s) - 0.9) * 700)), i = (y * s + x) * 4;
        img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255;
      }
      g.putImageData(img, 0, 0);
    });
    mesh.material.onBeforeCompile = sh => {
      sh.uniforms.uTime = windU;
      sh.uniforms.uClouds = { value: clouds };
      sh.uniforms.uDark = { value: map.def.biome === 'snow' ? 0.1 : 0.2 };
      sh.vertexShader = 'varying vec2 vCloud;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vCloud = (modelMatrix * vec4(position, 1.0)).xz;');
      sh.fragmentShader = 'uniform float uTime, uDark; uniform sampler2D uClouds; varying vec2 vCloud;\n' + sh.fragmentShader.replace('#include <map_fragment>',
        '#include <map_fragment>\n diffuseColor.rgb *= 1.0 - uDark * texture2D(uClouds, vCloud / 190.0 + vec2(uTime * 0.006, uTime * 0.0025)).r;');
    };
    mesh.material.needsUpdate = true;
  }

  return {
    roundedBox,
    get quality() { return high() ? 'high' : 'low'; },
    get level() { return level; },

    render(engine) {
      if (level === 2 && post !== false && engine.running) {
        try {
          if (!post) post = makePost(engine.renderer);
          post.render(engine.scene, engine.camera);
          return;
        } catch (e) { console.warn('Obrada slike isključena', e); post = false; engine.renderer.setRenderTarget(null); }
      }
      engine.renderer.render(engine.scene, engine.camera);
    },

    init(engine) {
      E = engine;
      E.renderer.toneMapping = THREE.NoToneMapping;
      // Bez okolišne mape jako metalni materijali ispadaju crni
      const models = window.RTS.MODELS3D, makeMat = models._mat;
      models._mat = function (key, opts) {
        if (opts && opts.metalness > 0.25) opts = Object.assign({}, opts, { metalness: 0.25 });
        return makeMat.call(this, key, opts);
      };
      applyLevel();
      makeDecals();
      sky = makeSky();
      sky.frustumCulled = false;
      E.scene.add(sky);
      E.scene.add(E.sunLight.target);
      fxGroup = new THREE.Group();
      E.scene.add(fxGroup);
      for (let i = 0; i < 3; i++) {
        const light = new THREE.PointLight(0xff9a3c, 0, 30, 2);
        E.scene.add(light);
        lights.push({ light, life: 0, max: 1, peak: 0 });
      }
      const s = E.sunLight.shadow;
      s.bias = -0.0004;
      s.normalBias = 0.5;
      sunDir = new THREE.Vector3(0.55, 0.72, 0.42).normalize();

      const bar = document.querySelector('.top-actions');
      if (bar) {
        const btn = document.createElement('button');
        btn.className = 'icon-btn';
        btn.title = 'Kvaliteta grafike';
        btn.textContent = high() ? '✨' : '⚡';
        btn.addEventListener('click', () => {
          const next = high() ? 'low' : 'high';
          const l = window.RTS.I18N.lang;
          const msg = l === 'de' ? `Grafik: ${next === 'high' ? 'hoch' : 'niedrig (schneller)'}. Das Spiel wird neu geladen; das Gefecht wird im Auto-Save gespeichert.`
            : l === 'en' ? `Graphics: ${next === 'high' ? 'high' : 'low (faster)'}. The game will reload; the battle is stored in Auto-Save.`
            : `Grafika: ${next === 'high' ? 'visoka' : 'niska (brža)'}. Igra će se ponovno učitati; bitka se sprema u Auto-Save.`;
          if (!confirm(msg)) return;
          E.saveToSlot('auto', true);
          try { localStorage.setItem('rts_gfx', next); sessionStorage.setItem('rts_skip_intro', '1'); } catch (_) {}
          location.reload();
        });
        bar.prepend(btn);
      }
    },

    onWorld(engine, w) {
      const map = engine.map, def = map.def;
      const u = sky.material.uniforms;
      const day = !w.isNight;
      u.horizon.value.setHex(w.fogColor);
      u.top.value.setHex(day ? (w.hasFog ? 0x7f9bb4 : (w.isSnow ? 0x7fa6cc : 0x3d7fc6)) : 0x02050d);
      u.ground.value.setHex(w.isSnow ? 0x9aa8b4 : day ? 0x565a42 : 0x0a0f16);
      u.sunColor.value.setHex(day ? 0xfff0c4 : 0x8fb0e8);
      sunDir.set(day ? 0.55 : -0.35, day ? 0.68 : 0.8, day ? 0.45 : 0.3).normalize();
      u.sunDir.value.copy(sunDir);

      // Ukupno svjetlo na ravnom tlu drži se oko 1.0 da boje (osobito snijeg) ne izgore u bijelo
      engine.ambLight.color.setHex(day ? 0xcfe4ff : 0x5570a8);
      engine.ambLight.groundColor.setHex(w.isSnow ? 0x8a97a8 : 0x4a4632);
      engine.ambLight.intensity = day ? (w.isSnow ? 0.6 : 0.76) : 1.6;
      engine.sunLight.intensity = day ? (w.isSnow ? 0.55 : w.hasFog ? 0.82 : 1.08) : 0.95;
      look = !day ? { bloom: 0.7, threshold: 0.68, sat: 1.08, contrast: 1.06 }
        : (w.isSnow || def.biome === 'snow') ? { bloom: 0.18, threshold: 0.93, sat: 0.96, contrast: 1.07 }
        : { bloom: 0.5, threshold: 0.78, sat: 1.14, contrast: 1.07 };
      if (day && !w.isSnow) engine.sunLight.color.setHex(def.sunColor || 0xffedcc);

      // Magla počinje iza područja igre
      engine.scene.fog.near = w.hasFog ? 115 : 150;
      engine.scene.fog.far = w.hasFog ? 330 : 420;

      map.group.traverse(o => {
        if (o.isMesh && o !== map.groundMesh && o !== map.waterMesh) { o.castShadow = true; o.receiveShadow = true; }
      });
      if (def.biome === 'snow') {
        const seen = new Set();
        map.group.traverse(o => {
          const m = o.material;
          if (o === map.groundMesh || o === map.waterMesh || !m || !m.color || !m.flatShading || seen.has(m)) return;
          seen.add(m);
          m.color.multiplyScalar(0.95);
        });
      }
      enhanceTerrain(map, w);
      grass = makeGrass(map);
      if (grass) map.group.add(grass);
      cloudShadows(map, w.isNight);
      warm = 4; perfT = perfSum = perfN = 0;
    },

    clear() {
      parts.splice(0).forEach(p => { fxGroup.remove(p.s); free.push(p.s); });
      lights.forEach(l => { l.life = 0; l.light.intensity = 0; });
      if (tracks) { tracks.count = 0; trackAt = 0; }
      if (blobs) blobs.count = 0;
    },

    explosion(x, y, z, r) {
      const n = high() ? 1 : 0.5;
      spawn({ map: sparkT(), add: true, x, y: y + 0.5, z, size: r * 2.6, grow: r * 2, life: 0.14 });
      for (let i = 0; i < 9 * n; i++) spawn({ map: fireT(), add: true, x: x + rnd(r), y: y + Math.random() * r * 0.6, z: z + rnd(r),
        size: r * (0.6 + Math.random() * 0.6), grow: r * 1.6, vy: 1 + Math.random() * 3, life: 0.3 + Math.random() * 0.3 });
      for (let i = 0; i < 7 * n; i++) spawn({ map: smokeT(), color: 0x35332f, a: 0.7, x: x + rnd(r), y: y + Math.random() * r * 0.5, z: z + rnd(r),
        size: r * 0.8, grow: r * 1.1, vy: 1.6 + Math.random() * 2.4, vx: rnd(1.5), vz: rnd(1.5), life: 1.2 + Math.random() * 1.2 });
      for (let i = 0; i < 16 * n; i++) spawn({ map: sparkT(), add: true, x, y, z, size: 0.35 + Math.random() * 0.4,
        vx: rnd(r * 7), vz: rnd(r * 7), vy: 4 + Math.random() * r * 3, g: 26, life: 0.45 + Math.random() * 0.5 });
      for (let i = 0; i < 7 * n; i++) spawn({ map: smokeT(), color: 0x2a2118, x, y, z, size: 0.3 + Math.random() * 0.35,
        vx: rnd(r * 5), vz: rnd(r * 5), vy: 6 + Math.random() * 8, g: 24, life: 0.9 });
      flash(x, y + 2, z, 2.6, r * 8, 0.35);
    },
    smoke(x, y, z, dark = true) {
      spawn({ map: smokeT(), color: dark ? 0x3a3c40 : 0xb8b4aa, a: 0.55, x: x + rnd(0.6), y, z: z + rnd(0.6),
        size: 0.8, grow: 2.4, vy: 2, vx: 0.5, life: 1.4 });
    },
    spark(x, y, z) {
      spawn({ map: sparkT(), add: true, x, y, z, size: 1.3, life: 0.1 });
      for (let i = 0; i < 4; i++) spawn({ map: sparkT(), add: true, x, y, z, size: 0.3, vx: rnd(10), vz: rnd(10), vy: 2 + Math.random() * 5, g: 22, life: 0.3 });
    },
    muzzle(x, y, z, heavy) {
      spawn({ map: fireT(), add: true, x, y, z, size: heavy ? 2.6 : 1.1, grow: heavy ? 3 : 0, life: heavy ? 0.12 : 0.07 });
      if (heavy) { this.smoke(x, y, z, false); flash(x, y, z, 1.4, 18, 0.12); }
    },
    projectile(mesh, color, size) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: sparkT(), color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
      s.scale.setScalar(size);
      mesh.add(s);
    },

    frame(engine, dt, rawDt) {
      time += rawDt;
      windU.value = time;
      sky.position.copy(engine.camera.position);

      // Sjena prati kameru: ista rezolucija na manjem području = oštrije sjene
      const sun = engine.sunLight, cam = sun.shadow.camera;
      const half = Math.min(150, Math.max(45, engine.camDist * 0.95));
      const texel = half * 2 / sun.shadow.mapSize.x;
      const tx = Math.round(engine.camTarget.x / texel) * texel, tz = Math.round(engine.camTarget.z / texel) * texel;
      sun.target.position.set(tx, 0, tz);
      sun.position.set(tx + sunDir.x * 160, sunDir.y * 160, tz + sunDir.z * 160);
      if (cam.right !== half) {
        cam.left = cam.bottom = -half; cam.right = cam.top = half;
        cam.near = 10; cam.far = 380;
        cam.updateProjectionMatrix();
      }

      const water = engine.map && engine.map.waterMesh;
      if (water && water.material.normalMap) water.material.normalMap.offset.set(time * 0.018, time * 0.011);

      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.life -= dt;
        if (p.life <= 0) { fxGroup.remove(p.s); free.push(p.s); parts.splice(i, 1); continue; }
        const t = 1 - p.life / p.max;
        p.vy -= p.g * dt;
        p.s.position.x += p.vx * dt; p.s.position.y += p.vy * dt; p.s.position.z += p.vz * dt;
        p.s.scale.setScalar(p.size + p.grow * t);
        p.s.material.opacity = p.a * (1 - t * t);
      }
      lights.forEach(l => {
        l.life = Math.max(0, l.life - dt);
        l.light.intensity = l.peak * (l.life / l.max);
      });

      updateDecals(engine);
      if (!dt) return;
      watchSpeed(rawDt);

      // Trzaj cijevi pri paljbi
      for (const list of [engine.units, engine.buildings]) for (const e of list) {
        const t = e.mesh && e.mesh.userData.turret;
        if (!t || e.dead || (!e._kick && !e._kicked)) continue;
        const base = t.userData.base || (t.userData.base = t.position.clone());
        const k = e._kick || 0;
        t.position.set(base.x - Math.sin(t.rotation.y) * k, base.y, base.z - Math.cos(t.rotation.y) * k);
        e._kicked = k > 0;
        e._kick = Math.max(0, k - dt * 2.4);
      }
      // Olupine gore i dime
      for (const ef of engine.effects) {
        if (ef.kind !== 'wreck' || Math.random() > dt * 6) continue;
        const p = ef.mesh.position;
        if (ef.life > 6) spawn({ map: fireT(), add: true, x: p.x + rnd(1), y: p.y + 1, z: p.z + rnd(1), size: 1.4, vy: 2, life: 0.45 });
        this.smoke(p.x, p.y + 1.4, p.z);
      }

      for (const u of engine.units) {
        if (u.dead || !u.mesh || !u.mesh.visible || u.def.isAir) continue;
        const moving = u._lx !== undefined && Math.hypot(u.x - u._lx, u.z - u._lz) > 0.2 * dt;
        u._lx = u.x; u._lz = u.z;
        const legs = u.mesh.userData.legs;
        if (legs) {
          const sw = moving ? Math.sin(time * 11 + u.id) * 0.65 : 0;
          legs[0].rotation.x = sw; legs[1].rotation.x = -sw;
        } else if (moving && Math.random() < dt * 9) {
          spawn({ map: smokeT(), color: 0xa89877, a: 0.35, x: u.x - Math.sin(u.rotY) * 2.2, y: u.y + 0.3, z: u.z - Math.cos(u.rotY) * 2.2,
            size: 1.0, grow: 2.2, vy: 0.6, life: 0.9 });
        }
      }
      for (const b of engine.buildings) {
        if (b.dead || b.constructing || !b.mesh || !b.mesh.visible || b.hp > b.maxHp * 0.55) continue;
        if (Math.random() < dt * 5) this.smoke(b.x + rnd(b.radius), b.y + 3, b.z + rnd(b.radius));
        if (b.hp < b.maxHp * 0.3 && Math.random() < dt * 9)
          spawn({ map: fireT(), add: true, x: b.x + rnd(b.radius), y: b.y + 2.5, z: b.z + rnd(b.radius), size: 1.6, vy: 2.5, life: 0.45 });
      }
    }
  };
})();
