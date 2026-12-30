/* kredit-maliki: Diadaptasi & diperluas untuk Brit Auto WMS — 4 model realistis PBR (Range Rover, Jaguar, Bentley, Rolls-Royce). */
import * as THREE from 'three';

export type CarLayer = 'bodi' | 'rangka' | 'roda' | 'mesin' | 'dalam';
export type CarZone = 'bodi' | 'mesin' | 'cvt' | 'rem' | 'ban' | 'listrik';
export type CarModelId = 'range-rover' | 'jaguar' | 'bentley' | 'rolls-royce';

export interface CarModelSpec {
  id: CarModelId;
  marque: string;
  name: string;
  code: string;
  bodyStyle: 'suv' | 'coupe' | 'gt' | 'saloon';
  paintHex: string;
  roofHex: string;
  trimHex: string;
  caliperHex: string;
  interiorHex: string;
  metalness: number;
  roughness: number;
  wheelRadius: number;
  wheelWidth: number;
  wheelbaseHalf: number;
  trackHalf: number;
  spokes: number;
}

export const CAR_MODELS: CarModelSpec[] = [
  {
    id: 'range-rover',
    marque: 'Range Rover',
    name: 'Range Rover L460 SV',
    code: 'L460 · P440e',
    bodyStyle: 'suv',
    paintHex: '#EAE8E2',
    roofHex: '#15171A',
    trimHex: '#B7AA96',
    caliperHex: '#B91C1C',
    interiorHex: '#2E2A26',
    metalness: 0.35,
    roughness: 0.16,
    wheelRadius: 0.39,
    wheelWidth: 0.25,
    wheelbaseHalf: 1.44,
    trackHalf: 0.84,
    spokes: 10,
  },
  {
    id: 'jaguar',
    marque: 'Jaguar',
    name: 'Jaguar F-Type R',
    code: 'X152 · 5.0 V8',
    bodyStyle: 'coupe',
    paintHex: '#0D5BD9',
    roofHex: '#0D5BD9',
    trimHex: '#1B1E24',
    caliperHex: '#DC2626',
    interiorHex: '#1F1F22',
    metalness: 0.62,
    roughness: 0.14,
    wheelRadius: 0.34,
    wheelWidth: 0.24,
    wheelbaseHalf: 1.32,
    trackHalf: 0.8,
    spokes: 10,
  },
  {
    id: 'bentley',
    marque: 'Bentley',
    name: 'Bentley Continental GT',
    code: 'W12 · Mulliner',
    bodyStyle: 'gt',
    paintHex: '#DDD8CC',
    roofHex: '#DDD8CC',
    trimHex: '#D8DCE2',
    caliperHex: '#991B1B',
    interiorHex: '#4A3426',
    metalness: 0.45,
    roughness: 0.15,
    wheelRadius: 0.36,
    wheelWidth: 0.25,
    wheelbaseHalf: 1.38,
    trackHalf: 0.84,
    spokes: 10,
  },
  {
    id: 'rolls-royce',
    marque: 'Rolls-Royce',
    name: 'Rolls-Royce Ghost',
    code: 'RR21 · 6.75 V12',
    bodyStyle: 'saloon',
    paintHex: '#1A1D24',
    roofHex: '#1A1D24',
    trimHex: '#E5E7EB',
    caliperHex: '#374151',
    interiorHex: '#D6CFC2',
    metalness: 0.58,
    roughness: 0.12,
    wheelRadius: 0.37,
    wheelWidth: 0.24,
    wheelbaseHalf: 1.54,
    trackHalf: 0.83,
    spokes: 12,
  },
];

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

type MaterialKind =
  | 'paint'
  | 'roof'
  | 'chrome'
  | 'trim'
  | 'glass'
  | 'headlight'
  | 'taillight'
  | 'caliper'
  | 'interior'
  | 'logam'
  | 'karet'
  | 'zona';

type LineKind = 'garis' | 'garisZona' | 'garisPilih';

export interface CarPartUserData {
  name: string;
  layer: CarLayer;
  zone: CarZone | null;
  active: boolean;
  explodeDir: THREE.Vector3;
  stage: [number, number];
}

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
    metal: new THREE.Color('#8f959e'),
    rubber: new THREE.Color('#1d1f22'),
    zone: surface.clone().lerp(accent, 0.58),
  };
}

export function colorForKind(palette: CarPalette, kind: string): THREE.Color {
  if (kind === 'garisZona') return palette.accent;
  if (kind === 'garisPilih') return palette.primary;
  if (kind === 'zona') return palette.zone;
  if (kind === 'logam') return palette.metal;
  if (kind === 'karet') return palette.rubber;
  return palette.line;
}

function makeRod(a: THREE.Vector3, b: THREE.Vector3, r: number, seg = 10) {
  const d = b.clone().sub(a);
  const g = new THREE.CylinderGeometry(r, r, d.length(), seg);
  g.translate(0, d.length() / 2, 0);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()));
  g.translate(a.x, a.y, a.z);
  return g;
}

function makeBox(w: number, h: number, d: number, x: number, y: number, z: number, rz = 0, ry = 0) {
  const g = new THREE.BoxGeometry(w, h, d);
  if (rz) g.rotateZ(rz);
  if (ry) g.rotateY(ry);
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
  seg = 28,
  r2 = r
) {
  const g = new THREE.CylinderGeometry(r2, r, length, seg);
  if (axis === 'z') g.rotateX(Math.PI / 2);
  else if (axis === 'x') g.rotateZ(Math.PI / 2);
  g.translate(x, y, z);
  return g;
}

