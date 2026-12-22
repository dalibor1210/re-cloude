// Domovinski rat — 3D RTS. © 2026 Dalibor Grakalic. Sva prava pridržana. Vidi LICENSE.
// A* traženje puta po mreži karte (ćelija 3x3) + izglađivanje puta
window.RTS = window.RTS || {};
window.RTS.PATH = (() => {
  const CELL = 3, cache = new WeakMap();
  function grid(map) {
    let g = cache.get(map);
    if (g) return g;
    const n = Math.ceil(map.size / CELL), pass = new Uint8Array(n * n);
    const w = i => -map.half + (i + 0.5) * CELL;
    for (let z = 0; z < n; z++) for (let x = 0; x < n; x++) pass[z * n + x] = map.isPassable(w(x), w(z), false) ? 1 : 0;
    g = { n, pass, w, c: v => Math.max(0, Math.min(n - 1, Math.floor((v + map.half) / CELL))) };
    cache.set(map, g);
    return g;
  }
  function clearLine(map, ax, az, bx, bz) {
    const steps = Math.ceil(Math.hypot(bx - ax, bz - az) / 1.2);
    for (let i = 1; i <= steps; i++) {
      if (!map.isPassable(ax + (bx - ax) * i / steps, az + (bz - az) * i / steps, false)) return false;
    }
    return true;
  }
  function nearestOpen(g, x, z) {
    for (let r = 0; r < 12; r++)
      for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dz)) !== r) continue;
        const nx = x + dx, nz = z + dz;
        if (nx >= 0 && nz >= 0 && nx < g.n && nz < g.n && g.pass[nz * g.n + nx]) return nz * g.n + nx;
      }
    return -1;
  }
  function find(map, sx, sz, tx, tz) {
    if (clearLine(map, sx, sz, tx, tz)) return [{ x: tx, z: tz }];
    const g = grid(map), n = g.n;
    const start = nearestOpen(g, g.c(sx), g.c(sz)), goal = nearestOpen(g, g.c(tx), g.c(tz));
    if (start < 0 || goal < 0) return [{ x: tx, z: tz }];
    const cost = new Float32Array(n * n).fill(Infinity), from = new Int32Array(n * n).fill(-1), done = new Uint8Array(n * n);
    const heap = [];
    const push = (id, f) => {
      let i = heap.length; heap.push([f, id]);
      while (i > 0) { const p = (i - 1) >> 1; if (heap[p][0] <= f) break; heap[i] = heap[p]; i = p; }
      heap[i] = [f, id];
    };
    const pop = () => {
      const top = heap[0], last = heap.pop();
      if (heap.length) {
        let i = 0;
        for (;;) {
          let c = 2 * i + 1;
          if (c >= heap.length) break;
          if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++;
          if (heap[c][0] >= last[0]) break;
          heap[i] = heap[c]; i = c;
        }
        heap[i] = last;
      }
      return top[1];
    };
    const gx = goal % n, gz = (goal / n) | 0;
    const h = id => { const dx = Math.abs(id % n - gx), dz = Math.abs(((id / n) | 0) - gz); return Math.max(dx, dz) + 0.414 * Math.min(dx, dz); };
    cost[start] = 0; push(start, h(start));
    let best = start, bestH = h(start);
    while (heap.length) {
      const cur = pop();
      if (done[cur]) continue;
      done[cur] = 1;
      const hc = h(cur);
      if (hc < bestH) { bestH = hc; best = cur; }
      if (cur === goal) break;
      const cx = cur % n, cz = (cur / n) | 0;
      for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dz) continue;
        const nx = cx + dx, nz = cz + dz;
        if (nx < 0 || nz < 0 || nx >= n || nz >= n) continue;
        const id = nz * n + nx;
        if (!g.pass[id] || done[id]) continue;
        if (dx && dz && (!g.pass[cz * n + nx] || !g.pass[nz * n + cx])) continue;
        if (!clearLine(map, g.w(cx), g.w(cz), g.w(nx), g.w(nz))) continue;
        const c = cost[cur] + (dx && dz ? 1.414 : 1);
        if (c < cost[id]) { cost[id] = c; from[id] = cur; push(id, c + h(id)); }
      }
    }
    const raw = [];
    for (let id = done[goal] ? goal : best; id >= 0; id = from[id]) raw.push({ x: g.w(id % n), z: g.w((id / n) | 0) });
    raw.reverse();
    if (done[goal] && map.isPassable(tx, tz, false)) raw.push({ x: tx, z: tz });
    const out = [];
    let ax = sx, az = sz;
    for (let i = 0; i < raw.length;) {
      let j = i;
      while (j + 1 < raw.length && clearLine(map, ax, az, raw[j + 1].x, raw[j + 1].z)) j++;
      out.push(raw[j]); ax = raw[j].x; az = raw[j].z; i = j + 1;
    }
    return out.length ? out : [{ x: tx, z: tz }];
  }
  return { find, clearLine };
})();
