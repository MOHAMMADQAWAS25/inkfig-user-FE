import { label } from "./language";
import { textDirection } from "./textDirection";
import * as T from "three";
import { createMobileViewer } from "./mobile-vr";
import logo from "../../../assets/inkfig-logo.svg";
import { loadRoom, signedIn, counts, change, ar, tr, galleryLink, battery, renew } from "./gallery";
import { createMonitor } from "./performance";
import { localize } from "./language";
let phone;
const $ = (s) => document.getElementById(s);
const paths = {
  heart: "M12 21C8 17 2 13.6 2 8a5.2 5.2 0 0 1 10-2 5.2 5.2 0 0 1 10 2c0 5.6-6 9-10 13Z",
  star: "M12 2 15 8.4l7 1-5 5 1.2 7L12 18l-6.2 3.4L7 14.4l-5-5 7-1Z",
  muted: "M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6",
  audio: "M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q6 7 0 14",
  vr: "M5 6h14q2 0 3 9c0 4-5 4-7 1l-1-1q-2-2-4 0l-1 1c-2 3-7 3-7-1q1-9 3-9ZM7 10v3m10-3v3",
  center: "M12 2v4m0 12v4M2 12h4m12 0h4M4 12a8 8 0 1 0 16 0 8 8 0 1 0-16 0M12 11v2",
  look: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12ZM9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0",
  cube: "M12 2 3 7v10l9 5 9-5V7ZM3 7l9 5 9-5M12 12v10M8 5l9 5",
  down: "m6 9 6 6 6-6",
  left: "m14 6-6 6 6 6",
  right: "m10 6 6 6-6 6",
  grid: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  adjust: "M4 7h5m4 0h7M4 17h9m4 0h3M9 7a2 2 0 1 0 4 0 2 2 0 0 0-4 0m4 10a2 2 0 1 0 4 0 2 2 0 0 0-4 0",
  full: "M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5",
  small: "M4 9h5V4M15 4v5h5M20 15h-5v5M9 20v-5H4",
  play: "M7 4v16l13-8z",
  pause: "M7 5v14m10 0V5",
  scroll: "M5 8a7 7 0 0 1 14 0v8a7 7 0 0 1-14 0zM12 6v4",
  close: "M6 6l12 12m0-12L6 18",
};
function icon(el, k) {
  el.setAttribute("viewBox", "0 0 24 24");
  el.setAttribute("aria-hidden", "true");
  el.innerHTML = '<path d="' + paths[k] + '"/>';
}
document.querySelectorAll("svg[data-i]").forEach((el) => icon(el, el.dataset.i));
const el = (tag, c) => {
  const n = document.createElement(tag);
  n.className = c;
  return n;
};
const set = (btn, b) => btn.setAttribute("aria-pressed", String(b));
const pad = (n) => String(n).padStart(2, "0");
const clamp = (n, a, b) => Math.max(a, Math.min(n, b));
const motion = matchMedia("(prefers-reduced-motion: reduce)");

if (ar) localize();
const params = new URLSearchParams(location.search);
const gallery = galleryLink + (/^[0-9a-f-]{36}$/i.test(params.get("event")) ? "/" + params.get("event") : "");
$("exit").href = params.get("from") === "list" ? galleryLink : gallery;
$("normal").href = gallery;
$("loginLink").href = ar ? "/ar/login" : "/en/login";
$("loading").querySelector("a").href = gallery;
let feedbackTimer;
function notify(message) {
  $("feedback").hidden = false;
  $("feedback").textContent = message;
  clearTimeout(feedbackTimer);
  feedbackTimer = setTimeout(() => ($("feedback").hidden = true), 3300);
}
function togglePower() {
  const url = new URL(location.href);
  if (battery) url.searchParams.delete("power");
  else url.searchParams.set("power", "low");
  url.searchParams.delete("viewer");
  location.replace(url.href);
}
set($("power"), battery);
if (battery) setTimeout(() => notify(tr("Battery saver is on", "توفير الطاقة مفعّل")), 900);
$("power").onclick = togglePower;
$("low").onclick = togglePower;
$("low").hidden = battery;
window.addEventListener("inkfig:auth-expired", () => location.assign($("loginLink").href));
window.addEventListener("storage", (e) => {
  if (e.key === "inkfig.auth-session" && e.oldValue !== e.newValue) location.reload();
});
const monitor = createMonitor(() => {
  if (activeXR || (focused >= 0 && !phone?.active) || document.querySelector("dialog[open]")) return false;
  if (phone?.active) phone.exit();
  play(false);
  $("fallback").showModal();
  return true;
});
const compact = () => innerHeight > innerWidth * 0.94;
const defaults = () => ({
  columns: compact() ? 2 : 4,
  size: 100,
  spacing: 100,
  glass: 65,
  reflection: battery ? 0 : 36,
  light: 100,
  speed: 80,
  labels: true,
  follow: !battery && matchMedia("(pointer:fine)").matches && !motion.matches,
});
let cfg = defaults(),
  layout = [],
  works = [],
  selected = "",
  rows = [],
  stands = [],
  markers = [],
  looks = [],
  mounted = new Set(),
  scene,
  camera,
  rig,
  renderer,
  clock = 0,
  frame = 0;
let progress = 0,
  target = 0,
  yaw = 0,
  pitch = 0,
  side = 0,
  mouseX = 0,
  mouseY = 0,
  drag = null,
  auto = false,
  focused = -1,
  activeXR = false,
  xrReady = false,
  xrReturn = null;
let ready = false,
  manualCols = false,
  dirty = true,
  captions = [],
  onLook = null;
const V = T.Vector3,
  PI = Math.PI,
  canvas = $("museum"),
  ray = new T.Raycaster(),
  texLoader = new T.TextureLoader(),
  head = new V(),
  aim = new T.Quaternion();
const plane = new T.PlaneGeometry(1, 1),
  cube = new T.BoxGeometry(1, 1, 1),
  solid = new Map();
const mat = (color, opts = {}) => new T.MeshBasicMaterial({ color, ...opts });
function material(c) {
  if (Array.isArray(c) || c?.isMaterial) return c;
  if (!solid.has(c)) solid.set(c, mat(c));
  return solid.get(c);
}
function mesh(parent, geometry, m, x, y, z, w, h, d = 1) {
  const item = new T.Mesh(geometry, material(m));
  item.position.set(x, y, z);
  item.scale.set(w, h, d);
  parent.add(item);
  return item;
}
function flat(parent, m, x, y, z, w, h, rot = 0) {
  const a = mesh(parent, plane, m, x, y, z, w, h);
  a.rotation.y = rot;
  return a;
}
function box(parent, m, x, y, z, w, h, d) {
  return mesh(parent, cube, m, x, y, z, w, h, d);
}
function ground(parent, m, x, y, z, w, d) {
  const a = flat(parent, m, x, y, z, w, d);
  a.rotation.x = -PI / 2;
  return a;
}
function texture(w, h, draw) {
  const c = el("canvas", "");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  draw(ctx, w, h);
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}
function radial(ctx, x, y, w, h, from, to) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(w, h);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, from);
  g.addColorStop(1, to);
  ctx.fillStyle = g;
  ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();
}
function noise(ctx, w, h, amount) {
  const a = ctx.getImageData(0, 0, w, h);
  for (let i = 0; i < a.data.length; i += 4) {
    let n = (Math.random() - 0.5) * amount;
    for (let j = 0; j < 3; j++) a.data[i + j] += n;
  }
  ctx.putImageData(a, 0, 0);
}
function architecture(type) {
  return texture(1024, 512, (c, w, h) => {
    const floor = type === "floor",
      wall = type === "wall";
    c.fillStyle = floor ? "#34372e" : wall ? "#252c21" : "#1c201a";
    c.fillRect(0, 0, w, h);
    if (floor) {
      for (let i = 0; i < 4; i++) radial(c, (i + 0.5) * 256, 256, 205, 290, "#d8bf856c", "#a2955a00");
      radial(c, 512, 256, 150, 400, "#cacd9f35", "#c1cb8000");
      for (let i = 0; i < 9; i++) {
        c.fillStyle = "#161b1675";
        c.fillRect(i * 128, 0, 1, h);
        c.fillStyle = "#ebeccc21";
        c.fillRect(i * 128 + 1, 0, 1, h);
      }
      for (let y of [0, 256, 511]) {
        c.fillStyle = "#171d1688";
        c.fillRect(0, y, w, 1);
      }
    } else if (wall) {
      radial(c, 512, 0, 395, 530, "#dfbf7866", "#ad994500");
      radial(c, 512, 500, 478, 90, "#eebe7360", "#eebe7300");
      for (let i = 0; i < w; i += 13) {
        c.fillStyle = "#0207003c";
        c.fillRect(i, 0, 4, h);
        c.fillStyle = "#fffbbe19";
        c.fillRect(i + 4, 0, 2, h);
      }
      for (const y of [0, h - 13]) {
        c.fillStyle = "#11150f";
        c.fillRect(0, y, w, 13);
        c.fillStyle = "#dbc589";
        c.fillRect(0, y + 5, w, 2);
      }
    } else {
      radial(c, 512, 256, 510, 220, "#f2e5b646", "#e5d89100");
      c.fillStyle = "#070c06";
      c.fillRect(0, 0, w, 4);
      for (let i = 0; i < w; i += 8) {
        c.fillStyle = "#0f120d75";
        c.fillRect(i, 0, 2, h);
      }
    }
    noise(c, w, h, 12);
  });
}
const floorTex = architecture("floor"),
  wallTex = architecture("wall"),
  roofTex = architecture("roof");
