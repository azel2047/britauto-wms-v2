/* kredit-maliki: Template oleh Maliki Saputra (@malikisaputra) — https://malikisaputra.biz.id. Lisensi MIT + wajib atribusi. */
import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Layers, RotateCw, ScanLine, Focus, Box } from 'lucide-react';
import {
  buildCarModel,
  CAR_MODELS,
  colorForKind,
  createCarPalette,
  LAYER_LABELS,
  type CarLayer,
  type CarModelId,
  type CarPartUserData,
  type CarZone,
} from './car3d/buildCarModel';

export type { CarZone, CarModelId };
export { CAR_MODELS };

export function resolveCarModelId(brand?: string | null, model?: string | null): CarModelId {
  const text = `${brand || ''} ${model || ''}`.toLowerCase();
  if (text.includes('bentley') || text.includes('bentayga') || text.includes('continental') || text.includes('flying spur')) {
    return 'bentley';
  }
  if (text.includes('rolls') || text.includes('ghost') || text.includes('cullinan') || text.includes('phantom') || text.includes('wraith')) {
    return 'rolls-royce';
  }
  if (text.includes('jaguar') || text.includes('f-type') || text.includes('f-pace') || /\b(xf|xe|xj)\b/.test(text)) {
    return 'jaguar';
  }
  return 'range-rover';
}

export interface CarBay3DProps {
  /** Zona kendaraan yang sedang diservis / disorot */
  activeZones?: CarZone[];
  /** Label kendaraan opsional */
  label?: string;
  /** Model mobil 3D aktif (range-rover | jaguar | bentley | rolls-royce) */
  modelId?: CarModelId;
  /** Callback saat user mengganti model mobil di dalam viewer */
  onModelChange?: (id: CarModelId) => void;
  /** Tampilkan pemilih 4 merek mobil di dalam viewer */
  showModelPicker?: boolean;
  /** Mode ringkas untuk widget kartu */
  compact?: boolean;
  /** Mode besar untuk hero/scrollytelling Landing Page */
  large?: boolean;
  /** Nilai progres bongkar eksternal (0–100) dari scroll */
  externalExplode?: number;
  className?: string;
}

const TOGGLE_LAYERS: CarLayer[] = ['bodi', 'rangka', 'roda', 'mesin'];

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (t: number) => t * t * (3 - 2 * t);

function explodeLabel(s: number): string {
  if (s < 0.03) return 'Utuh';
  if (s < 0.38) return 'Bodi';
  if (s < 0.72) return 'Rangka';
  if (s < 0.97) return 'Mesin';
  return 'Isi mesin';
}

