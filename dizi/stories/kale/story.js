// "Taşlardan Kale" — sessiz (seslendirmesiz) tek sahnelik kısa: kalabalık bir çifte taş atar; çift taşları toplayıp
// kale örer, kale yükselir, güneş doğar; atılan son taş sahibine döner; çift kalenin üstünde güler.
// Çizgiden Dizi motoru (yumurta-stili). Set bu dosyada (x ≈ 1000, açık hava: çayır, sis, uzak tepeler, gün doğumu).
// Kadro: ELİF (kadın: uzun kızıl-kestane saç, mercan elbise, kirpik, allık) ve KEREM (erkek: kısa saç, sakal, lacivert ceket).
import * as THREE from 'three';
import { Toon } from '/engine/src/toon.js';
import { CamPath, smoother } from '/engine/src/camera.js';
import { flat, rng, D } from '/engine/src/paint.js';
import { glow } from '/engine/src/fx.js';
import { V, HDR, texOf, shadows } from '/lib/ev.js';

export const NAME = 'taslardan-kale';
export const FPS = 30;
export const DUR = 27;
export const WORDS = 'words.json';
export const CUES = [];
export const LOOK = {
  elif: { id: 'elif', hairStyle: 'long', hair: '#8a3c22', part: 1, lashes: true, blush: true, cloth: '#e2795a', clothDark: '#a8452f', collar: false, height: 1.62, headW: 262, headH: 248 },
  kerem: { id: 'kerem', hairStyle: 'short', hair: '#2a2026', beard: '#2a2026', beardLen: .62, cloth: '#3e5f9c', clothDark: '#24406e', buttons: '#e8dcc0', pocket: true, height: 1.8, headW: 286, headH: 262 },
};
const KALABALIK = [
  // x, z, saç, kumaş, boy
  [-3.4, -2.6, 'short', '#5c5e6c', 1.74], [-2.6, -2.8, 'bob', '#6c6876', 1.64], [-1.8, -2.6, 'short', '#545664', 1.78],
  [-3.1, -1.5, 'bob', '#62646e', 1.66], [-2.3, -1.6, 'short', '#706c7a', 1.76], [-1.5, -1.4, 'short', '#5a5868', 1.72],
  [-3.4, -.3, 'short', '#666874', 1.8], [-2.5, -.4, 'bob', '#5e5a6a', 1.62], [-1.5, -.5, 'short', '#6a6c78', 1.76],
];
const KARMA = 8;   // taşı kendine dönen kişi (öndeki en sağdaki)

const X = 1000;
const S = smoother;
const ramp = (t, a, b) => S((t - a) / (b - a));
const lerp = (a, b, k) => a + (b - a) * k;
const cast = {}, dyn = {};

// zaman çizelgesi
const T = { kopya: 3.8, insa: 7.6, kaleBitis: 12.4, gunes: 12.6, sok: 13.2, karma: 17.0, dus: 18.25, gul: 19.2, son: 23.4 };
// kale ölçüleri
const K = { x0: X - .6, x1: X + 2.2, z0: -1.6, z1: -.8, hw: 2.0, tw: .9, th: 3.0, bw: .4, bh: .22 };
const WALK_Z = (K.z0 + K.z1) / 2, WALL_FRONT = K.z1 + .02;
const EL = { x: X + .5 }, KE = { x: X + 1.25 };

