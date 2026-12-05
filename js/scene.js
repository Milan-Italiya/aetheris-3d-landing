/**
 * Three.js Interactive 3D Background Scene
 * Renders a sculptural glowing core, orbital rings, and a 2,400-particle field
 * driven by pointer parallax, scroll progress, and mode toggles.
 */
(function () {
  const canvas = document.getElementById("bg-canvas");
  if (!canvas || typeof THREE === "undefined") {
    return;
  }

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Scene, Camera, Renderer
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x05060b, 0.032);

  const camera = new THREE.PerspectiveCamera(
    55,
    window.innerWidth / window.innerHeight,
    0.1,
    120
  );
  camera.position.set(0, 0, 12);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputEncoding = THREE.sRGBEncoding;

  // Lighting
  const ambientLight = new THREE.AmbientLight(0x88aaff, 0.45);
  scene.add(ambientLight);

  const cyanLight = new THREE.PointLight(0x38bdf8, 3.2, 40);
  cyanLight.position.set(6, 5, 8);
  scene.add(cyanLight);

  const violetLight = new THREE.PointLight(0x8b5cf6, 2.8, 40);
  violetLight.position.set(-7, -4, 6);
  scene.add(violetLight);

  const pinkLight = new THREE.PointLight(0xec4899, 1.8, 35);
  pinkLight.position.set(0, 8, -4);
  scene.add(pinkLight);

  // Sculptural Centerpiece Group
  const coreGroup = new THREE.Group();
  coreGroup.position.set(2.4, 0, 0);
  scene.add(coreGroup);

  // Inner faceted crystal mesh
  const crystalGeometry = new THREE.IcosahedronGeometry(2.15, 1);
  const crystalMaterial = new THREE.MeshStandardMaterial({
    color: 0x16223d,
    emissive: 0x0f2547,
    roughness: 0.22,
    metalness: 0.78,
    flatShading: true,
  });
  const crystalMesh = new THREE.Mesh(crystalGeometry, crystalMaterial);
  coreGroup.add(crystalMesh);

  // Outer glowing wireframe shell
  const shellGeometry = new THREE.IcosahedronGeometry(2.45, 2);
  const shellMaterial = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    wireframe: true,
    transparent: true,
    opacity: 0.34,
  });
  const shellMesh = new THREE.Mesh(shellGeometry, shellMaterial);
  coreGroup.add(shellMesh);

  // Orbital rings
  const ringPrimary = new THREE.Mesh(
    new THREE.TorusGeometry(3.45, 0.032, 16, 120),
    new THREE.MeshBasicMaterial({
      color: 0x8b5cf6,
      transparent: true,
      opacity: 0.55,
    })
  );
  ringPrimary.rotation.x = Math.PI * 0.35;
  ringPrimary.rotation.y = Math.PI * 0.12;
  coreGroup.add(ringPrimary);

  const ringSecondary = new THREE.Mesh(
    new THREE.TorusGeometry(4.15, 0.022, 16, 140),
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.36,
    })
  );
  ringSecondary.rotation.x = -Math.PI * 0.28;
  ringSecondary.rotation.y = Math.PI * 0.4;
  coreGroup.add(ringSecondary);

  // Particle Nebula Field (2,400 vertices)
  const particleCount = 2400;
  const positions = new Float32Array(particleCount * 3);
  const colors = new Float32Array(particleCount * 3);

  const palette = [
    new THREE.Color(0x38bdf8),
    new THREE.Color(0x8b5cf6),
    new THREE.Color(0xe2e8f0),
    new THREE.Color(0xec4899),
  ];

  for (let i = 0; i < particleCount; i++) {
    const i3 = i * 3;
    const radius = 5 + Math.random() * 28;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);

    positions[i3] = radius * Math.sin(phi) * Math.cos(theta);
    positions[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
    positions[i3 + 2] = radius * Math.cos(phi) - 6;

    const picked = palette[i % palette.length];
    colors[i3] = picked.r;
    colors[i3 + 1] = picked.g;
    colors[i3 + 2] = picked.b;
  }

  const particleGeometry = new THREE.BufferGeometry();
  particleGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  particleGeometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

  const particleMaterial = new THREE.PointsMaterial({
    size: 0.085,
    vertexColors: true,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const particleField = new THREE.Points(particleGeometry, particleMaterial);
  scene.add(particleField);

  // Interaction State
  const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
  let scrollProgress = 0;
  let currentMode = "nebula";

  const modePresets = {
    nebula: {
      shellColor: 0x38bdf8,
      shellOpacity: 0.34,
      crystalEmissive: 0x0f2547,
      ringPrimaryColor: 0x8b5cf6,
      particleSize: 0.085,
      pulseSpeed: 1.0,
    },
    wireframe: {
      shellColor: 0x22d3ee,
      shellOpacity: 0.72,
      crystalEmissive: 0x06101e,
      ringPrimaryColor: 0x38bdf8,
      particleSize: 0.06,
      pulseSpeed: 0.65,
    },
    pulse: {
      shellColor: 0xec4899,
      shellOpacity: 0.5,
      crystalEmissive: 0x3b0d3f,
      ringPrimaryColor: 0xf472b6,
      particleSize: 0.115,
      pulseSpeed: 2.1,
    },
  };

  function applySceneMode(mode) {
    if (!modePresets[mode]) return;
    currentMode = mode;
    const preset = modePresets[mode];
    shellMaterial.color.setHex(preset.shellColor);
    shellMaterial.opacity = preset.shellOpacity;
    crystalMaterial.emissive.setHex(preset.crystalEmissive);
    ringPrimary.material.color.setHex(preset.ringPrimaryColor);
    particleMaterial.size = preset.particleSize;
  }

  // Expose mode setter for UI controls in main.js
  window.AetherisScene = {
    setMode: applySceneMode,
  };

  function updateScrollProgress() {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    scrollProgress = maxScroll > 0 ? Math.min(Math.max(window.scrollY / maxScroll, 0), 1) : 0;
  }

  window.addEventListener(
    "pointermove",
    (event) => {
      pointer.targetX = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.targetY = -(event.clientY / window.innerHeight) * 2 + 1;
    },
    { passive: true }
  );

  window.addEventListener("scroll", updateScrollProgress, { passive: true });
  updateScrollProgress();

  // Responsive Resize
  function handleResize() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Center the 3D object on smaller screens
    coreGroup.position.x = width < 860 ? 0 : 2.4;
  }

  window.addEventListener("resize", handleResize);
  handleResize();

  // Animation Loop
  const clock = new THREE.Clock();
  let animationFrameId = null;

  function animate() {
    animationFrameId = requestAnimationFrame(animate);

    const elapsed = clock.getElapsedTime();
    const preset = modePresets[currentMode];

    // Smooth pointer damping
    pointer.x += (pointer.targetX - pointer.x) * 0.05;
    pointer.y += (pointer.targetY - pointer.y) * 0.05;

    if (!prefersReducedMotion) {
      crystalMesh.rotation.x = elapsed * 0.16;
      crystalMesh.rotation.y = elapsed * 0.24;

      shellMesh.rotation.x = -elapsed * 0.1;
      shellMesh.rotation.y = elapsed * 0.18;

      const breath = 1 + Math.sin(elapsed * 1.4 * preset.pulseSpeed) * 0.035;
      shellMesh.scale.setScalar(breath);

      ringPrimary.rotation.z = elapsed * 0.22;
      ringSecondary.rotation.z = -elapsed * 0.16;

      particleField.rotation.y = elapsed * 0.025 + pointer.x * 0.15;
      particleField.rotation.x = pointer.y * 0.12;
    }

    // Scroll-driven choreography
    const baseDesktopX = window.innerWidth < 860 ? 0 : 2.4;
    const targetCoreX = baseDesktopX - scrollProgress * (window.innerWidth < 860 ? 0 : 4.2);
    coreGroup.position.x += (targetCoreX - coreGroup.position.x) * 0.06;
    coreGroup.position.y = Math.sin(scrollProgress * Math.PI) * 0.8 + pointer.y * 0.35;

    camera.position.x += (pointer.x * 0.85 - camera.position.x) * 0.05;
    camera.position.y += (pointer.y * 0.55 - camera.position.y) * 0.05;
    camera.position.z = 12 - scrollProgress * 3.2;
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
  }

  // Pause rendering when tab is hidden to conserve battery
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && animationFrameId !== null) {
      cancelAnimationFrame(animationFrameId);
      animationFrameId = null;
    } else if (!document.hidden && animationFrameId === null) {
      clock.getDelta();
      animate();
    }
  });

  animate();
})();
