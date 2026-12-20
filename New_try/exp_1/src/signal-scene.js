import {
  AmbientLight, BoxGeometry, CatmullRomCurve3, CylinderGeometry,
  DirectionalLight, EdgesGeometry, ExtrudeGeometry, Group, LineBasicMaterial, LineSegments,
  Mesh, MeshBasicMaterial, MeshStandardMaterial, OrthographicCamera, PlaneGeometry,
  Scene, ShaderMaterial, Shape, SphereGeometry, TubeGeometry, Vector3, WebGLRenderer,
} from 'three';

const point = (x, y, z) => new Vector3(x, y, z);
const clay = (color, roughness = .63) => new MeshStandardMaterial({ color, roughness });
const unlit = color => new MeshBasicMaterial({ color });
const clamp = value => Math.min(1, Math.max(0, value));
const steps = ['input', 'process', 'evidence'];
const stepAt = progress => Math.min(steps.length - 1, Math.floor(progress * steps.length));

function roundedSlab(width, depth, height) {
  const x = width / 2, z = depth / 2, r = .16;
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
  const geometry = new ExtrudeGeometry(shape, {
    depth: height - .068, bevelEnabled: true, bevelThickness: .034,
    bevelSize: .034, bevelSegments: 3, curveSegments: 8,
  });
  geometry.rotateX(-Math.PI / 2);
  return geometry;
}