function makeExtrude(shape: THREE.Shape, depth: number, z = 0, bevel = 0.045, bevelSegs = 4) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevel > 0,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: bevelSegs,
    curveSegments: 24,
  });
  g.translate(0, 0, z - depth / 2);
  return g;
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
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()));
  g.translate(a.x, a.y, a.z);
  return g;
}

function makeRealisticWheel(
  x: number,
  y: number,
  z: number,
  r: number,
  width: number,
  side: number,
  spokes: number
): Array<[THREE.BufferGeometry, MaterialKind]> {
  const tire = new THREE.TorusGeometry(r - width * 0.42, width * 0.42, 18, 48);
  tire.translate(x, y, z);

  // Inner tire barrel so no gap is visible
  const treadBarrel = makeCylinder(r * 0.98, width * 0.62, x, y, z, 'z', 36);
  const rimOuter = r * 0.72;
  const rimBarrel = new THREE.CylinderGeometry(rimOuter, rimOuter, width * 0.74, 36, 1, true);
  rimBarrel.rotateX(Math.PI / 2);
  rimBarrel.translate(x, y, z);

  const rimLip = new THREE.TorusGeometry(rimOuter, 0.014, 10, 36);
  rimLip.translate(x, y, z + side * (width * 0.36));

  const hub = makeCylinder(r * 0.17, width * 0.76, x, y, z, 'z', 24);
  const centerCap = makeCylinder(r * 0.1, 0.02, x, y, z + side * (width * 0.39), 'z', 20);

  const items: Array<[THREE.BufferGeometry, MaterialKind]> = [
    [tire, 'karet'],
    [treadBarrel, 'karet'],
    [rimBarrel, 'chrome'],
    [rimLip, 'chrome'],
    [hub, 'chrome'],
    [centerCap, 'trim'],
  ];

  for (let i = 0; i < spokes; i++) {
    const a = (i / spokes) * Math.PI * 2;
    const zz = z + side * (width * 0.28);
    items.push([
      makeRod(V(x + Math.cos(a) * (r * 0.14), y + Math.sin(a) * (r * 0.14), zz), V(x + Math.cos(a) * rimOuter, y + Math.sin(a) * rimOuter, zz), r * 0.032, 8),
      'chrome',
    ]);
  }
  return items;
}

function makePbrMaterial(kind: MaterialKind, spec: CarModelSpec, palette: CarPalette): THREE.Material {
  if (kind === 'paint' || kind === 'roof') {
    const mat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(kind === 'roof' ? spec.roofHex : spec.paintHex),
      metalness: kind === 'roof' ? 0.35 : spec.metalness,
      roughness: kind === 'roof' ? 0.12 : spec.roughness,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      envMapIntensity: 1.25,
      transparent: true,
      opacity: 1,
    });
    mat.userData = { kind, baseOpacity: 1 };
    return mat;
  }

  if (kind === 'glass') {
    const mat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#141c24'),
      metalness: 0.15,
      roughness: 0.05,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.56,
      envMapIntensity: 1.5,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    mat.userData = { kind, baseOpacity: 0.56 };
    return mat;
  }

  if (kind === 'chrome') {
    const mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#e6eaef'),
      metalness: 0.94,
      roughness: 0.12,
      envMapIntensity: 1.4,
      transparent: true,
      opacity: 1,
    });
    mat.userData = { kind, baseOpacity: 1 };
    return mat;
  }

  if (kind === 'trim') {
    const mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(spec.trimHex),
      metalness: 0.55,
      roughness: 0.28,
      transparent: true,
      opacity: 1,
    });
    mat.userData = { kind, baseOpacity: 1 };
    return mat;
  }

  if (kind === 'headlight') {
    const mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#f8fbff'),
      emissive: new THREE.Color('#dbeafe'),
      emissiveIntensity: 0.95,
      roughness: 0.08,
      metalness: 0.2,
      transparent: true,
      opacity: 0.95,
    });
    mat.userData = { kind, baseOpacity: 0.95 };
    return mat;
  }

  if (kind === 'taillight') {
    const mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#dc2626'),
      emissive: new THREE.Color('#ef4444'),
      emissiveIntensity: 0.85,
      roughness: 0.15,
      metalness: 0.1,
      transparent: true,
      opacity: 0.95,
    });
    mat.userData = { kind, baseOpacity: 0.95 };
    return mat;
  }

  if (kind === 'caliper') {
    const mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(spec.caliperHex),
      metalness: 0.4,
      roughness: 0.3,
      transparent: true,
      opacity: 1,
    });
    mat.userData = { kind, baseOpacity: 1 };
    return mat;
  }

  if (kind === 'interior') {
    const mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(spec.interiorHex),
      roughness: 0.78,
      metalness: 0.04,
      transparent: true,
      opacity: 1,
    });
    mat.userData = { kind, baseOpacity: 1 };
    return mat;
  }

  if (kind === 'karet') {
    const mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#1c1e22'),
      roughness: 0.86,
      metalness: 0.05,
      transparent: true,
      opacity: 1,
    });
    mat.userData = { kind, baseOpacity: 1 };
    return mat;
  }

  const isZone = kind === 'zona';
  const mat = new THREE.MeshStandardMaterial({
    color: isZone ? palette.zone : palette.metal,
    roughness: isZone ? 0.4 : 0.34,
    metalness: isZone ? 0.25 : 0.65,
    transparent: true,
    opacity: 1,
  });
  mat.userData = { kind, baseOpacity: 1 };
  return mat;
}

