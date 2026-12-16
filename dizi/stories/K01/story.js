// 17. DAKİKA · 1. Bölüm · "23.58"
// Defne'nin iç sesi (Aoede). Kanca: 2014 güvenlik kamerası, 23.58, ölmüş sanılan Doruk telefon kulübesinde.
// Setler bu dosyada (x ≈ 5000-5300): Akçay Petrol 2014 (CCTV), Aksoy evi (boş, örtülü mobilyalar, pencerede Demir Köprü),
// altı telefon montajı (Cemil, Nermin, Baran, Aylin, Emre; Rıza karanlıkta telefonu bakmadan ters çevirir).
// Zamanlar satır saatlerinden: Lb('L04') satır başı, Wd('L04', n) satırın n. kelimesi.
import * as THREE from 'three';
import { Toon, blinkAt } from '/engine/src/toon.js';
import { CamPath, smoother } from '/engine/src/camera.js';
import { flat, rng, D } from '/engine/src/paint.js';
import { glow } from '/engine/src/fx.js';
import { V, HDR, texOf, shadows, keySpot } from '/lib/ev.js';

export const NAME = '17-dakika-01';
export const FPS = 30;
export let DUR = 46;
export const CUES = [];
export const BOLUM = { no: 1, ad: '23.58', soru: 'Sence yedinci kişi neden telefonuna bakmadı?', sonraki: '2. BÖLÜM YARIN 20.00' };
export const LOOK = {
  defne: { id: 'defne', hairStyle: 'bob', hair: '#3a2218', part: -1, lashes: true, cloth: '#2f5a46', clothDark: '#1c3a2c', collar: true, buttons: '#e8dcc0', height: 1.66, headW: 264, headH: 250 },
  doruk: { id: 'doruk', hairStyle: 'short', hair: '#4a2e1e', cloth: '#1e1c24', clothDark: '#0e0c14', collar: true, height: 1.8, headW: 270, headH: 256 },
  cemil: { id: 'cemil', hairStyle: 'short', hair: '#b8b4bc', cloth: '#7a5034', clothDark: '#4e321e', pattern: 'stripes', buttons: '#e8dcc0', height: 1.78, headW: 290, headH: 266 },
  nermin: { id: 'nermin', hairStyle: 'bob', hair: '#e8e6ee', cloth: '#6a4a8a', clothDark: '#43305c', collar: false, height: 1.55, headW: 266, headH: 252, shade: '#e6dcec' },
  baran: { id: 'baran', hairStyle: 'short', hair: '#16121a', beard: '#16121a', beardLen: .35, cloth: '#2c3a5a', clothDark: '#18223a', pocket: true, height: 1.82, headW: 284, headH: 262 },
  aylin: { id: 'aylin', hairStyle: 'long', hair: '#8a6a44', part: 1, lashes: true, blush: true, cloth: '#f2ede2', clothDark: '#b8b0a0', apron: true, height: 1.64, headW: 262, headH: 248 },
  emre: { id: 'emre', hairStyle: 'slick', hair: '#6a4a30', cloth: '#f4f6fa', clothDark: '#b8c0d0', collar: true, buttons: '#9aa4b8', height: 1.76, headW: 272, headH: 258 },
  riza: { id: 'riza', hairStyle: 'short', hair: '#5a5650', beard: '#6a6660', beardLen: .5, cloth: '#5a5a3a', clothDark: '#36361e', pocket: true, height: 1.74, headW: 286, headH: 264 },
};

const S = smoother;
const ramp = (t, a, b) => S((t - a) / (b - a));
const lerp = (a, b, k) => a + (b - a) * k;
let LINES, WORDS, cast = {}, dyn = {};
const Lb = id => LINES.find(l => l.id === id).start;
const Le = id => LINES.find(l => l.id === id).end;
const Wd = (id, n) => { const w = WORDS.filter(w => w.line === id); return w[Math.min(n, w.length - 1)].start; };
const END = 3.8;

// yerler
const ST = { x: 5000, booth: V(5001.6, 0, -2.2) };
const EV = { x: 5100, defne: V(5100.15, 0, -1.55), win: V(5100.75, 1.55, -2.48) };
const NOOK = ['cemil', 'nermin', 'baran', 'aylin', 'emre', 'riza'].map((k, i) => ({ k, x: 5200 + i * 12 }));

function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function plainTex(base, spots, seed = 1, rep = [1, 1], w = 512, h = 512) {
  const [c, g] = cv(w, h), r = rng(seed);
  g.fillStyle = D(base); g.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) { g.fillStyle = D(spots[i % spots.length], .08 + r() * .1); g.fillRect(r() * w, r() * h, 2 + r() * 10, 2 + r() * 10); }
  return texOf(c, rep);
}
function box(parent, w, h, d, col, x, y, z, ry = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof col === 'string' ? flat(col) : col);
  m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; parent.add(m); return m;
}

