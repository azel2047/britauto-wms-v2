/* kredit-maliki: Template oleh Maliki Saputra (@malikisaputra) — https://malikisaputra.biz.id. Lisensi MIT + wajib atribusi. */
/* Diadaptasi menjadi modul TypeScript reusable untuk Brit Auto WMS (fokus kendaraan mobil). */
import * as THREE from 'three';

export type CarLayer = 'bodi' | 'rangka' | 'roda' | 'mesin' | 'dalam';
export type CarZone = 'bodi' | 'mesin' | 'cvt' | 'rem' | 'ban' | 'listrik';

export const LAYER_STAGES: Record<CarLayer, [number, number]> = {
  bodi: [0, 0.38],
  roda: [0.3, 0.66],
  rangka: [0.36, 0.7],
  mesin: [0.55, 0.85],
  dalam: [0.72, 1],
};

export const LAYER_LABELS: Record<CarLayer, string> = {
  bodi: 'Bodi',
  roda: 'Roda & rem',
  rangka: 'Rangka',
  mesin: 'Mesin',
  dalam: 'Isi mesin',
};

export interface CarPalette {
  surface: THREE.Color;
  ink: THREE.Color;
  line: THREE.Color;
  primary: THREE.Color;
  accent: THREE.Color;
  metal: THREE.Color;
  rubber: THREE.Color;
  zone: THREE.Color;
}

type MaterialKind = 'bodi' | 'logam' | 'karet' | 'kaca' | 'zona';
type LineKind = 'garis' | 'garisZona' | 'garisPilih';

export interface CarPartUserData {
  name: string;
  layer: CarLayer;
  zone: CarZone | null;
  active: boolean;
  explodeDir: THREE.Vector3;
  stage: [number, number];
}

const COLOR_MAP: Record<MaterialKind | LineKind, keyof CarPalette> = {
  bodi: 'surface',
  logam: 'metal',
  karet: 'rubber',
  kaca: 'primary',
  zona: 'zone',
  garis: 'line',
  garisZona: 'accent',
  garisPilih: 'primary',
};

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

function readCssColor(varName: string, fallback: string): THREE.Color {
  try {
    const el = document.createElement('i');
    el.style.cssText = `position:absolute;visibility:hidden;color:var(${varName})`;
    document.body.appendChild(el);
    const computed = getComputedStyle(el).color || fallback;
    el.remove();
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return new THREE.Color(fallback);
    ctx.fillStyle = fallback;
    ctx.fillStyle = computed;
    ctx.fillRect(0, 0, 1, 1);
    const d = ctx.getImageData(0, 0, 1, 1).data;
    return new THREE.Color().setRGB(d[0] / 255, d[1] / 255, d[2] / 255, THREE.SRGBColorSpace);
  } catch {
    return new THREE.Color(fallback);
  }
}

export function createCarPalette(): CarPalette {
  const surface = readCssColor('--ba-surface', '#ffffff');
  const ink = readCssColor('--ba-ink', '#141413');
  const line = readCssColor('--ba-ink-muted', '#68645c');
  const primary = readCssColor('--ba-primary', '#cc4317');
  const accent = readCssColor('--ba-accent', '#f25c2a');
  return {
    surface,
    ink,
    line,
    primary,
    accent,
    metal: surface.clone().lerp(ink, 0.28),
    rubber: ink.clone().lerp(surface, 0.2),
    zone: surface.clone().lerp(accent, 0.58),
  };
}

export function colorForKind(palette: CarPalette, kind: string): THREE.Color {
  const key = COLOR_MAP[kind as MaterialKind | LineKind] || 'line';
  return palette[key];
}

function makeRod(a: THREE.Vector3, b: THREE.Vector3, r: number, seg = 10) {
  const d = b.clone().sub(a);
  const g = new THREE.CylinderGeometry(r, r, d.length(), seg);
  g.translate(0, d.length() / 2, 0);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()));
  g.translate(a.x, a.y, a.z);
  return g;
}

function makeBox(w: number, h: number, d: number, x: number, y: number, z: number, rz = 0) {
  const g = new THREE.BoxGeometry(w, h, d);
  if (rz) g.rotateZ(rz);
  g.translate(x, y, z);
  return g;
}