// ---------------------------------------------------------------- dokular
function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function grassTex() {
  const [c, g] = cv(1024, 1024), r = rng(7);
  g.fillStyle = D('#5f8f4a'); g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 9000; i++) { const x = r() * 1024, y = r() * 1024, l = 6 + r() * 14;
    g.strokeStyle = D(['#6fa356', '#4f7c3e', '#7fb062', '#55854a'][i % 4]); g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * 6, y - l); g.stroke(); }
  return texOf(c, [24, 24]);
}
function stoneBlockTex(seed) {
  const [c, g] = cv(128, 72), r = rng(seed);
  const b = ['#9a96a2', '#8c8896', '#a6a2ac', '#86828e'][seed % 4];
  g.fillStyle = D(b); g.fillRect(0, 0, 128, 72);
  for (let i = 0; i < 40; i++) { g.fillStyle = D(r() < .5 ? '#b4b0ba' : '#77737f', .35); g.beginPath(); g.arc(r() * 128, r() * 72, 2 + r() * 6, 0, 6.29); g.fill(); }
  g.strokeStyle = D('#5a5664'); g.lineWidth = 5; g.strokeRect(2, 2, 124, 68);
  return texOf(c);
}
function skyTex(warm) {
  const [c, g] = cv(16, 512);
  const gr = g.createLinearGradient(0, 0, 0, 512);
  if (warm) { gr.addColorStop(0, D('#6a7ec8')); gr.addColorStop(.45, D('#e8a2a0')); gr.addColorStop(.62, D('#ffc98a')); gr.addColorStop(1, D('#ffe2b0')); }
  else { gr.addColorStop(0, D('#7a8aa8')); gr.addColorStop(.55, D('#aab4c4')); gr.addColorStop(1, D('#c8ccd4')); }
  g.fillStyle = gr; g.fillRect(0, 0, 16, 512);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// ---------------------------------------------------------------- set
function buildSet(scene) {
  const g = new THREE.Group(); scene.add(g);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), new THREE.MeshLambertMaterial({ map: grassTex() }));
  ground.rotation.x = -Math.PI / 2; ground.position.set(X, 0, -10); ground.receiveShadow = true; g.add(ground);
  // gökyüzü: iki küre (soğuk sabah / sıcak gün doğumu), aralarında geçiş
  const mk = warm => { const m = new THREE.Mesh(new THREE.SphereGeometry(150, 24, 16), new THREE.MeshBasicMaterial({ map: skyTex(warm), side: THREE.BackSide, fog: false, transparent: warm, depthWrite: false }));
    m.position.set(X, 0, 0); m.layers.set(1); m.renderOrder = -10 + (warm ? 1 : 0); g.add(m); return m; };
  const skyC = mk(false), skyW = mk(true); skyW.material.opacity = 0;
  // uzak tepeler (sisle soluklaşır)
  const hill = new THREE.MeshLambertMaterial({ color: '#5d7a62' });
  for (const [x, z, sx, sy] of [[-30, -60, 30, 9], [10, -70, 40, 13], [45, -55, 26, 8], [-60, -40, 22, 7], [70, -45, 24, 10]]) {
    const h = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), hill); h.scale.set(sx, sy, 10); h.position.set(X + x, -1, z); g.add(h); }
  // birkaç ağaç (arkada)
  const trunk = flat('#5a3e2e'), leaf = flat('#46703e');
  for (const [x, z, s] of [[-9, -9, 1.2], [6, -10, 1.4], [9, -7, 1], [-11, -5, 1.1], [4.5, -13, 1.3]]) {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(.12 * s, .16 * s, 1.6 * s, 8), trunk); t.position.set(X + x, .8 * s, z); g.add(t);
    const c = new THREE.Mesh(new THREE.SphereGeometry(.9 * s, 12, 10), leaf); c.position.set(X + x, 2.1 * s, z); c.scale.y = 1.15; g.add(c); }
  // ışık: anahtar (güneş), dolgu
  const sun = new THREE.DirectionalLight('#c8d4ff', 1.4); sun.position.set(X + 8, 9, 6); sun.target.position.set(X - 1, 0, -1.5);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera; sc.left = -12; sc.right = 12; sc.top = 10; sc.bottom = -6; sc.near = 1; sc.far = 40; sun.shadow.bias = -.0008; sun.shadow.normalBias = .03;
  scene.add(sun); scene.add(sun.target);
  const hemi = new THREE.HemisphereLight('#b8c4e0', '#4a5a3e', 1.5); scene.add(hemi);
  scene.fog = new THREE.Fog('#b8bcc8', 14, 70);
  // gün doğumu: kalenin arkasında parlayan güneş
  const sunDisk = glow(scene, [X + .8, 7.5, -30], '#ffd8a0', 9, 0);
  const sunCore = glow(scene, [X + .8, 7.5, -29.9], '#fff2d8', 3, 0);
  shadows(g);
  return { skyC, skyW, sun, hemi, sunDisk, sunCore };
}