// ---------------------------------------------------------------- Akçay Petrol (2014, gece)
function istasyon(scene) {
  const g = new THREE.Group(); scene.add(g); const X = ST.x;
  const asf = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshLambertMaterial({ map: plainTex('#2a2a30', ['#3a3a44', '#1a1a20', '#4a4a50'], 3, [6, 6]) }));
  asf.rotation.x = -Math.PI / 2; asf.position.set(X, 0, -4); asf.receiveShadow = true; g.add(asf);
  // ıslak zemin parıltısı
  const wet = new THREE.Mesh(new THREE.PlaneGeometry(6, 4), new THREE.MeshBasicMaterial({ color: HDR(.9, .75, .45), transparent: true, opacity: .07, depthWrite: false }));
  wet.rotation.x = -Math.PI / 2; wet.position.set(X + .5, .005, -1.6); g.add(wet);
  // kanopi + direkler
  box(g, 6.5, .35, 4.2, '#d8d4c8', X, 3.6, -2.4);
  box(g, 6.6, .12, 4.3, '#b02a2a', X, 3.38, -2.4);
  for (const [dx, dz] of [[-2.8, -.6], [2.8, -.6], [-2.8, -4.2], [2.8, -4.2]]) box(g, .22, 3.4, .22, '#c8c4b8', X + dx, 1.7, dz);
  // pompa adası
  box(g, 1.6, .18, .7, '#8a8678', X - .9, .09, -2.4);
  box(g, .6, 1.55, .45, '#c83a32', X - .9, .95, -2.4);
  box(g, .5, .35, .02, '#1a1820', X - .9, 1.35, -2.17);
  // telefon kulübesi (camlı, içi aydınlık)
  const bx = ST.booth.x, bz = ST.booth.z;
  const glass = new THREE.MeshLambertMaterial({ color: '#9ab8c8', transparent: true, opacity: .22, depthWrite: false });
  box(g, .95, .12, .95, '#a83a2a', bx, 2.3, bz);
  for (const [w, d, x, z] of [[.95, .04, bx, bz - .46], [.04, .95, bx - .46, bz], [.04, .95, bx + .46, bz]]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(w, 2.15, d), w > .5 && d < .1 ? flat('#8a2a22') : glass); p.position.set(x, 1.12, z); g.add(p); }
  for (const dx of [-.46, .46]) box(g, .06, 2.2, .06, '#8a2a22', bx + dx, 1.1, bz + .46);
  box(g, .22, .32, .1, '#2a2830', bx + .18, 1.5, bz - .4);                // ankesörlü telefon
  const tel = new THREE.PointLight('#ffe0a8', 2.2, 3.2, 1.6); tel.position.set(bx, 2.1, bz); g.add(tel);
  // market cephesi (arkada, kapalı)
  box(g, 7, 3.2, .3, '#8a8470', X + .5, 1.6, -6.2);
  const sign = (() => { const [c, q] = cv(1024, 160); q.fillStyle = '#1a3a6a'; q.fillRect(0, 0, 1024, 160); q.fillStyle = '#ffffff'; q.font = '800 96px Poppins, sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('AKÇAY PETROL', 512, 84); return texOf(c); })();
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(4.2, .66), new THREE.MeshBasicMaterial({ map: sign, color: HDR(.75, .75, .75) })); sg.position.set(X + .5, 2.75, -6.03); g.add(sg);
  // ışık: kanopi altı sıcak, uzakta köprü lambası
  const key = new THREE.SpotLight('#ffd9a0', 9, 14, .9, .6, 1.2); key.position.set(X + .4, 3.3, -1.8); key.target.position.set(X + .6, 0, -2.6); key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  g.add(key); g.add(key.target);
  g.add(new THREE.HemisphereLight('#3a4a6a', '#1a1418', .55));
  glow(scene, [X - 9, 4.2, -18], '#ffc878', 2.2, .7);
  shadows(g);
  return g;
}