const pool = texture(256, 128, (c, w, h) => radial(c, w / 2, h / 2, w / 2, h / 2, "#fff1c4ee", "#e2c67700"));
const shadow = texture(256, 128, (c, w, h) =>
  radial(c, w / 2, h / 2, w / 2, h / 2, "#000000f9", "#00000000"),
);
const glassMap = texture(256, 512, (c, w, h) => {
  let g = c.createLinearGradient(0, 0, 260, 120);
  for (let [v, col] of [
    [0, "#ffffe570"],
    [0.1, "#e5ffec34"],
    [0.36, "#ece8c90c"],
    [0.61, "#fffff217"],
    [0.62, "#fffff22f"],
    [1, "#a7d5cb17"],
  ])
    g.addColorStop(v, col);
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  c.strokeStyle = "#faffdef7";
  c.lineWidth = 2;
  c.strokeRect(0, 0, w, h);
});
const stone = texture(256, 128, (c, w, h) => {
  c.fillStyle = "#817a5e";
  c.fillRect(0, 0, w, h);
  noise(c, w, h, 51);
});
const galleryLogo = texture(1024, 660, () => {});
const logoSource = new Image();
logoSource.onload = () => {
  const surface = galleryLogo.image;
  surface.getContext("2d").drawImage(logoSource, 0, 0, surface.width, surface.height);
  galleryLogo.needsUpdate = true;
  dirty = true;
};
logoSource.src = logo;
const textures = new Set([galleryLogo, floorTex, wallTex, roofTex, pool, shadow, glassMap, stone]);
function totals(w) {
  const votes = w.votes;
  return {
    votes,
    score: w.rating != null && votes ? Number(w.rating).toFixed(2) : "—",
    label: votes + (ar ? " صوت" : votes === 1 ? " vote" : " votes"),
    liked: w.liked,
    likes: w.likes ?? "…",
  };
}
function lettering(ctx, txt, x, y, space) {
  let s = String(txt || "");
  const rtl = textDirection(s) === "rtl";
  ctx.direction = rtl ? "rtl" : "ltr";
  ctx.textAlign = rtl ? "right" : "left";
  if (ctx.measureText(s).width > space) {
    while (s.length && ctx.measureText(s + "…").width > space) s = s.slice(0, -1);
    s += "…";
  }
  ctx.fillText(s, rtl ? x + space : x, y);
  ctx.direction = "ltr";
  ctx.textAlign = "left";
}
function drawLabel(ctx, w) {
  const W = 1100,
    H = ctx.canvas.height,
    small = H > 340;
  ctx.clearRect(0, 0, W, H);
  ctx.shadowColor = "rgba(0,0,0,.62)";
  ctx.shadowBlur = 4;
  ctx.shadowOffsetY = 2;
  ctx.fillStyle = "#f9f4e4";
  const base = small ? 109 : 76;
  ctx.font = "bold " + base + "px Georgia, serif";
  const sz = Math.max(
    small ? 86 : 61,
    Math.min(base, Math.floor((base * 994) / Math.max(1, ctx.measureText(w.title).width))),
  );
  ctx.font = "bold " + sz + "px Georgia,serif";
  lettering(ctx, w.title, 53, small ? 126 : 94, 994);
  ctx.font = small ? "600 89px Segoe UI, sans-serif" : "600 61px Segoe UI, sans-serif";
  ctx.fillStyle = "#f0f2dc";
  lettering(ctx, w.artist, 53, small ? 245 : 177, 994);
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.fillStyle = "#f5efd95c";
  ctx.fillRect(53, small ? 286 : 214, 994, 2);
  ctx.shadowBlur = 4;
  ctx.shadowOffsetY = 2;
  const t = totals(w);
  function symbol(d, x, y, color, fill) {
    ctx.save();
    ctx.translate(x, y);
    const factor = small ? 3.6 : 2.65;
    ctx.scale(factor, factor);
    ctx.strokeStyle = ctx.fillStyle = color;
    ctx.lineJoin = "round";
    ctx.lineWidth = 1.85;
    const p = new Path2D(paths[d]);
    if (fill) ctx.fill(p);
    ctx.stroke(p);
    ctx.restore();
  }
  symbol("heart", 53, small ? 319 : 241, t.liked ? "#ff9991" : "#e4e6ce", t.liked);
  ctx.fillStyle = "#fcf6df";
  ctx.font = small ? "600 82px Segoe UI, sans-serif" : "600 60px Segoe UI, sans-serif";
  ctx.fillText(t.likes, small ? 153 : 132, small ? 395 : 298, 155);
  symbol("star", small ? 301 : 335, small ? 318 : 240, "#edcd89", true);
  ctx.fillStyle = "#ffe0a2";
  ctx.fillText(t.score, small ? 396 : 414, small ? 395 : 298, 189);
  ctx.textAlign = "right";
  ctx.font = small ? "500 78px Segoe UI, sans-serif" : "500 57px Segoe UI, sans-serif";
  ctx.fillStyle = "#eaecd3";
  ctx.fillText(t.label, 1046, small ? 395 : 298, small ? 423 : 335);
  ctx.textAlign = "left";
}
function refreshLabel(w) {
  const a = [...mounted].find((a) => a.w === w);
  if (!a) return;
  const map = a.cap.material.map;
  drawLabel(map.image.getContext("2d"), w);
  map.needsUpdate = true;
  dirty = true;
}
async function fetchCount(w) {
  if (w.pending || w.likes != null) return;
  w.pending = true;
  try {
    await counts(w);
  } catch {
    w.likes = null;
  } finally {
    w.pending = false;
  }
  if (works[focused] === w) drawState();
  else refreshLabel(w);
}
// Only queue requests for nearby rows. Fast jumps replace pending work.
let previews = [], likeQueue = [], loading = 0, counting = 0;
function pump() {
  while (counting < (battery ? 1 : 2) && likeQueue.length) {
    const w = likeQueue.shift();
    counting++;
    fetchCount(w).finally(() => { counting--; pump(); });
  }
  while (loading < (battery && ready ? 2 : 4) && previews.length) {
    const pane = previews.shift();
    if (!mounted.has(pane) || pane.loading || pane.preview !== galleryLogo) continue;
    pane.loading = true;
    loading++;
    pane.ready = texLoader.loadAsync(pane.w.image).then((tex) => {
      if (!mounted.has(pane)) return tex.dispose();
      tex.colorSpace = T.SRGBColorSpace;
      tex.anisotropy = 4;
      pane.setPreview(tex);
      dirty = true;
    }).catch(() => {
      // Retain the labelled stand on a transient error. Renewed URLs can retry it.
    }).finally(() => {
      pane.loading = false;
      loading--;
      pump();
    });
  }
}

const height = 4.65,
  span = 13.7,
  dist = () => (5.5 * cfg.spacing) / 100;
