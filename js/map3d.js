// Interactive 3D campus map (Three.js, bundled in js/vendor, no server or build step needed).
// Click a tower to add/remove it from your tour. Hover for details. Drag to rotate, scroll to zoom.
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { CSS2DRenderer, CSS2DObject } from "three/addons/renderers/CSS2DRenderer.js";

const box = document.getElementById("map3d");
const P = n => new THREE.Vector3(n.x * 0.05 - 14, 0, n.y * 0.05 - 9.5);   // graph x/y -> world x/z
const UP = new THREE.Vector3(0, 1, 0);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xeaf0ee);
scene.fog = new THREE.Fog(0xeaf0ee, 28, 48);
const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
camera.position.set(0, 15, 15);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
const labels = new CSS2DRenderer();
labels.domElement.style.cssText = "position:absolute;inset:0;pointer-events:none";
box.append(renderer.domElement, labels.domElement);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true; controls.maxPolarAngle = Math.PI / 2.05;
controls.minDistance = 5; controls.maxDistance = 35;

scene.add(new THREE.HemisphereLight(0xffffff, 0x88a39e, 1.7));
const sun = new THREE.DirectionalLight(0xffffff, 1.8); sun.position.set(8, 14, 6); scene.add(sun);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ color: 0xdfe8e5 }));
ground.rotation.x = -Math.PI / 2; scene.add(ground);
scene.add(new THREE.GridHelper(30, 30, 0xc7d5d1, 0xd3dfdb));

const world = new THREE.Group(); scene.add(world);
let walker = null, towers = [], rings = [], hovered = null, follow = false;

// ---- on-screen UI ----
const ui = (css, text) => { const d = document.createElement("div"); d.style.cssText = css; d.textContent = text; box.append(d); return d; };
const hint = ui("position:absolute;left:12px;bottom:10px;font:13px system-ui;color:#506563;pointer-events:none", "Click a tower to add it to your tour. Drag to rotate, scroll to zoom.");
const tip = ui("position:absolute;display:none;max-width:220px;padding:8px 10px;border-radius:6px;background:#0f3d3e;color:#fff;font:13px system-ui;pointer-events:none;z-index:5", "");
const flyBtn = document.createElement("button");
flyBtn.textContent = "Fly the route";
flyBtn.style.cssText = "position:absolute;right:12px;top:12px;z-index:5;border:0;border-radius:6px;padding:8px 14px;font:600 14px system-ui;background:#f0a500;color:#241800;cursor:pointer";
box.append(flyBtn);
function setFollow(on) { follow = on && !!walker; flyBtn.textContent = follow ? "Stop flying" : "Fly the route"; flyBtn.disabled = !walker; flyBtn.style.opacity = walker ? 1 : 0.5; }
flyBtn.onclick = () => setFollow(!follow);

// ---- building blocks ----
const mat = (c, extra = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, ...extra });
function seg(a, b, r, color, y) {
  const A = a.clone().setY(y), B = b.clone().setY(y), d = B.clone().sub(A);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 10), mat(color));
  m.position.copy(A).addScaledVector(d, 0.5);
  m.quaternion.setFromUnitVectors(UP, d.clone().normalize());
  world.add(m);
}
function stairs(a, b) {                     // rising red steps = no step-free access
  const d = b.clone().sub(a);
  for (let i = 1; i <= 7; i++) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.1, 0.55), mat(0xb5654d));
    m.position.copy(a).addScaledVector(d, i / 8).setY(0.05 + i * 0.035);
    m.rotation.y = -Math.atan2(d.z, d.x);
    world.add(m);
  }
}
function label(text, pos, strong) {
  const div = document.createElement("div");
  div.textContent = text;
  div.style.cssText = `font:600 13px system-ui;color:${strong ? "#fff" : "#10201f"};background:${strong ? "#0f3d3e" : "rgba(255,255,255,.85)"};padding:1px 8px;border-radius:4px`;
  const o = new CSS2DObject(div); o.position.copy(pos); world.add(o);
}