// kale: taş blokları (çalışan bağ), iki kule, mazgallar, kapı. Her blok bir "ilerleme" sırasında belirir.
function buildCastle(scene) {
  const g = new THREE.Group(); scene.add(g);
  const mats = [0, 1, 2, 3].map(i => new THREE.MeshLambertMaterial({ map: stoneBlockTex(i + 1) }));
  const r = rng(5), blocks = [];
  const add = (x, y, z, w, h, d, ord) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w * .97, h * .95, d), mats[Math.floor(r() * 4)]);
    m.position.set(x, y + h / 2, z); m.castShadow = m.receiveShadow = true; m.visible = false; g.add(m);
    blocks.push({ m, ord: ord + r() * .3, y: y + h / 2 });
  };
  const zc = WALK_Z, d = K.z1 - K.z0;
  // sur (iki kule arası)
  const sx0 = K.x0 + K.tw, sx1 = K.x1 - K.tw, gate = [X + .62, X + 1.18];
  for (let row = 0; row * K.bh < K.hw - .01; row++) {
    const y = row * K.bh, off = (row % 2) * K.bw / 2;
    for (let x = sx0 - off; x < sx1 - .01; x += K.bw) {
      const a = Math.max(x, sx0), b = Math.min(x + K.bw, sx1); if (b - a < .05) continue;
      if (y < 1.1 && b > gate[0] && a < gate[1]) continue;
      add((a + b) / 2, y, zc, b - a, K.bh, d, y + (a - sx0) * .012);
    }
  }
  // kapı lentosu ve karanlık geçit
  add((gate[0] + gate[1]) / 2, 1.1, zc, gate[1] - gate[0] + .2, .22, d + .04, 1.1);
  const dark = new THREE.Mesh(new THREE.PlaneGeometry(gate[1] - gate[0], 1.1), new THREE.MeshBasicMaterial({ color: '#1e1824' }));
  dark.position.set((gate[0] + gate[1]) / 2, .55, zc); g.add(dark); dark.visible = false;
  const door = new THREE.Mesh(new THREE.BoxGeometry(gate[1] - gate[0] - .04, 1.06, .06), flat('#6a4a32')); door.position.set((gate[0] + gate[1]) / 2, .53, K.z1 - .1); g.add(door); door.visible = false;
  // kuleler
  for (const cx of [K.x0 + K.tw / 2, K.x1 - K.tw / 2]) {
    for (let row = 0; row * K.bh < K.th - .01; row++) {
      const y = row * K.bh, n = 2, w = K.tw / n, off = (row % 2) * w / 2;
      for (let i = 0; i < n + (off ? 1 : 0); i++) {
        const a = Math.max(cx - K.tw / 2 + i * w - off, cx - K.tw / 2), b = Math.min(a + w - (i === 0 ? 0 : 0), cx + K.tw / 2);
        const aa = cx - K.tw / 2 + i * w - off, bb = Math.min(aa + w, cx + K.tw / 2), a2 = Math.max(aa, cx - K.tw / 2);
        if (bb - a2 < .05) continue;
        add((a2 + bb) / 2, y, zc, bb - a2, K.bh, K.tw, y * .95 + .02);
      }
    }
    // kule mazgalları
    for (const [dx, dz] of [[-.32, -.32], [.32, -.32], [-.32, .32], [.32, .32], [0, .32], [0, -.32]]) add(cx + dx, K.th, zc + dz, .24, .26, .24, K.th + .1);
  }
  // sur mazgalları (arka kenarda: çift önde durur, yüzleri kapanmasın)
  for (let x = sx0 + .2; x < sx1 - .1; x += .5) add(x, K.hw, K.z0 + .12, .26, .3, .22, K.hw + .05);
  blocks.sort((a, b) => a.ord - b.ord);
  const maxOrd = blocks[blocks.length - 1].ord;
  shadows(g);
  return { g, blocks, maxOrd, dark, door };
}
// ilerleme (0..1) -> görünen bloklar; yeni blok yukarıdan düşer gibi yerine oturur
function castleAt(c, p) {
  const lim = p * (c.maxOrd + .001), n = c.blocks.length;
  let top = 0;
  for (let i = 0; i < n; i++) {
    const b = c.blocks[i], k = (lim - b.ord) / .18;
    if (k <= 0) { b.m.visible = false; continue; }
    b.m.visible = true; const e = Math.min(1, k);
    b.m.position.y = b.y + (1 - S(e)) * .35; b.m.scale.setScalar(.6 + .4 * S(e));
  }
  c.dark.visible = c.door.visible = p > .3;
  return Math.min(K.hw, lim);       // sur üstünün yüksekliği (çiftin durduğu kot)
}

