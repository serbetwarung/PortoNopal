// 3D scenes: the hero diorama and the close-up of the RIKUB unit.
// Run `npm install` then `npm run build` to regenerate ../scene.js.
import * as T from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import glb from './rikub.glb';

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = s => document.querySelector(s);
const lerp = T.MathUtils.lerp;

// Small seeded generator, so the field looks the same on every visit.
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

const loadUnit = () => new Promise((ok, no) =>
  new GLTFLoader().parse(glb.buffer.slice(glb.byteOffset, glb.byteOffset + glb.byteLength), '', g => {
    const o = g.scene;                       // modelled lying down, in metres
    o.rotation.x = Math.PI / 2;
    o.traverse(m => { if (m.isMesh) m.castShadow = m.receiveShadow = true; });
    const box = new T.Box3().setFromObject(o), c = box.getCenter(new T.Vector3());
    o.position.sub(c);
    const wrap = new T.Group(); wrap.add(o);
    wrap.userData.h = box.max.y - box.min.y;
    ok(wrap);
  }, no));

function makeRenderer(canvas, shadows) {
  const r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  r.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  r.toneMapping = T.NeutralToneMapping;
  r.shadowMap.enabled = shadows;
  r.shadowMap.type = T.PCFSoftShadowMap;
  return r;
}
function envFor(r) {
  const p = new T.PMREMGenerator(r), t = p.fromScene(new RoomEnvironment(), 0.04).texture;
  p.dispose();
  return t;
}

// Runs `frame` only while the canvas is on screen.
function loop(canvas, frame) {
  let on = false, last = 0;
  const tick = t => { if (!on) return; const dt = Math.min((t - last) / 1000, 0.05); last = t; frame(dt, t / 1000); requestAnimationFrame(tick); };
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !on) { on = true; last = performance.now(); requestAnimationFrame(tick); } else if (!e.isIntersecting) on = false;
  }).observe(canvas);
}

/* ---------------------------------------------- Padi the robot, used twice */
// Stands about 2 units tall, faces +z, and hands back the parts that move.
function makeRobot(parent) {
  const M = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.75, ...o });
  const add = (g, m, x, y, z, p) => { const o = new T.Mesh(g, typeof m === 'string' ? M(m) : m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const ball = (a, n = 18) => new T.SphereGeometry(a, n, Math.ceil(n * 0.7)), rod = (a, b, h, n = 14) => new T.CylinderGeometry(a, b, h, n);
  const group = (x, y, z, p) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); return g; };
  const bot = group(0, 0, 0, parent), shell = M('#fdfdf8', { roughness: 0.35 }), dark = M('#12261d', { roughness: 0.2 }), red = '#d63d22', glow = new T.MeshBasicMaterial({ color: '#a8f06a', toneMapped: false });
  const body = group(0, 0.62, 0, bot); add(new RoundedBoxGeometry(0.74, 0.72, 0.56, 5, 0.2), shell, 0, 0, 0, body); add(new RoundedBoxGeometry(0.78, 0.13, 0.6, 3, 0.06), red, 0, -0.16, 0, body);
  const badge = add(ball(0.1), '#8fbf4d', 0, 0.1, 0.27, body); badge.scale.set(0.55, 1, 0.35); badge.rotation.z = -0.5;
  const legs = [-1, 1].map(s => { const l = group(s * 0.19, 0.32, 0, bot); add(rod(0.09, 0.1, 0.2), dark, 0, -0.12, 0, l); add(new RoundedBoxGeometry(0.27, 0.15, 0.38, 3, 0.07), red, 0, -0.24, 0.05, l); return l; });
  const arms = [-1, 1].map(s => { const a = group(s * 0.4, 0.78, 0, bot); add(ball(0.1), red, 0, 0, 0, a); add(rod(0.055, 0.055, 0.36), shell, 0, -0.2, 0, a); add(ball(0.09), dark, 0, -0.4, 0, a); return a; });
  const lens = group(0, -0.44, 0.06, arms[1]); add(rod(0.025, 0.03, 0.24), '#8a5a2c', 0, 0, 0.12, lens).rotation.x = Math.PI / 2; add(new T.TorusGeometry(0.15, 0.025, 10, 32), red, 0, 0, 0.38, lens).rotation.x = Math.PI / 2; const glass = add(rod(0.14, 0.14, 0.012, 30), M('#cfeffa', { transparent: true, opacity: 0.45, roughness: 0.05 }), 0, 0, 0.38, lens); glass.castShadow = false;
  const head = group(0, 1.3, 0, bot); add(new RoundedBoxGeometry(0.92, 0.68, 0.64, 6, 0.24), shell, 0, 0, 0, head); add(new RoundedBoxGeometry(0.74, 0.46, 0.1, 5, 0.05), dark, 0, -0.01, 0.3, head);
  const eyes = [-1, 1].map(s => add(ball(0.066), glow, s * 0.17, 0.045, 0.35, head)); eyes.forEach(e => { e.scale.z = 0.3; e.castShadow = false; });
  const smile = add(new T.TorusGeometry(0.085, 0.018, 8, 20, Math.PI), glow, 0, -0.07, 0.355, head); smile.rotation.z = Math.PI; smile.castShadow = false;
  const mouth = add(ball(0.055), glow, 0, -0.12, 0.35, head); mouth.scale.set(1.2, 0.6, 0.3); mouth.visible = false; mouth.castShadow = false;
  const hat = group(0, 0.3, 0, head); add(new T.ConeGeometry(0.76, 0.4, 40), '#e3bd6b', 0, 0.16, 0, hat); add(new T.TorusGeometry(0.75, 0.022, 8, 48).rotateX(Math.PI / 2), '#b98a3a', 0, -0.03, 0, hat); add(rod(0.012, 0.012, 0.16, 8), dark, 0, 0.42, 0, hat); const lampMat = M(red, { emissive: red, emissiveIntensity: 0.2 }); add(ball(0.055), lampMat, 0, 0.52, 0, hat);
  return { bot, body, arms, legs, head, eyes, smile, mouth, hat, lampMat };
}

