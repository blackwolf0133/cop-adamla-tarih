// Çapkın Nihat · Bölüm 4 · "Konum"
// Setler: SALON PENCERESİ (x≈200, öğlen), SAHİL KAFE (x≈400, gece; ev.js'te yeni: kafe, araba, sokak lambası, deniz).
// Her şey satır saatlerine bağlı: Lb('L05') = satırın başı, Wd('L05', 3) = o satırın 4. kelimesinin başı (voice/words.json).
// İç ses satırlarında ağız oynamaz; yalnızca yüksek sesle konuşanın ağzı oynar (Ayça L06). Nihat (L07) telefondan duyulur.
import * as THREE from 'three';
import { Toon, Arm3D, flap, blinkAt } from '/engine/src/toon.js';
import { CamPath, smoother } from '/engine/src/camera.js';
import { flat, D } from '/engine/src/paint.js';
import { Smoke } from '/engine/src/fx.js';
import { LOOK as KADRO } from '/lib/kadro.js';
import { salonPencere, sahilKafe, SP, KF, V, HDR, texOf, shadows } from '/lib/ev.js';

export const NAME = 'capkin-nihat-04';
export const FPS = 30;
export let DUR = 50;
export const CUES = [];
export const LOOK = KADRO;
export const BOLUM = { no: 4, ad: 'Konum', soru: 'Sence palto kimin: Kaan mı, komşu mu?', sonraki: '5. BÖLÜM YARIN 20.00' };

const S = smoother;
const ramp = (t, a, b) => S((t - a) / (b - a));
const lerp = (a, b, k) => a + (b - a) * k;
let C, LINES, WORDS, cast = {}, sets = {}, dyn = {};
const Lb = id => LINES.find(l => l.id === id).start;
const Le = id => LINES.find(l => l.id === id).end;
const Wd = (id, n) => WORDS.filter(w => w.line === id)[n].start;
const END = 3.2;

const AY = SP.aycaPos;                                   // salon: Ayça pencerenin önünde
const PH = V(199.72, 1.2, -.2);                          // elde telefon (yakın plan noktası)
const AY_K0 = V(397.3, 0, 1.0), AY_K1 = V(398.6, 0, .25), AY_K = KF.aycaPos;   // kafe: geliş yolu -> arabanın yanı

