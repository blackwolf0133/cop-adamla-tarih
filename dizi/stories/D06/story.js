// Çapkın Nihat · Bölüm 6 · "Mesai"
// Setler: SALON PENCERESİ (x≈200, öğlen -> ikindi), ANTRE (x≈100, AKŞAM: güneş kapalı, kapı yanındaki aplik ana ışık).
// Her şey satır saatlerine bağlı: Lb('L05') = satırın başı, Wd('L05', 3) = o satırın 4. kelimesinin başı (voice/words.json).
// İç ses satırlarında ağız oynamaz; yalnızca yüksek sesle konuşanın ağzı oynar (Ayça L05, L11; Nihat L10, L12). Sekreter (L06) telefondan duyulur.
import * as THREE from 'three';
import { Toon, Arm3D, flap, blinkAt } from '/engine/src/toon.js';
import { CamPath, smoother } from '/engine/src/camera.js';
import { flat, D } from '/engine/src/paint.js';
import { LOOK as KADRO } from '/lib/kadro.js';
import { antre, salonPencere, SP, V, HDR, texOf, shadows, keySpot } from '/lib/ev.js';

export const NAME = 'capkin-nihat-06';
export const FPS = 30;
export let DUR = 50;
export const CUES = [];
export const LOOK = KADRO;
export const BOLUM = { no: 6, ad: 'Mesai', soru: 'Sence kum nereden: sahil mi, halı saha mı?', sonraki: '7. BÖLÜM YARIN 20.00' };

const S = smoother;
const ramp = (t, a, b) => S((t - a) / (b - a));
const lerp = (a, b, k) => a + (b - a) * k;
let C, LINES, WORDS, cast = {}, sets = {}, dyn = {};
const Lb = id => LINES.find(l => l.id === id).start;
const Le = id => LINES.find(l => l.id === id).end;
const Wd = (id, n) => WORDS.filter(w => w.line === id)[n].start;
const END = 3.2;

const AY = SP.aycaPos;                                   // salon: Ayça pencerenin önünde
const PH = V(199.72, 1.2, -.2);                          // elde telefon (sol el, yakın plan noktası)
const FS = V(200.4, 1.16, -.26);                         // elde fiş (sağ el, arkası kameraya)
const AY_AN = V(99.3, 0, -.9);                           // antre: Ayça aynanın önünde
const N_KAPI = V(100.62, 0, -2.5), N_IN = V(100.45, 0, -1.75);   // Nihat: kapı eşiği -> içeri
const SH = V(100.5, 0, -1.25);                           // çıkarılan ayakkabılar + kum

