import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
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

export function XRay3DLab({ paper, isDark }: XRay3DLabProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);

  // Shared 3D viewer states
  const [xrayMode, setXrayMode] = useState(false);
  const [exploded, setExploded] = useState(0.25);
  const [autoRotate, setAutoRotate] = useState(true);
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

  // Store dynamic params in a ref so the 60fps Three.js loop reads them without rebuilding WebGL context
  const paramsRef = useRef({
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
  });

  paramsRef.current = {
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

  // Drag orbit state stored in ref
  const orbitRef = useRef({
    theta: 0.55,
    phi: 0.38,
    radius: 11.5,
    isDragging: false,
    lastX: 0,
    lastY: 0,
  });

  useEffect(() => {
    orbitRef.current.theta = 0.55;
    orbitRef.current.phi = 0.36;
    orbitRef.current.radius = 11.5;
  }, [paper.id, resetSignal]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 720;
    const height = container.clientHeight || 460;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Lighting
    const ambient = new THREE.AmbientLight(0xffffff, 0.75);
    scene.add(ambient);
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
    keyLight.position.set(8, 12, 10);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(new THREE.Color(paper.accentHex), 0.9);
    rimLight.position.set(-10, 5, -8);
    scene.add(rimLight);

    // Subtle Apple lab floor grid
    const gridHelper = new THREE.GridHelper(
      18,
      24,
      new THREE.Color(paper.accentHex),
      isDark ? 0x2c2c2e : 0xd2d2d7
    );
    gridHelper.position.y = -3.1;
    const gridMats = Array.isArray(gridHelper.material)
      ? gridHelper.material
      : [gridHelper.material];
    gridMats.forEach((m) => {
      m.transparent = true;
      m.opacity = isDark ? 0.22 : 0.32;
    });
    scene.add(gridHelper);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // Build paper-specific 3D assembly
    const disposables: Array<THREE.BufferGeometry | THREE.Material> = [];
    const track = <T extends THREE.BufferGeometry | THREE.Material>(obj: T): T => {
      disposables.push(obj);
      return obj;
    };

    type TickFn = (t: number) => void;
    let tickScene: TickFn = () => {};

    const paperId: PaperId = paper.id;

    if (paperId === 'alexnet') {
      // Dual-GPU CNN pipeline: Input -> 5 Conv slabs on GPU0 (top) & GPU1 (bottom) -> 3 FC neuron grids
      const gpu0Meshes: THREE.Mesh[] = [];
      const gpu1Meshes: THREE.Mesh[] = [];
      const fcNeurons: Array<{ mesh: THREE.Mesh; seed: number }> = [];
      const bridgeLines: THREE.Line[] = [];
      const packets: Array<{ mesh: THREE.Mesh; lane: number; offset: number }> = [];

      const slabSpecs = [
        { x: -4.8, w: 0.35, h: 2.3, d: 2.3, split: false, color: 0x8e8e93 }, // Input RGB
        { x: -3.2, w: 0.45, h: 1.85, d: 1.85, split: true }, // Conv1
        { x: -1.8, w: 0.55, h: 1.45, d: 1.45, split: true }, // Conv2
        { x: -0.4, w: 0.65, h: 1.15, d: 1.15, split: true }, // Conv3 (Cross-sync!)
        { x: 0.9, w: 0.65, h: 1.05, d: 1.05, split: true }, // Conv4
        { x: 2.1, w: 0.55, h: 0.95, d: 0.95, split: true }, // Conv5
      ];

      slabSpecs.forEach((s, idx) => {
        const geo = track(new THREE.BoxGeometry(s.w, s.h, s.d));
        if (!s.split) {
          const mat = track(
            new THREE.MeshPhysicalMaterial({
              color: 0x636366,
              roughness: 0.2,
              metalness: 0.1,
              transparent: true,
              opacity: 0.85,
            })
          );
          const mesh = new THREE.Mesh(geo, mat);
          mesh.position.set(s.x, 0, 0);
          mesh.userData = { baseX: s.x, baseY: 0, idx };
          rootGroup.add(mesh);
          gpu0Meshes.push(mesh);
        } else {
          const mat0 = track(
            new THREE.MeshPhysicalMaterial({
              color: 0xff6b00,
              roughness: 0.18,
              metalness: 0.15,
              transparent: true,
              opacity: 0.84,
            })
          );
          const m0 = new THREE.Mesh(geo, mat0);
          m0.position.set(s.x, 1.25, 0);
          m0.userData = { baseX: s.x, baseY: 1.25, idx };
          rootGroup.add(m0);
          gpu0Meshes.push(m0);

          const mat1 = track(
            new THREE.MeshPhysicalMaterial({
              color: 0x0a84ff,
              roughness: 0.18,
              metalness: 0.15,
              transparent: true,
              opacity: 0.84,
            })
          );
          const m1 = new THREE.Mesh(geo, mat1);
          m1.position.set(s.x, -1.25, 0);
          m1.userData = { baseX: s.x, baseY: -1.25, idx };
          rootGroup.add(m1);
          gpu1Meshes.push(m1);
        }
      });

      // Cross-GPU sync bridges at Conv3 (x = -0.4)
      const bridgeMat = track(
        new THREE.LineBasicMaterial({ color: 0xffcc00, transparent: true, opacity: 0.85 })
      );
      [-0.4, 3.4].forEach((bx) => {
        const pts = [new THREE.Vector3(bx, -1.2, 0), new THREE.Vector3(bx, 1.2, 0)];
        const bGeo = track(new THREE.BufferGeometry().setFromPoints(pts));
        const line = new THREE.Line(bGeo, bridgeMat);
        rootGroup.add(line);
        bridgeLines.push(line);
      });

      // FC6 & FC7 3D neuron grids (affected by Dropout!)
      const neuronGeo = track(new THREE.SphereGeometry(0.11, 12, 12));
      [3.4, 4.5].forEach((fx, layerIdx) => {
        for (let r = 0; r < 5; r++) {
          for (let c = 0; c < 4; c++) {
            const mat = track(
              new THREE.MeshStandardMaterial({
                color: layerIdx === 0 ? 0xff9f0a : 0x34c759,
                emissive: layerIdx === 0 ? 0xff6b00 : 0x34c759,
                emissiveIntensity: 0.45,
                roughness: 0.25,
              })
            );
            const sphere = new THREE.Mesh(neuronGeo, mat);
            const y = (r - 2) * 0.55;
            const z = (c - 1.5) * 0.55;
            sphere.position.set(fx, y, z);
            sphere.userData = { baseX: fx, baseY: y, baseZ: z };
            rootGroup.add(sphere);
            fcNeurons.push({ mesh: sphere, seed: (r * 7 + c * 13 + layerIdx * 19) % 20 });
          }
        }
      });

      // Flowing activation packets
      const pktGeo = track(new THREE.SphereGeometry(0.12, 12, 12));
      for (let i = 0; i < 10; i++) {
        const lane = i % 2;
        const pMat = track(
          new THREE.MeshBasicMaterial({ color: lane === 0 ? 0xffcc00 : 0x5ac8fa })
        );
        const pm = new THREE.Mesh(pktGeo, pMat);
        rootGroup.add(pm);
        packets.push({ mesh: pm, lane, offset: (i / 10) });
      }

      tickScene = (t) => {
        const p = paramsRef.current;
        const spread = 1 + p.exploded * 0.55;
        gpu0Meshes.forEach((m) => {
          m.position.x = m.userData.baseX * spread;
          if (m.userData.baseY !== 0) m.position.y = m.userData.baseY * (1 + p.exploded * 0.45);
          (m.material as THREE.MeshPhysicalMaterial).wireframe = p.xrayMode;
        });
        gpu1Meshes.forEach((m) => {
          m.position.x = m.userData.baseX * spread;
          m.position.y = m.userData.baseY * (1 + p.exploded * 0.45);
          (m.material as THREE.MeshPhysicalMaterial).wireframe = p.xrayMode;
        });

        // Dropout stochastic blinking on FC6/FC7
        const epochTick = Math.floor(t * 1.4);
        fcNeurons.forEach(({ mesh, seed }) => {
          mesh.position.x = mesh.userData.baseX * spread;
          const hash = ((seed * 37 + epochTick * 17) % 100) / 100;
          const dropped = hash < p.dropoutRate;
          const mat = mesh.material as THREE.MeshStandardMaterial;
          mat.wireframe = p.xrayMode;
          mat.opacity = dropped ? 0.16 : 0.96;
          mat.transparent = true;
          mat.emissiveIntensity = dropped ? 0.0 : 0.65;
          mesh.scale.setScalar(dropped ? 0.55 : 1.05);
        });

        // ReLU (6x faster!) vs Tanh slow saturating pulse
        const speed = p.useReLU ? 0.52 : 0.12;
        packets.forEach((pkt) => {
          const prog = (t * speed + pkt.offset) % 1;
          const x = (-4.8 + prog * 9.4) * spread;
          const yTarget = prog < 0.14 ? 0 : pkt.lane === 0 ? 1.25 : -1.25;
          pkt.mesh.position.set(
            x,
            yTarget * (1 + p.exploded * 0.45) + Math.sin(t * 6 + pkt.offset * 10) * 0.08,
            Math.cos(t * 4 + pkt.offset * 12) * 0.25
          );
          pkt.mesh.scale.setScalar(p.useReLU ? 1.1 : 0.65);
        });
      };
    } else if (paperId === 'resnet') {
      // Deep stack of 12 residual blocks + glowing curved identity skip arcs + gradient pulses
      const blockCount = 12;
      const blocks: THREE.Mesh[] = [];
      const skipArcs: THREE.Mesh[] = [];
      const pulses: Array<{ mesh: THREE.Mesh; offset: number }> = [];

      const blockGeo = track(new THREE.BoxGeometry(0.46, 1.55, 1.55));
      for (let i = 0; i < blockCount; i++) {
        const tNorm = i / (blockCount - 1);
        const col = new THREE.Color().setHSL(0.56 - tNorm * 0.18, 0.85, 0.52);
        const mat = track(
          new THREE.MeshPhysicalMaterial({
            color: col,
            roughness: 0.2,
            metalness: 0.12,
            transparent: true,
            opacity: 0.85,
          })
        );
        const m = new THREE.Mesh(blockGeo, mat);
        const bx = (i - (blockCount - 1) / 2) * 0.88;
        m.position.set(bx, 0, 0);
        m.userData = { baseX: bx, idx: i };
        rootGroup.add(m);
        blocks.push(m);

        // Curved skip connection arc over every pair of blocks
        if (i < blockCount - 1) {
          const x0 = bx;
          const x1 = bx + 0.88;
          const curve = new THREE.QuadraticBezierCurve3(
            new THREE.Vector3(x0, 0.82, 0),
            new THREE.Vector3((x0 + x1) / 2, 1.95, 0),
            new THREE.Vector3(x1, 0.82, 0)
          );
          const tubeGeo = track(new THREE.TubeGeometry(curve, 18, 0.045, 8, false));
          const tubeMat = track(
            new THREE.MeshStandardMaterial({
              color: 0x34c759,
              emissive: 0x30d158,
              emissiveIntensity: 0.75,
              transparent: true,
              opacity: 0.92,
            })
          );
          const arcMesh = new THREE.Mesh(tubeGeo, tubeMat);
          arcMesh.userData = { idx: i };
          rootGroup.add(arcMesh);
          skipArcs.push(arcMesh);
        }
      }

      const pulseGeo = track(new THREE.SphereGeometry(0.18, 16, 16));
      for (let i = 0; i < 6; i++) {
        const pMat = track(new THREE.MeshBasicMaterial({ color: 0x34c759 }));
        const pm = new THREE.Mesh(pulseGeo, pMat);
        rootGroup.add(pm);
        pulses.push({ mesh: pm, offset: i / 6 });
      }

      tickScene = (t) => {
        const p = paramsRef.current;
        const activeBlocks = Math.max(4, Math.round((p.resnetDepth / 152) * blockCount));
        const spread = 1 + p.exploded * 0.45;

        blocks.forEach((b, i) => {
          const visible = i < activeBlocks;
          b.visible = visible;
          b.position.x = b.userData.baseX * spread;
          const mat = b.material as THREE.MeshPhysicalMaterial;
          mat.wireframe = p.xrayMode;
          // Dim early blocks if skip is OFF & backprop gradient vanished!
          if (!p.skipEnabled && p.gradientBackprop) {
            const distFromEnd = activeBlocks - 1 - i;
            const survive = Math.pow(0.68, distFromEnd * (p.resnetDepth / 70));
            mat.opacity = 0.22 + 0.7 * survive;
          } else {
            mat.opacity = 0.86;
          }
        });

        skipArcs.forEach((arc, i) => {
          arc.visible = p.skipEnabled && i < activeBlocks - 1;
          arc.scale.x = spread;
          (arc.material as THREE.MeshStandardMaterial).wireframe = p.xrayMode;
        });

        pulses.forEach((pulse) => {
          const prog = (t * 0.42 + pulse.offset) % 1;
          // Backprop travels right-to-left; forward travels left-to-right
          const dirProg = p.gradientBackprop ? 1 - prog : prog;
          const minX = blocks[0].userData.baseX * spread;
          const maxX = blocks[Math.min(activeBlocks - 1, blockCount - 1)].userData.baseX * spread;
          const x = minX + dirProg * (maxX - minX);

          const onHighway = p.skipEnabled;
          const y = onHighway ? 1.45 + Math.sin(dirProg * Math.PI * (activeBlocks - 1)) * 0.35 : 0;
          pulse.mesh.position.set(x, y, 0);

          const mat = pulse.mesh.material as THREE.MeshBasicMaterial;
          if (!p.skipEnabled && p.gradientBackprop) {
            // Vanishing gradient: shrinks & fades red→dark as prog goes 0->1
            const decay = Math.pow(0.08, prog * (p.resnetDepth / 60));
            pulse.mesh.scale.setScalar(Math.max(0.18, decay * 1.15));
            mat.color.setHex(0xff3b30);
          } else {
            pulse.mesh.scale.setScalar(1.05);
            mat.color.setHex(p.gradientBackprop ? 0x30d158 : 0x0a84ff);
          }
        });
      };
    } else if (paperId === 'attention') {
      // 3D Token Constellation arranged in an amphitheater ring + dynamic Q->K curved attention beams
      const nTokens = 11;
      const radius = 3.8;
      const tokenMeshes: THREE.Mesh[] = [];
      const beamMeshes: THREE.Mesh[] = [];
      const headHaloRings: THREE.Mesh[] = [];

      const tokenGeo = track(new THREE.SphereGeometry(0.32, 24, 24));
      for (let i = 0; i < nTokens; i++) {
        const angle = (i / nTokens) * Math.PI * 2 - Math.PI / 2;
        const mat = track(
          new THREE.MeshPhysicalMaterial({
            color: 0xaf52de,
            emissive: 0x5856d6,
            emissiveIntensity: 0.35,
            roughness: 0.18,
            metalness: 0.15,
          })
        );
        const m = new THREE.Mesh(tokenGeo, mat);
        m.position.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
        m.userData = { angle };
        rootGroup.add(m);
        tokenMeshes.push(m);

        // Pre-allocate 11 curved tubes from focus token to every token
        const dummyCurve = new THREE.QuadraticBezierCurve3(
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(0, 1.5, 0),
          new THREE.Vector3(1, 0, 0)
        );
        const tubeGeo = track(new THREE.TubeGeometry(dummyCurve, 22, 0.06, 8, false));
        const tubeMat = track(
          new THREE.MeshStandardMaterial({
            color: 0xbf5af2,
            emissive: 0xaf52de,
            emissiveIntensity: 0.8,
            transparent: true,
            opacity: 0.6,
          })
        );
        const beam = new THREE.Mesh(tubeGeo, tubeMat);
        rootGroup.add(beam);
        beamMeshes.push(beam);
      }

      // 8 Multi-Head translucent vertical rings (exploded view separates them vertically!)
      for (let h = 0; h < 8; h++) {
        const ringGeo = track(new THREE.TorusGeometry(radius + 0.55, 0.025, 10, 64));
        const ringMat = track(
          new THREE.MeshBasicMaterial({
            color: new THREE.Color().setHSL(0.74 + h * 0.03, 0.78, 0.62),
            transparent: true,
            opacity: 0.32,
          })
        );
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = Math.PI / 2;
        ring.userData = { headIdx: h };
        rootGroup.add(ring);
        headHaloRings.push(ring);
      }

      let lastSig = '';
      tickScene = (t) => {
        const p = paramsRef.current;
        const weights = getAttentionWeights(
          p.attnSentence,
          p.attnFocusIdx,
          p.attnHead,
          p.attnScaled
        );
        const rNow = radius * (1 + p.exploded * 0.22);

        tokenMeshes.forEach((m, i) => {
          const ang = m.userData.angle;
          const isFocus = i === p.attnFocusIdx;
          const w = weights[i];
          const yBob = Math.sin(t * 2 + i * 0.7) * 0.1 + (isFocus ? 0.45 : w * 0.9);
          m.position.set(Math.cos(ang) * rNow, yBob, Math.sin(ang) * rNow);
          const scale = isFocus ? 1.45 : 0.75 + w * 1.4;
          m.scale.setScalar(scale);

          const mat = m.material as THREE.MeshPhysicalMaterial;
          mat.wireframe = p.xrayMode;
          if (isFocus) {
            mat.color.setHex(0xff9f0a);
            mat.emissive.setHex(0xff9f0a);
            mat.emissiveIntensity = 0.85;
          } else if (w > 0.22) {
            mat.color.setHex(0x30d158);
            mat.emissive.setHex(0x30d158);
            mat.emissiveIntensity = 0.75;
          } else {
            mat.color.setHex(0xaf52de);
            mat.emissive.setHex(0x5856d6);
            mat.emissiveIntensity = 0.25 + w;
          }
        });

        headHaloRings.forEach((ring, h) => {
          ring.position.y = (h - 3.5) * (0.14 + p.exploded * 0.42);
          ring.rotation.z = t * (0.12 + h * 0.02);
        });

        // Rebuild curved attention beams whenever selection/exploded changes
        const sig = `${p.attnSentence}-${p.attnFocusIdx}-${p.attnHead}-${p.attnScaled}-${Math.round(p.exploded * 20)}`;
        if (sig !== lastSig) {
          lastSig = sig;
          const srcPos = tokenMeshes[p.attnFocusIdx].position.clone();
          beamMeshes.forEach((beam, j) => {
            const w = weights[j];
            if (j === p.attnFocusIdx || w < 0.025) {
              beam.visible = false;
              return;
            }
            beam.visible = true;
            const dstPos = tokenMeshes[j].position.clone();
            const mid = srcPos.clone().add(dstPos).multiplyScalar(0.5);
            mid.y += 1.2 + w * 2.2;
            const curve = new THREE.QuadraticBezierCurve3(srcPos, mid, dstPos);
            const newGeo = new THREE.TubeGeometry(curve, 22, 0.025 + w * 0.14, 8, false);
            beam.geometry.dispose();
            beam.geometry = newGeo;
            const bMat = beam.material as THREE.MeshStandardMaterial;
            bMat.opacity = 0.25 + w * 0.75;
            bMat.color.setHex(w > 0.25 ? 0x30d158 : 0xbf5af2);
            bMat.emissive.setHex(w > 0.25 ? 0x30d158 : 0xaf52de);
          });
        }
        beamMeshes.forEach((b) => {
          (b.material as THREE.MeshStandardMaterial).wireframe = p.xrayMode;
        });
      };
    } else if (paperId === 'gpt3') {
      // 3D Power-Law Scaling Landscape Surface + Floating Beacon + 4 Emergent Task Rings
      const segs = 36;
      const planeGeo = track(new THREE.PlaneGeometry(8.5, 6.5, segs, segs));
      planeGeo.rotateX(-Math.PI / 2);

      const posAttr = planeGeo.attributes.position;
      const colors = new Float32Array(posAttr.count * 3);
      for (let i = 0; i < posAttr.count; i++) {
        const x = posAttr.getX(i); // -4.25..4.25 (Model Size N)
        const z = posAttr.getZ(i); // -3.25..3.25 (Data D)
        const nx = (x + 4.25) / 8.5; // 0..1
        const nz = (z + 3.25) / 6.5; // 0..1
        // Smooth Kaplan power-law loss decay: high at (0,0), plunging to sleek valley at (1,1)
        const lossY = 2.6 * Math.pow(0.18 + nx * 1.4, -0.55) * 0.42 + 1.3 * Math.pow(0.25 + nz * 1.3, -0.45) * 0.4 - 2.1;
        posAttr.setY(i, lossY);

        const c = new THREE.Color().setHSL(0.42 - (1 - nx) * 0.32, 0.78, 0.46 + nx * 0.12);
        colors[i * 3] = c.r;
        colors[i * 3 + 1] = c.g;
        colors[i * 3 + 2] = c.b;
      }
      planeGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      planeGeo.computeVertexNormals();

      const surfMat = track(
        new THREE.MeshPhysicalMaterial({
          vertexColors: true,
          roughness: 0.24,
          metalness: 0.12,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.88,
        })
      );
      const surface = new THREE.Mesh(planeGeo, surfMat);
      rootGroup.add(surface);

      // Model scale beacon sphere
      const beaconGeo = track(new THREE.SphereGeometry(0.28, 24, 24));
      const beaconMat = track(
        new THREE.MeshStandardMaterial({
          color: 0x30d158,
          emissive: 0x10a37f,
          emissiveIntensity: 0.9,
        })
      );
      const beacon = new THREE.Mesh(beaconGeo, beaconMat);
      rootGroup.add(beacon);

      // 4 concentric Emergent Task Capability Orbits hovering above the beacon
      const rings: THREE.Mesh[] = [];
      for (let r = 0; r < 4; r++) {
        const rg = track(new THREE.TorusGeometry(0.75 + r * 0.42, 0.04, 12, 48));
        const rm = track(
          new THREE.MeshStandardMaterial({
            color: 0x30d158,
            emissive: 0x10a37f,
            emissiveIntensity: 0.5,
            transparent: true,
            opacity: 0.75,
          })
        );
        const mesh = new THREE.Mesh(rg, rm);
        rootGroup.add(mesh);
        rings.push(mesh);
      }

      tickScene = (t) => {
        const p = paramsRef.current;
        surfMat.wireframe = p.xrayMode;
        surface.position.y = -p.exploded * 0.8;

        const nx = p.gptScaleIdx / 7; // 0..1
        const nz = p.gptShots === 0 ? 0.25 : p.gptShots === 1 ? 0.58 : 0.92;
        const bx = -4.25 + nx * 8.5;
        const bz = -3.25 + nz * 6.5;
        const by =
          2.6 * Math.pow(0.18 + nx * 1.4, -0.55) * 0.42 +
          1.3 * Math.pow(0.25 + nz * 1.3, -0.45) * 0.4 -
          2.1 +
          0.45 +
          p.exploded * 0.5;

        beacon.position.set(bx, by, bz);

        // Rings align and glow brightly as scale + shots cross emergent threshold!
        const emergence = Math.min(1, nx * 0.72 + (p.gptShots / 5) * 0.35);
        rings.forEach((ring, idx) => {
          ring.position.set(bx, by + 0.55 + idx * (0.28 + p.exploded * 0.3), bz);
          const unlocked = emergence > idx * 0.24;
          ring.rotation.x = unlocked ? Math.PI / 2 : Math.PI / 2 + Math.sin(t + idx) * 0.9;
          ring.rotation.y = t * (0.5 + idx * 0.2);
          const rMat = ring.material as THREE.MeshStandardMaterial;
          rMat.wireframe = p.xrayMode;
          rMat.color.setHex(unlocked ? 0x30d158 : 0x636366);
          rMat.emissive.setHex(unlocked ? 0x10a37f : 0x222222);
          rMat.emissiveIntensity = unlocked ? 0.75 : 0.1;
          rMat.opacity = unlocked ? 0.9 : 0.28;
        });
      };
    } else {
      // InstructGPT: 3D RLHF Reward Terrain + SFT Anchor Ring + PPO Policy Sphere + Physical Elastic KL Tether Spring!
      const segs = 40;
      const terrainGeo = track(new THREE.PlaneGeometry(9.0, 7.0, segs, segs));
      terrainGeo.rotateX(-Math.PI / 2);

      const posAttr = terrainGeo.attributes.position;
      const colors = new Float32Array(posAttr.count * 3);

      const getTerrainY = (x: number, z: number) => {
        // Safe Human-Aligned Peak at (1.3, -0.4)
        const safePeak = 2.0 * Math.exp(-((x - 1.3) ** 2 + (z + 0.4) ** 2) / 2.6);
        // Dangerous Reward-Hacking Spire at (3.4, 1.5) — high proxy reward, off-manifold gibberish!
        const hackPeak = 2.9 * Math.exp(-((x - 3.4) ** 2 + (z - 1.5) ** 2) / 0.85);
        // Base SFT valley near (-2.0, -0.5)
        const sftHill = 0.65 * Math.exp(-((x + 2.0) ** 2 + (z + 0.5) ** 2) / 3.2);
        return safePeak + hackPeak + sftHill - 1.4;
      };

      for (let i = 0; i < posAttr.count; i++) {
        const x = posAttr.getX(i);
        const z = posAttr.getZ(i);
        const y = getTerrainY(x, z);
        posAttr.setY(i, y);

        // Color coding: red for reward-hacking spire, green/rose for aligned peak, blue for SFT
        const hackDist = Math.hypot(x - 3.4, z - 1.5);
        const safeDist = Math.hypot(x - 1.3, z + 0.4);
        const c = new THREE.Color();
        if (hackDist < 1.35) {
          c.setHex(0xff3b30);
        } else if (safeDist < 2.0) {
          c.setHex(0x30d158);
        } else {
          c.setHSL(0.62, 0.55, 0.42 + Math.max(0, y + 1.4) * 0.1);
        }
        colors[i * 3] = c.r;
        colors[i * 3 + 1] = c.g;
        colors[i * 3 + 2] = c.b;
      }
      terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      terrainGeo.computeVertexNormals();

      const terrainMat = track(
        new THREE.MeshPhysicalMaterial({
          vertexColors: true,
          roughness: 0.28,
          metalness: 0.08,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.84,
        })
      );
      const terrain = new THREE.Mesh(terrainGeo, terrainMat);
      rootGroup.add(terrain);

      // SFT Anchor Ring at (-2.0, y, -0.5)
      const sftPos = new THREE.Vector3(-2.0, getTerrainY(-2.0, -0.5) + 0.35, -0.5);
      const sftRingGeo = track(new THREE.TorusGeometry(0.55, 0.07, 14, 36));
      const sftRingMat = track(
        new THREE.MeshStandardMaterial({
          color: 0x0a84ff,
          emissive: 0x0071e3,
          emissiveIntensity: 0.7,
        })
      );
      const sftAnchor = new THREE.Mesh(sftRingGeo, sftRingMat);
      sftAnchor.rotation.x = Math.PI / 2;
      sftAnchor.position.copy(sftPos);
      rootGroup.add(sftAnchor);

      // Policy Sphere π_RL
      const policyGeo = track(new THREE.SphereGeometry(0.32, 24, 24));
      const policyMat = track(
        new THREE.MeshStandardMaterial({
          color: 0xff2d55,
          emissive: 0xff2d55,
          emissiveIntensity: 0.85,
        })
      );
      const policySphere = new THREE.Mesh(policyGeo, policyMat);
      rootGroup.add(policySphere);

      // Elastic KL Tether Coil connecting SFT Anchor <-> Policy Sphere
      const tetherMat = track(
        new THREE.MeshStandardMaterial({
          color: 0xffcc00,
          emissive: 0xff9f0a,
          emissiveIntensity: 0.7,
        })
      );
      const dummyCurve = new THREE.LineCurve3(sftPos, new THREE.Vector3(0, 1, 0));
      const tetherGeo = track(new THREE.TubeGeometry(dummyCurve, 32, 0.055, 8, false));
      const tetherMesh = new THREE.Mesh(tetherGeo, tetherMat);
      rootGroup.add(tetherMesh);

      tickScene = (t) => {
        const p = paramsRef.current;
        terrainMat.wireframe = p.xrayMode;
        terrain.position.y = -p.exploded * 0.75;

        // Compute policy coordinates based on stage & KL Beta
        let tx = -2.0;
        let tz = -0.5;
        if (p.rlhfStage === 1) {
          tx = -2.0;
          tz = -0.5;
        } else if (p.rlhfStage === 2) {
          tx = -0.4;
          tz = -0.45;
        } else {
          // Stage 3 PPO: low beta drifts into reward-hacking red spire (3.4, 1.5); optimal beta (~0.22) sits right on green peak (1.3, -0.4); high beta pulls back to SFT (-2.0, -0.5)
          if (p.klBeta < 0.08) {
            const hackBlend = 1 - p.klBeta / 0.08;
            tx = 1.3 + (3.4 - 1.3) * hackBlend;
            tz = -0.4 + (1.5 + 0.4) * hackBlend;
          } else {
            const pull = Math.min(1, (p.klBeta - 0.08) / 0.72);
            tx = 1.3 + (-2.0 - 1.3) * pull * 0.88;
            tz = -0.4 + (-0.5 + 0.4) * pull;
          }
        }

        const ty = getTerrainY(tx, tz) + 0.42 + Math.sin(t * 3) * 0.07 + p.exploded * 0.55;
        policySphere.position.set(tx, ty, tz);
        sftAnchor.position.set(sftPos.x, sftPos.y + p.exploded * 0.3, sftPos.z);

        const isHacking = p.rlhfStage === 3 && p.klBeta < 0.08;
        policyMat.color.setHex(isHacking ? 0xff3b30 : p.rlhfStage === 3 ? 0x30d158 : 0xff2d55);
        policyMat.emissive.setHex(isHacking ? 0xff3b30 : p.rlhfStage === 3 ? 0x10a37f : 0xff2d55);

        // Rebuild sinusoidal spring coil tether between SFT anchor and RL Policy
        const coilPts: THREE.Vector3[] = [];
        const steps = 40;
        const start = sftAnchor.position;
        const end = policySphere.position;
        const dist = start.distanceTo(end);
        for (let i = 0; i <= steps; i++) {
          const u = i / steps;
          const pt = new THREE.Vector3().lerpVectors(start, end, u);
          const coilAmp = Math.sin(u * Math.PI) * (0.12 + Math.min(0.28, p.klBeta * 0.35));
          pt.y += Math.sin(u * Math.PI) * 0.55 + Math.sin(u * Math.PI * 10 + t * 4) * coilAmp;
          pt.z += Math.cos(u * Math.PI * 10 + t * 4) * coilAmp;
          coilPts.push(pt);
        }
        tetherMesh.visible = dist > 0.25;
        if (tetherMesh.visible) {
          const curve = new THREE.CatmullRomCurve3(coilPts);
          const radiusTube = Math.max(0.025, Math.min(0.09, 0.025 + p.klBeta * 0.08));
          const newG = new THREE.TubeGeometry(curve, 44, radiusTube, 8, false);
          tetherMesh.geometry.dispose();
          tetherMesh.geometry = newG;
          tetherMat.color.setHex(isHacking ? 0xff3b30 : 0xffcc00);
        }
      };
    }

    // Pointer drag orbit handlers
    const dom = renderer.domElement;
    const onPointerDown = (e: PointerEvent) => {
      orbitRef.current.isDragging = true;
      orbitRef.current.lastX = e.clientX;
      orbitRef.current.lastY = e.clientY;
      dom.setPointerCapture(e.pointerId);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!orbitRef.current.isDragging) return;
      const dx = e.clientX - orbitRef.current.lastX;
      const dy = e.clientY - orbitRef.current.lastY;
      orbitRef.current.lastX = e.clientX;
      orbitRef.current.lastY = e.clientY;
      orbitRef.current.theta -= dx * 0.008;
      orbitRef.current.phi = Math.max(0.08, Math.min(1.25, orbitRef.current.phi + dy * 0.006));
    };
    const onPointerUp = (e: PointerEvent) => {
      orbitRef.current.isDragging = false;
      try {
        dom.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      orbitRef.current.radius = Math.max(
        7.5,
        Math.min(17.5, orbitRef.current.radius + e.deltaY * 0.006)
      );
    };

    dom.addEventListener('pointerdown', onPointerDown);
    dom.addEventListener('pointermove', onPointerMove);
    dom.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: false });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 720;
      const h = container.clientHeight || 460;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // 60fps Animation loop
    let rafId = 0;
    const startTime = performance.now();
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = (performance.now() - startTime) / 1000;

      if (paramsRef.current.autoRotate && !orbitRef.current.isDragging) {
        orbitRef.current.theta += 0.0032;
      }

      const { theta, phi, radius } = orbitRef.current;
      camera.position.set(
        radius * Math.sin(theta) * Math.cos(phi),
        radius * Math.sin(phi) + 0.6,
        radius * Math.cos(theta) * Math.cos(phi)
      );
      camera.lookAt(0, 0.15, 0);

      tickScene(t);
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      dom.removeEventListener('pointerdown', onPointerDown);
      dom.removeEventListener('pointermove', onPointerMove);
      dom.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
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
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] px-2.5 py-1 rounded-full"
              style={{ backgroundColor: `${paper.accentHex}18`, color: paper.accentHex }}
            >
              <ScanEye className="w-3.5 h-3.5" />
              3D X-Ray Engineering Lab
            </span>
            <span className="text-xs text-[var(--apple-text-secondary)]">
              Inspired by iamtechartist.com/demos · Drag to orbit · Scroll to zoom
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
          <div ref={mountRef} className="w-full h-full" />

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
          <div className="absolute top-3.5 right-3.5 apple-glass rounded-2xl px-4 py-2.5 text-right max-w-[240px]">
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
