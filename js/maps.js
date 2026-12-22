// Domovinski rat — 3D RTS. © 2026 Dalibor Grakalic. Sva prava pridržana. Vidi LICENSE.
window.RTS = window.RTS || {};

window.RTS.MAPS = {
  SIZE: 300,
  HALF: 150,

  LIST: {
    plitvice: {
      id: 'plitvice',
      name: { hr: 'Plitvička jezera (Kaskade i šuma)', de: 'Plitvicer Seen (Kaskaden & Wald)', en: 'Plitvice Lakes (Cascades & Forest)' },
      biome: 'snow',
      waterMode: 'lakes',
      roadStyle: 'winding',
      sky: 0x9bb3c7, fog: 0xb0c4d4, fogDist: [120, 340],
      sunColor: 0xe6f2ff, sunInt: 1.18, ambInt: 0.80,
      pSpawn: { x: -102, z: 102 }, eSpawn: { x: 102, z: -102 },
      lakes: [
        { x: -34, z: -26, rx: 32, rz: 22 },
        { x:  12, z:  16, rx: 28, rz: 20 },
        { x:  54, z:  54, rx: 26, rz: 18 }
      ],
      bridges: [],
      hills: [
        { x: -95, z: -45, r: 36, h: 13.0 },
        { x:  92, z:  42, r: 34, h: 12.0 },
        { x: -18, z:  88, r: 28, h: 9.0 },
        { x:  22, z: -88, r: 28, h: 9.0 }
      ],
      treeCount: 155, rockCount: 55
    },
    slavonia: {
      id: 'slavonia',
      name: { hr: 'Slavonija (Zlatna ravnica i rijeka)', de: 'Slawonien (Ebene & Fluss)', en: 'Slavonia (Golden Plains & River)' },
      biome: 'plains',
      waterMode: 'diag_river',
      roadStyle: 'crossroads',
      sky: 0x82b8e2, fog: 0x9bc4e0, fogDist: [165, 410],
      sunColor: 0xfff4d8, sunInt: 1.32, ambInt: 0.72,
      pSpawn: { x: -105, z: 105 }, eSpawn: { x: 105, z: -105 },
      bridges: [
        { u: -58, halfW: 13, halfL: 18 },
        { u:  58, halfW: 13, halfL: 18 }
      ],
      hills: [
        { x: -25, z: 95, r: 28, h: 5.0 },
        { x:  25, z: -95, r: 28, h: 5.0 }
      ],
      treeCount: 85, rockCount: 30
    },
    vukovar: {
      id: 'vukovar',
      name: { hr: 'Vukovar (Dunav i gradski sektori)', de: 'Vukovar (Donau & Stadtsektoren)', en: 'Vukovar (Danube & Urban Sectors)' },
      biome: 'urban',
      waterMode: 'east_river',
      roadStyle: 'urban_grid',
      sky: 0x7c8a96, fog: 0x88939e, fogDist: [145, 370],
      sunColor: 0xf7e3c4, sunInt: 1.18, ambInt: 0.72,
      pSpawn: { x: -104, z: 92 }, eSpawn: { x: 58, z: -96 },
      bridges: [],
      hills: [
        { x: -115, z: -85, r: 26, h: 5.5 },
        { x: -110, z:  10, r: 22, h: 4.5 }
      ],
      treeCount: 45, rockCount: 50, urbanBlocks: 18
    },
    dubrovnik: {
      id: 'dubrovnik',
      name: { hr: 'Dubrovnik (Srđ i Jadranska obala)', de: 'Dubrovnik (Srđ & Adriaküste)', en: 'Dubrovnik (Srđ Ridge & Coast)' },
      biome: 'mediterranean',
      waterMode: 'south_coast',
      roadStyle: 'winding',
      sky: 0x6cb4eb, fog: 0x8bc5ef, fogDist: [160, 410],
      sunColor: 0xfff5d6, sunInt: 1.38, ambInt: 0.76,
      pSpawn: { x: -104, z: 42 }, eSpawn: { x: 102, z: -68 },
      bridges: [],
      hills: [
        { x:   0, z: -48, r: 44, h: 16.5 }, // Brdo Srđ
        { x: -84, z: -86, r: 34, h: 12.0 },
        { x:  88, z: -92, r: 34, h: 13.5 }
      ],
      treeCount: 95, rockCount: 85
    },
    maslenica: {
      id: 'maslenica',
      name: { hr: 'Maslenica (Novsko ždrilo i ponton)', de: 'Maslenica (Meerenge & Ponton)', en: 'Maslenica (Sea Strait & Pontoon)' },
      biome: 'karst',
      waterMode: 'strait',
      roadStyle: 'highway',
      sky: 0x7cb6e6, fog: 0x99c6e8, fogDist: [160, 400],
      sunColor: 0xfff2d2, sunInt: 1.35, ambInt: 0.74,
      pSpawn: { x: -18, z: 108 }, eSpawn: { x: 18, z: -108 },
      bridges: [
        { x: 0, z: 0, halfW: 16, halfL: 24 }
      ],
      hills: [
        { x: -92, z: -66, r: 36, h: 14.0 },
        { x:  92, z: -66, r: 36, h: 13.0 },
        { x: -96, z:  64, r: 32, h: 10.5 },
        { x:  96, z:  64, r: 32, h: 10.5 }
      ],
      treeCount: 55, rockCount: 110
    },
    dinara: {
      id: 'dinara',
      name: { hr: 'Dinara (Visoki krš i klanci)', de: 'Dinara (Hochkarst & Pässe)', en: 'Dinara (High Karst & Passes)' },
      biome: 'karst',
      waterMode: 'none',
      roadStyle: 'winding',
      sky: 0x89b4d8, fog: 0xa4bdd1, fogDist: [155, 390],
      sunColor: 0xfff0d0, sunInt: 1.35, ambInt: 0.72,
      pSpawn: { x: -108, z: 104 }, eSpawn: { x: 108, z: -104 },
      bridges: [],
      hills: [
        { x: -38, z: -38, r: 34, h: 17.0 },
        { x:  38, z:  38, r: 34, h: 17.0 },
        { x: -96, z: -84, r: 42, h: 20.0 },
        { x:  96, z:  84, r: 42, h: 20.0 },
        { x:   0, z:   0, r: 22, h: 7.5 }
      ],
      treeCount: 45, rockCount: 140
    },
    lika: {
      id: 'lika',
      name: { hr: 'Lika (Zimska dolina i mećava)', de: 'Lika (Wintertal & Schneesturm)', en: 'Lika (Winter Valley & Blizzard)' },
      biome: 'snow',
      waterMode: 'none',
      roadStyle: 'winding',
      sky: 0xb2c8db, fog: 0xc8d8e6, fogDist: [130, 350],
      sunColor: 0xedf6ff, sunInt: 1.22, ambInt: 0.84,
      pSpawn: { x: -108, z: 0 }, eSpawn: { x: 108, z: 0 },
      bridges: [],
      hills: [
        { x: -55, z: -92, r: 42, h: 15.0 },
        { x:  55, z: -92, r: 42, h: 14.0 },
        { x: -55, z:  92, r: 42, h: 14.0 },
        { x:  55, z:  92, r: 42, h: 15.0 }
      ],
      treeCount: 145, rockCount: 75
    },
    urban: {
      id: 'urban',
      name: { hr: "Borovo / Grad '91 (Ulične borbe)", de: "Borovo / Stadt '91 (Häuserkampf)", en: "Borovo / City '91 (Urban Combat)" },
      biome: 'urban',
      waterMode: 'none',
      roadStyle: 'urban_grid',
      sky: 0x82909c, fog: 0x8f9ba6, fogDist: [145, 370],
      sunColor: 0xf7e7cf, sunInt: 1.20, ambInt: 0.75,
      pSpawn: { x: -105, z: 105 }, eSpawn: { x: 105, z: -105 },
      bridges: [],
      hills: [
        { x: -115, z: -105, r: 28, h: 6.0 },
        { x:  115, z:  105, r: 28, h: 6.0 }
      ],
      treeCount: 42, rockCount: 55, urbanBlocks: 22
    },
    adriatic: {
      id: 'adriatic',
      name: { hr: 'Dalmatinska obala (Zaljev i rt)', de: 'Dalmatinische Küste (Bucht)', en: 'Dalmatian Coast (Bay & Cape)' },
      biome: 'mediterranean',
      waterMode: 'south_coast',
      roadStyle: 'crossroads',
      sky: 0x62aee8, fog: 0x84c2ee, fogDist: [170, 420],
      sunColor: 0xfff6d8, sunInt: 1.40, ambInt: 0.76,
      pSpawn: { x: -108, z: -20 }, eSpawn: { x: 108, z: -30 },
      bridges: [],
      hills: [
        { x: -42, z: -98, r: 36, h: 12.0 },
        { x:  44, z: -94, r: 36, h: 13.0 },
        { x:   0, z: -24, r: 26, h: 6.5 }
      ],
      treeCount: 105, rockCount: 90
    },
    knin: {
      id: 'knin',
      name: { hr: 'Knin (Tvrđava i dolina Krke)', de: 'Knin (Festung & Krka-Tal)', en: 'Knin (Fortress & Krka Valley)' },
      biome: 'karst',
      waterMode: 'west_east_river',
      roadStyle: 'crossroads',
      sky: 0x84b5dc, fog: 0x9ec4e0, fogDist: [160, 400],
      sunColor: 0xfff1ce, sunInt: 1.34, ambInt: 0.74,
      pSpawn: { x: -95, z: 105 }, eSpawn: { x: 95, z: -105 },
      bridges: [
        { x: 0, z: 0, halfW: 15, halfL: 19 }
      ],
      hills: [
        { x:  72, z: -66, r: 38, h: 15.0 }, // Kninska tvrđava
        { x: -88, z: -72, r: 34, h: 12.5 },
        { x:  84, z:  76, r: 32, h: 11.0 }
      ],
      treeCount: 70, rockCount: 105
    },
    bosnia: {
      id: 'bosnia',
      name: { hr: 'Zapadna Bosna (Planinski klanci)', de: 'Westbosnien (Gebirgstäler)', en: 'Western Bosnia (Mountain Gorges)' },
      biome: 'forest',
      waterMode: 'west_east_river',
      roadStyle: 'winding',
      sky: 0x76a8cc, fog: 0x92b8d4, fogDist: [155, 390],
      sunColor: 0xfff0d4, sunInt: 1.28, ambInt: 0.74,
      pSpawn: { x: -105, z: 100 }, eSpawn: { x: 105, z: -100 },
      bridges: [
        { x: -52, z: 0, halfW: 13, halfL: 25 },
        { x:  52, z: 0, halfW: 13, halfL: 25 }
      ],
      hills: [
        { x:   0, z: -86, r: 44, h: 16.5 },
        { x:   0, z:  86, r: 44, h: 15.5 },
        { x: -95, z: -55, r: 32, h: 12.0 },
        { x:  95, z:  55, r: 32, h: 12.0 }
      ],
      treeCount: 150, rockCount: 80
    },
    night: {
      id: 'night',
      name: { hr: 'Noćna operacija (Reflektori)', de: 'Nachtoperation (Scheinwerfer)', en: 'Night Operation (Searchlights)' },
      biome: 'night',
      waterMode: 'none',
      roadStyle: 'crossroads',
      sky: 0x101e34, fog: 0x14243d, fogDist: [135, 350],
      sunColor: 0x9cbcff, sunInt: 0.98, ambInt: 0.72,
      pSpawn: { x: -105, z: 105 }, eSpawn: { x: 105, z: -105 },
      bridges: [],
      hills: [
        { x: -80, z: -70, r: 32, h: 10.0 },
        { x:  80, z:  70, r: 32, h: 10.0 },
        { x:   0, z:   0, r: 24, h: 5.5 }
      ],
      treeCount: 95, rockCount: 65
    },
    papuk: {
      id: 'papuk',
      name: { hr: 'Papuk i Bilogora (Gusta šuma)', de: 'Papuk & Bilogora (Dichter Wald)', en: 'Papuk & Bilogora (Deep Forest)' },
      biome: 'forest',
      waterMode: 'none',
      roadStyle: 'winding',
      sky: 0x79abcf, fog: 0x96bdd8, fogDist: [140, 360],
      sunColor: 0xfff0cc, sunInt: 1.24, ambInt: 0.76,
      pSpawn: { x: -108, z: 96 }, eSpawn: { x: 108, z: -96 },
      bridges: [],
      hills: [
        { x: -45, z: -45, r: 38, h: 13.0 },
        { x:  45, z:  45, r: 38, h: 13.0 },
        { x:   0, z: -95, r: 34, h: 11.0 },
        { x:   0, z:  95, r: 34, h: 11.0 }
      ],
      treeCount: 185, rockCount: 60
    },
    miljevci: {
      id: 'miljevci',
      name: { hr: 'Miljevački plato (Kanjoni i sela)', de: 'Miljevci-Plateau (Canyons)', en: 'Miljevci Plateau (Canyons)' },
      biome: 'karst',
      waterMode: 'lakes',
      roadStyle: 'crossroads',
      sky: 0x86b9df, fog: 0xa2c8e4, fogDist: [160, 400],
      sunColor: 0xfff3d0, sunInt: 1.38, ambInt: 0.74,
      pSpawn: { x: -106, z: 98 }, eSpawn: { x: 106, z: -98 },
      lakes: [
        { x: -64, z: -34, rx: 28, rz: 16 },
        { x:  64, z:  34, rx: 28, rz: 16 }
      ],
      bridges: [],
      hills: [
        { x: -24, z: -72, r: 34, h: 12.5 },
        { x:  24, z:  72, r: 34, h: 12.5 },
        { x:   0, z:   0, r: 24, h: 4.5 }
      ],
      treeCount: 65, rockCount: 125
    },
    okucani: {
      id: 'okucani',
      name: { hr: 'Okučani (Autocesta — Bljesak)', de: 'Okučani (Autobahn — Bljesak)', en: 'Okučani (Highway — Flash)' },
      biome: 'plains',
      waterMode: 'none',
      roadStyle: 'highway',
      sky: 0x7cb8e8, fog: 0x9bc8eb, fogDist: [175, 430],
      sunColor: 0xfff6dc, sunInt: 1.36, ambInt: 0.76,
      pSpawn: { x: -112, z: 0 }, eSpawn: { x: 112, z: 0 },
      bridges: [],
      hills: [
        { x: -55, z: -105, r: 32, h: 6.5 },
        { x:  55, z:  105, r: 32, h: 6.5 }
      ],
      treeCount: 90, rockCount: 35, urbanBlocks: 10
    },
    manjaca: {
      id: 'manjaca',
      name: { hr: 'Manjača i HE Bočac (Završnica)', de: 'Manjača & Kraftwerk Bočac', en: 'Manjača & Bočac Hydro' },
      biome: 'forest',
      waterMode: 'lakes',
      roadStyle: 'winding',
      sky: 0x70a2c9, fog: 0x8eb4d4, fogDist: [160, 410],
      sunColor: 0xffecc8, sunInt: 1.30, ambInt: 0.74,
      pSpawn: { x: -108, z: 108 }, eSpawn: { x: 108, z: -108 },
      lakes: [
        { x: -10, z: 12, rx: 34, rz: 20 } // Akumulacija HE Bočac
      ],
      bridges: [],
      hills: [
        { x:  88, z: -84, r: 44, h: 17.0 }, // Visovi Manjače
        { x: -82, z: -76, r: 38, h: 14.5 },
        { x:  76, z:  82, r: 38, h: 14.5 }
      ],
      treeCount: 135, rockCount: 95
    }
  },

  build(scene, mapId = 'slavonia') {
    const def = this.LIST[mapId] || this.LIST.slavonia;
    const group = new THREE.Group();
    scene.add(group);

    scene.background = new THREE.Color(def.sky);
    scene.fog = new THREE.Fog(def.fog, def.fogDist[0], def.fogDist[1]);

    const wm = def.waterMode || 'none';
    const riverHalfWidth = 10.5;
    const toUV = (x, z) => ({
      u: (x + z) * Math.SQRT1_2,
      v: (z - x) * Math.SQRT1_2
    });
    const riverCenterV = (u) => Math.sin(u * 0.024) * 11.0;

    const isOnBridge = (x, z) => {
      if (!def.bridges || !def.bridges.length) return false;
      for (const b of def.bridges) {
        if (b.u !== undefined) {
          const { u, v } = toUV(x, z);
          const cv = riverCenterV(b.u);
          if (Math.abs(u - b.u) <= b.halfW && Math.abs(v - cv) <= b.halfL) return true;
        } else if (b.x !== undefined) {
          if (Math.abs(x - b.x) <= b.halfW && Math.abs(z - b.z) <= b.halfL) return true;
        }
      }
      return false;
    };

    const isInWaterRaw = (x, z) => {
      if (wm === 'none') return false;
      if (wm === 'diag_river') {
        const { u, v } = toUV(x, z);
        return Math.abs(v - riverCenterV(u)) < riverHalfWidth;
      }
      if (wm === 'west_east_river') {
        const cz = Math.sin(x * 0.026) * 10.0;
        return Math.abs(z - cz) < riverHalfWidth;
      }
      if (wm === 'strait') {
        const cz = Math.sin(x * 0.022) * 8.0;
        return Math.abs(z - cz) < 15.0;
      }
      if (wm === 'east_river') {
        const cx = 102 + Math.sin(z * 0.025) * 10.0;
        return x > cx;
      }
      if (wm === 'south_coast') {
        const cz = 88 + Math.sin(x * 0.028) * 14.0;
        return z > cz;
      }
      if (wm === 'lakes' && def.lakes) {
        for (const lk of def.lakes) {
          const dx = (x - lk.x) / lk.rx;
          const dz = (z - lk.z) / lk.rz;
          if (dx * dx + dz * dz < 1.0) return true;
        }
      }
      return false;
    };

    const isWater = (x, z) => {
      if (isOnBridge(x, z)) return false;
      return isInWaterRaw(x, z);
    };

    const pSpawn = def.pSpawn || { x: -102, z: 102 };
    const eSpawn = def.eSpawn || { x: 102, z: -102 };

    const baseFlatFactor = (x, z) => {
      const d1 = Math.hypot(x - pSpawn.x, z - pSpawn.z);
      const d2 = Math.hypot(x - eSpawn.x, z - eSpawn.z);
      const d = Math.min(d1, d2);
      if (d < 30) return 0;
      if (d < 46) return (d - 30) / 16;
      return 1;
    };

    const getHeight = (x, z) => {
      if (isOnBridge(x, z)) return 0.85;
      if (isInWaterRaw(x, z)) return -2.4;

      const flat = baseFlatFactor(x, z);
      let h = 0;
      (def.hills || []).forEach(hl => {
        const d = Math.hypot(x - hl.x, z - hl.z);
        if (d < hl.r) {
          const t = 1 - d / hl.r;
          h += hl.h * t * t * (3 - 2 * t);
        }
      });
      const micro = (Math.sin(x * 0.055) * Math.cos(z * 0.055) + Math.sin((x + z) * 0.03)) * 0.45;
      return (h + micro) * flat;
    };

    // Road check for visual coloring
    const isOnRoad = (x, z) => {
      const rs = def.roadStyle || 'none';
      if (rs === 'highway') {
        return Math.abs(z) < 7.5 || Math.abs(x) < 5.5;
      }
      if (rs === 'crossroads') {
        return Math.abs(x) < 5.5 || Math.abs(z) < 5.5;
      }
      if (rs === 'urban_grid') {
        return (Math.abs((x + 150) % 50 - 25) < 4.5) || (Math.abs((z + 150) % 50 - 25) < 4.5);
      }
      if (rs === 'winding') {
        const targetZ = -x * 0.92 + Math.sin(x * 0.04) * 18;
        return Math.abs(z - targetZ) < 5.5;
      }
      return false;
    };

    // Biome palette
    const PALETTES = {
      plains:        { low: [0.36, 0.50, 0.24], high: [0.56, 0.52, 0.30], road: [0.42, 0.40, 0.36], water: 0x2675a6 },
      forest:        { low: [0.22, 0.40, 0.20], high: [0.34, 0.42, 0.28], road: [0.38, 0.34, 0.28], water: 0x1e6b8a },
      snow:          { low: [0.76, 0.83, 0.88], high: [0.90, 0.94, 0.97], road: [0.46, 0.49, 0.52], water: 0x2899b5 },
      karst:         { low: [0.52, 0.50, 0.42], high: [0.68, 0.66, 0.60], road: [0.44, 0.43, 0.40], water: 0x1e74a8 },
      mediterranean: { low: [0.44, 0.52, 0.32], high: [0.68, 0.65, 0.56], road: [0.48, 0.46, 0.42], water: 0x1472b8 },
      urban:         { low: [0.34, 0.38, 0.34], high: [0.46, 0.46, 0.44], road: [0.25, 0.27, 0.30], water: 0x235f85 },
      night:         { low: [0.16, 0.24, 0.22], high: [0.24, 0.30, 0.34], road: [0.18, 0.20, 0.24], water: 0x103052 }
    };
    const pal = PALETTES[def.biome] || PALETTES.plains;

    // Ground mesh (112x112 segments for crisp 300x300 terrain)
    const segs = 200;
    const gGeo = new THREE.PlaneGeometry(this.SIZE, this.SIZE, segs, segs);
    gGeo.rotateX(-Math.PI / 2);
    const pos = gGeo.attributes.position;
    const colors = new Float32Array(pos.count * 3);

    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vz = pos.getZ(i);
      const vy = getHeight(vx, vz);
      pos.setY(i, vy);

      let r, g, b;
      if (isOnBridge(vx, vz)) {
        r = 0.52; g = 0.50; b = 0.46;
      } else if (vy < -0.5) {
        r = 0.24; g = 0.34; b = 0.38;
      } else if (isOnRoad(vx, vz)) {
        r = pal.road[0]; g = pal.road[1]; b = pal.road[2];
      } else {
        const t = Math.max(0, Math.min(1, vy / 14));
        const n = (Math.sin(vx * 0.13) * Math.cos(vz * 0.13)) * 0.035;
        r = pal.low[0] + (pal.high[0] - pal.low[0]) * t + n;
        g = pal.low[1] + (pal.high[1] - pal.low[1]) * t + n;
        b = pal.low[2] + (pal.high[2] - pal.low[2]) * t + n;
      }
      colors[i * 3] = Math.max(0, Math.min(1, r));
      colors[i * 3 + 1] = Math.max(0, Math.min(1, g));
      colors[i * 3 + 2] = Math.max(0, Math.min(1, b));
    }
    gGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    gGeo.computeVertexNormals();

    const groundMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.88,
      metalness: 0.04
    });
    const groundMesh = new THREE.Mesh(gGeo, groundMat);
    groundMesh.receiveShadow = true;
    group.add(groundMesh);

    // Water plane (if map has water)
    let waterMesh = null;
    let waterTex = null;
    if (wm !== 'none') {
      const wGeo = new THREE.PlaneGeometry(this.SIZE, this.SIZE, 1, 1);
      wGeo.rotateX(-Math.PI / 2);
      const wMat = new THREE.MeshStandardMaterial({
        color: pal.water,
        emissive: pal.water,
        emissiveIntensity: 0.16,
        roughness: 0.22,
        metalness: 0.35,
        transparent: true,
        opacity: 0.86
      });
      waterMesh = new THREE.Mesh(wGeo, wMat);
      waterMesh.position.y = -0.55;
      group.add(waterMesh);
    }

    // Bridges array (exported with world x,z for smart convoy & AI routing!)
    const bridges = [];
    (def.bridges || []).forEach(b => {
      let bx, bz, rotY = 0;
      if (b.u !== undefined) {
        const cv = riverCenterV(b.u);
        bx = (b.u - cv) * Math.SQRT1_2;
        bz = (b.u + cv) * Math.SQRT1_2;
        rotY = Math.PI / 4;
      } else {
        bx = b.x;
        bz = b.z;
        rotY = 0;
      }
      bridges.push({ x: bx, z: bz, halfW: b.halfW, halfL: b.halfL });

      const bg = new THREE.Group();
      const deck = new THREE.Mesh(
        new THREE.BoxGeometry(b.halfW * 2, 0.9, b.halfL * 2),
        new THREE.MeshStandardMaterial({ color: 0x6c7075, roughness: 0.82 })
      );
      deck.position.y = 0.6;
      bg.add(deck);
      [-1, 1].forEach(side => {
        const rail = new THREE.Mesh(
          new THREE.BoxGeometry(0.9, 1.8, b.halfL * 2),
          new THREE.MeshStandardMaterial({ color: 0x454a50, roughness: 0.7 })
        );
        rail.position.set(side * (b.halfW - 0.5), 1.4, 0);
        bg.add(rail);
      });
      bg.position.set(bx, 0, bz);
      bg.rotation.y = rotY;
      group.add(bg);
    });

    // Deterministic pseudo-random generator per mapId
    let seed = 1337;
    for (let i = 0; i < def.id.length; i++) seed = (seed * 31 + def.id.charCodeAt(i)) % 2147483647;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const obstacles = [];
    const nearBase = (x, z) =>
      Math.hypot(x - pSpawn.x, z - pSpawn.z) < 34 ||
      Math.hypot(x - eSpawn.x, z - eSpawn.z) < 34;

    // Trees (varied by biome: snowy pines, cypresses, dark forest pines, broadleaf)
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4e3622, roughness: 0.9 });
    const leafCol = def.biome === 'snow' ? 0x3f6b57
      : def.biome === 'mediterranean' ? 0x245932
      : def.biome === 'night' ? 0x163024
      : def.biome === 'forest' ? 0x1f4f24
      : 0x2f6b2f;
    const leafMat = new THREE.MeshStandardMaterial({ color: leafCol, roughness: 0.82 });

    const tCount = def.treeCount || 80;
    const trunkGeo = new THREE.CylinderGeometry(0.26, 0.46, 2.6, 7);
    const coneGeo = new THREE.ConeGeometry(1, 1, 9);
    const blobGeo = new THREE.IcosahedronGeometry(1, 1);
    const leafMats = [0.82, 1.0, 1.2].map(k => {
      const m = leafMat.clone();
      m.color.multiplyScalar(k);
      m.flatShading = true;
      return m;
    });
    const snowMat = new THREE.MeshStandardMaterial({ color: 0xdbe8f2, roughness: 0.8 });
    const broadleaf = def.biome === 'plains' || def.biome === 'forest' || def.biome === 'urban';
    for (let i = 0; i < tCount; i++) {
      const tx = (rand() - 0.5) * (this.SIZE - 26);
      const tz = (rand() - 0.5) * (this.SIZE - 26);
      if (isWater(tx, tz) || isOnRoad(tx, tz) || nearBase(tx, tz)) continue;
      const ty = getHeight(tx, tz);
      const tg = new THREE.Group();
      const trunk = new THREE.Mesh(trunkGeo, trunkMat);
      trunk.position.y = 1.2;
      tg.add(trunk);
      const mat = leafMats[i % 3];
      const part = (geo, x, y, z, sx, sy, sz) => {
        const m = new THREE.Mesh(geo, mat);
        m.position.set(x, y, z);
        m.scale.set(sx, sy, sz);
        m.rotation.y = i + y;
        tg.add(m);
      };
      if (def.biome === 'mediterranean') {
        part(blobGeo, 0, 4.3, 0, 1.0, 3.2, 1.0);
      } else if (broadleaf && i % 2 === 0) {
        part(blobGeo, 0, 4.0, 0, 2.2, 1.9, 2.2);
        part(blobGeo, 1.2, 3.4, 0.5, 1.4, 1.2, 1.4);
        part(blobGeo, -1.0, 4.7, -0.6, 1.5, 1.3, 1.5);
      } else {
        part(coneGeo, 0, 3.0, 0, 2.5, 2.8, 2.5);
        part(coneGeo, 0, 4.5, 0, 1.95, 2.5, 1.95);
        part(coneGeo, 0, 5.9, 0, 1.3, 2.2, 1.3);
      }
      if (def.biome === 'snow') {
        // Snijeg na vrhovima grana
        [[3.95, 1.5, 1.1], [5.35, 1.2, 0.95], [6.65, 0.75, 0.85]].forEach(([y, r, h]) => {
          const cap = new THREE.Mesh(coneGeo, snowMat);
          cap.position.set(0, y, 0);
          cap.scale.set(r, h, r);
          cap.rotation.y = i + y - 1.2;
          tg.add(cap);
        });
      }
      tg.scale.setScalar(0.8 + ((i * 7919) % 100) / 220);
      tg.position.set(tx, ty, tz);
      group.add(tg);
    }

    // Rocks & Karst crags
    const rockMat = new THREE.MeshStandardMaterial({
      color: def.biome === 'snow' ? 0x9aa9b5 : (def.biome === 'karst' ? 0x9a978c : 0x767b80),
      roughness: 0.92,
      flatShading: true
    });
    const rCount = def.rockCount || 45;
    for (let i = 0; i < rCount; i++) {
      const rx = (rand() - 0.5) * (this.SIZE - 28);
      const rz = (rand() - 0.5) * (this.SIZE - 28);
      if (isWater(rx, rz) || isOnRoad(rx, rz) || nearBase(rx, rz)) continue;
      const rad = 1.6 + rand() * 2.4;
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(rad, 0), rockMat);
      rock.scale.set(1.2, 0.75 + rand() * 0.5, 1.0);
      rock.position.set(rx, getHeight(rx, rz) + rad * 0.35, rz);
      rock.rotation.y = rand() * Math.PI;
      group.add(rock);
      for (let k = 0; k < 2; k++) {
        const pebble = new THREE.Mesh(rock.geometry, rockMat);
        pebble.scale.set(0.34, 0.24, 0.3);
        pebble.position.set(rx + (k ? -rad * 1.3 : rad * 1.1), getHeight(rx, rz) + 0.2, rz + (k ? rad * 0.6 : -rad));
        pebble.rotation.set(k, i, 0);
        group.add(pebble);
      }
      if (rad > 3.1) obstacles.push({ x: rx, z: rz, r: rad });
    }

    // Urban buildings / ruins for urban maps (Vukovar, Borovo, Okučani)
    if (def.urbanBlocks) {
      const bMat = new THREE.MeshStandardMaterial({ color: 0x565c64, roughness: 0.88 });
      const roofMat = new THREE.MeshStandardMaterial({ color: 0x8c3e2e, roughness: 0.85 });
      for (let i = 0; i < def.urbanBlocks; i++) {
        const bx = (rand() - 0.5) * (this.SIZE - 44);
        const bz = (rand() - 0.5) * (this.SIZE - 44);
        if (isWater(bx, bz) || isOnRoad(bx, bz) || nearBase(bx, bz)) continue;
        const w = 5 + rand() * 4;
        const h = 4 + rand() * 5;
        const d = 5 + rand() * 4;
        const bg = new THREE.Group();
        const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bMat);
        body.position.y = h / 2;
        bg.add(body);
        const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.5, 0.7, d + 0.5), roofMat);
        roof.position.y = h + 0.35;
        bg.add(roof);
        const dark = new THREE.MeshStandardMaterial({ color: 0x15191f, roughness: 0.25, metalness: 0.6 });
        for (let fy = 1.4; fy < h - 0.8; fy += 2.1) {
          for (let fx = -w / 2 + 1.2; fx < w / 2 - 0.8; fx += 1.9) {
            for (const side of [-1, 1]) {
              const win = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.0, 0.1), dark);
              win.position.set(fx, fy, side * (d / 2 + 0.03));
              bg.add(win);
            }
          }
        }
        const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.8, 0.8), roofMat);
        chimney.position.set(w * 0.25, h + 1.2, 0);
        bg.add(chimney);
        bg.position.set(bx, getHeight(bx, bz), bz);
        group.add(bg);
        obstacles.push({ x: bx, z: bz, r: Math.max(w, d) * 0.55 });
      }
    }

    // Ore fields (4 rich fields: 2 near spawns + 2 contested in center/flanks)
    const oreFields = [];
    const oreSpots = [
      { x: pSpawn.x + (pSpawn.x < 0 ? 24 : -24), z: pSpawn.z + (pSpawn.z > 0 ? -10 : 10), amount: 9000 },
      { x: eSpawn.x + (eSpawn.x > 0 ? -24 : 24), z: eSpawn.z + (eSpawn.z < 0 ? 10 : -10), amount: 9000 },
      { x: -38, z: -38, amount: 12000 },
      { x:  38, z:  38, amount: 12000 }
    ];
    const oreMat = new THREE.MeshStandardMaterial({ color: 0xf1c40f, emissive: 0x7d5a00, emissiveIntensity: 0.3, roughness: 0.35, metalness: 0.5 });
    oreSpots.forEach(sp => {
      if (isWater(sp.x, sp.z)) return;
      const og = new THREE.Group();
      for (let k = 0; k < 10; k++) {
        const ang = (k / 10) * Math.PI * 2;
        const dist = 2 + (k % 3) * 3.2;
        const cr = new THREE.Mesh(new THREE.OctahedronGeometry(1.1 + (k % 2) * 0.4, 0), oreMat);
        cr.position.set(Math.cos(ang) * dist, 0.9, Math.sin(ang) * dist);
        og.add(cr);
      }
      og.position.set(sp.x, getHeight(sp.x, sp.z), sp.z);
      group.add(og);
      oreFields.push({ x: sp.x, z: sp.z, r: 12, amount: sp.amount * 4, maxAmount: sp.amount * 4, mesh: og });
    });

    const neutrals = [];

    const isPassable = (x, z, isAir = false) => {
      if (Math.abs(x) > this.HALF - 6 || Math.abs(z) > this.HALF - 6) return false;
      if (isAir) return true;
      if (isWater(x, z)) return false;
      for (const ob of obstacles) {
        if (Math.hypot(x - ob.x, z - ob.z) < ob.r + 1.2) return false;
      }
      return true;
    };

    // Pre-render crisp minimap background canvas
    const mmCache = document.createElement('canvas');
    mmCache.width = 160;
    mmCache.height = 160;
    const mctx = mmCache.getContext('2d');
    const img = mctx.createImageData(160, 160);
    for (let py = 0; py < 160; py++) {
      for (let px = 0; px < 160; px++) {
        const wx = ((px / 159) - 0.5) * this.SIZE;
        const wz = ((py / 159) - 0.5) * this.SIZE;
        let cr, cg, cb;
        if (isOnBridge(wx, wz)) {
          cr = 158; cg = 152; cb = 140;
        } else if (isWater(wx, wz)) {
          cr = (pal.water >> 16) & 255;
          cg = (pal.water >> 8) & 255;
          cb = pal.water & 255;
        } else if (isOnRoad(wx, wz)) {
          cr = Math.round(pal.road[0] * 255);
          cg = Math.round(pal.road[1] * 255);
          cb = Math.round(pal.road[2] * 255);
        } else {
          const h = Math.max(0, Math.min(1, getHeight(wx, wz) / 14));
          cr = Math.round((pal.low[0] + (pal.high[0] - pal.low[0]) * h) * 255);
          cg = Math.round((pal.low[1] + (pal.high[1] - pal.low[1]) * h) * 255);
          cb = Math.round((pal.low[2] + (pal.high[2] - pal.low[2]) * h) * 255);
        }
        const idx = (py * 160 + px) * 4;
        img.data[idx] = cr;
        img.data[idx + 1] = cg;
        img.data[idx + 2] = cb;
        img.data[idx + 3] = 255;
      }
    }
    mctx.putImageData(img, 0, 0);

    return {
      id: def.id,
      def,
      size: this.SIZE,
      half: this.HALF,
      group,
      groundMesh,
      waterMesh,
      bridges,
      oreFields,
      neutrals,
      obstacles,
      playerSpawn: pSpawn,
      enemySpawn: eSpawn,
      getHeight,
      isWater,
      isOnBridge,
      isPassable,
      update(dt, time) {
        if (waterMesh) {
          waterMesh.position.y = -0.55 + Math.sin(time * 1.8) * 0.08;
          if (waterMesh.material && waterMesh.material.emissiveIntensity !== undefined) {
            waterMesh.material.emissiveIntensity = 0.14 + Math.sin(time * 2.2) * 0.05;
          }
        }
      },
      drawMinimapBg(ctx, w, h) {
        ctx.drawImage(mmCache, 0, 0, w, h);
      }
    };
  }
};

