import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import type { CityId } from '../types';
import { getCityConfig } from '../data/cities';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { IconMapPin, IconPlay, IconRefresh } from './Icons';

type BeatIndex = 1 | 2 | 3 | 4 | 5;
type HotspotKey = 'tray' | 'coin' | 'clothing' | 'school' | null;

interface FoodBridgeScene3DProps {
  selectedCity: CityId;
  onLaunchStory: () => void;
  launchButtonRef?: React.RefObject<HTMLButtonElement | null>;
}

const BEAT_SHORT: Record<BeatIndex, string> = {
  1: 'Surplus',
  2: 'Listed',
  3: 'Matched',
  4: 'Confirmed',
  5: 'Impact',
};

/**
 * First-viewport interactive Three.js 3D Community-Sharing & Food-Rescue Diorama.
 * Visible immediately on homepage load with gentle GPU-light motion:
 * - Donor kitchen/canteen counter with covered stainless bulk catering trays
 * - Subtle closed waste bin with a green redirect arc lifting away from waste
 * - Reusable covered steel catering tray, contribution coin, folded clothing bundle,
 *   and school learning kit gliding softly along the arc toward a community hub
 * Zero floating vegetables, zero tiffin boxes, zero food-delivery parcel imagery.
 * Pointer tilt updates DOM styles directly via rAF (zero React re-renders).
 */