// ---------------------------------------------------------------- Aksoy evi (boş, gece) + pencerede Demir Köprü
function bosEv(scene) {
  const g = new THREE.Group(); scene.add(g); const X = EV.x;
  const wallT = plainTex('#7a8094', ['#9aa0b4', '#5a6074', '#8a90a4'], 5, [2, 1]);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(6, 5), new THREE.MeshLambertMaterial({ map: plainTex('#5a4232', ['#6a5040', '#4a3424', '#7a5a44'], 7, [3, 3]) }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(X, 0, -.5); floor.receiveShadow = true; g.add(floor);
  // arka duvar pencere boşluklu
  const wm = new THREE.MeshLambertMaterial({ map: wallT });
  const W0 = X - 3, W1 = X + 3, wx0 = EV.win.x - .55, wx1 = EV.win.x + .55, wy0 = .9, wy1 = 2.2;
  box(g, wx0 - W0, 3.2, .12, wm, (W0 + wx0) / 2, 1.6, -2.5);
  box(g, W1 - wx1, 3.2, .12, wm, (W1 + wx1) / 2, 1.6, -2.5);
  box(g, wx1 - wx0, wy0, .12, wm, EV.win.x, wy0 / 2, -2.5);
  box(g, wx1 - wx0, 3.2 - wy1, .12, wm, EV.win.x, (3.2 + wy1) / 2, -2.5);
  box(g, .12, 3.2, 5, wm, W0, 1.6, -.2); box(g, .12, 3.2, 5, wm, W1, 1.6, -.2);
  // pencere çerçevesi
  for (const [w, h, x, y] of [[1.2, .07, EV.win.x, wy0], [1.2, .07, EV.win.x, wy1], [.07, 1.37, wx0, (wy0 + wy1) / 2], [.07, 1.37, wx1, (wy0 + wy1) / 2], [.05, 1.3, EV.win.x, (wy0 + wy1) / 2]])
    box(g, w, h, .16, '#d8d4cc', x, y, -2.47);
  // örtülü mobilyalar (beyaz çarşaf)
  const sheet = flat('#e8e6ee');
  const sofa = box(g, 1.9, .85, .85, sheet, X - 1.3, .43, -1.9); sofa.scale.y = 1;
  box(g, .7, 1.3, .55, sheet, X + 1.9, .65, -2.1);
  box(g, .6, .9, .6, sheet, X - 2.2, .45, -.6, .4);
  box(g, .9, .35, .5, '#6a5040', X + 1.3, .18, -.4, -.3);      // kartonlar
  box(g, .55, .3, .45, '#7a5a44', X + 1.4, .5, -.42, .2);
  // ay ışığı pencereden
  const moon = keySpot('#8aa8ff', 7, V(EV.win.x + .6, 3.2, -6), V(X + .2, 0, -1.2), .55, { size: 1024, near: 1, far: 14 });
  g.add(moon); g.add(moon.target);
  g.add(new THREE.HemisphereLight('#3a4466', '#140e12', .5));
  // dışarı: sisli vadi, ırmak, Demir Köprü ve tek lamba
  const out = new THREE.Group(); g.add(out);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(80, 40), new THREE.MeshBasicMaterial({ color: HDR(.07, .09, .16), fog: false })); sky.position.set(X, 8, -46); out.add(sky);
  const river = new THREE.Mesh(new THREE.PlaneGeometry(80, 14), new THREE.MeshBasicMaterial({ color: HDR(.1, .14, .24) })); river.rotation.x = -Math.PI / 2; river.position.set(X, -4, -32); out.add(river);
  const bm = flat('#2a2c38');
  const BX = X + 4, BZ = -28, BY = -1.2;
  box(out, 22, .35, 1.6, bm, BX, BY, BZ);
  for (let i = -5; i <= 5; i++) { box(out, .12, 1.3, .12, bm, BX + i * 2, BY + .8, BZ + .8); box(out, .12, 1.3, .12, bm, BX + i * 2, BY + .8, BZ - .8); }
  box(out, 22, .1, .1, bm, BX, BY + 1.45, BZ + .8); box(out, 22, .1, .1, bm, BX, BY + 1.45, BZ - .8);
  for (let i = -5; i < 5; i++) { const d = box(out, 2.3, .08, .08, bm, BX + i * 2 + 1, BY + .8, BZ + .8); d.rotation.z = (i % 2 ? .55 : -.55); }
  for (const dx of [-7, 7]) box(out, 1.2, 4, 1.4, '#22232c', BX + dx, BY - 2.2, BZ);
  box(out, .1, 2.2, .1, bm, BX - 3, BY + 1.3, BZ + .9);
  dyn.lamp = glow(scene, [BX - 3, BY + 2.5, BZ + .9], '#ffd08a', 2.4, .95);
  scene.fog = new THREE.Fog('#1a2030', 18, 60);
  shadows(g);
  return g;
}