// ---------------------------------------------------------------- kamera
function cameraPath() {
  const k = [];
  const key = (t, pos, look, fov, move = 'glide', dur = .6, extra = {}) => k.push({ t, pos, look, fov, move, dur, ...extra });
  // kanca: elde telefon, ana ekran -> Ayça'nın yüzü -> pencere önü
  key(0, [PH.x + .1, PH.y + .12, PH.z + .62], [PH.x, PH.y, PH.z], 26, 'cut', 0, { creep: .2, drift: .01 });
  key(Wd('L01', 2) - .1, [200.4, 1.5, 1.3], [200.1, 1.36, -1.0], 38, 'whip', .3, { creep: .1, drift: .03 });
  key(Lb('L02') - .05, [200.75, 1.6, 1.9], [200.2, 1.2, -1.2], 42, 'glide', .7, { creep: .1, drift: .04 });
  // harita (elde telefon, yakın): ev -> ofis -> sahil
  key(Lb('L03') - .1, [PH.x + .08, PH.y + .1, PH.z + .6], [PH.x, PH.y, PH.z], 26, 'whip', .28, { creep: .1, drift: .01 });
  key(Lb('L05') - .05, [PH.x + .04, PH.y + .08, PH.z + .56], [PH.x, PH.y + .005, PH.z], 25, 'glide', .8, { creep: .1, drift: .01 });
  // telefonla arama
  key(Lb('L06') - .1, [200.55, 1.5, 1.45], [200.1, 1.36, -1.0], 38, 'whip', .3, { creep: .1, drift: .03 });
  key(Lb('L07') - .05, [199.65, 1.52, 1.4], [200.05, 1.38, -1.0], 37, 'glide', .8, { creep: .1, drift: .03 });
  key(Lb('L08') - .05, [200.3, 1.48, 1.1], [200.05, 1.4, -1.0], 36, 'glide', .7, { creep: .08, drift: .02 });
  // sahil kafe (sert kesme): Ayça gelir, araba, plaka
  key(Lb('L09') - .1, [396.6, 1.6, 2.7], [398.9, 1.1, -2.4], 50, 'cut', 0, { creep: .12, drift: .05 });
  key(Lb('L10') - .1, [397.4, 1.75, 2.6], [400.2, .9, -1.8], 48, 'glide', 1.0, { creep: .1, drift: .04 });
  key(Lb('L11') - .1, [397.5, .8, -1.25], [398.86, .58, -1.6], 34, 'whip', .3, { creep: .12, drift: .01 });
  // camdan ön koltuk (sert kesme)
  key(Lb('L12') - .1, [401.3, 1.42, .75], [401.0, 1.06, -1.25], 34, 'cut', 0, { creep: .12, drift: .01 });
  key(Lb('L13') - .1, [402.5, 1.5, 1.75], [401.25, 1.36, -.35], 38, 'whip', .3, { creep: .1, drift: .03 });
  // kafe kapısı açılır
  key(Lb('L14') - .1, [402.7, 1.55, 2.4], [399.7, 1.2, -2.3], 44, 'glide', .8, { creep: .1, drift: .03 });
  key(Lb('L15') - .15, [401.95, 1.48, 1.65], [401.25, 1.38, -.35], 36, 'glide', .9, { creep: .08, drift: .02 });
  key(Le('L15') + .3, [401.8, 1.46, 1.45], [401.25, 1.4, -.35], 35, 'glide', 1.6, { creep: .06, drift: .02 });
  return new CamPath(k, { fps: FPS });
}

// ---------------------------------------------------------------- nesneler
function makeHandPhone(scene) {
  const g = new THREE.Group(); scene.add(g);
  const b = new THREE.Mesh(new THREE.BoxGeometry(.08, .16, .009), flat('#2a2632')); b.position.z = -.006; g.add(b);
  const c = document.createElement('canvas'); c.width = 360; c.height = 720; const tex = texOf(c);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(.07, .14), new THREE.MeshBasicMaterial({ map: tex, color: HDR(1.1, 1.1, 1.1) })); scr.layers.set(1); g.add(scr);
  g.visible = false;
  return { g, c, tex };
}
// ana ekran: simgeler; başparmak "Aile Konumu"na gider ve dokunur
const ICONS = [['Mesajlar', '#3ac46a'], ['Kamera', '#6a6a7a'], ['Fotoğraflar', '#f2a03a'], ['Hava', '#3a8ae8'],
  ['Takvim', '#e8504a'], ['Notlar', '#f2c84a'], ['Müzik', '#e84a8a'], ['Saat', '#2a2a3a'],
  ['Banka', '#2a6a5a'], ['Aile Konumu', '#2fa86a', 1], ['Tarifler', '#c86a3a'], ['Ayarlar', '#8a8a9a']];