// ---------------------------------------------------------------- kamera
function cameraPath() {
  const k = [];
  const key = (t, pos, look, fov, move = 'glide', dur = .6, extra = {}) => k.push({ t, pos, look, fov, move, dur, ...extra });
  // kanca: fişin arkası (numara, kahve lekesi) -> telefon tuşları -> Ayça'nın yüzü
  key(0, [FS.x + .03, FS.y + .06, FS.z + .5], [FS.x, FS.y + .02, FS.z], 25, 'cut', 0, { creep: .12, drift: .01 });
  key(Wd('L01', 2) - .1, [PH.x + .08, PH.y + .1, PH.z + .6], [PH.x, PH.y, PH.z], 26, 'whip', .28, { creep: .1, drift: .01 });
  key(Lb('L02') - .05, [200.4, 1.5, 1.3], [200.1, 1.36, -1.0], 38, 'whip', .3, { creep: .1, drift: .03 });
  // arama geçmişi: berber, kuaför, beş kapalı
  key(Lb('L03') - .1, [PH.x + .06, PH.y + .09, PH.z + .58], [PH.x, PH.y, PH.z], 26, 'whip', .28, { creep: .1, drift: .01 });
  // ofisi arar: pencere önü -> ekran
  key(Lb('L04') - .1, [200.75, 1.6, 1.9], [200.2, 1.2, -1.2], 42, 'whip', .3, { creep: .1, drift: .04 });
  key(Wd('L04', 2) - .1, [PH.x + .05, PH.y + .08, PH.z + .56], [PH.x, PH.y + .005, PH.z], 25, 'whip', .28, { creep: .08, drift: .01 });
  // telefonda
  key(Lb('L05') - .1, [200.55, 1.5, 1.45], [200.1, 1.36, -1.0], 38, 'whip', .3, { creep: .1, drift: .03 });
  key(Lb('L06') - .05, [199.7, 1.52, 1.35], [200.05, 1.38, -1.0], 37, 'glide', .8, { creep: .1, drift: .03 });
  key(Lb('L07') - .05, [200.3, 1.48, 1.1], [200.05, 1.4, -1.0], 36, 'glide', .9, { creep: .08, drift: .02 });
  // ikindi: geniş, ışık sararır
  key(Lb('L08') - .1, [198.9, 1.75, 2.3], [200.3, 1.1, -1.3], 46, 'whip', .35, { creep: .08, drift: .05 });
  // antre, akşam (sert kesme): kapı açılır
  key(Lb('L09') - .1, [99.5, 1.6, 1.9], [100.55, 1.2, -2.3], 46, 'cut', 0, { creep: .1, drift: .03 });
  key(Lb('L10') - .1, [100.2, 1.72, 1.15], [100.45, 1.56, -1.75], 39, 'whip', .3, { creep: .1, drift: .03 });
  key(Lb('L11') - .1, [99.55, 1.5, 1.45], [99.3, 1.36, -.9], 38, 'whip', .28, { creep: .1, drift: .03 });
  key(Lb('L12') - .1, [100.05, 1.72, 1.15], [100.4, 1.56, -1.75], 40, 'whip', .28, { creep: .1, drift: .03 });
  // ayakkabı: önce ikisi birden, sonra yere (kum)
  key(Lb('L13') - .1, [99.6, 1.55, 1.7], [100.3, 1.0, -1.6], 44, 'glide', .7, { creep: .08, drift: .03 });
  key(Wd('L13', 2) - .15, [100.62, .95, -.45], [100.52, .05, -1.2], 38, 'whip', .3, { creep: .1, drift: .01 });
  // son: Ayça'nın yüzü
  key(Lb('L14') - .15, [99.6, 1.5, 1.3], [99.3, 1.4, -.9], 37, 'whip', .3, { creep: .08, drift: .02 });
  key(Le('L14') + .3, [99.5, 1.48, 1.1], [99.3, 1.42, -.9], 35, 'glide', 1.6, { creep: .06, drift: .02 });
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
const ink = '#1a1630';
function statusBar(g, w, h, saat) {
  g.fillStyle = D('#ffffff'); g.fillRect(0, 0, w, h * .07);
  g.fillStyle = D(ink); g.textAlign = 'left'; g.font = `700 ${w * .05}px Poppins, sans-serif`; g.fillText(saat, w * .07, h * .048);
  g.textAlign = 'right'; g.fillText('▮▮▮ 61%', w * .93, h * .048);
}
// tuş takımı: "05?? 418 27 14" tuşlanır; silik iki rakam sarı soru işareti
const NUM = ['0', '5', '?', '?', ' ', '4', '1', '8', ' ', '2', '7', ' ', '1', '4'];
function dialScreen(c, n, press) {
  const g = c.getContext('2d'), w = c.width, h = c.height;
  g.fillStyle = D('#f4f2fa'); g.fillRect(0, 0, w, h); statusBar(g, w, h, '12:05');
  // numara satırı
  const shown = NUM.slice(0, n); g.font = `700 ${w * .095}px Poppins, sans-serif`;
  const full = shown.join(''); const tw = g.measureText(full).width; let x = w / 2 - tw / 2;
  g.textAlign = 'left';
  for (const ch of shown) { const cw = g.measureText(ch).width; if (ch === '?') { g.fillStyle = D('#ffd84a', .85); g.fillRect(x - 2, h * .17, cw + 4, h * .06); } g.fillStyle = D(ch === '?' ? '#c8401a' : ink); g.fillText(ch, x, h * .215); x += cw; }
  g.fillStyle = D(ink, .55); if ((n < NUM.length) && Math.floor(n * 3) % 2 === 0) g.fillRect(x + 4, h * .17, 4, h * .055);
  // tuşlar
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];
  const last = NUM[Math.max(0, n - 1)];
  keys.forEach((kk, i) => {
    const cx = w * (.24 + (i % 3) * .26), cy = h * (.36 + Math.floor(i / 3) * .12), r = w * .1;
    const hot = n > 0 && n < NUM.length + 1 && kk === last;
    g.fillStyle = D(hot ? '#b8c0e8' : '#e2e0ec'); g.beginPath(); g.arc(cx, cy, r, 0, 6.29); g.fill();
    g.fillStyle = D(ink); g.textAlign = 'center'; g.font = `600 ${w * .085}px Poppins, sans-serif`; g.fillText(kk, cx, cy + w * .03);
  });
  // yeşil arama tuşu
  const cx = w / 2, cy = h * .86, r = w * .1 * (1 - press * .12);
  g.fillStyle = D('#2fb86a'); g.beginPath(); g.arc(cx, cy, r, 0, 6.29); g.fill();
  g.fillStyle = '#fff'; g.font = `700 ${w * .09}px Poppins, sans-serif`; g.fillText('✆', cx, cy + w * .03);
}
// son aramalar: yedi deneme birer birer listelenir
const LOG = [['0532 418 27 14', 'Berber Hüsnü', '#e8a03a'], ['0533 418 27 14', 'Kuaför Lale', '#e86aa8'],
  ['0535 418 27 14', 'Kapalı', '#e8343a'], ['0536 418 27 14', 'Kapalı', '#e8343a'], ['0538 418 27 14', 'Kapalı', '#e8343a'],
  ['0541 418 27 14', 'Kapalı', '#e8343a'], ['0542 418 27 14', 'Kapalı', '#e8343a']];
