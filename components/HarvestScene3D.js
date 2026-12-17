'use client';

/**
 * HarvestScene3D — a procedural Three.js scene for the KrishiHaat hero.
 *
 * A golden "sun" with orbiting harvest fruits, drifting leaves, terraced
 * field rings and floating pollen particles. Everything is generated in
 * code (no external models/textures), reacts to the mouse with smooth
 * parallax, pauses when off-screen, and renders a single static frame
 * for users who prefer reduced motion.
 */
import { useEffect, useRef } from 'react';
import * as THREE from 'three';

// Deterministic pseudo-random so the composition is identical every load.
function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const FRUIT_COLORS = [0xf4a259, 0xe76f51, 0xf2c14e, 0x95d5b2, 0xee6c4d, 0xffd166, 0x74c69d, 0xf28482];

function makeFruit(rand, radius) {
  const group = new THREE.Group();
  const color = FRUIT_COLORS[Math.floor(rand() * FRUIT_COLORS.length)];
  const body = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 40, 40),
    new THREE.MeshPhysicalMaterial({
      color,
      roughness: 0.28,
      metalness: 0.05,
      clearcoat: 0.85,
      clearcoatRoughness: 0.35,
    }),
  );
  body.scale.y = 0.92;
  group.add(body);

  // Stem
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.07, radius * 0.1, radius * 0.55, 8),
    new THREE.MeshStandardMaterial({ color: 0x5b4636, roughness: 0.9 }),
  );
  stem.position.y = radius * 1.05;
  stem.rotation.z = 0.25;
  group.add(stem);

  // Leaf — a flattened, stretched sphere reads beautifully as a leaf.
  const leaf = new THREE.Mesh(
    new THREE.SphereGeometry(radius * 0.55, 24, 16),
    new THREE.MeshStandardMaterial({ color: 0x40916c, roughness: 0.55, side: THREE.DoubleSide }),
  );
  leaf.scale.set(1.5, 0.16, 0.55);
  leaf.position.set(radius * 0.55, radius * 1.18, 0);
  leaf.rotation.z = 0.5;
  group.add(leaf);

  return group;
}

function makeLeaf(rand) {
  const leaf = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 20, 14),
    new THREE.MeshStandardMaterial({
      color: [0x40916c, 0x74c69d, 0x2d6a4f, 0x95d5b2][Math.floor(rand() * 4)],
      roughness: 0.6,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.92,
    }),
  );
  leaf.scale.set(1.7, 0.14, 0.6);
  return leaf;
}