let world, front, limit, corridor, currentRow = -1;
function hall() {
  const floorMat = mat(0xffffff, { map: floorTex, depthWrite: false }),
    roofMat = mat(0xffffff, { map: roofTex }),
    siding = mat(0xffffff, { map: wallTex, side: T.DoubleSide });
  const shine = mat(0xffebaa, {
    map: pool,
    transparent: true,
    depthWrite: false,
    opacity: 0.21,
    blending: T.AdditiveBlending,
  });
  const light = mat(0xfde8b3),
    metal = 0x8e7b4c;
  // Move a repeating section of the hall with the viewer, behind the fog.
  corridor = new T.Group();
  world.add(corridor);
  const count = Math.min(rows.length, 19) + 4;
  for (let r = -2; r < count - 2; r++) {
    let z = -r * dist();
    ground(corridor, floorMat, 0, 0, z, span, dist() + 0.008).renderOrder = -5;
    ground(corridor, roofMat, 0, height, z, span, dist() + 0.008).rotation.x = PI / 2;
    box(corridor, 0x11130c, 0, height - 0.03, z, span * 0.78, 0.065, 0.44);
    box(corridor, light, 0, height - 0.068, z, span * 0.745, 0.026, 0.15);
    ground(corridor, shine, 0, height - 0.09, z, span, 0.94).rotation.x = PI / 2;
    for (let side of [-1, 1]) {
      flat(corridor, siding, (side * span) / 2, height / 2, z, dist() + 0.01, height, (-side * PI) / 2);
      box(corridor, 0x21251a, side * (span / 2 - 0.1), height / 2, z + dist() * 0.48, 0.24, height, 0.22);
      box(corridor, metal, side * (span / 2 - 0.23), height / 2, z + dist() * 0.48, 0.015, height, 0.06);
      box(corridor, 0xdbc380, side * (span / 2 - 0.16), 0.095, z, 0.026, 0.029, dist());
      box(corridor, 0x8c845b, side * 5.66, 0.004, z, 0.018, 0.005, dist());
      box(corridor, 0x171a11, side * 5.25, height - 0.08, z, 0.09, 0.16, dist());
      box(corridor, 0xe6ce91, side * 5.24, height - 0.17, z, 0.035, 0.02, dist());
      ground(corridor, shine, side * 6.64, 0.01, z, 0.8, dist());
    }
  }
  for (const s of [-1, 1]) {
    const z = s > 0 ? 2.5 * dist() : -(rows.length + 1.5) * dist();
    flat(world, siding, 0, height / 2, z, span, height);
    const logo = galleryLogo;
    flat(
      world,
      mat(0xffffff, { map: logo, transparent: true, side: T.DoubleSide }),
      0,
      2.1,
      z - s * 0.04,
      3.5,
      2.23,
      s > 0 ? PI : 0,
    );
  }
}
const mediaDepth = 0.006;
function addStand(w, x, z, i) {
  const group = new T.Group();
  group.position.set(x, 0, z);
  world.add(group);
  const tex = galleryLogo,
    ratio = w.ratio ?? 1;
  const mult = cfg.size / 100;
  const small = innerWidth / cfg.columns < 300;
  const gw = 1.84,
    labelWidth = 1.64,
    labelHeight = small ? 0.59 : 0.48,
    labelBottom = 0.305;
  // Soften aspect differences while keeping panoramas and tall portraits within the stand.
  const glassBase = 0.135,
    labelTop = labelBottom + labelHeight;
  const measure = (aspect) => {
    const high = Math.min(1.85, 1.58 / aspect) * mult;
    const heightRatio = clamp(1.06 - 0.2 * Math.log2(aspect), 0.77, 1.23);
    const display = Math.max(high + 0.3, gw * heightRatio);
    return { high, wide: high * aspect, artY: labelTop + display / 2, gh: labelTop - glassBase + display };
  };
  const { high, wide, artY, gh } = measure(ratio);
  const glassY = glassBase + gh / 2;
  const glass = mat(0xffffff, {
    transparent: true,
    map: glassMap,
    depthWrite: false,
    side: T.DoubleSide,
    opacity: cfg.glass / 100,
  });
  const sheet = flat(group, glass, 0, glassY, 0, gw, gh);
  const edge = mat(0xd8efd6, { transparent: true, opacity: cfg.glass / 125, depthWrite: false });
  const edges = [-1, 1].map((dir) => box(group, edge, (dir * gw) / 2, glassY, 0, 0.012, gh, 0.035));
  const baseMat = mat(0xffffff, { map: stone });
  box(
    group,
    [material(0x514d40), material(0x514d40), material(0xb8af8d), material(0x211f16), baseMat, baseMat],
    0,
    0.12,
    0,
    0.57,
    0.24,
    0.49,
  );
  box(group, 0xa49362, 0, 0.238, 0, 0.44, 0.025, 0.095);
  ground(
    group,
    mat(0xffffff, { map: shadow, transparent: true, depthWrite: false }),
    0,
    0.012,
    0,
    1.95,
    1.12,
  );
  const art = flat(group, mat(0xffffff, { map: tex, side: T.DoubleSide }), 0, artY, mediaDepth, wide, high);
  const cap = flat(
    group,
    mat(0xffffff, { map: texture(1100, small ? 444 : 340, (c) => drawLabel(c, w)) }),
    0,
    labelBottom + labelHeight * 0.5,
    0.012,
    labelWidth,
    labelHeight,
  );
  frostPane(cap);
  cap.visible = cfg.labels;
  cap.userData.fixture = true;
  const scrim = flat(
    group,
    mat(0x081006, { transparent: true, opacity: 0.52, depthWrite: false }),
    0,
    artY,
    -0.12,
    34,
    22,
  );
  scrim.visible = false;
  if (w.video) {
    const tag = flat(
      group,
      mat(0xffffff, { transparent: true, map: playBadge }),
      0,
      artY,
      mediaDepth + 0.008,
      0.28,
      0.28,
    );
    tag.userData.video = true;
    group.userData.badge = tag;
  }
  const pane = { i, row: layout[i].row, w, art, artY, group, wide, high, sheet, cap, scrim, lift: 0 };
  stands[i] = pane;
  mounted.add(pane);
  group.userData.slot = x;
  art.userData.pane = pane;
  sheet.userData.pane = pane;
  cap.userData.pane = pane;
  const reflected = mat(0xffffff, {
    map: tex,
    transparent: true,
    opacity: cfg.reflection / 100,
    side: T.DoubleSide,
    depthWrite: false,
    depthTest: true,
  });
  reflected.onBeforeCompile = (shader) => {
    shader.vertexShader =
      "varying vec3 reflectionPos;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nreflectionPos=(modelMatrix*vec4(position,1.)).xyz;",
      );
    shader.fragmentShader =
      "varying vec3 reflectionPos;\n" +
      shader.fragmentShader.replace(
        "#include <map_fragment>",
        `
    vec2 uvRefl=vMapUv;uvRefl.y=1.-uvRefl.y;
    vec2 d=vec2(.01,.008)*(-reflectionPos.y);
    vec3 avg=vec3(0.);
    for (int j=-1;j<=1;j++)for(int k=-1;k<=1;k++)avg+=texture2D(map,uvRefl+d*vec2(float(j),float(k))).rgb;
    diffuseColor.rgb*=avg/9.;
    diffuseColor.a*=(1.-smoothstep(.4,2.52,-reflectionPos.y))*.78;
  `,
      );
  };
  reflected.visible = !battery;
  pane.reflection = flat(group, reflected, 0, -artY, mediaDepth, wide, high);
  pane.preview = tex;
  pane.setPreview = (map) => {
    const ratio = map.image.width / map.image.height;
    w.ratio = ratio;
    const size = measure(ratio);
    const height = size.gh;
    pane.high = size.high;
    pane.wide = size.wide;
    for (const surface of [sheet, ...edges]) {
      surface.scale.y = height;
      surface.position.y = glassBase + height / 2;
    }
    pane.artY = size.artY;
    art.position.y = scrim.position.y = pane.artY;
    if (group.userData.badge) group.userData.badge.position.y = pane.artY;
    pane.reflection.position.y = -pane.artY;
    for (const surface of [art, pane.reflection]) {
      surface.scale.set(pane.wide, pane.high, 1);
      if (surface.material.map === pane.preview) surface.material.map = map;
    }
    pane.preview = map;
  };
  flat(
    group,
    mat(0xb5b295, { transparent: true, opacity: 0.23, depthWrite: false }),
    0,
    -0.12,
    0.24,
    0.565,
    0.24,
  );
}

function disposeMeshes(root, shared) {
  const materials = new Set(), maps = new Set();
  root.traverse((mesh) => {
    if (mesh.isMesh) for (const m of [mesh.material].flat()) materials.add(m);
  });
  for (const m of materials) {
    if (shared.has(m)) continue;
    if (m.map && !textures.has(m.map)) maps.add(m.map);
    m.dispose();
  }
  for (const map of maps) map.dispose();
  root.removeFromParent();
}

