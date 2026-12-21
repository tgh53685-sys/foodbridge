import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import type { CityId } from '../types';
import { getCityConfig } from '../data/cities';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { IconMapPin, IconPlay } from './Icons';

interface FoodBridgeScene3DProps {
  selectedCity: CityId;
  onLaunchStory: () => void;
  launchButtonRef?: React.RefObject<HTMLButtonElement | null>;
}

/**
 * Interactive, lightweight Three.js 3D diorama showing surplus food moving
 * from a donor cafe/canteen along a glowing lime route bridge toward a
 * community shelter hub. Adds pointer-based 3D perspective tilt + specular
 * sheen on desktop, tap-friendly launching on mobile, and opens the
 * full-screen 4-stage FoodBridge Story overlay on click.
 */
export const FoodBridgeScene3D: React.FC<FoodBridgeScene3DProps> = ({
  selectedCity,
  onLaunchStory,
  launchButtonRef,
}) => {
  const cityConfig = getCityConfig(selectedCity);
  const shellRef = useRef<HTMLDivElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();
  const [webglFailed, setWebglFailed] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [canHover, setCanHover] = useState(false);
  const [tiltStyle, setTiltStyle] = useState<React.CSSProperties>({});

  // Keep latest callback ref for canvas click detection without rebuilding WebGL
  const onLaunchRef = useRef(onLaunchStory);
  useEffect(() => {
    onLaunchRef.current = onLaunchStory;
  }, [onLaunchStory]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const sync = () => setCanHover(mq.matches);
    sync();
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, []);

  const hoveredRef = useRef(false);
  useEffect(() => {
    hoveredRef.current = hovered;
  }, [hovered]);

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
    const height = container.clientHeight || 455;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;

    const canvas = renderer.domElement;
    canvas.className = 'hero-scene-canvas';
    canvas.setAttribute(
      'aria-label',
      `Interactive 3D illustration for ${cityConfig.label} showing a meal crate traveling from a donor kitchen to a community shelter. Click to open the full-screen story.`
    );
    container.appendChild(canvas);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, 4.9, 10.6);
    camera.lookAt(0, 0.45, 0);

    // Warm studio lighting for cream & green hero stage
    const hemi = new THREE.HemisphereLight(0xfffaf0, 0xc3d9b1, 1.24);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff3de, 1.6);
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

    const rimLight = new THREE.DirectionalLight(0xaef06c, 0.68);
    rimLight.position.set(-6, 4.5, -5);
    scene.add(rimLight);

    const root = new THREE.Group();
    root.rotation.y = -0.18;
    scene.add(root);

    const mat = (color: number, roughness = 0.72, metalness = 0.02) =>
      new THREE.MeshStandardMaterial({ color, roughness, metalness });

    const creamMat = mat(0xfaf4e8, 0.78);
    const sageBaseMat = mat(0xd8e6c8, 0.85);
    const soilMat = mat(0xc4b396, 0.9);
    const forestMat = mat(0x133a2b, 0.65);
    const forestLightMat = mat(0x27634f, 0.68);
    const limeMat = mat(0x88cf42, 0.5);
    const limeGlowMat = new THREE.MeshStandardMaterial({
      color: 0x9de650,
      emissive: 0x76c92c,
      emissiveIntensity: 0.45,
      roughness: 0.35,
    });
    const limeHaloMat = new THREE.MeshBasicMaterial({
      color: 0x9be550,
      transparent: true,
      opacity: 0.2,
    });
    const orangeMat = mat(0xe87a3a, 0.55);
    const kraftMat = mat(0xd7a872, 0.82);
    const kraftDarkMat = mat(0xb5834d, 0.84);
    const warmWindowMat = new THREE.MeshStandardMaterial({
      color: 0xffd27a,
      emissive: 0xffa83c,
      emissiveIntensity: 0.52,
      roughness: 0.35,
    });
    const tomatoMat = mat(0xdc4c3a, 0.42);
    const carrotMat = mat(0xee782d, 0.58);
    const leafMat = mat(0x4ea03c, 0.65);

    // Floating Island Base
    const islandTop = new THREE.Mesh(
      new THREE.CylinderGeometry(4.35, 4.55, 0.48, 48),
      sageBaseMat
    );
    islandTop.scale.set(1.22, 1, 0.68);
    islandTop.position.y = -0.25;
    islandTop.receiveShadow = true;
    root.add(islandTop);

    const islandRim = new THREE.Mesh(
      new THREE.CylinderGeometry(4.42, 3.65, 0.52, 48),
      soilMat
    );
    islandRim.scale.set(1.22, 1, 0.68);
    islandRim.position.y = -0.72;
    root.add(islandRim);

    const pathCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-2.6, 0.04, 0.35),
      new THREE.Vector3(0, 0.04, -0.55),
      new THREE.Vector3(2.6, 0.04, 0.35)
    );
    const groundPath = new THREE.Mesh(
      new THREE.TubeGeometry(pathCurve, 32, 0.28, 8, false),
      creamMat
    );
    groundPath.scale.y = 0.16;
    groundPath.receiveShadow = true;
    root.add(groundPath);

    // Left Hub: Donor Kitchen
    const donorGroup = new THREE.Group();
    donorGroup.position.set(-2.75, 0, 0.15);
    root.add(donorGroup);

    const donorPad = new THREE.Mesh(
      new THREE.CylinderGeometry(1.18, 1.24, 0.14, 28),
      creamMat
    );
    donorPad.position.y = 0.07;
    donorPad.receiveShadow = true;
    donorGroup.add(donorPad);

    const donorBody = new THREE.Mesh(
      new THREE.BoxGeometry(1.42, 1.08, 1.18),
      creamMat
    );
    donorBody.position.y = 0.68;
    donorBody.castShadow = true;
    donorBody.receiveShadow = true;
    donorGroup.add(donorBody);

    const donorRoof = new THREE.Mesh(
      new THREE.BoxGeometry(1.62, 0.24, 1.38),
      forestMat
    );
    donorRoof.position.y = 1.32;
    donorRoof.castShadow = true;
    donorGroup.add(donorRoof);

    for (let i = 0; i < 5; i++) {
      const stripe = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.09, 0.42),
        i % 2 === 0 ? forestLightMat : creamMat
      );
      stripe.position.set(-0.48 + i * 0.24, 0.94, 0.72);
      stripe.rotation.x = 0.45;
      stripe.castShadow = true;
      donorGroup.add(stripe);
    }

    const dWinL = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.34, 0.06),
      warmWindowMat
    );
    dWinL.position.set(-0.32, 0.58, 0.59);
    donorGroup.add(dWinL);

    const dDoor = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.5, 0.06),
      kraftDarkMat
    );
    dDoor.position.set(0.28, 0.39, 0.59);
    donorGroup.add(dDoor);

    const sideCrate = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.28, 0.34),
      kraftMat
    );
    sideCrate.position.set(0.86, 0.28, 0.32);
    sideCrate.rotation.y = 0.3;
    sideCrate.castShadow = true;
    donorGroup.add(sideCrate);

    // Right Hub: Community Shelter / NGO
    const ngoGroup = new THREE.Group();
    ngoGroup.position.set(2.75, 0, 0.15);
    root.add(ngoGroup);

    const ngoPad = new THREE.Mesh(
      new THREE.CylinderGeometry(1.18, 1.24, 0.14, 28),
      creamMat
    );
    ngoPad.position.y = 0.07;
    ngoPad.receiveShadow = true;
    ngoGroup.add(ngoPad);

    const ngoBody = new THREE.Mesh(
      new THREE.BoxGeometry(1.48, 1.12, 1.22),
      forestMat
    );
    ngoBody.position.y = 0.7;
    ngoBody.castShadow = true;
    ngoBody.receiveShadow = true;
    ngoGroup.add(ngoBody);

    const ngoRoof = new THREE.Mesh(
      new THREE.ConeGeometry(1.22, 0.78, 4),
      orangeMat
    );
    ngoRoof.position.y = 1.62;
    ngoRoof.rotation.y = Math.PI / 4;
    ngoRoof.scale.set(1.08, 1, 0.92);
    ngoRoof.castShadow = true;
    ngoGroup.add(ngoRoof);

    const ngoDoor = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.54, 0.07),
      warmWindowMat
    );
    ngoDoor.position.set(0, 0.42, 0.61);
    ngoGroup.add(ngoDoor);

    const ngoWinL = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.24, 0.07),
      warmWindowMat
    );
    ngoWinL.position.set(-0.46, 0.68, 0.61);
    ngoGroup.add(ngoWinL);

    const ngoWinR = ngoWinL.clone();
    ngoWinR.position.x = 0.46;
    ngoGroup.add(ngoWinR);

    const pinGroup = new THREE.Group();
    pinGroup.position.set(0, 2.38, 0);
    const pinHead = new THREE.Mesh(
      new THREE.SphereGeometry(0.19, 20, 20),
      orangeMat
    );
    pinHead.castShadow = true;
    pinGroup.add(pinHead);
    const pinInner = new THREE.Mesh(
      new THREE.SphereGeometry(0.08, 16, 16),
      creamMat
    );
    pinInner.position.z = 0.14;
    pinGroup.add(pinInner);
    ngoGroup.add(pinGroup);

    // Arrival subtle ground pulse ring around NGO pad
    const pulseRingGeo = new THREE.RingGeometry(1.28, 1.4, 36);
    const pulseRingMat = new THREE.MeshBasicMaterial({
      color: 0xe87a3a,
      transparent: true,
      opacity: 0.28,
      side: THREE.DoubleSide,
    });
    const pulseRing = new THREE.Mesh(pulseRingGeo, pulseRingMat);
    pulseRing.rotation.x = -Math.PI / 2;
    pulseRing.position.y = 0.06;
    ngoGroup.add(pulseRing);

    // Stylized Trees
    const addTree = (x: number, z: number, scale: number, tint: THREE.Material) => {
      const tree = new THREE.Group();
      tree.position.set(x, 0, z);
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.07, 0.095, 0.46, 10),
        kraftDarkMat
      );
      trunk.position.y = 0.23;
      trunk.castShadow = true;
      tree.add(trunk);

      const canopy = new THREE.Mesh(
        new THREE.SphereGeometry(0.36, 18, 16),
        tint
      );
      canopy.position.y = 0.64;
      canopy.scale.set(1, 1.12, 1);
      canopy.castShadow = true;
      tree.add(canopy);
      tree.scale.setScalar(scale);
      root.add(tree);
    };

    addTree(-3.95, -0.75, 0.95, forestLightMat);
    addTree(-1.6, -1.3, 0.78, limeMat);
    addTree(1.72, -1.35, 0.85, forestLightMat);
    addTree(4.0, -0.58, 1.0, limeMat);

    // Glowing Delivery Bridge Route Arc + soft outer halo
    const arcCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-2.15, 1.28, 0.22),
      new THREE.Vector3(0, 3.35, 0.05),
      new THREE.Vector3(2.15, 1.32, 0.22)
    );

    const routeTube = new THREE.Mesh(
      new THREE.TubeGeometry(arcCurve, 48, 0.058, 12, false),
      limeGlowMat
    );
    root.add(routeTube);

    const routeHalo = new THREE.Mesh(
      new THREE.TubeGeometry(arcCurve, 48, 0.145, 12, false),
      limeHaloMat
    );
    root.add(routeHalo);

    const beadGeo = new THREE.SphereGeometry(0.07, 12, 12);
    const beads: THREE.Mesh[] = [];
    for (let i = 0; i < 6; i++) {
      const bead = new THREE.Mesh(beadGeo, i % 2 === 0 ? creamMat : orangeMat);
      root.add(bead);
      beads.push(bead);
    }

    // Traveling 3D Food Donation Box
    const crateGroup = new THREE.Group();
    const crateBase = new THREE.Mesh(
      new THREE.BoxGeometry(0.78, 0.52, 0.64),
      kraftMat
    );
    crateBase.castShadow = true;
    crateGroup.add(crateBase);

    const crateBand = new THREE.Mesh(
      new THREE.BoxGeometry(0.81, 0.13, 0.67),
      forestMat
    );
    crateBand.position.y = -0.02;
    crateGroup.add(crateBand);

    const crateRibbon = new THREE.Mesh(
      new THREE.BoxGeometry(0.82, 0.06, 0.14),
      limeGlowMat
    );
    crateRibbon.position.y = 0.27;
    crateGroup.add(crateRibbon);

    const crateRibbonCross = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.06, 0.68),
      limeGlowMat
    );
    crateRibbonCross.position.y = 0.27;
    crateGroup.add(crateRibbonCross);

    const peekLid = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.16, 0.08, 18),
      creamMat
    );
    peekLid.position.set(-0.16, 0.32, -0.08);
    crateGroup.add(peekLid);

    const peekTomato = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 14, 14),
      tomatoMat
    );
    peekTomato.position.set(0.18, 0.33, 0.06);
    crateGroup.add(peekTomato);

    // Subtle glowing aura ring under crate
    const crateAura = new THREE.Mesh(
      new THREE.RingGeometry(0.45, 0.58, 28),
      new THREE.MeshBasicMaterial({
        color: 0x9be550,
        transparent: true,
        opacity: 0.35,
        side: THREE.DoubleSide,
      })
    );
    crateAura.rotation.x = -Math.PI / 2;
    crateAura.position.y = -0.32;
    crateGroup.add(crateAura);

    root.add(crateGroup);

    // Floating Food Props
    const containerProp = new THREE.Group();
    const cBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.28, 0.5),
      creamMat
    );
    cBody.castShadow = true;
    containerProp.add(cBody);
    const cLid = new THREE.Mesh(
      new THREE.BoxGeometry(0.72, 0.08, 0.54),
      limeMat
    );
    cLid.position.y = 0.16;
    containerProp.add(cLid);
    containerProp.position.set(-1.12, 0.62, 1.38);
    containerProp.rotation.set(0.12, 0.38, -0.08);
    root.add(containerProp);

    const carrotProp = new THREE.Group();
    const carrotBody = new THREE.Mesh(
      new THREE.ConeGeometry(0.16, 0.62, 16),
      carrotMat
    );
    carrotBody.rotation.z = Math.PI;
    carrotBody.castShadow = true;
    carrotProp.add(carrotBody);
    const frond1 = new THREE.Mesh(
      new THREE.ConeGeometry(0.06, 0.24, 10),
      leafMat
    );
    frond1.position.set(-0.05, 0.38, 0);
    frond1.rotation.z = 0.35;
    carrotProp.add(frond1);
    const frond2 = frond1.clone();
    frond2.position.set(0.06, 0.38, 0);
    frond2.rotation.z = -0.35;
    carrotProp.add(frond2);
    carrotProp.position.set(1.18, 0.72, 1.3);
    carrotProp.rotation.set(0.15, -0.3, -0.52);
    root.add(carrotProp);

    const tomatoProp = new THREE.Group();
    const tSphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 20, 18),
      tomatoMat
    );
    tSphere.scale.y = 0.86;
    tSphere.castShadow = true;
    tomatoProp.add(tSphere);
    const tStem = new THREE.Mesh(
      new THREE.ConeGeometry(0.09, 0.08, 5),
      leafMat
    );
    tStem.position.y = 0.19;
    tomatoProp.add(tStem);
    tomatoProp.position.set(0.05, 0.42, 1.48);
    root.add(tomatoProp);

    const sparkleGeo = new THREE.OctahedronGeometry(0.065, 0);
    const sparkles: Array<{ mesh: THREE.Mesh; base: THREE.Vector3; speed: number; phase: number }> = [];
    const sparkleCoords = [
      new THREE.Vector3(-1.35, 2.55, -0.3),
      new THREE.Vector3(1.2, 2.75, -0.4),
      new THREE.Vector3(0.15, 3.65, -0.2),
      new THREE.Vector3(-0.6, 1.95, 0.9),
      new THREE.Vector3(0.85, 1.8, 0.8),
      new THREE.Vector3(-2.3, 1.85, 0.75),
      new THREE.Vector3(2.15, 2.15, 0.75),
    ];
    sparkleCoords.forEach((pos, idx) => {
      const sp = new THREE.Mesh(sparkleGeo, idx % 2 === 0 ? limeGlowMat : orangeMat);
      sp.position.copy(pos);
      root.add(sp);
      sparkles.push({ mesh: sp, base: pos, speed: 1.05 + idx * 0.16, phase: idx * 1.15 });
    });

    // Distinguish gentle drag vs. click to launch story
    let targetRotY = -0.18;
    let targetRotX = 0.04;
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
          targetRotY = THREE.MathUtils.clamp(targetRotY + dx * 0.008, -0.9, 0.9);
        }
      } else if (!reducedMotion) {
        const rect = container.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
        const ny = (e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
        targetRotY = -0.18 + nx * 0.34;
        targetRotX = 0.04 + ny * 0.14;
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
        targetRotY = -0.18;
        targetRotX = 0.04;
      }
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      const w = container.clientWidth || 560;
      const h = container.clientHeight || 455;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(container);

    const updateScene = (t: number) => {
      const progress = reducedMotion ? 0.48 : (t * 0.2) % 1;
      const easedProgress = 0.06 + 0.88 * progress;
      const pos = arcCurve.getPointAt(THREE.MathUtils.clamp(easedProgress, 0.04, 0.96));
      crateGroup.position.copy(pos);
      const hoverBoost = hoveredRef.current ? 0.16 : 0;
      crateGroup.position.y += 0.28 + hoverBoost + Math.sin(t * 2.5) * 0.045;
      const tangent = arcCurve.getTangentAt(THREE.MathUtils.clamp(easedProgress, 0.04, 0.96));
      crateGroup.rotation.z = tangent.y * 0.36;
      crateGroup.rotation.y = Math.sin(t * 1.4) * 0.1;
      const targetScale = hoveredRef.current ? 1.1 : 1.0;
      crateGroup.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.12);

      // Pulse glow on route halo + NGO pad ring
      limeGlowMat.emissiveIntensity = hoveredRef.current ? 0.72 : 0.38 + Math.sin(t * 2.4) * 0.12;
      limeHaloMat.opacity = hoveredRef.current ? 0.34 : 0.18 + Math.sin(t * 2.4) * 0.06;

      const ringPhase = (t * 0.65) % 1;
      pulseRing.scale.setScalar(0.9 + ringPhase * 0.42);
      pulseRingMat.opacity = (1 - ringPhase) * (hoveredRef.current ? 0.42 : 0.25);

      beads.forEach((bead, i) => {
        const bp = ((i / beads.length) + (reducedMotion ? 0 : t * 0.15)) % 1;
        bead.position.copy(arcCurve.getPointAt(bp));
        bead.scale.setScalar(0.82 + 0.34 * Math.sin(t * 3 + i));
      });

      containerProp.position.y = 0.62 + Math.sin(t * 1.8) * 0.085;
      containerProp.rotation.y = 0.38 + Math.sin(t * 0.9) * 0.16;

      carrotProp.position.y = 0.72 + Math.sin(t * 1.6 + 1.2) * 0.09;
      carrotProp.rotation.z = -0.52 + Math.sin(t * 1.1) * 0.09;

      tomatoProp.position.y = 0.42 + Math.sin(t * 2.0 + 2.2) * 0.065;
      pinGroup.position.y = 2.38 + Math.sin(t * 2.2) * 0.09;

      sparkles.forEach((s) => {
        s.mesh.position.y = s.base.y + Math.sin(t * s.speed + s.phase) * 0.14;
        s.mesh.rotation.y = t * 0.9 + s.phase;
        s.mesh.rotation.x = t * 0.55;
      });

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
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, [reducedMotion, cityConfig.label]);

  const handleShellMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || !canHover || !shellRef.current) return;
    const rect = shellRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / Math.max(rect.width, 1);
    const py = (e.clientY - rect.top) / Math.max(rect.height, 1);
    const ry = (px - 0.5) * 9;
    const rx = (0.5 - py) * 7;
    setTiltStyle({
      transform: `perspective(1200px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-3px)`,
      ['--sheen-x' as string]: `${Math.round(px * 100)}%`,
      ['--sheen-y' as string]: `${Math.round(py * 100)}%`,
    });
  };

  const handleShellLeave = () => {
    setHovered(false);
    setTiltStyle({});
  };

  return (
    <div className="hero-scene-wrap">
      <div
        ref={shellRef}
        className={`hero-scene-shell ${hovered ? 'is-hovered' : ''}`}
        style={tiltStyle}
        onPointerEnter={() => setHovered(true)}
        onPointerMove={handleShellMove}
        onPointerLeave={handleShellLeave}
      >
        {/* Dynamic specular sheen following pointer on desktop */}
        <div className="hero-scene-sheen" aria-hidden="true" />

        {/* Subtle city pill + interactive story launch button */}
        <div className="hero-scene-hud-top">
          <span className="hero-city-pill">
            <IconMapPin size={12} />
            {cityConfig.label} · Illustrative
          </span>
          <button
            ref={launchButtonRef}
            type="button"
            id="launch-story-btn"
            className="hero-play-pill"
            onClick={onLaunchStory}
            aria-label={`Open interactive 4-stage FoodBridge story for ${cityConfig.label}`}
          >
            <span className="hero-play-dot" aria-hidden="true">
              <IconPlay size={11} />
            </span>
            Watch 3D story
          </button>
        </div>

        {webglFailed ? (
          <button
            type="button"
            className="hero-fallback-3d"
            onClick={onLaunchStory}
            aria-label={`3D food sharing route illustration for ${cityConfig.label}. Click to open full-screen story.`}
          >
            <div className="fallback-stage">
              <svg className="fallback-arc-svg" viewBox="0 0 320 120" aria-hidden="true">
                <defs>
                  <linearGradient id="fbFallbackGlow" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#1b4d3e" />
                    <stop offset="50%" stopColor="#90d646" />
                    <stop offset="100%" stopColor="#dc6d2f" />
                  </linearGradient>
                </defs>
                <path
                  d="M 48 94 Q 160 -20 272 94"
                  fill="none"
                  stroke="rgba(144,214,70,0.3)"
                  strokeWidth="12"
                  strokeLinecap="round"
                />
                <path
                  d="M 48 94 Q 160 -20 272 94"
                  fill="none"
                  stroke="url(#fbFallbackGlow)"
                  strokeWidth="4"
                  strokeDasharray="7 7"
                  strokeLinecap="round"
                />
              </svg>
              <div className="fallback-crate" aria-hidden="true">
                <span className="fallback-crate-ribbon" />
                <span>Meal</span>
              </div>
              <div className="fallback-hub">
                <div className="fallback-hub-icon">🍽️</div>
                <span>Donor Kitchen</span>
              </div>
              <div className="fallback-hub fallback-hub--ngo">
                <div className="fallback-hub-icon">🏠</div>
                <span>{cityConfig.label} NGO</span>
              </div>
            </div>
          </button>
        ) : (
          <div ref={containerRef} className="hero-scene-canvas-host" />
        )}

        <div className="hero-scene-legend">
          <span className="scene-tag">
            <span className="scene-dot scene-dot--donor" /> Donor kitchen
          </span>
          <span className="scene-tag">
            <span className="scene-dot scene-dot--route" /> Glowing route
          </span>
          <span className="scene-tag">
            <span className="scene-dot scene-dot--ngo" /> Local NGO
          </span>
        </div>
      </div>

      <p className="hero-scene-hint">
        Click or tap the 3D scene to explore the <strong>{cityConfig.label}</strong> handoff story · Illustrative only
      </p>
    </div>
  );
};
