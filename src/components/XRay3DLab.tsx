import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  RotateCcw,
  Layers,
  ScanEye,
  Pause,
  Play,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import type { PaperData, PaperId } from '../types/papers';

interface XRay3DLabProps {
  paper: PaperData;
  isDark: boolean;
}

const ATTENTION_SENTENCES = {
  tired: ['The', 'animal', "didn't", 'cross', 'the', 'street', 'because', 'it', 'was', 'too', 'tired'],
  wide: ['The', 'animal', "didn't", 'cross', 'the', 'street', 'because', 'it', 'was', 'too', 'wide'],
};

function getAttentionWeights(
  sentenceKey: 'tired' | 'wide',
  focusIdx: number,
  headMode: 'coref' | 'syntax' | 'local',
  scaled: boolean
): number[] {
  const n = 11;
  const raw = new Array(n).fill(0.15);

  if (headMode === 'coref') {
    if (focusIdx === 7) {
      // "it"
      if (sentenceKey === 'tired') {
        raw[1] = 4.6; // animal
        raw[10] = 2.6; // tired
        raw[7] = 1.1;
      } else {
        raw[5] = 4.7; // street
        raw[10] = 2.5; // wide
        raw[7] = 1.1;
      }
    } else if (focusIdx === 10) {
      raw[7] = 3.2;
      raw[sentenceKey === 'tired' ? 1 : 5] = 3.8;
    } else {
      raw[focusIdx] = 3.1;
      raw[(focusIdx + 1) % n] = 1.8;
      raw[(focusIdx + n - 1) % n] = 1.6;
    }
  } else if (headMode === 'syntax') {
    raw[focusIdx] = 2.0;
    raw[3] = 3.6; // verb "cross"
    raw[6] = 2.4; // conjunction "because"
    raw[8] = 2.2; // "was"
  } else {
    for (let i = 0; i < n; i++) {
      const dist = Math.abs(i - focusIdx);
      raw[i] = Math.max(0.1, 4.2 - dist * 1.1);
    }
  }

  // Simulate dividing by sqrt(d_k) vs unscaled huge logits
  const temp = scaled ? 1.0 : 0.16;
  const maxVal = Math.max(...raw);
  const exps = raw.map((v) => Math.exp((v - maxVal) / temp));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map((e) => e / sum);
}

/* ── X-ray look: a Fresnel rim shader, so shells glow at their silhouettes and go clear face-on ── */
const XRAY_VERT = `varying vec3 vN; varying vec3 vV;
void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`;
const XRAY_FRAG = `uniform vec3 uColor; varying vec3 vN; varying vec3 vV;
void main(){ float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.0); gl_FragColor = vec4(uColor, clamp(0.05 + f * 0.85, 0.0, 1.0)); }`;
const xrayMaterial = (color: THREE.ColorRepresentation) =>
  new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(color) } },
    vertexShader: XRAY_VERT,
    fragmentShader: XRAY_FRAG,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

/** Procedural activation map so the X-ray reveals plausible feature maps inside each layer. */
function featureTexture(seed: number, kind: 'photo' | 'edge' | 'blob'): THREE.CanvasTexture {
  const n = 64;
  const c = document.createElement('canvas');
  c.width = c.height = n;
  const g = c.getContext('2d')!;
  const img = g.createImageData(n, n);
  let s = seed * 7919 + 13;
  const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const ang = r() * Math.PI, f = 0.25 + r() * 0.45, ph = r() * 6;
  const blobs = Array.from({ length: 4 }, () => [r() * n, r() * n, 5 + r() * 9]);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const q = (y * n + x) * 4;
      if (kind === 'photo') {
        // Soft "photo": warm subject on a cool background
        const d = Math.hypot(x - 30, y - 34) / 26;
        const sub = Math.max(0, 1 - d);
        img.data[q] = 70 + 170 * sub + 15 * Math.sin(x * 0.3);
        img.data[q + 1] = 110 + 70 * sub + 20 * Math.sin(y * 0.25);
        img.data[q + 2] = 170 - 110 * sub;
      } else {
        let v = 0;
        if (kind === 'edge') v = 0.5 + 0.5 * Math.sin((x * Math.cos(ang) + y * Math.sin(ang)) * f + ph);
        else for (const [bx, by, bs] of blobs) v = Math.max(v, Math.exp(-((x - bx) ** 2 + (y - by) ** 2) / (2 * bs * bs)));
        v = v * v;
        img.data[q] = 20 + 235 * Math.min(1, v * 1.5);
        img.data[q + 1] = 10 + 200 * v * v;
        img.data[q + 2] = 60 + 90 * (1 - v) * v * 2;
      }
      img.data[q + 3] = 255;
    }
  g.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Where the camera starts for each paper: long pipelines are viewed from the side, fields from above.
const HOME: Record<PaperId, { theta: number; phi: number }> = {
  alexnet: { theta: 0.5, phi: 0.3 },
  resnet: { theta: 0.42, phi: 0.3 },
  attention: { theta: 0.0, phi: 0.62 },
  gpt3: { theta: -0.55, phi: 0.62 },
  instructgpt: { theta: 0.62, phi: 0.52 },
};