// ---------------------------------------------------------------- telefon köşeleri (montaj)
function nook(scene, n) {
  const g = new THREE.Group(); scene.add(g); const X = n.x;
  const conf = {
    cemil: { wall: '#6a4a34', spots: ['#7a5a44', '#4a3222'] },
    nermin: { wall: '#4a3a5a', spots: ['#5a4a6a', '#3a2a4a'] },
    baran: { wall: '#4a4c54', spots: ['#5a5c64', '#2a2c34'] },
    aylin: { wall: '#d8c8a8', spots: ['#e8d8b8', '#b8a888'] },
    emre: { wall: '#d4dae4', spots: ['#e4eaf4', '#b4bac4'] },
    riza: { wall: '#16141a', spots: ['#1e1c22', '#0e0c12'] },
  }[n.k];
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(6, 4), new THREE.MeshLambertMaterial({ map: plainTex(conf.wall, conf.spots, n.x) }));
  wall.position.set(X, 2, -1.6); g.add(wall);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(6, 4), flat(n.k === 'riza' ? '#0e0c10' : '#3a3030')); fl.rotation.x = -Math.PI / 2; fl.position.set(X, 0, .2); g.add(fl);
  if (n.k === 'cemil') { box(g, 1.2, .06, .7, '#6a4428', X - .9, .78, -.9); box(g, .5, .05, .35, '#c89a5a', X - .9, .83, -.9); box(g, .06, .78, .06, '#4a2e1a', X - .9, .39, -.9); }
  if (n.k === 'nermin') { for (const [w, h, x, y] of [[1, .06, X - .9, .95], [1, .06, X - .9, 2.15], [.06, 1.2, X - 1.4, 1.55], [.06, 1.2, X - .4, 1.55]]) box(g, w, h, .08, '#d8d0c0', x, y, -1.55);
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(.94, 1.14), new THREE.MeshBasicMaterial({ color: HDR(.08, .1, .2) })); gl.position.set(X - .9, 1.55, -1.585); g.add(gl); }
  if (n.k === 'baran') { for (let i = 0; i < 6; i++) box(g, .05, .3 + (i % 3) * .1, .03, '#8a8c94', X - 1.6 + i * .22, 1.7, -1.58); box(g, 1.6, .05, .2, '#5a4030', X - 1.05, 1.45, -1.5); }
  if (n.k === 'aylin') { box(g, 1.6, .9, .6, '#f4f0e8', X - .9, .45, -1.2); const vg = new THREE.Mesh(new THREE.BoxGeometry(1.5, .45, .5), new THREE.MeshLambertMaterial({ color: '#cfe8f0', transparent: true, opacity: .35 })); vg.position.set(X - .9, 1.12, -1.2); g.add(vg);
    for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.11, .11, .14, 18), flat(['#d86a7a', '#f2d27a', '#8a5a3a', '#f4e8d8'][i])); c.position.set(X - 1.45 + i * .37, .99, -1.2); g.add(c); } }
  if (n.k === 'emre') { box(g, .5, .38, .03, '#c8a24a', X - 1.1, 1.85, -1.58); box(g, .42, .3, .01, '#f4f0e4', X - 1.1, 1.85, -1.56); }
  if (n.k === 'riza') { box(g, 1.4, .06, .8, '#3a2a20', X, .76, -.5); box(g, .07, .76, .07, '#2a1c14', X - .6, .38, -.5); box(g, .07, .76, .07, '#2a1c14', X + .6, .38, -.5); }
  g.add(new THREE.HemisphereLight(n.k === 'riza' ? '#141420' : '#8a8ca8', '#201818', n.k === 'riza' ? .25 : .9));
  const k = new THREE.SpotLight(n.k === 'aylin' ? '#ffe8c8' : '#a8c0ff', n.k === 'riza' ? 0 : 5, 8, .8, .6, 1.4); k.position.set(X + 1.2, 2.8, 1.8); k.target.position.set(X, .8, -1); g.add(k); g.add(k.target);
  shadows(g);
  return g;
}

// masadaki telefon (Rıza): ekranı yanar, sonra ters çevrilir
function tablePhone(scene) {
  const g = new THREE.Group(); scene.add(g);
  const b = new THREE.Mesh(new THREE.BoxGeometry(.08, .009, .16), flat('#1a1820')); g.add(b);
  const [c, q] = cv(180, 360); q.fillStyle = '#dbe8ff'; q.fillRect(0, 0, 180, 360); q.fillStyle = '#1a1830'; q.font = '700 30px Poppins, sans-serif'; q.textAlign = 'center'; q.fillText('17.dakika', 90, 150); q.font = '500 22px Poppins, sans-serif'; q.fillText('1 video', 90, 190);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(.07, .14), new THREE.MeshBasicMaterial({ map: texOf(c), color: HDR(1.3, 1.3, 1.3) })); scr.rotation.x = -Math.PI / 2; scr.position.y = .0052; scr.layers.set(1); g.add(scr);
  const L = new THREE.PointLight('#bcd2ff', 0, 1.6, 1.4); L.position.y = .25; g.add(L);
  return { g, scr, L };
}

