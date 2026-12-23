/* ==========================================================================
   Spicy India — isometric 3D model of the storefront.

   Built from the real building: orange brick, tan metal awning, the
   "spicy india / ADD SPICE TO LIFE" sign band, food posters in the windows,
   Reddy's picture on the door, the drive-thru sign and the parking bays.

   Drag or scroll to turn it. The module is loaded on demand and only takes
   over from the photograph once the first frame has actually drawn, so the
   photo stays put when WebGL is missing, the device asks to reduce motion,
   the connection is metered, or anything at all goes wrong.
   ========================================================================== */

const THREE_URL = "https://cdn.jsdelivr.net/npm/three@0.161.0/build/three.module.js";

/* --- the building, in metres ------------------------------------------- */
const W = 11.4;          // frontage
const H = 3.5;           // wall height
const D = 7.2;           // depth
const AWNING_H = 1.15;   // tan metal band on top

const ORANGE = 0xE2733C;
const ORANGE_DARK = 0xC55F2C;
const TAN = 0x9E9384;
const TAN_DARK = 0x857B6E;
const ASPHALT = 0x3C3B38;

function shouldSkip() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return "reduced-motion";
  const c = navigator.connection;
  if (c && (c.saveData || /(^|-)2g$/.test(c.effectiveType || ""))) return "slow-connection";
  try {
    const probe = document.createElement("canvas");
    const gl = probe.getContext("webgl2") || probe.getContext("webgl");
    if (!gl) return "no-webgl";
    // Software rasterisers render this fine but far too slowly to be worth it
    // on a phone, so bail out there and keep the photograph.
    const dbg = gl.getExtension("WEBGL_debug_renderer_info");
    const name = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : "";
    if (/swiftshader|llvmpipe|software/i.test(name) && window.innerWidth < 900) return "software-gl";
  } catch (e) {
    return "no-webgl";
  }
  return null;
}