function add(parent, geometry, material, x, y, z) {
  const mesh = new Mesh(geometry, material);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

function makeBoard(parent, size, colors, coordinates) {
  const board = new Group();
  board.position.set(...coordinates);
  parent.add(board);
  add(board, roundedSlab(...size), colors.map(color => clay(color)), 0, 0, 0);
  return board;
}

function drawTrace(board, path, radius, material) {
  const route = new CatmullRomCurve3(path.map(([x, z]) => point(x, .172, z)), false, 'catmullrom', .11);
  add(board, new TubeGeometry(route, 70, radius, 8), material, 0, 0, 0);
  return route;
}

function makeSculpture(scene) {
  const sculpture = new Group();
  scene.add(sculpture);
  const pale = clay(0xa4b8ed);
  const blue = clay(0x2049de, .43);
  const orange = clay(0xf36b3e, .48);
  const porcelain = clay(0xf3f6ff);
  const metal = clay(0x718cdd, .45);
  const stud = new CylinderGeometry(.077, .077, .15, 16);
  const collar = new CylinderGeometry(.145, .145, .06, 24);
  const base = makeBoard(sculpture, [4.72, 3.08, .20], [0x4668d1, 0x243b9a], [0, -.61, .08]);
  const middle = makeBoard(sculpture, [4.36, 2.86, .19], [0xc3d2ff, 0x718cdd], [.02, -.11, .025]);
  const top = makeBoard(sculpture, [4.08, 2.64, .18], [0xffffff, 0xd5e1ff], [.09, .36, -.08]);

  const rail = new BoxGeometry(4.28, .035, .048);
  add(base, rail, pale, 0, .06, 1.567);
  add(base, rail, pale, 0, .06, -1.567);
  const pegHousing = new BoxGeometry(.13, .09, .17);
  for (let i = 0; i < 12; i++) {
    add(base, pegHousing, i % 4 === 0 ? orange : pale, i * .23 - 1.28, .045, 1.6);
  }

  for (const x of [-1.78, 1.78]) {
    for (const z of [-1.04, 1.04]) {
      add(top, collar, pale, x, .160, z);
      add(top, stud, porcelain, x, .18, z);
      add(middle, collar, blue, x, .176, z);
      add(base, collar, pale, x, .18, z);
    }
  }

  const route = drawTrace(top, [
    [-1.64, .53], [-1.16, .53], [-1.05, .43], [-1.05, -.48], [-.92, -.6],
    [-.32, -.6], [-.2, -.48], [-.2, .48], [-.08, .59], [.56, .59], [.68, .47],
    [.68, -.36], [.79, -.46], [1.48, -.46],
  ], .043, blue);
  drawTrace(top, [[-.98, .82], [-.48, .82], [-.36, .7], [-.36, .19]], .014, pale);
  drawTrace(top, [[.9, .89], [1.42, .89], [1.54, .77], [1.54, .19]], .014, pale);
  drawTrace(top, [[-.74, -.92], [.06, -.92], [.16, -.82], [.16, -.36]], .014, pale);
  const processRoute = drawTrace(middle, [[-1.51, .62], [-.61, .62], [-.44, .45], [-.44, -.45], [.75, -.45], [.94, -.26], [.94, .62], [1.6, .62]], .055, blue);
  const evidenceRoute = drawTrace(base, [[-1.5, .72], [-.81, .72], [-.55, .48], [.34, .48], [.56, .72], [1.46, .72]], .042, porcelain);

  for (const [x, z, material] of [[-1.64, .53, blue], [-.2, .1, porcelain], [.68, .23, porcelain], [1.48, -.46, orange]]) {
    add(top, collar, material, x, .199, z);
    add(top, stud, material, x, .226, z);
  }
  const chipShape = new BoxGeometry(.51, .105, .36);
  const chip = add(top, chipShape, blue, .25, .204, -.33);
  chip.add(new LineSegments(new EdgesGeometry(chipShape), new LineBasicMaterial({color: 0xb3caff})));
  for (let i = 0; i < 4; i++) {
    add(top, pegHousing, metal, .075 + i * .116, .146, -.105);
    add(top, pegHousing, metal, .075 + i * .116, .146, -.56);
  }
  const pulseGeometry = new SphereGeometry(.085, 14, 10);
  const pulseMaterial = unlit(0xff8e55);
  const signals = [[top, route], [middle, processRoute], [base, evidenceRoute]]
    .map(([board, trace]) => ({ trace, pulse: add(board, pulseGeometry, pulseMaterial, 0, 0, 0) }));
  const shadow = new Mesh(new PlaneGeometry(7.7, 5.7), new ShaderMaterial({
    transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 uvPoint; void main(){uvPoint=uv; gl_Position=projectionMatrix * modelViewMatrix * vec4(position,1.0);}',
    fragmentShader: 'varying vec2 uvPoint; void main(){vec2 d=(uvPoint-.5)*2.; float a=pow(max(0.,1.-dot(d,d)),2.2)*.22; gl_FragColor=vec4(.11,.20,.53,a);}',
  }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(.18, -.91, .13);
  scene.add(shadow);
  return { sculpture, top, middle, base, signals };
}

export function mount(stage, reduced) {
  const canvas = stage.querySelector('canvas');
  const control = stage.querySelector('[data-layers]');
  let renderer;
  try {
    const context = canvas.getContext('webgl2', { alpha: true, antialias: true });
    if (!context) return;
    renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  } catch {
    return;
  }
  const scene = new Scene();
  const camera = new OrthographicCamera(-4, 4, 3.2, -3.2, .1, 40);
  camera.position.set(5.5, 4.5, 7.1);
  camera.lookAt(0, .08, 0);
  scene.add(new AmbientLight(0xffffff, 1.7));
  const key = new DirectionalLight(0xffffff, 2.65);
  key.position.set(-3, 6, 4);
  scene.add(key);
  const rim = new DirectionalLight(0x9bacff, .7);
  rim.position.set(4, 2, -4);
  scene.add(rim);

  const { sculpture, top, middle, base, signals } = makeSculpture(scene);
  let frame = 0;
  let enabled = false;
  let lost = false;
  let visible = true;
  let open = false;
  let scroll = 0;
  let split = 0;
  let targetX = 0;
  let targetY = 0;
  let pulseStart = 0;
  let lastFrame = 0;

  function showStep(step) {
    if (stage.dataset.signalStep !== steps[step]) stage.dataset.signalStep = steps[step];
  }

  function draw(now) {
    frame = 0;
    if (!enabled || !visible || document.hidden) return;
    const blend = 1 - Math.exp(-Math.min(85, now - lastFrame) / 104);
    lastFrame = now;
    const goal = open ? 1 : scroll;
    split += (goal - split) * blend;
    sculpture.rotation.x += (targetX - sculpture.rotation.x) * blend;
    const yaw = targetY + split * .43;
    sculpture.rotation.y += (yaw - sculpture.rotation.y) * blend;
    top.position.y = .36 + split * .83;
    middle.position.x = .02 - split * .29;
    middle.position.z = .025 + split * .31;
    base.position.y = -.61 - split * .65;

    const elapsed = now - pulseStart;
    const progress = open ? clamp(elapsed / 2200) : split;
    const step = stepAt(progress);
    const intro = !open && scroll === 0 && split < .002 ? clamp(elapsed / 2000) : 1;
    const alongTrace = intro < 1 ? intro : clamp(progress * steps.length - step);
    for (const [index, { trace, pulse }] of signals.entries()) {
      pulse.visible = index === step && (progress >= .002 || intro < 1);
      if (!pulse.visible) continue;
      trace.getPointAt(alongTrace, pulse.position);
      pulse.position.y += .08;
      pulse.scale.setScalar(1 + .18 * Math.sin(Math.PI * alongTrace));
    }
    if (open) showStep(step);
    renderer.render(scene, camera);
    stage.dataset.renderer = 'webgl';
    if (intro < 1 || (open && progress < 1) || Math.abs(goal - split) > .001 ||
        Math.abs(targetX - sculpture.rotation.x) > .002 ||
        Math.abs(yaw - sculpture.rotation.y) > .002) wake();
  }

  function wake() {
    if (enabled && visible && !document.hidden && !frame) frame = requestAnimationFrame(draw);
  }

  function resize() {
    if (!enabled) return;
    const { width, height } = stage.getBoundingClientRect();
    if (!width || !height) return;
    const aspect = width / height;
    const vertical = 3.02;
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
    enabled = !lost && !reduced.matches;
    control.hidden = !enabled;
    if (!enabled) {
      cancelAnimationFrame(frame);
      frame = 0;
      stage.dataset.renderer = 'poster';
      delete stage.dataset.signalStep;
      return;
    }
    pulseStart = performance.now();
    resize();
  }

  function updateScroll() {
    if (!enabled || !visible) return;
    const rect = stage.getBoundingClientRect();
    const start = Math.max(0, scrollY + rect.top - innerHeight * .47);
    scroll = clamp((scrollY - start) / Math.max(220, rect.height * .84));
    if (!open) showStep(stepAt(scroll));
    wake();
  }

  control.addEventListener('click', () => {
    open = !open;
    control.setAttribute('aria-pressed', String(open));
    pulseStart = performance.now();
    updateScroll();
  });
  stage.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch' || !enabled) return;
    const rect = stage.getBoundingClientRect();
    targetX = ((event.clientY - rect.top) / rect.height - .5) * .24;
    targetY = ((event.clientX - rect.left) / rect.width - .5) * .38;
    wake();
  }, { passive: true });
  stage.addEventListener('pointerleave', () => {
    targetX = 0;
    targetY = 0;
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
  reduced.addEventListener('change', () => {
    sync();
    updateScroll();
  });
  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    updateScroll();
  }).observe(stage);
  sync();
  updateScroll();
  return updateScroll;
}