function recentScreen(c, k) {
  const g = c.getContext('2d'), w = c.width, h = c.height;
  g.fillStyle = D('#f4f2fa'); g.fillRect(0, 0, w, h); statusBar(g, w, h, '12:31');
  g.fillStyle = D(ink); g.textAlign = 'left'; g.font = `800 ${w * .085}px Poppins, sans-serif`; g.fillText('Son Aramalar', w * .07, h * .14);
  for (let i = 0; i < LOG.length; i++) {
    const a = Math.max(0, Math.min(1, k - i)); if (a <= 0) break;
    const [num, lab, col] = LOG[i], y = h * (.19 + i * .108);
    g.globalAlpha = a;
    g.fillStyle = D('#ffffff'); g.beginPath(); g.roundRect(w * .05, y, w * .9, h * .092, w * .04); g.fill();
    g.fillStyle = D(col); g.beginPath(); g.arc(w * .14, y + h * .046, w * .045, 0, 6.29); g.fill();
    g.fillStyle = '#fff'; g.font = `700 ${w * .05}px Poppins, sans-serif`; g.textAlign = 'center'; g.fillText(lab === 'Kapalı' ? '✕' : '✆', w * .14, y + h * .058);
    g.textAlign = 'left'; g.fillStyle = D(ink); g.font = `700 ${w * .056}px Poppins, sans-serif`; g.fillText(num, w * .23, y + h * .04);
    g.fillStyle = D(col); g.font = `700 ${w * .05}px Poppins, sans-serif`; g.fillText(lab, w * .23, y + h * .075);
    g.globalAlpha = 1;
  }
  if (k >= 7) { g.fillStyle = D('#e8343a'); g.textAlign = 'center'; g.font = `800 ${w * .07}px Poppins, sans-serif`; g.fillText('K. yok.', w / 2, h * .965); }
}
// rehber -> "Nihat İş" -> aranıyor
function officeScreen(c, tap, calling, pulse) {
  const g = c.getContext('2d'), w = c.width, h = c.height;
  if (calling < .5) {
    g.fillStyle = D('#f4f2fa'); g.fillRect(0, 0, w, h); statusBar(g, w, h, '12:40');
    g.fillStyle = D(ink); g.textAlign = 'left'; g.font = `800 ${w * .085}px Poppins, sans-serif`; g.fillText('Kişiler', w * .07, h * .14);
    ['Annem', 'Derya', 'Nihat ♥', 'Nihat İş', 'Tesisatçı'].forEach((n, i) => {
      const y = h * (.2 + i * .11), hl = n === 'Nihat İş';
      g.fillStyle = D(hl && tap > 0 ? '#cfe0ff' : '#ffffff'); g.beginPath(); g.roundRect(w * .05, y, w * .9, h * .09, w * .04); g.fill();
      if (hl) { g.strokeStyle = D('#2f7ae8', .3 + .7 * tap); g.lineWidth = 5; g.stroke(); }
      g.fillStyle = D(hl ? '#2f7ae8' : '#9a96b0'); g.beginPath(); g.arc(w * .14, y + h * .045, w * .045, 0, 6.29); g.fill();
      g.fillStyle = D(ink); g.font = `${hl ? 800 : 600} ${w * .062}px Poppins, sans-serif`; g.fillText(n, w * .23, y + h * .056);
    });
  } else {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, D('#2a3a6a')); gr.addColorStop(1, D('#1a1a3a')); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = D('#ffffff', .18); g.beginPath(); g.arc(w / 2, h * .32, w * (.2 + pulse * .1), 0, 6.29); g.fill();
    g.fillStyle = D('#5a7ae8'); g.beginPath(); g.arc(w / 2, h * .32, w * .18, 0, 6.29); g.fill();
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = `800 ${w * .14}px Poppins, sans-serif`; g.fillText('N', w / 2, h * .345);
    g.font = `800 ${w * .1}px Poppins, sans-serif`; g.fillText('Nihat İş', w / 2, h * .52);
    g.font = `500 ${w * .055}px Poppins, sans-serif`; g.fillStyle = D('#dfe6ff'); g.fillText('Yıldız Lojistik · Santral', w / 2, h * .57);
    g.fillText('aranıyor…', w / 2, h * .63);
    g.fillStyle = D('#e8343a'); g.beginPath(); g.arc(w / 2, h * .86, w * .1, 0, 6.29); g.fill();
  }
}
// fişin arkası (D05'ten): kahve lekesi, kırmızı kalemle numara + K
const RW = .085, RH = .2;
function receiptBack(c, glowK) {
  const g = c.getContext('2d'), w = c.width, h = c.height;
  g.fillStyle = D('#f4efe2'); g.fillRect(0, 0, w, h);
  g.fillStyle = D('#e4dccb'); for (let x = 0; x < w; x += 24) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + 12, h - 14); g.lineTo(x + 24, h); g.fill(); }
  g.save(); g.translate(w, 0); g.scale(-1, 1); g.globalAlpha = .12; g.fillStyle = D('#2a2436'); g.font = `800 ${w * .15}px Poppins, sans-serif`; g.textAlign = 'center'; g.fillText('DALGA KAFE', w / 2, h * .09); g.restore();
  g.strokeStyle = D('#c8bfa8'); g.lineWidth = 3; g.beginPath(); g.moveTo(0, h * .5); g.lineTo(w, h * .5); g.stroke();
  g.strokeStyle = D('#a8743a', .55); g.lineWidth = 14; g.beginPath(); g.arc(w * .42, h * .27, w * .2, 0, 6.29); g.stroke();
  g.fillStyle = D('#c8945a', .18); g.beginPath(); g.arc(w * .42, h * .27, w * .2, 0, 6.29); g.fill();
  if (glowK > 0) { g.strokeStyle = D('#ffd84a', glowK); g.lineWidth = 8; g.beginPath(); g.ellipse(w * .44, h * .235, w * .17, h * .045, -.06, 0, 6.29); g.stroke(); }
  const red = D('#d42a3a'); g.fillStyle = red; g.textAlign = 'center';
  g.save(); g.translate(w / 2, h * .24); g.rotate(-.06); g.font = `italic 700 ${w * .16}px Poppins, sans-serif`; g.fillText('05•• 418', 0, 0); g.restore();
  g.save(); g.translate(w / 2, h * .33); g.rotate(-.05); g.font = `italic 700 ${w * .16}px Poppins, sans-serif`; g.fillText('27 14', 0, 0); g.restore();
  g.strokeStyle = red; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(w * .2, h * .36); g.quadraticCurveTo(w * .5, h * .38, w * .82, h * .355); g.stroke();
  g.save(); g.translate(w * .55, h * .5); g.rotate(-.08); g.font = `italic 800 ${w * .32}px Poppins, sans-serif`; g.fillText('K.', 0, 0); g.restore();
}
function makeReceipt(scene) {
  const g = new THREE.Group(); scene.add(g);
  const c = document.createElement('canvas'); c.width = 300; c.height = 720; const tex = texOf(c);
  const geo = new THREE.PlaneGeometry(RW, RH, 4, 8);
  { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getY(i) * 30) * .002); geo.computeVertexNormals(); }
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, color: HDR(1.0, .98, .96), side: THREE.DoubleSide })); m.layers.set(1); g.add(m);
  receiptBack(c, 0); tex.needsUpdate = true;
  return { g, c, tex, kb: '' };
}
// çıkarılmış ayakkabılar (kahve deri, biri yan yatmış) + ıslak kum yığını + düşen taneler
function shoe(mat, sole) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(.11, .07, .27), mat); body.position.set(0, .05, 0); g.add(body);
  const toe = new THREE.Mesh(new THREE.SphereGeometry(.058, 16, 10), mat); toe.scale.set(1, .62, 1.1); toe.position.set(0, .045, .13); g.add(toe);
  const heel = new THREE.Mesh(new THREE.BoxGeometry(.112, .03, .29), sole); heel.position.set(0, .015, .01); g.add(heel);
  const hole = new THREE.Mesh(new THREE.BoxGeometry(.08, .012, .12), flat('#2a1612')); hole.position.set(0, .085, -.05); g.add(hole);
  return g;
}
function makeShoes(scene) {
  const g = new THREE.Group(); scene.add(g);
  const leather = flat('#8a4a2a'), sole = flat('#3a2620');
  const a = shoe(leather, sole); a.position.set(-.1, 0, 0); a.rotation.y = .25; g.add(a);
  const b = shoe(leather, sole); b.position.set(.14, .055, .06); b.rotation.set(0, -.5, 1.45); g.add(b);   // yan yatmış: tabanı görünür
  const sc = document.createElement('canvas'); sc.width = sc.height = 256; { const q = sc.getContext('2d'); q.fillStyle = D('#e2c27e'); q.fillRect(0, 0, 256, 256);
    let r = 11; const R = () => ((r = (r * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let i = 0; i < 2600; i++) { q.fillStyle = D(['#b8945a', '#f6dca0', '#a07a48', '#fff0c8'][i % 4], .8); q.fillRect(R() * 256, R() * 256, 2 + R() * 3, 2 + R() * 3); } }
  const sandTex = texOf(sc, [2, 2]);
  const sandM = new THREE.MeshLambertMaterial({ map: sandTex, color: '#fff4dc' }), wetM = new THREE.MeshLambertMaterial({ map: sandTex, color: '#f0d8a8' });
  const pile = new THREE.Mesh(new THREE.SphereGeometry(.12, 20, 10, 0, 6.29, 0, Math.PI / 2), wetM); pile.position.set(.1, 0, .2); g.add(pile);
  const spread = new THREE.Mesh(new THREE.CircleGeometry(.2, 24), sandM); spread.rotation.x = -Math.PI / 2; spread.position.set(.06, .003, .16); g.add(spread);
  const N = 60, grains = new THREE.InstancedMesh(new THREE.SphereGeometry(.011, 6, 4), flat('#f2d498'), N); grains.frustumCulled = false; g.add(grains);
  // taban kumu (yan yatan ayakkabının tabanında)
  const crust = new THREE.Mesh(new THREE.BoxGeometry(.1, .006, .24), wetM); crust.position.set(0, -.002, .01); b.add(crust);
  for (const o of [a, b]) o.traverse(m => { if (m.isMesh) m.castShadow = true; });
  pile.receiveShadow = spread.receiveShadow = true;
  g.visible = false;
  return { g, pile, spread, grains, N, src: b };
}

// ---------------------------------------------------------------- kurulum
export async function setup(ctx) {
  C = ctx; WORDS = ctx.words; LINES = ctx.lines;
  DUR = +(LINES[LINES.length - 1].end + 1.2 + END).toFixed(2);
  const scene = ctx.scene; scene.background = new THREE.Color('#1c1830');
  try { await document.fonts.load('600 40px Poppins'); await document.fonts.load('800 40px Poppins'); await document.fonts.load('italic 700 40px Poppins'); } catch (e) { /* yedek */ }
  sets.sp = salonPencere(scene); { const fl = new THREE.PointLight('#fff0dc', 1.6, 0, 1.4); fl.position.set(200.7, 1.7, .6); sets.sp.L.add(fl); }
  sets.sp.L.traverse(o => { if (o.isSpotLight) sets.sp.day = o; });
  // antre akşam: güneş kapalı; kapının solunda görünen sıcak aplik (ana ışık), merdiven boşluğundan soğuk dolgu
  sets.an = antre(scene);
  sets.an.sun.intensity = 0;
  sets.an.L.traverse(o => { if (o.isHemisphereLight) { o.intensity = 1.0; o.color.set('#a8b4e8'); o.groundColor.set('#4a3a4a'); } });
  sets.an.g.traverse(o => { if (o.isMesh && Math.abs(o.position.x - 104.0) < .01) o.material = flat('#5a5070'); });   // mutfak: akşam karanlık
  {
    const g = sets.an.g, A = V(99.65, 1.86, -2.3);
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .03, 16), flat('#c9a24a')); plate.rotation.x = Math.PI / 2; plate.position.set(A.x, A.y, -2.37); g.add(plate);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .14, 8), flat('#c9a24a')); arm.rotation.x = Math.PI / 2; arm.position.set(A.x, A.y, -2.3); g.add(arm);
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(.07, .12, .16, 20, 1, true), new THREE.MeshBasicMaterial({ color: HDR(1.5, 1.05, .6), side: THREE.DoubleSide })); shade.position.set(A.x, A.y + .02, -2.22); g.add(shade);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(.035, 12, 8), new THREE.MeshBasicMaterial({ color: HDR(2.2, 1.7, 1.0) })); bulb.position.set(A.x, A.y - .03, -2.22); g.add(bulb);
    const key = keySpot('#ffc890', 2.0, [A.x + .05, A.y + .25, -1.95], [100.2, 0, -.6], 55 * Math.PI / 180, { penumbra: .7, decay: 0 }); sets.an.L.add(key); sets.an.L.add(key.target);
    const glow = new THREE.PointLight('#ffb870', .5, 3.0, 1.6); glow.position.set(A.x, A.y, -2.05); sets.an.L.add(glow);
    const wall = new THREE.PointLight('#ffc888', .35, 1.2, 2); wall.position.set(A.x, A.y + .1, -2.25); sets.an.L.add(wall);
  }
  sets.an.outside.material.color = HDR(.8, .9, 1.25);
  cast.ayca = new Toon(LOOK.ayca, scene);                                  // evde: yeşil hırka
  cast.nihat = new Toon({ ...LOOK.nihat }, scene);
  dyn.armP = new Arm3D(scene, cast.ayca); dyn.armS = new Arm3D(scene, cast.ayca);
  dyn.ph = makeHandPhone(scene); dyn.rc = makeReceipt(scene); dyn.sh = makeShoes(scene);
  dyn.cam = cameraPath();
  const cue = (t, type, extra = {}) => CUES.push({ t: +t.toFixed(3), type, ...extra });
  cue(0, 'sabah', { dur: Lb('L09') - .1 });
  cue(Wd('L01', 3) - .1, 'vurgu');
  for (let i = 0; i < 6; i++) cue(Wd('L01', 2) + i * .22, 'klik');
  cue(Lb('L02') - .05, 'whoosh'); cue(Lb('L03') - .1, 'whoosh');
  for (let i = 0; i < 3; i++) cue(Wd('L03', 1 + i * 2) - .05, 'bildirim');
  cue(Lb('L04') - .1, 'whoosh'); cue(Wd('L04', 2) - .1, 'klik');
  cue(Lb('L05') - .1, 'whoosh'); cue(Wd('L06', 3) - .05, 'vurgu'); cue(Wd('L06', 3) + .2, 'kalp', { dur: Le('L07') - Wd('L06', 3) });
  cue(Lb('L08') - .1, 'whoosh');
  cue(Lb('L09') - .1, 'gece', { dur: DUR - END - Lb('L09') });
  cue(Wd('L09', 3) - .2, 'kapi'); cue(Lb('L10') + .4, 'kapi_kapan');
  cue(Lb('L10') - .1, 'whoosh'); cue(Lb('L11') - .1, 'whoosh'); cue(Lb('L12') - .1, 'whoosh');
  cue(Wd('L13', 1), 'kumas'); cue(Wd('L13', 2) - .15, 'whoosh'); cue(Wd('L13', 5), 'kalp', { dur: Le('L14') - Wd('L13', 5) });
  cue(Le('L14') + .3, 'vurgu'); cue(DUR - END, 'son', { dur: END });
}