/* ------------------------------------------------------------------ hero */
function hero() {
  const canvas = $('#world'), stage = $('#top');
  const r = makeRenderer(canvas, true);
  const scene = new T.Scene();
  scene.environment = envFor(r); scene.environmentIntensity = 0.35;
  const hemi = new T.HemisphereLight('#e8f7ff', '#7b8a4a', 1.5); scene.add(hemi);
  const sun = new T.DirectionalLight('#fff1d6', 3);
  sun.position.set(-3, 13, 9); sun.castShadow = true;
  const big = innerWidth > 800 ? 2048 : 1024;
  sun.shadow.mapSize.set(big, big); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 32 });
  scene.add(sun);

  const world = new T.Group(); scene.add(world);
  const mats = {};
  const mat = (c, o = {}) => mats[c + JSON.stringify(o)] ??= new T.MeshStandardMaterial({ color: c, roughness: 0.85, ...o });
  const add = (geo, m, x = 0, y = 0, z = 0, parent = world) => {
    const o = new T.Mesh(geo, typeof m === 'string' ? mat(m) : m);
    o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o;
  };
  const box = (w, h, d, rad = 0.06) => new RoundedBoxGeometry(w, h, d, 3, Math.min(rad, w / 2.01, h / 2.01, d / 2.01));
  const cyl = (a, b, h, n = 20) => new T.CylinderGeometry(a, b, h, n);
  const group = (x, z, yaw = 0) => { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = yaw; world.add(g); return g; };

  // Ground: turf over two soil layers
  add(box(14.4, 0.4, 10.4, 0.2), '#7da544', 0, -0.2, 0);
  add(box(14.2, 0.7, 10.2, 0.2), '#8a5a36', 0, -0.66, 0);
  add(box(13.9, 0.6, 9.9, 0.25), '#5f3b25', 0, -1.15, 0);

  // Yard and canal
  add(box(5.1, 0.06, 9.4, 0.03), '#e9d6a8', 4.35, 0.02, 0);
  const water = new T.MeshStandardMaterial({ color: '#3fa9c4', roughness: 0.15, metalness: 0.1 });
  add(box(8.6, 0.06, 1.35, 0.03), water, -2.65, 0.02, 2.95);

  // Paddies
  const X = [-6.7, -3.9, -1.4, 1.3], Z = [-3.1, -0.5, 2.05];
  const plot = new T.MeshStandardMaterial({ color: '#6f9a58', roughness: 0.3 });
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++)
    add(box(X[i + 1] - X[i] - 0.4, 0.05, Z[j + 1] - Z[j] - 0.4, 0.02), plot, (X[i] + X[i + 1]) / 2, 0.03, (Z[j] + Z[j + 1]) / 2);

  // Rice, with a vegetation index per plant and a sweep that reveals it
  const blade = (a, lean) => {
    const g = new T.BufferGeometry(), w = 0.035, c = Math.cos(a), s = Math.sin(a), p = [];
    const at = (o, h, l) => p.push(c * l - s * o, h, s * l + c * o);
    at(-w, 0, 0); at(w, 0, 0); at(w * 0.8, 0.24, lean * 0.4);
    at(-w, 0, 0); at(w * 0.8, 0.24, lean * 0.4); at(-w * 0.8, 0.24, lean * 0.4);
    at(-w * 0.8, 0.24, lean * 0.4); at(w * 0.8, 0.24, lean * 0.4); at(0, 0.44, lean);
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(Array.from({ length: 27 }, (_, i) => i % 3 === 1 ? 1 : 0), 3));
    return g;
  };
  const tuft = mergeGeometries([0, 1, 2, 3, 4].map(i => blade(i * 1.257, 0.12 + (i % 3) * 0.05)));
  const spots = [];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++)
    for (let x = X[i] + 0.36; x < X[i + 1] - 0.3; x += 0.2) for (let z = Z[j] + 0.36; z < Z[j + 1] - 0.3; z += 0.2)
      spots.push([x + (rnd() - 0.5) * 0.07, z + (rnd() - 0.5) * 0.07]);
  const uni = { uTime: { value: 0 }, uSweep: { value: -8 } };
  const riceMat = new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: 0.8 });
  riceMat.onBeforeCompile = s => {
    Object.assign(s.uniforms, uni);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 aIndex;uniform float uTime,uSweep;varying float vGlow;')
      .replace('#include <color_vertex>', `#include <color_vertex>
        float wx=instanceMatrix[3].x,wz=instanceMatrix[3].z;
        vColor.rgb=mix(aIndex,vColor.rgb,step(uSweep,wx));
        vColor.rgb*=.62+position.y*1.1;
        vGlow=smoothstep(.3,0.,abs(wx-uSweep));`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        transformed.x+=sin(uTime*1.6+instanceMatrix[3].x*1.3+instanceMatrix[3].z)*.16*position.y;`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vGlow;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(1.,1.,.85)*vGlow*.8;');
  };
  const rice = new T.InstancedMesh(tuft, riceMat, spots.length), idx = new Float32Array(spots.length * 3);
  const m4 = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), col = new T.Color();
  const ramp = ['#c4161c', '#ee6a3c', '#f6d36b', '#7cc05c', '#157a3c'].map(c => new T.Color(c));
  spots.forEach(([x, z], i) => {
    const s = 0.85 + rnd() * 0.45;
    m4.compose(new T.Vector3(x, 0.04, z), q.setFromAxisAngle(up, rnd() * 6), new T.Vector3(s, s, s));
    rice.setMatrixAt(i, m4);
    rice.setColorAt(i, col.setHSL(0.235 + rnd() * 0.045, 0.62, 0.4 + rnd() * 0.08));
    // Weak along two edges and in one patch, healthy elsewhere
    let v = 0.86 + 0.12 * Math.sin(x * 1.7) * Math.cos(z * 2.1);
    v -= 0.75 * Math.exp(-(((x + 6.7) / 0.7) ** 2)) + 0.6 * Math.exp(-(((z + 3.1) / 0.45) ** 2)) + 0.65 * Math.exp(-(((x + 0.3) ** 2 + (z - 1.1) ** 2) / 0.5));
    v = T.MathUtils.clamp(v + (rnd() - 0.5) * 0.12, 0, 0.999) * 4;
    col.copy(ramp[v | 0]).lerp(ramp[(v | 0) + 1], v % 1).toArray(idx, i * 3);
  });
  tuft.setAttribute('aIndex', new T.InstancedBufferAttribute(idx, 3));
  rice.receiveShadow = true; world.add(rice);

  // Village houses along the back edge
  const roof = (w, h, d) => { const g = new T.CylinderGeometry(0.02, 1, h, 4, 1); g.rotateY(Math.PI / 4); g.scale(w / 1.414, 1, d / 1.414); return g; };
  [[-5.9, 1.2], [-4.2, 1.5], [-2.5, 1.1]].forEach(([x, w], i) => {
    add(box(w * 0.85, 0.7, 0.8, 0.02), ['#f6ead2', '#ffffff', '#f3d9b4'][i], x, 0.35, -4.2);
    add(roof(w * 1.2, 0.6, 1.25), ['#c9512f', '#b5432a', '#d4683c'][i], x, 1, -4.2);
    add(box(0.2, 0.4, 0.04, 0.01), '#6a3f27', x, 0.22, -3.79);
  });

  // Coconut palms
  const leafShape = new T.Shape(); leafShape.moveTo(0, 0); leafShape.quadraticCurveTo(0.5, 0.24, 1.15, 0); leafShape.quadraticCurveTo(0.5, -0.24, 0, 0);
  const leaf = new T.ShapeGeometry(leafShape, 8); leaf.rotateX(-Math.PI / 2);
  { const p = leaf.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setY(i, 0.35 * x - 0.6 * x * x - Math.abs(p.getZ(i)) * 0.5); } leaf.computeVertexNormals(); }
  const leafMat = new T.MeshStandardMaterial({ color: '#3d8b3a', side: T.DoubleSide, roughness: 0.7 });
  const crowns = [];
  [[-0.7, -4.3, 2.7], [0.3, -4.6, 2.1], [6.7, -4.5, 2.5], [-6.7, 4.6, 2.2]].forEach(([x, z, h]) => {
    const g = group(x, z, rnd() * 6);
    for (let i = 0; i < 5; i++) add(cyl(0.075, 0.095, h / 5 + 0.02, 8), i % 2 ? '#9a7448' : '#8a6640', 0.02 * i * i, h / 10 + i * h / 5, 0, g);
    const c = new T.Group(); c.position.set(0.36, h, 0); g.add(c); crowns.push(c);
    for (let i = 0; i < 9; i++) { const l = add(leaf, leafMat, 0, 0, 0, c); l.rotation.y = i * 0.7; l.scale.setScalar(0.85 + (i % 3) * 0.12); }
    for (let i = 0; i < 3; i++) add(new T.SphereGeometry(0.09, 10, 8), '#c8a23a', Math.cos(i * 2.1) * 0.12, -0.08, Math.sin(i * 2.1) * 0.12, c);
  });

  // RIKUB unit on its stand
  const unit = group(3.5, 3.3, Math.PI / 4);
  add(box(1.9, 0.3, 1.1, 0.08), '#a9713f', 0, 0.15, 0, unit);
  add(box(2.2, 0.12, 1.4, 0.05), '#7d4f2b', 0, 0.06, 0, unit);

  // Phone running the wallet app
  const phone = group(5.3, 1.2, Math.PI / 4);
  let screenMat;
  {
    const c = document.createElement('canvas'); c.width = 270; c.height = 570;
    const g = c.getContext('2d'), R = (f, x, y, w, h, rad) => { g.fillStyle = f; g.beginPath(); g.roundRect(x, y, w, h, rad); g.fill(); };
    R('#fbf6ff', 0, 0, 270, 570, 0); R('#b99a00', 0, 0, 270, 96, 0);
    g.fillStyle = '#fff'; g.font = '700 27px sans-serif'; g.textAlign = 'center'; g.fillText('DarbeCoin', 135, 68);
    R('#0d6b43', 18, 120, 234, 104, 12); g.fillStyle = '#ffd84a'; g.font = '800 26px sans-serif'; g.fillText('VOUCHER', 135, 180);
    ['#f5a63a', '#fb5a5a', '#4a8cff'].forEach((f, i) => R(f, 18, 246 + i * 72, 234, 58, 12));
    R('#fff', 0, 490, 270, 80, 0); g.fillStyle = '#b99a00'; g.beginPath(); g.arc(135, 496, 32, 0, 7); g.fill(); R('#fff', 122, 483, 26, 26, 5);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
    const p = new T.Group(); p.position.y = 1.28; p.rotation.x = -0.12; phone.add(p);
    add(box(1.12, 2.24, 0.14, 0.1), mat('#23262b', { roughness: 0.3 }), 0, 0, 0, p);
    add(new T.PlaneGeometry(1.0, 2.1), screenMat = new T.MeshStandardMaterial({ map: t, roughness: 0.25, emissive: '#fff', emissiveMap: t, emissiveIntensity: 0.35 }), 0, 0, 0.073, p).castShadow = false;
    add(box(1.4, 0.16, 0.7, 0.06), '#ffffff', 0, 0.08, 0, phone);
  }

  // Servers under a cloud
  const rack = group(5.9, -2.0, Math.PI / 4), leds = [];
  [-0.62, 0.02, 0.66].forEach((x, i) => {
    const h = [1.3, 1.65, 1.1][i];
    add(box(0.56, h, 0.6, 0.04), mat('#2f3b46', { roughness: 0.5 }), x, h / 2 + 0.05, 0, rack);
    for (let k = 0; k * 0.2 < h - 0.25; k++) {
      add(box(0.46, 0.13, 0.03, 0.01), '#465663', x, 0.2 + k * 0.2, 0.3, rack);
      const l = add(new T.CircleGeometry(0.025, 10), new T.MeshBasicMaterial({ color: '#7dff9b' }), x + 0.16, 0.2 + k * 0.2, 0.32, rack);
      l.castShadow = false; leds.push(l);
    }
  });
  const cloud = new T.Group(); cloud.position.y = 2.65; rack.add(cloud);
  [[0, 0, 0.5], [-0.52, -0.1, 0.36], [0.52, -0.08, 0.38], [0.2, 0.2, 0.38], [-0.24, 0.14, 0.34]].forEach(([x, y, s]) =>
    add(new T.SphereGeometry(s, 24, 18), mat('#ffffff', { roughness: 1 }), x, y, 0, cloud));

  // Navy ship for the PT PAL internship
  const ship = group(-1.3, 2.95), hs = new T.Shape();
  hs.moveTo(-0.95, -0.24); hs.lineTo(0.55, -0.24); hs.quadraticCurveTo(0.95, -0.15, 1.15, 0); hs.quadraticCurveTo(0.95, 0.15, 0.55, 0.24); hs.lineTo(-0.95, 0.24); hs.closePath();
  const hull = new T.ExtrudeGeometry(hs, { depth: 0.3, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }); hull.rotateX(-Math.PI / 2);
  add(hull, '#8b98a3', 0, 0.08, 0, ship);
  add(box(0.95, 0.22, 0.32, 0.03), '#c9d2d8', -0.15, 0.52, 0, ship);
  add(box(0.42, 0.24, 0.26, 0.03), '#e7ecef', 0, 0.74, 0, ship);
  add(box(0.05, 0.08, 0.22, 0.01), '#1e3340', 0.2, 0.77, 0, ship);
  add(cyl(0.02, 0.03, 0.55, 8), '#5d6a74', -0.08, 1.1, 0, ship);
  const radar = add(box(0.34, 0.06, 0.05, 0.02), '#e2462b', -0.08, 1.34, 0, ship);
  add(cyl(0.09, 0.11, 0.12, 14), '#66747e', 0.62, 0.48, 0, ship);
  { const b = add(cyl(0.022, 0.022, 0.36, 8), '#66747e', 0.8, 0.52, 0, ship); b.rotation.z = Math.PI / 2 - 0.12; }

  // Open-air classroom
  const hut = group(2.6, -3.5);
  add(box(1.9, 0.18, 1.5, 0.04), '#a9713f', 0, 0.12, 0, hut);
  for (const x of [-0.8, 0.8]) for (const z of [-0.6, 0.6]) add(cyl(0.05, 0.05, 1.35, 8), '#7d4f2b', x, 0.85, z, hut);
  add(roof(2.35, 0.8, 1.95), '#d9a94f', 0, 1.88, 0, hut);
  add(box(1.15, 0.66, 0.05, 0.02), '#f2f2ee', -0.05, 0.92, -0.5, hut);
  {
    const pts = []; for (let i = 0; i <= 40; i++) pts.push(new T.Vector3(-0.5 + i * 0.0225, 0.92 + Math.sin(i * 0.5) * 0.12 * Math.sin(i * 0.17), -0.46));
    add(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 60, 0.014, 5), '#e2462b', 0, 0, 0, hut);
  }
  [[-0.4, 0.2], [0.35, 0.3]].forEach(([x, z]) => add(box(0.4, 0.2, 0.26, 0.03), '#6a3f27', x, 0.31, z, hut));

  // Expo stage and cup
  const expo = group(-3.6, 4.4);
  add(box(2.7, 0.2, 0.95, 0.05), '#e2462b', 0, 0.12, 0, expo);
  add(box(2.4, 0.95, 0.08, 0.03), '#ffffff', 0, 0.72, -0.36, expo);
  ['#2f7fc1', '#f6c945', '#e2462b', '#3d8b3a', '#2f7fc1', '#f6c945'].forEach((c, i) => {
    const f = add(new T.ConeGeometry(0.13, 0.24, 3), c, -1 + i * 0.4, 1.02, -0.28, expo); f.rotation.x = Math.PI; f.scale.z = 0.2;
  });
  const gold = mat('#f0b92e', { metalness: 0.75, roughness: 0.25 });
  const cup = new T.Group(); cup.position.set(0, 0.22, 0.12); expo.add(cup);
  add(box(0.34, 0.14, 0.34, 0.02), '#3a2a22', 0, 0.07, 0, cup);
  add(new T.LatheGeometry([[0, 0.14], [0.12, 0.14], [0.05, 0.22], [0.04, 0.32], [0.1, 0.38], [0.2, 0.5], [0.23, 0.72], [0.2, 0.72], [0.16, 0.52], [0, 0.44]].map(p => new T.Vector2(...p)), 28), gold, 0, 0, 0, cup);
  for (const s of [-1, 1]) add(new T.TorusGeometry(0.1, 0.022, 8, 20), gold, s * 0.25, 0.58, 0, cup);

  // Two radio nodes that agree on a key
  const nodes = [[-6.35, -2.75], [1.55, -1.0]].map(([x, z]) => {
    const g = group(x, z, Math.PI / 4);
    add(cyl(0.05, 0.06, 1.3, 10), '#5d6a74', 0, 0.65, 0, g);
    add(box(0.55, 0.2, 0.4, 0.04), '#ffffff', 0, 1.36, 0, g);
    add(box(0.1, 0.1, 0.03, 0.01), '#e2462b', 0.12, 1.36, 0.2, g);
    add(cyl(0.018, 0.024, 0.5, 8), '#23262b', -0.18, 1.7, -0.1, g);
    return new T.Vector3(x, 1.95, z);
  });
  const arc = new T.QuadraticBezierCurve3(nodes[0], nodes[0].clone().add(nodes[1]).multiplyScalar(0.5).setY(4.1), nodes[1]);
  const bitMat = [new T.MeshStandardMaterial({ color: '#e2462b', emissive: '#e2462b', emissiveIntensity: 0.4 }), new T.MeshStandardMaterial({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 0.3 })];
  const bits = Array.from({ length: 22 }, (_, i) => { const b = add(box(0.13, 0.13, 0.13, 0.02), bitMat[(i * 7 % 5) & 1]); b.receiveShadow = false; return b; });

  // Survey drone
  const drone = new T.Group(), props = []; world.add(drone);
  add(box(0.62, 0.17, 0.32, 0.07), mat('#4a5058', { roughness: 0.4 }), 0, 0, 0, drone);
  add(new T.SphereGeometry(0.09, 14, 10), '#15181b', 0.27, -0.12, 0, drone);
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    const arm = add(cyl(0.025, 0.03, 0.55, 8), '#33383e', x * 0.34, 0.03, z * 0.3, drone); arm.rotation.set(Math.PI / 2, 0, -x * z * 0.75, 'YXZ'); arm.rotation.y = x * z * 0.8;
    add(cyl(0.05, 0.05, 0.12, 12), '#15181b', x * 0.52, 0.08, z * 0.48, drone);
    const p = add(box(0.6, 0.012, 0.05, 0.005), '#15181b', x * 0.52, 0.16, z * 0.48, drone); props.push(p);
  }
  const beam = new T.Mesh(new T.ConeGeometry(1.5, 2.3, 4, 1, true), new T.MeshBasicMaterial({ color: '#fffbd0', transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide }));
  beam.geometry.rotateY(Math.PI / 4); beam.geometry.scale(0.12, 1, 1.75); beam.position.y = -1.25; drone.add(beam);

  /* ---- Night: moon, stars, lamps and fireflies. `night` runs from 0 (day) to 1 ---- */
  const glows = [];                              // materials that light up after dark
  const glow = (c, on, off = 0) => { const m = new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: off, roughness: 0.6 }); glows.push([m, off, on]); return m; };
  const lit = glow('#ffd27a', 1.5), bulb = glow('#fff0c4', 2);
  const lamps = [], lamp = (x, y, z, power, reach) => { const l = new T.PointLight('#ffb45c', 0, reach, 1.6); l.position.set(x, y, z); world.add(l); lamps.push([l, power]); };
  [[-5.9, 0.33], [-4.2, 0.42], [-2.5, 0.3]].forEach(([x, dx]) => { for (const k of [-1, 1]) add(box(0.17, 0.2, 0.03, 0.01), lit, x + k * dx, 0.42, -3.79).castShadow = false; });
  lamp(-4.2, 0.9, -3.3, 7, 4.5);
  add(new T.SphereGeometry(0.09, 14, 10), bulb, 2.6, 1.42, -3.5).castShadow = false; lamp(2.6, 1.3, -3.3, 8, 4.5);
  [[2.0, 0.5], [6.7, 4.6]].forEach(([x, z]) => {
    add(cyl(0.035, 0.05, 1.7, 8), '#3b444c', x, 0.85, z);
    add(cyl(0.09, 0.06, 0.06, 14), '#3b444c', x, 1.7, z);
    add(new T.SphereGeometry(0.15, 18, 14), bulb, x, 1.86, z).castShadow = false;
    lamp(x, 1.75, z, 10, 5.5);
  });
  for (let i = 0; i < 9; i++) add(new T.SphereGeometry(0.045, 10, 8), bulb, -1.12 + i * 0.28, 1.24 - Math.sin(i / 8 * Math.PI) * 0.09, -0.3, expo).castShadow = false;
  lamp(-3.6, 1, 4.9, 5, 3.5);
  add(box(0.052, 0.05, 0.18, 0.01), lit, 0.201, 0.77, 0, ship).castShadow = false;
  const beacons = [[0.52, '#ff3b30'], [-0.52, '#3dff7a']].map(([x, c]) => { const m = glow(c, 3, 0.2); add(new T.SphereGeometry(0.045, 10, 8), m, x, 0, 0.48, drone).castShadow = false; return m; });

  // Padi patrols the bunds, stops to inspect the rice, and waves when someone picks it
  const padi = makeRobot(world); padi.bot.scale.setScalar(0.88);
  { const l = new T.PointLight('#ffd98a', 0, 3.2, 1.6); l.position.set(0, 1.5, 0.9); padi.bot.add(l); lamps.push([l, 3]); }
  // [x, z, seconds to stop, direction to look while stopped, 1 = wave to the visitor]
  const route = [[2.2, 4.3, 3.6, 0, 1], [1.95, 2.16], [-1.4, 2.16, 3, Math.PI], [-1.4, -0.5], [-3.9, -0.5, 3, -2.4], [-3.9, -3.3], [-1.4, -3.3, 2.6, 0], [-1.4, -0.5], [1.2, -0.5, 2.6, -2.2], [1.35, 2.16], [1.95, 2.16]];
  const walk = { i: 0, wait: 5, hello: 0, step: 0 }; padi.bot.position.set(route[0][0], 0.05, route[0][1]);
  function patrol(dt) {
    const { bot, arms, legs, head, eyes, smile, mouth, body } = padi, k = still ? 1 : 1 - Math.exp(-dt * 7), here = route[walk.i], greet = active === 'padi' || (walk.wait > 0 && here[4]);
    let face = bot.rotation.y, going = false;
    walk.hello = greet ? walk.hello + dt : 0;
    if (greet) { face = view.yaw; if (active !== 'padi') walk.wait -= dt; }
    else if (walk.wait > 0) { walk.wait -= dt; face = here[3] ?? face; }
    else if (!still) {
      const to = route[(walk.i + 1) % route.length], dx = to[0] - bot.position.x, dz = to[1] - bot.position.z, d = Math.hypot(dx, dz), m = Math.min(d, dt * 0.8);
      going = true; face = Math.atan2(dx, dz);
      if (d < 0.02) { walk.i = (walk.i + 1) % route.length; walk.wait = to[2] || 0; } else { bot.position.x += dx / d * m; bot.position.z += dz / d * m; walk.step += m * 9; }
    }
    const turn = Math.atan2(Math.sin(face - bot.rotation.y), Math.cos(face - bot.rotation.y)); bot.rotation.y += turn * k;
    const look = !going && !greet, s = Math.sin(walk.step), wave = greet && !still ? Math.sin(clock * 8) * 0.35 : 0;
    legs.forEach((l, i) => l.rotation.x = lerp(l.rotation.x, going ? (i ? s : -s) * 0.6 : 0, k));
    bot.position.y = 0.05 + (going ? Math.abs(s) * 0.035 : 0); body.rotation.z = going ? s * 0.04 : 0;
    arms[0].rotation.x = lerp(arms[0].rotation.x, going ? s * 0.5 : 0, k); arms[0].rotation.z = lerp(arms[0].rotation.z, greet ? -2.5 + wave : -0.2, k);
    arms[1].rotation.x = lerp(arms[1].rotation.x, look ? -1.15 + Math.sin(clock * 1.8) * 0.2 : going ? -0.35 - s * 0.35 : -0.2, k); arms[1].rotation.z = lerp(arms[1].rotation.z, 0.22, k);
    head.rotation.x = lerp(head.rotation.x, look ? 0.3 : greet ? -0.18 : 0.03, k); head.rotation.y = lerp(head.rotation.y, look ? Math.sin(clock * 1.2) * 0.4 : 0, k);
    const blink = !still && clock % 3.7 < 0.13 ? 0.1 : 1; eyes.forEach(e => e.scale.y = blink);
    mouth.visible = greet && !still && walk.hello < 2.2; smile.visible = !mouth.visible; mouth.scale.y = 0.35 + Math.abs(Math.sin(clock * 11)) * 0.7;
  }

  const paint = (n, f) => { const c = document.createElement('canvas'); c.width = n[0]; c.height = n[1]; f(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };
  const dot = paint([64, 64], g => { const a = g.createRadialGradient(32, 32, 0, 32, 32, 32); a.addColorStop(0, '#fff'); a.addColorStop(0.3, '#ffffffd0'); a.addColorStop(1, '#fff0'); g.fillStyle = a; g.fillRect(0, 0, 64, 64); });
  // The sky follows the camera, measured in screen pixels from the centre of the picture
  const sky = new T.Group(); scene.add(sky);
  const halo = new T.Mesh(new T.PlaneGeometry(5.6, 5.6), new T.MeshBasicMaterial({ map: dot, color: '#8fa8ff', transparent: true, opacity: 0, depthWrite: false, toneMapped: false }));
  const moonMap = paint([512, 256], g => {
    g.fillStyle = '#f5eed8'; g.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 15; i++) { g.fillStyle = '#cdc6b455'; g.beginPath(); g.ellipse(rnd() * 512, 50 + rnd() * 150, 22 + rnd() * 34, 14 + rnd() * 24, rnd() * 3, 0, 7); g.fill(); }
    for (let i = 0; i < 70; i++) { const x = rnd() * 512, y = 24 + rnd() * 208, r = 3 + rnd() * rnd() * 17; g.fillStyle = '#fffbee'; g.beginPath(); g.arc(x - r * 0.16, y - r * 0.16, r * 1.1, 0, 7); g.fill(); g.fillStyle = '#c3bba6'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = '#ddd5c0'; g.beginPath(); g.arc(x + r * 0.2, y + r * 0.2, r * 0.76, 0, 7); g.fill(); }
  });
  const moon = new T.Mesh(new T.SphereGeometry(1, 48, 32), new T.MeshBasicMaterial({ map: moonMap, transparent: true, opacity: 0, toneMapped: false }));
  // Soft shading towards the lower left edge, so it reads as a ball
  moon.material.onBeforeCompile = m => {
    m.vertexShader = m.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvN=normalize(normalMatrix*normal);');
    m.fragmentShader = m.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vN;').replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb*=mix(vec3(.42,.46,.68),vec3(1.),smoothstep(-.45,.6,dot(normalize(vN),normalize(vec3(.55,.5,.65)))));');
  };
  sky.add(halo, moon);
  const stars = [[150, 2.2], [46, 4.2]].map(([n, size]) => {
    const p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { let x, y; do { x = rnd() - 0.5; y = rnd() - 0.5; } while (x < -0.08 && Math.abs(y) < 0.25); p.set([x, y, -2], i * 3); }  // keeps the name and intro clear
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3));
    const o = new T.Points(g, new T.PointsMaterial({ map: dot, size, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); o.frustumCulled = false; sky.add(o); return o;
  });
  const flyHome = Array.from({ length: 46 }, () => [-6.5 + rnd() * 7.6, 0.55 + rnd() * 0.8, -2.9 + rnd() * 4.8, rnd() * 6.3]);
  const flies = new T.Points(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array(46 * 3), 3)), new T.PointsMaterial({ map: dot, color: '#e6ff6a', size: 7, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }));
  flies.frustumCulled = false; world.add(flies);

  let night = 0, dark = stage.classList.contains('night');
  if (dark) night = 1;
  const mix = (a, b) => [new T.Color(a), new T.Color(b)];
  const tone = { sun: mix('#fff1d6', '#9db8ff'), up: mix('#e8f7ff', '#5a74c8'), down: mix('#7b8a4a', '#1c2a3a') };
  const from0 = new T.Vector3(-3, 13, 9), from1 = new T.Vector3(8, 12, 3), right = new T.Vector3(), above = new T.Vector3();
  function dusk(dt, u, sy) {
    const end = dark ? 1 : 0; night = still ? end : night + T.MathUtils.clamp(end - night, -dt * 0.9, dt * 0.9);
    const n = night * night * (3 - 2 * night);
    sun.color.lerpColors(...tone.sun, n); sun.intensity = lerp(3, 1.15, n); sun.position.lerpVectors(from0, from1, n);
    hemi.color.lerpColors(...tone.up, n); hemi.groundColor.lerpColors(...tone.down, n); hemi.intensity = lerp(1.5, 1, n);
    scene.environmentIntensity = lerp(0.35, 0.1, n);
    lamps.forEach(([l, p]) => l.intensity = p * n);
    glows.forEach(([m, off, on]) => m.emissiveIntensity = lerp(off, on, n));
    beacons.forEach((m, i) => m.emissiveIntensity *= Math.sin(clock * 4 + i * 3.1) > 0 ? 1 : 0.15);
    screenMat.emissiveIntensity = lerp(0.35, 0.8, n);
    sky.visible = flies.visible = n > 0.002; if (!sky.visible) return;
    right.setFromMatrixColumn(cam.matrixWorld, 0); above.setFromMatrixColumn(cam.matrixWorld, 1);
    sky.quaternion.copy(cam.quaternion); sky.scale.setScalar(1 / u);
    sky.position.copy(cam.position).addScaledVector(cam.getWorldDirection(v), 62).addScaledVector(right, -shift[0] / u).addScaledVector(above, sy / u);
    const wide = W > 900, R = wide ? Math.min(66, H * 0.078) : Math.min(46, W * 0.095);
    moon.scale.setScalar(R); halo.scale.setScalar(R);
    moon.position.set(W * (wide ? 0.375 : 0.31), H * (wide ? 0.27 : W > 600 ? 0.17 : 0.03) - (1 - n) * H * 0.35, 0); halo.position.copy(moon.position); halo.position.z = -1.5;
    moon.rotation.set(0.15, clock * 0.03 + 0.6, 0.2);
    moon.material.opacity = n; halo.material.opacity = n * 0.5;
    stars.forEach((o, i) => { o.scale.set(W, H, 1); o.material.opacity = n * (i ? 0.72 + Math.sin(clock * 1.7) * 0.28 : 0.75); });
    const fp = flies.geometry.attributes.position;
    flyHome.forEach(([x, y, z, a], i) => fp.setXYZ(i, x + Math.sin(clock * 0.5 + a) * 0.35, y + Math.sin(clock * 0.9 + a * 2) * 0.2, z + Math.cos(clock * 0.4 + a * 3) * 0.35));
    fp.needsUpdate = true; flies.material.opacity = n * (0.7 + Math.sin(clock * 2.3) * 0.25);
  }

  // Places a visitor can open; `at` is where the label sits
  const places = {
    unit: { at: [3.5, 3.35, 3.3], zoom: 2 },
    padi: { at: () => padi.bot.position.clone().setY(2.05), low: 1, zoom: 2.3 },
    drone: { at: () => drone.position.clone().add(new T.Vector3(0, 0.5, 0)), look: [-2.6, 1, -0.4], zoom: 1.5 },
    keys: { at: [-6.35, 2.3, -2.75], look: [-2.7, 1.8, -0.5], zoom: 1.35 },
    phone: { at: [5.3, 2.75, 1.2], zoom: 2.2 },
    cloud: { at: [5.9, 3.5, -2.0], zoom: 2 },
    ship: { at: [-1.3, 1.65, 2.95], zoom: 2.4 },
    hut: { at: [2.6, 2.6, -3.5], zoom: 2.1 },
    expo: { at: [-3.6, 1.45, 4.4], zoom: 2.4 }
  };

  // Camera: orthographic, for the model-on-a-table look
  const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 80);
  const view = { yaw: Math.PI / 4, pitch: 0.56, zoom: 1, look: new T.Vector3(0, 0.5, 0) };
  const goal = { yaw: view.yaw, zoom: 1, look: view.look.clone() };
  let W = 1, H = 1, unitPx = 40, shift = [0, 0];
  const hello = $('.hello');
  const size = () => {
    W = stage.clientWidth;
    // On phones the scene starts below the buttons, with room for the name labels; short screens get a taller stage
    const u = W * 1.02 / 17, mid = hello.offsetTop + hello.offsetHeight + u * 4.4 + 110;
    stage.style.minHeight = W > 600 ? '' : Math.ceil(mid + u * 6 + 76) + 'px';
    H = stage.clientHeight;
    r.setSize(W, H, false);
    const wide = W > 900;
    unitPx = wide ? Math.min(W * 0.595 / 17, H * 0.84 / 12) : Math.min(u, H * 0.6 / 11);
    shift = wide ? [W * 0.198, H * 0.02] : [0, W > 600 ? H * 0.17 : Math.max(H * 0.17, mid - H / 2)];
  };
  const watch = new ResizeObserver(() => { size(); if (still) draw(0, 0); }); watch.observe(stage); watch.observe(hello);

  const v = new T.Vector3(), tags = [...document.querySelectorAll('#pins button')].map((l, order) => ({ l, order, id: l.dataset.p, moves: +['drone', 'padi'].includes(l.dataset.p), w: 80, h: 30, x: 0, y: 0, lift: 0 }));
  const fit = new ResizeObserver(() => { tags.forEach(g => { g.w = g.l.offsetWidth; g.h = g.l.offsetHeight; }); if (still) draw(0, 0); });
  tags.forEach(g => fit.observe(g.l));
  let ndvi = false, active = null, clock = 0;
  function draw(dt, t) {
    const k = still ? 1 : 1 - Math.exp(-dt * 4.5);
    view.yaw = lerp(view.yaw, goal.yaw, k); view.zoom = lerp(view.zoom, goal.zoom, k); view.look.lerp(goal.look, k);
    const u = unitPx * view.zoom, sy = W > 900 ? shift[1] : lerp(shift[1], -H * 0.16, T.MathUtils.clamp((view.zoom - 1) / 0.35, 0, 1));
    cam.left = (-W / 2 - shift[0]) / u; cam.right = (W / 2 - shift[0]) / u;
    cam.top = (H / 2 + sy) / u; cam.bottom = (-H / 2 + sy) / u;
    cam.position.set(Math.sin(view.yaw) * Math.cos(view.pitch), Math.sin(view.pitch), Math.cos(view.yaw) * Math.cos(view.pitch)).multiplyScalar(30).add(view.look);
    cam.lookAt(view.look); cam.updateProjectionMatrix();

    clock += dt; uni.uTime.value = clock;
    const end = ndvi ? 1.8 : -8, s = uni.uSweep;
    const moving = Math.abs(end - s.value) > 0.01;
    s.value = still ? end : s.value + T.MathUtils.clamp(end - s.value, -dt * 5, dt * 3.4);
    const a = clock * 0.35, scan = ndvi && moving && !still;
    v.set(-2.7 + Math.cos(a) * 2.6, 2.6 + Math.sin(clock * 1.3) * 0.08, -0.6 + Math.sin(a * 2) * 1.1);
    if (active === 'padi') v.set(padi.bot.position.x + (padi.bot.position.x > -2.7 ? -3 : 3), 3, padi.bot.position.z);  // out of the robot's way
    if (scan) v.set(s.value, 2.5, -0.5);
    if (!drone.position.lengthSq()) drone.position.copy(v);
    drone.rotation.z = (drone.position.x - v.x) * 0.18; drone.position.lerp(v, still ? 1 : Math.min(1, dt * (scan ? 7 : 2)));
    beam.material.opacity = lerp(beam.material.opacity, scan ? 0.4 : 0, Math.min(1, dt * 6)); beam.visible = beam.material.opacity > 0.01;
    props.forEach((p, i) => p.rotation.y = clock * 34 * (i % 2 ? 1 : -1));
    bits.forEach((b, i) => { arc.getPoint((i / bits.length + clock * 0.05) % 1, b.position); b.rotation.set(clock + i, clock * 0.7 + i, 0); });
    leds.forEach((l, i) => l.visible = Math.sin(clock * 3 + i * 2.4) > -0.5);
    cloud.position.y = 2.65 + Math.sin(clock * 0.9) * 0.06;
    ship.position.x = -1.3 + Math.sin(clock * 0.3) * 0.5; ship.rotation.x = Math.sin(clock * 1.1) * 0.025; radar.rotation.y = clock * 1.6;
    crowns.forEach((c, i) => c.rotation.z = Math.sin(clock * 0.9 + i) * 0.04);
    cup.rotation.y = clock * 0.6;
    patrol(dt);
    dusk(dt, u, sy);
    r.render(scene, cam);

    // Name labels: things that move come last, and any label that would cover another rises above it on a longer stem
    const placed = [];
    for (const g of tags) {
      const at = places[g.id].at; typeof at === 'function' ? v.copy(at()) : v.fromArray(at); v.project(cam);
      g.px = (v.x + 1) / 2 * W; g.y = (1 - v.y) / 2 * H;
      g.x = W > 900 ? g.px : T.MathUtils.clamp(g.px, g.w / 2 + 4, Math.max(g.w / 2 + 4, W - g.w / 2 - 4));
    }
    tags.sort((a, b) => a.moves - b.moves || (a.moves ? a.order - b.order : b.y - a.y));
    for (const g of tags) {
      let top = g.y;
      if (!active) for (let again = true; again;) {
        again = false;
        for (const o of placed) if (Math.abs(g.x - o.x) < (g.w + o.w) / 2 + 3 && top > o.top - o.h - 3 && top - g.h - 3 < o.top) { top = o.top - o.h - 3.5; again = true; }
      }
      placed.push({ x: g.x, w: g.w, h: g.h, top });
      g.lift = still || !dt ? g.y - top : lerp(g.lift, g.y - top, 1 - Math.exp(-dt * 9));
      g.l.style.transform = `translate(${g.x.toFixed(1)}px,${(g.y - g.lift).toFixed(1)}px) translate(-50%,-100%)`;
      g.l.style.setProperty('--stem', (g.lift + (W > 900 ? 10 : 8)).toFixed(1) + 'px'); g.l.style.setProperty('--off', (g.px - g.x).toFixed(1) + 'px');
      g.l.style.zIndex = Math.round(Math.max(0, g.y - g.lift));
    }
  }

  const go = id => {
    active = id; const p = places[id];
    if (p) { if (p.low) goal.look.copy(p.at()).setY(p.low); else goal.look.fromArray(p.look || [p.at[0], p.at[1] * 0.5, p.at[2]]); goal.zoom = p.zoom; goal.yaw = Math.PI / 4; } else { goal.look.set(0, 0.5, 0); goal.zoom = 1; }
    stage.classList.toggle('focus', !!p);
    if (still) draw(0, 0);
  };
  window.addEventListener('world:go', e => go(e.detail));
  window.addEventListener('world:night', e => { dark = e.detail; if (still) draw(0, 0); });
  window.addEventListener('world:ndvi', e => { ndvi = e.detail; if (still) draw(0, 0); });

  // Drag sideways to turn; vertical swipes still scroll the page
  let drag = null;
  canvas.addEventListener('pointerdown', e => { drag = [e.clientX, goal.yaw]; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => { if (!drag) return; goal.yaw = T.MathUtils.clamp(drag[1] - (e.clientX - drag[0]) * 0.005, 0.05, 1.52); if (still) draw(0, 0); });
  const drop = () => drag = null;
  canvas.addEventListener('pointerup', drop); canvas.addEventListener('pointercancel', drop);

  // The objects themselves are clickable too
  const targets = { padi: padi.bot, unit, phone, cloud: rack, ship, hut, expo, drone }, ray = new T.Raycaster();
  const hit = e => {
    const b = canvas.getBoundingClientRect();
    ray.setFromCamera(new T.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), cam);
    let best = null; for (const id in targets) { const h = ray.intersectObject(targets[id], true)[0]; if (h && (!best || h.distance < best.d)) best = { id, d: h.distance }; }
    return best?.id;
  };
  let from = 0;
  canvas.addEventListener('pointerdown', e => from = e.clientX);
  canvas.addEventListener('click', e => { if (Math.abs(e.clientX - from) > 6) return; const id = hit(e); if (id) window.dispatchEvent(new CustomEvent('world:pick', { detail: id })); });
  if (matchMedia('(hover:hover)').matches) canvas.addEventListener('pointermove', e => { if (!drag) canvas.style.cursor = hit(e) ? 'pointer' : 'grab'; });

  size(); draw(0, 0);
  if (!still) loop(canvas, draw);
  document.documentElement.classList.add('gl');
  loadUnit().then(o => { o.scale.setScalar(2.7 / o.userData.h); o.position.y = 1.65; unit.add(o); if (still) draw(0, 0); });
}

/* --------------------------------------------------------- unit close-up */
function closeup() {
  const canvas = $('#unit3d'); if (!canvas) return;
  const start = () => loadUnit().then(o => {
    const r = makeRenderer(canvas, false), scene = new T.Scene();
    scene.environment = envFor(r); scene.environmentIntensity = 0.9;
    const key = new T.DirectionalLight('#fff', 2.2); key.position.set(2, 3, 4); scene.add(key);
    o.scale.setScalar(2 / o.userData.h); scene.add(o);
    const cam = new T.PerspectiveCamera(28, 1, 0.1, 20); cam.position.z = 5.1;
    const goal = { x: 0.12, y: -0.5 }; let drag = null, touched = false, t0 = 0;
    const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
    const draw = dt => {
      t0 += dt; const k = still ? 1 : 1 - Math.exp(-dt * 6);
      o.rotation.x = lerp(o.rotation.x, goal.x, k);
      o.rotation.y = lerp(o.rotation.y, goal.y + (touched || still ? 0 : Math.sin(t0 * 0.6) * 0.35), k);
      r.render(scene, cam);
    };
    size(); draw(0); new ResizeObserver(() => { size(); draw(0); }).observe(canvas);
    canvas.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY, goal.x, goal.y]; touched = true; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointermove', e => { if (!drag) return; goal.y = drag[3] + (e.clientX - drag[0]) * 0.011; goal.x = T.MathUtils.clamp(drag[2] + (e.clientY - drag[1]) * 0.008, -1, 1); if (still) draw(0); });
    const drop = () => drag = null; canvas.addEventListener('pointerup', drop); canvas.addEventListener('pointercancel', drop);
    document.querySelectorAll('[data-turn]').forEach(b => b.addEventListener('click', () => {
      touched = true; [goal.x, goal.y] = b.dataset.turn.split(',').map(Number);
      document.querySelectorAll('[data-turn]').forEach(x => x.setAttribute('aria-pressed', x === b));
      if (still) draw(0);
    }));
    if (!still) loop(canvas, draw);
  });
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); start(); } }, { rootMargin: '500px' });
  io.observe(canvas);
}

/* ------------------------------------------------- Padi, the rice assistant */
function helper() {
  const canvas = $('#padi3d'); if (!canvas) return;
  const start = () => {
    const r = makeRenderer(canvas, true), scene = new T.Scene();
    scene.environment = envFor(r); scene.environmentIntensity = 0.4;
    scene.add(new T.HemisphereLight('#eefaff', '#7b8a4a', 1.5));
    const sun = new T.DirectionalLight('#fff1d6', 2.8); sun.position.set(-4, 8, 6); sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
    Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 5, bottom: -3, near: 1, far: 20 }); scene.add(sun);
    const cam = new T.PerspectiveCamera(24, 1, 0.1, 60), world = new T.Group(); scene.add(world);
    const M = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.75, ...o });
    const add = (g, m, x = 0, y = 0, z = 0, p = world) => { const o = new T.Mesh(g, typeof m === 'string' ? M(m) : m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
    const ball = (a, n = 18) => new T.SphereGeometry(a, n, Math.ceil(n * 0.7)), rod = (a, b, h, n = 14) => new T.CylinderGeometry(a, b, h, n);
    const group = (x, y, z, p = world) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); return g; };
    const tube = (pts, a, n = 12) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), n, a, 7);

    // A round slice of paddy: grass bund for the robot, water for the rice
    add(rod(2.5, 2.3, 0.5, 64), '#8a5a2c', 0, -0.4, 0); add(rod(2.54, 2.5, 0.16, 64), '#79a63c', 0, -0.1, 0);
    add(rod(1.32, 1.32, 0.05, 48), M('#39b7d6', { roughness: 0.15 }), 0.95, 0, 0.1); add(new T.TorusGeometry(1.34, 0.07, 10, 60).rotateX(Math.PI / 2), '#a87440', 0.95, 0, 0.1);

    // Leaf and stem pictures for each condition
    const pic = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const x = new T.CanvasTexture(c); x.colorSpace = T.SRGBColorSpace; x.anisotropy = 4; return x; };
    const fill = (g, w, h, stops) => { const a = g.createLinearGradient(0, 0, 0, h); stops.forEach(([p, c]) => a.addColorStop(p, c)); g.fillStyle = a; g.fillRect(0, 0, w, h); };
    const rib = (g, w, h) => { g.fillStyle = '#ffffff40'; g.fillRect(w / 2 - 2, 0, 4, h); };
    const GREEN = [[0, '#6fae35'], [1, '#4c8c2a']];
    const leafPic = {
      ok: (g, w, h) => fill(g, w, h, GREEN),
      bph: (g, w, h) => fill(g, w, h, [[0, '#a8692c'], [0.55, '#cf9a3e'], [1, '#a9a13c']]),
      borer: (g, w, h) => fill(g, w, h, [[0, '#a5b94a'], [1, '#5f9a30']]),
      tungro: (g, w, h) => fill(g, w, h, [[0, '#f08a1c'], [0.6, '#f2b52e'], [1, '#a9b63a']]),
      blb: (g, w, h) => {
        fill(g, w, h, GREEN);
        for (const s of [0, 1]) { g.beginPath(); const X = v => s ? w - v : v; g.moveTo(X(0), 0); g.lineTo(X(w * 0.52), 0); for (let y = 0; y <= h * 0.8; y += 16) g.lineTo(X(w * (0.5 - y / h * 0.55) + Math.sin(y * 0.09 + s) * 6), y); g.lineTo(X(0), h * 0.85); g.closePath(); g.fillStyle = '#d6cfae'; g.strokeStyle = '#e3b62f'; g.lineWidth = 9; g.fill(); g.stroke(); }
      },
      blast: (g, w, h) => { fill(g, w, h, GREEN); for (let i = 0; i < 8; i++) { const x = w * (i % 2 ? 0.7 : 0.3), y = 45 + i * h / 9, k = 24 + (i * 7) % 9; for (const [a, c] of [[1, '#7d3f1c'], [0.62, '#dcd8c8']]) { g.fillStyle = c; g.beginPath(); g.moveTo(x, y - k * 1.7 * a); g.quadraticCurveTo(x + k * 0.95 * a, y, x, y + k * 1.7 * a); g.quadraticCurveTo(x - k * 0.95 * a, y, x, y - k * 1.7 * a); g.fill(); } } },
      spot: (g, w, h) => { fill(g, w, h, [[0, '#93b043'], [1, '#5f9632']]); for (let i = 0; i < 40; i++) { const x = 10 + (i * 47) % (w - 20), y = 8 + (i * 101) % (h - 16), k = 6 + i % 4 * 2; g.fillStyle = '#e0b84a'; g.beginPath(); g.ellipse(x, y, k + 4, k + 7, 0, 0, 7); g.fill(); g.fillStyle = '#6b3513'; g.beginPath(); g.ellipse(x, y, k, k + 3, 0, 0, 7); g.fill(); } },
    };
    const stemPic = {
      ok: (g, w, h) => fill(g, w, h, [[0, '#7fb53f'], [1, '#a9c46a']]),
      bph: (g, w, h) => fill(g, w, h, [[0, '#c79b45'], [1, '#8f7434']]),
      tungro: (g, w, h) => fill(g, w, h, [[0, '#d9b23c'], [1, '#a9b04a']]),
      sheath: (g, w, h) => { fill(g, w, h, [[0, '#7fb53f'], [1, '#a9c46a']]); for (let i = 0; i < 9; i++) { const x = (i * 53) % w, y = h * 0.42 + (i * 67) % (h * 0.55); for (const [k, c] of [[1, '#6d3b16'], [0.66, '#ddd6bd']]) for (const o of [-w, 0, w]) { g.fillStyle = c; g.beginPath(); g.ellipse(x + o, y, 25 * k, 19 * k, 0.3, 0, 7); g.fill(); } } },
    };
    const cache = {}, tex = (set, k, w, h) => { const f = set[k] ? k : 'ok'; return cache[(set === leafPic) + f] ??= pic(w, h, (g, a, b) => { set[f](g, a, b); if (set === leafPic) rib(g, a, b); }); };
    const leafMat = M('#fff', { side: T.DoubleSide, map: tex(leafPic, 'ok', 96, 512) }), stemMat = M('#fff', { map: tex(stemPic, 'ok', 128, 256) });
    const grainMat = M('#e2b13c'), neckMat = M('#86b045');

    // The rice plant
    const plant = group(0.95, 0, 0.1), leaves = [], stems = [], heads = [], turn = 2.39996;
    for (let i = 0; i < 11; i++) {
      const a = i * turn, d = 0.05 + 0.21 * Math.sqrt(i / 11), g = group(Math.cos(a) * d, 0, Math.sin(a) * d, plant), h = 1.15 + (i % 3) * 0.12;
      g.rotation.set(Math.sin(a) * 0.15, 0, -Math.cos(a) * 0.15);
      const s = add(rod(0.028, 0.05, h, 10), stemMat, 0, h / 2, 0, g); stems.push(s);
      if (i % 2 === 0 && heads.length < 5) {
        const hd = group(0, h, 0, g); hd.rotation.y = -a; heads.push(hd);
        const arc = new T.CatmullRomCurve3([[0, -0.05, 0], [0.03, 0.32, 0], [0.2, 0.55, 0], [0.45, 0.5, 0], [0.6, 0.28, 0]].map(p => new T.Vector3(...p)));
        add(new T.TubeGeometry(arc, 18, 0.013, 6), neckMat, 0, 0, 0, hd);
        const grains = new T.InstancedMesh(ball(0.045, 8), grainMat, 34), o = new T.Object3D(); grains.castShadow = true;
        for (let k = 0; k < 34; k++) { arc.getPointAt(0.36 + k / 34 * 0.64, o.position); const b = k * 2.4; o.position.x += Math.cos(b) * 0.04; o.position.z += Math.sin(b) * 0.055; o.scale.set(0.75, 1.5, 0.75); o.rotation.set(Math.sin(b) * 0.4, 0, -0.6 - k / 34 * 1.7); o.updateMatrix(); grains.setMatrixAt(k, o.matrix); }
        hd.add(grains);
      }
    }
    for (let i = 0; i < 15; i++) {
      const a = i * turn + 0.7, tilt = Math.cos(a) * 1.05, len = 1.35 + (i * 7 % 5) * 0.13, out = 0.5 + (i * 3 % 4) * 0.16, g = new T.PlaneGeometry(1, 1, 2, 18), p = g.attributes.position;
      for (let k = 0; k < p.count; k++) { const u = p.getX(k), v = p.getY(k) + 0.5, wd = 0.3 * Math.pow(Math.sin(Math.PI * Math.min(1, v * 0.82 + 0.16)), 0.8); p.setXYZ(k, out * v * v * 1.15 + 0.1 * v, 0.35 + len * (v - 0.42 * v * v * v), u * wd * Math.cos(tilt)); p.setY(k, p.getY(k) - u * wd * Math.sin(tilt) + Math.abs(u) * wd * 0.2); }  // turned so the blade faces the visitor
      g.computeVertexNormals(); const l = add(g, leafMat, 0, 0, 0, plant); l.rotation.y = a; leaves.push(l);
    }

    // Visitors: one group per pest, hidden until it is the topic
    const cast = {}, crew = (k, f) => { const g = group(0, 0, 0, plant); f(g); g.visible = false; g.scale.setScalar(0.001); cast[k] = g; };
    const hopper = (g, x, y, z, a, c, wing) => { const b = group(x, y, z, g); b.rotation.set(0, a, 0.9); add(ball(0.055, 12), c, 0, 0, 0, b).scale.set(1.5, 0.8, 0.8); add(ball(0.05, 10), wing, -0.03, 0.02, 0, b).scale.set(1.7, 0.5, 0.75); for (const s of [-1, 1]) add(ball(0.013, 6), '#fff', 0.07, 0.015, s * 0.03, b); return b; };
    crew('bph', g => { for (let i = 0; i < 12; i++) { const a = i * turn; hopper(g, Math.cos(a) * 0.35, 0.14 + (i % 4) * 0.13, Math.sin(a) * 0.35, -a, '#6b3d1a', '#a8713c'); } });
    crew('tungro', g => { for (let i = 0; i < 8; i++) { const a = i * turn; hopper(g, Math.cos(a) * 0.36, 0.45 + (i % 4) * 0.2, Math.sin(a) * 0.36, -a, '#3f9e2e', '#8fe04a'); } });
    crew('rat', g => {
      const b = group(0.35, 0.02, 0.85, g); b.rotation.y = 0.5; const fur = M('#7a6350'), pink = M('#e8a79a');
      add(ball(0.24), fur, 0, 0.22, 0, b).scale.set(1.35, 0.95, 0.9); add(ball(0.15), fur, -0.36, 0.27, 0, b).scale.set(1.3, 0.95, 0.9); add(ball(0.03, 10), pink, -0.56, 0.26, 0, b);
      for (const s of [-1, 1]) { add(ball(0.075, 12), pink, -0.3, 0.42, s * 0.1, b).scale.set(0.4, 1, 1); add(ball(0.022, 8), '#111', -0.46, 0.32, s * 0.075, b); add(ball(0.05, 8), pink, -0.22, 0.03, s * 0.12, b); add(ball(0.055, 8), pink, 0.18, 0.03, s * 0.14, b); }
      add(tube([[0.3, 0.16, 0], [0.55, 0.08, 0.06], [0.75, 0.1, -0.08], [0.92, 0.2, 0]], 0.022), pink, 0, 0, 0, b);
      for (let i = 0; i < 5; i++) { const s = add(rod(0.032, 0.045, 0.24, 10), '#a9c46a', 0.12 + i * 0.1, 0.12, 0.34 + (i % 2) * 0.12, g); add(rod(0.03, 0.03, 0.01, 10), '#f1edc9', 0, 0.12, 0, s).rotation.z = 0.7; }
      const f = add(rod(0.03, 0.04, 0.8, 8), '#8fb548', -0.45, 0.06, 0.85, g); f.rotation.set(0.3, 0, 1.5);
    });
    crew('borer', g => {
      const s = add(rod(0.075, 0.085, 1.0, 14), '#a9c46a', 0.12, 0.55, 0.52, g); s.rotation.x = 0.12; add(ball(0.045, 10), '#3a1f0c', 0, 0.02, 0.072, s).scale.z = 0.4;
      for (let i = 0; i < 6; i++) add(ball(0.05, 10), i ? '#f3e2b0' : '#7a4a1c', 0.005 * i, 0.03 + Math.sin(i * 0.9) * 0.02 - i * 0.004, 0.32 - i * 0.05, s);
      const m = group(-0.5, 1.15, 0.55, g); m.rotation.set(0.5, 0.3, 0.2); add(ball(0.05, 10), '#e8d6a0', 0, 0, 0, m).scale.set(0.8, 0.8, 2.6); g.wings = [-1, 1].map(k => { const w = group(0, 0.02, 0, m), q = add(new T.CircleGeometry(0.22, 20, 0, Math.PI * 0.62).rotateX(-Math.PI / 2), M('#f5e7b8', { side: T.DoubleSide }), 0, 0, -0.06, w); q.scale.x = k; return w; });
    });
    crew('snail', g => {
      const snail = (x, z, k, a) => { const b = group(x, 0.02, z, g); b.scale.setScalar(k); b.rotation.y = a; add(ball(0.16), '#c9b27c', -0.1, 0.06, 0, b).scale.set(1.7, 0.45, 0.8); const sh = M('#c98a2b', { roughness: 0.35 }); add(ball(0.24), sh, 0.05, 0.26, 0, b); add(ball(0.17), sh, 0.13, 0.38, 0.1, b); add(ball(0.11), M('#a5681c'), 0.19, 0.46, 0.17, b); for (const s of [-1, 1]) add(rod(0.012, 0.016, 0.2, 6), '#c9b27c', -0.36, 0.17, s * 0.05, b).rotation.z = 0.5; };
      snail(0.1, 0.88, 1.15, 0.4); snail(-0.65, 0.55, 0.8, -0.5); const e = M('#ff6fa8', { roughness: 0.45 });
      for (let i = 0; i < 46; i++) { const y = (i % 12) / 12, a = i * turn; add(ball(0.04, 8), e, 0.36 + Math.cos(a) * 0.07 * (1.1 - y * 0.5), 0.52 + y * 0.42, 0.3 + Math.sin(a) * 0.07 * (1.1 - y * 0.5), g); }
    });
    crew('bug', g => {
      for (const [x, y, z, a] of [[0.5, 1.72, 0.28, 0.4], [-0.45, 1.62, 0.42, 2.4], [0.02, 1.4, 0.62, 1.3]]) {
        const b = group(x, y, z, g), c = M('#8a6a2c'); b.rotation.set(0.2, a, 0.35); add(ball(0.05, 12), c, 0, 0, 0, b).scale.set(4, 0.8, 0.9); add(ball(0.045, 10), c, 0.2, 0.01, 0, b);
        for (const s of [-1, 1]) { add(tube([[0.22, 0.02, s * 0.02], [0.34, 0.1, s * 0.07], [0.48, 0.08, s * 0.13]], 0.007, 6), c, 0, 0, 0, b); for (const k of [-0.1, 0, 0.1]) add(tube([[k, 0, s * 0.03], [k * 1.6, 0.07, s * 0.13], [k * 2.2, -0.12, s * 0.19]], 0.008, 6), c, 0, 0, 0, b); }
      }
    });
    crew('blb', g => { const d = M('#ffe28a', { roughness: 0.1, transparent: true, opacity: 0.9 }); leaves.slice(0, 7).forEach((l, i) => { const p = l.geometry.attributes.position, k = 3 * (5 + i % 4), o = add(ball(0.03, 10), d, p.getX(k), p.getY(k) - 0.02, p.getZ(k), g); o.position.applyEuler(l.rotation); }); });

    const { bot, body, arms, head, eyes, smile, mouth, hat, lampMat } = makeRobot(world); bot.position.set(-1.25, 0, 0.35);

    // Topic changes: shrink the plant a little, swap its looks, let the visitors in
    let pest = null, shown = null, swap = 1, mood = 'talk', since = 0, clock = 0, part = null; const look = new T.Vector2();
    const dress = () => {
      shown = pest; const s = pest;
      leafMat.map = tex(leafPic, s, 96, 512); stemMat.map = tex(stemPic, s, 128, 256);
      grainMat.color.set({ borer: '#f7f4e6', bug: '#cdbf95', spot: '#8a5a2a', blast: '#cfc4a0', bph: '#b98d45', tungro: '#c9a04a' }[s] || '#e2b13c'); neckMat.color.set(s === 'blast' ? '#33211a' : s === 'borer' ? '#e6e0c0' : '#86b045');
      heads.forEach((h, i) => { h.visible = !(s === 'rat' && i % 2 === 0) && s !== 'snail'; h.rotation.z = s === 'blast' ? -0.55 : s === 'borer' ? 0.35 : 0; });
      stems.forEach((m, i) => m.parent.visible = !(s === 'rat' && i % 3 === 1) && !(s === 'snail' && i % 2)); leaves.forEach((m, i) => m.visible = !(s === 'rat' && i % 3 === 0) && !(s === 'snail' && i % 2) && !(s === 'tungro' && i % 3 === 0));
    };
    const parts = $('#parts'), pins = [...document.querySelectorAll('#parts button')].map(b => [b, new T.Vector3(...b.dataset.at.split(',').map(Number)), b.dataset.k]);
    let W = 1, H = 1, turnY = 0, drag = null, far = 10, near = 0;
    // Steps closer to the plant while a pest is shown
    const aim = () => { const d = far * (1 - near * 0.2), x = near * 0.22; cam.position.set(x, d * 0.3 + 0.9 + near * 0.1, d); cam.lookAt(x, 0.98 + near * 0.02 - near * (1 - tallNow) * 0.4, 0); cam.updateMatrixWorld(); };
    let tallNow = 1; const v = new T.Vector3();
    const size = () => { W = canvas.clientWidth; H = canvas.clientHeight; r.setSize(W, H, false); cam.aspect = W / H; const d = Math.max(9.4, 11.6 / cam.aspect); far = d; cam.updateProjectionMatrix(); aim(); };
    const draw = dt => {
      clock += dt; since += dt; const k = still ? 1 : 1 - Math.exp(-dt * 7), live = still ? 0 : 1;
      if (pest !== shown) { swap = still ? 0 : swap - dt * 5; if (swap <= 0) { swap = 0; dress(); } } else swap = still ? 1 : Math.min(1, swap + dt * 3.2);
      near = lerp(near, pest ? 1 : 0, still ? 1 : 1 - Math.exp(-dt * 3)); parts.classList.toggle('away', !!pest);
      const e = swap * swap * (3 - 2 * swap), tall = { tungro: 0.66, snail: 0.5 }[shown] || 1; tallNow = lerp(tallNow, tall, k); aim(); plant.children.forEach(c => { if (!Object.values(cast).includes(c)) c.scale.y = lerp(c.scale.y, tall, k); });
      plant.scale.setScalar(0.86 + 0.14 * e); plant.rotation.z = Math.sin(clock * 1.1) * 0.012 * live;
      for (const n in cast) { const g = cast[n]; g.visible = n === shown; g.scale.setScalar(Math.max(0.001, e)); }
      if (shown === 'borer') cast.borer.wings.forEach((w, i) => w.rotation.z = (i ? -1 : 1) * (0.35 + Math.sin(clock * 9) * 0.35 * live));
      world.rotation.y = lerp(world.rotation.y, turnY + Math.sin(clock * 0.4) * 0.05 * live, k);

      const talk = mood === 'talk' && since < 1.8, happy = mood === 'happy' && since < 2.6, think = mood === 'think', toPlant = !!pest && !talk;
      bot.position.x = -1.25 + near * 0.45; bot.position.y = happy ? Math.abs(Math.sin(since * 7)) * 0.16 * live : 0; body.scale.y = 1 + Math.sin(clock * 2) * 0.012 * live;
      const hx = think ? -0.22 : toPlant ? 0.1 : -look.y * 0.22, hy = toPlant ? 0.6 : 0.12 + look.x * 0.4;
      head.rotation.x = lerp(head.rotation.x, hx, k); head.rotation.y = lerp(head.rotation.y, hy, k); head.rotation.z = lerp(head.rotation.z, think ? 0.13 : 0, k); hat.rotation.z = think ? Math.sin(clock * 5) * 0.05 * live : 0;
      bot.rotation.y = lerp(bot.rotation.y, toPlant ? 0.35 : 0.08, k);
      arms[0].rotation.z = lerp(arms[0].rotation.z, happy ? -2.5 : talk ? -0.7 + Math.sin(clock * 6) * 0.25 * live : -0.2, k); arms[1].rotation.z = lerp(arms[1].rotation.z, happy ? 1.9 : toPlant ? 0.95 : think ? 0.5 : 0.25, k); arms[1].rotation.x = lerp(arms[1].rotation.x, toPlant ? -0.55 : think ? -1.1 : -0.25, k);
      const blink = live && clock % 3.7 < 0.13 ? 0.1 : 1; eyes.forEach((o, i) => { o.scale.y = blink * (happy ? 0.45 : think ? (i ? 1.15 : 0.7) : 1); o.position.x = (i ? 1 : -1) * 0.17 + (toPlant ? 0.03 : look.x * 0.03); o.position.y = 0.045 + (think ? 0.04 : look.y * 0.02); });
      mouth.visible = talk && !still; smile.visible = !mouth.visible && !think; mouth.scale.y = 0.35 + Math.abs(Math.sin(clock * 11)) * 0.7;
      lampMat.emissiveIntensity = think ? 1.2 + Math.sin(clock * 12) : 0.25;
      r.render(scene, cam);
      const low = { tungro: 0.7, snail: 0.6 }[shown] || 1;
      pins.forEach(([b, at, n]) => { v.set(at.x, at.y * low, at.z).applyMatrix4(world.matrixWorld).project(cam); b.style.transform = `translate(${((v.x + 1) / 2 * W).toFixed(1)}px,${((1 - v.y) / 2 * H).toFixed(1)}px) translate(-50%,-50%)`; b.setAttribute('aria-pressed', n === part); });
    };
    dress(); size(); draw(0); $('#padi').classList.add('ready'); new ResizeObserver(() => { size(); draw(0); }).observe(canvas);
    window.addEventListener('world:padi', ({ detail: d }) => { mood = d.mood; since = 0; if (d.pest !== undefined) pest = d.pest; if ('part' in d) part = d.part; if (still) { draw(0); draw(0); } });
    const box = $('#padi'); box.addEventListener('pointermove', e => { const b = canvas.getBoundingClientRect(); look.set(T.MathUtils.clamp((e.clientX - b.left) / b.width * 2 - 0.6, -1, 1), T.MathUtils.clamp(1 - (e.clientY - b.top) / b.height * 2, -1, 1)); });
    canvas.addEventListener('pointerdown', e => { drag = [e.clientX, turnY]; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointermove', e => { if (!drag) return; turnY = T.MathUtils.clamp(drag[1] + (e.clientX - drag[0]) * 0.008, -0.9, 0.9); if (still) draw(0); });
    const drop = () => drag = null; canvas.addEventListener('pointerup', drop); canvas.addEventListener('pointercancel', drop);
    if (!still) loop(canvas, draw);
  };
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); start(); } }, { rootMargin: '400px' });
  io.observe(canvas);
}

try { hero(); closeup(); helper(); } catch (e) { console.error(e); document.documentElement.classList.add('nogl'); }