/** Build sculpted body geometry unique to each of the 4 British luxury marques */
function buildMarqueExterior(spec: CarModelSpec) {
  const wb = spec.wheelbaseHalf;
  const wr = spec.wheelRadius;
  const archR = wr + 0.065;

  const sideBodyParts: Array<[THREE.BufferGeometry, MaterialKind]> = [];
  const roofCabinParts: Array<[THREE.BufferGeometry, MaterialKind]> = [];
  const hoodParts: Array<[THREE.BufferGeometry, MaterialKind]> = [];
  const frontFasciaParts: Array<[THREE.BufferGeometry, MaterialKind]> = [];
  const rearFasciaParts: Array<[THREE.BufferGeometry, MaterialKind]> = [];

  if (spec.bodyStyle === 'suv') {
    // RANGE ROVER L460 — clean non-intersecting wheel-arch contour on y = wr
    const lower = new THREE.Shape();
    lower.moveTo(-2.32, wr);
    lower.lineTo(-wb - archR, wr);
    lower.absarc(-wb, wr, archR, Math.PI, 0, true);
    lower.lineTo(wb - archR, wr);
    lower.absarc(wb, wr, archR, Math.PI, 0, true);
    lower.lineTo(2.3, wr);
    lower.lineTo(2.34, 0.78);
    lower.lineTo(2.14, 1.12);
    lower.lineTo(0.95, 1.16);
    lower.lineTo(-2.1, 1.18);
    lower.lineTo(-2.32, 0.96);
    lower.closePath();

    sideBodyParts.push([makeExtrude(lower, 1.56, 0, 0.05, 4), 'paint']);
    // Lower black sill cladding
    sideBodyParts.push([makeBox(1.9, 0.1, 1.66, 0, 0.31, 0), 'karet']);
    // Iconic vertical Range Rover side gills (left & right)
    [0.84, -0.84].forEach(z => {
      sideBodyParts.push([makeBox(0.14, 0.62, 0.02, 0.72, 0.78, z), 'trim']);
      sideBodyParts.push([makeBox(0.04, 0.56, 0.025, 0.72, 0.78, z), 'karet']);
      // Flush door handles
      sideBodyParts.push([makeBox(0.16, 0.03, 0.02, 0.18, 0.96, z), 'trim']);
      sideBodyParts.push([makeBox(0.16, 0.03, 0.02, -0.78, 0.96, z), 'trim']);
      // Wing mirrors
      sideBodyParts.push([makeBox(0.16, 0.11, 0.14, 0.72, 1.16, z + Math.sign(z) * 0.08), 'roof']);
    });

    // Clamshell hood
    const hoodShape = new THREE.Shape();
    hoodShape.moveTo(0.92, 1.12);
    hoodShape.lineTo(2.12, 1.09);
    hoodShape.quadraticCurveTo(2.26, 1.06, 2.28, 0.98);
    hoodShape.lineTo(2.22, 0.96);
    hoodShape.lineTo(0.92, 1.06);
    hoodShape.closePath();
    hoodParts.push([makeExtrude(hoodShape, 1.54, 0, 0.035, 3), 'paint']);

    // Floating gloss-black greenhouse & roof
    const greenhouse = new THREE.Shape();
    greenhouse.moveTo(0.95, 1.14);
    greenhouse.lineTo(0.32, 1.66);
    greenhouse.lineTo(-1.76, 1.68);
    greenhouse.lineTo(-2.14, 1.14);
    greenhouse.closePath();
    roofCabinParts.push([makeExtrude(greenhouse, 1.44, 0, 0.03, 3), 'glass']);
    // Gloss black floating roof cap & pillars
    roofCabinParts.push([makeBox(2.16, 0.06, 1.48, -0.72, 1.7, 0, -0.01), 'roof']);
    [0.72, -0.72].forEach(z => {
      roofCabinParts.push([makeRod(V(0.95, 1.14, z), V(0.32, 1.67, z), 0.035, 10), 'roof']);
      roofCabinParts.push([makeRod(V(-0.22, 1.15, z), V(-0.22, 1.68, z), 0.032, 10), 'roof']);
      roofCabinParts.push([makeRod(V(-1.12, 1.15, z), V(-1.12, 1.68, z), 0.032, 10), 'roof']);
      roofCabinParts.push([makeRod(V(-2.12, 1.15, z), V(-1.76, 1.67, z), 0.045, 10), 'roof']);
    });

    // Range Rover front fascia: horizontal slatted grille + signature L-shaped LED headlights + lower twin bars
    frontFasciaParts.push([makeBox(0.08, 0.24, 1.06, 2.35, 0.94, 0), 'karet']);
    frontFasciaParts.push([makeBox(0.09, 0.27, 1.12, 2.34, 0.94, 0), 'trim']);
    for (let i = -2; i <= 2; i++) {
      frontFasciaParts.push([makeBox(0.09, 0.018, 1.02, 2.36, 0.94 + i * 0.042, 0), 'chrome']);
    }
    // Headlights (left & right)
    [0.64, -0.64].forEach(z => {
      frontFasciaParts.push([makeBox(0.1, 0.13, 0.34, 2.32, 0.96, z), 'karet']);
      frontFasciaParts.push([makeBox(0.11, 0.035, 0.32, 2.33, 0.92, z), 'headlight']);
    });
    // Lower bumper intake & satin bars
    frontFasciaParts.push([makeBox(0.08, 0.24, 1.46, 2.36, 0.56, 0), 'karet']);
    frontFasciaParts.push([makeBox(0.09, 0.03, 1.4, 2.37, 0.62, 0), 'trim']);
    frontFasciaParts.push([makeBox(0.09, 0.03, 1.4, 2.37, 0.52, 0), 'trim']);
    // Silver skid plate
    frontFasciaParts.push([makeBox(0.1, 0.1, 1.1, 2.34, 0.34, 0), 'trim']);

    // Rear fascia: iconic vertical black-out taillights + horizontal light bar
    rearFasciaParts.push([makeBox(0.08, 0.16, 1.52, -2.33, 0.98, 0), 'karet']);
    [0.66, -0.66].forEach(z => {
      rearFasciaParts.push([makeBox(0.09, 0.36, 0.14, -2.33, 0.86, z), 'taillight']);
    });
    rearFasciaParts.push([makeBox(0.1, 0.22, 1.56, -2.34, 0.44, 0), 'karet']);
  } else if (spec.bodyStyle === 'coupe') {
    // JAGUAR F-TYPE R — clean non-intersecting wheel-arch contour on y = wr
    const lower = new THREE.Shape();
    lower.moveTo(-2.14, wr);
    lower.lineTo(-wb - archR, wr);
    lower.absarc(-wb, wr, archR, Math.PI, 0, true);
    lower.lineTo(wb - archR, wr);
    lower.absarc(wb, wr, archR, Math.PI, 0, true);
    lower.lineTo(2.18, wr);
    lower.lineTo(2.22, 0.6);
    lower.lineTo(1.36, 0.86);
    lower.lineTo(0.42, 0.89);
    lower.lineTo(-1.62, 0.94);
    lower.lineTo(-2.18, 0.76);
    lower.closePath();

    sideBodyParts.push([makeExtrude(lower, 1.52, 0, 0.06, 4), 'paint']);
    // Side aerodynamic splitter & fender vents
    sideBodyParts.push([makeBox(1.8, 0.06, 1.62, 0, 0.23, 0), 'karet']);
    [0.82, -0.82].forEach(z => {
      sideBodyParts.push([makeBox(0.28, 0.08, 0.025, 0.72, 0.66, z), 'trim']);
      sideBodyParts.push([makeBox(0.16, 0.09, 0.14, 0.46, 0.9, z + Math.sign(z) * 0.06), 'paint']);
    });

    // Long sculpted bonnet with twin vents
    const hood = new THREE.Shape();
    hood.moveTo(0.5, 0.87);
    hood.quadraticCurveTo(1.38, 0.88, 2.08, 0.68);
    hood.lineTo(2.16, 0.58);
    hood.lineTo(0.5, 0.8);
    hood.closePath();
    hoodParts.push([makeExtrude(hood, 1.44, 0, 0.04, 4), 'paint']);
    [0.32, -0.32].forEach(z => {
      hoodParts.push([makeBox(0.32, 0.02, 0.16, 1.24, 0.85, z, -0.14), 'karet']);
    });

    // Fastback coupe cabin
    const cabin = new THREE.Shape();
    cabin.moveTo(0.56, 0.84);
    cabin.quadraticCurveTo(-0.08, 1.28, -0.58, 1.26);
    cabin.quadraticCurveTo(-1.26, 1.22, -1.88, 0.88);
    cabin.closePath();
    roofCabinParts.push([makeExtrude(cabin, 1.26, 0, 0.04, 4), 'glass']);
    const roofArc = new THREE.Shape();
    roofArc.moveTo(-0.05, 1.24);
    roofArc.quadraticCurveTo(-0.55, 1.3, -1.12, 1.2);
    roofArc.lineTo(-1.12, 1.15);
    roofArc.quadraticCurveTo(-0.55, 1.24, -0.05, 1.19);
    roofArc.closePath();
    roofCabinParts.push([makeExtrude(roofArc, 1.18, 0, 0.025, 3), 'paint']);

    // Jaguar oval mesh grille + swept J-blade LED headlights + aggressive side intakes
    frontFasciaParts.push([makeBox(0.09, 0.25, 0.86, 2.24, 0.44, 0), 'karet']);
    frontFasciaParts.push([makeCylinder(0.055, 0.03, 2.29, 0.48, 0, 'x', 20), 'chrome']);
    [0.58, -0.58].forEach(z => {
      frontFasciaParts.push([makeBox(0.24, 0.06, 0.34, 2.1, 0.66, z, -0.22), 'headlight']);
      frontFasciaParts.push([makeBox(0.08, 0.17, 0.36, 2.21, 0.38, z), 'karet']);
    });
    // Rear chicane taillights & quad exhausts
    [0.54, -0.54].forEach(z => {
      rearFasciaParts.push([makeBox(0.08, 0.08, 0.44, -2.18, 0.72, z), 'taillight']);
      rearFasciaParts.push([makeCylinder(0.045, 0.12, -2.2, 0.28, z * 0.72, 'x', 16), 'chrome']);
      rearFasciaParts.push([makeCylinder(0.045, 0.12, -2.2, 0.28, z * 0.92, 'x', 16), 'chrome']);
    });
    rearFasciaParts.push([makeBox(0.1, 0.16, 1.38, -2.18, 0.32, 0), 'karet']);
  } else if (spec.bodyStyle === 'gt') {
    // BENTLEY CONTINENTAL GT — clean non-intersecting wheel-arch contour on y = wr
    const lower = new THREE.Shape();
    lower.moveTo(-2.24, wr);
    lower.lineTo(-wb - archR, wr);
    lower.absarc(-wb, wr, archR, Math.PI, 0, true);
    lower.lineTo(wb - archR, wr);
    lower.absarc(wb, wr, archR, Math.PI, 0, true);
    lower.lineTo(2.28, wr);
    lower.lineTo(2.3, 0.74);
    lower.lineTo(1.52, 0.96);
    lower.lineTo(0.55, 0.99);
    lower.lineTo(-1.68, 1.02);
    lower.lineTo(-2.26, 0.78);
    lower.closePath();

    sideBodyParts.push([makeExtrude(lower, 1.6, 0, 0.06, 4), 'paint']);
    // Chrome lower body trim strip
    [0.86, -0.86].forEach(z => {
      sideBodyParts.push([makeBox(1.85, 0.025, 0.02, 0, 0.34, z), 'chrome']);
      sideBodyParts.push([makeBox(0.17, 0.1, 0.14, 0.56, 0.99, z + Math.sign(z) * 0.06), 'paint']);
    });

    // Sculpted GT bonnet
    const hood = new THREE.Shape();
    hood.moveTo(0.58, 0.98);
    hood.quadraticCurveTo(1.5, 0.96, 2.22, 0.78);
    hood.lineTo(2.26, 0.7);
    hood.lineTo(0.58, 0.92);
    hood.closePath();
    hoodParts.push([makeExtrude(hood, 1.5, 0, 0.04, 4), 'paint']);

    // Continental GT coupe roofline
    const cabin = new THREE.Shape();
    cabin.moveTo(0.62, 0.94);
    cabin.quadraticCurveTo(0.05, 1.38, -0.56, 1.37);
    cabin.quadraticCurveTo(-1.35, 1.34, -1.94, 0.96);
    cabin.closePath();
    roofCabinParts.push([makeExtrude(cabin, 1.34, 0, 0.04, 4), 'glass']);
    const roof = new THREE.Shape();
    roof.moveTo(0.02, 1.35);
    roof.quadraticCurveTo(-0.56, 1.42, -1.25, 1.31);
    roof.lineTo(-1.25, 1.25);
    roof.quadraticCurveTo(-0.56, 1.35, 0.02, 1.29);
    roof.closePath();
    roofCabinParts.push([makeExtrude(roof, 1.26, 0, 0.025, 3), 'paint']);

    // Iconic Bentley wide chrome matrix grille + quad round headlights
    frontFasciaParts.push([makeBox(0.1, 0.34, 0.94, 2.32, 0.62, 0), 'chrome']);
    frontFasciaParts.push([makeBox(0.11, 0.3, 0.88, 2.33, 0.62, 0), 'karet']);
    // Vertical chrome center divider
    frontFasciaParts.push([makeBox(0.12, 0.32, 0.02, 2.34, 0.62, 0), 'chrome']);
    // Winged B emblem on hood nose
    frontFasciaParts.push([makeBox(0.05, 0.02, 0.16, 2.24, 0.86, 0), 'chrome']);
    // Quad round crystal headlights (outer large + inner smaller)
    [0.64, -0.64].forEach(z => {
      frontFasciaParts.push([makeCylinder(0.1, 0.08, 2.29, 0.72, z, 'x', 24), 'chrome']);
      frontFasciaParts.push([makeCylinder(0.085, 0.09, 2.3, 0.72, z, 'x', 24), 'headlight']);
      frontFasciaParts.push([makeCylinder(0.055, 0.08, 2.27, 0.74, z + Math.sign(z) * 0.16, 'x', 20), 'headlight']);
    });
    // Lower mesh bumper
    frontFasciaParts.push([makeBox(0.09, 0.16, 1.48, 2.32, 0.36, 0), 'karet']);

    // Oval Bentley taillights & oval exhaust tips
    [0.58, -0.58].forEach(z => {
      rearFasciaParts.push([makeCylinder(0.08, 0.06, -2.26, 0.76, z, 'x', 20), 'taillight']);
      rearFasciaParts.push([makeCylinder(0.055, 0.1, -2.27, 0.32, z * 0.9, 'x', 20), 'chrome']);
    });
  } else {
    // ROLLS-ROYCE GHOST — clean non-intersecting wheel-arch contour on y = wr
    const lower = new THREE.Shape();
    lower.moveTo(-2.44, wr);
    lower.lineTo(-wb - archR, wr);
    lower.absarc(-wb, wr, archR, Math.PI, 0, true);
    lower.lineTo(wb - archR, wr);
    lower.absarc(wb, wr, archR, Math.PI, 0, true);
    lower.lineTo(2.42, wr);
    lower.lineTo(2.44, 1.0);
    lower.lineTo(0.84, 1.08);
    lower.lineTo(-2.14, 1.06);
    lower.lineTo(-2.44, 0.88);
    lower.closePath();

    sideBodyParts.push([makeExtrude(lower, 1.56, 0, 0.045, 4), 'paint']);
    // Silver coachline & chrome window/sill trim
    [0.83, -0.83].forEach(z => {
      sideBodyParts.push([makeBox(3.9, 0.015, 0.015, -0.05, 0.96, z), 'chrome']);
      sideBodyParts.push([makeBox(2.05, 0.025, 0.02, 0, 0.34, z), 'chrome']);
      // Coach door handles (center meeting)
      sideBodyParts.push([makeBox(0.14, 0.028, 0.022, -0.14, 0.88, z), 'chrome']);
      sideBodyParts.push([makeBox(0.14, 0.028, 0.022, -0.34, 0.88, z), 'chrome']);
      // Wing mirrors
      sideBodyParts.push([makeBox(0.16, 0.1, 0.14, 0.68, 1.1, z + Math.sign(z) * 0.07), 'paint']);
    });

    // Long stately bonnet
    const hood = new THREE.Shape();
    hood.moveTo(0.82, 1.08);
    hood.lineTo(2.36, 1.04);
    hood.lineTo(2.36, 0.98);
    hood.lineTo(0.82, 1.02);
    hood.closePath();
    hoodParts.push([makeExtrude(hood, 1.48, 0, 0.03, 3), 'paint']);
    // Spirit of Ecstasy hood ornament
    hoodParts.push([makeCylinder(0.03, 0.03, 2.34, 1.08, 0, 'y', 16), 'chrome']);
    hoodParts.push([makeCylinder(0.014, 0.11, 2.34, 1.14, 0, 'y', 12, 0.006), 'chrome']);
    hoodParts.push([makeBox(0.06, 0.05, 0.08, 2.31, 1.17, 0, 0.35), 'chrome']);

    // Stately saloon greenhouse with thick upright C-pillar
    const cabin = new THREE.Shape();
    cabin.moveTo(0.84, 1.06);
    cabin.lineTo(0.32, 1.54);
    cabin.lineTo(-1.38, 1.54);
    cabin.lineTo(-1.92, 1.05);
    cabin.closePath();
    roofCabinParts.push([makeExtrude(cabin, 1.4, 0, 0.035, 3), 'glass']);
    roofCabinParts.push([makeBox(1.8, 0.06, 1.42, -0.54, 1.56, 0), 'paint']);
    // Chrome surround pillars
    [0.72, -0.72].forEach(z => {
      roofCabinParts.push([makeRod(V(0.84, 1.06, z), V(0.32, 1.55, z), 0.032, 10), 'chrome']);
      roofCabinParts.push([makeRod(V(-0.24, 1.06, z), V(-0.24, 1.55, z), 0.03, 10), 'paint']);
      roofCabinParts.push([makeRod(V(-1.78, 1.06, z), V(-1.36, 1.55, z), 0.08, 10), 'paint']);
    });

    // Iconic Rolls-Royce tall Pantheon Chrome Grille (11 vertical vanes)
    frontFasciaParts.push([makeBox(0.14, 0.56, 0.72, 2.43, 0.76, 0), 'chrome']);
    frontFasciaParts.push([makeBox(0.15, 0.48, 0.64, 2.44, 0.75, 0), 'karet']);
    for (let i = -5; i <= 5; i++) {
      frontFasciaParts.push([makeBox(0.16, 0.47, 0.018, 2.45, 0.75, i * 0.055), 'chrome']);
    }
    // Rectangular Rolls-Royce laser headlights
    [0.58, -0.58].forEach(z => {
      frontFasciaParts.push([makeBox(0.1, 0.14, 0.32, 2.42, 0.84, z), 'chrome']);
      frontFasciaParts.push([makeBox(0.11, 0.1, 0.28, 2.43, 0.84, z), 'headlight']);
    });
    frontFasciaParts.push([makeBox(0.1, 0.16, 1.48, 2.44, 0.38, 0), 'karet']);

    // Vertical jewel taillights
    [0.64, -0.64].forEach(z => {
      rearFasciaParts.push([makeBox(0.08, 0.24, 0.18, -2.44, 0.82, z), 'chrome']);
      rearFasciaParts.push([makeBox(0.09, 0.2, 0.14, -2.45, 0.82, z), 'taillight']);
    });
    rearFasciaParts.push([makeBox(0.1, 0.16, 1.48, -2.45, 0.36, 0), 'karet']);
  }

  return { sideBodyParts, roofCabinParts, hoodParts, frontFasciaParts, rearFasciaParts };
}