function homeScreen(c, reach, tap) {
  const g = c.getContext('2d'), w = c.width, h = c.height;
  const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, D('#5a4ab8')); gr.addColorStop(1, D('#d87aa8')); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = D('#ffffff'); g.textAlign = 'center'; g.font = `700 ${w * .2}px Poppins, sans-serif`; g.fillText('12:40', w / 2, h * .17);
  g.font = `500 ${w * .05}px Poppins, sans-serif`; g.fillText('Salı, 1 Aralık', w / 2, h * .22);
  let target;
  ICONS.forEach(([n, col, hl], i) => {
    const cx = w * (.16 + (i % 4) * .227), cy = h * (.36 + Math.floor(i / 4) * .16), s = w * .17;
    if (hl) { target = [cx, cy]; if (tap > 0) { g.fillStyle = `rgba(255,255,255,${.45 * tap})`; g.beginPath(); g.arc(cx, cy, s * (.75 + tap * .3), 0, 6.29); g.fill(); } }
    g.fillStyle = D(col); g.beginPath(); g.roundRect(cx - s / 2, cy - s / 2, s, s, s * .24); g.fill();
    if (hl) {                                                   // konum iğnesi
      g.fillStyle = D('#ffffff'); g.beginPath(); g.arc(cx, cy - s * .08, s * .2, Math.PI, 0); g.lineTo(cx, cy + s * .3); g.closePath(); g.fill();
      g.fillStyle = D(col); g.beginPath(); g.arc(cx, cy - s * .08, s * .08, 0, 6.29); g.fill();
    } else { g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(cx, cy, s * .18, 0, 6.29); g.fill(); }
    g.fillStyle = D('#ffffff'); g.font = `${hl ? 700 : 500} ${w * .038}px Poppins, sans-serif`; g.fillText(n, cx, cy + s * .78);
  });
  // başparmak (ekranın altından gelir)
  const [tx, ty] = target, sx = w * .8, sy = h * 1.08;
  const px = lerp(sx, tx + w * .03, reach), py = lerp(sy, ty + w * .04, reach) + tap * 6;
  g.fillStyle = D('#2a1a2c'); g.beginPath(); g.ellipse(px, py, w * .09, w * .12, -.4, 0, 6.29); g.fill();
  g.beginPath(); g.moveTo(px - w * .06, py + w * .06); g.lineTo(px + w * .2, h * 1.1); g.lineTo(px + w * .02, h * 1.1); g.closePath(); g.fill();
}
// harita: dünya koordinatları (ev = 0,0); görünüm {cx, cy, z}
const HOME = [0, 0], OFIS = [-720, -540], KAFE = [760, 470];
const coastY = x => 560 + 60 * Math.sin(x / 300);
let ROADS;
function mapScreen(c, v, pulse, labels) {
  const g = c.getContext('2d'), w = c.width, h = c.height, top = h * .13;
  if (!ROADS) { ROADS = []; let s = 7; const R = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let i = 0; i < 26; i++) ROADS.push(['h', -1400 + i * 110 + R() * 40, i % 5 === 0]);
    for (let i = 0; i < 30; i++) ROADS.push(['v', -1600 + i * 110 + R() * 40, i % 6 === 0]); }
  const P = (x, y) => [w / 2 + (x - v.cx) * v.z, top + (h - top) / 2 + (y - v.cy) * v.z];
  g.fillStyle = D('#d6cfbb'); g.fillRect(0, 0, w, h);
  // parklar
  g.fillStyle = D('#bfe0a8'); for (const [x, y, r] of [[-300, 200, 140], [300, -300, 180], [-900, 100, 160], [500, 120, 90]]) { const [a, b] = P(x, y); g.beginPath(); g.arc(a, b, r * v.z, 0, 6.29); g.fill(); }
  // yollar
  for (const [d, k, big] of ROADS) {
    g.strokeStyle = D(big ? '#f2c86a' : '#ffffff'); g.lineWidth = Math.max(2, (big ? 22 : 12) * v.z);
    g.beginPath(); if (d === 'h') { const [a, b] = P(-2000, k), [e, f] = P(2000, k); g.moveTo(a, b); g.lineTo(e, f); } else { const [a, b] = P(k, -2000), [e, f] = P(k, 2000); g.moveTo(a, b); g.lineTo(e, f); } g.stroke();
  }
  // deniz
  g.fillStyle = D('#8ec8f0'); g.beginPath(); { const [a0] = P(-2000, 0); g.moveTo(a0, h); for (let x = -2000; x <= 2000; x += 40) { const [a, b] = P(x, coastY(x)); g.lineTo(a, b); } const [a1] = P(2000, 0); g.lineTo(a1, h); } g.closePath(); g.fill();
  g.strokeStyle = D('#6aa8d8'); g.lineWidth = 3; g.stroke();
  // işaretler (ekran boyutunda)
  const tag = (x, y, text, col, dy = -34) => { g.font = `700 ${w * .052}px Poppins, sans-serif`; const tw = g.measureText(text).width + 22; g.fillStyle = D('#ffffff'); g.beginPath(); g.roundRect(x - tw / 2, y + dy - 22, tw, 32, 12); g.fill(); g.fillStyle = D(col); g.textAlign = 'center'; g.fillText(text, x, y + dy + 2); };
  { const [x, y] = P(...OFIS); g.fillStyle = D('#6a6a80'); g.beginPath(); g.arc(x, y - 20, 16, Math.PI, 0); g.lineTo(x, y + 6); g.closePath(); g.fill(); g.fillStyle = D('#ffffff'); g.fillRect(x - 7, y - 26, 14, 10); if (labels.ofis) tag(x, y, 'Ofis', '#4a4a60', -48); }
  { const [x, y] = P(...KAFE); if (labels.kafe) { g.fillStyle = D('#c86a3a'); g.beginPath(); g.roundRect(x + 18, y + 10, 30, 26, 6); g.fill(); g.fillStyle = D('#ffffff'); g.font = `700 ${w * .05}px Poppins, sans-serif`; g.textAlign = 'left'; g.fillText('☕', x + 21, y + 32); tag(x, y, 'Dalga Kafe', '#c8403a', 62); } }
  const dot = (x, y, col, r) => { g.fillStyle = D(col, .25); g.beginPath(); g.arc(x, y, r * (1.6 + pulse * 1.2), 0, 6.29); g.fill(); g.fillStyle = D('#ffffff'); g.beginPath(); g.arc(x, y, r + 5, 0, 6.29); g.fill(); g.fillStyle = D(col); g.beginPath(); g.arc(x, y, r, 0, 6.29); g.fill(); };
  { const [x, y] = P(...HOME); dot(x, y, '#2f7ae8', 13); tag(x, y, 'Sen', '#2f7ae8'); }
  { const [x, y] = P(...KAFE); dot(x, y, '#e8343a', 13); tag(x, y, 'Nihat', '#e8343a'); }
  // üst çubuk
  g.fillStyle = D('#ffffff'); g.fillRect(0, 0, w, top); g.fillStyle = D('#1a1630'); g.textAlign = 'left'; g.font = `700 ${w * .075}px Poppins, sans-serif`; g.fillText('Aile Konumu', w * .07, top * .66);
  g.fillStyle = D('#2fa86a'); g.beginPath(); g.arc(w * .88, top * .5, 9, 0, 6.29); g.fill();
}
// ön koltuktaki kırmızı palto: koltuğa yaslanmış (boyalı kumaş düzlem, D03'teki gömlek gibi), kemerli, düğmeli, yakalı
function coatTex() {
  const c = document.createElement('canvas'); c.width = 440; c.height = 560; const g = c.getContext('2d');
  const ink = D('#2a1a2c'), base = D('#d42a40'), dark = D('#9a1a2e');
  g.lineJoin = 'round'; g.lineWidth = 9; g.strokeStyle = ink;
  const body = () => { g.beginPath(); g.moveTo(140, 40); g.lineTo(300, 40); g.lineTo(400, 130); g.lineTo(380, 330); g.lineTo(340, 320);
    g.lineTo(360, 540); g.lineTo(80, 540); g.lineTo(100, 320); g.lineTo(60, 330); g.lineTo(40, 130); g.closePath(); };
  body(); g.fillStyle = base; g.fill(); g.stroke();
  g.save(); body(); g.clip(); g.strokeStyle = dark; g.lineWidth = 7; for (const x of [150, 290]) { g.beginPath(); g.moveTo(x, 330); g.quadraticCurveTo(x + 15, 430, x - 8, 540); g.stroke(); } g.restore();
  g.strokeStyle = ink; g.lineWidth = 6; g.beginPath(); g.moveTo(220, 150); g.lineTo(220, 540); g.stroke();
  g.fillStyle = D('#a81a30'); g.lineWidth = 8;                                       // geniş yaka
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(220, 160); g.lineTo(220 + s * 80, 40); g.lineTo(220 + s * 130, 80); g.lineTo(220 + s * 40, 220); g.closePath(); g.fill(); g.stroke(); }
  g.fillStyle = dark; g.fillRect(96, 300, 252, 34); g.strokeRect(96, 300, 252, 34);  // kemer
  g.fillStyle = D('#f2d27a'); g.fillRect(200, 296, 40, 42); g.strokeRect(200, 296, 40, 42);
  g.fillStyle = D('#f2d27a'); for (const y of [250, 390, 460]) for (const x of [190, 250]) { g.beginPath(); g.arc(x, y, 9, 0, 6.29); g.fill(); g.stroke(); }
  return texOf(c);
}
function makeCoat(scene) {
  const g = new THREE.Group(); g.position.set(KF.seat.x - .05, KF.seat.y + .1, KF.seat.z + .02); scene.add(g);
  const geo = new THREE.PlaneGeometry(.44, .56, 10, 12);
  const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 14) * .012 + Math.sin(p.getY(i) * 9) * .012);
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: coatTex(), color: HDR(.95, .9, .95), transparent: true, alphaTest: .3, side: THREE.DoubleSide }));
  m.rotation.set(-.55, .1, .08); m.layers.set(1); g.add(m);
  return { g };
}