function update(routeNodes = []) {
  world.traverse(o => { if (o.geometry) o.geometry.dispose(); });
  world.clear(); walker = null; towers = []; rings = []; hovered = null;
  const chosen = window.selectedStops || [];

  EDGES.forEach(([a, b, o]) => {
    if (o && o.accessible === false) stairs(P(NODE[a]), P(NODE[b]));
    else seg(P(NODE[a]), P(NODE[b]), 0.07, 0x9db3ae, 0.07);
  });

  EDGES.forEach(([a, b]) => {
    const div = document.createElement("div");
    div.textContent = edgeLength(a, b) + " m";
    div.style.cssText = "font:11px system-ui;color:#40524f;background:rgba(255,255,255,.8);padding:0 4px;border-radius:3px";
    const o = new CSS2DObject(div);
    o.position.copy(P(NODE[a])).lerp(P(NODE[b]), 0.5).setY(0.55);
    world.add(o);
  });

  NODES.forEach(n => {
    const p = P(n);
    if (n.junction) {
      const j = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.12, 16), mat(0x9db3ae));
      j.position.copy(p).setY(0.06); world.add(j); return;
    }
    const order = chosen.indexOf(n.id) + 1, on = order > 0, h = on ? 1.7 : 1.1;
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, h, 24), mat(on ? 0x0f3d3e : 0xcfdcd8));
    t.position.copy(p).setY(h / 2); t.userData = { id: n.id, on, h };
    world.add(t); towers.push(t);
    label((on ? order + ". " : "") + labelOf(n.id), p.clone().setY(h + 0.45), on);
    if (on) {                                 // pulsing ring under each chosen stop
      const r = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.78, 40), new THREE.MeshBasicMaterial({ color: 0xf0a500, transparent: true, opacity: 0.8, side: THREE.DoubleSide }));
      r.rotation.x = -Math.PI / 2; r.position.copy(p).setY(0.03); world.add(r); rings.push(r);
    }
  });

  if (routeNodes.length > 1) {
    const path = new THREE.CurvePath();
    for (let i = 1; i < routeNodes.length; i++) {
      const a = P(NODE[routeNodes[i - 1]]).setY(0.35), b = P(NODE[routeNodes[i]]).setY(0.35);
      path.add(new THREE.LineCurve3(a, b)); seg(a, b, 0.13, 0xf0a500, 0.35);
    }
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.28, 20, 16), mat(0xf0a500, { emissive: 0xf0a500, emissiveIntensity: 0.5 }));
    world.add(ball);
    walker = { path, ball, t: 0, len: path.getLength() };
  }
  setFollow(follow);
}

// ---- hover + click on towers ----
const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
function pick(e) {
  const r = renderer.domElement.getBoundingClientRect();
  mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(mouse, camera);
  const hit = ray.intersectObjects(towers)[0];
  return hit ? hit.object : null;
}
let down = null;
renderer.domElement.addEventListener("pointerdown", e => { down = [e.clientX, e.clientY]; });
renderer.domElement.addEventListener("pointerup", e => {
  if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return;   // it was a drag
  const t = pick(e);
  if (t && window.toggleStop) window.toggleStop(t.userData.id);
});
renderer.domElement.addEventListener("pointermove", e => {
  const t = pick(e);
  if (hovered && hovered !== t) hovered.scale.set(1, 1, 1);
  hovered = t;
  renderer.domElement.style.cursor = t ? "pointer" : "grab";
  if (!t) { tip.style.display = "none"; return; }
  t.scale.set(1.15, 1, 1.15);
  const s = STOPS.find(x => x.id === t.userData.id), r = box.getBoundingClientRect();
  tip.innerHTML = "";
  const b = document.createElement("b"); b.textContent = s.name;
  tip.append(b, document.createElement("br"), s.desc, document.createElement("br"),
    Object.assign(document.createElement("i"), { textContent: t.userData.on ? "Click to remove" : "Click to add to tour" }));
  tip.style.display = "block";
  tip.style.left = Math.min(e.clientX - r.left + 14, r.width - 230) + "px";
  tip.style.top = (e.clientY - r.top + 14) + "px";
});
renderer.domElement.addEventListener("pointerleave", () => { tip.style.display = "none"; if (hovered) hovered.scale.set(1, 1, 1); hovered = null; });

// ---- animation loop ----
let last = performance.now();
renderer.setAnimationLoop(now => {
  const dt = (now - last) / 1000; last = now;
  if (!box.offsetParent) return;               // tab hidden: skip rendering
  rings.forEach((r, i) => { const k = 1 + 0.18 * Math.sin(now / 350 + i); r.scale.set(k, k, k); });
  if (walker) {
    walker.t = (walker.t + (dt * 2.2) / walker.len) % 1;
    walker.ball.position.copy(walker.path.getPointAt(walker.t));
    if (follow) {                              // chase camera behind the walker
      const tan = walker.path.getTangentAt(walker.t);
      camera.position.lerp(walker.ball.position.clone().addScaledVector(tan, -4.5).setY(2.8), 0.06);
      controls.target.lerp(walker.ball.position, 0.12);
    }
  }
  controls.update();
  renderer.render(scene, camera);
  labels.render(scene, camera);
});

new ResizeObserver(() => {
  const w = box.clientWidth, h = box.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w, h); labels.setSize(w, h);
  camera.aspect = w / h; camera.updateProjectionMatrix();
}).observe(box);

window.drawMap3D = update;
update(window.lastRoute || []);