// ---------------------------------------------------------------- kamera
function cameraPath() {
  const k = [], key = (t, pos, look, fov, move = 'cut', dur = 0, extra = {}) => k.push({ t, pos, look, fov, move, dur, ...extra });
  const B = ST.booth;
  // CCTV: yüksek köşe, sabit
  key(0, [B.x + 1.4, 3.05, 1.6], [B.x - .7, .9, -2.4], 50, 'cut', 0, { creep: 0, drift: 0 });
  // boş ev: Defne, telefon
  key(Lb('L02') - .05, [EV.x + .9, 1.45, 1.4], [EV.x + .1, 1.15, -1.6], 40, 'cut', 0, { creep: .08, drift: .02 });
  key(Wd('L02', 6) - .1, [EV.x + .35, 1.42, .1], [EV.x + .15, 1.3, -1.55], 34, 'whip', .3, { creep: .06, drift: .02 });
  // DM ekranı: Defne'nin yüzü, flu
  key(Lb('L03') - .05, [EV.x + .25, 1.48, -.55], [EV.x + .15, 1.42, -1.55], 32, 'cut', 0, { creep: .04, drift: .01 });
  // CCTV yakın: kulübe (telefonda izlenen kayıt)
  key(Lb('L04') - .05, [B.x + 1.0, 2.75, 1.3], [B.x - .05, 1.25, -2.2], 34, 'cut', 0, { creep: .05, drift: 0 });
  // montaj: beş yüz, telefon ışığında
  const step = Math.max(.55, (Le('L05') + .9 - Lb('L05')) / 5);
  NOOK.slice(0, 5).forEach((n, i) => key(Lb('L05') - .05 + i * step, [n.x + .35, 1.4 + (LOOK[n.k].height - 1.6) * .6, 1.7], [n.x, 1.28 + (LOOK[n.k].height - 1.6) * .6, -.6], 34, 'cut', 0, { creep: .1, drift: .02 }));
  // Rıza: karanlık, masada titreyen telefon
  const R = NOOK[5];
  key(Lb('L06') - .2, [R.x + .6, 1.42, 1.25], [R.x - .02, 1.12, -.7], 46, 'cut', 0, { creep: .06, drift: .01 });
  // ikinci mesaj: Defne yakın
  key(Lb('L07') - .05, [EV.x + .25, 1.48, -.55], [EV.x + .15, 1.42, -1.55], 32, 'cut', 0, { creep: .05, drift: .01 });
  // pencere: arkadan Defne + dışarıda köprü
  key(Lb('L08') - .05, [EV.x + 1.2, 1.5, .5], [EV.win.x - .2, 1.35, -2.4], 42, 'cut', 0, { creep: .04, drift: .02 });
  key(Lb('L09') - .1, [EV.win.x + .15, 1.62, -1.45], [EV.win.x + 2.6, .1, -28], 24, 'glide', 3.0, { creep: .02, drift: .01 });
  return new CamPath(k, { fps: FPS });
}

// ---------------------------------------------------------------- kurulum
export async function setup(ctx) {
  WORDS = ctx.words; LINES = ctx.lines;
  DUR = +(LINES[LINES.length - 1].end + 1.4 + END).toFixed(2);
  const scene = ctx.scene; scene.background = new THREE.Color('#0e0c14');
  try { for (const w of [500, 600, 700, 800]) await document.fonts.load(`${w} 40px Poppins`); } catch (e) { /* yedek */ }
  istasyon(scene); bosEv(scene); NOOK.forEach(n => nook(scene, n));
  for (const k of Object.keys(LOOK)) cast[k] = new Toon(LOOK[k], scene);
  dyn.tp = tablePhone(scene);
  dyn.cam = cameraPath();
  const cue = (t, type, extra = {}) => CUES.push({ t: +t.toFixed(3), type, ...extra });
  cue(0, 'gece', { dur: DUR - END });
  cue(.05, 'vurgu');
  cue(Wd('L02', 8), 'titresim', { dur: 1.2 });
  cue(Lb('L03') - .1, 'bildirim');
  cue(Lb('L04') - .1, 'whoosh');
  for (let i = 0; i < 5; i++) cue(Lb('L05') + i * Math.max(.55, (Le('L05') + .9 - Lb('L05')) / 5), 'titresim', { dur: .5 });
  cue(Lb('L06') - .1, 'titresim', { dur: 1.0 }); cue(Wd('L06', 2) + .2, 'klik');
  cue(Lb('L07') + .4, 'bildirim'); cue(Lb('L07') + 1.6, 'vurgu');
  cue(Lb('L08'), 'kalp', { dur: Le('L09') - Lb('L08') });
  cue(Le('L09') + .4, 'vurgu'); cue(DUR - END, 'son', { dur: END });
}