// ---------------------------------------------------------------- kurulum
export async function setup(ctx) {
  C = ctx; WORDS = ctx.words; LINES = ctx.lines;
  DUR = +(LINES[LINES.length - 1].end + 1.2 + END).toFixed(2);
  const scene = ctx.scene; scene.background = new THREE.Color('#1c1830');
  try { await document.fonts.load('600 40px Poppins'); await document.fonts.load('800 40px Poppins'); } catch (e) { /* yedek */ }
  sets.sp = salonPencere(scene); { const fl = new THREE.PointLight('#fff0dc', 1.6, 0, 1.4); fl.position.set(200.7, 1.7, .6); sets.sp.L.add(fl); }
  sets.kf = sahilKafe(scene);
  cast.ayca = new Toon(LOOK.ayca, scene);                                  // yeşil hırka (evde de, kafede de: "hırkamı bile çıkarmadan")
  dyn.armP = new Arm3D(scene, cast.ayca);
  dyn.ph = makeHandPhone(scene); dyn.coat = makeCoat(scene);
  // paltodan yükselen ince, sıcak kıvrımlar: vanilya mı? (yalnız ima)
  dyn.van = new Smoke(scene, { color: '#ffd98a', maxPoints: 600, additive: true });
  for (let i = 0; i < 4; i++) dyn.van.wisps.push({ n: 30, size: .012, alpha: .26, seed: i, speed: .1,
    on: t => t > Lb('L12') - .1 && t < Lb('L13') + .2,
    fade: t => ramp(t, Wd('L12', 4), Wd('L12', 4) + .8),
    path: (u, t) => { const s = dyn.coat.g.position; return [s.x - .1 + i * .07 + Math.sin(u * 7 + i + t) * .04, s.y + .05 + u * .45, s.z + .1 + u * .25 + Math.cos(u * 5 + i) * .03]; } });
  dyn.cam = cameraPath();
  const cue = (t, type, extra = {}) => CUES.push({ t: +t.toFixed(3), type, ...extra });
  cue(0, 'sabah', { dur: Lb('L09') - .1 });
  cue(Wd('L01', 4), 'klik'); cue(Le('L02') - .1, 'bildirim');
  cue(Lb('L03') - .1, 'whoosh'); cue(Wd('L05', 4) - .1, 'kalp', { dur: 2.4 });
  cue(Lb('L06') - .1, 'whoosh'); cue(Lb('L06') - .45, 'titresim', { dur: .5 });
  cue(Lb('L09') - .1, 'gece', { dur: DUR - END - Lb('L09') });
  cue(Lb('L11') - .1, 'whoosh'); cue(Lb('L12') - .05, 'vurgu'); cue(Lb('L12') + .2, 'kalp', { dur: Lb('L14') - Lb('L12') });
  cue(Lb('L13') - .1, 'whoosh'); cue(Lb('L14') + .1, 'kapi'); cue(Le('L15') + .3, 'vurgu'); cue(DUR - END, 'son', { dur: END });
}

