import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import type { CityId } from '../types';
import { getCityConfig } from '../data/cities';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { IconMapPin, IconPlay } from './Icons';

type HotspotKey = 'meal' | 'grocery' | 'clothing' | 'school' | null;

interface SaathHubScene3DProps {
  selectedCity: CityId;
  onLaunchStory: () => void;
  launchButtonRef?: React.RefObject<HTMLButtonElement | null>;
}

/**
 * SAATH — Interactive 3D Community Support Hub.
 * A welcoming deep-navy & coral community pavilion surrounded by soft orbital rings
 * where four distinct support items gently travel toward the centre:
 *   1. Meal tray (covered bulk serving tray for community food relief)
 *   2. Grocery kit (woven pantry tote with dry essentials)
 *   3. Clothing bundle (clean folded layers tied with ivory ribbon)
 *   4. School kit (hardcover notebook & pencil)
 * Lightweight Three.js, zero new dependencies, preallocated vectors, rAF DOM tilt,
 * keyboard accessible hotspots, and full prefers-reduced-motion support.
 */
export const SaathHubScene3D: React.FC<SaathHubScene3DProps> = ({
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
  const [hotspot, setHotspot] = useState<HotspotKey>(null);

  const onLaunchRef = useRef(onLaunchStory);
  useEffect(() => {
    onLaunchRef.current = onLaunchStory;
  }, [onLaunchStory]);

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

  const hotspotDetail = useMemo(() => {
    const cityLabel = cityConfig.label;
    if (hotspot === 'meal') {
      return {
        title: `Food relief & shared meals (${cityLabel})`,
        body: 'Covered bulk serving trays from local kitchens and demo meal batches coordinated safely.',
      };
    }
    if (hotspot === 'grocery') {
      return {
        title: `Groceries & daily essentials (${cityLabel})`,
        body: 'Sealed dry rice, dal, oil, and soaps packed in reusable cloth totes — sample campaign.',
      };
    }
    if (hotspot === 'clothing') {
      return {
        title: `Clothing & toy drive (${cityLabel})`,
        body: 'Clean, sorted everyday wear and washable toys shared with dignity — demo drive.',
      };
    }
    if (hotspot === 'school') {
      return {
        title: `Education & school supplies (${cityLabel})`,
        body: 'Notebooks, stationery, and storybooks bundled for neighbourhood learning rooms (demo).',
      };
    }
    return null;
  }, [hotspot, cityConfig.label]);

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
    const height = container.clientHeight || 400;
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
      `Interactive 3D illustration for SAATH ${cityConfig.label}: meal tray, grocery kit, clothing bundle, and school kit orbiting gently around a central community hub.`
    );
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, 4.9, 10.6);
    camera.lookAt(0, 0.45, 0);

    // Warm, reassuring nonprofit studio lighting
    scene.add(new THREE.HemisphereLight(0xfffaf2, 0xd9c5b2, 1.32));

    const keyLight = new THREE.DirectionalLight(0xfff4e6, 1.55);
    keyLight.position.set(5.5, 9.5, 6.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 25;
    const d = 5.6;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const coralRim = new THREE.DirectionalLight(0xf6b097, 0.55);
    coralRim.position.set(-5.5, 3.8, -4.5);
    scene.add(coralRim);

    const root = new THREE.Group();
    scene.add(root);

    const mat = (color: number, roughness = 0.66, metalness = 0.04) =>
      new THREE.MeshStandardMaterial({ color, roughness, metalness });

    const ivoryMat = mat(0xfbf7f0, 0.8);
    const terraceMat = mat(0xe6eee6, 0.84);
    const plinthMat = mat(0xd3c4ae, 0.9);
    const navyMat = mat(0x162b45, 0.62);
    const navyLightMat = mat(0x2d527d, 0.64);
    const coralMat = mat(0xe05a37, 0.52);
    const coralSoftMat = mat(0xec8c6c, 0.64);
    const sageMat = mat(0x3f8d65, 0.56);
    const sageSoftMat = mat(0x78b896, 0.68);
    const amberMat = mat(0xefb44a, 0.5);
    const steelMat = mat(0xd5e0e6, 0.3, 0.6);
    const steelDarkMat = mat(0x758899, 0.42, 0.5);
    const glassLidMat = new THREE.MeshStandardMaterial({
      color: 0xeef6f2,
      roughness: 0.22,
      metalness: 0.14,
      transparent: true,
      opacity: 0.8,
    });
    const warmGlowMat = new THREE.MeshStandardMaterial({
      color: 0xffd796,
      emissive: 0xe89242,
      emissiveIntensity: 0.62,
      roughness: 0.32,
    });
    const orbitCoralMat = new THREE.MeshBasicMaterial({
      color: 0xe05a37,
      transparent: true,
      opacity: 0.34,
    });
    const orbitGreenMat = new THREE.MeshBasicMaterial({
      color: 0x3f8d65,
      transparent: true,
      opacity: 0.3,
    });

    // Circular terrace base (welcoming town square / community hub ground)
    const terrace = new THREE.Mesh(new THREE.CylinderGeometry(3.85, 4.05, 0.38, 56), terraceMat);
    terrace.position.y = -0.19;
    terrace.receiveShadow = true;
    root.add(terrace);

    const terraceBase = new THREE.Mesh(new THREE.CylinderGeometry(3.95, 3.25, 0.42, 56), plinthMat);
    terraceBase.position.y = -0.58;
    root.add(terraceBase);

    // Subtle concentric orbital guide rings
    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(2.72, 0.028, 12, 72), orbitCoralMat);
    outerRing.rotation.x = Math.PI / 2;
    outerRing.position.y = 0.06;
    root.add(outerRing);

    const innerRing = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.024, 12, 64), orbitGreenMat);
    innerRing.rotation.x = Math.PI / 2;
    innerRing.position.y = 0.06;
    root.add(innerRing);

    // Central SAATH Community Hub Pavilion
    const hub = new THREE.Group();
    root.add(hub);

    const hubStep = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.46, 0.14, 36), ivoryMat);
    hubStep.position.y = 0.07;
    hubStep.receiveShadow = true;
    hub.add(hubStep);

    const hubWalls = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.12, 1.12, 8), navyMat);
    hubWalls.position.y = 0.68;
    hubWalls.rotation.y = Math.PI / 8;
    hubWalls.castShadow = true;
    hubWalls.receiveShadow = true;
    hub.add(hubWalls);

    // Welcoming pitched coral pavilion roof
    const roofBase = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.42, 0.12, 8), ivoryMat);
    roofBase.position.y = 1.28;
    roofBase.rotation.y = Math.PI / 8;
    roofBase.castShadow = true;
    hub.add(roofBase);

    const roofCone = new THREE.Mesh(new THREE.ConeGeometry(1.46, 0.92, 8), coralMat);
    roofCone.position.y = 1.78;
    roofCone.rotation.y = Math.PI / 8;
    roofCone.castShadow = true;
    hub.add(roofCone);

    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 16), amberMat);
    finial.position.y = 2.3;
    hub.add(finial);

    // Warm arched doorway + welcoming windows around pavilion
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.62, 0.08), warmGlowMat);
    door.position.set(0, 0.45, 1.03);
    hub.add(door);

    const winGeo = new THREE.BoxGeometry(0.28, 0.3, 0.08);
    [-1, 1].forEach((side) => {
      const win = new THREE.Mesh(winGeo, warmGlowMat);
      win.position.set(side * 0.72, 0.7, 0.72);
      win.rotation.y = side * (Math.PI / 4);
      hub.add(win);
    });

    // Subtle breathing aura ring around pavilion
    const auraRing = new THREE.Mesh(
      new THREE.RingGeometry(1.48, 1.62, 44),
      new THREE.MeshBasicMaterial({
        color: 0xe05a37,
        transparent: true,
        opacity: 0.25,
        side: THREE.DoubleSide,
      })
    );
    auraRing.rotation.x = -Math.PI / 2;
    auraRing.position.y = 0.08;
    hub.add(auraRing);

    // Minimalist garden trees around terrace rim
    const addTree = (x: number, z: number, s: number, tint: THREE.Material) => {
      const t = new THREE.Group();
      t.position.set(x, 0, z);
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.08, 0.38, 10), plinthMat);
      trunk.position.y = 0.19;
      t.add(trunk);
      const crown = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 12), tint);
      crown.position.y = 0.54;
      crown.castShadow = true;
      t.add(crown);
      t.scale.setScalar(s);
      root.add(t);
    };
    addTree(-3.2, -1.35, 0.88, sageMat);
    addTree(3.25, -1.25, 0.92, sageSoftMat);
    addTree(-1.85, -2.9, 0.72, sageSoftMat);
    addTree(1.9, -2.85, 0.76, sageMat);

    // 1. Meal tray (covered bulk serving tray)
    const buildMealTray = () => {
      const g = new THREE.Group();
      const pan = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.24, 0.62), steelMat);
      pan.castShadow = true;
      g.add(pan);
      const rim = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.045, 0.7), steelDarkMat);
      rim.position.y = 0.1;
      g.add(rim);
      const lid = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.14, 0.64), glassLidMat);
      lid.position.y = 0.19;
      g.add(lid);
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.045, 0.07), navyMat);
      handle.position.y = 0.28;
      g.add(handle);
      const seal = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.07, 0.03), sageMat);
      seal.position.set(0, 0.02, 0.32);
      g.add(seal);
      return g;
    };

    // 2. Grocery kit (woven cloth tote with grain sack & oil bottle)
    const buildGroceryKit = () => {
      const g = new THREE.Group();
      const tote = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.52, 0.42), sageMat);
      tote.castShadow = true;
      g.add(tote);
      const label = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.04), ivoryMat);
      label.position.set(0, 0.02, 0.22);
      g.add(label);
      const sack = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.32, 0.24), ivoryMat);
      sack.position.set(-0.14, 0.34, 0);
      g.add(sack);
      const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.38, 12), amberMat);
      bottle.position.set(0.16, 0.36, 0);
      g.add(bottle);
      const handle = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.03, 8, 18, Math.PI), navyMat);
      handle.position.set(0, 0.28, 0);
      g.add(handle);
      return g;
    };

    // 3. Clothing bundle (neatly folded layers tied with ivory ribbon)
    const buildClothingBundle = () => {
      const g = new THREE.Group();
      const l1 = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.18, 0.52), navyLightMat);
      l1.position.y = -0.15;
      l1.castShadow = true;
      g.add(l1);
      const l2 = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.17, 0.48), coralSoftMat);
      l2.position.y = 0.02;
      l2.castShadow = true;
      g.add(l2);
      const l3 = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.15, 0.44), sageSoftMat);
      l3.position.y = 0.18;
      l3.castShadow = true;
      g.add(l3);
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.52, 0.55), ivoryMat);
      g.add(strap);
      const knot = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), ivoryMat);
      knot.position.y = 0.29;
      g.add(knot);
      return g;
    };

    // 4. School learning kit (notebook + green spine + pencil)
    const buildSchoolKit = () => {
      const g = new THREE.Group();
      const cover = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.68, 0.14), navyLightMat);
      cover.castShadow = true;
      g.add(cover);
      const pages = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.62, 0.1), ivoryMat);
      pages.position.x = 0.03;
      g.add(pages);
      const spine = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.69, 0.155), sageMat);
      spine.position.x = -0.24;
      g.add(spine);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.09, 0.15), coralMat);
      stripe.position.y = -0.1;
      g.add(stripe);
      const pencil = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.72, 10), amberMat);
      pencil.position.set(0.22, 0.08, 0.12);
      pencil.rotation.z = -0.35;
      g.add(pencil);
      return g;
    };

    const items: Array<{ key: Exclude<HotspotKey, null>; obj: THREE.Group; baseAngle: number; bobOffset: number }> = [
      { key: 'meal', obj: buildMealTray(), baseAngle: Math.PI * 0.78, bobOffset: 0 },
      { key: 'grocery', obj: buildGroceryKit(), baseAngle: Math.PI * 0.22, bobOffset: 1.5 },
      { key: 'clothing', obj: buildClothingBundle(), baseAngle: Math.PI * 1.25, bobOffset: 3.0 },
      { key: 'school', obj: buildSchoolKit(), baseAngle: Math.PI * 1.75, bobOffset: 4.5 },
    ];
    items.forEach((it) => root.add(it.obj));

    // Tiny coral & green orbital beads flowing around outer ring
    const beadGeo = new THREE.SphereGeometry(0.06, 10, 10);
    const beads: THREE.Mesh[] = [];
    for (let i = 0; i < 8; i++) {
      const b = new THREE.Mesh(beadGeo, i % 2 === 0 ? coralSoftMat : sageSoftMat);
      root.add(b);
      beads.push(b);
    }

    // Gentle drag rotation & click-to-expand story
    let targetRotY = 0;
    let currentRotY = 0;
    let isPointerDown = false;
    let startX = 0;
    let lastX = 0;
    let movedDist = 0;

    const onPointerDown = (e: PointerEvent) => {
      isPointerDown = true;
      startX = e.clientX;
      lastX = e.clientX;
      movedDist = 0;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (isPointerDown) {
        const dx = e.clientX - lastX;
        lastX = e.clientX;
        movedDist = Math.abs(e.clientX - startX);
        if (movedDist > 8) targetRotY = THREE.MathUtils.clamp(targetRotY + dx * 0.008, -1.2, 1.2);
      } else if (!reducedMotion) {
        const rect = container.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
        targetRotY = nx * 0.42;
      }
    };
    const onPointerUp = (e: PointerEvent) => {
      if (!isPointerDown) return;
      isPointerDown = false;
      if (movedDist < 10 && e.target === canvas) onLaunchRef.current();
    };
    const onPointerLeave = () => {
      if (!isPointerDown) targetRotY = 0;
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      const w = container.clientWidth || 560;
      const h = container.clientHeight || 400;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(container);

    const tmpScale = new THREE.Vector3();

    const updateScene = (t: number) => {
      const activeSpot = hotspotRef.current;
      const orbitSpeed = reducedMotion ? 0 : 0.16;

      items.forEach((item) => {
        const isSelected = activeSpot === item.key;
        const a = item.baseAngle + t * orbitSpeed;
        const radius = isSelected ? 2.28 : 2.72 + (reducedMotion ? 0 : Math.sin(t * 0.7 + item.bobOffset) * 0.14);
        const y = 0.88 + (isSelected ? 0.36 : 0) + (reducedMotion ? 0 : Math.sin(t * 1.45 + item.bobOffset) * 0.12);
        item.obj.position.set(Math.cos(a) * radius, y, Math.sin(a) * radius * 0.78);
        item.obj.rotation.y = -a + Math.PI / 2 + (reducedMotion ? 0 : Math.sin(t * 0.9 + item.bobOffset) * 0.15);

        const targetS = isSelected ? 1.24 : hoveredRef.current ? 1.0 : 0.94;
        tmpScale.set(targetS, targetS, targetS);
        item.obj.scale.lerp(tmpScale, 0.1);
      });

      beads.forEach((bead, i) => {
        const ba = (i / beads.length) * Math.PI * 2 + (reducedMotion ? 0 : t * 0.24);
        bead.position.set(Math.cos(ba) * 2.72, 0.12 + Math.sin(t * 2 + i) * 0.04, Math.sin(ba) * 2.12);
      });

      const phase = (t * 0.42) % 1;
      auraRing.scale.setScalar(0.95 + phase * 0.32);
      (auraRing.material as THREE.MeshBasicMaterial).opacity = (1 - phase) * 0.28;

      currentRotY += (targetRotY - currentRotY) * 0.07;
      root.rotation.y = currentRotY;
    };

    updateScene(0);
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
    const ry = (px - 0.5) * 5;
    const rx = (0.5 - py) * 4;
    if (tiltRafRef.current) cancelAnimationFrame(tiltRafRef.current);
    tiltRafRef.current = requestAnimationFrame(() => {
      el.style.transform = `perspective(1200px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-2px)`;
    });
  };

  return (
    <div className="hero-scene-wrap">
      <div
        ref={shellRef}
        className={`hero-scene-shell saath-hub-shell ${hovered ? 'is-hovered' : ''}`}
        onPointerEnter={() => setHovered(true)}
        onPointerMove={handleShellMove}
        onPointerLeave={() => {
          setHovered(false);
          if (tiltRafRef.current) cancelAnimationFrame(tiltRafRef.current);
          if (shellRef.current) shellRef.current.style.transform = '';
        }}
      >
        <div className="hero-scene-hud-top">
          <span className="hero-city-pill">
            <IconMapPin size={12} />
            SAATH Hub · {cityConfig.label} demo
          </span>
          <button
            ref={launchButtonRef}
            type="button"
            id="launch-story-btn"
            className="hero-play-pill"
            onClick={onLaunchStory}
            aria-label={`Open 5-step community support story for ${cityConfig.label}`}
          >
            <span className="hero-play-dot" aria-hidden="true">
              <IconPlay size={11} />
            </span>
            See story
          </button>
        </div>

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
            aria-label={`SAATH community hub illustration for ${cityConfig.label}. Click to open story.`}
          >
            <div className="fallback-stage">
              <div className="fallback-hub">
                <div className="fallback-hub-sub">Community hub</div>
                <span>SAATH · {cityConfig.label}</span>
              </div>
              <div className="fallback-hub fallback-hub--ngo">
                <div className="fallback-hub-sub">4 support pillars</div>
                <span>Meals · Kits · Wear · Books</span>
              </div>
            </div>
          </button>
        ) : (
          <div ref={containerRef} className="hero-scene-canvas-host" />
        )}

        <div className="hero-scene-bottom-hud">
          <div className="hero-hotspots-row" role="group" aria-label="Inspect orbiting community support items">
            {([
              ['meal', 'Meal tray'],
              ['grocery', 'Grocery kit'],
              ['clothing', 'Clothing'],
              ['school', 'School kit'],
            ] as Array<[Exclude<HotspotKey, null>, string]>).map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={`scene-tag scene-tag--btn ${hotspot === key ? 'is-active' : ''}`}
                onClick={() => setHotspot((prev) => (prev === key ? null : key))}
                aria-pressed={hotspot === key}
              >
                <span
                  className={`scene-dot ${
                    key === 'meal' ? 'scene-dot--donor' : key === 'clothing' ? 'scene-dot--ngo' : 'scene-dot--route'
                  }`}
                />
                {label}
              </button>
            ))}
          </div>
          <p className="hero-beat-caption" style={{ marginTop: 4 }}>
            Tap an item to inspect how community support comes together around the <strong>{cityConfig.label}</strong> hub (demo).
          </p>
        </div>
      </div>
      <p className="hero-scene-hint">
        Illustrative community-hub scene — all organisations, drives, and figures are fictional demo content.
      </p>
    </div>
  );
};