export const FoodBridgeScene3D: React.FC<FoodBridgeScene3DProps> = ({
  selectedCity,
  onLaunchStory,
  launchButtonRef,
}) => {
  const cityConfig = getCityConfig(selectedCity);
  const route = cityConfig.storyRoute;
  const shellRef = useRef<HTMLDivElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();

  const [webglFailed, setWebglFailed] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [canHover, setCanHover] = useState(false);
  const [activeBeat, setActiveBeat] = useState<BeatIndex>(3);
  const [hotspot, setHotspot] = useState<HotspotKey>(null);

  const onLaunchRef = useRef(onLaunchStory);
  useEffect(() => {
    onLaunchRef.current = onLaunchStory;
  }, [onLaunchStory]);

  const activeBeatRef = useRef<BeatIndex>(3);
  useEffect(() => {
    activeBeatRef.current = activeBeat;
  }, [activeBeat]);

  const hoveredRef = useRef(false);
  useEffect(() => {
    hoveredRef.current = hovered;
  }, [hovered]);

  const hotspotRef = useRef<HotspotKey>(null);
  useEffect(() => {
    hotspotRef.current = hotspot;
  }, [hotspot]);

  const tiltRafRef = useRef<number | null>(null);
  useEffect(() => {
    return () => {
      if (tiltRafRef.current) cancelAnimationFrame(tiltRafRef.current);
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const sync = () => setCanHover(mq.matches);
    sync();
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, []);

  const beatCopy = useMemo(() => {
    switch (activeBeat) {
      case 1:
        return `${route.sourceType} has safe surplus food near closing time.`;
      case 2:
        return `Donor lists ${route.sampleServings} portions, type, area & pickup deadline.`;
      case 3:
        return `Nearby ${route.toLabel} (${route.toArea}) matches food & community kits.`;
      case 4:
        return `Pickup arranged and confirmed with a demo code (no real SMS).`;
      case 5:
        return `Demo record updated: +${route.sampleServings} portions (~${route.sampleWeightKg} kg) rescued.`;
    }
  }, [activeBeat, route]);

  const hotspotDetail = useMemo(() => {
    if (hotspot === 'tray') {
      return {
        title: `Surplus-food tray · ${route.sampleCode} (demo)`,
        body: `${route.fromLabel} (${route.fromArea}) → ${route.toLabel} · ${route.pickupWindowLabel}`,
      };
    }
    if (hotspot === 'coin') {
      return {
        title: `Contribution coin · Demo sponsorship`,
        body: `Preview sponsoring a community meal or flexible support in ${cityConfig.label} — no real payment collected.`,
      };
    }
    if (hotspot === 'clothing') {
      return {
        title: `Clothing & toy bundle · Item drive (demo)`,
        body: `Clean, gently used apparel & safe toys redirected to ${route.toArea} families — sample campaign only.`,
      };
    }
    if (hotspot === 'school') {
      return {
        title: `School learning kit · Item drive (demo)`,
        body: `Notebooks, pencils & geometry boxes shared with community learning rooms in ${cityConfig.label}.`,
      };
    }
    return null;
  }, [hotspot, route, cityConfig.label]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = container.clientWidth || 560;
    const height = container.clientHeight || 420;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;

    const canvas = renderer.domElement;
    canvas.className = 'hero-scene-canvas';
    canvas.setAttribute(
      'aria-label',
      `3D community sharing illustration for ${cityConfig.label}: covered surplus-food tray, contribution coin, folded clothing bundle, and school learning kit moving gently toward a community hub. Click to expand full-screen story.`
    );
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, 5.05, 11.9);
    camera.lookAt(0, 0.22, 0);

    // Warm, calm studio lighting
    scene.add(new THREE.HemisphereLight(0xfffaf0, 0xc3d9b1, 1.24));

    const keyLight = new THREE.DirectionalLight(0xfff3de, 1.62);
    keyLight.position.set(5.5, 9.5, 6.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 25;
    const d = 6;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xaef06c, 0.62);
    rimLight.position.set(-6, 4.5, -5);
    scene.add(rimLight);

    const root = new THREE.Group();
    root.rotation.y = -0.14;
    scene.add(root);

    const mat = (color: number, roughness = 0.68, metalness = 0.04) =>
      new THREE.MeshStandardMaterial({ color, roughness, metalness });

    const creamMat = mat(0xfaf4e8, 0.78);
    const sageBaseMat = mat(0xd8e6c8, 0.85);
    const earthMat = mat(0xc4b396, 0.9);
    const forestMat = mat(0x133a2b, 0.65);
    const forestLightMat = mat(0x27634f, 0.68);
    const limeMat = mat(0x88cf42, 0.48);
    const limeGlowMat = new THREE.MeshStandardMaterial({
      color: 0x9de650,
      emissive: 0x6ec028,
      emissiveIntensity: 0.42,
      roughness: 0.35,
    });
    const limeHaloMat = new THREE.MeshBasicMaterial({
      color: 0x9be550,
      transparent: true,
      opacity: 0.2,
    });
    const orangeMat = mat(0xe87a3a, 0.55);
    const steelMat = mat(0xd4dde0, 0.32, 0.62);
    const steelDarkMat = mat(0x7c8e94, 0.45, 0.52);
    const binMat = mat(0x526066, 0.78, 0.12);
    const binLidMat = mat(0x3b464b, 0.75, 0.15);
    const woodMat = mat(0xba8854, 0.76);
    const glassLidMat = new THREE.MeshStandardMaterial({
      color: 0xeef8f2,
      roughness: 0.22,
      metalness: 0.15,
      transparent: true,
      opacity: 0.78,
    });
    const warmWindowMat = new THREE.MeshStandardMaterial({
      color: 0xffd27a,
      emissive: 0xffa83c,
      emissiveIntensity: 0.56,
      roughness: 0.35,
    });

    // Helper: Build a covered stainless bulk catering tray (reusable food-safe container)
    const buildCateringTray = (scale = 1) => {
      const tray = new THREE.Group();
      // Stainless base pan
      const pan = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.22, 0.62), steelMat);
      pan.castShadow = true;
      tray.add(pan);
      // Lipped flange rim
      const rim = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.045, 0.7), steelDarkMat);
      rim.position.y = 0.1;
      tray.add(rim);
      // Domed food-safe reusable cover lid
      const lid = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.12, 0.64), glassLidMat);
      lid.position.y = 0.18;
      tray.add(lid);
      // Lid handle bar
      const topHandle = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.045, 0.06), forestMat);
      topHandle.position.y = 0.265;
      tray.add(topHandle);
      // Twin side grip handles
      const sideHGeo = new THREE.BoxGeometry(0.06, 0.05, 0.28);
      const handleL = new THREE.Mesh(sideHGeo, forestMat);
      handleL.position.set(-0.51, 0.04, 0);
      tray.add(handleL);
      const handleR = handleL.clone();
      handleR.position.x = 0.51;
      tray.add(handleR);
      // Subtle green food-safe seal strip on front edge
      const seal = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.065, 0.03), limeGlowMat);
      seal.position.set(0, 0.03, 0.32);
      tray.add(seal);

      tray.scale.setScalar(scale);
      return tray;
    };

    const goldCoinMat = new THREE.MeshStandardMaterial({
      color: 0xeeb238,
      roughness: 0.28,
      metalness: 0.58,
      emissive: 0xc97b14,
      emissiveIntensity: 0.14,
    });
    const tealBookMat = mat(0x1f6b73, 0.62);
    const terracottaMat = mat(0xd87b52, 0.72);
    const sageClothMat = mat(0x7ca68c, 0.78);
    const pencilYellowMat = mat(0xf0b844, 0.52);

    // Helper: Contribution coin (demo meal/flexible support)
    const buildCoin = (scale = 1) => {
      const group = new THREE.Group();
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.09, 28), goldCoinMat);
      disc.rotation.x = Math.PI / 2;
      disc.castShadow = true;
      group.add(disc);
      const inner = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.025, 10, 24), creamMat);
      inner.position.z = 0.048;
      group.add(inner);
      const innerBack = inner.clone();
      innerBack.position.z = -0.048;
      group.add(innerBack);
      const emblem = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.11, 16), orangeMat);
      emblem.rotation.x = Math.PI / 2;
      group.add(emblem);
      group.scale.setScalar(scale);
      return group;
    };

    // Helper: Folded clothing bundle tied with cream strap (item drive)
    const buildClothingBundle = (scale = 1) => {
      const group = new THREE.Group();
      const b1 = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.16, 0.44), sageClothMat);
      b1.position.y = -0.14;
      b1.castShadow = true;
      group.add(b1);
      const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.15, 0.42), terracottaMat);
      b2.position.y = 0.01;
      b2.castShadow = true;
      group.add(b2);
      const b3 = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.13, 0.38), limeMat);
      b3.position.y = 0.15;
      b3.castShadow = true;
      group.add(b3);
      // Cream cloth tie ribbon + tag
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.46, 0.47), creamMat);
      strap.position.y = 0.0;
      group.add(strap);
      const knot = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), creamMat);
      knot.position.y = 0.25;
      group.add(knot);
      group.scale.setScalar(scale);
      return group;
    };

    // Helper: School learning kit (notebook + spine + angled pencil)
    const buildSchoolKit = (scale = 1) => {
      const group = new THREE.Group();
      const cover = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.62, 0.12), tealBookMat);
      cover.castShadow = true;
      group.add(cover);
      const pages = new THREE.Mesh(new THREE.BoxGeometry(0.47, 0.57, 0.09), creamMat);
      pages.position.x = 0.03;
      group.add(pages);
      const spine = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.625, 0.135), limeMat);
      spine.position.x = -0.22;
      group.add(spine);
      // Small orange band across cover
      const band = new THREE.Mesh(new THREE.BoxGeometry(0.535, 0.09, 0.13), orangeMat);
      band.position.y = -0.08;
      group.add(band);
      // Pencil tucked at angle
      const pencil = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.68, 10), pencilYellowMat);
      pencil.position.set(0.18, 0.08, 0.11);
      pencil.rotation.z = -0.38;
      group.add(pencil);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.1, 10), woodMat);
      tip.position.set(0.31, 0.4, 0.11);
      tip.rotation.z = -0.38;
      group.add(tip);
      group.scale.setScalar(scale);
      return group;
    };

    // Floating Diorama Island Base
    const islandTop = new THREE.Mesh(
      new THREE.CylinderGeometry(4.45, 4.65, 0.46, 52),
      sageBaseMat
    );
    islandTop.scale.set(1.24, 1, 0.68);
    islandTop.position.y = -0.24;
    islandTop.receiveShadow = true;
    root.add(islandTop);

    const islandRim = new THREE.Mesh(
      new THREE.CylinderGeometry(4.52, 3.72, 0.5, 52),
      earthMat
    );
    islandRim.scale.set(1.24, 1, 0.68);
    islandRim.position.y = -0.7;
    root.add(islandRim);

    const pathCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-2.6, 0.04, 0.32),
      new THREE.Vector3(0, 0.04, -0.52),
      new THREE.Vector3(2.6, 0.04, 0.32)
    );
    const groundPath = new THREE.Mesh(
      new THREE.TubeGeometry(pathCurve, 32, 0.27, 8, false),
      creamMat
    );
    groundPath.scale.y = 0.14;
    groundPath.receiveShadow = true;
    root.add(groundPath);

    // Subtle Left Hub: Donor Canteen / Café Kitchen + Buffet Pass Counter
    const donorGroup = new THREE.Group();
    donorGroup.position.set(-2.78, 0, 0.08);
    root.add(donorGroup);

    const donorPad = new THREE.Mesh(new THREE.CylinderGeometry(1.26, 1.32, 0.14, 32), creamMat);
    donorPad.position.y = 0.07;
    donorPad.receiveShadow = true;
    donorGroup.add(donorPad);

    const donorBody = new THREE.Mesh(new THREE.BoxGeometry(1.52, 1.1, 1.2), creamMat);
    donorBody.position.y = 0.69;
    donorBody.castShadow = true;
    donorBody.receiveShadow = true;
    donorGroup.add(donorBody);

    const donorRoof = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.22, 1.4), forestMat);
    donorRoof.position.y = 1.33;
    donorRoof.castShadow = true;
    donorGroup.add(donorRoof);

    // Striped awning
    for (let i = 0; i < 5; i++) {
      const stripe = new THREE.Mesh(
        new THREE.BoxGeometry(0.25, 0.085, 0.42),
        i % 2 === 0 ? forestLightMat : creamMat
      );
      stripe.position.set(-0.5 + i * 0.25, 0.96, 0.72);
      stripe.rotation.x = 0.45;
      stripe.castShadow = true;
      donorGroup.add(stripe);
    }

    const dWin = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.36, 0.06), warmWindowMat);
    dWin.position.set(-0.28, 0.62, 0.61);
    donorGroup.add(dWin);

    const dDoor = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.5, 0.06), woodMat);
    dDoor.position.set(0.36, 0.39, 0.61);
    donorGroup.add(dDoor);

    // Stainless Buffet Pass Counter holding 2 covered bulk catering trays
    const counter = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.34, 0.5), steelDarkMat);
    counter.position.set(0.18, 0.28, 0.96);
    counter.castShadow = true;
    donorGroup.add(counter);

    const counterTray1 = buildCateringTray(0.5);
    counterTray1.position.set(-0.08, 0.53, 0.96);
    donorGroup.add(counterTray1);

    const counterTray2 = buildCateringTray(0.5);
    counterTray2.position.set(0.46, 0.53, 0.96);
    donorGroup.add(counterTray2);

    // Clean Closed Waste Bin (subtle, bypassed!) + Green Redirect Arc away from bin
    const binGroup = new THREE.Group();
    binGroup.position.set(-1.32, 0.08, 1.05);
    const binBody = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.48, 18), binMat);
    binBody.position.y = 0.24;
    binBody.castShadow = true;
    binGroup.add(binBody);
    const binLid = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.06, 18), binLidMat);
    binLid.position.y = 0.5;
    binGroup.add(binLid);
    root.add(binGroup);

    // Subtle green redirect arc curving UP & AWAY from the waste bin toward the rescue bridge
    const divertCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-1.3, 0.68, 1.05),
      new THREE.Vector3(-1.85, 1.55, 0.72),
      new THREE.Vector3(-2.15, 1.38, 0.24)
    );
    const divertTube = new THREE.Mesh(
      new THREE.TubeGeometry(divertCurve, 22, 0.032, 8, false),
      limeGlowMat
    );
    root.add(divertTube);

    // Right Hub: Community Kitchen / Shelter + Community Dining Table
    const ngoGroup = new THREE.Group();
    ngoGroup.position.set(2.78, 0, 0.08);
    root.add(ngoGroup);

    const ngoPad = new THREE.Mesh(new THREE.CylinderGeometry(1.26, 1.32, 0.14, 32), creamMat);
    ngoPad.position.y = 0.07;
    ngoPad.receiveShadow = true;
    ngoGroup.add(ngoPad);

    const ngoBody = new THREE.Mesh(new THREE.BoxGeometry(1.56, 1.12, 1.24), forestMat);
    ngoBody.position.y = 0.7;
    ngoBody.castShadow = true;
    ngoBody.receiveShadow = true;
    ngoGroup.add(ngoBody);

    const ngoRoof = new THREE.Mesh(new THREE.ConeGeometry(1.28, 0.82, 4), orangeMat);
    ngoRoof.position.y = 1.65;
    ngoRoof.rotation.y = Math.PI / 4;
    ngoRoof.scale.set(1.08, 1, 0.92);
    ngoRoof.castShadow = true;
    ngoGroup.add(ngoRoof);

    const ngoDoor = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.56, 0.07), warmWindowMat);
    ngoDoor.position.set(0, 0.42, 0.62);
    ngoGroup.add(ngoDoor);

    const ngoWinL = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.26, 0.07), warmWindowMat);
    ngoWinL.position.set(-0.48, 0.7, 0.62);
    ngoGroup.add(ngoWinL);
    const ngoWinR = ngoWinL.clone();
    ngoWinR.position.x = 0.48;
    ngoGroup.add(ngoWinR);

    // Community Dining Table in front of shelter reception
    const tableGroup = new THREE.Group();
    tableGroup.position.set(-0.1, 0.14, 1.05);
    const tableTop = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.07, 0.52), woodMat);
    tableTop.position.y = 0.26;
    tableTop.castShadow = true;
    tableGroup.add(tableTop);
    const legGeo = new THREE.BoxGeometry(0.06, 0.24, 0.06);
    [
      [-0.5, -0.2],
      [0.5, -0.2],
      [-0.5, 0.2],
      [0.5, 0.2],
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(legGeo, forestMat);
      leg.position.set(lx, 0.12, lz);
      tableGroup.add(leg);
    });
    const arrivedTray = buildCateringTray(0.5);
    arrivedTray.position.set(0, 0.37, 0);
    tableGroup.add(arrivedTray);
    ngoGroup.add(tableGroup);

    // Arrival pulse ring around community kitchen pad
    const pulseRing = new THREE.Mesh(
      new THREE.RingGeometry(1.36, 1.48, 40),
      new THREE.MeshBasicMaterial({
        color: 0x90d646,
        transparent: true,
        opacity: 0.28,
        side: THREE.DoubleSide,
      })
    );
    pulseRing.rotation.x = -Math.PI / 2;
    pulseRing.position.y = 0.06;
    ngoGroup.add(pulseRing);

    // Minimalist backdrop trees (quiet framing, no floating veggies!)
    const addTree = (x: number, z: number, scale: number, tint: THREE.Material) => {
      const tree = new THREE.Group();
      tree.position.set(x, 0, z);
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.09, 0.44, 10), woodMat);
      trunk.position.y = 0.22;
      trunk.castShadow = true;
      tree.add(trunk);
      const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 14), tint);
      canopy.position.y = 0.62;
      canopy.scale.set(1, 1.1, 1);
      canopy.castShadow = true;
      tree.add(canopy);
      tree.scale.setScalar(scale);
      root.add(tree);
    };
    addTree(-4.05, -0.78, 0.92, forestLightMat);
    addTree(-1.58, -1.36, 0.76, limeMat);
    addTree(1.68, -1.38, 0.82, forestLightMat);
    addTree(4.06, -0.62, 0.96, limeMat);

    // Glowing Rescue Route Arc + Soft Outer Halo
    const arcCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-2.12, 1.32, 0.16),
      new THREE.Vector3(0, 3.25, 0.05),
      new THREE.Vector3(2.12, 1.34, 0.16)
    );
    const routeTube = new THREE.Mesh(
      new THREE.TubeGeometry(arcCurve, 48, 0.055, 12, false),
      limeGlowMat
    );
    root.add(routeTube);

    const routeHalo = new THREE.Mesh(
      new THREE.TubeGeometry(arcCurve, 48, 0.14, 12, false),
      limeHaloMat
    );
    root.add(routeHalo);

    // Traveling flow beads along rescue route
    const beadGeo = new THREE.SphereGeometry(0.062, 10, 10);
    const beads: THREE.Mesh[] = [];
    for (let i = 0; i < 6; i++) {
      const bead = new THREE.Mesh(beadGeo, i % 2 === 0 ? creamMat : limeMat);
      root.add(bead);
      beads.push(bead);
    }

    // Centerpiece: Reusable Covered Stainless Bulk Catering Tray + Community Support Items
    const heroTray = buildCateringTray(1.0);
    root.add(heroTray);

    const heroCoin = buildCoin(0.76);
    root.add(heroCoin);

    const heroClothing = buildClothingBundle(0.76);
    root.add(heroClothing);

    const heroSchool = buildSchoolKit(0.74);
    root.add(heroSchool);

    // Subtle glowing marker above community kitchen
    const pinGroup = new THREE.Group();
    pinGroup.position.set(0, 2.42, 0);
    const pinHead = new THREE.Mesh(new THREE.SphereGeometry(0.17, 18, 18), orangeMat);
    pinGroup.add(pinHead);
    const pinCore = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 14), creamMat);
    pinCore.position.z = 0.12;
    pinGroup.add(pinCore);
    ngoGroup.add(pinGroup);

    // Drag vs click handling
    let targetRotY = -0.14;
    let targetRotX = 0.03;
    let currentRotY = targetRotY;
    let currentRotX = targetRotX;
    let isPointerDown = false;
    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let movedDist = 0;

    const onPointerDown = (e: PointerEvent) => {
      isPointerDown = true;
      startX = e.clientX;
      startY = e.clientY;
      lastX = e.clientX;
      movedDist = 0;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (isPointerDown) {
        const dx = e.clientX - lastX;
        lastX = e.clientX;
        movedDist = Math.hypot(e.clientX - startX, e.clientY - startY);
        if (movedDist > 8) {
          targetRotY = THREE.MathUtils.clamp(targetRotY + dx * 0.008, -0.82, 0.82);
        }
      } else if (!reducedMotion) {
        const rect = container.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
        const ny = (e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
        targetRotY = -0.14 + nx * 0.28;
        targetRotX = 0.03 + ny * 0.1;
      }
    };
    const onPointerUp = (e: PointerEvent) => {
      if (!isPointerDown) return;
      isPointerDown = false;
      if (movedDist < 10 && e.target === canvas) {
        onLaunchRef.current();
      }
    };
    const onPointerLeave = () => {
      if (!isPointerDown) {
        targetRotY = -0.14;
        targetRotX = 0.03;
      }
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      const w = container.clientWidth || 560;
      const h = container.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(container);

    let smoothProgress = 0.48;
    const beatTargetMap: Record<BeatIndex, number> = {
      1: 0.08,
      2: 0.25,
      3: 0.48,
      4: 0.76,
      5: 0.93,
    };
    const targetScaleVec = new THREE.Vector3(1.0, 1.0, 1.0);
    const tmpPos = new THREE.Vector3();
    const tmpTan = new THREE.Vector3();
    const tmpScale = new THREE.Vector3();

    const updateScene = (t: number) => {
      const targetP = beatTargetMap[activeBeatRef.current];
      smoothProgress = reducedMotion ? targetP : smoothProgress + (targetP - smoothProgress) * 0.055;
      const p = THREE.MathUtils.clamp(smoothProgress, 0.08, 0.92);
      const activeSpot = hotspotRef.current;

      // Primary centerpiece: Covered stainless surplus-food tray
      arcCurve.getPointAt(p, tmpPos);
      heroTray.position.copy(tmpPos);
      heroTray.position.y += 0.28 + (hoveredRef.current ? 0.08 : 0) + (reducedMotion ? 0 : Math.sin(t * 1.9) * 0.035);
      arcCurve.getTangentAt(p, tmpTan);
      heroTray.rotation.z = tmpTan.y * 0.24;
      heroTray.rotation.y = reducedMotion ? 0 : Math.sin(t * 1.0) * 0.06;

      const trayScale = activeSpot === 'tray' ? 1.16 : hoveredRef.current ? 1.06 : 1.0;
      targetScaleVec.set(trayScale, trayScale, trayScale);
      heroTray.scale.lerp(targetScaleVec, 0.12);

      // Secondary community-support items staggered gently along the arc (no clutter!)
      const drift = reducedMotion ? 0 : Math.sin(t * 0.85) * 0.025;
      const coinP = THREE.MathUtils.clamp(0.18 + drift, 0.08, 0.34);
      arcCurve.getPointAt(coinP, tmpPos);
      heroCoin.position.set(tmpPos.x, tmpPos.y + 0.32 + (reducedMotion ? 0 : Math.sin(t * 2.1 + 1.0) * 0.045), tmpPos.z + 0.28);
      heroCoin.rotation.y = reducedMotion ? 0.3 : t * 0.95;
      const coinScale = activeSpot === 'coin' ? 0.98 : 0.72;
      tmpScale.set(coinScale, coinScale, coinScale);
      heroCoin.scale.lerp(tmpScale, 0.12);

      const clothP = THREE.MathUtils.clamp(0.68 - drift, 0.56, 0.82);
      arcCurve.getPointAt(clothP, tmpPos);
      heroClothing.position.set(tmpPos.x, tmpPos.y + 0.28 + (reducedMotion ? 0 : Math.sin(t * 1.8 + 2.2) * 0.04), tmpPos.z - 0.36);
      heroClothing.rotation.y = reducedMotion ? -0.2 : -0.2 + Math.sin(t * 0.9) * 0.12;
      const clothScale = activeSpot === 'clothing' ? 0.96 : 0.72;
      tmpScale.set(clothScale, clothScale, clothScale);
      heroClothing.scale.lerp(tmpScale, 0.12);

      const schoolP = THREE.MathUtils.clamp(0.84 + drift * 0.6, 0.72, 0.92);
      arcCurve.getPointAt(schoolP, tmpPos);
      heroSchool.position.set(tmpPos.x, tmpPos.y + 0.32 + (reducedMotion ? 0 : Math.sin(t * 1.65 + 3.4) * 0.045), tmpPos.z + 0.36);
      heroSchool.rotation.y = reducedMotion ? 0.28 : 0.28 + Math.sin(t * 0.8 + 0.7) * 0.12;
      heroSchool.rotation.z = reducedMotion ? 0.08 : 0.08 + Math.sin(t * 1.2) * 0.04;
      const schoolScale = activeSpot === 'school' ? 0.96 : 0.7;
      tmpScale.set(schoolScale, schoolScale, schoolScale);
      heroSchool.scale.lerp(tmpScale, 0.12);

      // Gentle camera framing shift matching the active beat
      const beatCamX =
        activeBeatRef.current === 1
          ? -0.7
          : activeBeatRef.current === 2
          ? -0.32
          : activeBeatRef.current === 4
          ? 0.42
          : activeBeatRef.current === 5
          ? 0.18
          : 0;
      camera.position.x += (beatCamX - camera.position.x) * 0.045;
      camera.lookAt(camera.position.x * 0.3, 0.26, 0);

      // Subtle route pulse & flow beads
      limeGlowMat.emissiveIntensity =
        activeBeatRef.current >= 3 ? 0.5 + Math.sin(t * 2.0) * 0.1 : 0.3;
      limeHaloMat.opacity = activeBeatRef.current >= 3 ? 0.24 : 0.12;

      const ringPhase = (t * 0.5) % 1;
      pulseRing.scale.setScalar(0.94 + ringPhase * 0.36);
      (pulseRing.material as THREE.MeshBasicMaterial).opacity =
        (1 - ringPhase) * (activeBeatRef.current >= 3 ? 0.34 : 0.18);

      beads.forEach((bead, i) => {
        const bp = (i / beads.length + (reducedMotion ? 0 : t * 0.11)) % 1;
        arcCurve.getPointAt(bp, tmpPos);
        bead.position.copy(tmpPos);
        bead.scale.setScalar(0.84 + 0.2 * Math.sin(t * 2.2 + i));
      });

      pinGroup.position.y = 2.42 + (reducedMotion ? 0 : Math.sin(t * 1.9) * 0.07);
      currentRotY += (targetRotY - currentRotY) * 0.08;
      currentRotX += (targetRotX - currentRotX) * 0.08;
      root.rotation.y = currentRotY;
      root.rotation.x = currentRotX;
    };

    updateScene(0.5);
    renderer.render(scene, camera);

    let frameId = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      if (reducedMotion) return;
      frameId = requestAnimationFrame(animate);
      updateScene(clock.getElapsedTime());
      renderer.render(scene, camera);
    };
    if (!reducedMotion) animate();

    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('pointerup', onPointerUp);
      renderer.dispose();
      if (canvas.parentNode === container) container.removeChild(canvas);
    };
  }, [reducedMotion, cityConfig.label]);

  const handleShellMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || !canHover || !shellRef.current) return;
    const el = shellRef.current;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / Math.max(rect.width, 1);
    const py = (e.clientY - rect.top) / Math.max(rect.height, 1);
    const ry = (px - 0.5) * 6;
    const rx = (0.5 - py) * 4.5;
    if (tiltRafRef.current) cancelAnimationFrame(tiltRafRef.current);
    tiltRafRef.current = requestAnimationFrame(() => {
      el.style.transform = `perspective(1200px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-2px)`;
      el.style.setProperty('--sheen-x', `${Math.round(px * 100)}%`);
      el.style.setProperty('--sheen-y', `${Math.round(py * 100)}%`);
    });
  };

  return (
    <div className="hero-scene-wrap">
      <div
        ref={shellRef}
        className={`hero-scene-shell hero-scene-shell--pastel ${hovered ? 'is-hovered' : ''}`}
        onPointerEnter={() => setHovered(true)}
        onPointerMove={handleShellMove}
        onPointerLeave={() => {
          setHovered(false);
          if (tiltRafRef.current) cancelAnimationFrame(tiltRafRef.current);
          if (shellRef.current) shellRef.current.style.transform = '';
        }}
      >
        <div className="hero-scene-sheen" aria-hidden="true" />

        {/* Top HUD: city badge + replay + expand */}
        <div className="hero-scene-hud-top">
          <span className="hero-city-pill">
            <IconMapPin size={12} />
            Surplus rescued · {cityConfig.label} demo
          </span>
          <div style={{ display: 'flex', gap: 6, pointerEvents: 'auto' }}>
            <button
              type="button"
              id="hero-replay-btn"
              className="hero-mini-icon-btn"
              onClick={() => {
                setHotspot(null);
                setActiveBeat(1);
              }}
              aria-label="Reset homepage preview to step 1"
              title="Replay from step 1"
            >
              <IconRefresh size={13} />
            </button>
            <button
              ref={launchButtonRef}
              type="button"
              id="launch-story-btn"
              className="hero-play-pill"
              onClick={onLaunchStory}
              aria-label={`Expand full-screen 5-step food rescue story for ${cityConfig.label}`}
            >
              <span className="hero-play-dot" aria-hidden="true">
                <IconPlay size={11} />
              </span>
              Full story
            </button>
          </div>
        </div>

        {/* Interactive Hotspot Tooltip */}
        {hotspotDetail && (
          <div className="hero-hotspot-card" role="status">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <strong>{hotspotDetail.title}</strong>
              <button
                type="button"
                className="hero-hotspot-close"
                onClick={() => setHotspot(null)}
                aria-label="Dismiss detail card"
              >
                ×
              </button>
            </div>
            <span>{hotspotDetail.body}</span>
          </div>
        )}

        {webglFailed ? (
          <button
            type="button"
            className="hero-fallback-3d"
            onClick={onLaunchStory}
            aria-label={`Community sharing and food rescue diagram for ${cityConfig.label}. Click to expand full-screen story.`}
          >
            <div className="fallback-stage">
              <svg className="fallback-arc-svg" viewBox="0 0 320 120" aria-hidden="true">
                <defs>
                  <linearGradient id="fbRescueGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#1b4d3e" />
                    <stop offset="50%" stopColor="#88cf42" />
                    <stop offset="100%" stopColor="#dc6d2f" />
                  </linearGradient>
                </defs>
                <path
                  d="M 48 94 Q 160 -20 272 94"
                  fill="none"
                  stroke="rgba(144,214,70,0.28)"
                  strokeWidth="12"
                  strokeLinecap="round"
                />
                <path
                  d="M 48 94 Q 160 -20 272 94"
                  fill="none"
                  stroke="url(#fbRescueGrad)"
                  strokeWidth="4"
                  strokeDasharray="7 7"
                  strokeLinecap="round"
                />
              </svg>
              <div className="fallback-tray" aria-hidden="true">
                <svg width="64" height="36" viewBox="0 0 64 36">
                  <rect x="8" y="14" width="48" height="16" rx="3" fill="#d4dde0" stroke="#455a60" strokeWidth="2" />
                  <rect x="5" y="11" width="54" height="5" rx="2" fill="#7c8e94" />
                  <path d="M 10 11 Q 32 1 54 11" fill="#e6f2eb" stroke="#133a2b" strokeWidth="1.5" />
                  <rect x="24" y="3" width="16" height="4" rx="2" fill="#133a2b" />
                  <rect x="2" y="18" width="6" height="4" rx="1" fill="#133a2b" />
                  <rect x="56" y="18" width="6" height="4" rx="1" fill="#133a2b" />
                </svg>
              </div>
              <div className="fallback-hub">
                <div className="fallback-hub-sub">Surplus &amp; kits</div>
                <span>{route.sourceType}</span>
              </div>
              <div className="fallback-hub fallback-hub--ngo">
                <div className="fallback-hub-sub">Community hub</div>
                <span>{cityConfig.label} NGO</span>
              </div>
            </div>
          </button>
        ) : (
          <div ref={containerRef} className="hero-scene-canvas-host" />
        )}

        {/* Interactive Hotspot Chips + Live 5-Beat Strip */}
        <div className="hero-scene-bottom-hud">
          <div className="hero-hotspots-row" role="group" aria-label="Inspect community sharing items">
            {([
              ['tray', 'Surplus tray'],
              ['coin', 'Meal coin'],
              ['clothing', 'Clothing'],
              ['school', 'School kit'],
            ] as Array<[Exclude<HotspotKey, null>, string]>).map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={`scene-tag scene-tag--btn ${hotspot === key ? 'is-active' : ''}`}
                onClick={() => {
                  setHotspot((prev) => (prev === key ? null : key));
                }}
                aria-pressed={hotspot === key}
              >
                <span className={`scene-dot scene-dot--${key === 'tray' ? 'donor' : key === 'coin' ? 'ngo' : 'route'}`} />
                {label}
              </button>
            ))}
          </div>

          <div className="hero-beats-bar" role="group" aria-label="5-step food rescue preview">
            {([1, 2, 3, 4, 5] as BeatIndex[]).map((num) => (
              <button
                key={num}
                type="button"
                className={`hero-beat-pill ${activeBeat === num ? 'is-active' : ''}`}
                onClick={() => {
                  setHotspot(null);
                  setActiveBeat(num);
                }}
                aria-current={activeBeat === num ? 'step' : undefined}
              >
                <span>{num}</span> {BEAT_SHORT[num]}
              </button>
            ))}
          </div>

          <p className="hero-beat-caption" aria-live="polite">
            {beatCopy}
          </p>
        </div>
      </div>

      <p className="hero-scene-hint">
        Surplus food, meal support, clothing &amp; school kits heading to a <strong>{cityConfig.label}</strong> community hub · Demo only
      </p>
    </div>
  );
};