// ---------------------------------------------------------------- her kare
const DAY = '#ece8f6', NIGHT = '#c8c4e8', WARM = '#ffb870', COOL = '#9fb4ff';
const GRADE = { sp: [1, 1, 1.02], kf: [1.02, .97, 1.03] };
export function frame(t, ctx) {
  const { cam, env } = ctx;
  const cp = dyn.cam.apply(cam, t);
  const where = cam.position.x < 300 ? 'sp' : 'kf';
  for (const k of ['sp', 'kf']) { sets[k].g.visible = k === where; sets[k].L.visible = k === where; }
  for (const c of Object.values(cast)) c.hide();
  dyn.armP.hide(); dyn.ph.g.visible = false; dyn.coat.g.visible = where === 'kf';
  const tint = [.98, .98, 1];
  const A = id => Lb(id) - 2 / FPS;
  const talking = id => t > Lb(id) - .02 && t < Le(id) + .05;
  const bl = (seed, ...sw) => blinkAt(t, seed, sw, FPS);
  const f = p => cam.position.distanceTo(p);
  let look;

  if (where === 'sp') {
    const Aa = cast.ayca;
    Aa.show(); Aa.place(AY.x, 0, AY.z, cam, tint); Aa.castFrom(V(203.6, 3.6, -6.5));
    const onCall = t > Lb('L06') - .2;
    const inHand = !onCall;
    // ifade
    let ex = 'focused', lk = .5, lid = .2, brow = 0, lookY = -.3;
    if (t < Lb('L02')) { ex = 'neutral'; lk = .55; lid = .25; }
    else if (t < Lb('L03')) { ex = 'focused'; lk = .5; lid = .3; lookY = -.25; }
    else if (t < Lb('L05')) { ex = 'focused'; lk = .5; lid = .2; }
    else if (t < Lb('L06')) { ex = t < Wd('L05', 4) ? 'worried' : 'surprised'; lk = .45; lid = 0; brow = .3; }
    else if (t < Lb('L07')) { ex = 'neutral'; lk = .1; lid = .1; lookY = -.05; }
    else if (t < Lb('L08')) { ex = 'worried'; lk = -.2; lid = .2; brow = .3; lookY = -.1; }
    else { ex = 'angry'; lk = .15; lid = .35; brow = .1; lookY = -.05; }
    Aa.draw({ expr: ex, look: lk, lookY, lid, brow, gazeX: lk * 1.1, blink: bl(4, A('L02'), A('L05'), A('L07'), A('L08')),
      mouth: talking('L06') ? flap(env, t) : 0,
      noArmL: inHand, armL: [14, 10], armR: onCall ? [38, 100] : [12, 8], propR: onCall ? 'phone' : undefined, screen: onCall,
      lit: 1, shade: DAY, rim: { color: '#dfe8ff', a: .5 } });
    if (inHand) {
      dyn.ph.g.visible = true;
      const up = ramp(t, 0, .5);
      dyn.ph.g.position.set(PH.x, lerp(PH.y - .05, PH.y, up), PH.z); dyn.ph.g.rotation.set(lerp(-.4, -.1, up), .1, 0);
      let key;
      if (t < Lb('L03') - .15) {
        const reach = ramp(t, .1, Wd('L01', 4)), tap = ramp(t, Wd('L01', 4), Wd('L01', 4) + .25) * (1 - ramp(t, Le('L02') - .3, Le('L02')));
        key = `h|${reach.toFixed(2)}|${tap.toFixed(2)}`;
        if (dyn.scKey !== key) { dyn.scKey = key; homeScreen(dyn.ph.c, reach, tap); dyn.ph.tex.needsUpdate = true; }
      } else {
        const toOf = ramp(t, Lb('L04') - .1, Lb('L04') + .7), toKf = ramp(t, Wd('L05', 4) - .2, Wd('L05', 5) + .1);
        const z0 = .2, cx = lerp(lerp(20, OFIS[0], toOf), KAFE[0], toKf), cy = lerp(lerp(-20, OFIS[1], toOf), KAFE[1], toKf);
        const z = lerp(lerp(z0, .75, toOf), .85, toKf) - Math.sin(toOf * Math.PI) * .1 * (1 - toKf) - Math.sin(toKf * Math.PI) * .45;
        const pulse = (t * 1.4) % 1;
        key = `m|${cx.toFixed(0)}|${cy.toFixed(0)}|${z.toFixed(3)}|${pulse.toFixed(2)}`;
        if (dyn.scKey !== key) { dyn.scKey = key; mapScreen(dyn.ph.c, { cx, cy, z }, pulse, { ofis: toOf > .5 && toKf < .5, kafe: toKf > .5 }); dyn.ph.tex.needsUpdate = true; }
      }
      dyn.armP.set(-1, dyn.ph.g.localToWorld(V(-.055, -.11, .01)), { sag: .04, tint: [.9, .9, 1] });
    }
    const phoneShot = t < Wd('L01', 2) - .1 || (t > Lb('L03') - .1 && t < Lb('L06') - .1);
    if (phoneShot) look = { focus: f(dyn.ph.g.position), coc: 10, range: .12 };
    else look = { focus: f(V(AY.x, 1.4, AY.z)), coc: 6, range: .8 };
    Object.assign(look, { sat: 1.08, lift: [.085, .085, .13], bloom: .8, vignette: .28, contrast: 1.07 });
  } else {
    const Aa = cast.ayca, K = sets.kf;
    let ax, az;
    if (t < Lb('L11') - .1) { const w = ramp(t, Lb('L09') - .1, Le('L09')); ax = lerp(AY_K0.x, AY_K1.x, w); az = lerp(AY_K0.z, AY_K1.z, w); }
    else { const w = ramp(t, Lb('L11') - .1, Lb('L12') - .1); ax = lerp(AY_K1.x, AY_K.x, w); az = lerp(AY_K1.z, AY_K.z, w); }
    const walking = (t > Lb('L09') - .1 && t < Le('L09')) || (t > Lb('L11') - .1 && t < Lb('L12') - .1);
    const pov = t > Lb('L12') - .1 && t < Lb('L13') - .1;
    if (!pov) {
      Aa.show(); Aa.place(ax, 0, az, cam, tint); Aa.castFrom(V(402.35, 3.0, -3.6));
      const turned = t > Lb('L14') + .15;
      let ex = 'focused', lk = .4, lid = .2, brow = 0, lookY = -.05;
      if (t < Lb('L10')) { ex = 'angry'; lk = .6; lid = .3; }
      else if (t < Lb('L12')) { ex = 'focused'; lk = .5; lid = .2; lookY = t > Lb('L11') ? -.2 : -.05; }
      else if (t < Lb('L14')) { ex = 'worried'; lk = -.35; lid = 0; brow = .3; lookY = -.3; }
      else if (t < Lb('L15')) { ex = turned ? 'surprised' : 'worried'; lk = turned ? -.9 : -.35; lid = 0; brow = .4; }
      else { ex = 'worried'; lk = -.7; lid = .1; brow = .3; }
      Aa.draw({ expr: ex, look: lk, lookY, lid, brow, gazeX: lk * 1.1, blink: bl(6, A('L10'), A('L13'), A('L14'), A('L15')),
        bob: walking ? Math.abs(Math.sin(t * 9)) * 7 : 0, armL: [14, 10], armR: [12, 8],
        sweat: t > A('L14') + .3 && t < Le('L15') ? 1 : 0,
        lit: 1, shade: NIGHT, rim: { color: t > Lb('L14') + .2 ? WARM : COOL, a: t > Lb('L14') + .2 ? .6 : .45 } });
    }
    const open = ramp(t, Lb('L14') + .1, Lb('L14') + .9);
    K.pivot.rotation.y = open * 1.45; K.doorL.intensity = 2.6 * open; K.spill.material.opacity = .45 * open;
    K.key.intensity = 6.0 + Math.sin(t * 2.3) * .1;
    if (t > Lb('L11') - .1 && t < Lb('L12') - .1) look = { focus: f(V(398.86, .58, -1.6)), coc: 9, range: .2 };
    else if (pov) look = { focus: f(dyn.coat.g.position), coc: 7, range: .4 };
    else if (t > Lb('L14') - .1 && t < Lb('L15') - .15) look = { focus: f(V(ax, 1.4, az)), coc: 4, range: 2.5 };
    else look = { focus: f(V(ax, 1.4, az)), coc: 5, range: 1.4 };
    Object.assign(look, { sat: 1.12, lift: [.08, .07, .13], bloom: .95, vignette: .32, contrast: 1.07 });
  }
  dyn.van.update(t);
  look.tint = GRADE[where];
  look.blur = cp.moving > .15 ? 16 : 0;
  look.captions = t < DUR - END;
  return look;
}

