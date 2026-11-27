import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Crown,
  Flame,
  Gamepad2,
  Globe2,
  Radar,
  ShieldAlert,
  TrendingDown,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext';
import { GameEngine } from '../hooks/useGameEngine';
import { HoldingSubTab, NavSection, TradeSubTab } from '../types';
import { formatInstrumentPrice, formatMoney, formatPct } from '../utils/formatters';
import { emitGameJuice, playArcadeChord } from '../utils/gameJuice';
import { AcademySubTab } from './AcademyHubView';
import { GameSubTab } from './GameArenaView';

interface GlobalEmpire3DStageProps {
  engine: GameEngine;
  onNavigate: (
    section: NavSection,
    opts?: {
      symbol?: string;
      tradeTab?: TradeSubTab;
      holdingTab?: HoldingSubTab;
      academyTab?: AcademySubTab;
      gameTab?: GameSubTab;
    }
  ) => void;
}

interface CapitalHubDef {
  id: string;
  cityTr: string;
  cityEn: string;
  exchange: string;
  symbol: string;
  lat: number;
  lon: number;
  accent: string;
  accentHex: number;
  roleTr: string;
  roleEn: string;
}

const CAPITAL_HUBS: CapitalHubDef[] = [
  {
    id: 'istanbul',
    cityTr: 'İstanbul · ZncFinance HQ',
    cityEn: 'Istanbul · ZncFinance HQ',
    exchange: 'BIST 100 / ZNC',
    symbol: 'BIST100',
    lat: 41.0,
    lon: 29.0,
    accent: '#FCD535',
    accentHex: 0xfcd535,
    roleTr: 'Holding Genel Merkezi & Borsa Ana Üssü',
    roleEn: 'Holding Headquarters & Exchange Core',
  },
  {
    id: 'newyork',
    cityTr: 'New York · Wall Street',
    cityEn: 'New York · Wall Street',
    exchange: 'NASDAQ / NYSE',
    symbol: 'NVDA',
    lat: 40.7,
    lon: -74.0,
    accent: '#38BDF8',
    accentHex: 0x38bdf8,
    roleTr: 'Küresel Teknoloji & Balina Likidite Merkezi',
    roleEn: 'Global Tech & Whale Liquidity Hub',
  },
  {
    id: 'london',
    cityTr: 'Londra · Canary Wharf',
    cityEn: 'London · Canary Wharf',
    exchange: 'LSE / FX GOLD',
    symbol: 'GAUTRY',
    lat: 51.5,
    lon: -0.1,
    accent: '#0ECB81',
    accentHex: 0x0ecb81,
    roleTr: 'Küresel Altın & Döviz Clearing Merkezi',
    roleEn: 'Global Gold & FX Clearing Hub',
  },
  {
    id: 'dubai',
    cityTr: 'Dubai · DIFC',
    cityEn: 'Dubai · DIFC',
    exchange: 'CRYPTO / MENA',
    symbol: 'BTC',
    lat: 25.2,
    lon: 55.3,
    accent: '#F59E0B',
    accentHex: 0xf59e0b,
    roleTr: 'Kurumsal Kripto & Varlık Fonu Koridoru',
    roleEn: 'Institutional Crypto & Sovereign Corridor',
  },
  {
    id: 'frankfurt',
    cityTr: 'Frankfurt · Eurotower',
    cityEn: 'Frankfurt · Eurotower',
    exchange: 'DAX / EUR',
    symbol: 'EURTRY',
    lat: 50.1,
    lon: 8.7,
    accent: '#A855F7',
    accentHex: 0xa855f7,
    roleTr: 'Avrupa Merkez Bankası & Tahvil Masası',
    roleEn: 'European Central Bank & Bond Desk',
  },
  {
    id: 'tokyo',
    cityTr: 'Tokyo · Kabutocho',
    cityEn: 'Tokyo · Kabutocho',
    exchange: 'TSE / ASIA',
    symbol: 'ETH',
    lat: 35.7,
    lon: 139.7,
    accent: '#F472B6',
    accentHex: 0xf472b6,
    roleTr: 'Asya Yüksek Frekanslı Arbitraj Üssü',
    roleEn: 'Asian High-Frequency Arbitrage Hub',
  },
];

interface MacroCrisisDef {
  id: string;
  hubId: string;
  titleTr: string;
  titleEn: string;
  briefTr: string;
  briefEn: string;
  choices: {
    id: string;
    labelTr: string;
    labelEn: string;
    winChance: number;
    rewardTry: number;
    rewardXp: number;
    riskLabelTr: string;
    riskLabelEn: string;
  }[];
}