export function buildCarModel(
  palette: CarPalette,
  activeZones: CarZone[],
  modelId: CarModelId = 'range-rover'
) {
  const spec = CAR_MODELS.find(m => m.id === modelId) || CAR_MODELS[0];
  const root = new THREE.Group();
  const parts: THREE.Group[] = [];
  const wb = spec.wheelbaseHalf;
  const tr = spec.trackHalf;
  const wr = spec.wheelRadius;

  const addPart = (
    info: { name: string; layer: CarLayer; zone?: CarZone; dir?: [number, number, number]; wireEdges?: boolean },
    geometries: Array<[THREE.BufferGeometry, MaterialKind]>
  ) => {
    const g = new THREE.Group();
    const isActive = !!info.zone && activeZones.includes(info.zone);

    geometries.forEach(([geo, kind]) => {
      const useZone = isActive && info.layer !== 'bodi' && kind !== 'karet' && kind !== 'chrome';
      const mat = makePbrMaterial(useZone ? 'zona' : kind, spec, palette);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.castShadow = info.layer === 'bodi' || info.layer === 'roda';
      mesh.receiveShadow = true;

      if (info.wireEdges) {
        const lineMat = new THREE.LineBasicMaterial({ transparent: true, opacity: 0.45 });
        const lineKind: LineKind = isActive ? 'garisZona' : 'garis';
        lineMat.userData = { kind: lineKind, baseOpacity: 0.45 };
        lineMat.color.copy(colorForKind(palette, lineKind));
        mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 32), lineMat));
      }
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

  // 1. Realistic multi-spoke alloy wheels
  ([
    [wb, tr, 'depan kanan'],
    [wb, -tr, 'depan kiri'],
    [-wb, tr, 'belakang kanan'],
    [-wb, -tr, 'belakang kiri'],
  ] as const).forEach(([x, z, n]) =>
    addPart(
      {
        name: `Velg & Ban ${n}`,
        layer: 'roda',
        zone: 'ban',
        dir: [Math.sign(x) * 0.36, 0, Math.sign(z) * 0.82],
      },
      makeRealisticWheel(x, wr, z, wr, spec.wheelWidth, Math.sign(z), spec.spokes)
    )
  );

  // 2. Ventilated disc brakes & painted performance calipers
  [tr - 0.16, -(tr - 0.16)].forEach(z =>
    addPart(
      {
        name: `Rem cakram & kaliper depan ${z > 0 ? 'kanan' : 'kiri'}`,
        layer: 'roda',
        zone: 'rem',
        dir: [0.36, 0, Math.sign(z) * 0.55],
      },
      [
        [makeCylinder(wr * 0.62, 0.028, wb, wr, z, 'z', 32), 'chrome'],
        [makeBox(0.16, 0.12, 0.08, wb - 0.16, wr + 0.12, z), 'caliper'],
      ]
    )
  );

  // 3. Aluminum monocoque/ladder chassis
  const chassis: Array<[THREE.BufferGeometry, MaterialKind]> = [
    [makeBox(wb * 2.6, 0.09, 0.09, 0, wr + 0.04, 0.44), 'logam'],
    [makeBox(wb * 2.6, 0.09, 0.09, 0, wr + 0.04, -0.44), 'logam'],
  ];
  [-wb * 1.05, -0.4, 0.5, wb * 1.15].forEach(x =>
    chassis.push([makeBox(0.08, 0.07, 0.88, x, wr + 0.04, 0), 'logam'])
  );
  addPart({ name: 'Sasis Aluminium & Subframe', layer: 'rangka', wireEdges: true }, chassis);

  // 4. Axles & air suspension struts
  const susp: Array<[THREE.BufferGeometry, MaterialKind]> = [
    [makeCylinder(0.036, tr * 1.65, wb, wr, 0), 'logam'],
    [makeCylinder(0.048, tr * 1.65, -wb, wr, 0), 'logam'],
  ];
  ([
    [wb, 0.52],
    [wb, -0.52],
    [-wb, 0.52],
    [-wb, -0.52],
  ] as const).forEach(([x, z]) =>
    susp.push([makeSpring(V(x, wr + 0.05, z), V(x, wr + 0.42, z), 0.07, 6, 0.013), 'logam'])
  );
  addPart({ name: 'Air Suspension & As Roda', layer: 'rangka', dir: [0, -0.1, 0], wireEdges: true }, susp);

  // 5. Driveshaft, differential & dual exhaust
  addPart(
    { name: 'Kopel & Diferensial', layer: 'rangka', dir: [0, -0.14, 0], wireEdges: true },
    [
      [makeRod(V(0.55, wr + 0.16, 0), V(-wb + 0.1, wr + 0.02, 0), 0.032), 'logam'],
      [makeCylinder(0.14, 0.24, -wb, wr, 0), 'logam'],
    ]
  );

  addPart(
    { name: 'Sistem Knalpot Ganda', layer: 'rangka', dir: [0, -0.12, 0.28] },
    [
      [makePipe([V(1.2, wr + 0.1, 0.22), V(0.8, wr - 0.1, 0.26), V(-0.6, wr - 0.1, 0.26), V(-wb - 0.45, wr - 0.08, 0.34)], 0.03), 'chrome'],
      [makePipe([V(1.2, wr + 0.1, -0.22), V(0.8, wr - 0.1, -0.26), V(-0.6, wr - 0.1, -0.26), V(-wb - 0.45, wr - 0.08, -0.34)], 0.03), 'chrome'],
    ]
  );

  // 6. V8/V12 Engine Block (tucked cleanly under low coupe/GT hoods at 0% explode)
  const engX = wb + 0.02;
  const engY = spec.bodyStyle === 'coupe' ? wr - 0.16 : spec.bodyStyle === 'gt' ? wr - 0.08 : wr;
  addPart(
    { name: `Blok Mesin (${spec.code})`, layer: 'mesin', zone: 'mesin', dir: [0.18, 0.95, 0], wireEdges: true },
    [
      [makeBox(0.64, 0.3, 0.54, engX, engY + 0.28, 0), 'logam'],
      [makeBox(0.58, 0.12, 0.2, engX, engY + 0.46, 0.17, 0, 0), 'trim'],
      [makeBox(0.58, 0.12, 0.2, engX, engY + 0.46, -0.17, 0, 0), 'trim'],
      [makeBox(0.56, 0.11, 0.44, engX, engY + 0.1, 0), 'logam'],
    ]
  );

  // 7. Internal pistons & crankshaft
  const pistons: Array<[THREE.BufferGeometry, MaterialKind]> = [];
  [-0.22, -0.07, 0.08, 0.23].forEach(dx => {
    pistons.push([makeCylinder(0.05, 0.085, engX + dx, engY + 0.4, 0.1, 'y', 18), 'chrome']);
    pistons.push([makeCylinder(0.05, 0.085, engX + dx, engY + 0.4, -0.1, 'y', 18), 'chrome']);
    pistons.push([makeRod(V(engX + dx, engY + 0.18, 0), V(engX + dx, engY + 0.37, 0.1), 0.015), 'logam']);
    pistons.push([makeRod(V(engX + dx, engY + 0.18, 0), V(engX + dx, engY + 0.37, -0.1), 0.015), 'logam']);
  });
  addPart(
    { name: 'Piston & Stang Seher (V-Bank)', layer: 'dalam', zone: 'mesin', dir: [0.18, 1.85, 0], wireEdges: true },
    pistons
  );

  addPart(
    { name: 'Kruk As (Crankshaft)', layer: 'dalam', zone: 'mesin', dir: [0.18, 1.4, 0.65], wireEdges: true },
    [
      [makeCylinder(0.032, 0.64, engX, engY + 0.18, 0, 'x'), 'chrome'],
      ...[-0.22, -0.07, 0.08, 0.23].map(
        (dx): [THREE.BufferGeometry, MaterialKind] => [makeBox(0.03, 0.11, 0.09, engX + dx, engY + 0.18, 0), 'logam']
      ),
    ]
  );

  // 8. Cooling & Battery
  addPart(
    { name: 'Radiator & Intercooler', layer: 'mesin', dir: [0.85, 0.32, 0], wireEdges: true },
    [
      [makeBox(0.06, 0.34, 0.72, wb + 0.48, engY + 0.28, 0), 'logam'],
      [makeCylinder(0.13, 0.03, wb + 0.42, engY + 0.28, 0.18, 'x'), 'karet'],
      [makeCylinder(0.13, 0.03, wb + 0.42, engY + 0.28, -0.18, 'x'), 'karet'],
    ]
  );

  addPart(
    { name: 'Aki AGM & Modul ECU', layer: 'mesin', zone: 'listrik', dir: [0.2, 0.72, -0.58], wireEdges: true },
    [
      [makeBox(0.22, 0.15, 0.14, engX + 0.1, engY + 0.38, -0.5), 'karet'],
      [makeCylinder(0.014, 0.025, engX + 0.04, engY + 0.46, -0.5, 'y'), 'caliper'],
      [makeCylinder(0.014, 0.025, engX + 0.16, engY + 0.46, -0.5, 'y'), 'chrome'],
    ]
  );

  // 9. ZF 8HP Transmission & internal gears
  const trans = new THREE.CylinderGeometry(0.15, 0.21, 0.58, 24);
  trans.rotateZ(Math.PI / 2);
  trans.translate(engX - 0.58, wr + 0.22, 0);
  addPart(
    { name: 'Transmisi Otomatis ZF 8HP', layer: 'mesin', zone: 'cvt', dir: [-0.1, 0.55, -0.88], wireEdges: true },
    [[trans, 'logam']]
  );
  addPart(
    { name: 'Roda Gigi Planetary & Mechatronic', layer: 'dalam', zone: 'cvt', dir: [-0.1, 0.55, -1.6], wireEdges: true },
    [
      [makeCylinder(0.022, 0.52, engX - 0.58, wr + 0.22, 0, 'x'), 'chrome'],
      ...([
        [-0.75, 0.08],
        [-0.64, 0.12],
        [-0.52, 0.09],
        [-0.41, 0.13],
      ] as const).map(
        ([dx, r]): [THREE.BufferGeometry, MaterialKind] => [
          makeCylinder(r, 0.05, engX + dx, wr + 0.22, 0, 'x', 20),
          'chrome',
        ]
      ),
    ]
  );

  // 10. Sculpted Exterior Body for the selected British marque
  const ext = buildMarqueExterior(spec);
  addPart({ name: `Bodi Utama ${spec.marque}`, layer: 'bodi', zone: 'bodi', dir: [0, 0.28, 0] }, ext.sideBodyParts);
  addPart({ name: `Kap Mesin ${spec.marque}`, layer: 'bodi', dir: [0.42, 0.96, 0] }, ext.hoodParts);
  addPart({ name: `Kabin, Atap & Kaca ${spec.marque}`, layer: 'bodi', dir: [0, 1.2, 0] }, ext.roofCabinParts);
  addPart({ name: `Gril & Lampu Depan ${spec.marque}`, layer: 'bodi', dir: [0.92, 0.04, 0] }, ext.frontFasciaParts);
  addPart({ name: `Bumper & Lampu Belakang ${spec.marque}`, layer: 'bodi', dir: [-0.92, 0.04, 0] }, ext.rearFasciaParts);

  // 11. Luxury cabin interior
  const interior: Array<[THREE.BufferGeometry, MaterialKind]> = [
    [makeBox(0.32, 0.18, 1.32, 0.62, wr + 0.54, 0), 'interior'],
    [makeBox(0.46, 0.11, 0.52, 0.05, wr + 0.28, 0.34), 'interior'],
    [makeBox(0.46, 0.11, 0.52, 0.05, wr + 0.28, -0.34), 'interior'],
    [makeBox(0.11, 0.44, 0.5, -0.18, wr + 0.52, 0.34, 0.18), 'interior'],
    [makeBox(0.11, 0.44, 0.5, -0.18, wr + 0.52, -0.34, 0.18), 'interior'],
  ];
  if (spec.bodyStyle === 'suv' || spec.bodyStyle === 'saloon') {
    interior.push([makeBox(0.48, 0.12, 1.22, -0.88, wr + 0.3, 0), 'interior']);
    interior.push([makeBox(0.12, 0.44, 1.22, -1.14, wr + 0.54, 0, 0.16), 'interior']);
  }
  const steeringWheel = new THREE.TorusGeometry(0.15, 0.02, 10, 24);
  steeringWheel.rotateY(Math.PI / 2);
  steeringWheel.rotateZ(0.45);
  steeringWheel.translate(0.42, wr + 0.66, 0.34);
  interior.push([steeringWheel, 'karet']);
  addPart({ name: 'Interior Kulit & Kokpit', layer: 'bodi', dir: [0, 0.65, 0] }, interior);

  return { root, parts, spec };
}