function nearby(row) {
  row = clamp(Math.round(row), 0, limit);
  if (currentRow === row) return;
  currentRow = row;
  corridor.position.z = -dist() * clamp(row - 9, 0, Math.max(0, rows.length - 19));
  const first = Math.max(0, row - (battery ? 1 : 2));
  const last = Math.min(limit, row + (battery ? 2 : 3));
  const shared = new Set(solid.values());
  for (const a of mounted) {
    if (a.row >= first && a.row <= last) continue;
    if (onLook?.userData.pane === a) gaze(null);
    disposeMeshes(a.group, shared);
    mounted.delete(a);
    delete stands[a.i];
  }
  captions = [];
  looks = [];
  for (let n = first; n <= last; n++) {
    const end = rows[n + 1] ?? works.length;
    for (let i = rows[n]; i < end; i++) {
      if (!stands[i]) addStand(works[i], layout[i].x, -n * dist(), i);
      const a = stands[i];
      looks.push(a.art, a.sheet, a.cap);
      captions.push(a.cap);
      if (a.group.userData.badge) captions.push(a.group.userData.badge);
    }
  }
  markers.forEach((m, i) => {
    const n = clamp(row - 2, 0, limit + 1 - markers.length) + i;
    m.userData.row = n;
    m.position.z = m.userData.arrow.position.z = -n * dist() + Math.min(2.65, dist() * 0.56);
    looks.push(m);
  });
  const ordered = [...mounted].sort((a, b) =>
    Math.abs(a.row - row) - Math.abs(b.row - row) || b.row - a.row,
  );
  previews = ordered.filter(a => !a.loading && a.preview === galleryLogo);
  likeQueue = ordered.filter(a => Math.abs(a.row - row) <= 1).map(a => a.w);
  pump();
  dirty = true;
}