// ---------------------------------------------------------------- taşlar
const rockGeo = (() => { const geo = new THREE.DodecahedronGeometry(.09, 0); const p = geo.attributes.position, r = rng(3);
  for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * (.8 + r() * .4), p.getY(i) * (.7 + r() * .3), p.getZ(i) * (.8 + r() * .4)); geo.computeVertexNormals(); return geo; })();
function rock(scene, s = 1) { const m = new THREE.Mesh(rockGeo, flat('#8e8a96')); m.scale.setScalar(s); m.castShadow = true; m.visible = false; scene.add(m); return m; }
// atışlar: {t, s (uçuş), kim (kalabalık sırası), to: Vector3, yay, kalis (yerde kalma bitişi) | carp | sek: {s, to}}
const ATIS = [];
function planThrows() {
  const r = rng(17);
  const yer = [[X + .2, -.3], [X + 1.0, -.15], [X + 1.7, -.5], [X + .6, .1], [X + 1.4, .05], [X - .1, -.6], [X + 2.0, -.2]];
  yer.forEach(([x, z], i) => ATIS.push({ t: .6 + i * .42, s: .8, kim: [8, 5, 7, 2, 6, 4, 3][i], to: V(x, .06, z), yay: 1.4, kalis: 4.3 + i * .45 }));
  for (let i = 0; i < 12; i++) ATIS.push({ t: 7.8 + i * .38, s: .7, kim: [8, 7, 5, 6, 4, 3, 8, 2, 7, 5, 6, 4][i], to: null, yay: 1.0, carp: true, u: r(), v: r() });
  ATIS.push({ t: T.karma, s: .6, kim: KARMA, to: V(K.x0 + .05, 1.6, K.z1 + .05), yay: .8, sek: { s: .65 } });
}
function throwPos(a, t, from) {
  const u = (t - a.t) / a.s;
  if (u < 0) return null;
  const to = a.to;
  if (u <= 1) { const p = from.clone().lerp(to, u); p.y += a.yay * 4 * u * (1 - u); return { p, fly: true }; }
  if (a.sek) { const w = (t - a.t - a.s) / a.sek.s; if (w > 1) return null; const p = to.clone().lerp(a.sek.to, w); p.y += .7 * 4 * w * (1 - w); return { p, fly: true }; }
  if (a.carp) return null;
  if (t > a.kalis) return null;
  if (t > a.kalis - .5) { const w = S((t - (a.kalis - .5)) / .5), dst = V(K.x0 + K.tw + .3 + (a.kalis * 7.3 % 1) * 1.3, .35, WALL_FRONT);
    const p = to.clone().lerp(dst, w); p.y += .6 * 4 * w * (1 - w); return { p, fly: true }; }
  return { p: to, fly: false };
}