export const CarBay3D: React.FC<CarBay3DProps> = ({
  activeZones = ['mesin', 'rem'],
  label,
  modelId: controlledModelId,
  onModelChange,
  showModelPicker = true,
  compact = false,
  large = false,
  externalExplode,
  className = '',
}) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const [internalModel, setInternalModel] = useState<CarModelId>(controlledModelId || 'range-rover');
  const activeModelId = controlledModelId ?? internalModel;
  const activeSpec = CAR_MODELS.find(m => m.id === activeModelId) || CAR_MODELS[0];
  const displayLabel = label || `${activeSpec.name} (${activeSpec.code})`;

  const [explode, setExplode] = useState(0);
  const [hiddenLayers, setHiddenLayers] = useState<Set<CarLayer>>(new Set());
  const [autoRotate, setAutoRotate] = useState(true);
  const [selectedInfo, setSelectedInfo] = useState<{ name: string; layer: string; active: boolean } | null>(null);
  const [scanStatus, setScanStatus] = useState<'idle' | 'scanning' | 'done'>('idle');
  const [webglError, setWebglError] = useState(false);

  const explodeTargetRef = useRef(0);
  const hiddenLayersRef = useRef<Set<CarLayer>>(new Set());
  const autoRotateRef = useRef(true);
  const actionsRef = useRef<{
    resetView: () => void;
    startScan: () => void;
    setAutoRotate: (v: boolean) => void;
  } | null>(null);

  const activeZonesKey = activeZones.join(',');

  const handleSelectModel = (id: CarModelId) => {
    setInternalModel(id);
    onModelChange?.(id);
    setSelectedInfo(null);
    setScanStatus('idle');
  };

  useEffect(() => {
    explodeTargetRef.current = explode / 100;
  }, [explode]);

  useEffect(() => {
    if (typeof externalExplode === 'number') {
      const clamped = Math.min(100, Math.max(0, Math.round(externalExplode)));
      setExplode(clamped);
    }
  }, [externalExplode]);

  useEffect(() => {
    hiddenLayersRef.current = hiddenLayers;
  }, [hiddenLayers]);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
    actionsRef.current?.setAutoRotate(autoRotate);
  }, [autoRotate]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setAutoRotate(false);
      autoRotateRef.current = false;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      setWebglError(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', `${activeSpec.name}. Model 3D interaktif kendaraan mobil.`);
    stage.appendChild(canvas);

    const scene = new THREE.Scene();

    // Procedural Studio Showroom Environment for realistic metallic clearcoat paint reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const palette = createCarPalette();
    const zones = activeZonesKey ? (activeZonesKey.split(',') as CarZone[]) : [];
    const { root, parts } = buildCarModel(palette, zones, activeModelId);
    scene.add(root);

    // 3-point studio showroom lighting
    scene.add(new THREE.HemisphereLight(0xf8fafc, 0x9ca3af, 0.85));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.85);
    keyLight.position.set(5, 8, 6);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xdbeafe, 0.9);
    rimLight.position.set(-5, 4, -5);
    scene.add(rimLight);

    const bbox = new THREE.Box3().setFromObject(root);
    const size = bbox.getSize(new THREE.Vector3());
    const center = bbox.getCenter(new THREE.Vector3());
    const radius = size.length() / 2;

    // Shadow-receiving showroom floor + subtle technical grid
    const shadowFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(16, 16),
      new THREE.ShadowMaterial({ opacity: 0.16 })
    );
    shadowFloor.rotation.x = -Math.PI / 2;
    shadowFloor.position.y = 0.001;
    shadowFloor.receiveShadow = true;
    scene.add(shadowFloor);

    const grid = new THREE.GridHelper(Math.max(size.x, size.z) * 2.4, 24);
    const gridMat = grid.material as THREE.LineBasicMaterial;
    gridMat.transparent = true;
    gridMat.opacity = 0.24;
    gridMat.color.copy(palette.line);
    scene.add(grid);

    const camera = new THREE.PerspectiveCamera(30, 16 / 9, radius * 0.02, radius * 30);
    const dist = (radius / Math.sin(THREE.MathUtils.degToRad(15))) * 0.86;
    const initDir = new THREE.Vector3(0.76, 0.28, 0.95).normalize();

    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.minDistance = dist * 0.35;
    controls.maxDistance = dist * 2.1;
    controls.maxPolarAngle = Math.PI * 0.485;
    controls.autoRotate = autoRotateRef.current;
    controls.autoRotateSpeed = 0.95;

    const resetView = () => {
      controls.target.copy(center);
      camera.position.copy(center).addScaledVector(initDir, dist);
      controls.update();
    };
    resetView();

    // Diagnostic scan plane
    const scanGeo = new THREE.PlaneGeometry(size.z * 1.75, size.y * 1.55);
    scanGeo.rotateY(Math.PI / 2);
    const scanPlane = new THREE.Mesh(
      scanGeo,
      new THREE.MeshBasicMaterial({
        color: palette.primary,
        transparent: true,
        opacity: 0.16,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    scanPlane.add(
      new THREE.LineSegments(
        new THREE.EdgesGeometry(scanGeo),
        new THREE.LineBasicMaterial({ color: palette.accent, transparent: true, opacity: 0.9 })
      )
    );
    scanPlane.position.copy(center);
    scanPlane.visible = false;
    scene.add(scanPlane);

    const xFront = bbox.max.x + size.x * 0.08;
    const xBack = bbox.min.x - size.x * 0.08;

    let selectedPart: THREE.Group | null = null;
    let pointerDown: [number, number] | null = null;
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const highlightPart = (g: THREE.Group, on: boolean) => {
      g.traverse(o => {
        if ((o as THREE.LineSegments).isLineSegments) {
          const lm = (o as THREE.LineSegments).material as THREE.LineBasicMaterial;
          lm.color.copy(on ? palette.primary : colorForKind(palette, lm.userData.kind));
        } else if ((o as THREE.Mesh).isMesh) {
          const mat = (o as THREE.Mesh).material as THREE.MeshStandardMaterial;
          if (mat.emissive && mat.userData?.kind !== 'headlight' && mat.userData?.kind !== 'taillight') {
            mat.emissive.setHex(on ? 0x3b1a0c : 0x000000);
          }
        }
      });
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDown = [e.clientX, e.clientY];
    };
    const onPointerUp = (e: PointerEvent) => {
      if (!pointerDown || Math.hypot(e.clientX - pointerDown[0], e.clientY - pointerDown[1]) > 6) return;
      const rect = canvas.getBoundingClientRect();
      pointer.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster
        .intersectObjects(
          parts.filter(p => p.visible),
          true
        )
        .find(h => (h.object as THREE.Mesh).isMesh && ((h.object as THREE.Mesh).material as THREE.MeshStandardMaterial).opacity > 0.25);

      let target: THREE.Object3D | null = hit ? hit.object : null;
      while (target && !parts.includes(target as THREE.Group)) target = target.parent;
      const next = (target as THREE.Group) || null;

      if (selectedPart) highlightPart(selectedPart, false);
      selectedPart = next === selectedPart ? null : next;
      if (selectedPart) {
        highlightPart(selectedPart, true);
        const ud = selectedPart.userData as CarPartUserData;
        setSelectedInfo({ name: ud.name, layer: LAYER_LABELS[ud.layer], active: ud.active });
      } else {
        setSelectedInfo(null);
      }
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointerup', onPointerUp);
    controls.addEventListener('start', () => {
      controls.autoRotate = false;
      autoRotateRef.current = false;
      setAutoRotate(false);
    });

    let scanState: { t0: number; centerX: Map<THREE.Group, number> } | null = null;
    const startScan = () => {
      if (selectedPart) {
        highlightPart(selectedPart, false);
        selectedPart = null;
        setSelectedInfo(null);
      }
      const tempBox = new THREE.Box3();
      const centerX = new Map<THREE.Group, number>();
      parts.forEach(p => {
        centerX.set(p, tempBox.setFromObject(p).getCenter(new THREE.Vector3()).x);
      });
      scanState = { t0: performance.now(), centerX };
      scanPlane.visible = true;
      setScanStatus('scanning');
      if (prefersReduced) {
        scanState = null;
        scanPlane.visible = false;
        setScanStatus('done');
      }
    };

    actionsRef.current = {
      resetView,
      startScan,
      setAutoRotate: v => {
        controls.autoRotate = v;
      },
    };

    const resize = () => {
      const w = stage.clientWidth;
      const h = stage.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(stage);
    resize();

    let visible = true;
    const io = new IntersectionObserver(entries => {
      visible = entries[0]?.isIntersecting ?? true;
    });
    io.observe(stage);

    let currentExplode = explodeTargetRef.current;
    let lastAppliedExplode = -1;
    let lastHiddenRef = hiddenLayersRef.current;
    const flashColor = new THREE.Color();
    let raf = 0;
    let lastTime = performance.now();

    const applyExplode = () => {
      parts.forEach(g => {
        const ud = g.userData as CarPartUserData;
        const [a, b] = ud.stage;
        const t = smooth(clamp01((currentExplode - a) / (b - a)));
        g.position.copy(ud.explodeDir).multiplyScalar(t);
        const fade = ud.layer === 'bodi' ? 1 - 0.55 * t : 1;
        g.traverse(o => {
          const mat = (o as THREE.Mesh).material as THREE.Material | undefined;
          if (mat && mat.userData?.baseOpacity != null) {
            (mat as THREE.MeshStandardMaterial).opacity = mat.userData.baseOpacity * fade;
          }
        });
        const toggleKey: CarLayer = ud.layer === 'dalam' ? 'mesin' : ud.layer;
        g.visible = !hiddenLayersRef.current.has(toggleKey);
      });
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      if (!visible || document.hidden) return;

      const target = explodeTargetRef.current;
      if (Math.abs(target - currentExplode) > 0.002) {
        currentExplode += (target - currentExplode) * Math.min(1, dt * 8);
      } else {
        currentExplode = target;
      }

      if (
        Math.abs(currentExplode - lastAppliedExplode) > 0.0005 ||
        lastHiddenRef !== hiddenLayersRef.current
      ) {
        lastAppliedExplode = currentExplode;
        lastHiddenRef = hiddenLayersRef.current;
        applyExplode();
      }

      if (scanState) {
        const s = clamp01((now - scanState.t0) / 2400);
        const x = xFront + (xBack - xFront) * s;
        const band = size.x * 0.12;
        scanPlane.position.x = x;
        parts.forEach(g => {
          const ud = g.userData as CarPartUserData;
          const cx = scanState?.centerX.get(g) ?? 0;
          const k = Math.abs(cx - x) < band ? 1 - Math.abs(cx - x) / band : 0;
          flashColor.copy(ud.active ? palette.accent : palette.primary).multiplyScalar(k * (ud.active ? 0.85 : 0.4));
          g.traverse(o => {
            if ((o as THREE.Mesh).isMesh) {
              const mat = (o as THREE.Mesh).material as THREE.MeshStandardMaterial;
              if (mat.userData?.kind !== 'headlight' && mat.userData?.kind !== 'taillight') {
                mat.emissive.copy(flashColor);
              }
            }
          });
        });
        if (s >= 1) {
          scanState = null;
          scanPlane.visible = false;
          setScanStatus('done');
          parts.forEach(g =>
            g.traverse(o => {
              if ((o as THREE.Mesh).isMesh) {
                const mat = (o as THREE.Mesh).material as THREE.MeshStandardMaterial;
                if (mat.userData?.kind !== 'headlight' && mat.userData?.kind !== 'taillight') {
                  mat.emissive.setRGB(0, 0, 0);
                }
              }
            })
          );
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };

    applyExplode();
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      envTex.dispose();
      pmrem.dispose();
      scene.traverse(o => {
        const mesh = o as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        if (mesh.material) {
          if (Array.isArray(mesh.material)) mesh.material.forEach(m => m.dispose());
          else mesh.material.dispose();
        }
      });
      renderer.dispose();
      if (canvas.parentNode === stage) stage.removeChild(canvas);
      actionsRef.current = null;
    };
  }, [activeZonesKey, activeModelId]);

  const toggleLayer = (layer: CarLayer) => {
    setHiddenLayers(prev => {
      const next = new Set(prev);
      if (next.has(layer)) next.delete(layer);
      else next.add(layer);
      return next;
    });
  };

  return (
    <div
      className={`rounded-[12px] border border-[var(--ba-border)] bg-[var(--ba-surface)] overflow-hidden ${className}`}
    >
      {/* Header + 4-Marque Model Picker */}
      <div className="px-3.5 sm:px-4 py-2.5 border-b border-[var(--ba-border-subtle)] flex flex-wrap items-center justify-between gap-2 bg-[var(--ba-inset)]/55">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="w-2.5 h-2.5 rounded-full border border-black/20 shrink-0"
            style={{ backgroundColor: activeSpec.paintHex }}
            aria-hidden="true"
          />
          <span className="text-[12.5px] font-semibold text-[var(--ba-ink)] truncate">
            {displayLabel}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {showModelPicker && !compact && (
            <div
              role="tablist"
              aria-label="Pilih model mobil 3D"
              className="inline-flex items-center p-0.5 rounded-[14px] border border-[var(--ba-border)] bg-[var(--ba-surface)] gap-0.5"
            >
              {CAR_MODELS.map(m => {
                const isActive = m.id === activeModelId;
                return (
                  <button
                    key={m.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleSelectModel(m.id)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[10px] text-[11px] font-semibold cursor-pointer spring-press transition-colors ${
                      isActive
                        ? 'bg-[var(--ba-ink)] text-[var(--ba-surface)] shadow-xs'
                        : 'text-[var(--ba-ink-secondary)] hover:text-[var(--ba-ink)] hover:bg-[var(--ba-inset)]'
                    }`}
                  >
                    <span
                      className="w-2 h-2 rounded-full border border-black/20 shrink-0"
                      style={{ backgroundColor: m.paintHex }}
                      aria-hidden="true"
                    />
                    <span className="hidden sm:inline">{m.marque}</span>
                    <span className="sm:hidden">{m.marque.split(' ')[0]}</span>
                  </button>
                );
              })}
            </div>
          )}

          <button
            type="button"
            onClick={() => actionsRef.current?.startScan()}
            title="Pindai diagnostik 3D"
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-[10px] text-[11px] font-semibold border cursor-pointer spring-press transition-colors ${
              scanStatus === 'scanning'
                ? 'bg-[var(--ba-accent-soft)] border-[var(--ba-accent)] text-[var(--ba-primary-text)]'
                : 'bg-[var(--ba-surface)] border-[var(--ba-border)] text-[var(--ba-ink-secondary)] hover:text-[var(--ba-ink)]'
            }`}
          >
            <ScanLine className="w-3 h-3" />
            <span>{scanStatus === 'scanning' ? 'Scanning...' : 'Scan'}</span>
          </button>
          <button
            type="button"
            onClick={() => setAutoRotate(r => !r)}
            aria-pressed={autoRotate}
            title="Putar otomatis"
            className={`w-7 h-7 rounded-[10px] border flex items-center justify-center cursor-pointer spring-press transition-colors ${
              autoRotate
                ? 'bg-[var(--ba-accent-soft)] border-[var(--ba-accent)]/40 text-[var(--ba-primary-text)]'
                : 'bg-[var(--ba-surface)] border-[var(--ba-border)] text-[var(--ba-ink-secondary)]'
            }`}
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => actionsRef.current?.resetView()}
            title="Reset sudut pandang"
            className="w-7 h-7 rounded-[10px] border border-[var(--ba-border)] bg-[var(--ba-surface)] text-[var(--ba-ink-secondary)] hover:text-[var(--ba-ink)] flex items-center justify-center cursor-pointer spring-press"
          >
            <Focus className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 3D WebGL Canvas — Warm Studio Backdrop so Pearl White / Ivory / Blue / Black cars all pop */}
      <div
        ref={stageRef}
        className={`relative bg-gradient-to-b from-[#DDD7D0] via-[#CFC8C1] to-[#BFB7AF] cursor-grab active:cursor-grabbing ${
          compact
            ? 'h-[220px]'
            : large
            ? 'h-[360px] sm:h-[460px] lg:h-[calc(100vh-245px)] lg:min-h-[480px]'
            : 'h-[300px] sm:h-[360px]'
        }`}
      >
        {webglError && (
          <div className="absolute inset-0 flex items-center justify-center text-[13px] text-[var(--ba-ink-muted)] px-6 text-center">
            Browser tidak mendukung WebGL untuk menampilkan model 3D.
          </div>
        )}

        {selectedInfo && (
          <div className="absolute top-3 left-3 px-3 py-2 rounded-[14px] glass-hud border border-[var(--ba-border)] text-[12px] pointer-events-none shadow-sm">
            <div className="font-semibold text-[var(--ba-ink)]">{selectedInfo.name}</div>
            <div className="text-[11px] text-[var(--ba-ink-muted)]">
              Lapisan: {selectedInfo.layer}
              {selectedInfo.active && (
                <span className="ml-1.5 text-[var(--ba-primary-text)] font-semibold">
                  · Area servis aktif
                </span>
              )}
            </div>
          </div>
        )}

        <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[10.5px] text-[var(--ba-ink-muted)] pointer-events-none">
          <span>Seret: putar 360° · Scroll: zoom · Klik komponen</span>
          {scanStatus === 'done' && (
            <span className="font-semibold text-[var(--ba-success)]">Scan selesai</span>
          )}
        </div>
      </div>

      {/* Controls Toolbar */}
      <div
        className={`px-3.5 py-2.5 border-t border-[var(--ba-border-subtle)] bg-[var(--ba-surface)] flex flex-col gap-2.5 ${
          compact ? '' : 'lg:flex-row lg:items-center lg:justify-between lg:gap-3'
        }`}
      >
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <Layers className="w-3.5 h-3.5 text-[var(--ba-ink-muted)] shrink-0" />
          <span className="text-[11.5px] font-semibold text-[var(--ba-ink-secondary)] shrink-0">
            Bongkar
          </span>
          <input
            type="range"
            min={0}
            max={100}
            value={explode}
            onChange={e => setExplode(Number(e.target.value))}
            aria-label="Tingkat bongkar lapisan mobil 3D"
            className="flex-1 min-w-[60px] accent-[var(--ba-accent)] h-1.5 cursor-pointer"
          />
          <span className="text-[11px] font-mono text-[var(--ba-ink-muted)] tabular-nums w-14 text-right shrink-0">
            {explodeLabel(explode / 100)}
          </span>
          <button
            type="button"
            onClick={() => setExplode(e => (e > 50 ? 0 : 100))}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[10px] border border-[var(--ba-border)] bg-[var(--ba-inset)] text-[11px] font-semibold text-[var(--ba-ink)] hover:border-[var(--ba-border-strong)] cursor-pointer spring-press shrink-0 transition-colors whitespace-nowrap"
          >
            <Box className="w-3 h-3 shrink-0" />
            <span>{explode > 50 ? 'Pasang' : 'Bongkar'}</span>
          </button>
        </div>

        <div
          className={`p-0.5 rounded-[14px] border border-[var(--ba-border)] bg-[var(--ba-inset)] gap-0.5 ${
            compact
              ? 'grid grid-cols-4 w-full'
              : 'inline-flex items-center self-start lg:self-auto shrink-0'
          }`}
        >
          {TOGGLE_LAYERS.map(layer => {
            const visibleLayer = !hiddenLayers.has(layer);
            return (
              <button
                key={layer}
                type="button"
                aria-pressed={visibleLayer}
                onClick={() => toggleLayer(layer)}
                className={`px-2 py-1 rounded-[10px] text-[11px] font-semibold cursor-pointer spring-press transition-all duration-150 truncate ${
                  visibleLayer
                    ? 'bg-[var(--ba-surface)] text-[var(--ba-ink)] shadow-xs'
                    : 'text-[var(--ba-ink-muted)] hover:text-[var(--ba-ink-secondary)] opacity-60'
                }`}
              >
                {compact && layer === 'roda' ? 'Roda' : LAYER_LABELS[layer]}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