function renderRoom() {
  gaze(null);
  if (world) disposeMeshes(world, new Set());
  solid.clear();
  mounted.clear();
  currentRow = -1;
  layout = [];
  world = new T.Group();
  scene.add(world);
  rows = [];
  stands = new Array(works.length);
  markers = [];
  looks = [];
  captions = [];
  let index = 0;
  while (index < works.length) {
    const n = rows.length,
      wide = cfg.columns === 4;
    const slots = wide
      ? n % 2
        ? [-2.65, 2.65]
        : [-3.78, -1.36, 1.36, 3.78]
      : n % 2
        ? [-1.42, 1.42]
        : [-1.04, 1.04];
    const count = Math.min(works.length - index, slots.length);
    const coords =
      count === 1
        ? [0]
        : count === 3
          ? [-2.8, 0, 2.8]
          : count === 2 && slots.length === 4
            ? [-1.47, 1.47]
            : slots;
    rows.push(index);
    for (const x of coords) {
      layout.push({ x, row: n });
      index++;
    }
  }
  hall();
  fit();

  for (let i = 0; i < Math.min(6, rows.length); i++) {
    const m = ground(
      world,
      mat(0xf2ffa6, { map: pool, transparent: true, opacity: 0.35, depthWrite: false }),
      0,
      0.019,
      -i * dist() + Math.min(2.65, dist() * 0.56),
      0.77,
      0.77,
    );
    const arrow = flat(
      world,
      mat(0xd6dba5, { map: arrowMap, transparent: true, depthWrite: false }),
      0,
      0.022,
      m.position.z,
      0.53,
      0.53,
    );
    arrow.rotation.x = -PI / 2;
    m.userData.arrow = arrow;
    markers.push(m);
  }
  limit = rows.length - 1;
  $("auto").hidden = !limit;
  $("auto").disabled = limit === 0;
  $("travel").style.visibility = limit === 0 ? "hidden" : "";
  $("track").max = Math.max(1, limit);
  $("track").disabled = limit < 1;
  $("last").textContent = pad(rows.length);
  progress = target = clamp(target, 0, limit);
  nearby(progress);
  updateBar();
  lights();
  dirty = true;
}
const arrowMap = texture(128, 128, (c) => {
  c.strokeStyle = "white";
  c.lineWidth = 7;
  c.lineJoin = "round";
  c.beginPath();
  c.moveTo(26, 83);
  c.lineTo(64, 43);
  c.lineTo(102, 83);
  c.stroke();
});
textures.add(arrowMap);
function fit() {
  camera.aspect = innerWidth / innerHeight;
  camera.fov =
    cfg.columns === 4
      ? clamp((Math.atan(1.02 / camera.aspect) * 360) / PI, 49, 86)
      : clamp((Math.atan(0.48 / camera.aspect) * 360) / PI, 43, 105);
  const need = cfg.columns === 4 ? (works.length >= 4 ? 5.22 : works.length === 3 ? 4.18 : 2.99) : 2.42;
  front = Math.min(7.7, Math.max(3.65, need / (Math.tan((camera.fov * PI) / 360) * camera.aspect)));
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight, false);
}
function lights() {
  scene.fog = new T.FogExp2(0x141a11, 0.053);
  world.traverse((o) => {
    if (o.isMesh && o.material.map && [roofTex, wallTex, floorTex].includes(o.material.map))
      o.material.color.setScalar(cfg.light / 100);
  });
  for (const a of captions) a.visible = (a.userData.video || cfg.labels) && focused < 0;
  dirty = true;
}
function updateBar() {
  $("track").value = target;
  $("track").style.setProperty("--at", (target / Math.max(1, limit)) * 100 + "%");
  $("row").textContent = pad(Math.round(target) + 1);
  $("prev").disabled = target <= 0.01;
  $("next").disabled = target >= limit - 0.01;
}
function move(n) {
  gaze(null);
  play(false);
  if (n !== target) side = 0;
  target = clamp(n, 0, limit);
  updateBar();
  dirty = true;
}
function center() {
  yaw = pitch = side = mouseX = mouseY = 0;
  dirty = true;
}
function step(d) {
  center();
  move(Math.round(target) + d);
}
function play(flag) {
  if (flag) gaze(null);
  auto = flag;
  icon($("auto").querySelector("svg"), flag ? "pause" : "play");
  $("auto").querySelector("span").textContent = flag ? label("Pause tour") : label("Guided tour");
  $("auto").setAttribute("aria-label", flag ? label("Pause guided tour") : label("Start guided tour"));
  dirty = true;
}
function focus(i) {
  if (activeXR || i < 0 || i >= works.length) return;
  gaze(null);
  if (i !== focused) {
    releaseDetail();
    stopFilm();
  }
  $("plaque").style.bottom = "";
  play(false);
  focused = i;
  nearby(layout[i].row);
  captions.forEach((c) => (c.visible = c.userData.fixture && c.parent !== stands[i].group));
  for (const s of mounted) s.scrim.visible = s.i === i;
  const a = stands[i];
  a.group.position.x = a.group.userData.slot;
  $("hud").hidden = true;
  $("focus").hidden = false;
  $("source").textContent = a.w.show;
  $("title").textContent = a.w.title;
  $("artist").textContent = a.w.artist;
  showPlaque(a);
  $("prior").disabled = i === 0;
  $("after").disabled = i === works.length - 1;
  const row = Math.round(-a.group.position.z / dist());
  progress = target = row;
  if (!a.full && !a.w.video && (a.w.large !== a.w.image || (!a.loading && a.preview === galleryLogo))) {
    a.full = true;
    texLoader.load(
      a.w.large,
      (map) => {
        if (!mounted.has(a) || focused !== a.i) {
          map.dispose();
          a.full = false;
          return;
        }
        map.colorSpace = T.SRGBColorSpace;
        map.anisotropy = 4;
        if (a.preview === galleryLogo && !a.loading) {
          a.setPreview(map);
          a.full = false;
        } else a.art.material.map = map;
        dirty = true;
      },
      undefined,
      () => {
        a.full = false;
      },
    );
  }
  dirty = true;
}
function releaseDetail() {
  const a = stands[focused];
  if (a?.full && a.art.material.map !== a.preview) {
    a.art.material.map.dispose();
    a.art.material.map = a.preview;
    a.full = false;
  }
}
function back() {
  if (focused < 0) return;
  releaseDetail();
  const item = works[focused];
  for (const s of mounted) s.scrim.visible = false;
  stopFilm();
  focused = -1;
  captions.forEach((c) => (c.visible = c.userData.video || cfg.labels));
  $("hud").hidden = false;
  $("focus").hidden = true;
  center();
  if (reflow) {
    const i = works.indexOf(item);
    target = cfg.columns === 2 ? Math.floor(i / 2) : 2 * Math.floor(i / 6) + Number(i % 6 >= 4);
    renderRoom();
    reflow = false;
  }
  move(Math.round(-stands[works.indexOf(item)].group.position.z / dist()));
}
let last = 0;
function tick(t) {
  const dt = Math.min(0.055, (t - last) / 1000);
  last = t;
  if (document.hidden || $("fallback").open) return;
  if (phone?.active) {
    if (!monitor(t)) phone.render(t);
    return;
  }
  if (activeXR) {
    renderer.render(scene, camera);
    return;
  }
  if (!dirty && !auto && film.paused) return;
  if (monitor(t)) return;
  const k = motion.matches ? 1 : 1 - Math.exp(-dt * 7.6);
  if (auto) {
    target = Math.min(limit, target + (dt * 0.16 * cfg.speed) / 100);
    if (target === limit) play(false);
    updateBar();
  }
  progress += (target - progress) * k;
  if (Math.abs(target - progress) < 0.0002) progress = target;
  if (focused < 0) nearby(progress);
  if (focused >= 0) {
    const a = stands[focused],
      tan = Math.tan((camera.fov * PI) / 360);
    const mobile = innerWidth <= 760 && innerHeight > 550;
    const top = mobile ? 146 : innerHeight <= 550 ? 55 : 85,
      base =
        (mobile ? innerHeight - 16 - $("plaque").offsetHeight : $("plaque").getBoundingClientRect().top) -
        (innerHeight > 550 ? 26 : 12);
    const height = Math.max(65, Math.min(innerHeight * 0.65, base - top)),
      width = mobile ? innerWidth * 0.91 : innerWidth - Math.max(160, innerWidth * 0.19);
    const d = Math.max(
      (a.high * innerHeight) / (height * 2 * tan),
      (a.wide * innerHeight) / (width * 2 * tan),
    );
    let offset = 0;
    if (mobile) {
      const gap = (base - top - (a.high * innerHeight) / (2 * tan * d)) * 0.5;
      const extra = Math.max(0, gap - 26);
      offset = extra * 0.32;
      $("plaque").style.bottom = "max(" + Math.round(16 + extra - offset) + "px,env(safe-area-inset-bottom))";
    }
    head.set(
      a.group.position.x,
      a.artY + d * tan * ((base + top + offset * 2) / innerHeight - 1),
      a.group.position.z + d + mediaDepth,
    );
    aim.identity();
  } else {
    head.set(side, 1.57, front - progress * dist());
    const float = cfg.follow && !motion.matches && !drag;
    aim.setFromEuler(
      new T.Euler(
        -0.038 + pitch + (float ? mouseY * 0.025 : 0),
        yaw + (float ? mouseX * 0.042 : 0),
        0,
        "YXZ",
      ),
    );
  }
  for (const a of mounted) {
    const shift = clamp((progress + a.group.position.z / dist() - 0.08) * 1.72, 0, 1);
    const slot = a.group.userData.slot;
    if (a.group.userData.badge) a.group.userData.badge.visible = focused < 0;
    a.group.position.x =
      focused === a.i ? slot : slot + (slot < 0 ? -1 : 1) * 1.26 * shift * shift * (3 - 2 * shift);
  }
  rig.position.lerp(head, k);
  camera.quaternion.slerp(aim, k);
  const lifting = updateHover(dt);
  dirty =
    lifting ||
    progress !== target ||
    rig.position.distanceToSquared(head) > 0.000001 ||
    camera.quaternion.angleTo(aim) > 0.0002;
  renderer.render(scene, camera);
  if (focused >= 0 && works[focused].video) placeFilm(stands[focused]);
}
function pick(x, y) {
  ray.setFromCamera(new T.Vector2((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2), camera);
  return ray.intersectObjects(looks, false)[0]?.object;
}
function gaze(item) {
  if (onLook === item) return;
  onLook = item;
  canvas.style.cursor = item ? "pointer" : "grab";
  dirty = true;
}
function controls() {
  canvas.onwheel = (e) => {
    if (phone?.active || activeXR || focused >= 0 || e.ctrlKey) return;
    e.preventDefault();
    const delta = e.deltaY * (e.deltaMode === 1 ? 22 : 1);
    move(target + (clamp(delta / 560, -0.7, 0.7) * cfg.speed) / 100);
  };
  canvas.onpointerdown = (e) => {
    if (phone?.active || activeXR || e.button !== 0) return;
    play(false);
    if (e.pointerType !== "mouse") gaze(null);
    canvas.setPointerCapture(e.pointerId);
    if (cfg.follow && !motion.matches) {
      yaw += mouseX * 0.042;
      pitch += mouseY * 0.025;
    }
    mouseX = mouseY = 0;
    drag = { x: e.clientX, y: e.clientY, yaw, pitch, target, touch: e.pointerType === "touch", moved: false };
  };
  canvas.onpointermove = (e) => {
    if (phone?.active || activeXR || focused >= 0) return;
    if (drag) {
      const dx = e.clientX - drag.x,
        dy = e.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 6) {
        drag.moved = true;
        gaze(null);
      }
      if (drag.touch && Math.abs(dy) > Math.abs(dx)) {
        move(drag.target - (dy / innerHeight) * 1.9);
        return;
      }
      yaw = drag.yaw + (dx / innerWidth) * 3.7;
      pitch = clamp(drag.pitch + (dy / innerHeight) * 1.9, -1.16, 1.22);
      dirty = true;
      canvas.style.cursor = "grabbing";
    } else if (e.pointerType === "mouse") {
      mouseX = 1 - (2 * e.clientX) / innerWidth;
      mouseY = 1 - (2 * e.clientY) / innerHeight;
      gaze(pick(e.clientX, e.clientY));
      dirty = true;
    }
  };
  canvas.onpointerup = (e) => {
    const click = drag && !drag.moved;
    drag = null;
    if (!click || activeXR || phone?.active) return;
    if (focused >= 0) {
      if (pick(e.clientX, e.clientY)?.userData.pane?.i !== focused) back();
      return;
    }
    const hit = pick(e.clientX, e.clientY);
    if (hit?.userData.pane) focus(hit.userData.pane.i);
    else if (hit?.userData.row !== undefined) move(hit.userData.row);
  };
  canvas.onpointercancel = () => {
    drag = null;
    gaze(null);
  };
  window.addEventListener("blur", () => {
    drag = null;
    gaze(null);
  });
  canvas.onpointerleave = () => {
    if (!drag) {
      mouseX = mouseY = 0;
      gaze(null);
      dirty = true;
    }
  };
  $("next").onclick = () => step(1);
  $("prev").onclick = () => step(-1);
  $("track").oninput = (e) => move(+e.target.value);
  $("auto").onclick = () => {
    if (!auto) {
      if (target === limit) {
        progress = target = 0;
        rig.position.z = front;
      }
      center();
    }
    play(!auto);
  };
  $("center").onclick = center;
  $("back").onclick = back;
  $("prior").onclick = () => focus(focused - 1);
  $("after").onclick = () => focus(focused + 1);
  document.onkeydown = (e) => {
    if (phone?.active) {
      if (e.key === "Escape") phone.exit();
      return;
    }
    if (document.querySelector("dialog[open]") || activeXR || e.ctrlKey || e.metaKey) return;
    if (focused >= 0) {
      if (e.target === $("seek") && e.key !== "Escape") return;
      if (
        (e.key.toLowerCase() === "k" || (e.code === "Space" && !e.target.closest("button"))) &&
        works[focused].video
      ) {
        e.preventDefault();
        toggleFilm();
      }
      if (e.key === "Escape") back();
      if (e.key === "ArrowLeft") focus(focused - 1);
      if (e.key === "ArrowRight") focus(focused + 1);
      return;
    }
    if (e.target === $("track") && e.key.startsWith("Arrow")) return;
    if (["ArrowUp", "w", "W"].includes(e.key)) step(1);
    if (["ArrowDown", "s", "S"].includes(e.key)) step(-1);
    if (["ArrowRight", "d", "D"].includes(e.key)) side = clamp(side + 0.35, -4.4, 4.4);
    if (["ArrowLeft", "a", "A"].includes(e.key)) side = clamp(side - 0.35, -4.4, 4.4);
    if (e.key === "Enter" && !e.target.closest("button,input,a")) focus(rows[Math.round(target)]);
    if (e.key === "Home") {
      center();
      move(0);
    }
    if (e.key === "Escape") center();
    dirty = true;
  };
  document.onvisibilitychange = () => {
    if (document.hidden) {
      gaze(null);
      play(false);
      film.pause();
    }
    dirty = true;
  };
  $("full").hidden = !document.fullscreenEnabled;
  $("full").onclick = () =>
    document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
  document.onfullscreenchange = () =>
    icon($("full").querySelector("svg"), document.fullscreenElement ? "small" : "full");
  for (const d of document.querySelectorAll("dialog")) {
    d.querySelectorAll(".close").forEach((b) => (b.onclick = () => d.close()));
    d.onclick = (e) => {
      if (e.target !== d) return;
      const b = d.getBoundingClientRect();
      if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) d.close();
    };
  }
  let resize;
  window.onresize = () => {
    clearTimeout(resize);
    if (activeXR || phone?.active) return;
    resize = setTimeout(() => {
      if (phone?.active || activeXR) return;
      const first = rows[Math.round(target)] || 0;
      cfg = defaults();
      target = progress =
        cfg.columns === 2 ? Math.floor(first / 2) : 2 * Math.floor(first / 6) + Number(first % 6 >= 4);
      $("scrollText").textContent = compact() ? label("Swipe to walk") : label("Scroll to walk");
      if (focused >= 0) {
        $("plaque").style.bottom = "";
        reflow = true;
        fit();
        dirty = true;
      } else {
        renderRoom();
        rig.position.set(0, 1.57, front - target * dist());
      }
    }, 100);
  };
}