// ---------------------------------------------------------------- kamera
function cameraPath() {
  const k = [], key = (t, pos, look, fov, move = 'glide', dur = .6, extra = {}) => k.push({ t, pos, look, fov, move, dur, ...extra });
  key(0, [X - .9, 1.9, 8.2], [X - .9, 1.1, -1.2], 50, 'cut', 0, { creep: .06, drift: .03 });                     // geniş: kalabalık solda, çift sağda
  key(1.9, [X + .9, 1.45, 2.6], [X + .85, 1.15, -.6], 36, 'whip', .3, { creep: .06, drift: .02 });                 // çift: taşlar ayaklarına düşer
  key(T.kopya - .1, [X + .85, 1.2, 3.4], [X + .85, .7, -1.0], 44, 'whip', .28, { creep: .05, drift: .02 });          // çömelip taş toplarlar (alçak)
  key(5.6, [X + .85, 1.35, 3.6], [X + .85, .85, -1.4], 42, 'whip', .3, { creep: .06, drift: .02 });                 // alçak duvar önlerinde yükselir
  key(T.insa, [X - .8, 2.0, 8.6], [X - .2, 1.6, -1.2], 50, 'cut', 0, { creep: .02, drift: .03 });                   // geniş: kale yükselir
  key(T.insa + .4, [X - 1.2, 2.6, 10.2], [X - .3, 2.0, -1.2], 52, 'glide', 4.4, { creep: .02, drift: .03 });
  key(T.gunes, [X - 3.9, 1.35, 3.4], [X + .6, 2.5, -1.2], 46, 'whip', .32, { creep: .04, drift: .03 });             // kalabalığın ardından: kale + doğan güneş
  key(14.6, [X + .9, 3.55, 2.7], [X + .88, 3.2, -1.2], 36, 'whip', .3, { creep: .06, drift: .02 });                 // kalenin üstünde çift
  key(16.2, [X - 2.4, 1.6, 2.6], [X - 2.4, 1.3, -1.2], 40, 'whip', .3, { creep: .06, drift: .02 });                 // kalabalık şaşkın
  key(T.karma - .2, [X - 1.2, 2.1, 6.4], [X - 1.2, 1.4, -1.0], 48, 'whip', .3, { creep: .03, drift: .02 });        // son taş: geri seker
  key(T.gul, [X + .9, 3.5, 2.5], [X + .88, 3.2, -1.2], 35, 'whip', .3, { creep: .06, drift: .02 });                 // çift güler
  key(21.4, [X + .4, 3.0, 9.0], [X + .5, 2.4, -1.2], 42, 'glide', 2.0, { creep: .03, drift: .02 });                  // geri çekilir
  return new CamPath(k, { fps: FPS });
}

// ---------------------------------------------------------------- kurulum
export async function setup(ctx) {
  const scene = ctx.scene; scene.background = new THREE.Color('#aab4c4');
  try { for (const w of [600, 700, 800]) await document.fonts.load(`${w} 40px Poppins`); } catch (e) { /* yedek */ }
  dyn.set = buildSet(scene);
  dyn.castle = buildCastle(scene);
  cast.elif = new Toon(LOOK.elif, scene);
  cast.kerem = new Toon(LOOK.kerem, scene);
  cast.crowd = KALABALIK.map(([x, z, hs, cl, h], i) => new Toon({ id: 'k' + i, hairStyle: hs, hair: ['#2a2430', '#3a2e2a', '#4a4040'][i % 3], cloth: cl, collar: i % 2 === 0, height: h, headW: 262 + (i % 3) * 10, headH: 246 + (i % 2) * 10 }, scene));
  planThrows();
  dyn.rocks = ATIS.map(() => rock(scene, .8 + (ATIS.length % 3) * .1));
  // kalabalık uzakta kalsın diye taşın çıkış noktası: elin olduğu yer (ilk karede hesaplanır)
  dyn.cam = cameraPath();
}

// kalabalıktaki kişinin atış pozu (sağ kol): geri çekme -> fırlatma -> iniş
function throwArm(i, t) {
  let arm = [14, 10], k = 0;
  for (const a of ATIS) if (a.kim === i) {
    const d = t - a.t;
    if (d > -.45 && d < 0) { const w = S((d + .45) / .45); arm = [lerp(14, 165, w), lerp(10, 35, w)]; k = 1; }
    else if (d >= 0 && d < .45) { const w = S(d / .15) * (1 - S((d - .2) / .25)); arm = [lerp(14, 95, w), lerp(10, -10, w)]; k = 1; }
  }
  return { arm, k };
}

