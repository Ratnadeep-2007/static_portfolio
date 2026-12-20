import {
  AmbientLight, BoxGeometry, CylinderGeometry, DirectionalLight, Group, InstancedMesh,
  Matrix4, Mesh, MeshStandardMaterial, OrthographicCamera, PlaneGeometry, Quaternion,
  Scene, ShaderMaterial, SphereGeometry, TorusGeometry, Vector3, WebGLRenderer,
} from 'three';

const material = (color, roughness = .58, metalness = .08) =>
  new MeshStandardMaterial({ color, roughness, metalness });

function mesh(group, geometry, paint, x = 0, y = 0, z = 0) {
  const item = new Mesh(geometry, paint);
  item.position.set(x, y, z);
  group.add(item);
  return item;
}

function makeGimbal(scene) {
  const instrument = new Group();
  const inner = new Group();
  const middle = new Group();
  scene.add(instrument);
  instrument.add(middle, inner);

  const enamel = material(0xb6371c, .34, .14);
  const dullRed = material(0x803026, .58, .15);
  const copper = material(0xc77547, .36, .43);
  const charcoal = material(0x37344a, .46, .18);
  const cream = material(0xf8ead3, .54, .03);
  const brass = material(0xf2b06a, .42, .16);

  mesh(instrument, new TorusGeometry(1.83, .086, 18, 120), enamel);
  mesh(instrument, new TorusGeometry(1.94, .023, 12, 112), dullRed, 0, 0, .04);
  mesh(instrument, new TorusGeometry(1.69, .029, 12, 112), copper);
  mesh(middle, new TorusGeometry(1.45, .063, 18, 100), copper);
  mesh(middle, new TorusGeometry(1.34, .02, 10, 90), dullRed);
  mesh(inner, new TorusGeometry(1.03, .093, 18, 90), charcoal);
  const arc = mesh(inner, new TorusGeometry(1.03, .117, 18, 55, Math.PI * .63), enamel);
  arc.rotation.z = -.75;

  const tickGeometry = new BoxGeometry(.13, .045, .027);
  const majorTicks = new InstancedMesh(tickGeometry, brass, 12);
  const ticks = new InstancedMesh(tickGeometry, dullRed, 36);
  const transform = new Matrix4();
  const orientation = new Quaternion();
  const zAxis = new Vector3(0, 0, 1);
  const position = new Vector3();
  const scale = new Vector3(1, 1, 1);
  let major = 0, minor = 0;
  for (let index = 0; index < 48; index++) {
    const angle = index * Math.PI / 24;
    const strong = index % 4 === 0;
    const radius = strong ? 1.72 : 1.76;
    position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, .096);
    orientation.setFromAxisAngle(zAxis, angle);
    scale.set(strong ? 1 : .48, strong ? 1 : .65, 1);
    transform.compose(position, orientation, scale);
    if (strong) majorTicks.setMatrixAt(major++, transform);
    else ticks.setMatrixAt(minor++, transform);
  }
  instrument.add(ticks, majorTicks);

  const bearing = new CylinderGeometry(.14, .14, .42, 20);
  const cap = new CylinderGeometry(.195, .195, .095, 24);
  for (const x of [-1.65, 1.65]) {
    mesh(instrument, bearing, charcoal, x).rotation.z = Math.PI / 2;
    mesh(instrument, cap, copper, x * 1.17).rotation.z = Math.PI / 2;
  }
  for (const y of [-1.21, 1.21]) {
    mesh(middle, bearing, dullRed, 0, y);
    mesh(middle, cap, cream, 0, y * 1.2);
  }
  mesh(inner, new SphereGeometry(.53, 40, 28), cream);
  mesh(inner, new TorusGeometry(.54, .027, 12, 70), enamel).rotation.x = Math.PI / 2;
  mesh(inner, new TorusGeometry(.44, .013, 10, 60), copper, 0, .3, 0).rotation.x = Math.PI / 2;
  mesh(inner, new SphereGeometry(.103, 20, 16), enamel, 0, .53);
  mesh(instrument, new SphereGeometry(.106, 20, 16), brass, 0, 1.86, .032);

  const shadow = mesh(scene, new PlaneGeometry(6.5, 5.9), new ShaderMaterial({
    transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 v; void main(){v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec2 v; void main(){vec2 p=(v-.5)*2.; float a=pow(max(0.,1.-dot(p,p)),2.4)*.24; gl_FragColor=vec4(.34,.12,.08,a);}',
  }), .12, -1.99, -.05);
  shadow.rotation.x = -Math.PI / 2;
  return { instrument, middle, inner };
}