let xrFocus = null;
async function xr() {
  renderer.xr.enabled = true;
  renderer.xr.setReferenceSpaceType("local-floor");
  const xrRay = new T.Raycaster(),
    axes = new T.Matrix4();
  for (let i = 0; i < 2; i++) {
    const control = renderer.xr.getController(i);
    const beam = new T.Line(
      new T.BufferGeometry().setFromPoints([new V(), new V(0, 0, -1)]),
      new T.LineBasicMaterial({ color: 0xd2de8e, transparent: true, opacity: 0.68 }),
    );
    beam.scale.z = 4;
    control.add(beam);
    rig.add(control);
    control.addEventListener("select", () => {
      if (!activeXR) return;

      axes.extractRotation(control.matrixWorld);
      xrRay.ray.origin.setFromMatrixPosition(control.matrixWorld);
      xrRay.ray.direction.set(0, 0, -1).applyMatrix4(axes);
      if (xrFocus) {
        const spot = xrRay.intersectObject(xrPlaque, false)[0];
        if (spot) {
          const { x, y } = spot.uv;
          if (x >= 0.84) leaveXRWork();
          else if (y < 0.52) {
            if (x <= 0.21) $("heart").click();
            else if (x < 0.68) {
              const n = clamp(1 + Math.floor((x - 0.21) / 0.094), 1, 5);
              rate(n === read(works[focused], "rating") ? 0 : n);
            } else if (works[focused].video) $("sound").click();
          }
        } else if (works[focused].video && xrRay.intersectObject(stands[focused].art, false).length)
          toggleFilm();
        else leaveXRWork();
        return;
      }
      const hit = xrRay.intersectObjects(looks, false)[0]?.object;
      if (hit?.userData.pane) {
        const a = hit.userData.pane;
        xrFocus = rig.position.clone();
        rig.position.set(a.group.position.x, 0, a.group.position.z + 1.92);
        focused = a.i;
        captions.forEach((c) => (c.visible = c.userData.fixture && c.parent !== a.group));
        showXRWork(a);
        showPlaque(a);
      } else if (hit?.userData.row !== undefined) {
        rig.position.set(0, 0, hit.position.z);
        nearby(hit.userData.row);
      }
    });
  }
  renderer.xr.addEventListener("sessionstart", () => {
    activeXR = true;
    gaze(null);
    updateHover(0);
    play(false);
    xrReturn = rig.position.clone();
    camera.position.set(0, 0, 0);
    camera.quaternion.identity();
    rig.position.set(0, 0, 3.3 - target * dist());
  });
  renderer.xr.addEventListener("sessionend", () => {
    if (xrFocus) leaveXRWork();
    activeXR = false;
    nearby(progress);
    xrFocus = null;
    camera.position.set(0, 0, 0);
    camera.quaternion.identity();
    if (xrReturn) rig.position.copy(xrReturn);
    fit();
    center();
  });
  phone = createMobileViewer({
    scene,
    renderer,
    rig,
    camera,
    canvas,
    film,
    battery,
    enter() {
      const first = rows[Math.round(target)] || 0;
      play(false);
      gaze(null);
      drag = null;
      updateHover(1);
      center();
      cfg = { ...defaults(), columns: 2, follow: false };
      target = progress = Math.floor(first / 2);
      renderRoom();
      $("hud").hidden = true;
      const arrows = world.children.filter((obj) => obj.material?.map === arrowMap);
      return { stands, mounted, nearby, rows, row: target, spacing: dist(), markers, arrows };
    },
    leave(i) {
      stopFilm();
      focused = -1;
      cfg = defaults();
      center();
      target = progress = cfg.columns === 2 ? Math.floor(i / 2) : 2 * Math.floor(i / 6) + Number(i % 6 >= 4);
      renderRoom();
      rig.position.set(0, 1.57, front - target * dist());
      camera.quaternion.identity();
      $("hud").hidden = false;
      dirty = true;
    },
    focus(a) {
      stopFilm();
      focused = a?.i ?? -1;
      if (a) showPlaque(a);
      else clearTimeout(endTimer);
    },
    totals,
    isOpen,
    read,
    rate,
    toggleFilm,
    like: () => interact("like", 0),
  });
  $("vr").onclick = () => {
    play(false);
    phone.choose();
  };
  try {
    xrReady = await navigator.xr?.isSessionSupported("immersive-vr");
  } catch {}
  $("headsetMode").onclick = async () => {
    $("reason").hidden = false;
    if (xrReady) {
      let session;
      try {
        session = await navigator.xr.requestSession("immersive-vr", { requiredFeatures: ["local-floor"] });
        $("how").close();
        await renderer.xr.setSession(session);
        return;
      } catch {
        if (session) await session.end().catch(() => {});
        $("reason").textContent =
          "The headset session could not start. Check the headset connection and browser permissions.";
      }
    } else
      $("reason").textContent = label(
        "No WebXR headset detected. Open this tour in a compatible headset browser, or choose Mobile VR glasses to use a phone.",
      );
    if (!$("how").open) $("how").showModal();
  };
}
function fail(msg) {
  $("loading").hidden = false;
  $("loading").querySelector("span").textContent = msg;
  $("loading").querySelector("progress").hidden = true;
  $("loading").querySelector("a").hidden = false;
}
async function start() {
  renderer = new T.WebGLRenderer({
    canvas,
    antialias: !battery,
    alpha: false,
    powerPreference: battery ? "low-power" : "default",
  });
  renderer.setPixelRatio(Math.min(battery ? 1 : 1.5, devicePixelRatio));
  scene = new T.Scene();
  scene.background = new T.Color(0x141811);
  camera = new T.PerspectiveCamera(54, 1, 0.045, 104);
  rig = new T.Group();
  scene.add(rig);
  rig.add(camera);
  const query = params;
  ({ works } = await loadRoom());
  if (!works.length) {
    fail(
      tr(
        "No artworks could be opened. Return to the exhibition to retry.",
        "لا توجد أعمال متاحة. ارجع إلى المعرض وحاول مجدداً.",
      ),
    );
    return;
  }
  $("name").textContent = works[0].show;
  document.title = "InkFig · " + works[0].show;
  scheduleRenewal();
  $("scrollText").textContent = compact() ? label("Swipe to walk") : label("Scroll to walk");
  renderRoom();
  // First paint only waits for the entrance row, never for the entire hall.
  const bar = $("loading").querySelector("progress");
  bar.max = rows[1] ?? works.length;
  await Promise.all(stands.slice(0, bar.max).map(async (pane) => {
    await pane.ready;
    bar.value++;
  }));
  controls();
  xr();
  rig.position.set(0, 1.57, front);
  camera.rotation.x = -0.038;
  renderer.setAnimationLoop(tick);
  ready = true;
  $("loading").hidden = true;
  if (query.get("viewer") === "mobile") {
    phone.choose();
    $("phoneMode").click();
  }
  const mode = new URLSearchParams(location.search).get("focus");
  if (mode && query.get("viewer") !== "mobile")
    focus(
      works.findIndex((w) =>
        mode === "video" ? w.video : mode === "art" ? !w.video : w.id.startsWith(mode),
      ),
    );
  canvas.addEventListener("webglcontextlost", () =>
    fail("3D rendering paused. Reload the page to try again."),
  );
}
start().catch(() =>
  fail(
    tr(
      "The tour is unavailable. Open the regular exhibition instead.",
      "الجولة غير متاحة. يمكنك فتح المعرض العادي.",
    ),
  ),
);
let renewal;
function scheduleRenewal() {
  const refresh = async () => {
    if (document.hidden || renewal) return;
    renewal = renew(works);
    try {
      await renewal;
      previews = [...mounted].filter(a => !a.loading && a.preview === galleryLogo);
      pump();
      if (focused >= 0) drawState();
    } catch {
      location.replace(gallery);
    } finally {
      renewal = null;
    }
  };
  let last = Date.now();
  const check = () => {
    if (!document.hidden && Date.now() - last >= 210000) {
      last = Date.now();
      void refresh();
    }
  };
  setInterval(check, 15000);
  document.addEventListener("visibilitychange", check);
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) location.reload();
  });
}
let reflow = false,
  xrPlaque = null;