export default function HarvestScene3D({ className = '' }) {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const rand = seeded(20261217);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 100);
    camera.position.set(0, 0.4, 11.5);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    mount.appendChild(renderer.domElement);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';

    // ---- Lighting: warm sun + cool fill + rim -----------------------------
    scene.add(new THREE.AmbientLight(0xd8f3dc, 0.85));
    const sunLight = new THREE.DirectionalLight(0xffe3b3, 2.6);
    sunLight.position.set(5, 7, 6);
    scene.add(sunLight);
    const rimLight = new THREE.PointLight(0x74c69d, 42, 30);
    rimLight.position.set(-7, -2, 4);
    scene.add(rimLight);
    const amberGlow = new THREE.PointLight(0xf4a259, 30, 26);
    amberGlow.position.set(6, -3.5, 3);
    scene.add(amberGlow);

    const world = new THREE.Group();
    scene.add(world);

    // ---- The sun: emissive core + halo rings ------------------------------
    const sunGroup = new THREE.Group();
    sunGroup.position.set(3.4, 1.55, -2.4);
    const sun = new THREE.Mesh(
      new THREE.SphereGeometry(1.25, 48, 48),
      new THREE.MeshPhysicalMaterial({
        color: 0xffc46b,
        emissive: 0xf4a259,
        emissiveIntensity: 0.85,
        roughness: 0.35,
        clearcoat: 0.6,
      }),
    );
    sunGroup.add(sun);

    const ringMaterial = new THREE.MeshBasicMaterial({
      color: 0xffd9a0, transparent: true, opacity: 0.55, side: THREE.DoubleSide,
    });
    const rings = [];
    [1.85, 2.25, 2.7].forEach((r, i) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.016 + i * 0.006, 10, 140), ringMaterial.clone());
      ring.material.opacity = 0.6 - i * 0.16;
      ring.rotation.x = Math.PI / 2.35 + i * 0.22;
      ring.rotation.y = i * 0.5;
      rings.push(ring);
      sunGroup.add(ring);
    });
    world.add(sunGroup);

    // ---- Orbiting fruits around the sun -----------------------------------
    const orbiters = [];
    for (let i = 0; i < 7; i += 1) {
      const fruit = makeFruit(rand, 0.24 + rand() * 0.22);
      orbiters.push({
        mesh: fruit,
        radius: 2.5 + rand() * 1.5,
        speed: 0.14 + rand() * 0.16,
        phase: rand() * Math.PI * 2,
        tilt: (rand() - 0.5) * 1.1,
        spin: (rand() - 0.5) * 1.4,
      });
      world.add(fruit);
    }

    // ---- Free-floating hero fruits (foreground, large) --------------------
    const floaters = [];
    const floaterSpots = [
      [-4.9, 2.3, 0.6, 0.52], [-3.7, -1.9, 1.4, 0.42], [5.6, -1.6, 1.1, 0.58],
      [1.9, 3.1, -0.6, 0.34], [-6.1, -0.4, -1.2, 0.36], [6.4, 2.6, -1.4, 0.4],
    ];
    floaterSpots.forEach(([x, y, z, r]) => {
      const fruit = makeFruit(rand, r);
      fruit.position.set(x, y, z);
      floaters.push({ mesh: fruit, baseY: y, phase: rand() * Math.PI * 2, speed: 0.55 + rand() * 0.5, spin: (rand() - 0.5) * 0.9 });
      world.add(fruit);
    });

    // ---- Drifting leaves ----------------------------------------------------
    const leaves = [];
    for (let i = 0; i < 26; i += 1) {
      const leaf = makeLeaf(rand);
      leaf.position.set((rand() - 0.5) * 15, (rand() - 0.5) * 8.5, (rand() - 0.5) * 5 - 0.5);
      leaf.rotation.set(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI);
      leaves.push({
        mesh: leaf,
        baseY: leaf.position.y,
        phase: rand() * Math.PI * 2,
        sway: 0.35 + rand() * 0.55,
        rotSpeed: (rand() - 0.5) * 1.1,
      });
      world.add(leaf);
    }

    // ---- Terraced field rings at the base ----------------------------------
    const terraceGroup = new THREE.Group();
    terraceGroup.position.set(0, -4.35, -2.8);
    const terraceColors = [0x1b4332, 0x245c40, 0x2d6a4f, 0x40916c, 0x52b788];
    terraceColors.forEach((color, i) => {
      const terrace = new THREE.Mesh(
        new THREE.CylinderGeometry(7.6 - i * 1.18, 8.1 - i * 1.18, 0.34, 72),
        new THREE.MeshStandardMaterial({ color, roughness: 0.85 }),
      );
      terrace.position.y = i * 0.3;
      terraceGroup.add(terrace);
    });
    // Golden crop dots sprinkled on the terraces
    const dotGeometry = new THREE.SphereGeometry(0.055, 10, 10);
    const dotMaterial = new THREE.MeshBasicMaterial({ color: 0xffd166 });
    const dots = new THREE.InstancedMesh(dotGeometry, dotMaterial, 260);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < 260; i += 1) {
      const level = Math.floor(rand() * terraceColors.length);
      const radius = (7.6 - level * 1.18) * (0.35 + rand() * 0.6);
      const angle = rand() * Math.PI * 2;
      dummy.position.set(Math.cos(angle) * radius, level * 0.3 + 0.24, Math.sin(angle) * radius * 0.72);
      dummy.updateMatrix();
      dots.setMatrixAt(i, dummy.matrix);
    }
    terraceGroup.add(dots);
    world.add(terraceGroup);

    // ---- Golden pollen particles --------------------------------------------
    const particleCount = 420;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i += 1) {
      positions[i * 3] = (rand() - 0.5) * 17;
      positions[i * 3 + 1] = (rand() - 0.5) * 9.5;
      positions[i * 3 + 2] = (rand() - 0.5) * 6;
    }
    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particles = new THREE.Points(
      particleGeometry,
      new THREE.PointsMaterial({
        color: 0xffe0a3, size: 0.055, transparent: true, opacity: 0.85,
        depthWrite: false, blending: THREE.AdditiveBlending,
      }),
    );
    world.add(particles);

    // ---- Mouse parallax ------------------------------------------------------
    let targetX = 0;
    let targetY = 0;
    const onPointerMove = (event) => {
      targetX = (event.clientX / window.innerWidth - 0.5) * 2;
      targetY = (event.clientY / window.innerHeight - 0.5) * 2;
    };
    if (!reducedMotion) window.addEventListener('pointermove', onPointerMove, { passive: true });

    // ---- Sizing ----------------------------------------------------------------
    const resize = () => {
      const { clientWidth: w, clientHeight: h } = mount;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // Pull back on narrow screens so the composition still fits.
      camera.position.z = w < 640 ? 15.5 : w < 1024 ? 13 : 11.5;
      camera.updateProjectionMatrix();
    };
    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(mount);

    // ---- Animation loop (paused off-screen / hidden tab) ---------------------
    let raf = 0;
    let visible = true;
    const clock = new THREE.Clock();

    const renderFrame = () => {
      const t = clock.getElapsedTime();

      sun.rotation.y = t * 0.08;
      sunGroup.position.y = 1.55 + Math.sin(t * 0.6) * 0.14;
      rings.forEach((ring, i) => {
        ring.rotation.z = t * (0.12 + i * 0.05) * (i % 2 ? -1 : 1);
      });

      orbiters.forEach((o) => {
        const angle = o.phase + t * o.speed;
        o.mesh.position.set(
          sunGroup.position.x + Math.cos(angle) * o.radius,
          sunGroup.position.y + Math.sin(angle) * o.radius * 0.38 + Math.sin(t * 0.9 + o.phase) * 0.12,
          sunGroup.position.z + Math.sin(angle) * o.radius * 0.55,
        );
        o.mesh.rotation.y = t * o.spin;
        o.mesh.rotation.z = Math.sin(t * 0.7 + o.phase) * 0.25;
      });

      floaters.forEach((f) => {
        f.mesh.position.y = f.baseY + Math.sin(t * f.speed + f.phase) * 0.28;
        f.mesh.rotation.y = t * f.spin + f.phase;
        f.mesh.rotation.z = Math.sin(t * 0.5 + f.phase) * 0.18;
      });

      leaves.forEach((l) => {
        l.mesh.position.y = l.baseY + Math.sin(t * l.sway + l.phase) * 0.45;
        l.mesh.position.x += Math.sin(t * 0.4 + l.phase) * 0.0016;
        l.mesh.rotation.x += 0.0035 * l.rotSpeed;
        l.mesh.rotation.y += 0.005 * l.rotSpeed;
        l.mesh.rotation.z += 0.0028 * l.rotSpeed;
      });

      terraceGroup.rotation.y = t * 0.045;
      particles.rotation.y = t * 0.02;
      particles.position.y = Math.sin(t * 0.35) * 0.25;

      // Smooth parallax toward the pointer.
      world.rotation.y += ((targetX * 0.16) - world.rotation.y) * 0.045;
      world.rotation.x += ((-targetY * 0.09) - world.rotation.x) * 0.045;
      camera.position.x += ((targetX * 0.7) - camera.position.x) * 0.04;
      camera.position.y += ((0.4 - targetY * 0.45) - camera.position.y) * 0.04;
      camera.lookAt(0, 0.1, 0);

      renderer.render(scene, camera);
    };

    const loop = () => {
      if (!visible || document.hidden) { raf = 0; return; }
      renderFrame();
      raf = requestAnimationFrame(loop);
    };
    const start = () => { if (!raf && !reducedMotion) raf = requestAnimationFrame(loop); };

    const intersection = new IntersectionObserver(
      ([entry]) => { visible = entry.isIntersecting; if (visible) start(); },
      { threshold: 0.02 },
    );
    intersection.observe(mount);
    const onVisibility = () => { if (!document.hidden) start(); };
    document.addEventListener('visibilitychange', onVisibility);

    if (reducedMotion) {
      renderFrame(); // one beautiful static frame
    } else {
      start();
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('visibilitychange', onVisibility);
      resizeObserver.disconnect();
      intersection.disconnect();
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          (Array.isArray(obj.material) ? obj.material : [obj.material]).forEach((m) => m.dispose());
        }
      });
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} className={className} aria-hidden="true" />;
}
