import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  Anchor,
  ArrowUpRight,
  Building2,
  Coins,
  Cpu,
  Crown,
  Flame,
  Landmark,
  Moon,
  Plane,
  Radio,
  Sparkles,
  Sun,
  Sunrise,
  Wind,
  Zap,
} from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext';
import { APP_IMAGES } from '../data/signalsAndBaskets';
import { GameEngine } from '../hooks/useGameEngine';
import { HoldingSubTab } from '../types';
import { formatMoney } from '../utils/formatters';
import { emitGameJuice, playArcadeChord } from '../utils/gameJuice';

interface EmpireCity3DViewProps {
  engine: GameEngine;
  onSelectHoldingTab?: (tab: HoldingSubTab) => void;
}

type LightingPreset = 'night' | 'sunset' | 'dawn';

interface LandmarkMeta {
  id: string;
  nameTr: string;
  nameEn: string;
  roleTr: string;
  roleEn: string;
  accent: string;
  accentHex: number;
  level: number;
  maxLevel: number;
  hourlyYieldTry: number;
  targetTab: HoldingSubTab;
  pos: [number, number, number];
  camOffset: [number, number, number];
  icon: React.ComponentType<{ className?: string }>;
  image: string;
}

export const EmpireCity3DView: React.FC<EmpireCity3DViewProps> = ({
  engine,
  onSelectHoldingTab,
}) => {
  const { state, netWorthTry, earningsBreakdown, settleArenaMiniGame } = engine;
  const { t } = useAppSettings();

  const mountRef = useRef<HTMLDivElement | null>(null);
  const [selectedId, setSelectedId] = useState<string>('znc_tower');
  const [lighting, setLighting] = useState<LightingPreset>('night');
  const [autoOrbit, setAutoOrbit] = useState<boolean>(true);
  const [collectedMap, setCollectedMap] = useState<Record<string, number>>({});
  const [cameraFocusId, setCameraFocusId] = useState<string | null>(null);

  const lightingRef = useRef<LightingPreset>(lighting);
  const autoOrbitRef = useRef<boolean>(autoOrbit);
  const selectedIdRef = useRef<string>(selectedId);
  const cameraFocusRef = useRef<string | null>(cameraFocusId);

  lightingRef.current = lighting;
  autoOrbitRef.current = autoOrbit;
  selectedIdRef.current = selectedId;
  cameraFocusRef.current = cameraFocusId;

  const ownedCompaniesTotal = useMemo(
    () => Object.values(state.ownedCompanies ?? {}).reduce((a, b) => a + b, 0),
    [state.ownedCompanies]
  );
  const ownedRigsTotal = useMemo(
    () => Object.values(state.ownedMiningRigs ?? {}).reduce((a, b) => a + b, 0),
    [state.ownedMiningRigs]
  );
  const ownedLuxuryTotal = useMemo(
    () => Object.values(state.ownedLuxury ?? {}).reduce((a, b) => a + b, 0),
    [state.ownedLuxury]
  );
  const ownedVenturesTotal = useMemo(
    () => Object.values(state.ownedVentures ?? {}).filter((v) => v.level > 0).length,
    [state.ownedVentures]
  );

  const landmarks = useMemo<LandmarkMeta[]>(() => {
    const zncTier = state.zncFinance?.established ? state.zncFinance.licenseTier : 1;
    const baseDaily = Math.max(45_000, earningsBreakdown.dailyTotalRevenueTry || 90_000);
    return [
      {
        id: 'znc_tower',
        nameTr: 'ZncFinance Borsa Kulesi',
        nameEn: 'ZncFinance Exchange Tower',
        roleTr: 'Holografik Borsa Çemberi & Günlük Komisyon Merkezi',
        roleEn: 'Holographic Ticker Rings & Daily Fee Hub',
        accent: '#FCD535',
        accentHex: 0xfcd535,
        level: zncTier,
        maxLevel: 4,
        hourlyYieldTry: Math.round(
          Math.max(32_000, (earningsBreakdown.zncFinanceDailyTry || 65_000) * 0.25)
        ),
        targetTab: 'zncfinance',
        pos: [0, 0, 0],
        camOffset: [6.8, 5.2, 7.2],
        icon: Building2,
        image: APP_IMAGES.zncHqSkyline,
      },
      {
        id: 'holding_hq',
        nameTr: 'Holding Genel Merkezi',
        nameEn: 'Holding Executive HQ',
        roleTr: `${state.employees.length} Kurumsal Broker & Yönetim Kurulu`,
        roleEn: `${state.employees.length} Institutional Brokers & Board`,
        accent: '#38BDF8',
        accentHex: 0x38bdf8,
        level: Math.min(6, Math.max(1, state.officeLevel)),
        maxLevel: 6,
        hourlyYieldTry: Math.round(baseDaily * 0.16),
        targetTab: 'overview',
        pos: [-4.6, 0, -2.4],
        camOffset: [-9.2, 5.4, 3.8],
        icon: Crown,
        image: APP_IMAGES.holdingBoardroom,
      },
      {
        id: 'gold_vault',
        nameTr: 'Merkez Altın Kasası',
        nameEn: 'Central Bullion Vault',
        roleTr: `Kredi Notu ${state.creditScore} · Hazine & Rezerv`,
        roleEn: `Credit Score ${state.creditScore} · Treasury & Reserves`,
        accent: '#F59E0B',
        accentHex: 0xf59e0b,
        level: Math.min(5, Math.max(1, 1 + state.vaultDeposits.length)),
        maxLevel: 5,
        hourlyYieldTry: Math.round(Math.max(22_000, state.cashTry * 0.004)),
        targetTab: 'banking',
        pos: [4.8, 0, -2.2],
        camOffset: [9.5, 4.8, 3.4],
        icon: Landmark,
        image: APP_IMAGES.bankVault,
      },
      {
        id: 'crypto_dc',
        nameTr: 'Kripto & AI Veri Merkezi',
        nameEn: 'Crypto & AI Data Center',
        roleTr: `${ownedRigsTotal} Aktif Rig · Kuantum Hash Çiftliği`,
        roleEn: `${ownedRigsTotal} Active Rigs · Quantum Hash Farm`,
        accent: '#06B6D4',
        accentHex: 0x06b6d4,
        level: Math.min(6, Math.max(1, 1 + Math.floor(ownedRigsTotal / 2))),
        maxLevel: 6,
        hourlyYieldTry: Math.round(Math.max(24_000, (earningsBreakdown.miningDailyNetTry || 40_000) * 0.3)),
        targetTab: 'operations',
        pos: [-4.4, 0, 3.8],
        camOffset: [-9.0, 4.5, 8.8],
        icon: Cpu,
        image: APP_IMAGES.miningDatacenter,
      },
      {
        id: 'quant_spire',
        nameTr: 'Quant & HFT Uydu Kulesi',
        nameEn: 'Quant & HFT Relay Spire',
        roleTr: `${state.positions.length} Pozisyon · ${state.gridBots.length} Otomatik Bot`,
        roleEn: `${state.positions.length} Positions · ${state.gridBots.length} Auto Bots`,
        accent: '#A855F7',
        accentHex: 0xa855f7,
        level: Math.min(5, Math.max(1, 1 + state.gridBots.length)),
        maxLevel: 5,
        hourlyYieldTry: Math.round(Math.max(26_000, baseDaily * 0.14)),
        targetTab: 'ipo',
        pos: [4.5, 0, 3.5],
        camOffset: [9.2, 5.2, 8.4],
        icon: Radio,
        image: APP_IMAGES.quantDesk,
      },
      {
        id: 'superyacht_marina',
        nameTr: 'Milyarder Yat Marinası',
        nameEn: 'Billionaire Yacht Marina',
        roleTr: `${ownedLuxuryTotal} Lüks Varlık · VIP Yatırımcı Limanı`,
        roleEn: `${ownedLuxuryTotal} Luxury Assets · VIP Investor Pier`,
        accent: '#0ECB81',
        accentHex: 0x0ecb81,
        level: Math.min(5, Math.max(1, 1 + ownedLuxuryTotal)),
        maxLevel: 5,
        hourlyYieldTry: Math.round(Math.max(20_000, ownedLuxuryTotal * 18_000 + 20_000)),
        targetTab: 'companies',
        pos: [0.4, 0, 6.9],
        camOffset: [5.5, 4.2, 12.2],
        icon: Anchor,
        image: APP_IMAGES.superyacht,
      },
      {
        id: 'helipad_jet',
        nameTr: 'VIP Helikopter & Jet Üssü',
        nameEn: 'VIP Helipad & Jet Bay',
        roleTr: 'Anlık Küresel Toplantı & Özel Filo',
        roleEn: 'Instant Global Deals & Private Fleet',
        accent: '#F472B6',
        accentHex: 0xf472b6,
        level: Math.min(5, Math.max(1, state.officeLevel)),
        maxLevel: 5,
        hourlyYieldTry: Math.round(Math.max(18_000, netWorthTry * 0.002)),
        targetTab: 'meetings',
        pos: [-0.2, 0, -5.8],
        camOffset: [-4.5, 5.2, -10.8],
        icon: Plane,
        image: APP_IMAGES.privateJet,
      },
      {
        id: 'energy_park',
        nameTr: 'Yeşil Enerji & Sanayi Parkı',
        nameEn: 'Green Energy & Venture Park',
        roleTr: `${ownedCompaniesTotal} Şirket · ${ownedVenturesTotal} Aktif Girişim`,
        roleEn: `${ownedCompaniesTotal} Firms · ${ownedVenturesTotal} Active Ventures`,
        accent: '#10B981',
        accentHex: 0x10b981,
        level: Math.min(6, Math.max(1, 1 + ownedCompaniesTotal + ownedVenturesTotal)),
        maxLevel: 6,
        hourlyYieldTry: Math.round(Math.max(25_000, (earningsBreakdown.companiesDailyTry || 50_000) * 0.28)),
        targetTab: 'companies',
        pos: [-7.5, 0, 0.8],
        camOffset: [-12.5, 5.2, 5.2],
        icon: Wind,
        image: APP_IMAGES.companyEnergy,
      },
    ];
  }, [
    earningsBreakdown.companiesDailyTry,
    earningsBreakdown.dailyTotalRevenueTry,
    earningsBreakdown.miningDailyNetTry,
    earningsBreakdown.zncFinanceDailyTry,
    netWorthTry,
    ownedCompaniesTotal,
    ownedLuxuryTotal,
    ownedRigsTotal,
    ownedVenturesTotal,
    state.cashTry,
    state.creditScore,
    state.employees.length,
    state.gridBots.length,
    state.officeLevel,
    state.positions.length,
    state.vaultDeposits.length,
    state.zncFinance?.established,
    state.zncFinance?.licenseTier,
  ]);

  const selectedLandmark =
    landmarks.find((l) => l.id === selectedId) ?? landmarks[0];

  const isCooldownActive = (id: string) => {
    const last = collectedMap[id] ?? 0;
    return Date.now() - last < 30_000;
  };

  const handleCollectLandmark = (lm: LandmarkMeta) => {
    if (isCooldownActive(lm.id)) return;
    setCollectedMap((prev) => ({ ...prev, [lm.id]: Date.now() }));
    const bonusTry = lm.hourlyYieldTry;
    settleArenaMiniGame(
      `3D Şehir · ${lm.nameTr}`,
      0,
      bonusTry,
      45 + lm.level * 12,
      true
    );
    playArcadeChord('vault');
    emitGameJuice(
      `+${formatMoney(bonusTry, state.currency, state.usdTryRate, true)}`,
      'cash',
      {
        sublabel: `${t(lm.nameTr, lm.nameEn)} · +${45 + lm.level * 12} XP`,
        confetti: true,
        playSynth: false,
      }
    );
  };

  const handleCollectAllReady = () => {
    const ready = landmarks.filter((l) => !isCooldownActive(l.id));
    if (ready.length === 0) return;
    const totalTry = ready.reduce((sum, l) => sum + l.hourlyYieldTry, 0);
    const totalXp = ready.reduce((sum, l) => sum + 40 + l.level * 10, 0);
    const now = Date.now();
    const nextMap: Record<string, number> = { ...collectedMap };
    ready.forEach((l) => {
      nextMap[l.id] = now;
    });
    setCollectedMap(nextMap);
    settleArenaMiniGame('3D Şehir Toplu Hasat', 0, totalTry, totalXp, true);
    playArcadeChord('victory');
    emitGameJuice(
      `+${formatMoney(totalTry, state.currency, state.usdTryRate, true)}`,
      'levelup',
      {
        sublabel: `${ready.length} ${t('3D Kule Hasat Edildi', '3D Landmarks Harvested')} · +${totalXp} XP`,
        confetti: true,
        playSynth: false,
      }
    );
  };

  // Three.js WebGL Interactive Financial Metropolis Renderer
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = Math.max(300, container.clientWidth);
    const height = Math.max(340, container.clientHeight);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x060a14, 0.024);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 160);
    camera.position.set(13.5, 10.5, 14.5);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 7;
    controls.maxDistance = 30;
    controls.maxPolarAngle = Math.PI * 0.45;
    controls.minPolarAngle = 0.25;
    controls.target.set(0, 1.4, 0);

    // Dynamic Lights (updated smoothly on lighting preset change)
    const ambient = new THREE.AmbientLight(0x8aa4d6, 0.75);
    scene.add(ambient);

    const dirLight = new THREE.DirectionalLight(0xfcd535, 1.9);
    dirLight.position.set(14, 20, 12);
    scene.add(dirLight);

    const rimLight = new THREE.PointLight(0x38bdf8, 2.2, 35);
    rimLight.position.set(-10, 8, 10);
    scene.add(rimLight);

    const goldCoreLight = new THREE.PointLight(0xfcd535, 2.5, 22);
    goldCoreLight.position.set(0, 6.5, 0);
    scene.add(goldCoreLight);

    // Ocean Water Plane with Animated Subtle Shimmer
    const waterGeo = new THREE.PlaneGeometry(110, 110, 36, 36);
    waterGeo.rotateX(-Math.PI / 2);
    const waterMat = new THREE.MeshStandardMaterial({
      color: 0x051829,
      metalness: 0.85,
      roughness: 0.18,
      emissive: 0x031120,
      emissiveIntensity: 0.55,
    });
    const waterMesh = new THREE.Mesh(waterGeo, waterMat);
    waterMesh.position.y = -0.32;
    scene.add(waterMesh);

    // Obsidian Financial Peninsula Platform + Glowing Golden Waterfront Rim
    const islandGeo = new THREE.CylinderGeometry(10.4, 11.2, 0.55, 48);
    const islandMat = new THREE.MeshStandardMaterial({
      color: 0x0c121e,
      metalness: 0.45,
      roughness: 0.52,
    });
    const island = new THREE.Mesh(islandGeo, islandMat);
    island.position.y = -0.05;
    scene.add(island);

    const waterfrontRing = new THREE.Mesh(
      new THREE.TorusGeometry(10.45, 0.08, 12, 72),
      new THREE.MeshBasicMaterial({ color: 0xfcd535, transparent: true, opacity: 0.65 })
    );
    waterfrontRing.rotation.x = Math.PI / 2;
    waterfrontRing.position.y = 0.24;
    scene.add(waterfrontRing);

    // Glowing Street Grid on Peninsula
    const gridHelper = new THREE.GridHelper(18, 18, 0xfcd535, 0x1e293b);
    gridHelper.position.y = 0.23;
    const gridMats = Array.isArray(gridHelper.material)
      ? gridHelper.material
      : [gridHelper.material];
    gridMats.forEach((m) => {
      m.transparent = true;
      m.opacity = 0.26;
    });
    scene.add(gridHelper);

    // Build Procedural Window Texture for Glass Skyscrapers
    const makeWindowTex = (accentHex: string) => {
      const c = document.createElement('canvas');
      c.width = 128;
      c.height = 256;
      const g = c.getContext('2d');
      if (g) {
        g.fillStyle = '#090F1A';
        g.fillRect(0, 0, 128, 256);
        for (let y = 8; y < 250; y += 14) {
          for (let x = 8; x < 120; x += 14) {
            const lit = Math.random() > 0.28;
            g.fillStyle = lit
              ? Math.random() > 0.72
                ? accentHex
                : '#E2E8F0'
              : '#141D2E';
            g.globalAlpha = lit ? 0.82 : 0.45;
            g.fillRect(x, y, 8, 7);
          }
        }
      }
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      return tex;
    };

    // Clickable Building Meshes & Animated Sub-parts
    const clickableMeshes: THREE.Object3D[] = [];
    const ringSpinners: THREE.Object3D[] = [];
    const turbineBlades: THREE.Object3D[] = [];
    const selectionBeacons: Record<string, THREE.Mesh> = {};

    landmarks.forEach((lm) => {
      const group = new THREE.Group();
      group.position.set(lm.pos[0], 0.24, lm.pos[2]);

      // Glowing Ground Pad
      const pad = new THREE.Mesh(
        new THREE.CylinderGeometry(1.55, 1.75, 0.14, 24),
        new THREE.MeshStandardMaterial({
          color: 0x111827,
          metalness: 0.7,
          roughness: 0.3,
        })
      );
      pad.position.y = 0.07;
      pad.userData.landmarkId = lm.id;
      group.add(pad);
      clickableMeshes.push(pad);

      // Selection Halo Ring around each landmark
      const beaconRing = new THREE.Mesh(
        new THREE.TorusGeometry(1.68, 0.06, 10, 36),
        new THREE.MeshBasicMaterial({
          color: lm.accentHex,
          transparent: true,
          opacity: 0.55,
        })
      );
      beaconRing.rotation.x = Math.PI / 2;
      beaconRing.position.y = 0.18;
      group.add(beaconRing);
      selectionBeacons[lm.id] = beaconRing;

      const winTex = makeWindowTex(lm.accent);
      const glassMat = new THREE.MeshStandardMaterial({
        color: 0x162236,
        map: winTex,
        emissive: lm.accentHex,
        emissiveMap: winTex,
        emissiveIntensity: 0.55,
        metalness: 0.82,
        roughness: 0.18,
      });
      const goldTrimMat = new THREE.MeshStandardMaterial({
        color: lm.accentHex,
        metalness: 0.9,
        roughness: 0.2,
        emissive: lm.accentHex,
        emissiveIntensity: 0.35,
      });

      if (lm.id === 'znc_tower') {
        const h = 4.6 + lm.level * 0.72;
        const mainTower = new THREE.Mesh(new THREE.BoxGeometry(1.75, h, 1.75), glassMat);
        mainTower.position.y = h / 2 + 0.12;
        mainTower.userData.landmarkId = lm.id;
        group.add(mainTower);
        clickableMeshes.push(mainTower);

        // Stepped golden crown + antenna spire
        const crown = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.65, 1.2), goldTrimMat);
        crown.position.y = h + 0.42;
        group.add(crown);

        const spire = new THREE.Mesh(new THREE.ConeGeometry(0.14, 1.8, 12), goldTrimMat);
        spire.position.y = h + 1.55;
        group.add(spire);

        // 2 Orbiting Holographic Stock Ticker Rings
        for (let rIdx = 0; rIdx < 2; rIdx++) {
          const holoRing = new THREE.Mesh(
            new THREE.TorusGeometry(1.85 + rIdx * 0.45, 0.045, 12, 48),
            new THREE.MeshBasicMaterial({
              color: 0xfcd535,
              transparent: true,
              opacity: 0.78 - rIdx * 0.18,
            })
          );
          holoRing.rotation.x = Math.PI / 2 + (rIdx === 0 ? 0.14 : -0.14);
          holoRing.position.y = h * (0.58 + rIdx * 0.22);
          group.add(holoRing);
          ringSpinners.push(holoRing);
        }
      } else if (lm.id === 'holding_hq') {
        const h = 3.2 + lm.level * 0.45;
        const b1 = new THREE.Mesh(new THREE.BoxGeometry(1.5, h, 1.3), glassMat);
        b1.position.set(-0.35, h / 2 + 0.12, 0);
        b1.userData.landmarkId = lm.id;
        group.add(b1);
        clickableMeshes.push(b1);

        const b2 = new THREE.Mesh(new THREE.BoxGeometry(1.1, h * 0.72, 1.1), glassMat);
        b2.position.set(0.65, (h * 0.72) / 2 + 0.12, 0.2);
        b2.userData.landmarkId = lm.id;
        group.add(b2);
        clickableMeshes.push(b2);

        const cap = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.16, 1.38), goldTrimMat);
        cap.position.set(-0.35, h + 0.18, 0);
        group.add(cap);
      } else if (lm.id === 'gold_vault') {
        const domeBase = new THREE.Mesh(
          new THREE.CylinderGeometry(1.25, 1.4, 1.45, 12),
          glassMat
        );
        domeBase.position.y = 0.85;
        domeBase.userData.landmarkId = lm.id;
        group.add(domeBase);
        clickableMeshes.push(domeBase);

        const goldDome = new THREE.Mesh(
          new THREE.SphereGeometry(1.15, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2),
          goldTrimMat
        );
        goldDome.position.y = 1.56;
        goldDome.userData.landmarkId = lm.id;
        group.add(goldDome);
        clickableMeshes.push(goldDome);
      } else if (lm.id === 'crypto_dc') {
        for (let i = -1; i <= 1; i++) {
          const rackH = 1.9 + lm.level * 0.28 + (i === 0 ? 0.6 : 0);
          const rack = new THREE.Mesh(new THREE.BoxGeometry(0.68, rackH, 1.35), glassMat);
          rack.position.set(i * 0.85, rackH / 2 + 0.12, 0);
          rack.userData.landmarkId = lm.id;
          group.add(rack);
          clickableMeshes.push(rack);
        }
        const holo = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.45, 0),
          goldTrimMat
        );
        holo.position.y = 3.2 + lm.level * 0.2;
        group.add(holo);
        ringSpinners.push(holo);
      } else if (lm.id === 'quant_spire') {
        const h = 2.8 + lm.level * 0.4;
        const body = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 1.05, h, 8), glassMat);
        body.position.y = h / 2 + 0.12;
        body.userData.landmarkId = lm.id;
        group.add(body);
        clickableMeshes.push(body);

        const dish = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.08, 10, 28), goldTrimMat);
        dish.position.y = h + 0.45;
        dish.rotation.x = Math.PI / 3;
        group.add(dish);
        ringSpinners.push(dish);
      } else if (lm.id === 'superyacht_marina') {
        // Marina Pier + Sleek 3D Superyacht on the Turquoise Water
        const pier = new THREE.Mesh(
          new THREE.BoxGeometry(2.6, 0.2, 0.7),
          new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 })
        );
        pier.position.set(0, 0.1, -0.6);
        group.add(pier);

        const hull = new THREE.Mesh(
          new THREE.BoxGeometry(2.5, 0.42, 0.9),
          new THREE.MeshStandardMaterial({
            color: 0xf8fafc,
            metalness: 0.5,
            roughness: 0.22,
          })
        );
        hull.position.set(0, 0.12, 0.75);
        hull.userData.landmarkId = lm.id;
        group.add(hull);
        clickableMeshes.push(hull);

        const deck = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.35, 0.65), goldTrimMat);
        deck.position.set(-0.2, 0.46, 0.75);
        deck.userData.landmarkId = lm.id;
        group.add(deck);
        clickableMeshes.push(deck);
      } else if (lm.id === 'helipad_jet') {
        const hPad = new THREE.Mesh(
          new THREE.CylinderGeometry(1.4, 1.4, 0.22, 32),
          new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6, roughness: 0.3 })
        );
        hPad.position.y = 0.22;
        hPad.userData.landmarkId = lm.id;
        group.add(hPad);
        clickableMeshes.push(hPad);

        const jetBody = new THREE.Mesh(new THREE.ConeGeometry(0.32, 2.0, 12), goldTrimMat);
        jetBody.rotation.x = Math.PI / 2;
        jetBody.position.set(0, 0.62, 0);
        jetBody.userData.landmarkId = lm.id;
        group.add(jetBody);
        clickableMeshes.push(jetBody);

        const wings = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.08, 0.45), glassMat);
        wings.position.set(0, 0.56, 0.15);
        group.add(wings);
      } else {
        // Green Energy Wind Turbines & Solar Complex
        for (let tIdx = -1; tIdx <= 1; tIdx += 2) {
          const mast = new THREE.Mesh(
            new THREE.CylinderGeometry(0.08, 0.14, 3.0, 10),
            new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.6, roughness: 0.3 })
          );
          mast.position.set(tIdx * 0.75, 1.6, 0);
          mast.userData.landmarkId = lm.id;
          group.add(mast);
          clickableMeshes.push(mast);

          const hub = new THREE.Group();
          hub.position.set(tIdx * 0.75, 3.05, 0.15);
          for (let b = 0; b < 3; b++) {
            const blade = new THREE.Mesh(
              new THREE.BoxGeometry(0.11, 0.95, 0.04),
              goldTrimMat
            );
            blade.position.y = 0.45;
            const pivot = new THREE.Group();
            pivot.rotation.z = (b * Math.PI * 2) / 3;
            pivot.add(blade);
            hub.add(pivot);
          }
          group.add(hub);
          turbineBlades.push(hub);
        }
      }

      scene.add(group);
    });

    // Ambient Skyline Filler Skyscrapers for Rich Metropolis Density
    const fillerPositions: [number, number, number][] = [
      [-2.3, 2.4, -3.4],
      [2.5, 2.8, -3.8],
      [-6.8, 1.9, -2.9],
      [7.1, 2.2, 0.4],
      [2.4, 2.1, 4.9],
      [-2.1, 2.3, 5.2],
      [6.4, 1.8, -4.4],
      [-6.2, 2.1, 4.9],
    ];
    const fillerTex = makeWindowTex('#94A3B8');
    const fillerMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      map: fillerTex,
      emissive: 0x38bdf8,
      emissiveMap: fillerTex,
      emissiveIntensity: 0.25,
      metalness: 0.78,
      roughness: 0.25,
    });
    fillerPositions.forEach(([fx, fh, fz]) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(1.0, fh, 1.0), fillerMat);
      m.position.set(fx, fh / 2 + 0.22, fz);
      scene.add(m);
    });

    // Orbiting Executive VIP Helicopter
    const heliGroup = new THREE.Group();
    const heliBody = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 14, 10),
      new THREE.MeshStandardMaterial({
        color: 0xfcd535,
        metalness: 0.85,
        roughness: 0.2,
        emissive: 0xfcd535,
        emissiveIntensity: 0.45,
      })
    );
    heliBody.scale.set(1.5, 0.8, 0.9);
    heliGroup.add(heliBody);
    const heliRotor = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 0.03, 0.08),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    heliRotor.position.y = 0.28;
    heliGroup.add(heliRotor);
    scene.add(heliGroup);

    // Floating Golden Wealth Particles Rising Over the Financial District
    const particleCount = 120;
    const pPositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 1.5 + Math.random() * 8.5;
      pPositions[i * 3] = Math.cos(angle) * radius;
      pPositions[i * 3 + 1] = 0.8 + Math.random() * 8.5;
      pPositions[i * 3 + 2] = Math.sin(angle) * radius;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0xfcd535,
      size: 0.14,
      transparent: true,
      opacity: 0.72,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    // Interactive Click Raycaster
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };
    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0) {
        const hitId = hits[0].object.userData.landmarkId as string | undefined;
        if (hitId) {
          setSelectedId(hitId);
          setCameraFocusId(hitId);
          playArcadeChord('click');
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      if (!container) return;
      const w = Math.max(300, container.clientWidth);
      const h = Math.max(340, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObs = new ResizeObserver(onResize);
    resizeObs.observe(container);

    const targetCamPos = new THREE.Vector3();
    const targetLookAt = new THREE.Vector3();
    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const tSec = clock.getElapsedTime();

      // Apply Lighting Preset Smoothly
      const mode = lightingRef.current;
      if (mode === 'sunset') {
        dirLight.color.setHex(0xff8c42);
        dirLight.intensity = 2.4;
        ambient.color.setHex(0x8e5d7a);
        rimLight.color.setHex(0xfcd535);
        (scene.fog as THREE.FogExp2).color.setHex(0x160c14);
        waterMat.color.setHex(0x14172b);
      } else if (mode === 'dawn') {
        dirLight.color.setHex(0x93c5fd);
        dirLight.intensity = 2.1;
        ambient.color.setHex(0x94a3b8);
        rimLight.color.setHex(0x0ecb81);
        (scene.fog as THREE.FogExp2).color.setHex(0x0b1526);
        waterMat.color.setHex(0x09243b);
      } else {
        dirLight.color.setHex(0xfcd535);
        dirLight.intensity = 1.85;
        ambient.color.setHex(0x7c97c7);
        rimLight.color.setHex(0x38bdf8);
        (scene.fog as THREE.FogExp2).color.setHex(0x060a14);
        waterMat.color.setHex(0x051829);
      }

      // Spin Holographic Ticker Rings & Wind Turbines
      ringSpinners.forEach((obj, idx) => {
        obj.rotation.z = tSec * (idx % 2 === 0 ? 0.55 : -0.42);
        obj.rotation.y = tSec * 0.35;
      });
      turbineBlades.forEach((hub) => {
        hub.rotation.z = -tSec * 2.2;
      });

      // Orbit Executive Helicopter
      const heliAngle = tSec * 0.42;
      heliGroup.position.set(
        Math.cos(heliAngle) * 6.2,
        6.2 + Math.sin(tSec * 1.4) * 0.35,
        Math.sin(heliAngle) * 6.2
      );
      heliGroup.rotation.y = -heliAngle;
      heliRotor.rotation.y = tSec * 18;

      // Animate Floating Wealth Particles
      const posAttr = pGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < particleCount; i++) {
        let py = posAttr.getY(i) + 0.014;
        if (py > 9.5) py = 0.7;
        posAttr.setY(i, py);
      }
      posAttr.needsUpdate = true;

      // Highlight Selected Landmark Beacon
      Object.entries(selectionBeacons).forEach(([id, ring]) => {
        const isSel = id === selectedIdRef.current;
        const scale = isSel ? 1.12 + Math.sin(tSec * 4.5) * 0.08 : 1;
        ring.scale.set(scale, scale, 1);
        (ring.material as THREE.MeshBasicMaterial).opacity = isSel ? 0.95 : 0.32;
      });

      // Smooth Camera Focus or Auto-Orbit
      if (cameraFocusRef.current) {
        const focusLm = landmarks.find((l) => l.id === cameraFocusRef.current);
        if (focusLm) {
          targetCamPos.set(...focusLm.camOffset);
          targetLookAt.set(focusLm.pos[0], 1.6, focusLm.pos[2]);
          camera.position.lerp(targetCamPos, 0.06);
          controls.target.lerp(targetLookAt, 0.08);
          if (camera.position.distanceTo(targetCamPos) < 0.25) {
            setCameraFocusId(null);
          }
        }
      } else {
        controls.autoRotate = autoOrbitRef.current;
        controls.autoRotateSpeed = 0.75;
      }

      controls.update();
      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObs.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }, [landmarks]);

  const readyCount = landmarks.filter((l) => !isCooldownActive(l.id)).length;
  const totalReadyTry = landmarks
    .filter((l) => !isCooldownActive(l.id))
    .reduce((sum, l) => sum + l.hourlyYieldTry, 0);

  return (
    <div className="space-y-4 animate-page-enter">
      {/* 3D Interactive Metropolis Stage */}
      <section className="relative rounded-3xl overflow-hidden border border-[#FCD535]/35 bg-[#060A14] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.85)]">
        {/* Top Floating Controls Header */}
        <div className="relative z-10 px-4 sm:px-5 py-3.5 border-b border-white/10 bg-[#070B14]/88 backdrop-blur-md flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-10 h-10 rounded-2xl gold-gradient text-[#07090D] flex items-center justify-center shrink-0 shadow-[0_0_20px_rgba(252,213,53,0.45)]">
              <Building2 className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <div className="text-[10px] font-mono font-extrabold uppercase tracking-widest text-[#FCD535]">
                {t('3D WEBGL İMPARATORLUK METROPOLÜ', '3D WEBGL EMPIRE METROPOLIS')}
              </div>
              <h2 className="font-display font-black text-base sm:text-lg text-white truncate">
                {state.holdingName} · {t('İnteraktif Finans Yarımadası', 'Interactive Financial Peninsula')}
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Lighting Mode Switcher */}
            <div className="flex items-center p-1 rounded-xl bg-[#0C121F] border border-white/10">
              {(
                [
                  { id: 'night', icon: Moon, label: t('Gece', 'Night') },
                  { id: 'sunset', icon: Sunrise, label: t('Gün Batımı', 'Sunset') },
                  { id: 'dawn', icon: Sun, label: t('Şafak', 'Dawn') },
                ] as const
              ).map((preset) => {
                const PIcon = preset.icon;
                const active = lighting === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setLighting(preset.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-all ${
                      active
                        ? 'gold-gradient text-[#07090D]'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    <PIcon className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">{preset.label}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setAutoOrbit((v) => !v)}
              className={`px-3 py-2 rounded-xl text-[11px] font-bold border cursor-pointer transition-colors ${
                autoOrbit
                  ? 'bg-[#38BDF8]/15 border-[#38BDF8]/45 text-[#38BDF8]'
                  : 'bg-[#101624] border-white/12 text-slate-300'
              }`}
            >
              {autoOrbit ? t('360° Tur: Açık', '360° Orbit: On') : t('360° Tur: Kapalı', 'Orbit: Off')}
            </button>

            <button
              type="button"
              onClick={handleCollectAllReady}
              disabled={readyCount === 0}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition-all ${
                readyCount > 0
                  ? 'gold-gradient text-[#07090D] shadow-[0_0_22px_rgba(252,213,53,0.45)] hover:brightness-105'
                  : 'bg-[#141A26] border border-white/10 text-slate-500 cursor-not-allowed'
              }`}
            >
              <Coins className="w-4 h-4" />
              <span>
                {readyCount > 0
                  ? `${t('Tümünü Topla', 'Harvest All')} (+${formatMoney(
                      totalReadyTry,
                      state.currency,
                      state.usdTryRate,
                      true
                    )})`
                  : t('Hasat Yenileniyor', 'Recharging')}
              </span>
            </button>
          </div>
        </div>

        {/* 3D Canvas Viewport + Selected Landmark Floating Inspector */}
        <div className="relative h-[400px] sm:h-[460px] w-full">
          <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

          {/* Floating Instruction Pill Top-Left */}
          <div className="pointer-events-none absolute top-3 left-3 px-3 py-1.5 rounded-xl bg-[#070B14]/80 backdrop-blur-md border border-white/12 text-[11px] text-slate-200 flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-[#FCD535]" />
            <span>
              {t(
                'Sürükle, yakınlaştır ve herhangi bir 3D binaya tıklayıp gelir topla',
                'Drag, zoom & click any 3D building to inspect and harvest cash'
              )}
            </span>
          </div>

          {/* Floating Selected Landmark Inspector Card Bottom-Left */}
          <div className="absolute bottom-3 left-3 right-3 sm:right-auto sm:w-[370px] rounded-2xl overflow-hidden border border-[#FCD535]/45 bg-[#080D17]/92 backdrop-blur-xl shadow-2xl">
            <div className="relative p-3.5">
              <img
                src={selectedLandmark.image}
                alt={t(selectedLandmark.nameTr, selectedLandmark.nameEn)}
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover opacity-25"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#070B13]/95 via-[#0B101D]/88 to-[#070B13]/80" />

              <div className="relative z-10 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div
                      className="text-[10px] font-mono font-extrabold uppercase"
                      style={{ color: selectedLandmark.accent }}
                    >
                      {t(`SEVİYE ${selectedLandmark.level}/${selectedLandmark.maxLevel}`, `LEVEL ${selectedLandmark.level}/${selectedLandmark.maxLevel}`)}
                    </div>
                    <h3 className="font-display font-extrabold text-sm sm:text-base text-white truncate">
                      {t(selectedLandmark.nameTr, selectedLandmark.nameEn)}
                    </h3>
                    <p className="text-[11px] text-slate-300 truncate">
                      {t(selectedLandmark.roleTr, selectedLandmark.roleEn)}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-[10px] text-slate-400">{t('Hasat Geliri', 'Yield')}</div>
                    <div className="font-mono font-extrabold text-sm text-[#0ECB81] tabular-nums">
                      +{formatMoney(selectedLandmark.hourlyYieldTry, state.currency, state.usdTryRate, true)}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCollectLandmark(selectedLandmark)}
                    disabled={isCooldownActive(selectedLandmark.id)}
                    className={`flex-1 py-2 px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                      !isCooldownActive(selectedLandmark.id)
                        ? 'gold-gradient text-[#07090D]'
                        : 'bg-white/10 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    <Zap className="w-3.5 h-3.5" />
                    <span>
                      {!isCooldownActive(selectedLandmark.id)
                        ? t('Geliri Topla', 'Collect Yield')
                        : t('30sn Bekle', '30s Cooldown')}
                    </span>
                  </button>

                  {onSelectHoldingTab && (
                    <button
                      type="button"
                      onClick={() => onSelectHoldingTab(selectedLandmark.targetTab)}
                      className="py-2 px-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold text-white flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <span>{t('Yönet', 'Manage')}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8 Clickable Illustrated Landmark Quick-Jump Banner Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {landmarks.map((lm) => {
          const Icon = lm.icon;
          const active = lm.id === selectedId;
          const ready = !isCooldownActive(lm.id);
          return (
            <button
              key={lm.id}
              type="button"
              onClick={() => {
                setSelectedId(lm.id);
                setCameraFocusId(lm.id);
                playArcadeChord('click');
              }}
              className={`banner-card-fx group relative h-[98px] rounded-2xl overflow-hidden text-left p-3 flex flex-col justify-between cursor-pointer border ${
                active
                  ? 'border-[#FCD535]/85 shadow-[0_10px_24px_-10px_rgba(252,213,53,0.45)]'
                  : 'border-white/12 hover:border-[#FCD535]/50'
              }`}
            >
              <img
                src={lm.image}
                alt={t(lm.nameTr, lm.nameEn)}
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover opacity-42 group-hover:opacity-62 group-hover:scale-108 transition-all duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#05080F]/96 via-[#0A101D]/76 to-[#080C15]/40" />

              <div className="relative z-10 flex items-center justify-between gap-1.5">
                <span
                  className="w-7 h-7 rounded-lg bg-[#0A0F1A]/88 border flex items-center justify-center shrink-0"
                  style={{ borderColor: `${lm.accent}55`, color: lm.accent }}
                >
                  <Icon className="w-3.5 h-3.5" />
                </span>
                <span
                  className={`px-1.5 py-0.5 rounded text-[9.5px] font-mono font-extrabold ${
                    ready
                      ? 'bg-[#0ECB81]/20 border border-[#0ECB81]/50 text-[#0ECB81]'
                      : 'bg-white/10 text-slate-400'
                  }`}
                >
                  {ready ? t('HAZIR', 'READY') : `L${lm.level}`}
                </span>
              </div>

              <div className="relative z-10 min-w-0">
                <div className="font-display font-extrabold text-xs text-white group-hover:text-[#FCD535] truncate">
                  {t(lm.nameTr, lm.nameEn)}
                </div>
                <div className="font-mono text-[10px] font-bold text-[#0ECB81] tabular-nums">
                  +{formatMoney(lm.hourlyYieldTry, state.currency, state.usdTryRate, true)}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
