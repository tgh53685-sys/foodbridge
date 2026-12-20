import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useReducedMotion } from '../hooks/useReducedMotion';

/**
 * Interactive, lightweight Three.js 3D diorama showing surplus food moving
 * from a donor cafe/canteen along a glowing lime route bridge toward a
 * community shelter hub, surrounded by bobbing containers & vegetables.
 * Gracefully falls back to a tactile CSS 3D diorama if WebGL is unavailable.
 */
export const FoodBridgeScene3D: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();
  const [webglFailed, setWebglFailed] = useState(false);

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
    renderer.toneMappingExposure = 1.06;

    const canvas = renderer.domElement;
    canvas.className = 'hero-scene-canvas';
    canvas.setAttribute(
      'aria-label',
      'Interactive 3D illustration showing a food donation crate moving from a donor kitchen to a community shelter'
    );
    container.appendChild(canvas);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, 4.9, 10.6);
    camera.lookAt(0, 0.45, 0);

    // Moody high-contrast studio lighting for dark ops stage
    const hemi = new THREE.HemisphereLight(0xd9f6b4, 0x0b1f18, 0.95);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff4df, 1.85);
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

    const rimLight = new THREE.DirectionalLight(0x9be055, 1.15);
    rimLight.position.set(-6, 4.5, -5);
    scene.add(rimLight);

    const orangeRim = new THREE.DirectionalLight(0xf28c4b, 0.65);
    orangeRim.position.set(6, 2.5, -4);
    scene.add(orangeRim);

    const root = new THREE.Group();
    root.rotation.y = -0.18;
    scene.add(root);

    // Shared matte clay-like materials tuned for dark stage contrast
    const mat = (color: number, roughness = 0.68, metalness = 0.04) =>
      new THREE.MeshStandardMaterial({ color, roughness, metalness });

    const creamMat = mat(0xeaf0ea, 0.72);
    const sageBaseMat = mat(0x163127, 0.8);
    const soilMat = mat(0x0c1b15, 0.88);
    const forestMat = mat(0x1e4c3c, 0.62);
    const forestLightMat = mat(0x2fb074, 0.6);
    const limeMat = new THREE.MeshStandardMaterial({
      color: 0x9be055,
      emissive: 0x4e8c18,
      emissiveIntensity: 0.45,
      roughness: 0.35,
    });
    const orangeMat = new THREE.MeshStandardMaterial({
      color: 0xf28c4b,
      emissive: 0x8a380c,
      emissiveIntensity: 0.28,
      roughness: 0.45,
    });
    const kraftMat = mat(0xdca96e, 0.75);
    const kraftDarkMat = mat(0x9f703d, 0.82);
    const warmWindowMat = new THREE.MeshStandardMaterial({
      color: 0xffdf94,
      emissive: 0xffa638,
      emissiveIntensity: 0.95,
      roughness: 0.25,
    });
    const tomatoMat = mat(0xe55644, 0.4);
    const carrotMat = mat(0xf48435, 0.52);
    const leafMat = mat(0x52c45a, 0.58);

    // ---------- Floating Island Base ----------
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

    // Subtle lime locator ring around base perimeter
    const ringGeo = new THREE.TorusGeometry(4.42, 0.035, 10, 80);
    const ringMesh = new THREE.Mesh(ringGeo, limeMat);
    ringMesh.rotation.x = Math.PI / 2;
    ringMesh.scale.set(1.22, 0.68, 1);
    ringMesh.position.y = -0.02;
    root.add(ringMesh);

    // Soft cream path strip connecting hubs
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

    // ---------- Left Hub: Donor Kitchen / Cafe ----------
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

    // Striped awning on donor front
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

    // Warm windows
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

    // Stacked kraft box beside donor
    const sideCrate = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.28, 0.34),
      kraftMat
    );
    sideCrate.position.set(0.86, 0.28, 0.32);
    sideCrate.rotation.y = 0.3;
    sideCrate.castShadow = true;
    donorGroup.add(sideCrate);

    // ---------- Right Hub: Community Shelter / NGO ----------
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

    // Warm pitched roof
    const roofGeo = new THREE.ConeGeometry(1.22, 0.78, 4);
    const ngoRoof = new THREE.Mesh(roofGeo, orangeMat);
    ngoRoof.position.y = 1.62;
    ngoRoof.rotation.y = Math.PI / 4;
    ngoRoof.scale.set(1.08, 1, 0.92);
    ngoRoof.castShadow = true;
    ngoGroup.add(ngoRoof);

    // Cozy arched doorway glow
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

    // Orange pin marker hovering above NGO hub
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

    // ---------- Stylized Trees ----------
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

    // ---------- Delivery Bridge Route Arc ----------
    const arcCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-2.15, 1.28, 0.22),
      new THREE.Vector3(0, 3.35, 0.05),
      new THREE.Vector3(2.15, 1.32, 0.22)
    );

    const routeTube = new THREE.Mesh(
      new THREE.TubeGeometry(arcCurve, 48, 0.055, 12, false),
      limeMat
    );
    routeTube.castShadow = false;
    root.add(routeTube);

    // Small stepping orbs along arc
    const beadGeo = new THREE.SphereGeometry(0.065, 12, 12);
    const beads: THREE.Mesh[] = [];
    for (let i = 0; i < 6; i++) {
      const bead = new THREE.Mesh(beadGeo, i % 2 === 0 ? creamMat : orangeMat);
      root.add(bead);
      beads.push(bead);
    }

    // ---------- Traveling 3D Food Donation Box ----------
    const crateGroup = new THREE.Group();
    const crateBase = new THREE.Mesh(
      new THREE.BoxGeometry(0.76, 0.5, 0.62),
      kraftMat
    );
    crateBase.castShadow = true;
    crateGroup.add(crateBase);

    // Forest green band around box
    const crateBand = new THREE.Mesh(
      new THREE.BoxGeometry(0.79, 0.13, 0.65),
      forestMat
    );
    crateBand.position.y = -0.02;
    crateGroup.add(crateBand);

    // Fresh lime seal ribbon on top
    const crateRibbon = new THREE.Mesh(
      new THREE.BoxGeometry(0.8, 0.06, 0.14),
      limeMat
    );
    crateRibbon.position.y = 0.26;
    crateGroup.add(crateRibbon);

    const crateRibbonCross = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.06, 0.66),
      limeMat
    );
    crateRibbonCross.position.y = 0.26;
    crateGroup.add(crateRibbonCross);

    // Peeking food container & mini carrot peeking out
    const peekLid = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.16, 0.08, 18),
      creamMat
    );
    peekLid.position.set(-0.16, 0.31, -0.08);
    crateGroup.add(peekLid);

    const peekTomato = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 14, 14),
      tomatoMat
    );
    peekTomato.position.set(0.18, 0.32, 0.06);
    crateGroup.add(peekTomato);

    root.add(crateGroup);

    // ---------- Floating Food Props (Container, Carrot, Tomato) ----------
    // 1. Food Container (front-left float)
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

    // 2. Stylized Carrot (front-right float)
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

    // 3. Glossy Tomato (near center-top left)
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

    // Soft ambient leaf sparkles floating around bridge
    const sparkleGeo = new THREE.OctahedronGeometry(0.065, 0);
    const sparkles: Array<{ mesh: THREE.Mesh; base: THREE.Vector3; speed: number; phase: number }> = [];
    const sparkleCoords = [
      new THREE.Vector3(-1.35, 2.55, -0.3),
      new THREE.Vector3(1.2, 2.75, -0.4),
      new THREE.Vector3(0.15, 3.65, -0.2),
      new THREE.Vector3(-0.6, 1.95, 0.9),
      new THREE.Vector3(0.85, 1.8, 0.8),
    ];
    sparkleCoords.forEach((pos, idx) => {
      const sp = new THREE.Mesh(sparkleGeo, idx % 2 === 0 ? limeMat : orangeMat);
      sp.position.copy(pos);
      root.add(sp);
      sparkles.push({ mesh: sp, base: pos, speed: 1.1 + idx * 0.18, phase: idx * 1.3 });
    });

    // Interactive drag / pointer parallax
    let targetRotY = -0.18;
    let targetRotX = 0.04;
    let currentRotY = targetRotY;
    let currentRotX = targetRotX;
    let isDragging = false;
    let lastX = 0;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      lastX = e.clientX;
      canvas.setPointerCapture?.(e.pointerId);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (isDragging) {
        const dx = e.clientX - lastX;
        lastX = e.clientX;
        targetRotY = THREE.MathUtils.clamp(targetRotY + dx * 0.008, -0.9, 0.9);
      } else if (!reducedMotion) {
        const rect = container.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        targetRotY = -0.18 + nx * 0.28;
        targetRotX = 0.04 + ny * 0.12;
      }
    };
    const onPointerUp = () => {
      isDragging = false;
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    // Resize observer
    const onResize = () => {
      const w = container.clientWidth || 560;
      const h = container.clientHeight || 455;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(container);

    // Render helper at given elapsed time (seconds)
    const updateScene = (t: number) => {
      // Smooth traveling crate gliding from Donor -> NGO
      const progress = reducedMotion ? 0.5 : (t * 0.22) % 1;
      const easedProgress = 0.06 + 0.88 * progress;
      const pos = arcCurve.getPointAt(THREE.MathUtils.clamp(easedProgress, 0.04, 0.96));
      crateGroup.position.copy(pos);
      crateGroup.position.y += 0.28 + Math.sin(t * 2.6) * 0.04;
      const tangent = arcCurve.getTangentAt(THREE.MathUtils.clamp(easedProgress, 0.04, 0.96));
      crateGroup.rotation.z = tangent.y * 0.35;
      crateGroup.rotation.y = Math.sin(t * 1.4) * 0.08;

      // Beads pulse along route
      beads.forEach((bead, i) => {
        const bp = ((i / beads.length) + (reducedMotion ? 0 : t * 0.16)) % 1;
        bead.position.copy(arcCurve.getPointAt(bp));
        bead.scale.setScalar(0.8 + 0.35 * Math.sin(t * 3 + i));
      });

      // Gentle bobbing props
      containerProp.position.y = 0.62 + Math.sin(t * 1.8) * 0.08;
      containerProp.rotation.y = 0.38 + Math.sin(t * 0.9) * 0.14;

      carrotProp.position.y = 0.72 + Math.sin(t * 1.6 + 1.2) * 0.09;
      carrotProp.rotation.z = -0.52 + Math.sin(t * 1.1) * 0.08;

      tomatoProp.position.y = 0.42 + Math.sin(t * 2.0 + 2.2) * 0.06;

      pinGroup.position.y = 2.38 + Math.sin(t * 2.2) * 0.08;

      sparkles.forEach((s) => {
        s.mesh.position.y = s.base.y + Math.sin(t * s.speed + s.phase) * 0.12;
        s.mesh.rotation.y = t * 0.8 + s.phase;
        s.mesh.rotation.x = t * 0.5;
      });

      // Ease camera rotation
      currentRotY += (targetRotY - currentRotY) * 0.08;
      currentRotX += (targetRotX - currentRotX) * 0.08;
      root.rotation.y = currentRotY;
      root.rotation.x = currentRotX;
    };

    // Draw initial frame immediately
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

    if (!reducedMotion) {
      animate();
    }

    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, [reducedMotion]);

  return (
    <div className="hero-scene-shell">
      {webglFailed ? (
        <div
          className="hero-fallback-3d"
          aria-label="3D food sharing route illustration from donor to community shelter"
        >
          <div className="fallback-stage">
            <div className="fallback-arc" />
            <div className="fallback-crate">Box</div>
            <div className="fallback-hub">
              <div style={{ fontSize: '1.35rem', marginBottom: 4 }}>🍽️</div>
              Donor Kitchen
            </div>
            <div className="fallback-hub fallback-hub--ngo">
              <div style={{ fontSize: '1.35rem', marginBottom: 4 }}>🏠</div>
              Community Hub
            </div>
          </div>
        </div>
      ) : (
        <div ref={containerRef} style={{ width: '100%', height: '100%' }} />
      )}

      <div className="hero-scene-legend">
        <span className="scene-tag">
          <span className="scene-dot scene-dot--donor" /> Donor kitchen
        </span>
        <span className="scene-tag">
          <span className="scene-dot scene-dot--route" /> Surplus route
        </span>
        <span className="scene-tag">
          <span className="scene-dot scene-dot--ngo" /> Local NGO
        </span>
      </div>
    </div>
  );
};