// ---------------------------------------------------------------- her kare
export function frame(t, ctx) {
  const { cam } = ctx;
  const cp = dyn.cam.apply(cam, t);
  const f = p => cam.position.distanceTo(p);
  const Se = dyn.set;
  // gün doğumu: ışık ve gökyüzü ısınır
  const w = ramp(t, T.gunes - .3, T.gunes + 1.8);
  Se.skyW.material.opacity = w;
  Se.sun.color.copy(new THREE.Color('#c8d4ff').lerp(new THREE.Color('#ffc890'), w)); Se.sun.intensity = lerp(1.4, 2.4, w);
  Se.sun.position.set(X + lerp(8, 2, w), lerp(9, 6, w), lerp(6, -8, w));
  Se.hemi.color.copy(new THREE.Color('#b8c4e0').lerp(new THREE.Color('#ffd8b8'), w));
  ctx.scene.fog.color.copy(new THREE.Color('#b8bcc8').lerp(new THREE.Color('#f2c8a8'), w));
  ctx.scene.background.copy(ctx.scene.fog.color);
  Se.sunDisk.material.opacity = .55 * w; Se.sunCore.material.opacity = .85 * w; Se.sunDisk.position.y = lerp(4, 7.5, w);  Se.sunCore.position.y = Se.sunDisk.position.y;
  const tint = [lerp(1, 1.04, w), lerp(1, .98, w), lerp(1, .93, w)];
  const rim = { color: '#ffc890', a: .55 * w };

  // kale ilerlemesi: insa evresinde alçak duvar (0 -> 0.16), sonra tam kale
  const p = t < T.kopya ? 0 : t < T.insa ? lerp(0, .2, ramp(t, T.kopya + .4, T.insa - .2)) : lerp(.2, 1, ramp(t, T.insa + .2, T.kaleBitis));
  const top = castleAt(dyn.castle, p);
  const onTop = t >= T.insa;

  // kalabalık
  const shock = ramp(t, T.sok, T.sok + .5);
  cast.crowd.forEach((c, i) => {
    const [x, z] = KALABALIK[i];
    let roll = 0, ex = 'angry', look = .7, blink = 0, lid = .4, arm = [14, 10], armL = [12, 8];
    const th = throwArm(i, t); if (th.k) arm = th.arm;
    if (t > T.sok) { ex = 'surprised'; look = .55; arm = [lerp(14, 40, shock), lerp(10, -60, shock)]; armL = [lerp(12, 40, shock), lerp(8, -60, shock)]; if (th.k) arm = th.arm; }
    if (i === KARMA && t > T.dus) { const k2 = ramp(t, T.dus, T.dus + .45); roll = k2 * 1.45; ex = k2 > .9 ? 'worried' : 'surprised'; blink = k2 > .9 ? 1 : 0; }
    c.show(); c.place(X + x, 0, z, cam, [.86 * tint[0], .86 * tint[1], .9 * tint[2]], 1, 0, roll);
    c.castFrom(Se.sun.position);
    c.draw({ expr: ex, look, gazeX: look, blink, armR: arm, armL, lit: 1, shade: '#d8d4e4', rim, bob: 0 });
  });
  // taşlar
  ATIS.forEach((a, i) => {
    const m = dyn.rocks[i];
    if (!a.from) { const c = cast.crowd[a.kim]; a.from = V(X + KALABALIK[a.kim][0] + .25, 1.75, KALABALIK[a.kim][1]); }
    if (a.carp && !a.to) { const hy = Math.max(.25, Math.min(top - .1, .3 + a.v * 1.6)); a._to = V(K.x0 + .1 + a.u * (K.x1 - K.x0 - .2), hy, K.z1 + .02); }
    if (a.carp) { a.to = a._to || a.to; }
    if (a.sek && !a.sek.to) a.sek.to = V(X + KALABALIK[KARMA][0] + .02, 1.62, KALABALIK[KARMA][1]);
    const s = a.carp && t < a.t ? null : throwPos(a, t, a.from);
    if (!s) { m.visible = false; if (a.carp) a._to = null; return; }
    if (a.carp && t >= a.t && !a._lock) { /* hedef atış anında kilitlenir */ }
    m.visible = true; m.position.copy(s.p); m.rotation.set(t * 7 + i, t * 5, 0);
    m.scale.setScalar((.8 + (i % 3) * .12) * (s.fade ?? 1));
  });

  // çift
  const El = cast.elif, Ke = cast.kerem;
  El.show(); Ke.show();
  const behindZ = K.z0 - .35;
  let leanE = 0, leanK = 0, yE = 0, yK = 0, zE = -.45, zK = -.5, pitchE = 0, pitchK = 0, xE = EL.x, xK = KE.x;
  if (t >= T.kopya && t < T.insa) { xE = X + .5; xK = X + 1.2; }
  if (onTop) { yE = yK = top; zE = zK = WALK_Z + .05; }
  // toplama: kart öne eğilir (yerden taş alır), kol yere uzanır
  const pick = (t0, ph) => { const u = ((t - t0 + ph) % 1.3) / 1.3; return .5 - .5 * Math.cos(u * 2 * Math.PI); };
  let armE = [14, 10], armK = [14, 10], armEL = [12, 8], armKL = [12, 8], exE = 'neutral', exK = 'neutral', lkE = -.5, lkK = -.5, laughE = 0, laughK = 0, bobE = 0, bobK = 0;
  if (t < 1.4) { exE = 'neutral'; exK = 'focused'; }
  else if (t < T.kopya) { exE = 'worried'; exK = 'worried'; }
  else if (t < T.insa) {
    const a = pick(T.kopya, 0), b = pick(T.kopya, .55);
    leanE = -22 * (1 - a); leanK = 22 * (1 - b); yE = -.18 * (1 - a); yK = -.2 * (1 - b);
    armE = [lerp(25, 80, a), lerp(-5, 60, a)]; armK = [lerp(25, 80, b), lerp(-5, 60, b)];
    armEL = [lerp(20, 70, a), lerp(0, 50, a)]; armKL = [lerp(20, 70, b), lerp(0, 50, b)];
    exE = exK = 'focused'; lkE = .1; lkK = -.1;
  }
  else if (t < T.gunes) { exE = 'focused'; exK = 'proud'; lkE = -.4; lkK = -.5; }
  else if (t < T.karma) { exE = 'smile'; exK = 'proud'; lkE = -.55; lkK = -.6; }
  else if (t < T.dus + .2) { exE = 'smile'; exK = 'smug'; lkE = -.7; lkK = -.7; }
  else if (t < T.dus + .9) { exE = 'surprised'; exK = 'surprised'; lkE = -.7; lkK = -.7; }
  else {
    exE = exK = 'laugh'; laughE = laughK = ramp(t, T.dus + .9, T.dus + 1.3);
    const j = Math.abs(Math.sin(t * 7)); bobE = j * 8; bobK = Math.abs(Math.sin(t * 7 + 1)) * 8;
    lkE = .5; lkK = -.5;                                       // birbirlerine bakarlar
    xE = lerp(EL.x, EL.x + .2, ramp(t, T.gul, T.gul + .6)); xK = lerp(KE.x, KE.x - .2, ramp(t, T.gul, T.gul + .6));
    armE = [lerp(14, 70, ramp(t, T.gul, T.gul + .5)), lerp(10, 60, ramp(t, T.gul, T.gul + .5))];      // birbirine sarılır (yan kollar)
    armKL = [lerp(12, 70, ramp(t, T.gul, T.gul + .5)), lerp(8, 60, ramp(t, T.gul, T.gul + .5))];
  }
  El.place(xE, yE, zE, cam, tint, 1, pitchE); El.castFrom(Se.sun.position);
  Ke.place(xK, yK, zK, cam, tint, 1, pitchK); Ke.castFrom(Se.sun.position);
  const bl = (seed) => { let s = seed * 7.31, st = .5, v = 0; while (st < t + .2) { const fr = Math.floor((t - st) * FPS); if (fr >= 0 && fr <= 3) v = Math.max(v, fr === 0 || fr === 3 ? .5 : 1); s = (s * 9301 + 49297) % 233280; st += 1.1 + (s / 233280) * 1.6; } return v; };
  El.draw({ lean: leanE, expr: exE, look: lkE, gazeX: lkE * 1.1, blink: exE === 'laugh' ? 0 : bl(31), armR: armE, armL: armEL, lit: 1, shade: '#e6dcec', rim, laughMarks: laughE, bob: bobE });
  Ke.draw({ lean: leanK, expr: exK, look: lkK, gazeX: lkK * 1.1, blink: exK === 'laugh' ? 0 : bl(47), armR: armK, armL: armKL, lit: 1, shade: '#e6dcec', rim, laughMarks: laughK, bob: bobK });

  // odak
  const coupleP = V((xE + xK) / 2, yE + 1.35, zE);
  let look;
  if (t < 1.9) look = { focus: f(V(X - .9, 1.2, -1.2)), coc: 1.5, range: 4 };
  else if (t < T.insa) look = { focus: f(coupleP), coc: 5, range: 1.2 };
  else if (t < T.gunes) look = { focus: f(V(X + .8, 1.5, -1.2)), coc: 2, range: 4 };
  else if (t < 14.6) look = { focus: f(V(X + .8, 2.5, -1.2)), coc: 3, range: 4 };
  else if (t >= 16.2 && t < T.karma - .2) look = { focus: f(V(X - 2.4, 1.4, -1.2)), coc: 5, range: 1.5 };
  else if (t >= T.karma - .2 && t < T.gul) look = { focus: f(V(X - 2, 1.4, -1)), coc: 2, range: 4 };
  else look = { focus: f(coupleP), coc: 5, range: 1.4 };
  Object.assign(look, { sat: 1.12, lift: [lerp(.07, .1, w), lerp(.07, .07, w), lerp(.1, .06, w)], bloom: lerp(.5, .7, w), vignette: .28, contrast: 1.05,
    tint: [lerp(.98, 1.05, w), lerp(1, .99, w), lerp(1.04, .94, w)], flash: t > T.gunes && t < T.gunes + .4 ? .25 * (1 - (t - T.gunes) / .4) : 0 });
  look.blur = cp.moving > .15 ? 14 : 0;
  look.captions = false;
  return look;
}