// ---------------------------------------------------------------- her kare
const DAY = '#ece8f6', EVE = '#d8c8e0';
const GRADE = { sp: [1, 1, 1.02], an: [1.04, .97, .96] };
export function frame(t, ctx) {
  const { cam, env } = ctx;
  const cp = dyn.cam.apply(cam, t);
  const where = cam.position.x < 150 ? 'an' : 'sp';
  for (const k of ['sp', 'an']) { sets[k].g.visible = k === where; sets[k].L.visible = k === where; }
  for (const c of Object.values(cast)) c.hide();
  dyn.armP.hide(); dyn.armS.hide(); dyn.ph.g.visible = false; dyn.rc.g.visible = false; dyn.sh.g.visible = false;
  const tint = [.98, .98, 1];
  const A = id => Lb(id) - 2 / FPS;
  const talking = id => t > Lb(id) - .02 && t < Le(id) + .05;
  const bl = (seed, ...sw) => blinkAt(t, seed, sw, FPS);
  const f = p => cam.position.distanceTo(p);
  let look;

  if (where === 'sp') {
    const Aa = cast.ayca;
    Aa.show(); Aa.place(AY.x, 0, AY.z, cam, tint); Aa.castFrom(V(203.6, 3.6, -6.5));
    // ikindi: pencere ışığı sararır, alçalır
    const aft = ramp(t, Lb('L08') - .1, Le('L08'));
    if (sets.sp.day) { sets.sp.day.color.set('#dfe8ff').lerp(new THREE.Color('#ffc27a'), aft); sets.sp.day.intensity = lerp(2.6, 3.0, aft); }
    const inHand = t < Lb('L05') - .2, onCall = t > Lb('L05') - .2 && t < Lb('L08') - .1, after = t > Lb('L08') - .1;
    const fis = t < Lb('L02') - .05;
    let ex = 'focused', lk = .5, lid = .2, brow = 0, lookY = -.3;
    if (t < Lb('L02')) { ex = 'focused'; lk = .1; lid = .3; lookY = -.3; }
    else if (t < Lb('L03')) { ex = 'worried'; lk = .45; lid = .15; brow = .25; lookY = -.25; }
    else if (t < Lb('L04')) { ex = 'focused'; lk = .5; lid = .3; }
    else if (t < Lb('L05')) { ex = 'neutral'; lk = .5; lid = .25; }
    else if (t < Lb('L06')) { ex = 'neutral'; lk = .1; lid = .1; lookY = -.05; }
    else if (t < Lb('L07')) { ex = t < Wd('L06', 3) ? 'neutral' : 'surprised'; lk = -.15; lid = 0; brow = .3; lookY = -.05; }
    else if (t < Lb('L08')) { ex = t < Wd('L07', 3) ? 'worried' : 'angry'; lk = .15; lid = .3; brow = .15; lookY = -.05; }
    else { ex = 'worried'; lk = .45; lid = .2; brow = .3; lookY = -.3; }
    Aa.draw({ expr: ex, look: lk, lookY, lid, brow, gazeX: lk * 1.1, blink: bl(6, A('L02'), A('L04'), A('L06'), A('L08')),
      mouth: talking('L05') ? flap(env, t) : 0,
      noArmL: inHand, noArmR: fis,
      armL: [14, 10], armR: onCall ? [38, 100] : after ? [22, 30] : [12, 8],
      propR: onCall || after ? 'phone' : undefined, screen: onCall,
      lit: 1, shade: DAY, rim: { color: aft > .3 ? '#ffd59a' : '#dfe8ff', a: .5 } });
    if (fis) {                                           // sağ elde fiş (arkası kameraya)
      const R = dyn.rc; R.g.visible = true;
      R.g.position.set(FS.x, FS.y + Math.sin(t * 1.3) * .004, FS.z); R.g.rotation.set(-.08, -.12, -.05 + Math.sin(t * 1.1) * .015); R.g.updateMatrixWorld();
      const gk = ramp(t, Wd('L01', 3) - .15, Wd('L01', 3) + .3); const kb = gk.toFixed(2);
      if (R.kb !== kb) { R.kb = kb; receiptBack(R.c, gk); R.tex.needsUpdate = true; }
      dyn.armS.set(1, R.g.localToWorld(V(RW / 2 - .004, -.09, -.02)), { sag: .04, tint: [.92, .92, 1] });
    }
    if (inHand) {
      dyn.ph.g.visible = true;
      dyn.ph.g.position.set(PH.x, PH.y, PH.z); dyn.ph.g.rotation.set(-.1, .1, 0);
      let key;
      if (t < Lb('L03') - .15) {
        const n = Math.round(NUM.length * ramp(t, Wd('L01', 2) - .1, Le('L01') - .1));
        const press = ramp(t, Le('L01'), Le('L01') + .2) * (1 - ramp(t, Le('L01') + .2, Le('L01') + .4));
        key = `d|${n}|${press.toFixed(2)}|${Math.floor(t * 3) % 2}`;
        if (dyn.scKey !== key) { dyn.scKey = key; dialScreen(dyn.ph.c, n + (Math.floor(t * 3) % 2) * 0, press); dyn.ph.tex.needsUpdate = true; }
      } else if (t < Lb('L04') - .1) {
        const k = 7 * ramp(t, Lb('L03') - .1, Wd('L03', 5) + .3);
        key = `r|${k.toFixed(2)}`;
        if (dyn.scKey !== key) { dyn.scKey = key; recentScreen(dyn.ph.c, k); dyn.ph.tex.needsUpdate = true; }
      } else {
        const tap = ramp(t, Wd('L04', 2) + .05, Wd('L04', 2) + .3), calling = t > Wd('L04', 3) ? 1 : 0, pulse = (t * 1.2) % 1;
        key = `o|${tap.toFixed(2)}|${calling}|${calling ? pulse.toFixed(2) : 0}`;
        if (dyn.scKey !== key) { dyn.scKey = key; officeScreen(dyn.ph.c, tap, calling, pulse); dyn.ph.tex.needsUpdate = true; }
      }
      dyn.armP.set(-1, dyn.ph.g.localToWorld(V(-.055, -.11, .01)), { sag: .04, tint: [.9, .9, 1] });
    }
    const fisShot = t < Wd('L01', 2) - .1;
    const phoneShot = (t > Wd('L01', 2) - .1 && t < Lb('L02') - .05) || (t > Lb('L03') - .1 && t < Lb('L04') - .1) || (t > Wd('L04', 2) - .1 && t < Lb('L05') - .1);
    if (fisShot) look = { focus: f(FS), coc: 10, range: .12 };
    else if (phoneShot) look = { focus: f(PH), coc: 10, range: .12 };
    else look = { focus: f(V(AY.x, 1.4, AY.z)), coc: 6, range: .8 };
    Object.assign(look, { sat: 1.08, lift: [.085, .085, .13], bloom: .8, vignette: .28, contrast: 1.07 });
    look.tint = [1 + .05 * aft, 1 - .01 * aft, 1.02 - .08 * aft];
  } else {
    const Nn = cast.nihat, Aa = cast.ayca;
    // kapı: anahtar sesiyle açılır, Nihat içeri girince kapanır
    const open = ramp(t, Wd('L09', 3) - .1, Wd('L09', 4) + .2) * (1 - ramp(t, Lb('L10') + .3, Lb('L10') + .8));
    sets.an.pivot.rotation.y = open * 1.4; sets.an.doorLight.intensity = 1.2 * open;
    const inside = ramp(t, Wd('L09', 4) + .1, Lb('L10') + .5);
    const nVis0 = open > .25;
    const shoesOff = t > Wd('L13', 1);
    if (nVis0 || t > Lb('L10')) {
      Nn.show(); Nn.place(lerp(N_KAPI.x, N_IN.x, inside), 0, lerp(N_KAPI.z, N_IN.z, inside), cam, tint); Nn.castFrom(V(99.7, 2.2, -1.9));
      const tired = t < Lb('L11');
      const bend = ramp(t, Lb('L13') - .05, Wd('L13', 1)) * (1 - ramp(t, Wd('L13', 2), Wd('L13', 3)));
      let nEx = 'neutral', nLid = .45, nLk = -.5;
      if (t < Lb('L11')) { nEx = t < Wd('L10', 2) ? 'neutral' : 'smile'; nLid = .55; nLk = -.55; }
      else if (t < Lb('L12')) { nEx = 'neutral'; nLid = .2; nLk = -.6; }
      else if (t < Lb('L13')) { nEx = 'smug'; nLk = -.6; }
      else { nEx = 'smug'; nLk = .3; }
      Nn.draw({ expr: nEx, look: nLk, lookY: bend > .3 ? -.4 : 0, lid: nLid, blink: bl(9, A('L10'), A('L12'), A('L13')),
        mouth: talking('L10') || talking('L12') ? flap(env, t) : 0,
        armL: tired && t > Wd('L10', 1) ? [150, 75] : t > A('L12') && t < Le('L12') ? [55, 30] : [16, 20],
        armR: inside < 1 ? [55, 40] : t > A('L12') && t < Le('L12') ? [55, 30] : [14 + bend * 40, 8 + bend * 40],
        propR: inside < 1 ? 'keys' : undefined, lean: bend * 10 + (tired ? 3 : 0),
        bob: inside > 0 && inside < 1 ? Math.abs(Math.sin(t * 9)) * 6 : 0, lit: -1, shade: EVE, rim: { color: '#ffb870', a: .55 } });
    }
    if (shoesOff) {
      const Sh = dyn.sh; Sh.g.visible = true; Sh.g.position.copy(SH);
      const k = ramp(t, Wd('L13', 2) - .1, Le('L13'));
      Sh.pile.scale.set(.3 + .6 * k, .08 + .22 * k, .3 + .6 * k); Sh.spread.scale.setScalar(.2 + .8 * k);
      const m = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = V(1, 1, 1);
      for (let i = 0; i < Sh.N; i++) {
        const u = ((t - Wd('L13', 2)) * .9 + i / Sh.N) % 1, live = t > Wd('L13', 2) - .2 && t < Le('L13') + .6 && u > 0;
        const x = .12 + Math.sin(i * 7.3) * .03 + u * .02, z = .1 + Math.cos(i * 3.1) * .03 + u * .05, y = .12 * (1 - u * u);
        m.compose(V(x, live ? y : -1, z), q, sc.setScalar(live ? 1 : 0)); Sh.grains.setMatrixAt(i, m);
      }
      Sh.grains.instanceMatrix.needsUpdate = true;
    }
    // Ayça: aynanın önünde, kollar kavuşuk -> konuşur -> ayakkabılara bakar
    Aa.show(); Aa.place(AY_AN.x, 0, AY_AN.z, cam, tint); Aa.castFrom(V(99.7, 2.2, -1.9));
    let ex = 'focused', lk = .7, lid = .25, brow = 0, lookY = 0;
    if (t < Lb('L10')) { ex = 'neutral'; lk = .75; lid = .2; }
    else if (t < Lb('L11')) { ex = 'focused'; lk = .7; lid = .35; }
    else if (t < Lb('L12')) { ex = 'angry'; lk = .7; lid = .3; brow = .15; }
    else if (t < Lb('L13')) { ex = 'focused'; lk = .7; lid = .35; }
    else if (t < Lb('L14')) { ex = t < Wd('L13', 4) ? 'focused' : 'surprised'; lk = .6; lookY = -.45; lid = 0; brow = .3; }
    else { ex = 'worried'; lk = .3; lookY = -.2; lid = .1; brow = .35; }
    Aa.draw({ expr: ex, look: lk, lookY, lid, brow, gazeX: lk * 1.1, blink: bl(10, A('L10'), A('L12'), A('L14')),
      mouth: talking('L11') ? flap(env, t) : 0, sweat: t > Wd('L13', 5) ? 1 : 0,
      armL: t < Lb('L13') ? [60, 120] : [16, 14], armR: t < Lb('L13') ? [60, 120] : [16, 14],
      lit: 1, shade: EVE, rim: { color: '#ffb870', a: .5 } });
    const onN = (t > Lb('L10') - .1 && t < Lb('L11') - .1) || (t > Lb('L12') - .1 && t < Lb('L13') - .1);
    const shoeShot = t > Wd('L13', 2) - .15 && t < Lb('L14') - .15;
    if (shoeShot) look = { focus: f(SH), coc: 9, range: .25 };
    else if (onN) look = { focus: f(V(N_IN.x, 1.5, N_IN.z)), coc: 6, range: .8 };
    else if (t < Lb('L10') - .1 || (t > Lb('L13') - .1 && t < Wd('L13', 2))) look = { focus: f(V(100.2, 1.3, -1.6)), coc: 3, range: 2.4 };
    else look = { focus: f(V(AY_AN.x, 1.4, AY_AN.z)), coc: 6, range: .8 };
    Object.assign(look, { sat: 1.1, lift: [.09, .08, .12], bloom: .6, vignette: .3, contrast: 1.06 });
    look.tint = GRADE.an;
  }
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
    g.globalAlpha = q; g.font = `800 ${50 * k}px Poppins, sans-serif`; g.fillStyle = '#ffffff';
    const parts = BOLUM.soru.split(': ');
    g.fillText(parts[0] + ':', W / 2, H * .58); g.fillText(parts[1], W / 2, H * .58 + 66 * k);
    g.font = `700 ${34 * k}px Poppins, sans-serif`; g.fillStyle = '#ffd27a'; g.fillText('YORUMLARA YAZ ↓', W / 2, H * .58 + 150 * k);
    g.restore();
  }
}