/* --- canvas-drawn textures --------------------------------------------- */
function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/** The sign band: orange panel carrying the real logo artwork. */
function signTexture(THREE, logo) {
  const c = document.createElement("canvas");
  c.width = 1024; c.height = 236;
  const g = c.getContext("2d");
  g.fillStyle = "#F4801C";
  g.fillRect(0, 0, c.width, c.height);
  g.strokeStyle = "#FFFFFF";
  g.lineWidth = 6;
  g.strokeRect(5, 5, c.width - 10, c.height - 10);
  if (logo) {
    const h = c.height * 0.82, w = h * (logo.width / logo.height || 2.25);
    g.drawImage(logo, (c.width - w) / 2, (c.height - h) / 2, w, h);
  } else {
    g.fillStyle = "#FFFFFF";
    g.font = "700 108px Georgia, serif";
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("spicy india", c.width / 2, c.height / 2);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** A window: dark glass with one of the restaurant's food posters in it. */
function posterTexture(THREE, img, label) {
  const c = document.createElement("canvas");
  c.width = 512; c.height = 320;
  const g = c.getContext("2d");
  g.fillStyle = "#23303A";
  g.fillRect(0, 0, c.width, c.height);
  if (img) {
    // cover-fit the poster into the glass
    const s = Math.max(c.width / img.width, c.height / img.height);
    const w = img.width * s, h = img.height * s;
    g.drawImage(img, (c.width - w) / 2, (c.height - h) / 2, w, h);
  }
  g.fillStyle = "rgba(255,255,255,.10)";
  g.fillRect(0, 0, c.width, c.height * 0.3);   // a little reflection
  if (label) {
    g.fillStyle = "#C21B2E";
    g.fillRect(0, c.height - 54, c.width, 54);
    g.fillStyle = "#fff";
    g.font = "700 30px Archivo, system-ui, sans-serif";
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(label, c.width / 2, c.height - 26);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** The glass door with the welcome poster and the street number. */
function doorTexture(THREE, reddy) {
  const c = document.createElement("canvas");
  c.width = 256; c.height = 512;
  const g = c.getContext("2d");
  g.fillStyle = "#E7EEF2";
  g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = "#2A1504";
  g.font = "700 28px Archivo, system-ui, sans-serif";
  g.textAlign = "center";
  g.fillText("243", c.width / 2, 40);
  if (reddy) {
    const w = c.width * 0.74, h = w * (reddy.height / reddy.width || 1.35);
    g.drawImage(reddy, (c.width - w) / 2, 96, w, h);
    g.fillStyle = "#C21B2E";
    g.font = "700 22px Archivo, system-ui, sans-serif";
    g.fillText("WELCOME", c.width / 2, 96 + h + 30);
  }
  g.strokeStyle = "#9FB0B8"; g.lineWidth = 8;
  g.strokeRect(4, 4, c.width - 8, c.height - 8);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** Asphalt with painted parking bays. */
function lotTexture(THREE) {
  const c = document.createElement("canvas");
  c.width = 1024; c.height = 1024;
  const g = c.getContext("2d");
  g.fillStyle = "#3C3B38";
  g.fillRect(0, 0, c.width, c.height);
  g.strokeStyle = "#D8C23A"; g.lineWidth = 9;
  for (let x = 90; x < c.width; x += 150) {
    g.beginPath(); g.moveTo(x, 540); g.lineTo(x, 1010); g.stroke();
  }
  g.beginPath(); g.moveTo(40, 540); g.lineTo(c.width - 40, 540); g.stroke();
  // accessible bay
  g.fillStyle = "#2F5FA8";
  g.fillRect(400, 580, 140, 380);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/* --- scene -------------------------------------------------------------- */
export default async function mountStorefront(host) {
  const skip = shouldSkip();
  if (skip) return { ok: false, reason: skip };

  let THREE;
  try {
    THREE = await import(/* webpackIgnore: true */ THREE_URL);
  } catch (e) {
    return { ok: false, reason: "three-unavailable" };
  }

  const base = new URL("../", import.meta.url);
  const [logo, poster1, poster2, poster3, reddy] = await Promise.all([
    loadImage(new URL("assets/logo-mark.svg", base).href),
    loadImage(new URL("assets/printed/menu-biryani.jpg", base).href),
    loadImage(new URL("assets/printed/menu-nonveg-curries.jpg", base).href),
    loadImage(new URL("assets/printed/menu-noodles.jpg", base).href),
    loadImage(new URL("assets/owner-reddy.jpg", base).href),
  ]);

  const canvas = document.createElement("canvas");
  canvas.className = "scene-canvas";
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label",
    "A 3D model of the Spicy India building: an orange brick restaurant with a tan metal awning, " +
    "the Add Spice to Life sign, food posters in the windows and parking in front.");

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  // Low and mostly frontal, the way you see the place from the parking bays —
  // not an aerial, which is what a high camera turns it into.
  const CAM = { x: 18.5, y: 11.5, z: 31, look: 4.4 };
  const camera = new THREE.PerspectiveCamera(32, 4 / 3, 1, 220);
  camera.position.set(CAM.x, CAM.y, CAM.z);
  camera.lookAt(0, CAM.look, 0);

  scene.add(new THREE.HemisphereLight(0xDCEBFF, 0x6A5B44, 2.0));
  const sun = new THREE.DirectionalLight(0xFFF3DC, 1.5);
  sun.position.set(9, 14, 10);
  scene.add(sun);

  const building = new THREE.Group();
  scene.add(building);

  const mat = (color, opts) => new THREE.MeshLambertMaterial(Object.assign({ color: color }, opts || {}));
  const box = (w, h, d, material) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  const plane = (w, h, material) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);

  // walls
  const walls = box(W, H, D, mat(ORANGE));
  walls.position.y = H / 2;
  building.add(walls);

  // painted base course, a shade darker like the real brick
  const skirt = box(W + 0.06, 0.55, D + 0.06, mat(ORANGE_DARK));
  skirt.position.y = 0.275;
  building.add(skirt);

  // tan metal awning: a shallow pitched band sitting on the walls, overhanging
  const awning = box(W + 1.5, AWNING_H, D + 1.3, mat(TAN));
  awning.position.y = H + AWNING_H / 2 - 0.12;
  building.add(awning);
  const cap = box(W + 1.7, 0.16, D + 1.5, mat(TAN_DARK));
  cap.position.y = H + AWNING_H - 0.1;
  building.add(cap);

  // the entrance bump-out on the left of the real building
  const bump = box(2.5, 2.3, 1.5, mat(ORANGE));
  bump.position.set(-W / 2 + 1.6, 1.15, D / 2 + 0.75);
  building.add(bump);
  const bumpRoof = box(2.8, 0.14, 1.8, mat(TAN_DARK));
  bumpRoof.position.set(-W / 2 + 1.6, 2.33, D / 2 + 0.75);
  building.add(bumpRoof);

  const FRONT = D / 2 + 0.03;

  // the big sign across the awning
  const sign = plane(6.6, 1.5, new THREE.MeshBasicMaterial({ map: signTexture(THREE, logo), transparent: true }));
  sign.position.set(-0.4, H + 0.55, D / 2 + 0.68);
  building.add(sign);

  // a small "ADD SPICE TO LIFE" return panel on the left, as on the building
  const sideSign = plane(1.9, 0.95, new THREE.MeshBasicMaterial({ map: signTexture(THREE, null) }));
  sideSign.position.set(-W / 2 - 0.68, H + 0.5, D / 2 - 0.4);
  sideSign.rotation.y = -Math.PI / 2;
  building.add(sideSign);

  // windows with food posters
  const windows = [
    { x: -3.25, tex: poster2, label: "TANDOORI" },
    { x: 2.0, tex: poster1, label: "BIRYANI" },
    { x: 4.3, tex: poster3, label: "NOODLES" },
  ];
  windows.forEach((w) => {
    const frame = plane(2.05, 1.72, mat(0xF2EDE2));
    frame.position.set(w.x, 1.95, FRONT);
    building.add(frame);
    const glass = plane(1.86, 1.55, new THREE.MeshBasicMaterial({ map: posterTexture(THREE, w.tex, w.label) }));
    glass.position.set(w.x, 1.95, FRONT + 0.02);
    building.add(glass);
  });

  // door
  const doorFrame = plane(1.42, 2.5, mat(0xF2EDE2));
  doorFrame.position.set(-0.5, 1.25, FRONT);
  building.add(doorFrame);
  const door = plane(1.2, 2.3, new THREE.MeshBasicMaterial({ map: doorTexture(THREE, reddy) }));
  door.position.set(-0.5, 1.2, FRONT + 0.02);
  building.add(door);

  // drive-thru sign on the right
  const dtPost = box(0.1, 1.5, 0.1, mat(0x6A6257));
  dtPost.position.set(W / 2 + 1.0, H - 0.4, D / 2 - 0.2);
  building.add(dtPost);
  const dt = plane(1.7, 0.5, mat(0xF2C230));
  dt.position.set(W / 2 + 1.0, H + 0.35, D / 2 - 0.2);
  dt.rotation.y = -0.5;
  building.add(dt);

  // sidewalk + parking lot, both on the ground group so they turn with the
  // building and the view stays coherent
  const walk = box(W + 3.4, 0.14, 2.1, mat(0xC9C2B4));
  walk.position.set(0, 0.07, D / 2 + 1.6);
  building.add(walk);

  // a textured material must not also carry a colour — Lambert multiplies the
  // two, which turns the asphalt black
  const lot = plane(26, 13, mat(0xFFFFFF, { map: lotTexture(THREE) }));
  lot.rotation.x = -Math.PI / 2;
  lot.position.set(0, 0.01, D / 2 + 8.4);
  building.add(lot);

  const ground = plane(90, 90, mat(0x6E7A55));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.03;
  scene.add(ground);

  /* --- interaction: drag to turn, scroll to nudge --------------------- */
  const YAW_REST = 0.26;
  let yaw = YAW_REST, yawTarget = YAW_REST, pitch = 0, pitchTarget = 0;
  const YAW_MIN = -0.5, YAW_MAX = 1.0;
  let down = false, lastX = 0, lastY = 0, userTouched = false;

  canvas.addEventListener("pointerdown", (e) => {
    down = true; userTouched = true;
    lastX = e.clientX; lastY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
    canvas.style.cursor = "grabbing";
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!down) return;
    yawTarget = Math.max(YAW_MIN, Math.min(YAW_MAX, yawTarget + (e.clientX - lastX) * 0.006));
    pitchTarget = Math.max(-0.12, Math.min(0.22, pitchTarget + (e.clientY - lastY) * 0.002));
    lastX = e.clientX; lastY = e.clientY;
  });
  const up = (e) => {
    down = false; canvas.style.cursor = "grab";
    if (e && e.pointerId != null) { try { canvas.releasePointerCapture(e.pointerId); } catch (err) {} }
  };
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);
  canvas.style.cursor = "grab";
  canvas.style.touchAction = "pan-y";   // let the page still scroll under a thumb

  // keyboard, for anyone not using a pointer
  canvas.tabIndex = 0;
  canvas.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      userTouched = true;
      yawTarget = Math.max(YAW_MIN, Math.min(YAW_MAX, yawTarget + (e.key === "ArrowLeft" ? -0.12 : 0.12)));
      e.preventDefault();
    }
  });

  // until it is touched, the model turns gently with the page scroll
  const onScroll = () => {
    if (userTouched) return;
    const r = host.getBoundingClientRect();
    const p = 1 - (r.top + r.height / 2) / window.innerHeight;   // about -1 .. 1
    yawTarget = YAW_REST + p * 0.3;
    pitchTarget = p * 0.05;
  };
  window.addEventListener("scroll", onScroll, { passive: true });

  /* --- size + loop ---------------------------------------------------- */
  function resize() {
    const w = host.clientWidth || 640;
    const h = Math.round(w * 0.68);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // pull back on narrow screens so the whole frontage still fits
    const dist = w < 560 ? 1.28 : w < 820 ? 1.12 : 1;
    camera.position.set(CAM.x * dist, CAM.y * dist, CAM.z * dist);
    camera.lookAt(0, CAM.look, 0);
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener("resize", resize);

  let running = true, drew = false;
  const io = new IntersectionObserver((es) => { running = es[0].isIntersecting; }, { threshold: 0 });
  io.observe(host);

  function frame() {
    if (running) {
      yaw += (yawTarget - yaw) * 0.085;
      pitch += (pitchTarget - pitch) * 0.085;
      building.rotation.y = yaw;
      building.rotation.x = pitch * 0.22;
      renderer.render(scene, camera);
      drew = true;
    }
    requestAnimationFrame(frame);
  }
  frame();
  renderer.render(scene, camera);

  if (!drew) return { ok: false, reason: "no-frame" };
  return { ok: true, canvas: canvas };
}