// ---------------------------------------------------------------- yazı: üst satırlar ve son kart
const UST = [[.3, 3.6, 'Sana taş attılar.'], [3.9, 7.4, 'Sen onları topladın.'], [7.8, 12.3, 'Her taş bir basamak oldu.'],
  [12.8, 16.2, 'Şimdi yukarıdan bakıyorsun.'], [16.6, 21.6, 'Atılan taş sahibine döner.']];
export function overlay(g, t, ctx) {
  const W = ctx.W, H = ctx.H, k = W / 1080;
  for (const [a, b, s] of UST) {
    if (t < a || t > b) continue;
    const al = Math.min(1, (t - a) / .2) * (1 - ramp(t, b - .3, b));
    const n = Math.floor((t - a) * 30);
    g.save(); g.globalAlpha = al; g.textAlign = 'center'; g.font = `800 ${60 * k}px Poppins, sans-serif`;
    g.shadowColor = 'rgba(20,12,30,.75)'; g.shadowBlur = 22 * k; g.lineWidth = 10 * k; g.strokeStyle = 'rgba(30,20,40,.55)'; g.lineJoin = 'round';
    const txt = s.slice(0, n); g.strokeText(txt, W / 2, H * .14); g.fillStyle = '#ffffff'; g.fillText(txt, W / 2, H * .14);
    g.restore();
  }
  const e = ramp(t, T.son, T.son + .6);
  if (e > 0) {
    g.save(); g.fillStyle = `rgba(28,16,34,${.78 * e})`; g.fillRect(0, 0, W, H);
    g.textAlign = 'center'; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 20 * k;
    const l1 = ramp(t, T.son + .4, T.son + .9), l2 = ramp(t, T.son + 1.1, T.son + 1.6), l3 = ramp(t, T.son + 2.0, T.son + 2.5);
    g.font = `800 ${78 * k}px Poppins, sans-serif`;
    g.globalAlpha = l1; g.fillStyle = '#ffffff'; g.fillText('Sana atılan taşlarla', W / 2, H * .44 + (1 - l1) * 20 * k);
    g.globalAlpha = l2; g.fillStyle = '#ffd27a'; g.fillText('kaleni ör.', W / 2, H * .44 + 100 * k + (1 - l2) * 20 * k);
    g.globalAlpha = l3; g.font = `700 ${36 * k}px Poppins, sans-serif`; g.fillStyle = '#ffffff'; g.fillText('Bunu görmesi gereken birine gönder', W / 2, H * .62);
    g.restore();
  }
}