function leaveXRWork() {
  stopFilm();
  rig.position.copy(xrFocus);
  xrFocus = null;
  focused = -1;
  xrPlaque.removeFromParent();
  xrPlaque.material.map.dispose();
  xrPlaque.material.dispose();
  xrPlaque = null;
  captions.forEach((c) => (c.visible = c.userData.video || cfg.labels));
}
function showXRWork(a) {
  const map = texture(1200, 240, () => {});
  xrPlaque = flat(
    a.group,
    mat(0xffffff, { map }),
    0,
    a.art.position.y - a.high * 0.5 - 0.16,
    0.16,
    1.4,
    0.28,
  );
  frostPane(xrPlaque);
}
function drawXR() {
  if (!xrPlaque) return;
  const map = xrPlaque.material.map,
    c = map.image.getContext("2d"),
    w = works[focused];
  c.clearRect(0, 0, 1200, 240);
  c.fillStyle = "#fffae5";
  c.font = "48px Georgia";
  c.textAlign = "left";
  lettering(c, w.title, 32, 55, 780);
  c.fillStyle = "#cdda88";
  c.font = "34px Segoe UI";
  lettering(c, w.artist, 32, 98, 460);
  const stats = totals(w);
  c.fillText("★ " + stats.score + " · " + stats.label, 520, 98, 290);
  c.fillText("Back", 1058, 133);
  c.fillRect(1008, 26, 2, 188);
  const liked = read(w, "like"),
    n = read(w, "rating");
  c.fillStyle = liked ? "#ff9293" : "#faf9eb";
  c.font = "46px Segoe UI";
  c.fillText((liked ? "♥ " : "♡ ") + (Number.isFinite(w.likes) ? w.likes : "Like"), 34, 199);
  c.textAlign = "center";
  c.fillStyle = "#e7e6cb";
  if (isOpen(w)) {
    for (let i = 0; i < 5; i++) {
      c.fillStyle = i < n ? "#ffd783" : "#efeedd";
      c.font = "63px Segoe UI Symbol";
      c.fillText(i < n ? "★" : "☆", 308 + i * 113, 203);
    }
  } else c.fillText(label("Voting closed"), 525, 193);
  if (w.video) {
    c.fillStyle = "#cdda88";
    c.font = "30px Segoe UI";
    c.fillText(film.muted ? label("Unmute") : label("Mute"), 906, 193);
    c.fillText(film.paused ? "Select to play" : "Playing", 895, 69, 185);
  }
  map.needsUpdate = true;
}
const playBadge = texture(144, 144, (c) => {
  c.fillStyle = "#101509bb";
  c.strokeStyle = "#ffffffda";
  c.lineWidth = 3;
  c.beginPath();
  c.arc(72, 72, 67, 0, 2 * PI);
  c.fill();
  c.stroke();
  c.fillStyle = "#fff";
  c.beginPath();
  c.moveTo(56, 43);
  c.lineTo(101, 72);
  c.lineTo(56, 101);
  c.fill();
});
textures.add(playBadge);
const isOpen = (w) => Date.now() < w.end && (!signedIn || w.canRate);
function read(w, kind) {
  return kind === "like" ? Number(w.liked) : w.mine;
}
const stars = [1, 2, 3, 4, 5].map((n) => {
  const b = el("button", "");
  b.setAttribute("aria-label", "Rate " + n + " out of 5");
  b.innerHTML = "<svg></svg>";
  icon(b.querySelector("svg"), "star");
  b.onpointerenter = () => {
    if (!b.disabled) paintStars(n);
  };
  b.onfocus = () => {
    if (!b.disabled) paintStars(n);
  };
  b.onblur = () => {
    if (focused >= 0) paintStars(read(works[focused], "rating"));
  };
  b.onclick = () => rate(n);
  $("stars").append(b);
  return b;
});
function paintStars(n) {
  stars.forEach((b, i) => b.classList.toggle("lit", i < n));
}
$("stars").onpointerleave = () => drawState();
$("clear").onclick = () => rate(0);
$("heart").onclick = () => interact("like", 0);
function rate(n) {
  return interact("rating", n);
}
async function interact(kind, value) {
  const w = works[focused];
  if (!w || w.busy) return false;
  if (!signedIn) {
    if (phone?.active) phone.exit();
    if (activeXR) await renderer.xr.getSession()?.end();
    if (!$("loginPrompt").open) $("loginPrompt").showModal();
    return false;
  }
  try {
    if (kind === "like" && w.pending) return false;
    const result = change(w, kind, value);
    drawState();
    const applied = await result;
    if (!applied) notify(tr("This action is unavailable.", "هذا الإجراء غير متاح."));
    return applied;
  } catch {
    notify(
      tr("Could not save. Check your access and try again.", "تعذر الحفظ. تحقق من صلاحياتك وحاول مجددًا."),
    );
    return false;
  } finally {
    if (works[focused] === w) drawState();
    else refreshLabel(w);
    dirty = true;
  }
}
function drawState() {
  const w = works[focused];
  if (!w) return;
  const liked = read(w, "like"),
    n = read(w, "rating"),
    open = isOpen(w);
  $("heart").disabled = signedIn && (!w.canLike || w.pending || w.busy);
  set($("heart"), !!liked);
  $("heart").setAttribute("aria-label", liked ? label("Unlike artwork") : label("Like artwork"));
  $("likes").textContent = Number.isFinite(w.likes) ? w.likes : liked ? "Liked" : "Like";
  $("ratingLabel").textContent = open
    ? n
      ? label("Your rating") + " · " + n + "/5"
      : label("Rate this work")
    : Date.now() >= w.end
      ? label("Voting closed")
      : tr("Voting unavailable", "لا يمكنك التصويت");
  $("clear").hidden = !open || !n;
  stars.forEach((b, i) => {
    b.disabled = !open || w.busy;
    set(b, n === i + 1);
  });
  const t = totals(w);
  $("score").textContent = "★ " + t.score + (t.votes ? " / 5" : "") + "   ·   " + t.label;
  $("score").title = t.label;
  refreshLabel(w);
  paintStars(n);
  if (activeXR) drawXR();
  phone?.refresh();
}
let endTimer;
function showPlaque({ w, i }) {
  $("count").textContent = pad(i + 1) + " / " + pad(works.length);
  $("title").title = w.title;
  $("title").classList.toggle("longTitle", w.title.length > 20);
  $("artist").title = w.artist;
  $("score").textContent = w.votes && w.rating ? "★ " + Number(w.rating).toFixed(2) : "";
  $("score").title = w.votes ? w.votes + " vote" + (w.votes === 1 ? "" : "s") : "";
  drawState();
  clearTimeout(endTimer);
  if (isOpen(w) && w.end - Date.now() < 2147483600) endTimer = setTimeout(drawState, w.end - Date.now() + 30);
  fetchCount(w);
}
const film = $("film"),
  media = $("media");
let owner = null,
  videoMap = null,
  hideTimer,
  serial = 0;