// ---------------------------------------------------------------- yazı katmanı: dizi adı (açılış), son kart
export function overlay(g, t, ctx) {
  const W = ctx.W, H = ctx.H, k = W / 1080;
  const a = Math.min(1, t / .25) * (1 - ramp(t, 2.8, 3.3));
  if (a > 0) {
    g.save(); g.globalAlpha = a; g.textAlign = 'center';
    g.font = `800 ${46 * k}px Poppins, sans-serif`; g.fillStyle = '#ffd27a'; g.shadowColor = 'rgba(10,6,20,.7)'; g.shadowBlur = 18 * k;
    g.fillText('ÇAPKIN NİHAT', W / 2, H * .085);
    g.font = `600 ${28 * k}px Poppins, sans-serif`; g.fillStyle = '#ffffff'; g.fillText(`${BOLUM.no}. BÖLÜM · ${BOLUM.ad.toLocaleUpperCase('tr-TR')}`, W / 2, H * .085 + 44 * k);
    g.restore();
  }
  const e = ramp(t, DUR - END, DUR - END + .5);
  if (e > 0) {
    g.save();
    g.fillStyle = `rgba(16,12,30,${.82 * e})`; g.fillRect(0, 0, W, H);
    g.globalAlpha = e; g.textAlign = 'center'; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 20 * k;
    g.font = `800 ${74 * k}px Poppins, sans-serif`; g.fillStyle = '#ffd27a'; g.fillText('ÇAPKIN NİHAT', W / 2, H * .36);
    g.font = `600 ${40 * k}px Poppins, sans-serif`; g.fillStyle = '#ffffff'; g.fillText(BOLUM.sonraki, W / 2, H * .36 + 70 * k);
    const q = ramp(t, DUR - END + .5, DUR - END + 1.0);
    g.globalAlpha = q; g.font = `800 ${54 * k}px Poppins, sans-serif`; g.fillStyle = '#ffffff';
    const [l1, l2] = BOLUM.soru.includes(':') ? [BOLUM.soru.split(':')[0] + ':', BOLUM.soru.split(':')[1].trim()] : (() => { const w = BOLUM.soru.split(' '), m = Math.ceil(w.length / 2); return [w.slice(0, m).join(' '), w.slice(m).join(' ')]; })();
    g.fillText(l1, W / 2, H * .58); g.fillText(l2, W / 2, H * .58 + 66 * k);
    g.font = `700 ${34 * k}px Poppins, sans-serif`; g.fillStyle = '#ffd27a'; g.fillText('YORUMLARA YAZ ↓', W / 2, H * .58 + 150 * k);
    g.restore();
  }
}
