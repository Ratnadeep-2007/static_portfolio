import {
  AmbientLight,
  BoxGeometry,
  CatmullRomCurve3,
  CylinderGeometry,
  DirectionalLight,
  EdgesGeometry,
  ExtrudeGeometry,
  Group,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  OctahedronGeometry,
  PlaneGeometry,
  OrthographicCamera,
  Scene,
  ShaderMaterial,
  Shape,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector3,
  WebGLRenderer,
} from 'three';

const pt = (x, y, z) => new Vector3(x, y, z);
const mat = (color, roughness = 0.56, metalness = 0.04) =>
  new MeshStandardMaterial({ color, roughness, metalness });

function roundedTray(width, depth, height, radius = 0.22) {
  const x = width / 2;
  const z = depth / 2;
  const r = Math.min(radius, x * 0.45, z * 0.45);
  const shape = new Shape();
  shape.moveTo(-x + r, -z);
  shape.lineTo(x - r, -z);
  shape.quadraticCurveTo(x, -z, x, -z + r);
  shape.lineTo(x, z - r);
  shape.quadraticCurveTo(x, z, x - r, z);
  shape.lineTo(-x + r, z);
  shape.quadraticCurveTo(-x, z, -x, z - r);
  shape.lineTo(-x, -z + r);
  shape.quadraticCurveTo(-x, -z, -x + r, -z);
  const geo = new ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: true,
    bevelThickness: 0.032,
    bevelSize: 0.032,
    bevelSegments: 3,
    curveSegments: 8,
  });
  geo.rotateX(-Math.PI / 2);
  return geo;
}