const MACRO_CRISES: MacroCrisisDef[] = [
  {
    id: 'crisis_fed',
    hubId: 'newyork',
    titleTr: 'Wall Street Acil Likidite Dalgası',
    titleEn: 'Wall Street Emergency Liquidity Surge',
    briefTr: 'FED sürpriz repo enjeksiyonu açıkladı. Teknoloji ve kripto tahtalarında saniyeler içinde dev hacim patlaması bekleniyor.',
    briefEn: 'Fed announced a surprise repo injection. Massive order-book surges imminent across tech & crypto.',
    choices: [
      {
        id: 'fed_long',
        labelTr: 'Agresif Long Taarruz',
        labelEn: 'Aggressive Long Strike',
        winChance: 0.72,
        rewardTry: 240_000,
        rewardXp: 210,
        riskLabelTr: 'Yüksek Kâr',
        riskLabelEn: 'High Upside',
      },
      {
        id: 'fed_arb',
        labelTr: 'ZncFinance Arbitraj Masası',
        labelEn: 'Deploy ZncFinance Arb Desk',
        winChance: 0.92,
        rewardTry: 125_000,
        rewardXp: 130,
        riskLabelTr: 'Güvenli Getiri',
        riskLabelEn: 'High Win Rate',
      },
    ],
  },
  {
    id: 'crisis_bist',
    hubId: 'istanbul',
    titleTr: 'İstanbul Kurumsal Blok Alımı',
    titleEn: 'Istanbul Institutional Block Inflow',
    briefTr: 'Yabancı egemen fonlar BIST100 ve ZncFinance takas havuzuna 1.8 Milyar $ taze sermaye aktarıyor.',
    briefEn: 'Foreign sovereign funds are routing $1.8B fresh capital into BIST100 and ZncFinance clearing pools.',
    choices: [
      {
        id: 'bist_mm',
        labelTr: 'Piyasa Yapıcı Likidite Sağla',
        labelEn: 'Provide Market-Maker Liquidity',
        winChance: 0.88,
        rewardTry: 165_000,
        rewardXp: 160,
        riskLabelTr: 'Kurumsal Kâr',
        riskLabelEn: 'Desk Yield',
      },
      {
        id: 'bist_lev',
        labelTr: '10x Endeks Kırılım Emri',
        labelEn: '10x Index Breakout Order',
        winChance: 0.68,
        rewardTry: 310_000,
        rewardXp: 260,
        riskLabelTr: 'Maksimum Çarpan',
        riskLabelEn: 'Max Payout',
      },
    ],
  },
  {
    id: 'crisis_dubai',
    hubId: 'dubai',
    titleTr: 'Kripto Balina Short-Squeeze Alarmı',
    titleEn: 'Crypto Whale Short-Squeeze Alert',
    briefTr: 'Dubai OTC masalarında 420M $ değerinde açık short pozisyon likidasyon eşiğine sıkıştı.',
    briefEn: '$420M of open short positions are pinned right at the liquidation threshold across Dubai OTC desks.',
    choices: [
      {
        id: 'dubai_squeeze',
        labelTr: 'Squeeze Tetikle & Kâr Al',
        labelEn: 'Trigger Squeeze & Harvest',
        winChance: 0.76,
        rewardTry: 275_000,
        rewardXp: 230,
        riskLabelTr: 'Sert Hareket',
        riskLabelEn: 'Explosive',
      },
      {
        id: 'dubai_hedge',
        labelTr: 'Delta-Neutral Fonlama Topla',
        labelEn: 'Collect Delta-Neutral Funding',
        winChance: 0.94,
        rewardTry: 130_000,
        rewardXp: 120,
        riskLabelTr: 'Garanti Akış',
        riskLabelEn: 'Steady Yield',
      },
    ],
  },
];

// Reusable math objects (Zero GC inside render loop)
const _tmpVecA = new THREE.Vector3();
const _tmpVecB = new THREE.Vector3();
const _upAxis = new THREE.Vector3(0, 1, 0);

function latLonToVector3(lat: number, lon: number, radius: number, out = new THREE.Vector3()): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  out.set(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
  return out;
}

function createProceduralGlobeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Deep obsidian ocean gradient
  const bg = ctx.createLinearGradient(0, 0, 0, canvas.height);
  bg.addColorStop(0, '#09101C');
  bg.addColorStop(0.5, '#060A12');
  bg.addColorStop(1, '#09101C');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle metallic grid lines
  ctx.strokeStyle = 'rgba(252, 213, 53, 0.09)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= canvas.width; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }
  for (let y = 0; y <= canvas.height; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }

  // Stylized geometric continental silhouettes (clean institutional map aesthetic)
  const continents: [number, number, number, number][] = [
    // North America
    [175, 130, 130, 72],
    [225, 192, 62, 40],
    // South America
    [295, 310, 56, 108],
    // Europe & Turkey
    [525, 118, 92, 54],
    [592, 148, 36, 20],
    // Africa
    [545, 250, 94, 118],
    // Middle East & Asia
    [655, 152, 178, 86],
    [715, 224, 62, 46],
    // Japan / East Asia cluster
    [862, 158, 28, 42],
    // Australia
    [835, 355, 76, 52],
  ];

  continents.forEach(([cx, cy, rx, ry]) => {
    const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, Math.max(rx, ry));
    grad.addColorStop(0, 'rgba(30, 44, 68, 0.95)');
    grad.addColorStop(0.75, 'rgba(18, 28, 45, 0.85)');
    grad.addColorStop(1, 'rgba(18, 28, 45, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    // Fine gold coastline contour
    ctx.strokeStyle = 'rgba(245, 211, 122, 0.22)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx * 0.84, ry * 0.84, 0, 0, Math.PI * 2);
    ctx.stroke();
  });

  // Glowing golden dots around major financial corridors
  ctx.fillStyle = 'rgba(252, 213, 53, 0.32)';
  for (let i = 0; i < 180; i++) {
    const pick = continents[i % continents.length];
    const angle = (i * 137.5) * (Math.PI / 180);
    const dist = ((i * 29) % 75) / 100;
    const px = pick[0] + Math.cos(angle) * pick[2] * dist;
    const py = pick[1] + Math.sin(angle) * pick[3] * dist;
    ctx.beginPath();
    ctx.arc(px, py, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export const GlobalEmpire3DStage: React.FC<GlobalEmpire3DStageProps> = ({
  engine,
  onNavigate,
}) => {
  const { t } = useAppSettings();
  const {
    state,
    marketMap,
    netWorthTry,
    dailyPassiveIncomeTry,
    availableSkillPoints,
    settleArenaMiniGame,
  } = engine;

  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const [selectedHubId, setSelectedHubId] = useState<string>('istanbul');
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);
  const [webglUnavailable, setWebglUnavailable] = useState<boolean>(false);
  const [crisisIdx, setCrisisIdx] = useState<number>(0);
  const [crisisResolved, setCrisisResolved] = useState<string | null>(null);
  const [shockwaveNonce, setShockwaveNonce] = useState<number>(0);

  const selectedHubRef = useRef<string>(selectedHubId);
  const cameraTargetDirRef = useRef<THREE.Vector3 | null>(null);
  const shockwaveRef = useRef<number>(0);
  const empirePowerRef = useRef<number>(1);
  const bullishRatioRef = useRef<number>(0.65);

  const selectedHub = useMemo(
    () => CAPITAL_HUBS.find((h) => h.id === selectedHubId) ?? CAPITAL_HUBS[0],
    [selectedHubId]
  );

  const activeCrisis = MACRO_CRISES[crisisIdx % MACRO_CRISES.length];
  const selectedMarket = marketMap[selectedHub.symbol];
  const fmt = (v: number) => formatMoney(v, state.currency, state.usdTryRate, true);

  // Sync live financial data into 3D scene refs without tearing down WebGL
  useEffect(() => {
    selectedHubRef.current = selectedHubId;
    const hub = CAPITAL_HUBS.find((h) => h.id === selectedHubId);
    if (hub) {
      const dir = latLonToVector3(hub.lat, hub.lon, 1).normalize();
      cameraTargetDirRef.current = dir;
    }
  }, [selectedHubId]);

  useEffect(() => {
    const power = Math.min(2.6, Math.max(0.8, Math.log10(Math.max(100_000, netWorthTry)) - 4.1));
    empirePowerRef.current = power;
    const ups = CAPITAL_HUBS.filter((h) => (marketMap[h.symbol]?.change24h ?? 0) >= 0).length;
    bullishRatioRef.current = ups / CAPITAL_HUBS.length;
  }, [netWorthTry, marketMap]);

  useEffect(() => {
    if (shockwaveNonce > 0) {
      shockwaveRef.current = 1.0;
    }
  }, [shockwaveNonce]);

  // Mount Three.js PBR WebGL Scene Once
  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Detect software WebGL cleanly without touching user agent
    const isSoftwareGl = (() => {
      try {
        const probeCanvas = document.createElement('canvas');
        const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x060910, 1);

    const width = Math.max(300, container.clientWidth);
    const height = Math.max(320, container.clientHeight);
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.cursor = 'grab';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x060910);
    scene.fog = new THREE.FogExp2(0x060910, 0.048);

    // Mandatory RoomEnvironment IBL reflections for brushed gold & metallic obsidian
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(2.4, 1.85, 5.25);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 3.8;
    controls.maxDistance = 8.2;
    controls.autoRotate = !isSoftwareGl && !prefersReducedMotion;
    controls.autoRotateSpeed = 0.48;

    controls.addEventListener('start', () => {
      // Cancel scripted camera fly-to when user manually drags
      cameraTargetDirRef.current = null;
      renderer.domElement.style.cursor = 'grabbing';
    });
    controls.addEventListener('end', () => {
      renderer.domElement.style.cursor = 'grab';
    });

    // Three-point studio lighting rig (warm key + cool hemisphere fill + gold rim)
    const hemiLight = new THREE.HemisphereLight(0x88b4ff, 0x1a140c, 0.75);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 1.9);
    keyLight.position.set(6, 7, 5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.15);
    rimLight.position.set(-6, -2, -5);
    scene.add(rimLight);

    // =========================================================================
    // COMPOSITE 3D GLOBAL FINANCIAL EMPIRE GLOBE (Multi-Part PBR Group)
    // =========================================================================
    const worldGroup = new THREE.Group();
    scene.add(worldGroup);

    const GLOBE_R = 1.88;
    const globeTex = createProceduralGlobeTexture();
    globeTex.anisotropy = renderer.capabilities.getMaxAnisotropy();

    // Part 1: Obsidian-metallic core sphere
    const globeGeo = new THREE.SphereGeometry(GLOBE_R, 64, 48);
    const globeMat = new THREE.MeshPhysicalMaterial({
      map: globeTex,
      metalness: 0.65,
      roughness: 0.34,
      clearcoat: 0.65,
      clearcoatRoughness: 0.25,
    });
    const globeMesh = new THREE.Mesh(globeGeo, globeMat);
    globeMesh.receiveShadow = true;
    worldGroup.add(globeMesh);

    // Part 2: Subtle golden meridian geodesic lattice
    const latticeGeo = new THREE.IcosahedronGeometry(GLOBE_R + 0.018, 3);
    const latticeMat = new THREE.MeshBasicMaterial({
      color: 0xfcd535,
      wireframe: true,
      transparent: true,
      opacity: 0.075,
    });
    const latticeMesh = new THREE.Mesh(latticeGeo, latticeMat);
    worldGroup.add(latticeMesh);

    // Part 3: Brushed 24K Gold Equatorial & Polar Orbital Rings (Anisotropic PBR)
    const goldRingMat = new THREE.MeshPhysicalMaterial({
      color: 0xf5c84c,
      metalness: 0.94,
      roughness: 0.18,
      clearcoat: 0.5,
    });
    const ringOuterGeo = new THREE.TorusGeometry(GLOBE_R + 0.55, 0.018, 16, 128);
    const ringOuter = new THREE.Mesh(ringOuterGeo, goldRingMat);
    ringOuter.rotation.x = Math.PI * 0.44;
    ringOuter.rotation.y = 0.22;
    worldGroup.add(ringOuter);

    const silverRingMat = new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      metalness: 0.85,
      roughness: 0.25,
      emissive: 0x0b2e47,
      emissiveIntensity: 0.65,
    });
    const ringInnerGeo = new THREE.TorusGeometry(GLOBE_R + 0.36, 0.01, 12, 100);
    const ringInner = new THREE.Mesh(ringInnerGeo, silverRingMat);
    ringInner.rotation.x = -Math.PI * 0.34;
    ringInner.rotation.z = 0.4;
    worldGroup.add(ringInner);

    // Part 4: Expanding Shockwave Ring (Fires on Macro Crisis Decisions!)
    const shockGeo = new THREE.RingGeometry(GLOBE_R + 0.08, GLOBE_R + 0.16, 64);
    const shockMat = new THREE.MeshBasicMaterial({
      color: 0xfcd535,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const shockRing = new THREE.Mesh(shockGeo, shockMat);
    shockRing.rotation.x = Math.PI / 2;
    worldGroup.add(shockRing);

    // Part 5: 6 Composite 3D Financial Hub Towers (4 distinct parts per hub!)
    const clickableProxies: THREE.Object3D[] = [];
    const hubSpireMeshes: { hub: CapitalHubDef; spire: THREE.Mesh; halo: THREE.Mesh; crown: THREE.Mesh }[] = [];

    const plinthGeo = new THREE.CylinderGeometry(0.08, 0.11, 0.04, 8);
    const spireGeo = new THREE.CylinderGeometry(0.022, 0.052, 0.42, 6);
    spireGeo.translate(0, 0.21, 0); // Pivot at bottom-center so it sits flush on plinth
    const crownGeo = new THREE.OctahedronGeometry(0.055, 0);
    const haloGeo = new THREE.TorusGeometry(0.11, 0.008, 8, 32);
    const proxyGeo = new THREE.SphereGeometry(0.24, 12, 12);
    const proxyMat = new THREE.MeshBasicMaterial({ visible: false });

    const hubPositions: Record<string, THREE.Vector3> = {};

    CAPITAL_HUBS.forEach((hub) => {
      const surfacePos = latLonToVector3(hub.lat, hub.lon, GLOBE_R);
      hubPositions[hub.id] = surfacePos.clone();

      const hubGroup = new THREE.Group();
      hubGroup.position.copy(surfacePos);
      const normal = surfacePos.clone().normalize();
      hubGroup.quaternion.setFromUnitVectors(_upAxis, normal);

      // Sub-part 1: Matte slate plinth
      const plinthMat = new THREE.MeshStandardMaterial({
        color: 0x162032,
        metalness: 0.45,
        roughness: 0.65,
      });
      const plinth = new THREE.Mesh(plinthGeo, plinthMat);
      plinth.position.y = 0.015;
      hubGroup.add(plinth);

      // Sub-part 2: Brushed metallic skyscraper spire
      const spireMat = new THREE.MeshPhysicalMaterial({
        color: hub.accentHex,
        metalness: 0.88,
        roughness: 0.2,
        emissive: hub.accentHex,
        emissiveIntensity: hub.id === 'istanbul' ? 0.5 : 0.28,
      });
      const spire = new THREE.Mesh(spireGeo, spireMat);
      spire.position.y = 0.03;
      spire.castShadow = !isSoftwareGl;
      hubGroup.add(spire);

      // Sub-part 3: Faceted glowing diamond crown beacon
      const crownMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: hub.accentHex,
        emissiveIntensity: 1.15,
        roughness: 0.15,
        metalness: 0.5,
      });
      const crown = new THREE.Mesh(crownGeo, crownMat);
      crown.position.y = 0.52;
      hubGroup.add(crown);

      // Sub-part 4: Rotating radar halo around base
      const haloMat = new THREE.MeshBasicMaterial({
        color: hub.accentHex,
        transparent: true,
        opacity: 0.65,
      });
      const halo = new THREE.Mesh(haloGeo, haloMat);
      halo.rotation.x = Math.PI / 2;
      halo.position.y = 0.05;
      hubGroup.add(halo);

      // Invisible raycast collision proxy
      const proxy = new THREE.Mesh(proxyGeo, proxyMat);
      proxy.position.y = 0.24;
      proxy.userData.hubId = hub.id;
      hubGroup.add(proxy);
      clickableProxies.push(proxy);

      worldGroup.add(hubGroup);
      hubSpireMeshes.push({ hub, spire, halo, crown });
    });

    // Part 6: Curved 3D Capital Flight Arcs + Traveling Liquidity Pulses
    const istanbulPos = hubPositions['istanbul'];
    const pulseTrackers: {
      curve: THREE.QuadraticBezierCurve3;
      orb: THREE.Mesh;
      speed: number;
      offset: number;
    }[] = [];

    const pulseGeo = new THREE.SphereGeometry(0.038, 12, 12);

    CAPITAL_HUBS.filter((h) => h.id !== 'istanbul').forEach((hub, idx) => {
      const targetPos = hubPositions[hub.id];
      const mid = istanbulPos
        .clone()
        .add(targetPos)
        .multiplyScalar(0.5)
        .normalize()
        .multiplyScalar(GLOBE_R + 0.62 + (idx % 2) * 0.18);

      const curve = new THREE.QuadraticBezierCurve3(istanbulPos, mid, targetPos);
      const tubeGeo = new THREE.TubeGeometry(curve, 36, 0.009, 6, false);
      const tubeMat = new THREE.MeshBasicMaterial({
        color: hub.accentHex,
        transparent: true,
        opacity: 0.36,
      });
      const tube = new THREE.Mesh(tubeGeo, tubeMat);
      worldGroup.add(tube);

      const orbMat = new THREE.MeshBasicMaterial({ color: 0xfcd535 });
      const orb = new THREE.Mesh(pulseGeo, orbMat);
      worldGroup.add(orb);

      pulseTrackers.push({
        curve,
        orb,
        speed: 0.22 + idx * 0.045,
        offset: idx * 0.19,
      });
    });

    // Part 7: Instanced Orbital Market Liquidity Dust (Zero extra draw calls)
    const starCount = 160;
    const starGeo = new THREE.OctahedronGeometry(0.018, 0);
    const starMat = new THREE.MeshBasicMaterial({
      color: 0xf5d37a,
      transparent: true,
      opacity: 0.55,
    });
    const starInst = new THREE.InstancedMesh(starGeo, starMat, starCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < starCount; i++) {
      const r = 3.2 + ((i * 73) % 100) * 0.038;
      const u = ((i * 37) % 100) / 50 - 1;
      const theta = i * 2.39996;
      const sq = Math.sqrt(Math.max(0, 1 - u * u));
      dummy.position.set(r * sq * Math.cos(theta), r * u * 0.75, r * sq * Math.sin(theta));
      const s = 0.6 + ((i * 19) % 10) * 0.1;
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      starInst.setMatrixAt(i, dummy.matrix);
    }
    starInst.instanceMatrix.needsUpdate = true;
    starInst.computeBoundingSphere();
    scene.add(starInst);

    // Pre-warm shaders on hardware GPUs
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Interactive Click & Hover Raycasting
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownX = 0;
    let pointerDownY = 0;
    let lastHoverAt = 0;

    const updatePointer = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const handlePointerDown = (e: PointerEvent) => {
      pointerDownX = e.clientX;
      pointerDownY = e.clientY;
    };

    const handlePointerUp = (e: PointerEvent) => {
      const moved = Math.hypot(e.clientX - pointerDownX, e.clientY - pointerDownY);
      if (moved > 8) return; // Dragging orbit, not clicking
      updatePointer(e);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableProxies, false);
      if (hits.length > 0) {
        const hitHubId = hits[0].object.userData.hubId as string | undefined;
        if (hitHubId) {
          setSelectedHubId(hitHubId);
          playArcadeChord('step', 5);
        }
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverAt < 65) return;
      lastHoverAt = now;
      updatePointer(e);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableProxies, false);
      renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
    };

    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);
    renderer.domElement.addEventListener('pointermove', handlePointerMove);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglUnavailable(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    // ResizeObserver for crisp container responsiveness
    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(280, Math.round(entry.contentRect.width));
      const h = Math.max(300, Math.round(entry.contentRect.height));
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    // Software-WebGL-safe Animation Loop
    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (status === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 6);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 6);
      } else {
        frameId = window.setTimeout(cb, 90);
      }
    };

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(0.08, clock.getDelta());
      const elapsed = clock.getElapsedTime();

      if (!prefersReducedMotion) {
        ringOuter.rotation.z += dt * 0.16;
        ringInner.rotation.z -= dt * 0.24;
        starInst.rotation.y += dt * 0.03;

        // Animate traveling liquidity pulses along curved arcs
        for (let i = 0; i < pulseTrackers.length; i++) {
          const p = pulseTrackers[i];
          const tVal = (elapsed * p.speed + p.offset) % 1;
          p.curve.getPoint(tVal, _tmpVecA);
          p.orb.position.copy(_tmpVecA);
        }
      }

      // Dynamic spire scale based on netWorth & active selection
      const power = empirePowerRef.current;
      const activeId = selectedHubRef.current;
      for (let i = 0; i < hubSpireMeshes.length; i++) {
        const item = hubSpireMeshes[i];
        const isSelected = item.hub.id === activeId;
        const isHq = item.hub.id === 'istanbul';
        const targetY = (isHq ? 1.15 : 0.72) * power * (isSelected ? 1.38 : 1.0);
        item.spire.scale.y = THREE.MathUtils.damp(item.spire.scale.y, targetY, 6, dt);
        item.crown.position.y = 0.08 + 0.44 * item.spire.scale.y;
        item.crown.rotation.y += dt * (isSelected ? 2.4 : 0.9);
        const targetHalo = isSelected ? 1.55 : 1.0;
        const hs = THREE.MathUtils.damp(item.halo.scale.x, targetHalo, 6, dt);
        item.halo.scale.set(hs, hs, hs);
      }

      // Shockwave expansion animation on crisis decision
      if (shockwaveRef.current > 0.01) {
        shockwaveRef.current = Math.max(0, shockwaveRef.current - dt * 1.15);
        const progress = 1 - shockwaveRef.current;
        const sc = 1 + progress * 1.4;
        shockRing.scale.set(sc, sc, sc);
        shockMat.opacity = shockwaveRef.current * 0.85;
      } else {
        shockMat.opacity = 0;
      }

      // Smooth damped fly-to when user clicks a capital hub
      if (cameraTargetDirRef.current) {
        const dist = camera.position.length();
        _tmpVecB.copy(cameraTargetDirRef.current).multiplyScalar(dist);
        _tmpVecB.y = Math.max(-1.6, Math.min(2.6, _tmpVecB.y + 0.55));
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _tmpVecB.x, 4.2, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _tmpVecB.y, 4.2, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _tmpVecB.z, 4.2, dt);
        if (camera.position.distanceTo(_tmpVecB) < 0.08) {
          cameraTargetDirRef.current = null;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      ro.disconnect();
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      controls.dispose();
      envTex.dispose();
      globeTex.dispose();
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry?.dispose();
          if (Array.isArray(m.material)) {
            m.material.forEach((mat) => mat.dispose());
          } else {
            m.material?.dispose();
          }
        }
      });
      renderer.dispose();
    };
  }, []);

  const handleResolveCrisis = (choice: MacroCrisisDef['choices'][number]) => {
    const won = Math.random() < choice.winChance;
    setSelectedHubId(activeCrisis.hubId);
    setShockwaveNonce((n) => n + 1);

    if (won) {
      settleArenaMiniGame(
        `${t('Küresel Kriz Masası', 'Global Crisis Desk')}: ${t(choice.labelTr, choice.labelEn)}`,
        25_000,
        choice.rewardTry + 25_000,
        choice.rewardXp,
        true
      );
      setCrisisResolved(
        t(
          `BAŞARILI! +${fmt(choice.rewardTry)} nakit ve +${choice.rewardXp} XP kasana aktarıldı.`,
          `SUCCESS! +${fmt(choice.rewardTry)} cash & +${choice.rewardXp} XP credited.`
        )
      );
      emitGameJuice(`+${fmt(choice.rewardTry)}`, 'boss', {
        sublabel: t(choice.labelTr, choice.labelEn),
        confetti: true,
        playSynth: state.soundEnabled,
      });
    } else {
      const loss = Math.min(state.cashTry * 0.08, 45_000);
      settleArenaMiniGame(
        `${t('Küresel Kriz Masası', 'Global Crisis Desk')}: ${t(choice.labelTr, choice.labelEn)}`,
        Math.round(loss),
        0,
        Math.round(choice.rewardXp * 0.4),
        false
      );
      setCrisisResolved(
        t(
          `Ters dalga! -${fmt(Math.round(loss))} stop-loss çalıştı, +${Math.round(choice.rewardXp * 0.4)} XP tecrübe kazanıldı.`,
          `Counter-wave! -${fmt(Math.round(loss))} stopped out, +${Math.round(choice.rewardXp * 0.4)} XP earned.`
        )
      );
    }

    window.setTimeout(() => {
      setCrisisResolved(null);
      setCrisisIdx((i) => i + 1);
    }, 3400);
  };

  return (
    <section className="rounded-2xl border border-[#F5D37A]/25 bg-[#060910] overflow-hidden shadow-2xl">
      {/* =====================================================================
          INTERACTIVE 3D WEBGL VIEWPORT (100% Unobstructed Center + Collapsible Bottom Dock)
          ===================================================================== */}
      <div className="relative h-[430px] sm:h-[490px] w-full overflow-hidden">
        {/* Isolated WebGL Mount Target */}
        {!webglUnavailable ? (
          <div ref={canvasMountRef} className="absolute inset-0 w-full h-full" />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[#0A111F] via-[#060910] to-[#13100A] flex flex-col items-center justify-center p-6 text-center">
            <Globe2 className="w-16 h-16 text-[#FCD535] mb-3 opacity-80" />
            <div className="font-display font-extrabold text-xl text-white">
              {t('Küresel Finans İmparatorluğu Komuta Merkezi', 'Global Financial Empire Command')}
            </div>
            <p className="text-xs text-slate-400 mt-1 max-w-md">
              {t('6 dünya borsasına anlık erişim ve makro kriz masası aktif.', 'Instant access to 6 global exchanges and live macro crisis desk.')}
            </p>
          </div>
        )}

        {/* Minimal Top-Left Executive Brand & Live Empire Spec Strip (Solid dark surface — no backdrop-blur over WebGL) */}
        <div className="pointer-events-none absolute top-4 left-4 right-4 z-10 flex flex-wrap items-start justify-between gap-3">
          <div className="pointer-events-auto rounded-xl bg-[#090D16]/92 border border-white/10 px-3.5 py-2.5">
            <div className="flex items-center gap-2 text-[11px] font-semibold text-[#FCD535]">
              <Globe2 className="w-3.5 h-3.5 shrink-0" />
              <span>{t('3D KÜRESEL FİNANS KOMUTA MERKEZİ', '3D GLOBAL FINANCIAL COMMAND')}</span>
              <span className="text-slate-600" aria-hidden="true">·</span>
              <span className="text-slate-300 font-mono tabular-nums">6 {t('BORSA AĞI', 'EXCHANGES')}</span>
            </div>
            <div className="mt-1 flex flex-wrap items-baseline gap-3">
              <span className="font-mono font-extrabold text-xl sm:text-2xl text-white tabular-nums tracking-tight">
                {fmt(netWorthTry)}
              </span>
              <span className="font-mono text-xs font-bold text-[#0ECB81] tabular-nums">
                +{fmt(dailyPassiveIncomeTry)}/{t('gün', 'd')}
              </span>
            </div>
          </div>

          {/* Quick-Jump Action Pair (Top-Right Compact) */}
          <div className="pointer-events-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('game', { gameTab: 'rush' })}
              className="px-3.5 py-2 rounded-xl gold-gradient text-[#07090D] font-extrabold text-xs inline-flex items-center gap-1.5 shadow-md hover:brightness-105 cursor-pointer transition whitespace-nowrap"
            >
              <Gamepad2 className="w-4 h-4 shrink-0" />
              <span>{t('HFT Pilot Oyna', 'Play HFT Pilot')}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('game', { gameTab: 'skills' })}
              className="px-3 py-2 rounded-xl bg-[#0C121E]/95 hover:bg-[#151E30] border border-purple-500/40 text-purple-300 font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer transition whitespace-nowrap"
            >
              <Crown className="w-3.5 h-3.5 shrink-0" />
              <span>
                {availableSkillPoints > 0
                  ? `${availableSkillPoints} SP`
                  : t('Yetenekler', 'Skills')}
              </span>
            </button>
          </div>
        </div>

        {/* Collapsible Unified Bottom Control Dock (Zero Side-Panel Occlusion!) */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 w-[calc(100%-24px)] max-w-[920px] flex flex-col items-center">
          <button
            type="button"
            onClick={() => setDockCollapsed((c) => !c)}
            className="mb-1.5 px-3 py-1 rounded-t-lg rounded-b-md bg-[#090D16]/95 border border-white/12 text-[11px] font-semibold text-slate-300 hover:text-[#FCD535] inline-flex items-center gap-1 cursor-pointer transition"
          >
            {dockCollapsed ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            <span>
              {dockCollapsed
                ? t('Kontrol Panelini Aç', 'Show Controls')
                : t('3D Görünümü Genişlet', 'Hide Controls')}
            </span>
          </button>

          {!dockCollapsed && (
            <div className="w-full rounded-2xl bg-[#090D16]/94 border border-white/12 p-3 sm:p-3.5 space-y-2.5 shadow-2xl">
              {/* Row 1: 6 Interactive Capital Focus Selectors */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {CAPITAL_HUBS.map((hub) => {
                  const active = hub.id === selectedHubId;
                  const inst = marketMap[hub.symbol];
                  const up = (inst?.change24h ?? 0) >= 0;
                  return (
                    <button
                      key={hub.id}
                      type="button"
                      onClick={() => {
                        setSelectedHubId(hub.id);
                        if (state.soundEnabled) playArcadeChord('step', 3);
                      }}
                      className={`px-2.5 py-1.5 rounded-xl text-left border transition cursor-pointer shrink-0 flex items-center gap-2 ${
                        active
                          ? 'bg-[#172133] border-[#FCD535] text-white'
                          : 'bg-[#0D131F] border-white/[0.07] text-slate-300 hover:border-white/20 hover:text-white'
                      }`}
                    >
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: hub.accent }}
                      />
                      <span className="text-xs font-bold whitespace-nowrap">
                        {hub.id === 'istanbul' ? 'İstanbul HQ' : hub.cityEn.split('·')[0].trim()}
                      </span>
                      {inst && (
                        <span
                          className={`font-mono text-[10px] font-bold tabular-nums ${
                            up ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                          }`}
                        >
                          {formatPct(inst.change24h)}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Row 2: Active Capital Telemetry + 1-Click Direct Execution */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-2 border-t border-white/[0.08]">
                <div className="min-w-0 flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="font-display font-extrabold text-sm text-white">
                    {t(selectedHub.cityTr, selectedHub.cityEn)}
                  </span>
                  <span className="text-xs text-slate-400">
                    {t(selectedHub.roleTr, selectedHub.roleEn)}
                  </span>
                  {selectedMarket && (
                    <span className="font-mono text-xs font-bold text-[#FCD535] tabular-nums inline-flex items-center gap-1">
                      {selectedMarket.symbol}:{' '}
                      {formatInstrumentPrice(
                        selectedMarket.priceTry,
                        selectedMarket,
                        state.currency,
                        state.usdTryRate
                      )}
                      {selectedMarket.change24h >= 0 ? (
                        <TrendingUp className="w-3.5 h-3.5 text-[#0ECB81]" />
                      ) : (
                        <TrendingDown className="w-3.5 h-3.5 text-[#F6465D]" />
                      )}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      selectedHub.id === 'istanbul'
                        ? onNavigate('holding', { holdingTab: 'zncfinance' })
                        : onNavigate('trade', { symbol: selectedHub.symbol, tradeTab: 'terminal' })
                    }
                    className="px-3 py-1.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.15] text-xs font-bold text-white inline-flex items-center gap-1 cursor-pointer transition whitespace-nowrap"
                  >
                    <span>
                      {selectedHub.id === 'istanbul'
                        ? 'ZncFinance HQ'
                        : `${selectedHub.symbol} ${t('İşlem', 'Trade')}`}
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#FCD535]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('game', { gameTab: 'boss' })}
                    className="px-3 py-1.5 rounded-xl bg-[#F472B6]/15 hover:bg-[#F472B6]/25 border border-[#F472B6]/40 text-xs font-bold text-[#F472B6] inline-flex items-center gap-1 cursor-pointer transition whitespace-nowrap"
                  >
                    <Flame className="w-3.5 h-3.5" />
                    <span>{t('Boss Savaşı', 'Boss Raid')}</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* =====================================================================
          LIVE GLOBAL MACRO CRISIS WAR ROOM STRIP (Directly Connected to 3D Globe)
          ===================================================================== */}
      <div className="border-t border-white/[0.08] bg-[#0B101B] px-4 sm:px-5 py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/35 text-[#FCD535] flex items-center justify-center shrink-0">
            <Radar className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-[#FCD535]">
              <span>{t('CANLI MAKRO KRİZ & FIRSAT ODASI', 'LIVE MACRO CRISIS WAR ROOM')}</span>
              <span className="text-slate-600" aria-hidden="true">·</span>
              <span className="text-slate-400 font-normal">
                {t('Karar ver, 3D şok dalgasını tetikle ve anında kazan', 'Act now to trigger 3D liquidity wave & harvest profit')}
              </span>
            </div>
            <div className="text-sm font-extrabold text-white mt-0.5">
              {t(activeCrisis.titleTr, activeCrisis.titleEn)}
            </div>
            <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
              {crisisResolved ?? t(activeCrisis.briefTr, activeCrisis.briefEn)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
          {activeCrisis.choices.map((choice, idx) => (
            <button
              key={choice.id}
              type="button"
              disabled={Boolean(crisisResolved)}
              onClick={() => handleResolveCrisis(choice)}
              className={`px-3.5 py-2.5 rounded-xl text-left border transition cursor-pointer disabled:opacity-50 min-w-[165px] ${
                idx === 0
                  ? 'gold-gradient text-[#07090D] border-transparent font-extrabold shadow-sm hover:brightness-105'
                  : 'bg-[#141D2E] hover:bg-[#1C2740] border-sky-500/35 text-white font-bold'
              }`}
            >
              <div className="text-xs leading-tight flex items-center justify-between gap-1.5">
                <span className="truncate">{t(choice.labelTr, choice.labelEn)}</span>
                {idx === 0 ? <Zap className="w-3.5 h-3.5 shrink-0" /> : <ShieldAlert className="w-3.5 h-3.5 text-sky-400 shrink-0" />}
              </div>
              <div
                className={`text-[10px] font-mono tabular-nums mt-0.5 ${
                  idx === 0 ? 'text-[#07090D]/80 font-bold' : 'text-[#0ECB81]'
                }`}
              >
                +{fmt(choice.rewardTry)} · %{Math.round(choice.winChance * 100)} {t('Başarı', 'Win')}
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