// v44: Okolica po misiji (zgarišta i dim)
window.RTS.MAPS.buildMissionProps = function(scene, map, mission) {
  if (!scene || !map || !mission) return [];
  const props = [];
  const isUrban = ['urban', 'vukovar', 'dubrovnik', 'okucani'].includes(map.id);
  const fireCount = isUrban ? 5 : 3;
  for (let i = 0; i < fireCount; i++) {
    const ang = (i / fireCount) * Math.PI * 2 + 0.5;
    const rad = 26 + (i % 3) * 22;
    const fx = Math.max(-132, Math.min(132, (map.enemySpawn.x * 0.45) + Math.cos(ang) * rad));
    const fz = Math.max(-132, Math.min(132, (map.enemySpawn.z * 0.45) + Math.sin(ang) * rad));
    if (map.isWater(fx, fz)) continue;
    const g = new THREE.Group();
    const scorch = new THREE.Mesh(
      new THREE.CircleGeometry(4.5, 16),
      new THREE.MeshBasicMaterial({ color: 0x18191c, transparent: true, opacity: 0.78 })
    );
    scorch.rotation.x = -Math.PI / 2;
    scorch.position.y = 0.06;
    g.add(scorch);
    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(1.1, 2.6, 7),
      new THREE.MeshBasicMaterial({ color: 0xff6d00, transparent: true, opacity: 0.85 })
    );
    flame.position.set(0, 1.5, 0);
    flame.name = 'flame';
    g.add(flame);
    g.position.set(fx, map.getHeight(fx, fz), fz);
    scene.add(g);
    props.push({ group: g, x: fx, z: fz, phase: i * 1.3 });
  }
  return props;
};

window.RTS.MAPS.buildFullLandscape = function() {
  return [];
};