function addMesh(parent, geo, material, x = 0, y = 0, z = 0) {
  const mesh = new Mesh(geo, material);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

function buildDiorama(scene) {
  const root = new Group();
  scene.add(root);

  const plum = mat(0x231433, 0.52, 0.08);
  const plumSoft = mat(0x4b2d73, 0.55);
  const lilac = mat(0xe6daff, 0.62);
  const lilacMid = mat(0xc7b1ff, 0.52);
  const sky = mat(0xcbebff, 0.58);
  const skyStrong = mat(0x74bdf8, 0.48);
  const citrus = mat(0xe8f54a, 0.42);
  const tangerine = mat(0xff8e2b, 0.44);
  const ivory = mat(0xfffdf8, 0.66);
  const edgeMat = new LineBasicMaterial({ color: 0x231433, transparent: true, opacity: 0.55 });

  // Soft grounded studio shadow
  const shadow = new Mesh(
    new PlaneGeometry(9.2, 5.8),
    new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader:
        'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader:
        'varying vec2 vUv; void main(){ vec2 d = (vUv - 0.5) * 2.0; float a = pow(max(0.0, 1.0 - dot(d, d)), 2.2) * 0.14; gl_FragColor = vec4(0.14, 0.08, 0.22, a); }',
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(0, -1.02, 0);
  root.add(shadow);

  // Architectural stepped base plinth (lilac outer tray + sky inner pad)
  const plinth = new Group();
  plinth.position.set(0, -0.78, 0);
  root.add(plinth);
  addMesh(plinth, roundedTray(6.2, 3.6, 0.18, 0.28), lilac, 0, -0.05, 0);
  const skyPadGeo = roundedTray(5.3, 2.85, 0.11, 0.22);
  const skyPad = addMesh(plinth, skyPadGeo, sky, 0, 0.12, 0);
  skyPad.add(new LineSegments(new EdgesGeometry(skyPadGeo, 28), new LineBasicMaterial({ color: 0x5c7ea8, transparent: true, opacity: 0.3 })));

  // Corner brass/citrus registration pins
  const pinGeo = new CylinderGeometry(0.06, 0.06, 0.14, 16);
  for (const px of [-2.42, 2.42]) {
    for (const pz of [-1.22, 1.22]) {
      addMesh(plinth, pinGeo, plumSoft, px, 0.2, pz);
    }
  }

  // Central Provenance Crystal / Prism
  const coreGroup = new Group();
  coreGroup.position.set(0, 0.18, 0);
  root.add(coreGroup);

  const pedestalGeo = new CylinderGeometry(0.62, 0.76, 0.22, 24);
  addMesh(coreGroup, pedestalGeo, plum, 0, -0.45, 0);
  addMesh(coreGroup, new CylinderGeometry(0.54, 0.54, 0.06, 24), citrus, 0, -0.31, 0);

  const crystalGeo = new OctahedronGeometry(0.72, 0);
  const crystal = addMesh(coreGroup, crystalGeo, lilacMid, 0, 0.36, 0);
  crystal.scale.set(1, 1.18, 1);
  crystal.add(new LineSegments(new EdgesGeometry(crystalGeo), edgeMat));

  const haloGeo = new TorusGeometry(0.95, 0.036, 12, 48);
  const halo = addMesh(coreGroup, haloGeo, tangerine, 0, 0.26, 0);
  halo.rotation.x = Math.PI * 0.42;
  halo.rotation.y = 0.25;

  // Four asymmetrical project monoliths
  const nodeConfigs = [
    {
      id: 'olyder',
      basePos: pt(-2.25, -0.1, 0.72),
      orbitPos: pt(-2.95, 0.36, 1.1),
      tiltY: 0.24,
      build(g) {
        const slabGeo = roundedTray(1.22, 0.84, 0.22, 0.12);
        const slab = addMesh(g, slabGeo, plum, 0, 0, 0);
        slab.add(new LineSegments(new EdgesGeometry(slabGeo, 30), edgeMat));
        addMesh(g, new BoxGeometry(0.88, 0.12, 0.46), sky, -0.05, 0.24, 0);
        addMesh(g, new BoxGeometry(0.24, 0.14, 0.46), citrus, 0.46, 0.25, 0);
        addMesh(g, new CylinderGeometry(0.08, 0.08, 0.14, 16), tangerine, -0.38, 0.34, 0.16);
      },
    },
    {
      id: 'synora',
      basePos: pt(-1.68, 0.06, -0.96),
      orbitPos: pt(-2.25, 0.56, -1.38),
      tiltY: -0.18,
      build(g) {
        const cardGeo = roundedTray(1.18, 0.82, 0.18, 0.12);
        const card = addMesh(g, cardGeo, lilac, 0, 0, 0);
        card.add(new LineSegments(new EdgesGeometry(cardGeo, 30), edgeMat));
        addMesh(g, new BoxGeometry(0.32, 0.24, 0.28), plumSoft, -0.3, 0.28, -0.14);
        addMesh(g, new BoxGeometry(0.32, 0.24, 0.28), skyStrong, -0.3, 0.28, 0.18);
        addMesh(g, new BoxGeometry(0.42, 0.34, 0.44), plum, 0.25, 0.32, 0.02);
        addMesh(g, new SphereGeometry(0.085, 14, 10), citrus, 0.25, 0.54, 0.02);
      },
    },
    {
      id: 'termwise',
      basePos: pt(1.72, 0.02, -0.88),
      orbitPos: pt(2.35, 0.52, -1.32),
      tiltY: 0.2,
      build(g) {
        const trayGeo = roundedTray(1.24, 0.84, 0.18, 0.12);
        const tray = addMesh(g, trayGeo, sky, 0, 0, 0);
        tray.add(new LineSegments(new EdgesGeometry(trayGeo, 30), edgeMat));
        const heights = [0.22, 0.42, 0.18, 0.54];
        heights.forEach((h, i) => {
          const bMat = i === 2 ? tangerine : i === 3 ? plum : skyStrong;
          addMesh(g, new BoxGeometry(0.19, h, 0.34), bMat, -0.36 + i * 0.24, 0.18 + h / 2, 0.02);
        });
        addMesh(g, new BoxGeometry(0.24, 0.08, 0.24), citrus, 0.36, 0.75, 0.02);
      },
    },
    {
      id: 'contextguard',
      basePos: pt(2.22, -0.06, 0.68),
      orbitPos: pt(2.9, 0.42, 1.06),
      tiltY: -0.24,
      build(g) {
        const sheetGeo = roundedTray(1.22, 0.84, 0.16, 0.12);
        const sheet = addMesh(g, sheetGeo, ivory, 0, 0, 0);
        sheet.add(new LineSegments(new EdgesGeometry(sheetGeo, 30), edgeMat));
        addMesh(g, new BoxGeometry(0.95, 0.09, 0.56), lilacMid, 0, 0.2, 0);
        addMesh(g, new BoxGeometry(0.7, 0.1, 0.16), plum, -0.08, 0.29, -0.12);
        addMesh(g, new CylinderGeometry(0.14, 0.14, 0.08, 18), citrus, 0.34, 0.3, 0.14);
      },
    },
  ];

  const nodes = [];
  const routes = [];
  const pulses = [];

  nodeConfigs.forEach((cfg, idx) => {
    const g = new Group();
    g.position.copy(cfg.basePos);
    g.rotation.y = cfg.tiltY;
    cfg.build(g);
    root.add(g);

    // Connector curve from core pedestal to node base
    const mid = pt(cfg.basePos.x * 0.52, -0.26, cfg.basePos.z * 0.52);
    const curve = new CatmullRomCurve3([
      pt(cfg.basePos.x * 0.18, -0.36, cfg.basePos.z * 0.18),
      mid,
      pt(cfg.basePos.x * 0.92, cfg.basePos.y - 0.02, cfg.basePos.z * 0.92),
    ]);
    const tubeMat = idx % 2 === 0 ? plumSoft : skyStrong;
    addMesh(root, new TubeGeometry(curve, 36, 0.028, 8, false), tubeMat, 0, 0, 0);

    const pulse = addMesh(
      root,
      new SphereGeometry(0.068, 12, 10),
      new MeshBasicMaterial({ color: idx % 2 === 0 ? 0xff7b1c : 0xd9f036 }),
      0,
      0,
      0,
    );
    nodes.push({ group: g, cfg, focusOffset: 0 });
    routes.push(curve);
    pulses.push(pulse);
  });

  return { root, coreGroup, crystal, halo, nodes, routes, pulses };
}

export function mount(stage, reducedQuery, onFocusChange) {
  const canvas = stage.querySelector('canvas');
  const expandBtn = stage.querySelector('[data-expand]');
  const focusButtons = [...stage.querySelectorAll('[data-node]')];

  let renderer;
  try {
    const context =
      canvas.getContext('webgl2', { alpha: true, antialias: true, preserveDrawingBuffer: true }) ||
      canvas.getContext('webgl', { alpha: true, antialias: true, preserveDrawingBuffer: true });
    if (!context) return;
    renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true, preserveDrawingBuffer: true });
  } catch {
    return;
  }

  const scene = new Scene();
  const camera = new OrthographicCamera(-4, 4, 2.4, -2.4, 0.1, 40);
  camera.position.set(5.4, 4.45, 6.85);
  camera.lookAt(0, -0.02, 0);

  scene.add(new AmbientLight(0xfaf8ff, 1.55));
  const key = new DirectionalLight(0xffffff, 2.35);
  key.position.set(-3.5, 6.5, 4.5);
  scene.add(key);
  const skyFill = new DirectionalLight(0xbbe3ff, 0.95);
  skyFill.position.set(5, 3, -3.5);
  scene.add(skyFill);
  const citrusBounce = new DirectionalLight(0xf6fa9c, 0.45);
  citrusBounce.position.set(1.5, -2, 3);
  scene.add(citrusBounce);

  const diorama = buildDiorama(scene);
  const { root, coreGroup, crystal, halo, nodes, routes, pulses } = diorama;

  let raf = 0;
  let enabled = false;
  let lost = false;
  let visible = true;
  let expanded = false;
  let activeIndex = -1; // -1 = all
  let scrollProgress = 0;
  let spread = 0;
  let targetTiltX = 0;
  let targetTiltY = 0;
  let pulseStart = performance.now();

  const tmpPos = new Vector3();

  function draw(now) {
    raf = 0;
    if (!enabled || !visible || document.hidden) return;

    const targetSpread = expanded ? 1 : scrollProgress;
    spread += (targetSpread - spread) * 0.12;

    const focusYaw = activeIndex >= 0 ? -nodes[activeIndex].cfg.basePos.x * 0.08 : 0;
    const goalX = targetTiltX + scrollProgress * 0.08;
    const goalY = targetTiltY + scrollProgress * 0.28 + focusYaw;

    root.rotation.x += (goalX - root.rotation.x) * 0.11;
    root.rotation.y += (goalY - root.rotation.y) * 0.11;

    coreGroup.position.y = 0.18 + spread * 0.34;
    crystal.rotation.y = (now - pulseStart) * 0.00055 + spread * 1.1;
    halo.rotation.z = -(now - pulseStart) * 0.00042;

    nodes.forEach((node, idx) => {
      const isFocused = activeIndex === idx;
      const goalFocus = isFocused ? 1 : 0;
      node.focusOffset += (goalFocus - node.focusOffset) * 0.14;

      tmpPos.lerpVectors(node.cfg.basePos, node.cfg.orbitPos, spread);
      tmpPos.y += node.focusOffset * 0.38;
      node.group.position.copy(tmpPos);
      const scale = 1 + node.focusOffset * 0.14;
      node.group.scale.setScalar(scale);
    });

    const elapsed = Math.max(0, now - pulseStart) % 3600;
    const t = elapsed / 3600;
    routes.forEach((curve, idx) => {
      const offsetT = Math.min(0.999, Math.max(0, (t + idx * 0.22) % 1));
      curve.getPointAt(offsetT, pulses[idx].position);
      const activeScale = activeIndex === -1 || activeIndex === idx ? 1.05 : 0.45;
      pulses[idx].scale.setScalar(activeScale);
    });

    renderer.render(scene, camera);
    stage.dataset.renderer = 'webgl';

    const elapsedSinceTrigger = now - pulseStart;
    const stillSettling =
      elapsedSinceTrigger < 3800 ||
      Math.abs(targetSpread - spread) > 0.002 ||
      Math.abs(goalX - root.rotation.x) > 0.002 ||
      Math.abs(goalY - root.rotation.y) > 0.002 ||
      nodes.some(n => Math.abs((activeIndex === nodes.indexOf(n) ? 1 : 0) - n.focusOffset) > 0.005);

    if (stillSettling) wake();
  }

  function wake() {
    if (enabled && visible && !document.hidden && !raf) {
      raf = requestAnimationFrame(draw);
    }
  }

  function resize() {
    if (!enabled) return;
    const { width, height } = stage.getBoundingClientRect();
    if (!width || !height) return;
    const aspect = width / height;
    const vertical = aspect < 1.35 ? 3.62 : 2.62;
    camera.left = -vertical * aspect;
    camera.right = vertical * aspect;
    camera.top = vertical;
    camera.bottom = -vertical;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, width < 720 ? 1.5 : 1.75));
    renderer.setSize(width, height, false);
    wake();
  }

  function sync() {
    enabled = !lost && !reducedQuery.matches;
    if (expandBtn) expandBtn.hidden = !enabled;
    focusButtons.forEach(b => {
      b.hidden = !enabled;
    });
    if (!enabled) {
      cancelAnimationFrame(raf);
      raf = 0;
      stage.dataset.renderer = 'poster';
      return;
    }
    pulseStart = performance.now();
    resize();
  }

  function updateScroll() {
    if (!enabled || !visible) return;
    const rect = stage.getBoundingClientRect();
    const raw = (220 - rect.top) / (rect.height * 0.9);
    scrollProgress = Math.min(1, Math.max(0, raw));
    wake();
  }

  if (expandBtn) {
    expandBtn.addEventListener('click', () => {
      expanded = !expanded;
      expandBtn.setAttribute('aria-pressed', String(expanded));
      expandBtn.textContent = expanded ? 'Gather formation' : 'Expand formation';
      pulseStart = performance.now();
      wake();
    });
  }

  focusButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.node);
      activeIndex = activeIndex === idx ? -1 : idx;
      focusButtons.forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.node) === activeIndex)));
      onFocusChange?.(activeIndex);
      pulseStart = performance.now();
      wake();
    });
  });

  stage.addEventListener(
    'pointermove',
    event => {
      if (event.pointerType === 'touch' || !enabled) return;
      const rect = stage.getBoundingClientRect();
      targetTiltX = ((event.clientY - rect.top) / rect.height - 0.5) * 0.22;
      targetTiltY = ((event.clientX - rect.left) / rect.width - 0.5) * 0.38;
      pulseStart = Math.max(pulseStart, performance.now() - 1200);
      wake();
    },
    { passive: true },
  );

  stage.addEventListener('pointerleave', () => {
    targetTiltX = 0;
    targetTiltY = 0;
    wake();
  });

  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    lost = true;
    sync();
  });

  canvas.addEventListener('webglcontextrestored', () => {
    lost = false;
    sync();
    updateScroll();
  });

  document.addEventListener('visibilitychange', wake);
  reducedQuery.addEventListener('change', () => {
    sync();
    updateScroll();
  });
  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) {
      pulseStart = performance.now();
      updateScroll();
    }
  }).observe(stage);

  sync();
  updateScroll();
  return updateScroll;
}