function makeCylinder(
  r: number,
  length: number,
  x: number,
  y: number,
  z: number,
  axis: 'x' | 'y' | 'z' = 'z',
  seg = 24,
  r2 = r
) {
  const g = new THREE.CylinderGeometry(r2, r, length, seg);
  if (axis === 'z') g.rotateX(Math.PI / 2);
  else if (axis === 'x') g.rotateZ(Math.PI / 2);
  g.translate(x, y, z);
  return g;
}

function makeExtrude(shape: THREE.Shape, depth: number, z = 0, bevel = 0.012) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevel > 0,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 2,
    curveSegments: 18,
  });
  g.translate(0, 0, z - depth / 2);
  return g;
}

function makeProfile(points: [number, number][], depth: number, z = 0, bevel?: number) {
  const s = new THREE.Shape();
  points.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  return makeExtrude(s, depth, z, bevel);
}

function makePipe(points: THREE.Vector3[], r: number, closed = false) {
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points, closed), 48, r, 8, closed);
}

function makeSpring(a: THREE.Vector3, b: THREE.Vector3, r: number, coils: number, wire: number) {
  const h = a.distanceTo(b);
  const n = coils * 14;
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const angle = u * coils * Math.PI * 2;
    pts.push(V(Math.cos(angle) * r, u * h, Math.sin(angle) * r));
  }
  const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n, wire, 6, false);
  g.applyQuaternion(
    new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize())
  );
  g.translate(a.x, a.y, a.z);
  return g;
}

function makeWheel(
  x: number,
  y: number,
  z: number,
  r: number,
  width: number,
  side: number
): Array<[THREE.BufferGeometry, MaterialKind]> {
  const tire = new THREE.TorusGeometry(r - width * 0.5, width * 0.5, 14, 44);
  tire.translate(x, y, z);
  const rp = r - width * 0.9;
  const rim = new THREE.CylinderGeometry(rp, rp, width * 0.7, 32, 1, true);
  rim.rotateX(Math.PI / 2);
  rim.translate(x, y, z);
  const items: Array<[THREE.BufferGeometry, MaterialKind]> = [
    [tire, 'karet'],
    [rim, 'logam'],
    [makeCylinder(r * 0.14, width * 0.8, x, y, z, 'z', 16), 'logam'],
  ];
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.3;
    const zz = z + side * width * 0.18;
    items.push([
      makeRod(V(x, y, zz), V(x + Math.cos(a) * rp, y + Math.sin(a) * rp, zz), r * 0.04, 6),
      'logam',
    ]);
  }
  return items;
}

function makeMaterial(kind: MaterialKind, palette: CarPalette) {
  const isGlass = kind === 'kaca';
  const isMetal = kind === 'logam';
  const mat = new THREE.MeshStandardMaterial({
    roughness: isMetal ? 0.38 : 0.68,
    metalness: isMetal ? 0.38 : 0.05,
    transparent: true,
    opacity: isGlass ? 0.22 : 1,
    depthWrite: !isGlass,
    side: isGlass ? THREE.DoubleSide : THREE.FrontSide,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  });
  mat.userData = { kind, baseOpacity: mat.opacity };
  mat.color.copy(colorForKind(palette, kind));
  return mat;
}