// ---------------------------------------------------------------- her kare
export function frame(t, ctx) {
  const { cam } = ctx;
  dyn.cam.apply(cam, t);
  const f = p => cam.position.distanceTo(p);
  for (const k of Object.keys(cast)) cast[k].hide && cast[k].hide();
  const L = id => t >= Lb(id) - .1;
  const shot = t < Lb('L02') - .05 ? 'cctv' : t < Lb('L04') - .05 ? 'ev' : t < Lb('L05') - .05 ? 'cctv2' : t < Lb('L06') - .2 ? 'montaj' : t < Lb('L07') - .05 ? 'riza' : 'ev2';
  ctx.shot = shot;
  // Doruk: kulübede, ahizeyi kulağında, ıslık
  const D0 = cast.doruk; D0.show();
  D0.place(ST.booth.x - .05, 0, ST.booth.z - .05, cam, [.92, .9, .95]);
  const up = shot === 'cctv2' ? ramp(t, Wd('L04', 6) - .4, Wd('L04', 6) + .2) : 0;          // "ıslık": kameraya bakar
  D0.draw({ expr: 'worried', look: lerp(.5, .05, up), lookY: lerp(-.1, .45, up), gazeY: lerp(0, .9, up), mouth: shot === 'cctv2' && t > Wd('L04', 8) ? .35 : 0,
    blink: blinkAt(t, 3), armR: [150, 158], armL: [10, 6], propR: 'phone', lit: .8, shade: '#c8c4d8', bob: Math.sin(t * 9) * 1.5 });
  // Defne: boş evde, telefon elinde
  const De = cast.defne; De.show();
  const atWin = t >= Lb('L08') - .05;
  if (atWin) De.place(EV.win.x - .3, 0, -2.0, cam, [.78, .82, .98]);
  else De.place(EV.defne.x, 0, EV.defne.z, cam, [.82, .86, 1]);
  const lit = shot === 'ev' || shot === 'ev2';
  De.draw({ expr: t > Lb('L07') + 1.4 && !atWin ? 'worried' : 'focused', look: atWin ? .1 : -.05, gazeX: atWin ? .1 : -.05, gazeY: atWin ? -.2 : .5, lookY: atWin ? 0 : -.25,
    blink: blinkAt(t, 11), armR: atWin ? [14, 8] : [38, 132], armL: atWin ? [12, 6] : [20, 40], propR: atWin ? null : 'phone', screen: !atWin && t > Wd('L02', 8),
    lit: lit ? .75 : 1, shade: '#c8d0ec', rim: { color: '#9ab8ff', a: .55 } });
  // montaj: beş yüz, telefon ışığında
  NOOK.slice(0, 5).forEach((n, i) => {
    const T = cast[n.k]; T.show(); T.place(n.x, 0, -.6, cam, n.k === 'aylin' ? [1, .96, .9] : [.86, .9, 1]);
    T.draw({ expr: ['focused', 'worried', 'angry', 'surprised', 'worried'][i], look: .15, gazeY: .6, lookY: -.3, blink: blinkAt(t, 20 + i),
      armR: [38, 132], armL: [16, 30], propR: 'phone', screen: true, lit: .8, shade: '#c8d0ec', rim: { color: '#a8c4ff', a: .5 } });
  });
  // Rıza: telefon masada yanar; o bakmadan ters çevirir
  const R = NOOK[5], RZ = cast.riza; RZ.show(); RZ.place(R.x + .1, 0, -1.05, cam, [.7, .72, .8]);
  const flip = ramp(t, Wd('L06', 2) - .1, Wd('L06', 2) + .35);
  const reach = ramp(t, Wd('L06', 1) - .3, Wd('L06', 2) - .1) * (1 - ramp(t, Wd('L06', 2) + .5, Wd('L06', 2) + .9));
  RZ.draw({ expr: 'neutral', look: .35, gazeX: .5, gazeY: -.2, lookY: .1, blink: blinkAt(t, 41), armR: [lerp(12, 62, reach), lerp(8, 40, reach)], armL: [12, 8], lit: .6, shade: '#9a98b0',
    rim: { color: '#bcd2ff', a: .45 * (1 - flip) } });
  const tp = dyn.tp; tp.g.position.set(R.x + .12, .795, -.2); tp.g.rotation.set(0, .3, Math.PI * flip);
  const buzz = t > Lb('L06') - .2 && flip < .5 ? Math.sin(t * 70) * .004 : 0; tp.g.position.x += buzz;
  tp.L.intensity = 2.2 * (1 - flip) * (t > Lb('L06') - .25 ? 1 : 0);
  // görünüm
  let look = { focus: f(V(ST.booth.x, 1.4, ST.booth.z)), coc: 1.5, range: 3, sat: 1.05, vignette: .35, contrast: 1.06, bloom: .55 };
  if (shot === 'cctv' || shot === 'cctv2') Object.assign(look, { sat: .28, contrast: 1.18, lift: [.05, .07, .05], tint: [.92, 1.04, .94], coc: 0, bloom: .3, vignette: .5 });
  else if (shot === 'ev' || shot === 'ev2') {
    const dm = (t >= Lb('L03') - .05 && t < Lb('L04') - .05) || (t >= Lb('L07') - .05 && t < Lb('L08') - .05);
    Object.assign(look, { focus: f(atWin ? V(EV.win.x + 4, 0, -28) : V(EV.defne.x, 1.4, EV.defne.z)), coc: dm ? 18 : (atWin ? 3 : 5), range: atWin ? 30 : 1.2, tint: [.9, .95, 1.08], sat: .85 });
  } else if (shot === 'montaj') Object.assign(look, { coc: 6, range: 1, focus: f(V(cam.position.x - .3, 1.4, -.6)), sat: .95, tint: [.92, .96, 1.06] });
  else if (shot === 'riza') Object.assign(look, { coc: 4, range: 1.2, focus: f(V(R.x - .1, .9, -.5)), sat: .7, vignette: .6, contrast: 1.15 });
  look.captions = false;
  return look;
}