function placeFilm(a) {
  const p = new V(-0.5, 0.5, 0).applyMatrix4(a.art.matrixWorld).project(camera);
  const q = new V(0.5, -0.5, 0).applyMatrix4(a.art.matrixWorld).project(camera);
  if (p.z > 1 || p.z < 0 || Math.abs(p.x + q.x) > 0.055 || q.x <= p.x) {
    media.hidden = true;
    return;
  }
  const x = ((1 + p.x) * innerWidth) / 2,
    y = ((1 - p.y) * innerHeight) / 2;
  const css =
    "left:" +
    x +
    "px;top:" +
    y +
    "px;width:" +
    ((q.x - p.x) * innerWidth) / 2 +
    "px;height:" +
    ((p.y - q.y) * innerHeight) / 2 +
    "px";
  if (media.dataset.rect !== css) {
    media.style.cssText = css;
    media.dataset.rect = css;
  }
  media.hidden = false;
}
function stopFilm() {
  serial++;
  media.hidden = true;
  $("videoStatus").hidden = true;
  $("bar").hidden = true;
  if (owner) {
    film.pause();
    owner.art.material.map = owner.preview;
    owner.art.material.needsUpdate = true;
    owner = null;
    videoMap?.dispose();
    videoMap = null;
    film.removeAttribute("src");
    film.load();
  }
  clearTimeout(hideTimer);
  film.muted = true;
  filmUI();
  dirty = true;
}
function reveal() {
  media.classList.remove("quiet");
  clearTimeout(hideTimer);
  if (!film.paused) hideTimer = setTimeout(() => media.classList.add("quiet"), 2450);
}
function filmUI() {
  const playing = !film.paused && !film.ended;
  media.classList.toggle("playing", playing);
  for (const k of ["screen", "pause"])
    $(k).setAttribute("aria-label", playing ? label("Pause video") : label("Play video"));
  icon($("pause").querySelector("svg"), playing ? "pause" : "play");
  icon($("sound").querySelector("svg"), film.muted ? "muted" : "audio");
  $("sound").setAttribute("aria-label", film.muted ? label("Unmute") : label("Mute"));
  dirty = true;
  reveal();
  if (activeXR) drawXR();
  phone?.refresh();
}
function status(msg) {
  $("videoStatus").hidden = !msg;
  $("videoStatus").textContent = msg;
  phone?.refresh();
}
async function toggleFilm() {
  const a = stands[focused];
  if (!a?.w.video) return;
  if (!film.paused) {
    film.pause();
    return;
  }
  if (renewal) {
    try {
      await renewal;
    } catch {
      return;
    }
    if (stands[focused] !== a) return;
  }
  if (owner !== a) {
    owner = a;
    film.src = a.w.video;
    status("Loading video…");
  }
  const token = ++serial;
  try {
    await film.play();
  } catch (e) {
    if (serial !== token || e.name === "AbortError") return;
    stopFilm();
    status("Playback failed. Tap to retry.");
  }
}
function time(t) {
  return Math.floor(t / 60) + ":" + pad(Math.floor(t % 60));
}
film.onplaying = () => {
  if (!owner) return;
  if (owner.group.userData.badge) owner.group.userData.badge.visible = false;
  if (!videoMap) {
    videoMap = new T.VideoTexture(film);
    videoMap.colorSpace = T.SRGBColorSpace;
    owner.art.material.map = videoMap;
    owner.art.material.needsUpdate = true;
  }
  status("");
  $("bar").hidden = false;
  filmUI();
};
film.onwaiting = () => {
  if (owner) status("Buffering…");
};
film.onpause = film.onended = film.onvolumechange = filmUI;
film.onerror = () => {
  if (owner) {
    stopFilm();
    status("Playback failed. Tap to retry.");
  }
};
film.onloadedmetadata = film.ontimeupdate = () => {
  if (!isFinite(film.duration)) return;
  $("seek").max = film.duration;
  $("seek").value = film.currentTime;
  $("length").textContent = time(film.duration);
  $("elapsed").textContent = time(film.currentTime);
};
film.onseeked = () => {
  dirty = true;
  status("");
};
$("seek").oninput = () => {
  film.currentTime = +$("seek").value;
  reveal();
};
$("sound").onclick = () => {
  film.muted = !film.muted;
};
$("pause").onclick = $("screen").onclick = toggleFilm;
media.onpointermove = reveal;
media.onpointerdown = reveal;

// Capture the room once before drawing any glass labels. Only label fragments sample the blur.
let roomCopy,
  roomFrame = -1;
const reduceGlass = matchMedia("(prefers-reduced-transparency: reduce)");
reduceGlass.onchange = () => {
  dirty = true;
};
const copySize = new T.Vector2();
function updateGlass(r) {
  const u = this.material.uniforms;
  const xr = r.xr.isPresenting;
  // On narrow layouts keep text from deeper rows out of the foreground glass.
  const gap = (rig.position.z - this.parent.position.z - front) / dist();
  u.rowAlpha.value = xr || cfg.columns !== 2 ? 1 : 1 - T.MathUtils.smoothstep(gap, 0.32, 0.83);
  u.useRoom.value = !battery && !reduceGlass.matches && !xr && focused < 0 && r.getRenderTarget() === null;
  if (!u.useRoom.value) return;
  const frame = r.info.render.frame;
  if (frame !== roomFrame) {
    r.getDrawingBufferSize(copySize);
    if (!roomCopy || roomCopy.image.width !== copySize.x || roomCopy.image.height !== copySize.y) {
      roomCopy?.dispose();
      roomCopy = new T.FramebufferTexture(copySize.x, copySize.y);
      roomCopy.minFilter = roomCopy.magFilter = T.LinearFilter;
    }
    r.copyFramebufferToTexture(roomCopy);
    roomFrame = frame;
  }
  u.room.value = roomCopy;
}
function frostPane(mesh) {
  const old = mesh.material,
    ink = old.map;
  ink.colorSpace = T.NoColorSpace;
  ink.premultiplyAlpha = true;
  ink.needsUpdate = true;
  const fx = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      rowAlpha: { value: 1 },
      letters: { value: ink },
      room: { value: null },
      useRoom: { value: false },
      aspect: { value: mesh.scale.x / mesh.scale.y },
    },
    vertexShader: `
   varying vec2 coord;
   void main(){
    coord=uv;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }
  `,
    fragmentShader: `
   uniform sampler2D letters,room;
   uniform bool useRoom;
   uniform float aspect,rowAlpha;
   varying vec2 coord;
   vec3 frost(vec2 pos,float r){
    vec2 px=1./vec2(textureSize(room,0));
    vec3 sum=vec3(0.);
    float weight=0.;
    for(int x=-2;x<=2;x++)for(int y=-2;y<=2;y++){
     vec2 d=vec2(float(x),float(y));
     float k=exp(-.42*dot(d,d));
     sum+=texture2D(room,(pos+d*r)*px).rgb*k;
     weight+=k;
    }
    return sum/weight;
   }
   void main(){
    vec2 p=coord;
    float aa=max(.0005,fwidth(p.y));
    vec2 q=(abs(p-.5)-.5)*vec2(aspect,1.)+.124;
    float dist=length(max(q,vec2(0.)))+min(max(q.x,q.y),0.)-.124;
    float mask=1.-smoothstep(-aa*.65,aa*.55,dist);
    vec4 ink=texture2D(letters,p);
    if(mask<.001||rowAlpha<.001)discard;
    vec3 tint=mix(vec3(.035,.065,.045),vec3(.105,.144,.108),p.y);
    vec3 body=tint;
    float alpha=.88;
    if(useRoom){
     vec3 back=frost(gl_FragCoord.xy,clamp(.058/aa,1.,5.));
     float luma=dot(back,vec3(.213,.715,.072));
     body=mix(tint,back,.55-.26*smoothstep(.25,.76,luma));
     alpha=1.;
    }
    float rim=1.-smoothstep(-.42*aa,.53*aa,-dist-max(.009,aa*.8));
    float light=pow(1.-p.x,2.)*p.y;
    body+=vec3(.085,.089,.073)*light;
    body=mix(body,vec3(.93,.93,.77),rim*(.21+.25*p.y+.19*light));
    float opacity=mix(alpha,1.,ink.a);
    gl_FragColor=vec4((body*alpha*(1.-ink.a)+ink.rgb)/opacity,opacity*mask*rowAlpha);
   }
  `,
  });
  fx.map = ink;
  mesh.material = fx;
  old.dispose();
  mesh.renderOrder = 8;
  mesh.onBeforeRender = updateGlass;
}

// Move only the media towards the eye. The fixed glass, pedestal and label stay in place.
function updateHover(dt) {
  const enabled = !activeXR && focused < 0 && !motion.matches;
  const selected = enabled && !auto && !drag?.moved ? onLook?.userData.pane : null;
  let moving = false;
  for (const a of mounted) {
    const goal = a === selected ? 1 : 0;
    if (!a.lift && !goal) continue;
    a.lift = enabled ? a.lift + (goal - a.lift) * (1 - Math.exp(-dt * 15)) : 0;
    if (Math.abs(a.lift - goal) < 0.002) a.lift = goal;
    else moving = true;
    const distance = rig.position.z - a.group.position.z - mediaDepth;
    const fraction = distance > 0.5 ? a.lift * Math.min(0.064, 0.28 / distance) : 0;
    const pos = a.art.position;
    pos.set(
      (rig.position.x - a.group.position.x) * fraction,
      a.artY + (rig.position.y - a.artY) * fraction,
      mediaDepth + distance * fraction,
    );
    a.reflection.position.set(pos.x, -pos.y, pos.z);
    if (a.group.userData.badge) a.group.userData.badge.position.set(pos.x, pos.y, pos.z + 0.008);
  }
  return moving;
}