export function mount(stage, motion) {
  const canvas = stage.querySelector('canvas');
  const controls = stage.querySelector('.model-controls');
  const instruction = stage.querySelector('[data-model-instruction]');
  let renderer;
  try {
    const context = canvas.getContext('webgl2', { alpha: true, antialias: true });
    if (!context) return;
    renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  } catch {
    return;
  }
  const scene = new Scene();
  const camera = new OrthographicCamera(-3.1, 3.1, 2.4, -2.4, .1, 30);
  camera.position.set(.3, 3.1, 8);
  camera.lookAt(0, -.08, 0);
  scene.add(new AmbientLight(0xfff1dc, 1.5));
  const key = new DirectionalLight(0xfff5e9, 3.2);
  key.position.set(-4, 6, 5);
  scene.add(key);
  const fill = new DirectionalLight(0xffae80, 1.1);
  fill.position.set(3, -1, 3);
  scene.add(fill);
  const { instrument, middle, inner } = makeGimbal(scene);

  let targetYaw = -.37;
  let targetPitch = -.19;
  let scroll = 0;
  let visible = true;
  let lost = false;
  let frame = 0;
  let drag;
  instrument.rotation.set(-.19, -.37, -.29);
  middle.rotation.set(.58, .47, .12);
  inner.rotation.set(-.72, -.66, .5);

  const enabled = () => !motion.matches && !lost;
  function draw() {
    frame = 0;
    if (!enabled() || !visible || document.hidden) return;
    const yaw = targetYaw + scroll * .45;
    const innerAngle = -.66 - targetYaw * .45 + scroll * .38;
    instrument.rotation.y += (yaw - instrument.rotation.y) * .15;
    instrument.rotation.x += (targetPitch - instrument.rotation.x) * .15;
    inner.rotation.y += (innerAngle - inner.rotation.y) * .15;
    renderer.render(scene, camera);
    stage.dataset.renderer = 'webgl';
    if (Math.abs(yaw - instrument.rotation.y) > .001 ||
        Math.abs(targetPitch - instrument.rotation.x) > .001 ||
        Math.abs(innerAngle - inner.rotation.y) > .001) wake();
  }

  function wake() {
    if (enabled() && visible && !document.hidden && !frame) frame = requestAnimationFrame(draw);
  }

  function resize() {
    if (!enabled()) return;
    const { width, height } = stage.getBoundingClientRect();
    if (!width || !height) return;
    const vertical = 2.4;
    const horiz = vertical * width / height;
    camera.left = -horiz;
    camera.right = horiz;
    camera.top = vertical;
    camera.bottom = -vertical;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.65));
    renderer.setSize(width, height, false);
    wake();
  }

  function updateScroll() {
    if (!enabled() || !visible) return;
    const rect = stage.getBoundingClientRect();
    scroll = Math.min(1, Math.max(0, (140 - rect.top) / rect.height));
    wake();
  }

  function sync() {
    controls.hidden = !enabled();
    instruction.hidden = !enabled();
    if (enabled()) {
      resize();
      updateScroll();
    } else {
      cancelAnimationFrame(frame);
      frame = 0;
      stage.dataset.renderer = 'poster';
    }
  }

  for (const button of controls.querySelectorAll('button')) {
    button.addEventListener('click', () => {
      targetYaw += Number(button.dataset.turn) * .43;
      wake();
    });
  }
  canvas.addEventListener('pointerdown', event => {
    if (!enabled() || event.button !== 0 || !event.isPrimary) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    targetYaw += (event.clientX - drag.x) * .009;
    targetPitch = Math.min(.7, Math.max(-.7, targetPitch + (event.clientY - drag.y) * .006));
    drag.x = event.clientX;
    drag.y = event.clientY;
    wake();
  });
  canvas.addEventListener('lostpointercapture', () => { drag = undefined; });
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    lost = true;
    sync();
  });
  canvas.addEventListener('webglcontextrestored', () => {
    lost = false;
    sync();
  });
  motion.addEventListener('change', sync);
  document.addEventListener('visibilitychange', wake);
  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    updateScroll();
  }).observe(stage);
  sync();
  return updateScroll;
}