export function XRay3DLab({ paper, isDark }: XRay3DLabProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);

  // Shared 3D viewer states
  const [xrayMode, setXrayMode] = useState(false);
  const [exploded, setExploded] = useState(0.25);
  const [autoRotate, setAutoRotate] = useState(
    () => typeof window === 'undefined' || !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const [resetSignal, setResetSignal] = useState(0);

  // Paper-specific simulation controls
  // 1. AlexNet
  const [dropoutRate, setDropoutRate] = useState(0.5);
  const [useReLU, setUseReLU] = useState(true);

  // 2. ResNet
  const [resnetDepth, setResnetDepth] = useState(152);
  const [skipEnabled, setSkipEnabled] = useState(true);
  const [gradientBackprop, setGradientBackprop] = useState(true);

  // 3. Attention
  const [attnSentence, setAttnSentence] = useState<'tired' | 'wide'>('tired');
  const [attnFocusIdx, setAttnFocusIdx] = useState(7); // "it"
  const [attnHead, setAttnHead] = useState<'coref' | 'syntax' | 'local'>('coref');
  const [attnScaled, setAttnScaled] = useState(true);

  // 4. GPT-3
  const [gptScaleIdx, setGptScaleIdx] = useState(7); // 0..7 => 125M..175B
  const [gptShots, setGptShots] = useState<0 | 1 | 5>(5);

  // 5. InstructGPT
  const [rlhfStage, setRlhfStage] = useState<1 | 2 | 3>(3);
  const [klBeta, setKlBeta] = useState(0.22);

  // Store dynamic params in a ref so the Three.js loop reads them without rebuilding the WebGL context
  const params = {
    xrayMode,
    exploded,
    autoRotate,
    dropoutRate,
    useReLU,
    resnetDepth,
    skipEnabled,
    gradientBackprop,
    attnSentence,
    attnFocusIdx,
    attnHead,
    attnScaled,
    gptScaleIdx,
    gptShots,
    rlhfStage,
    klBeta,
    isDark,
  };
  const paramsRef = useRef(params);
  paramsRef.current = params;

  // Orbit camera with inertia (velocity carries on after release, like a flicked object)
  const orbitRef = useRef({
    theta: 0.5,
    phi: 0.3,
    radius: 11.5,
    vTheta: 0,
    vPhi: 0,
    isDragging: false,
    lastX: 0,
    lastY: 0,
    downX: 0,
    downY: 0,
    lastT: 0,
    home: { theta: 0.5, phi: 0.3, radius: 11.5 },
    target: new THREE.Vector3(),
  });

  useEffect(() => {
    const o = orbitRef.current;
    Object.assign(o, { ...o.home, vTheta: 0, vPhi: 0 });
  }, [resetSignal]);

  useEffect(() => {
    const container = mountRef.current;
    const overlay = overlayRef.current;
    if (!container || !overlay) return;

    let width = container.clientWidth || 720;
    let height = container.clientHeight || 460;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height, false);
    renderer.domElement.style.cssText = 'display:block;width:100%;height:100%;touch-action:none';
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Studio lighting: image-based reflections + one soft shadow-casting key + accent rim
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();
    scene.add(new THREE.AmbientLight(0xffffff, 0.35));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.6);
    keyLight.position.set(6, 14, 8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    Object.assign(keyLight.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 40 });
    keyLight.shadow.radius = 6;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(new THREE.Color(paper.accentHex), 0.8);
    rimLight.position.set(-10, 5, -8);
    scene.add(rimLight);

    const FLOOR_Y = -3.1;
    const gridHelper = new THREE.GridHelper(22, 22, isDark ? 0x3a3a3c : 0xc7c7cc, isDark ? 0x2c2c2e : 0xdedee3);
    gridHelper.position.y = FLOOR_Y;
    const gridMats = Array.isArray(gridHelper.material) ? gridHelper.material : [gridHelper.material];
    gridMats.forEach((m) => {
      m.transparent = true;
      m.opacity = isDark ? 0.35 : 0.5;
    });
    scene.add(gridHelper);
    const floorGeo = new THREE.PlaneGeometry(40, 40);
    const floorMat = new THREE.ShadowMaterial({ opacity: isDark ? 0.4 : 0.14 });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = FLOOR_Y + 0.01;
    floor.receiveShadow = true;
    scene.add(floor);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const disposables: Array<{ dispose: () => void }> = [floorGeo, floorMat, envTex];
    const track = <T extends { dispose: () => void }>(obj: T): T => {
      disposables.push(obj);
      return obj;
    };

    // Shells swap to the X-ray shader; internals only appear in X-ray mode.
    const shells: Array<{ mesh: THREE.Mesh; solid: THREE.Material; xray: THREE.Material }> = [];
    const internals: THREE.Object3D[] = [];
    const shell = (mesh: THREE.Mesh, color: THREE.ColorRepresentation, edges = false) => {
      shells.push({ mesh, solid: mesh.material as THREE.Material, xray: track(xrayMaterial(color)) });
      if (edges) {
        const e = new THREE.LineSegments(
          track(new THREE.EdgesGeometry(mesh.geometry)),
          track(new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.9 }))
        );
        mesh.add(e);
        internals.push(e);
      }
      return mesh;
    };
    const internal = <T extends THREE.Object3D>(o: T): T => {
      internals.push(o);
      return o;
    };
    const glass = (color: THREE.ColorRepresentation, opacity = 0.92) =>
      track(
        new THREE.MeshPhysicalMaterial({
          color,
          roughness: 0.32,
          metalness: 0.05,
          clearcoat: 0.8,
          clearcoatRoughness: 0.25,
          transparent: opacity < 1,
          opacity,
        })
      );

    // Floating HTML labels projected from 3D anchors every frame
    type Label = { el: HTMLDivElement; pos: () => THREE.Vector3; text?: () => string; last?: string; show?: () => boolean };
    const labels: Label[] = [];
    overlay.innerHTML = '';
    const label = (
      txt: string | (() => string),
      pos: () => THREE.Vector3,
      tone: 'main' | 'sub' | 'accent' = 'main',
      show?: () => boolean
    ) => {
      const el = document.createElement('div');
      el.className = `xr-label xr-${tone}`;
      if (typeof txt === 'string') el.textContent = txt;
      overlay.appendChild(el);
      labels.push({ el, pos, show, text: typeof txt === 'function' ? txt : undefined });
    };
    const above = (o: THREE.Object3D, dy: number, dx = 0, dz = 0) => () =>
      o.position.clone().add(new THREE.Vector3(dx, dy, dz));

    // Click-to-select (used by the Attention scene)
    let pickables: THREE.Object3D[] = [];
    let onPick: (i: number) => void = () => {};

    type TickFn = (t: number) => void;
    let tickScene: TickFn = () => {};

    const paperId: PaperId = paper.id;

    if (paperId === 'alexnet') {
      // Real AlexNet proportions: spatial size → slab face, channel count → slab thickness, split across two GPUs.
      const LAYERS = [
        { name: 'Input image', dims: '224×224×3', s: 224, c: 3 },
        { name: 'Conv1', dims: '96 filters · 11×11', s: 55, c: 96 },
        { name: 'Conv2', dims: '256 · 5×5', s: 27, c: 256 },
        { name: 'Conv3', dims: '384 · 3×3', s: 13, c: 384 },
        { name: 'Conv4', dims: '384 · 3×3', s: 13, c: 384 },
        { name: 'Conv5', dims: '256 · 3×3', s: 13, c: 256 },
      ];
      type Slab = { mesh: THREE.Mesh; baseX: number; baseY: number; face: number };
      const slabs: Slab[] = [];
      const towersTop: Slab[] = [];
      let x = -5.6;
      LAYERS.forEach((L, idx) => {
        const face = 0.75 + Math.sqrt(L.s / 224) * 1.9;
        const thick = idx === 0 ? 0.14 : 0.12 + Math.sqrt(L.c / 2 / 192) * 0.42;
        const geo = track(new THREE.BoxGeometry(thick, face, face));
        if (idx === 0) {
          const tex = track(featureTexture(1, 'photo'));
          const mat = track(new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.4, clearcoat: 0.6 }));
          const m = new THREE.Mesh(geo, mat);
          m.position.set(x, 0, 0);
          rootGroup.add(m);
          const slab = { mesh: m, baseX: x, baseY: 0, face };
          slabs.push(slab);
          towersTop.push(slab);
          label(L.name, above(m, face / 2 + 0.3));
          label(L.dims, above(m, -face / 2 - 0.5), 'sub');
        } else {
          [0, 1].forEach((gpu) => {
            const col = gpu === 0 ? 0xff7a1a : 0x0a84ff;
            const m = shell(new THREE.Mesh(geo, glass(col)), col, true);
            const y = (gpu === 0 ? 1 : -1) * (face / 2 + 0.16);
            m.position.set(x, y, 0);
            rootGroup.add(m);
            // Inside each half: stacked channel feature maps
            for (let k = 0; k < 4; k++) {
              const tex = track(featureTexture(idx * 10 + k + gpu * 5, idx === 1 ? 'edge' : 'blob'));
              const sheet = internal(
                new THREE.Mesh(
                  track(new THREE.PlaneGeometry(face * 0.84, face * 0.84)),
                  track(new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, transparent: true, opacity: 0.92 }))
                )
              );
              sheet.rotation.y = Math.PI / 2;
              sheet.position.x = (k / 3 - 0.5) * thick * 0.7;
              m.add(sheet);
            }
            const slab = { mesh: m, baseX: x, baseY: y, face };
            slabs.push(slab);
            if (gpu === 0) {
              towersTop.push(slab);
              label(L.name, above(m, face / 2 + 0.3));
              label(L.dims, () => m.position.clone().setY(-m.position.y - face / 2 - 0.5), 'sub');
            }
            if (idx === 5) label(gpu === 0 ? 'GPU 1' : 'GPU 2', above(m, 0, 0.75), 'accent');
          });
        }
        x += thick + 0.85;
      });

      // Fully-connected layers (neurons dim under dropout)
      const fcNeurons: Array<{ mesh: THREE.Mesh; mat: THREE.MeshStandardMaterial; seed: number; baseX: number }> = [];
      const neuronGeo = track(new THREE.SphereGeometry(0.1, 16, 16));
      const fcX = [x + 0.2, x + 1.3];
      fcX.forEach((fx, layerIdx) => {
        for (let r = 0; r < 6; r++)
          for (let c = 0; c < 4; c++) {
            const col = layerIdx === 0 ? 0xff9f0a : 0x34c759;
            const mat = track(new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.5, roughness: 0.3, transparent: true }));
            const sphere = new THREE.Mesh(neuronGeo, mat);
            sphere.position.set(fx, (r - 2.5) * 0.42, (c - 1.5) * 0.42);
            rootGroup.add(sphere);
            fcNeurons.push({ mesh: sphere, mat, seed: (r * 7 + c * 13 + layerIdx * 19) % 20, baseX: fx });
          }
      });
      const fcAnchors = fcX.map((fx) => {
        const o = new THREE.Object3D();
        o.position.set(fx, 0, 0);
        rootGroup.add(o);
        return o;
      });
      label('FC6', above(fcAnchors[0], 1.75));
      label('4096 neurons', above(fcAnchors[0], 1.45), 'sub');
      label('FC7', above(fcAnchors[1], 1.75));
      label('4096 neurons', above(fcAnchors[1], 1.45), 'sub');

      // Output: 1000-way softmax, drawn as 10 bars with one clear winner
      const outX = x + 2.5;
      const outBars: THREE.Mesh[] = [];
      const probs = [0.86, 0.06, 0.03, 0.02, 0.01, 0.008, 0.006, 0.004, 0.003, 0.002];
      probs.forEach((pr, i) => {
        const len = 0.08 + pr * 1.6;
        const m = new THREE.Mesh(track(new THREE.BoxGeometry(len, 0.16, 0.3)), glass(i === 0 ? 0x30d158 : 0x8e8e93, 1));
        m.position.set(outX + len / 2, 1.0 - i * 0.24, 0);
        m.userData.baseX = outX + len / 2;
        rootGroup.add(m);
        outBars.push(m);
      });
      label('Softmax · 1000 classes', above(outBars[0], 0.55, 0.3));
      label('“leopard” 86%', above(outBars[0], 0.25, 0.9), 'accent');

      // GPUs exchange data only at Conv3 and the FC layers
      const conv3 = towersTop[3];
      const bridgeMat = track(new THREE.MeshStandardMaterial({ color: 0xffcc00, emissive: 0xffaa00, emissiveIntensity: 0.9 }));
      const bridges = [conv3.baseX, fcX[0] - 0.5].map((bx) => {
        const b = new THREE.Mesh(track(new THREE.CylinderGeometry(0.035, 0.035, 2.2, 10)), bridgeMat);
        b.position.set(bx, 0, 0);
        b.userData.baseX = bx;
        rootGroup.add(b);
        return b;
      });
      label('GPUs swap data here', above(bridges[0], -2.05), 'accent');

      // A filter window sliding across the input image (convolution)
      const scan = new THREE.LineLoop(
        track(new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(0, -0.2, -0.2), new THREE.Vector3(0, 0.2, -0.2), new THREE.Vector3(0, 0.2, 0.2), new THREE.Vector3(0, -0.2, 0.2),
        ])),
        track(new THREE.LineBasicMaterial({ color: 0xffd60a }))
      );
      rootGroup.add(scan);
      const scanBeamGeo = track(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]));
      const scanBeam = new THREE.Line(scanBeamGeo, track(new THREE.LineBasicMaterial({ color: 0xffd60a, transparent: true, opacity: 0.7 })));
      rootGroup.add(scanBeam);

      // Activation packets flowing input → GPUs → FC
      const packets: Array<{ mesh: THREE.Mesh; lane: number; offset: number }> = [];
      const pktGeo = track(new THREE.SphereGeometry(0.09, 12, 12));
      for (let i = 0; i < 12; i++) {
        const lane = i % 2;
        const pm = new THREE.Mesh(pktGeo, track(new THREE.MeshBasicMaterial({ color: lane === 0 ? 0xffd60a : 0x64d2ff })));
        rootGroup.add(pm);
        packets.push({ mesh: pm, lane, offset: i / 12 });
      }

      const x0 = slabs[0].baseX, x1 = outX;
      tickScene = (t) => {
        const p = paramsRef.current;
        const spread = 1 + p.exploded * 0.5;
        const ySpread = 1 + p.exploded * 0.6;
        slabs.forEach((s) => s.mesh.position.set(s.baseX * spread, s.baseY * ySpread, 0));
        bridges.forEach((b) => {
          b.position.x = b.userData.baseX * spread;
          b.scale.y = ySpread;
        });
        fcAnchors.forEach((a, i) => (a.position.x = fcX[i] * spread));
        outBars.forEach((b) => (b.position.x = b.userData.baseX * spread));

        // Dropout: a fresh random half of FC neurons switches off each step
        const epochTick = Math.floor(t * 1.4);
        fcNeurons.forEach(({ mesh, mat, seed, baseX }) => {
          mesh.position.x = baseX * spread;
          const dropped = ((seed * 37 + epochTick * 17) % 100) / 100 < p.dropoutRate;
          mat.opacity = dropped ? 0.14 : 1;
          mat.emissiveIntensity = dropped ? 0 : 0.6;
          mesh.scale.setScalar(dropped ? 0.6 : 1);
        });

        // Filter scanning the image in raster order
        const inp = slabs[0];
        const half = inp.face / 2 - 0.25;
        const cells = 6;
        const k = Math.floor(t * 4) % (cells * cells);
        const sz = -half + ((k % cells) / (cells - 1)) * half * 2;
        const sy = half - (Math.floor(k / cells) / (cells - 1)) * half * 2;
        scan.position.set(inp.mesh.position.x + 0.09, sy, sz);
        const c1 = towersTop[1];
        const pos = scanBeamGeo.attributes.position as THREE.BufferAttribute;
        pos.setXYZ(0, scan.position.x, sy, sz);
        pos.setXYZ(1, c1.mesh.position.x - 0.12, c1.mesh.position.y + sy * 0.4, sz * 0.4);
        pos.needsUpdate = true;

        // ReLU trains ~6× faster than tanh: packets visibly race or crawl
        const speed = p.useReLU ? 0.42 : 0.08;
        packets.forEach((pkt) => {
          const prog = (t * speed + pkt.offset) % 1;
          const px = (x0 + prog * (x1 - x0)) * spread;
          const inConv = px > x0 * spread + 0.6 && px < (fcX[0] - 0.4) * spread;
          const laneY = inConv ? (pkt.lane === 0 ? 1 : -1) * 1.0 * ySpread : 0;
          pkt.mesh.position.set(px, laneY + Math.sin(t * 6 + pkt.offset * 10) * 0.06, Math.cos(t * 4 + pkt.offset * 12) * 0.22);
        });
      };
    } else if (paperId === 'resnet') {
      // 4 stages × 3 residual blocks: maps shrink, channels grow, each block wrapped by an identity shortcut
      const STAGES = [
        { name: 'conv2_x', ch: 64, face: 1.95, thick: 0.26, hue: 0.58 },
        { name: 'conv3_x', ch: 128, face: 1.65, thick: 0.34, hue: 0.53 },
        { name: 'conv4_x', ch: 256, face: 1.35, thick: 0.44, hue: 0.47 },
        { name: 'conv5_x', ch: 512, face: 1.1, thick: 0.56, hue: 0.4 },
      ];
      const blockCount = 12;
      type Block = { mesh: THREE.Mesh; mat: THREE.MeshPhysicalMaterial; baseX: number; face: number };
      const blocks: Block[] = [];
      const skipArcs: Array<{ mesh: THREE.Mesh; mat: THREE.MeshStandardMaterial }> = [];
      for (let i = 0; i < blockCount; i++) {
        const st = STAGES[Math.floor(i / 3)];
        const col = new THREE.Color().setHSL(st.hue, 0.75, 0.52);
        const mat = glass(col, 0.9);
        const geo = track(new THREE.BoxGeometry(st.thick, st.face, st.face));
        const mesh = shell(new THREE.Mesh(geo, mat), col, true);
        const bx = (i - (blockCount - 1) / 2) * 0.95;
        mesh.position.set(bx, 0, 0);
        rootGroup.add(mesh);
        // Inside: conv → ReLU → conv, then the ⊕ where the shortcut is added back
        [-0.28, 0.28].forEach((fx) => {
          const plate = internal(new THREE.Mesh(track(new THREE.BoxGeometry(0.03, st.face * 0.8, st.face * 0.8)), glass(0xffffff, 0.75)));
          plate.position.x = fx * st.thick;
          mesh.add(plate);
        });
        const relu = internal(new THREE.Mesh(track(new THREE.SphereGeometry(0.07, 12, 12)), track(new THREE.MeshBasicMaterial({ color: 0xff9f0a }))));
        mesh.add(relu);
        const plus = internal(new THREE.Mesh(track(new THREE.TorusGeometry(0.12, 0.03, 8, 24)), track(new THREE.MeshBasicMaterial({ color: 0x30d158 }))));
        plus.rotation.y = Math.PI / 2;
        plus.position.set(st.thick / 2 + 0.06, 0, 0);
        mesh.add(plus);
        blocks.push({ mesh, mat, baseX: bx, face: st.face });
        if (i % 3 === 1) label(`${st.name} · ${st.ch} ch`, above(mesh, -st.face / 2 - 0.2), 'sub');

        if (i < blockCount - 1) {
          const curve = new THREE.QuadraticBezierCurve3(
            new THREE.Vector3(-0.475, 0, 0),
            new THREE.Vector3(0, 0.9, 0),
            new THREE.Vector3(0.475, 0, 0)
          );
          const amat = track(new THREE.MeshStandardMaterial({ color: 0x34c759, emissive: 0x30d158, emissiveIntensity: 0.8, transparent: true, opacity: 0.95 }));
          const arc = new THREE.Mesh(track(new THREE.TubeGeometry(curve, 24, 0.04, 8, false)), amat);
          rootGroup.add(arc);
          skipArcs.push({ mesh: arc, mat: amat });
        }
      }
      label('Residual block F(x)', above(blocks[0].mesh, blocks[0].face / 2 + 1.25), 'main');
      label('+ x shortcut', () => skipArcs[0].mesh.position.clone().add(new THREE.Vector3(0, 0.95, 0)), 'accent', () => paramsRef.current.skipEnabled);
      label('Input', above(blocks[0].mesh, 0, -0.75), 'sub');
      label('Output', () => blocks[blockCount - 1].mesh.position.clone().add(new THREE.Vector3(0.8, 0, 0)), 'sub');
      label(
        () => {
          const p = paramsRef.current;
          const g = p.skipEnabled ? 100 : Math.max(1, Math.round(100 * Math.pow(0.84, p.resnetDepth / 6)));
          return `gradient reaching layer 1: ${g}%`;
        },
        above(blocks[0].mesh, -blocks[0].face / 2 - 0.55),
        'accent',
        () => paramsRef.current.gradientBackprop
      );

      const pulses: Array<{ mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; offset: number }> = [];
      const pulseGeo = track(new THREE.SphereGeometry(0.14, 16, 16));
      for (let i = 0; i < 6; i++) {
        const mat = track(new THREE.MeshBasicMaterial({ color: 0x34c759 }));
        const pm = new THREE.Mesh(pulseGeo, mat);
        rootGroup.add(pm);
        pulses.push({ mesh: pm, mat, offset: i / 6 });
      }

      tickScene = (t) => {
        const p = paramsRef.current;
        const activeBlocks = Math.max(4, Math.round((p.resnetDepth / 152) * blockCount));
        const spread = 1 + p.exploded * 0.45;
        blocks.forEach((b, i) => {
          b.mesh.visible = i < activeBlocks;
          b.mesh.position.x = b.baseX * spread;
          if (!p.skipEnabled && p.gradientBackprop) {
            const survive = Math.pow(0.68, (activeBlocks - 1 - i) * (p.resnetDepth / 70));
            b.mat.opacity = 0.2 + 0.72 * survive;
          } else b.mat.opacity = 0.9;
        });
        skipArcs.forEach((a, i) => {
          const b0 = blocks[i], b1 = blocks[i + 1];
          a.mesh.visible = p.skipEnabled && i < activeBlocks - 1;
          a.mesh.position.set((b0.mesh.position.x + b1.mesh.position.x) / 2, Math.max(b0.face, b1.face) / 2 + 0.05, 0);
          a.mesh.scale.x = spread;
        });
        const minX = blocks[0].mesh.position.x;
        const maxX = blocks[activeBlocks - 1].mesh.position.x;
        pulses.forEach((pulse) => {
          const prog = (t * 0.32 + pulse.offset) % 1;
          const dirProg = p.gradientBackprop ? 1 - prog : prog;
          const px = minX + dirProg * (maxX - minX);
          const seg = dirProg * (activeBlocks - 1);
          const y = p.skipEnabled ? blocks[Math.min(activeBlocks - 1, Math.round(seg))].face / 2 + 0.05 + Math.sin((seg % 1) * Math.PI) * 0.68 : 0;
          pulse.mesh.position.set(px, y, 0);
          if (!p.skipEnabled && p.gradientBackprop) {
            const decay = Math.pow(0.08, prog * (p.resnetDepth / 60));
            pulse.mesh.scale.setScalar(Math.max(0.15, decay * 1.1));
            pulse.mat.color.setHex(0xff3b30);
          } else {
            pulse.mesh.scale.setScalar(1);
            pulse.mat.color.setHex(p.gradientBackprop ? 0x30d158 : 0x0a84ff);
          }
        });
      };
    } else if (paperId === 'attention') {
      // Tokens on a ring; beams from the selected word to every word, thickness = attention weight
      const nTokens = 11;
      const radius = 3.8;
      const tokens: Array<{ mesh: THREE.Mesh; mat: THREE.MeshPhysicalMaterial; angle: number }> = [];
      const beams: Array<{ mesh: THREE.Mesh; mat: THREE.MeshStandardMaterial }> = [];
      const tokenGeo = track(new THREE.SphereGeometry(0.32, 32, 32));
      const qkvGeo = track(new THREE.SphereGeometry(0.07, 10, 10));
      const qkvMats = [0xff9f0a, 0x0a84ff, 0x30d158].map((c) => track(new THREE.MeshBasicMaterial({ color: c })));
      for (let i = 0; i < nTokens; i++) {
        const angle = (i / nTokens) * Math.PI * 2 - Math.PI / 2;
        const mat = track(new THREE.MeshPhysicalMaterial({ color: 0xaf52de, emissive: 0x5856d6, emissiveIntensity: 0.3, roughness: 0.2, clearcoat: 1 }));
        const m = shell(new THREE.Mesh(tokenGeo, mat), 0xbf5af2);
        m.position.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
        rootGroup.add(m);
        // Inside each word: its Query, Key and Value vectors
        qkvMats.forEach((qm, j) => {
          const s = internal(new THREE.Mesh(qkvGeo, qm));
          s.position.set(Math.cos(j * 2.1) * 0.15, Math.sin(j * 2.1) * 0.15, 0);
          m.add(s);
        });
        tokens.push({ mesh: m, mat, angle });
        const idx = i;
        label(
          () => {
            const p = paramsRef.current;
            const word = ATTENTION_SENTENCES[p.attnSentence][idx];
            if (idx === p.attnFocusIdx) return `“${word}” asks`;
            const w = getAttentionWeights(p.attnSentence, p.attnFocusIdx, p.attnHead, p.attnScaled)[idx];
            return w >= 0.05 ? `${word} ${Math.round(w * 100)}%` : word;
          },
          above(m, 0.75),
          'main'
        );
        const bmat = track(new THREE.MeshStandardMaterial({ color: 0xbf5af2, emissive: 0xaf52de, emissiveIntensity: 0.8, transparent: true, opacity: 0.6 }));
        const beam = new THREE.Mesh(track(new THREE.BufferGeometry()), bmat);
        rootGroup.add(beam);
        beams.push({ mesh: beam, mat: bmat });
      }
      label('Q · K · V inside every word', () => new THREE.Vector3(0, -0.9, 0), 'sub', () => paramsRef.current.xrayMode);
      pickables = tokens.map((tk) => tk.mesh);
      onPick = (i) => setAttnFocusIdx(i);

      // 8 heads as stacked rings; exploding separates them
      const heads: THREE.Mesh[] = [];
      for (let h = 0; h < 8; h++) {
        const ring = new THREE.Mesh(
          track(new THREE.TorusGeometry(radius + 0.6, 0.02, 8, 96)),
          track(new THREE.MeshBasicMaterial({ color: new THREE.Color().setHSL(0.74 + h * 0.03, 0.75, 0.62), transparent: true, opacity: 0.35 }))
        );
        ring.rotation.x = Math.PI / 2;
        rootGroup.add(ring);
        heads.push(ring);
      }
      label('8 attention heads', () => heads[7].position.clone().add(new THREE.Vector3(radius + 0.6, 0.2, 0)), 'sub');

      let lastSig = '';
      tickScene = (t) => {
        const p = paramsRef.current;
        const weights = getAttentionWeights(p.attnSentence, p.attnFocusIdx, p.attnHead, p.attnScaled);
        const rNow = radius * (1 + p.exploded * 0.2);
        tokens.forEach(({ mesh, mat, angle }, i) => {
          const isFocus = i === p.attnFocusIdx;
          const w = weights[i];
          mesh.position.set(Math.cos(angle) * rNow, Math.sin(t * 2 + i * 0.7) * 0.06 + (isFocus ? 0.5 : w * 0.9), Math.sin(angle) * rNow);
          mesh.scale.setScalar(isFocus ? 1.4 : 0.75 + w * 1.4);
          const col = isFocus ? 0xff9f0a : w > 0.22 ? 0x30d158 : 0xaf52de;
          mat.color.setHex(col);
          mat.emissive.setHex(isFocus || w > 0.22 ? col : 0x5856d6);
          mat.emissiveIntensity = isFocus || w > 0.22 ? 0.7 : 0.2 + w;
        });
        heads.forEach((ring, h) => {
          ring.position.y = (h - 3.5) * (0.12 + p.exploded * 0.4);
          ring.rotation.z = t * (0.1 + h * 0.02);
        });
        const sig = `${p.attnSentence}-${p.attnFocusIdx}-${p.attnHead}-${p.attnScaled}-${Math.round(p.exploded * 20)}`;
        if (sig !== lastSig) {
          lastSig = sig;
          const src = tokens[p.attnFocusIdx].mesh.position.clone();
          beams.forEach(({ mesh, mat }, j) => {
            const w = weights[j];
            mesh.visible = j !== p.attnFocusIdx && w >= 0.025;
            if (!mesh.visible) return;
            const dst = tokens[j].mesh.position.clone();
            const mid = src.clone().add(dst).multiplyScalar(0.5);
            mid.y += 1.2 + w * 2.2;
            mesh.geometry.dispose();
            mesh.geometry = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(src, mid, dst), 28, 0.02 + w * 0.13, 8, false);
            mat.opacity = 0.25 + w * 0.75;
            mat.color.setHex(w > 0.25 ? 0x30d158 : 0xbf5af2);
            mat.emissive.setHex(w > 0.25 ? 0x30d158 : 0xaf52de);
          });
        }
      };
      disposables.push({ dispose: () => beams.forEach((b) => b.mesh.geometry.dispose()) });
    } else if (paperId === 'gpt3') {
      // Loss landscape over (model size × examples in prompt); emergent skills unlock as the beacon moves
      const lossAt = (nx: number, nz: number) =>
        2.6 * Math.pow(0.18 + nx * 1.4, -0.55) * 0.42 + 1.3 * Math.pow(0.25 + nz * 1.3, -0.45) * 0.4 - 2.1;
      const segs = 48;
      const planeGeo = track(new THREE.PlaneGeometry(8.5, 6.5, segs, segs));
      planeGeo.rotateX(-Math.PI / 2);
      const posAttr = planeGeo.attributes.position;
      const colors = new Float32Array(posAttr.count * 3);
      for (let i = 0; i < posAttr.count; i++) {
        const nx = (posAttr.getX(i) + 4.25) / 8.5;
        const nz = (posAttr.getZ(i) + 3.25) / 6.5;
        posAttr.setY(i, lossAt(nx, nz));
        const c = new THREE.Color().setHSL(0.42 - (1 - nx) * 0.32, 0.72, 0.46 + nx * 0.1);
        colors.set([c.r, c.g, c.b], i * 3);
      }
      planeGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      planeGeo.computeVertexNormals();
      const surfMat = track(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, envMapIntensity: 0.5, side: THREE.DoubleSide }));
      const surface = new THREE.Mesh(planeGeo, surfMat);
      surface.receiveShadow = true;
      rootGroup.add(surface);
      const wire = internal(new THREE.Mesh(planeGeo, track(new THREE.MeshBasicMaterial({ color: 0x10a37f, wireframe: true, transparent: true, opacity: 0.5 }))));
      surface.add(wire);

      const beacon = new THREE.Mesh(track(new THREE.SphereGeometry(0.26, 32, 32)), track(new THREE.MeshStandardMaterial({ color: 0x30d158, emissive: 0x10a37f, emissiveIntensity: 0.9 })));
      rootGroup.add(beacon);
      const TASKS = ['Arithmetic', 'Word unscrambling', 'Translation', 'Trivia QA'];
      const rings: Array<{ mesh: THREE.Mesh; mat: THREE.MeshStandardMaterial }> = [];
      for (let r = 0; r < 4; r++) {
        const mat = track(new THREE.MeshStandardMaterial({ color: 0x30d158, emissive: 0x10a37f, emissiveIntensity: 0.5, transparent: true, opacity: 0.75 }));
        const mesh = new THREE.Mesh(track(new THREE.TorusGeometry(0.38 + r * 0.2, 0.028, 12, 64)), mat);
        rootGroup.add(mesh);
        rings.push({ mesh, mat });
      }
      const emergence = () => {
        const p = paramsRef.current;
        return Math.min(1, (p.gptScaleIdx / 7) * 0.72 + (p.gptShots / 5) * 0.35);
      };
      label(
        () => {
          const n = TASKS.filter((_, r) => emergence() > r * 0.24).length;
          return `${n}/4 skills unlocked${n ? ` · newest: ${TASKS[n - 1]}` : ''}`;
        },
        () => rings[3].mesh.position.clone().add(new THREE.Vector3(0, 0.45, 0)),
        'main'
      );
      label(
        () => {
          const p = paramsRef.current;
          return `${['125M', '350M', '760M', '1.3B', '2.7B', '6.7B', '13B', '175B'][p.gptScaleIdx]} · ${p.gptShots}-shot`;
        },
        above(beacon, -0.45),
        'accent'
      );
      const corner = (x: number, z: number, dy = 0) => () => new THREE.Vector3(x, lossAt((x + 4.25) / 8.5, (z + 3.25) / 6.5) + surface.position.y + dy, z);
      label('small model', corner(-4.25, 3.25, 0.25), 'sub');
      label('175B params →', corner(4.25, 3.25, 0.25), 'sub');
      label('more examples in prompt →', corner(4.25, -3.25, 0.25), 'sub');
      label('high loss', corner(-4.25, -3.25, 0.35), 'main');

      tickScene = (t) => {
        const p = paramsRef.current;
        surface.position.y = -p.exploded * 0.8;
        const nx = p.gptScaleIdx / 7;
        const nz = p.gptShots === 0 ? 0.25 : p.gptShots === 1 ? 0.58 : 0.92;
        const bx = -4.25 + nx * 8.5, bz = -3.25 + nz * 6.5;
        const by = lossAt(nx, nz) + 0.4 + p.exploded * 0.5 + surface.position.y + p.exploded * 0.8;
        beacon.position.lerp(new THREE.Vector3(bx, by, bz), 0.12);
        const e = emergence();
        rings.forEach(({ mesh, mat }, idx) => {
          mesh.position.set(beacon.position.x, beacon.position.y + 0.45 + idx * (0.2 + p.exploded * 0.3), beacon.position.z);
          const unlocked = e > idx * 0.24;
          mesh.rotation.x = unlocked ? Math.PI / 2 : Math.PI / 2 + Math.sin(t + idx) * 0.9;
          mesh.rotation.y = t * (0.5 + idx * 0.2);
          mat.color.setHex(unlocked ? 0x30d158 : 0x8e8e93);
          mat.emissive.setHex(unlocked ? 0x10a37f : 0x222222);
          mat.emissiveIntensity = unlocked ? 0.75 : 0.1;
          mat.opacity = unlocked ? 0.95 : 0.3;
        });
      };
    } else {
      // InstructGPT: reward terrain, SFT anchor, PPO policy, and an elastic KL leash between them
      const getTerrainY = (x: number, z: number) => {
        const safePeak = 2.0 * Math.exp(-((x - 1.3) ** 2 + (z + 0.4) ** 2) / 2.6);
        const hackPeak = 2.9 * Math.exp(-((x - 3.4) ** 2 + (z - 1.5) ** 2) / 0.85);
        const sftHill = 0.65 * Math.exp(-((x + 2.0) ** 2 + (z + 0.5) ** 2) / 3.2);
        return safePeak + hackPeak + sftHill - 1.4;
      };
      const segs = 56;
      const terrainGeo = track(new THREE.PlaneGeometry(9.0, 7.0, segs, segs));
      terrainGeo.rotateX(-Math.PI / 2);
      const posAttr = terrainGeo.attributes.position;
      const colors = new Float32Array(posAttr.count * 3);
      const cHack = new THREE.Color(0xff3b30), cSafe = new THREE.Color(0x30d158);
      for (let i = 0; i < posAttr.count; i++) {
        const x = posAttr.getX(i), z = posAttr.getZ(i);
        const y = getTerrainY(x, z);
        posAttr.setY(i, y);
        // Smooth colour blend instead of hard bands
        const base = new THREE.Color().setHSL(0.6, 0.5, 0.42 + Math.max(0, y + 1.4) * 0.08);
        base.lerp(cSafe, Math.exp(-((x - 1.3) ** 2 + (z + 0.4) ** 2) / 2.2));
        base.lerp(cHack, Math.exp(-((x - 3.4) ** 2 + (z - 1.5) ** 2) / 0.9));
        colors.set([base.r, base.g, base.b], i * 3);
      }
      terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      terrainGeo.computeVertexNormals();
      const terrainMat = track(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, envMapIntensity: 0.5, side: THREE.DoubleSide }));
      const terrain = new THREE.Mesh(terrainGeo, terrainMat);
      terrain.receiveShadow = true;
      rootGroup.add(terrain);
      const wire = internal(new THREE.Mesh(terrainGeo, track(new THREE.MeshBasicMaterial({ color: 0xff2d55, wireframe: true, transparent: true, opacity: 0.45 }))));
      terrain.add(wire);

      const sftPos = new THREE.Vector3(-2.0, getTerrainY(-2.0, -0.5) + 0.35, -0.5);
      const sftAnchor = new THREE.Mesh(track(new THREE.TorusGeometry(0.55, 0.07, 16, 48)), track(new THREE.MeshStandardMaterial({ color: 0x0a84ff, emissive: 0x0071e3, emissiveIntensity: 0.7 })));
      sftAnchor.rotation.x = Math.PI / 2;
      rootGroup.add(sftAnchor);
      const policyMat = track(new THREE.MeshStandardMaterial({ color: 0xff2d55, emissive: 0xff2d55, emissiveIntensity: 0.85 }));
      const policy = new THREE.Mesh(track(new THREE.SphereGeometry(0.3, 32, 32)), policyMat);
      rootGroup.add(policy);
      const tetherMat = track(new THREE.MeshStandardMaterial({ color: 0xffcc00, emissive: 0xff9f0a, emissiveIntensity: 0.7 }));
      const tether = new THREE.Mesh(track(new THREE.BufferGeometry()), tetherMat);
      rootGroup.add(tether);
      disposables.push({ dispose: () => tether.geometry.dispose() });

      const peakAnchor = (x: number, z: number, dy: number) => () => new THREE.Vector3(x, getTerrainY(x, z) + terrain.position.y + dy, z);
      label('SFT model (start)', above(sftAnchor, 0.55), 'main');
      label('Helpful & honest', peakAnchor(1.3, -0.4, 0.5), 'sub');
      label('Reward hacking', peakAnchor(3.4, 1.5, 0.5), 'sub');
      label(
        () => {
          const p = paramsRef.current;
          return p.rlhfStage === 1 ? 'Policy = SFT' : p.rlhfStage === 2 ? 'Reward model scoring' : p.klBeta < 0.08 ? 'Policy is gaming the reward!' : 'PPO policy';
        },
        above(policy, 0.6),
        'accent'
      );
      label(
        () => `KL leash β = ${paramsRef.current.klBeta.toFixed(2)}`,
        () => sftAnchor.position.clone().lerp(policy.position, 0.5).add(new THREE.Vector3(0, 0.95, 0)),
        'sub',
        () => tether.visible
      );

      tickScene = (t) => {
        const p = paramsRef.current;
        terrain.position.y = -p.exploded * 0.75;
        let tx = -2.0, tz = -0.5;
        if (p.rlhfStage === 2) {
          tx = -0.4;
          tz = -0.45;
        } else if (p.rlhfStage === 3) {
          // Low β drifts into the hacking spire; β≈0.22 sits on the aligned peak; high β pulls back toward SFT
          if (p.klBeta < 0.08) {
            const hb = 1 - p.klBeta / 0.08;
            tx = 1.3 + 2.1 * hb;
            tz = -0.4 + 1.9 * hb;
          } else {
            const pull = Math.min(1, (p.klBeta - 0.08) / 0.72);
            tx = 1.3 - 3.3 * pull * 0.88;
            tz = -0.4 - 0.1 * pull;
          }
        }
        const target = new THREE.Vector3(tx, getTerrainY(tx, tz) + 0.4 + terrain.position.y + Math.sin(t * 3) * 0.06, tz);
        policy.position.lerp(target, 0.08);
        sftAnchor.position.set(sftPos.x, sftPos.y + terrain.position.y + p.exploded * 0.3, sftPos.z);

        const hacking = p.rlhfStage === 3 && p.klBeta < 0.08;
        policyMat.color.setHex(hacking ? 0xff3b30 : p.rlhfStage === 3 ? 0x30d158 : 0xff2d55);
        policyMat.emissive.setHex(hacking ? 0xff3b30 : p.rlhfStage === 3 ? 0x10a37f : 0xff2d55);

        const start = sftAnchor.position, end = policy.position;
        tether.visible = start.distanceTo(end) > 0.25;
        if (tether.visible) {
          const pts: THREE.Vector3[] = [];
          for (let i = 0; i <= 40; i++) {
            const u = i / 40;
            const pt = new THREE.Vector3().lerpVectors(start, end, u);
            const amp = Math.sin(u * Math.PI) * (0.12 + Math.min(0.28, p.klBeta * 0.35));
            pt.y += Math.sin(u * Math.PI) * 0.55 + Math.sin(u * Math.PI * 10 + t * 4) * amp;
            pt.z += Math.cos(u * Math.PI * 10 + t * 4) * amp;
            pts.push(pt);
          }
          tether.geometry.dispose();
          tether.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, Math.max(0.025, Math.min(0.09, 0.025 + p.klBeta * 0.08)), 8, false);
          tetherMat.color.setHex(hacking ? 0xff3b30 : 0xffcc00);
        }
      };
    }

    // Everything solid casts a soft shadow onto the floor
    rootGroup.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).castShadow = true;
    });

    // Frame the assembly: fit its bounding sphere to the narrower field of view
    tickScene(0);
    const sphere = new THREE.Box3().setFromObject(rootGroup).getBoundingSphere(new THREE.Sphere());
    const fitRadius = () => {
      const vFov = THREE.MathUtils.degToRad(camera.fov);
      const hFov = 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect);
      return (sphere.radius / Math.sin(Math.min(vFov, hFov) / 2)) * (camera.aspect < 1 ? 1.0 : paperId === 'alexnet' || paperId === 'resnet' ? 0.56 : paperId === 'gpt3' ? 1.0 : 0.8);
    };
    const orbit = orbitRef.current;
    const linear = paperId === 'alexnet' || paperId === 'resnet';
    // On tall screens, view long pipelines more side-on so layers (and their labels) spread apart
    orbit.home = { ...HOME[paperId], ...(linear && camera.aspect < 1 ? { theta: 0.18 } : {}), radius: fitRadius() };
    Object.assign(orbit, { ...orbit.home, vTheta: 0, vPhi: 0 });
    orbit.target.copy(sphere.center).setY(Math.max(sphere.center.y, -0.5));

    // Pointer: drag to orbit with release momentum; click (no drag) picks
    const dom = renderer.domElement;
    const raycaster = new THREE.Raycaster();
    const onPointerDown = (e: PointerEvent) => {
      Object.assign(orbit, { isDragging: true, lastX: e.clientX, lastY: e.clientY, downX: e.clientX, downY: e.clientY, vTheta: 0, vPhi: 0, lastT: performance.now() });
      dom.setPointerCapture(e.pointerId);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!orbit.isDragging) {
        if (pickables.length) {
          const hit = pick(e);
          dom.style.cursor = hit >= 0 ? 'pointer' : '';
        }
        return;
      }
      const now = performance.now();
      const dt = Math.max(1, now - orbit.lastT) / 1000;
      const dTh = -(e.clientX - orbit.lastX) * 0.008;
      const dPh = (e.clientY - orbit.lastY) * 0.006;
      orbit.theta += dTh;
      orbit.phi = THREE.MathUtils.clamp(orbit.phi + dPh, 0.06, 1.3);
      orbit.vTheta = dTh / dt;
      orbit.vPhi = dPh / dt;
      Object.assign(orbit, { lastX: e.clientX, lastY: e.clientY, lastT: now });
    };
    const pick = (e: PointerEvent) => {
      const rect = dom.getBoundingClientRect();
      raycaster.setFromCamera(
        new THREE.Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1),
        camera
      );
      const hit = raycaster.intersectObjects(pickables, false)[0];
      return hit ? pickables.indexOf(hit.object) : -1;
    };
    const onPointerUp = (e: PointerEvent) => {
      orbit.isDragging = false;
      if (performance.now() - orbit.lastT > 80) orbit.vTheta = orbit.vPhi = 0; // held still before release: no fling
      try {
        dom.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
      if (Math.hypot(e.clientX - orbit.downX, e.clientY - orbit.downY) < 5 && pickables.length) {
        const i = pick(e);
        if (i >= 0) onPick(i);
      }
    };
    // Pinch (ctrl+wheel on trackpads) or ⌘/Ctrl-scroll zooms; a plain scroll keeps scrolling the page
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const fit = orbit.home.radius;
      orbit.radius = THREE.MathUtils.clamp(orbit.radius * Math.exp(e.deltaY * 0.004), fit * 0.5, fit * 1.7);
    };
    dom.addEventListener('pointerdown', onPointerDown);
    dom.addEventListener('pointermove', onPointerMove);
    dom.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('pointercancel', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: false });

    const ro = new ResizeObserver(() => {
      width = container.clientWidth || 720;
      height = container.clientHeight || 460;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    });
    ro.observe(container);

    // Only render while on screen
    let visible = true;
    const io = new IntersectionObserver(([en]) => (visible = en.isIntersecting));
    io.observe(container);

    let rafId = 0;
    let t = 0;
    let swayPhase = 0;
    let last = performance.now();
    let lastXray: boolean | null = null;
    const v = new THREE.Vector3();
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const now = performance.now();
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!visible || document.hidden) return;
      t += dt;
      const p = paramsRef.current;

      if (p.xrayMode !== lastXray) {
        lastXray = p.xrayMode;
        shells.forEach((s) => {
          s.mesh.material = p.xrayMode ? s.xray : s.solid;
          s.mesh.castShadow = !p.xrayMode;
        });
        internals.forEach((o) => (o.visible = p.xrayMode));
      }

      if (!orbit.isDragging) {
        // Momentum decays exponentially; auto-orbit is a slow sway so long models never turn end-on
        const decay = Math.exp(-dt * 4);
        orbit.theta += orbit.vTheta * dt;
        orbit.phi = THREE.MathUtils.clamp(orbit.phi + orbit.vPhi * dt, 0.06, 1.3);
        orbit.vTheta *= decay;
        orbit.vPhi *= decay;
        if (p.autoRotate && Math.abs(orbit.vTheta) < 0.05) {
          swayPhase += dt * 0.22;
          orbit.theta += Math.cos(swayPhase) * dt * (linear ? 0.07 : 0.2);
        }
      }

      const { theta, phi, radius, target } = orbit;
      camera.position.set(
        target.x + radius * Math.sin(theta) * Math.cos(phi),
        target.y + radius * Math.sin(phi),
        target.z + radius * Math.cos(theta) * Math.cos(phi)
      );
      camera.lookAt(target);

      tickScene(t);
      renderer.render(scene, camera);

      labels.forEach((l) => {
        const on0 = !l.show || l.show();
        v.copy(l.pos()).project(camera);
        const on = on0 && v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05;
        l.el.style.opacity = on ? '1' : '0';
        if (!on) return;
        if (l.text) {
          const s = l.text();
          if (s !== l.last) l.el.textContent = l.last = s;
        }
        l.el.style.transform = `translate(${((v.x + 1) / 2) * width}px, ${((1 - v.y) / 2) * height}px) translate(-50%, -100%)`;
      });
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      dom.removeEventListener('pointerdown', onPointerDown);
      dom.removeEventListener('pointermove', onPointerMove);
      dom.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('pointercancel', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
      disposables.forEach((d) => d.dispose());
      gridHelper.dispose();
      renderer.dispose();
      overlay.innerHTML = '';
    };
  }, [paper.id, paper.accentHex, isDark]);

  // Live computed telemetry readouts
  const gptSizes = ['125M', '350M', '760M', '1.3B', '2.7B', '6.7B', '13B', '175B'];
  const gptLoss = (3.45 * Math.pow(gptScaleIdx + 1, -0.26)).toFixed(2);
  const gptAcc = Math.min(
    94,
    Math.round(14 + Math.pow(gptScaleIdx / 7, 1.8) * 58 + gptShots * 4.4)
  );

  const resnetGradStrength = skipEnabled
    ? 100
    : Math.max(1, Math.round(100 * Math.pow(0.84, resnetDepth / 6)));

  const attnWords = ATTENTION_SENTENCES[attnSentence];
  const attnWeights = getAttentionWeights(attnSentence, attnFocusIdx, attnHead, attnScaled);

  const rlhfHacking = rlhfStage === 3 && klBeta < 0.08;
  const rlhfHumanWin =
    rlhfStage === 1
      ? 58
      : rlhfStage === 2
        ? 69
        : rlhfHacking
          ? 24
          : Math.round(85 - Math.abs(klBeta - 0.22) * 38);

  return (
    <div className="space-y-4">
      {/* Header strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span
              className="inline-flex items-center gap-1.5 whitespace-nowrap text-[11px] font-semibold uppercase tracking-[0.08em] px-2.5 py-1 rounded-full"
              style={{ backgroundColor: `${paper.accentHex}18`, color: paper.accentHex }}
            >
              <ScanEye className="w-3.5 h-3.5" />
              3D X-Ray Engineering Lab
            </span>
            <span className="hidden sm:inline text-xs text-[var(--apple-text-secondary)]">
              Drag to orbit · Pinch or ⌘-scroll to zoom · X-Ray reveals the insides{paper.id === 'attention' ? ' · Click a word' : ''}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setXrayMode((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all cursor-pointer ${
              xrayMode
                ? 'bg-[var(--apple-blue)] text-white border-transparent shadow-sm'
                : 'apple-card text-[var(--apple-text)] hover:opacity-80'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            {xrayMode ? 'X-Ray: ON' : 'X-Ray Cutaway'}
          </button>

          <button
            onClick={() => setAutoRotate((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium apple-card text-[var(--apple-text)] hover:opacity-80 cursor-pointer"
          >
            {autoRotate ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {autoRotate ? 'Orbit' : 'Paused'}
          </button>

          <button
            onClick={() => setResetSignal((n) => n + 1)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium apple-card text-[var(--apple-text)] hover:opacity-80 cursor-pointer"
            title="Reset 3D camera"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Interactive 3D Viewport */}
      <div className="relative rounded-3xl overflow-hidden apple-card border">
        <div
          className="relative w-full h-[390px] sm:h-[450px] cursor-grab active:cursor-grabbing"
          style={{
            background: isDark
              ? `radial-gradient(circle at 50% 25%, ${paper.accentHex}22, #09090b 75%)`
              : `radial-gradient(circle at 50% 20%, ${paper.accentHex}14, #f5f5f7 80%)`,
          }}
        >
          <div ref={mountRef} className="absolute inset-0" />
          <div ref={overlayRef} className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden />

          {/* Floating Exploded Cutaway Slider (Top Left) */}
          <div className="absolute top-3.5 left-3.5 apple-glass rounded-2xl px-3.5 py-2.5 flex items-center gap-3">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[var(--apple-text-secondary)]" />
            <label className="text-[11px] font-medium text-[var(--apple-text-secondary)]">
              Explode
            </label>
            <input
              type="range"
              min={0}
              max={1}
              step={0.02}
              value={exploded}
              onChange={(e) => setExploded(parseFloat(e.target.value))}
              className="w-20 accent-[#0071e3] cursor-pointer"
            />
          </div>

          {/* Floating Live Telemetry Badge (Top Right) */}
          <div className="absolute bottom-3 left-3 right-3 sm:bottom-auto sm:left-auto sm:top-3.5 sm:right-3.5 apple-glass rounded-2xl px-4 py-2.5 text-left sm:text-right sm:max-w-[240px]">
            {paper.id === 'alexnet' && (
              <>
                <div className="text-[10px] uppercase tracking-wider text-[var(--apple-text-secondary)]">
                  Training Convergence Speed
                </div>
                <div className="text-lg font-semibold font-mono" style={{ color: paper.accentHex }}>
                  {useReLU ? '6.0× (ReLU Active)' : '1.0× (Tanh Saturated)'}
                </div>
                <div className="text-[11px] text-[var(--apple-text-secondary)]">
                  Active FC Neurons: {Math.round((1 - dropoutRate) * 100)}% · Dual GTX 580
                </div>
              </>
            )}

            {paper.id === 'resnet' && (
              <>
                <div className="text-[10px] uppercase tracking-wider text-[var(--apple-text-secondary)]">
                  Layer-1 Gradient Signal
                </div>
                <div
                  className="text-lg font-semibold font-mono"
                  style={{ color: skipEnabled ? '#30D158' : '#FF3B30' }}
                >
                  {resnetGradStrength}% {skipEnabled ? 'Intact (+ x)' : 'Vanished!'}
                </div>
                <div className="text-[11px] text-[var(--apple-text-secondary)]">
                  Depth: {resnetDepth} layers · {skipEnabled ? 'Highway OPEN' : 'Plain CNN'}
                </div>
              </>
            )}

            {paper.id === 'attention' && (
              <>
                <div className="text-[10px] uppercase tracking-wider text-[var(--apple-text-secondary)]">
                  Top Attended Key for &ldquo;{attnWords[attnFocusIdx]}&rdquo;
                </div>
                <div className="text-lg font-semibold font-mono text-[#30D158]">
                  &ldquo;
                  {
                    attnWords[
                      attnWeights.indexOf(Math.max(...attnWeights))
                    ]
                  }
                  &rdquo; ({Math.round(Math.max(...attnWeights) * 100)}%)
                </div>
                <div className="text-[11px] text-[var(--apple-text-secondary)]">
                  {attnScaled ? 'Scaled by 1/√d_k (Healthy)' : 'Unscaled (Softmax Collapse!)'}
                </div>
              </>
            )}

            {paper.id === 'gpt3' && (
              <>
                <div className="text-[10px] uppercase tracking-wider text-[var(--apple-text-secondary)]">
                  {gptSizes[gptScaleIdx]} · {gptShots}-Shot · ∇θ = 0
                </div>
                <div className="text-lg font-semibold font-mono text-[#10A37F]">
                  Loss {gptLoss} · Acc {gptAcc}%
                </div>
                <div className="text-[11px] text-[var(--apple-text-secondary)]">
                  {gptScaleIdx >= 6 && gptShots >= 1
                    ? 'Emergent In-Context Learning ON'
                    : 'Below emergent threshold'}
                </div>
              </>
            )}

            {paper.id === 'instructgpt' && (
              <>
                <div className="text-[10px] uppercase tracking-wider text-[var(--apple-text-secondary)]">
                  Human Preference vs. 175B GPT-3
                </div>
                <div
                  className="text-lg font-semibold font-mono"
                  style={{ color: rlhfHacking ? '#FF3B30' : '#30D158' }}
                >
                  {rlhfHacking ? 'REWARD HACKING!' : `${rlhfHumanWin}% Win Rate`}
                </div>
                <div className="text-[11px] text-[var(--apple-text-secondary)]">
                  Stage {rlhfStage}/3 · KL Tether β = {klBeta.toFixed(2)}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Paper-Specific Interactive Engineering Control Deck (Bottom Panel) */}
        <div className="p-4 sm:p-5 border-t border-[var(--apple-border)] bg-[var(--apple-surface)]">
          {paper.id === 'alexnet' && (
            <div className="grid sm:grid-cols-2 gap-4 items-center">
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-medium">
                  <span>FC6 / FC7 Dropout Rate (p)</span>
                  <span className="font-mono text-[#FF6B00]">{Math.round(dropoutRate * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={0.75}
                  step={0.05}
                  value={dropoutRate}
                  onChange={(e) => setDropoutRate(parseFloat(e.target.value))}
                  className="w-full accent-[#FF6B00] cursor-pointer"
                />
                <p className="text-[11px] text-[var(--apple-text-secondary)]">
                  Watch the 3D fully-connected neurons randomly silence each step—breaking co-adaptation.
                </p>
              </div>
              <div className="space-y-2">
                <span className="text-xs font-medium block">Activation Function</span>
                <div className="inline-flex p-1 rounded-full bg-black/5 dark:bg-white/10">
                  <button
                    onClick={() => setUseReLU(true)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                      useReLU
                        ? 'bg-[#FF6B00] text-white shadow-sm'
                        : 'text-[var(--apple-text-secondary)]'
                    }`}
                  >
                    ReLU max(0, x) — 6× Speed
                  </button>
                  <button
                    onClick={() => setUseReLU(false)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                      !useReLU
                        ? 'bg-neutral-600 text-white shadow-sm'
                        : 'text-[var(--apple-text-secondary)]'
                    }`}
                  >
                    Classic Tanh (Slow)
                  </button>
                </div>
              </div>
            </div>
          )}

          {paper.id === 'resnet' && (
            <div className="grid sm:grid-cols-3 gap-4 items-center">
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-medium">
                  <span>Network Depth</span>
                  <span className="font-mono text-[#0071E3]">{resnetDepth} Layers</span>
                </div>
                <input
                  type="range"
                  min={18}
                  max={152}
                  step={2}
                  value={resnetDepth}
                  onChange={(e) => setResnetDepth(parseInt(e.target.value, 10))}
                  className="w-full accent-[#0071E3] cursor-pointer"
                />
              </div>

              <div className="space-y-1.5">
                <span className="text-xs font-medium block">Identity Shortcut (+ x)</span>
                <div className="inline-flex p-1 rounded-full bg-black/5 dark:bg-white/10">
                  <button
                    onClick={() => setSkipEnabled(true)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                      skipEnabled ? 'bg-[#30D158] text-white' : 'text-[var(--apple-text-secondary)]'
                    }`}
                  >
                    ResNet (+ x ON)
                  </button>
                  <button
                    onClick={() => setSkipEnabled(false)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                      !skipEnabled ? 'bg-[#FF3B30] text-white' : 'text-[var(--apple-text-secondary)]'
                    }`}
                  >
                    Plain Net (OFF)
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-xs font-medium block">Signal Direction</span>
                <div className="inline-flex p-1 rounded-full bg-black/5 dark:bg-white/10">
                  <button
                    onClick={() => setGradientBackprop(true)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer ${
                      gradientBackprop
                        ? 'bg-[var(--apple-blue)] text-white'
                        : 'text-[var(--apple-text-secondary)]'
                    }`}
                  >
                    Backprop Gradient
                  </button>
                  <button
                    onClick={() => setGradientBackprop(false)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer ${
                      !gradientBackprop
                        ? 'bg-[var(--apple-blue)] text-white'
                        : 'text-[var(--apple-text-secondary)]'
                    }`}
                  >
                    Forward Pass
                  </button>
                </div>
              </div>
            </div>
          )}

          {paper.id === 'attention' && (
            <div className="space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium text-[var(--apple-text-secondary)]">
                  Click any Query token to fire 3D Q·Kᵀ attention beams:
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() =>
                      setAttnSentence((s) => (s === 'tired' ? 'wide' : 'tired'))
                    }
                    className="px-3 py-1 rounded-full text-xs font-medium bg-[#AF52DE]/15 text-[#AF52DE] hover:bg-[#AF52DE]/25 transition cursor-pointer"
                  >
                    Flip ending: &ldquo;{attnSentence}&rdquo; → &ldquo;
                    {attnSentence === 'tired' ? 'wide' : 'tired'}&rdquo;
                  </button>
                  <button
                    onClick={() => setAttnScaled((v) => !v)}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition cursor-pointer ${
                      attnScaled
                        ? 'bg-[#30D158]/15 text-[#30D158]'
                        : 'bg-[#FF3B30]/15 text-[#FF3B30]'
                    }`}
                  >
                    ÷ √d_k: {attnScaled ? 'ON' : 'OFF'}
                  </button>
                  <div className="inline-flex p-0.5 rounded-full bg-black/5 dark:bg-white/10 text-[11px]">
                    {(['coref', 'syntax', 'local'] as const).map((h) => (
                      <button
                        key={h}
                        onClick={() => setAttnHead(h)}
                        className={`px-2.5 py-1 rounded-full capitalize cursor-pointer ${
                          attnHead === h
                            ? 'bg-[#AF52DE] text-white'
                            : 'text-[var(--apple-text-secondary)]'
                        }`}
                      >
                        Head: {h}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Interactive token pills with live softmax weight bar */}
              <div className="flex flex-wrap gap-1.5">
                {attnWords.map((word, idx) => {
                  const w = attnWeights[idx];
                  const isFocus = idx === attnFocusIdx;
                  return (
                    <button
                      key={`${word}-${idx}`}
                      onClick={() => setAttnFocusIdx(idx)}
                      className={`relative px-3 py-1.5 rounded-xl text-xs font-medium border transition-all cursor-pointer ${
                        isFocus
                          ? 'bg-[#FF9F0A] text-white border-transparent shadow-sm scale-105'
                          : 'border-[var(--apple-border)] text-[var(--apple-text)] hover:border-[#AF52DE]/50'
                      }`}
                      style={
                        !isFocus
                          ? {
                              backgroundColor: `rgba(175, 82, 222, ${Math.min(0.45, w * 0.85)})`,
                            }
                          : undefined
                      }
                    >
                      <span>{word}</span>
                      <span className="ml-1.5 font-mono text-[10px] opacity-80">
                        {Math.round(w * 100)}%
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {paper.id === 'gpt3' && (
            <div className="grid sm:grid-cols-2 gap-4 items-center">
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-medium">
                  <span>Parameter Scale (Log Ladder)</span>
                  <span className="font-mono text-[#10A37F] font-semibold">
                    {gptSizes[gptScaleIdx]} Parameters
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={7}
                  step={1}
                  value={gptScaleIdx}
                  onChange={(e) => setGptScaleIdx(parseInt(e.target.value, 10))}
                  className="w-full accent-[#10A37F] cursor-pointer"
                />
                <div className="flex justify-between text-[10px] font-mono text-[var(--apple-text-secondary)]">
                  <span>125M</span>
                  <span>1.3B</span>
                  <span>13B</span>
                  <span>175B</span>
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-xs font-medium block">
                  In-Context Demonstrations (Weights Strictly Frozen · ∇θ = 0)
                </span>
                <div className="inline-flex p-1 rounded-full bg-black/5 dark:bg-white/10">
                  {([0, 1, 5] as const).map((k) => (
                    <button
                      key={k}
                      onClick={() => setGptShots(k)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                        gptShots === k
                          ? 'bg-[#10A37F] text-white shadow-sm'
                          : 'text-[var(--apple-text-secondary)]'
                      }`}
                    >
                      {k === 0 ? 'Zero-Shot' : k === 1 ? 'One-Shot' : 'Few-Shot (5)'}
                    </button>
                  ))}
                </div>
                <p className="text-[11px] text-[var(--apple-text-secondary)] flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-[#10A37F]" />
                  Watch the 4 task rings snap into alignment as scale + context cross the emergent threshold.
                </p>
              </div>
            </div>
          )}

          {paper.id === 'instructgpt' && (
            <div className="grid sm:grid-cols-2 gap-4 items-center">
              <div className="space-y-2">
                <span className="text-xs font-medium block">RLHF Alignment Stage</span>
                <div className="inline-flex p-1 rounded-full bg-black/5 dark:bg-white/10">
                  {([1, 2, 3] as const).map((s) => (
                    <button
                      key={s}
                      onClick={() => setRlhfStage(s)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                        rlhfStage === s
                          ? 'bg-[#FF2D55] text-white shadow-sm'
                          : 'text-[var(--apple-text-secondary)]'
                      }`}
                    >
                      {s === 1 ? '1. SFT Anchor' : s === 2 ? '2. Reward Model' : '3. PPO + KL'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-medium">
                  <span>KL Penalty Tether (β)</span>
                  <span
                    className="font-mono font-semibold"
                    style={{ color: rlhfHacking ? '#FF3B30' : '#30D158' }}
                  >
                    β = {klBeta.toFixed(2)}{' '}
                    {rlhfHacking ? '(Hacking Red Spire!)' : klBeta > 0.65 ? '(Over-Constrained)' : '(Sweet Spot)'}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={0.8}
                  step={0.02}
                  value={klBeta}
                  onChange={(e) => setKlBeta(parseFloat(e.target.value))}
                  className="w-full accent-[#FF2D55] cursor-pointer"
                />
                <p className="text-[11px] text-[var(--apple-text-secondary)]">
                  Slide β down to 0.00 to watch the policy snap onto the red reward-hacking gibberish spire!
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