// ---------------------------------------------------------------- yazılar: kanca, CCTV, DM ekranı, son kart
function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function dm(g, W, H, k, a, msgs) {
  const pw = W * .82, ph = H * .62, px = (W - pw) / 2, py = H * .2;
  g.save(); g.globalAlpha = a;
  g.fillStyle = 'rgba(8,8,12,.55)'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#121216'; rr(g, px, py, pw, ph, 46 * k); g.fill();
  g.strokeStyle = '#2a2a32'; g.lineWidth = 4 * k; g.stroke();
  // başlık
  g.fillStyle = '#000'; g.beginPath(); g.arc(px + 80 * k, py + 82 * k, 40 * k, 0, 6.29); g.fill(); g.strokeStyle = '#3a3a44'; g.lineWidth = 3 * k; g.stroke();
  g.fillStyle = '#fff'; g.font = `800 ${36 * k}px Poppins, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('17', px + 80 * k, py + 84 * k);
  g.textAlign = 'left'; g.font = `700 ${34 * k}px Poppins, sans-serif`; g.fillText('17.dakika', px + 140 * k, py + 70 * k);
  g.font = `500 ${24 * k}px Poppins, sans-serif`; g.fillStyle = '#8a8a98'; g.fillText('Instagram · 1 gün önce açıldı · 0 gönderi', px + 140 * k, py + 104 * k);
  g.fillStyle = '#2a2a32'; g.fillRect(px, py + 150 * k, pw, 2 * k);
  let y = py + 190 * k;
  for (const m of msgs) {
    if (m.a <= 0) continue;
    g.globalAlpha = a * Math.min(1, m.a);
    if (m.video) {
      const vw = pw * .62, vh = vw * 1.3;
      g.fillStyle = '#1c1c22'; rr(g, px + 40 * k, y, vw, vh, 30 * k); g.fill();
      const gr = g.createLinearGradient(0, y, 0, y + vh); gr.addColorStop(0, '#2a3a30'); gr.addColorStop(1, '#0e1410'); g.fillStyle = gr; rr(g, px + 52 * k, y + 12 * k, vw - 24 * k, vh - 24 * k, 22 * k); g.fill();
      g.fillStyle = 'rgba(220,255,220,.75)'; g.font = `600 ${22 * k}px monospace`; g.fillText('18.10.2014  23:58', px + 70 * k, y + 50 * k);
      g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); const cx = px + 40 * k + vw / 2, cy = y + vh / 2; g.moveTo(cx - 30 * k, cy - 42 * k); g.lineTo(cx + 44 * k, cy); g.lineTo(cx - 30 * k, cy + 42 * k); g.fill();
      y += vh + 24 * k;
    } else {
      g.font = `600 ${38 * k}px Poppins, sans-serif`;
      const n = m.n == null ? m.text.length : Math.floor(m.n), txt = m.text.slice(0, n), tw = Math.max(g.measureText(m.text).width, 80 * k);
      g.fillStyle = '#26262e'; rr(g, px + 40 * k, y, tw + 60 * k, 84 * k, 40 * k); g.fill();
      g.fillStyle = '#fff'; g.fillText(txt, px + 70 * k, y + 44 * k);
      y += 104 * k;
    }
  }
  g.restore();
}
export function overlay(g, t, ctx) {
  const W = ctx.W, H = ctx.H, k = W / 1080;
  const shot = t < Lb('L02') - .05 ? 'cctv' : t >= Lb('L04') - .05 && t < Lb('L05') - .05 ? 'cctv2' : '';
  // CCTV arayüzü
  if (shot) {
    g.save();
    if (shot === 'cctv2') {                                 // telefonda izleniyor: çerçeve
      g.strokeStyle = '#0a0a0e'; g.lineWidth = 60 * k; rr(g, 30 * k, 30 * k, W - 60 * k, H - 60 * k, 70 * k); g.stroke();
    }
    g.globalAlpha = .1; g.fillStyle = '#000'; for (let y = 0; y < H; y += 6 * k) g.fillRect(0, y, W, 2 * k);
    g.globalAlpha = .9; g.fillStyle = '#e8ffe8'; g.font = `600 ${30 * k}px monospace`; g.textAlign = 'left';
    const base = shot === 'cctv' ? 0 : 8, s = Math.floor(base + (shot === 'cctv' ? t : t - Lb('L04'))) % 60;
    g.fillText('KAMERA 02  AKÇAY PETROL', 70 * k, H - 110 * k);
    g.textAlign = 'right'; g.fillText(`18.10.2014  23:58:${String(s).padStart(2, '0')}`, W - 70 * k, H - 110 * k);
    if (Math.floor(t * 2) % 2 === 0) { g.fillStyle = '#ff3a3a'; g.beginPath(); g.arc(W - 90 * k, H - 160 * k, 12 * k, 0, 6.29); g.fill(); }
    g.restore();
  }
  // kanca (ilk 3,4 sn)
  const a = Math.min(1, t / .2) * (1 - ramp(t, 3.4, 3.9));
  if (a > 0) {
    g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.shadowColor = 'rgba(0,0,0,.85)'; g.shadowBlur = 24 * k;
    g.font = `800 ${70 * k}px Poppins, sans-serif`; g.fillStyle = '#ffffff';
    g.fillText('Abim 12 yıl önce öldü.', W / 2, H * .2);
    g.font = `700 ${50 * k}px Poppins, sans-serif`; g.fillStyle = '#ffd27a';
    g.fillText('Bu kayıt, ölümünden', W / 2, H * .2 + 84 * k); g.fillText('17 dakika sonra.', W / 2, H * .2 + 146 * k);
    g.restore();
  }
  // dizi künyesi
  const b = ramp(t, 3.9, 4.3) * (1 - ramp(t, 6.4, 6.9));
  if (b > 0) { g.save(); g.globalAlpha = b; g.textAlign = 'center'; g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 16 * k;
    g.font = `800 ${52 * k}px Poppins, sans-serif`; g.fillStyle = '#ffffff'; g.fillText('17. DAKİKA', W / 2, H * .09);
    g.font = `600 ${28 * k}px Poppins, sans-serif`; g.fillStyle = '#ffd27a'; g.fillText('1. BÖLÜM · 23.58', W / 2, H * .09 + 44 * k); g.restore(); }
  // DM ekranları
  const d1 = ramp(t, Lb('L03') - .05, Lb('L03') + .2) * (1 - ramp(t, Lb('L04') - .25, Lb('L04') - .05));
  if (d1 > 0) dm(g, W, H, k, d1, [{ video: true, a: ramp(t, Lb('L03') + .3, Lb('L03') + .7) }]);
  const d2 = ramp(t, Lb('L07') - .05, Lb('L07') + .2) * (1 - ramp(t, Lb('L08') - .25, Lb('L08') - .05));
  if (d2 > 0) dm(g, W, H, k, d2, [{ video: true, a: 1 },
    { text: 'Yedi kişiydiniz.', a: ramp(t, Lb('L07') + .4, Lb('L07') + .6), n: (t - Lb('L07') - .4) * 22 },
    { text: 'Sırayla anlatacaksınız.', a: ramp(t, Lb('L07') + 1.3, Lb('L07') + 1.5), n: (t - Lb('L07') - 1.3) * 22 }]);
  // son kart
  const e = ramp(t, DUR - END, DUR - END + .5);
  if (e > 0) {
    g.save(); g.fillStyle = `rgba(10,10,16,${.86 * e})`; g.fillRect(0, 0, W, H);
    g.globalAlpha = e; g.textAlign = 'center'; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 20 * k;
    g.font = `800 ${82 * k}px Poppins, sans-serif`; g.fillStyle = '#ffffff'; g.fillText('17. DAKİKA', W / 2, H * .34);
    g.font = `600 ${40 * k}px Poppins, sans-serif`; g.fillStyle = '#ffd27a'; g.fillText(BOLUM.sonraki, W / 2, H * .34 + 72 * k);
    const q = ramp(t, DUR - END + .5, DUR - END + 1.0); g.globalAlpha = q;
    g.font = `800 ${48 * k}px Poppins, sans-serif`; g.fillStyle = '#ffffff';
    g.fillText('Sence yedinci kişi', W / 2, H * .56); g.fillText('neden telefonuna bakmadı?', W / 2, H * .56 + 64 * k);
    g.font = `700 ${34 * k}px Poppins, sans-serif`; g.fillStyle = '#ffd27a'; g.fillText('YORUMLARA YAZ ↓', W / 2, H * .56 + 150 * k);
    g.restore();
  }
}
