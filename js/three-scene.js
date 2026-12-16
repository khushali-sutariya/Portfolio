(function initThreeBackdrop() {
  if (typeof THREE === "undefined") return;

  const bgCanvas = document.getElementById("three-bg-canvas");
  if (!bgCanvas) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas: bgCanvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance"
    });
  } catch (e) {
    return;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    48,
    window.innerWidth / window.innerHeight,
    0.1,
    100
  );
  camera.position.set(0, 0, 12);

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  // 1. Ambient Coordinate Starfield
  const count = 260;
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 24;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 15;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 8;
  }

  const ptGeo = new THREE.BufferGeometry();
  ptGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const ptMat = new THREE.PointsMaterial({
    color: 0xa1a8b8,
    size: 0.045,
    transparent: true,
    opacity: 0.42
  });
  const stars = new THREE.Points(ptGeo, ptMat);
  scene.add(stars);

  // 2. Subtle Orbital Hairline Rings & Wireframe Polyhedron
  const sculptureGroup = new THREE.Group();
  sculptureGroup.position.set(4.2, 0.4, -2);
  scene.add(sculptureGroup);

  const icoGeo = new THREE.IcosahedronGeometry(1.75, 1);
  const icoEdges = new THREE.EdgesGeometry(icoGeo);
  const icoMat = new THREE.LineBasicMaterial({
    color: 0x8b5cf6,
    transparent: true,
    opacity: 0.22
  });
  const crystal = new THREE.LineSegments(icoEdges, icoMat);
  sculptureGroup.add(crystal);

  function buildRing(radius, colorHex, opacity) {
    const pts = [];
    for (let i = 0; i <= 96; i++) {
      const a = (i / 96) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * radius, Math.sin(a) * radius, 0));
    }
    return new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({ color: colorHex, transparent: true, opacity })
    );
  }

  const ringA = buildRing(2.8, 0xff5a36, 0.22);
  ringA.rotation.x = Math.PI * 0.36;
  ringA.rotation.y = Math.PI * 0.2;
  sculptureGroup.add(ringA);

  const ringB = buildRing(3.4, 0x22d3ee, 0.16);
  ringB.rotation.x = -Math.PI * 0.28;
  ringB.rotation.y = Math.PI * 0.42;
  sculptureGroup.add(ringB);

  function applyTheme(theme) {
    const isLight = theme === "light";
    ptMat.color.setHex(isLight ? 0x374151 : 0xa1a8b8);
    ptMat.opacity = isLight ? 0.34 : 0.42;
    icoMat.color.setHex(isLight ? 0x6d28d9 : 0x8b5cf6);
    icoMat.opacity = isLight ? 0.22 : 0.22;
    ringA.material.color.setHex(isLight ? 0xe04826 : 0xff5a36);
    ringA.material.opacity = isLight ? 0.22 : 0.22;
    ringB.material.color.setHex(isLight ? 0x0e7490 : 0x22d3ee);
    ringB.material.opacity = isLight ? 0.18 : 0.16;
  }

  applyTheme(document.documentElement.getAttribute("data-theme") || "light");

  let targetMx = 0;
  let targetMy = 0;
  let mx = 0;
  let my = 0;
  let scrollRatio = 0;

  window.PORTFOLIO_BG_THREE = {
    setScroll(p) {
      scrollRatio = p;
    },
    setTheme: applyTheme
  };

  window.addEventListener(
    "pointermove",
    (e) => {
      targetMx = (e.clientX / window.innerWidth) * 2 - 1;
      targetMy = -(e.clientY / window.innerHeight) * 2 + 1;
    },
    { passive: true }
  );

  function updateResponsiveLayout() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);

    if (w < 768) {
      sculptureGroup.position.set(0, 1.0, -3.5);
      sculptureGroup.scale.setScalar(0.68);
    } else if (w < 1120) {
      sculptureGroup.position.set(2.4, 0.5, -2.5);
      sculptureGroup.scale.setScalar(0.84);
    } else {
      sculptureGroup.position.set(4.2, 0.4, -2);
      sculptureGroup.scale.setScalar(1);
    }
  }

  updateResponsiveLayout();
  window.addEventListener("resize", updateResponsiveLayout);

  const clock = new THREE.Clock();
  (function renderBg() {
    requestAnimationFrame(renderBg);
    const t = clock.getElapsedTime();
    mx += (targetMx - mx) * 0.05;
    my += (targetMy - my) * 0.05;

    stars.rotation.y = t * 0.02 + mx * 0.08 + scrollRatio * 0.35;
    stars.rotation.x = my * 0.06 + scrollRatio * 0.2;

    sculptureGroup.rotation.y = t * 0.12 + mx * 0.25 + scrollRatio * 1.4;
    sculptureGroup.rotation.x = my * 0.18 + scrollRatio * 0.5;
    ringA.rotation.z = t * 0.18;
    ringB.rotation.z = -t * 0.14;

    renderer.render(scene, camera);
  })();
})();