export function buildCarModel(palette: CarPalette, activeZones: CarZone[]) {
  const root = new THREE.Group();
  const parts: THREE.Group[] = [];

  const addPart = (
    info: { name: string; layer: CarLayer; zone?: CarZone; dir?: [number, number, number] },
    geometries: Array<[THREE.BufferGeometry, MaterialKind]>
  ) => {
    const g = new THREE.Group();
    const isActive = !!info.zone && activeZones.includes(info.zone);

    geometries.forEach(([geo, kind]) => {
      const mat = makeMaterial(isActive && kind !== 'kaca' ? 'zona' : kind, palette);
      const mesh = new THREE.Mesh(geo, mat);
      const lineMat = new THREE.LineBasicMaterial({ transparent: true, opacity: 0.8 });
      const lineKind: LineKind = isActive ? 'garisZona' : 'garis';
      lineMat.userData = { kind: lineKind, baseOpacity: 0.8 };
      lineMat.color.copy(colorForKind(palette, lineKind));
      mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 30), lineMat));
      g.add(mesh);
    });

    const userData: CarPartUserData = {
      name: info.name,
      layer: info.layer,
      zone: info.zone || null,
      active: isActive,
      explodeDir: V(...(info.dir || [0, 0, 0])),
      stage: LAYER_STAGES[info.layer],
    };
    g.userData = userData;
    root.add(g);
    parts.push(g);
    return g;
  };

  // Wheels
  ([
    [1.3, 0.74, 'depan kanan'],
    [1.3, -0.74, 'depan kiri'],
    [-1.3, 0.74, 'belakang kanan'],
    [-1.3, -0.74, 'belakang kiri'],
  ] as const).forEach(([x, z, n]) =>
    addPart(
      {
        name: `Ban ${n}`,
        layer: 'roda',
        zone: 'ban',
        dir: [Math.sign(x) * 0.35, 0, Math.sign(z) * 0.75],
      },
      makeWheel(x, 0.33, z, 0.33, 0.22, Math.sign(z))
    )
  );

  // Front disc brakes & calipers
  [0.58, -0.58].forEach(z =>
    addPart(
      {
        name: `Rem cakram depan ${z > 0 ? 'kanan' : 'kiri'}`,
        layer: 'roda',
        zone: 'rem',
        dir: [0.35, 0, Math.sign(z) * 0.5],
      },
      [
        [makeCylinder(0.2, 0.02, 1.3, 0.33, z, 'z', 32), 'logam'],
        [makeBox(0.14, 0.1, 0.07, 1.15, 0.48, z), 'logam'],
      ]
    )
  );

  // Ladder chassis
  const chassis: Array<[THREE.BufferGeometry, MaterialKind]> = [
    [makeBox(3.7, 0.1, 0.08, 0, 0.36, 0.42), 'logam'],
    [makeBox(3.7, 0.1, 0.08, 0, 0.36, -0.42), 'logam'],
  ];
  [-1.6, -0.6, 0.4, 1.9].forEach(x => chassis.push([makeBox(0.08, 0.08, 0.84, x, 0.36, 0), 'logam']));
  addPart({ name: 'Sasis (rangka tangga)', layer: 'rangka' }, chassis);

  // Axles & coil springs
  const susp: Array<[THREE.BufferGeometry, MaterialKind]> = [
    [makeCylinder(0.035, 1.3, 1.3, 0.33, 0), 'logam'],
    [makeCylinder(0.05, 1.3, -1.3, 0.33, 0), 'logam'],
  ];
  ([
    [1.3, 0.5],
    [1.3, -0.5],
    [-1.3, 0.5],
    [-1.3, -0.5],
  ] as const).forEach(([x, z]) =>
    susp.push([makeSpring(V(x, 0.38, z), V(x, 0.74, z), 0.07, 6, 0.012), 'logam'])
  );
  addPart({ name: 'As roda & suspensi', layer: 'rangka', dir: [0, -0.08, 0] }, susp);

  // Driveshaft & differential
  addPart(
    { name: 'Kopel & gardan', layer: 'rangka', dir: [0, -0.12, 0] },
    [
      [makeRod(V(0.55, 0.5, 0), V(-1.2, 0.36, 0), 0.03), 'logam'],
      [makeCylinder(0.13, 0.22, -1.3, 0.33, 0), 'logam'],
    ]
  );

  // Exhaust
  addPart(
    { name: 'Knalpot', layer: 'rangka', dir: [0, -0.1, 0.3] },
    [
      [makePipe([V(1.2, 0.45, 0.2), V(0.9, 0.24, 0.25), V(-0.5, 0.22, 0.25), V(-1.65, 0.23, 0.3)], 0.03), 'logam'],
      [makeCylinder(0.08, 0.45, -1.85, 0.24, 0.3, 'x'), 'logam'],
    ]
  );

  // Engine block (4-cylinder)
  addPart(
    { name: 'Blok mesin', layer: 'mesin', zone: 'mesin', dir: [0.15, 0.95, 0] },
    [
      [makeBox(0.6, 0.38, 0.55, 1.4, 0.62, 0), 'logam'],
      [makeBox(0.56, 0.12, 0.5, 1.4, 0.87, 0), 'logam'],
      [makeBox(0.56, 0.14, 0.45, 1.4, 0.4, 0), 'logam'],
      [makeBox(0.5, 0.06, 0.1, 1.4, 0.96, 0.14), 'logam'],
    ]
  );

  // Pistons & connecting rods
  const pistons: Array<[THREE.BufferGeometry, MaterialKind]> = [];
  [1.18, 1.33, 1.48, 1.63].forEach(x => {
    pistons.push([makeCylinder(0.06, 0.1, x, 0.78, 0, 'y', 20), 'logam']);
    pistons.push([makeRod(V(x, 0.52, 0), V(x, 0.74, 0), 0.018), 'logam']);
  });
  addPart(
    { name: 'Piston & stang seher (4 silinder)', layer: 'dalam', zone: 'mesin', dir: [0.15, 1.8, 0] },
    pistons
  );

  // Crankshaft
  addPart(
    { name: 'Kruk as', layer: 'dalam', zone: 'mesin', dir: [0.15, 1.35, 0.6] },
    [
      [makeCylinder(0.03, 0.62, 1.4, 0.52, 0, 'x'), 'logam'],
      ...[1.18, 1.33, 1.48, 1.63].map(
        (x): [THREE.BufferGeometry, MaterialKind] => [makeBox(0.03, 0.12, 0.08, x, 0.52, 0), 'logam']
      ),
    ]
  );

  // Radiator & fan
  addPart(
    { name: 'Radiator & kipas', layer: 'mesin', dir: [0.75, 0.35, 0] },
    [
      [makeBox(0.05, 0.42, 0.7, 1.86, 0.66, 0), 'logam'],
      [makeCylinder(0.15, 0.03, 1.8, 0.66, 0, 'x'), 'logam'],
    ]
  );

  // Battery / electrical
  addPart(
    { name: 'Aki & kelistrikan', layer: 'mesin', zone: 'listrik', dir: [0.2, 0.7, -0.55] },
    [
      [makeBox(0.24, 0.18, 0.14, 1.6, 0.82, -0.5), 'bodi'],
      [makeCylinder(0.015, 0.03, 1.53, 0.92, -0.5, 'y'), 'logam'],
      [makeCylinder(0.015, 0.03, 1.67, 0.92, -0.5, 'y'), 'logam'],
      [makePipe([V(1.53, 0.94, -0.5), V(1.45, 0.98, -0.3), V(1.4, 0.95, 0)], 0.008), 'karet'],
    ]
  );

  // Transmission housing & gears
  const trans = new THREE.CylinderGeometry(0.16, 0.22, 0.55, 24);
  trans.rotateZ(Math.PI / 2);
  trans.translate(0.82, 0.55, 0);
  addPart(
    { name: 'Rumah transmisi', layer: 'mesin', zone: 'cvt', dir: [-0.1, 0.55, -0.85] },
    [[trans, 'logam']]
  );
  addPart(
    { name: 'Roda gigi transmisi', layer: 'dalam', zone: 'cvt', dir: [-0.1, 0.55, -1.55] },
    [
      [makeCylinder(0.02, 0.5, 0.82, 0.55, 0, 'x'), 'logam'],
      ...([
        [0.65, 0.08],
        [0.75, 0.12],
        [0.86, 0.09],
        [0.97, 0.13],
      ] as const).map(
        ([x, r]): [THREE.BufferGeometry, MaterialKind] => [
          makeCylinder(r, 0.05, x, 0.55, 0, 'x', 18),
          'logam',
        ]
      ),
    ]
  );

  // Extruded SUV side body panels with wheel arches
  const sideShape = new THREE.Shape();
  sideShape.moveTo(-2.13, 0.32);
  sideShape.lineTo(-1.72, 0.32);
  sideShape.absarc(-1.3, 0.33, 0.42, Math.PI, 0, true);
  sideShape.lineTo(0.88, 0.32);
  sideShape.absarc(1.3, 0.33, 0.42, Math.PI, 0, true);
  sideShape.lineTo(2.1, 0.32);
  sideShape.lineTo(2.14, 0.7);
  sideShape.lineTo(1.97, 0.92);
  sideShape.lineTo(1, 1);
  sideShape.lineTo(-1.95, 1.04);
  sideShape.lineTo(-2.13, 0.95);
  sideShape.lineTo(-2.13, 0.32);

  addPart(
    { name: 'Panel bodi & pintu kanan', layer: 'bodi', zone: 'bodi', dir: [0, 0, 1.3] },
    [[makeExtrude(sideShape, 0.05, 0.8), 'bodi']]
  );
  addPart(
    { name: 'Panel bodi & pintu kiri', layer: 'bodi', zone: 'bodi', dir: [0, 0, -1.3] },
    [[makeExtrude(sideShape, 0.05, -0.8), 'bodi']]
  );

  // Hood
  addPart(
    { name: 'Kap mesin', layer: 'bodi', dir: [0.35, 0.95, 0] },
    [
      [
        makeProfile(
          [
            [1, 0.99],
            [1, 1.03],
            [1.95, 0.96],
            [2.14, 0.74],
            [2.1, 0.72],
            [1.94, 0.92],
          ],
          1.58
        ),
        'bodi',
      ],
    ]
  );

  // Cabin, roof & glass
  const cabin: Array<[THREE.BufferGeometry, MaterialKind]> = [
    [makeBox(2.1, 0.04, 1.52, -0.7, 1.575, 0, -0.04), 'bodi'],
    [
      makeProfile(
        [
          [1, 1],
          [0.3, 1.52],
          [-1.7, 1.6],
          [-1.93, 1.52],
          [-1.96, 1.04],
        ],
        1.48,
        0,
        0
      ),
      'kaca',
    ],
  ];
  [0.74, -0.74].forEach(z => {
    cabin.push([makeRod(V(1, 1, z), V(0.3, 1.52, z), 0.03), 'bodi']);
    cabin.push([makeRod(V(-0.3, 1.04, z), V(-0.3, 1.56, z), 0.035), 'bodi']);
    cabin.push([makeRod(V(-1.15, 1.04, z), V(-1.15, 1.58, z), 0.035), 'bodi']);
    cabin.push([makeRod(V(-1.96, 1.04, z), V(-1.93, 1.52, z), 0.04), 'bodi']);
  });
  addPart({ name: 'Kabin, atap & kaca', layer: 'bodi', dir: [0, 1.15, 0] }, cabin);

  // Interior
  const interior: Array<[THREE.BufferGeometry, MaterialKind]> = [
    [makeBox(0.25, 0.18, 1.5, 0.78, 0.94, 0), 'karet'],
  ];
  [0.15, -0.7, -1.5].forEach(x => {
    interior.push([makeBox(0.45, 0.1, 1.3, x, 0.62, 0), 'karet']);
    interior.push([makeBox(0.1, 0.42, 1.3, x - 0.22, 0.86, 0), 'karet']);
  });
  const steeringWheel = new THREE.TorusGeometry(0.17, 0.02, 8, 24);
  steeringWheel.rotateY(Math.PI / 2);
  steeringWheel.rotateZ(0.5);
  steeringWheel.translate(0.55, 1.05, 0.35);
  interior.push([steeringWheel, 'karet']);
  addPart({ name: 'Interior kabin', layer: 'bodi', dir: [0, 0.6, 0] }, interior);

  // Front bumper, grille & headlights
  addPart(
    { name: 'Bumper depan, gril & lampu', layer: 'bodi', dir: [0.85, 0, 0] },
    [
      [makeBox(0.14, 0.26, 1.7, 2.14, 0.45, 0), 'bodi'],
      [makeBox(0.04, 0.16, 1.5, 2.13, 0.66, 0), 'logam'],
      [makeBox(0.06, 0.1, 0.3, 2.1, 0.8, 0.6), 'kaca'],
      [makeBox(0.06, 0.1, 0.3, 2.1, 0.8, -0.6), 'kaca'],
    ]
  );

  // Rear bumper & tailgate
  addPart(
    { name: 'Bumper & pintu belakang', layer: 'bodi', dir: [-0.85, 0, 0] },
    [
      [makeBox(0.12, 0.3, 1.7, -2.15, 0.48, 0), 'bodi'],
      [makeBox(0.04, 0.42, 1.6, -2.13, 0.83, 0), 'bodi'],
    ]
  );

  return { root, parts };
}
