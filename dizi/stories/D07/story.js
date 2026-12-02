// Çapkın Nihat · Bölüm 7 · "Altın Bilezik"
// Setler: ANTRE (x≈100, AKŞAM/GECE: D06'daki gibi kapı yanındaki aplik ana ışık), SALON (x≈200, CUMA AKŞAMI: pencerede gece,
// masada mumlar = görünen ana ışık, abajur sıcak dolgu, pencereden soğuk ay ışığı). ev.js değişmedi; akşam ayarları burada.
// Her şey satır saatlerine bağlı: Lb('L05') = satırın başı, Wd('L05', 3) = o satırın 4. kelimesinin başı (voice/words.json).
// İç ses satırlarında ağız oynamaz; yalnızca yüksek sesle konuşanın ağzı oynar (Nihat L08, L12; Ayça L11).
import * as THREE from 'three';
import { Toon, Arm3D, flap, blinkAt } from '/engine/src/toon.js';
import { CamPath, smoother } from '/engine/src/camera.js';
import { flat, painted, D } from '/engine/src/paint.js';
import { glow } from '/engine/src/fx.js';
import { LOOK as KADRO } from '/lib/kadro.js';
import { antre, salonPencere, SP, V, HDR, texOf, shadows, keySpot } from '/lib/ev.js';

export const NAME = 'capkin-nihat-07';
export const FPS = 30;
export let DUR = 50;
export const CUES = [];
export const LOOK = KADRO;
export const BOLUM = { no: 7, ad: 'Altın Bilezik', soru: 'Sence bilezik kimin: Selin mi, Kaan mı?', sonraki: '8. BÖLÜM YARIN 20.00' };

const S = smoother;
const ramp = (t, a, b) => S((t - a) / (b - a));
const lerp = (a, b, k) => a + (b - a) * k;
let C, LINES, WORDS, cast = {}, sets = {}, dyn = {};
const Lb = id => LINES.find(l => l.id === id).start;
const Le = id => LINES.find(l => l.id === id).end;
const Wd = (id, n) => WORDS.filter(w => w.line === id)[n].start;
const END = 3.2;

// antre
const AYA = V(99.3, 0, -.9);                             // Ayça aynanın önünde
const CEKET = V(99.69, 1.2, -.6);                        // ceket yakasından sağ elde
const R = V(98.99, 1.2, -.12);                           // kutu sol elde, okunurken (yakın plan noktası)
// salon
const AYS = V(199.55, 0, -1.0), NIS = V(200.8, 0, -1.15), N_GIR = V(201.95, 0, -1.3);
const MASA = V(200.15, 0, -1.85);
const BAG = V(200.36, 1.1, -.72);                        // Nihat paketi uzatır (sapların üstü)
const ESARP = V(199.6, 1.12, -.62);                       // eşarbın üst kenarı (iki elde)

// ---------------------------------------------------------------- kamera
function cameraPath() {
  const k = [];
  const key = (t, pos, look, fov, move = 'glide', dur = .6, extra = {}) => k.push({ t, pos, look, fov, move, dur, ...extra });
  // kanca: ceketin cebi (kutu ucu görünür) -> Ayça ceketi asarken -> kutu yakın
  key(0, [99.87, 1.14, .15], [99.76, 1.02, -.6], 34, 'cut', 0, { creep: .12, drift: .02 });
  key(Wd('L01', 3) - .1, [99.65, 1.5, 1.45], [99.4, 1.3, -.9], 41, 'whip', .3, { creep: .1, drift: .03 });
  key(Lb('L02') - .1, [R.x + .06, R.y + .1, R.z + .52], [R.x, R.y + .02, R.z], 26, 'whip', .28, { creep: .08, drift: .01 });
  key(Lb('L03') - .05, [R.x + .03, R.y + .1, R.z + .44], [R.x, R.y + .03, R.z], 25, 'glide', .6, { creep: .08, drift: .01 });
  // Ayça'nın yüzü: yıldönümü -> gülümser
  key(Lb('L04') - .1, [99.6, 1.5, 1.35], [99.35, 1.38, -.9], 38, 'whip', .3, { creep: .1, drift: .03 });
  key(Lb('L05') - .05, [99.48, 1.48, 1.2], [99.33, 1.4, -.9], 36, 'glide', .9, { creep: .08, drift: .02 });
  // kutu cebe geri: orta plan
  key(Lb('L06') - .1, [99.15, 1.55, 1.75], [99.45, 1.2, -.8], 44, 'whip', .3, { creep: .1, drift: .03 });
  // SALON, Cuma akşamı (sert kesme): masa, mumlar
  key(Lb('L07') - .1, [199.35, 1.55, 1.85], [200.0, 1.05, -1.6], 45, 'cut', 0, { creep: .1, drift: .03 });
  key(Lb('L08') - .25, [200.75, 1.72, 1.55], [200.85, 1.52, -1.15], 39, 'whip', .3, { creep: .1, drift: .03 });
  // paket yakın
  key(Lb('L09') - .1, [BAG.x + .12, BAG.y + .12, BAG.z + 1.0], [BAG.x, BAG.y - .14, BAG.z], 30, 'whip', .28, { creep: .08, drift: .015 });
  // eşarp: Ayça iki elinde tutar
  key(Lb('L10') - .1, [199.85, 1.45, 1.45], [199.62, 1.22, -.9], 40, 'whip', .3, { creep: .1, drift: .03 });
  key(Lb('L11') - .1, [199.78, 1.5, 1.3], [199.58, 1.36, -1.0], 38, 'whip', .28, { creep: .1, drift: .03 });
  key(Lb('L12') - .1, [200.6, 1.72, 1.45], [200.82, 1.55, -1.15], 39, 'whip', .28, { creep: .1, drift: .03 });
  // ANTRE, gece (sert kesme): boş cep
  key(Lb('L13') - .1, [99.88, 1.12, .12], [99.77, 1.0, -.6], 32, 'cut', 0, { creep: .1, drift: .015 });
  // son: Ayça'nın yüzü
  key(Lb('L14') - .15, [99.6, 1.5, 1.3], [99.3, 1.4, -.9], 37, 'whip', .3, { creep: .08, drift: .02 });
  key(Le('L14') + .3, [99.5, 1.48, 1.1], [99.3, 1.42, -.9], 35, 'glide', 1.6, { creep: .06, drift: .02 });
  return new CamPath(k, { fps: FPS });
}

// ---------------------------------------------------------------- nesneler
// lacivert ceket (D05'teki ceket): yakalar, düğmeler, sağ göğüs cebi
function jacketTex() {
  const c = document.createElement('canvas'); c.width = 460; c.height = 600; const g = c.getContext('2d');
  const ink = D('#2a1a2c'), base = D('#34457a'), dark = D('#24305a');
  g.lineJoin = 'round'; g.lineWidth = 9; g.strokeStyle = ink;
  const body = () => { g.beginPath(); g.moveTo(140, 40); g.lineTo(320, 40); g.lineTo(440, 130); g.lineTo(410, 360); g.lineTo(360, 340);
    g.lineTo(372, 580); g.lineTo(88, 580); g.lineTo(100, 340); g.lineTo(50, 360); g.lineTo(20, 130); g.closePath(); };
  body(); g.fillStyle = base; g.fill(); g.stroke();
  g.save(); body(); g.clip(); g.strokeStyle = dark; g.lineWidth = 7;
  for (const x of [150, 310]) { g.beginPath(); g.moveTo(x, 350); g.quadraticCurveTo(x + 15, 460, x - 8, 580); g.stroke(); }
  g.fillStyle = D('#2c3a6a'); for (let i = 0; i < 40; i++) g.fillRect(100 + (i * 37) % 270, 120 + (i * 61) % 440, 3, 14);
  g.restore();
  g.strokeStyle = ink; g.lineWidth = 6; g.beginPath(); g.moveTo(230, 230); g.lineTo(230, 580); g.stroke();
  g.fillStyle = D('#f2e6d0'); g.beginPath(); g.moveTo(190, 42); g.lineTo(230, 230); g.lineTo(270, 42); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = D('#2a3a6e'); g.lineWidth = 8;
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(230, 240); g.lineTo(230 + s * 48, 40); g.lineTo(230 + s * 110, 70); g.lineTo(230 + s * 70, 150); g.lineTo(230 + s * 92, 176); g.closePath(); g.fill(); g.stroke(); }
  g.fillStyle = D('#d8c890'); for (const y of [330, 420]) { g.beginPath(); g.arc(245, y, 10, 0, 6.29); g.fill(); g.stroke(); }
  g.fillStyle = dark; g.fillRect(292, 196, 92, 18); g.strokeRect(292, 196, 92, 18);
  for (const x of [110, 270]) { g.fillRect(x, 440, 90, 18); g.strokeRect(x, 440, 90, 18); }
  return texOf(c);
}
const JW = .46, JH = .6, JY = -.27;
const POCKET = V((338 / 460 - .5) * JW, JY + (.5 - 205 / 600) * JH, .012);   // cebin ağzı (grup yerelinde)
function liningTex() {                                   // cebin astarı (ters dönmüş, boş)
  const c = document.createElement('canvas'); c.width = 200; c.height = 180; const g = c.getContext('2d');
  g.lineJoin = 'round'; g.lineWidth = 8; g.strokeStyle = D('#4a3a4a'); g.fillStyle = D('#ece4f0');
  g.beginPath(); g.moveTo(14, 8); g.lineTo(186, 8); g.quadraticCurveTo(196, 120, 150, 168); g.quadraticCurveTo(100, 178, 50, 168); g.quadraticCurveTo(4, 120, 14, 8); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = D('#b8a8c0'); g.lineWidth = 5; for (const x of [70, 130]) { g.beginPath(); g.moveTo(x, 30); g.quadraticCurveTo(x + 6, 100, x - 4, 150); g.stroke(); }
  return texOf(c);
}
function makeJacket(scene) {
  const g = new THREE.Group(); scene.add(g);
  const geo = new THREE.PlaneGeometry(JW, JH, 10, 12);
  const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 12) * .01 + Math.sin(p.getY(i) * 8) * .01);
  geo.computeVertexNormals();
  const mat = new THREE.MeshBasicMaterial({ map: jacketTex(), color: HDR(.86, .82, .86), transparent: true, alphaTest: .3, side: THREE.DoubleSide });
  const m = new THREE.Mesh(geo, mat); m.position.y = JY; m.layers.set(1); g.add(m);
  // cebin önü (kutunun önünde): kutu cepteyken yalnız üstü görünür
  const pf = new THREE.Mesh(new THREE.PlaneGeometry(.1, .2), new THREE.MeshBasicMaterial({ color: HDR(.07, .1, .24) }));
  pf.position.set(POCKET.x, POCKET.y - .1, .05); pf.layers.set(1); g.add(pf);
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(.1, .012), new THREE.MeshBasicMaterial({ color: HDR(.1, .13, .27) }));
  pl.position.set(POCKET.x, POCKET.y, .051); pl.layers.set(1); g.add(pl);
  const lin = new THREE.Mesh(new THREE.PlaneGeometry(.085, .075), new THREE.MeshBasicMaterial({ map: liningTex(), color: HDR(.95, .92, .96), transparent: true, alphaTest: .3 }));
  lin.geometry.translate(0, -.0375, 0); lin.position.set(POCKET.x, POCKET.y + .004, .056); lin.layers.set(1); lin.visible = false; g.add(lin);
  return { g, mat, lin };
}
// kırmızı kadife kutu: menteşeli kapak, içinde krem yastık ve burgulu altın bilezik
class Helix extends THREE.Curve {
  constructor(r, a, n, ph) { super(); this.r = r; this.a = a; this.n = n; this.ph = ph; }
  getPoint(u, out = new THREE.Vector3()) {
    const th = u * Math.PI * 2, w = th * this.n + this.ph, rr = this.r + Math.cos(w) * this.a;
    return out.set(Math.cos(th) * rr, Math.sin(w) * this.a, Math.sin(th) * rr);
  }
}
const BW = .074, BH = .036, BD = .056;
function makeBox(scene) {
  const g = new THREE.Group(); scene.add(g);
  const vel = flat('#c41c34', { emissive: new THREE.Color('#2a0408') }), velD = flat('#7a1020');
  const base = new THREE.Mesh(new THREE.BoxGeometry(BW, BH, BD), vel); base.position.y = BH / 2; g.add(base);
  const seam = new THREE.Mesh(new THREE.BoxGeometry(BW + .002, .004, BD + .002), velD); seam.position.y = BH - .002; g.add(seam);
  const cushion = new THREE.Mesh(new THREE.BoxGeometry(BW - .01, .006, BD - .01), flat('#f2e6cc')); cushion.position.y = BH + .001; g.add(cushion);
  const slot = new THREE.Mesh(new THREE.BoxGeometry(BW - .02, .004, .008), flat('#c8b490')); slot.position.set(0, BH + .004, .004); g.add(slot);
  // bilezik: iki tel, birbirine sarılı (burgulu)
  const gold = flat('#f0c050', { emissive: new THREE.Color('#5a3a08') });
  const br = new THREE.Group(); br.position.set(0, BH + .016, .002); br.rotation.x = -1.15; g.add(br);
  for (const ph of [0, Math.PI]) br.add(new THREE.Mesh(new THREE.TubeGeometry(new Helix(.022, .0022, 14, ph), 160, .0019, 6, true), gold));
  const lidP = new THREE.Group(); lidP.position.set(0, BH, -BD / 2); g.add(lidP);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(BW + .003, .02, BD + .003), vel); lid.position.set(0, .01, BD / 2); lidP.add(lid);
  const lidIn = new THREE.Mesh(new THREE.BoxGeometry(BW - .008, .002, BD - .008), flat('#f6ecd6')); lidIn.position.set(0, -.0005, BD / 2); lidP.add(lidIn);
  const spark = glow(scene, [0, 0, 0], '#fff2c0', .05, 0);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  g.visible = false;
  return { g, lidP, br, spark };
}
// hediye paketi: pembe-mor karton çanta, kurdele, sapları, üstünden tül kâğıt
function makeBag(scene) {
  const g = new THREE.Group(); scene.add(g);
  const c = document.createElement('canvas'); c.width = 256; c.height = 300; const q = c.getContext('2d');
  q.fillStyle = D('#c04a86'); q.fillRect(0, 0, 256, 300);
  q.fillStyle = D('#d86aa2'); for (let y = 20; y < 300; y += 46) for (let x = (y / 46 % 2) * 24; x < 256; x += 48) { q.beginPath(); q.arc(x, y, 9, 0, 6.29); q.fill(); }
  q.fillStyle = D('#f0c050'); q.fillRect(0, 150, 256, 22);
  q.strokeStyle = D('#a87820'); q.lineWidth = 3; q.strokeRect(-2, 150, 260, 22);
  const tex = texOf(c);
  const body = new THREE.Mesh(new THREE.BoxGeometry(.22, .25, .1), painted(tex)); body.position.y = -.235; g.add(body);
  const bow = new THREE.Mesh(new THREE.TorusGeometry(.022, .008, 8, 16), flat('#f0c050')); bow.position.set(-.05, -.225, .055); g.add(bow);
  const bow2 = bow.clone(); bow2.position.x = -.022; g.add(bow2);
  for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.TorusGeometry(.04, .005, 6, 16, Math.PI), flat('#7a2a5a')); h.position.set(s * .05, -.11, 0); g.add(h); }
  for (let i = 0; i < 4; i++) { const t = new THREE.Mesh(new THREE.ConeGeometry(.03, .08, 4), flat(i % 2 ? '#f4eef8' : '#dcc8f0')); t.position.set(-.06 + i * .04, -.09, (i % 2) * .02 - .01); t.rotation.z = (i - 1.5) * .25; g.add(t); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  g.visible = false;
  return { g };
}
// lila eşarp: kenarı püsküllü, ince desenli; üst kenarı iki elde
function makeScarf(scene) {
  const c = document.createElement('canvas'); c.width = 400; c.height = 360; const q = c.getContext('2d');
  q.fillStyle = D('#b49ad6'); q.fillRect(0, 0, 400, 330);
  q.fillStyle = D('#9a7cc4'); for (let y = 30; y < 320; y += 60) for (let x = (y / 60 % 2) * 40 + 20; x < 400; x += 80) { q.beginPath(); q.ellipse(x, y, 16, 24, .5, 0, 6.29); q.fill(); }
  q.fillStyle = D('#e8dcf6'); for (let y = 30; y < 320; y += 60) for (let x = (y / 60 % 2) * 40 + 20; x < 400; x += 80) { q.beginPath(); q.arc(x + 3, y - 4, 5, 0, 6.29); q.fill(); }
  q.strokeStyle = D('#8a6ab4'); q.lineWidth = 8; q.strokeRect(10, 6, 380, 318);
  q.strokeStyle = D('#b49ad6'); q.lineWidth = 5; for (let x = 8; x < 400; x += 14) { q.beginPath(); q.moveTo(x, 328); q.lineTo(x + 2, 358); q.stroke(); }   // püskül
  const tex = texOf(c);
  const geo = new THREE.PlaneGeometry(.5, .45, 14, 10); geo.translate(0, -.225, 0);
  const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 24) * .012 * (-p.getY(i) / .45 + .3));
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, color: HDR(.9, .84, .9), side: THREE.DoubleSide, transparent: true, alphaTest: .4 }));
  m.layers.set(1); scene.add(m); m.visible = false;
  return { m };
}
// salon akşam: yuvarlak masa (örtü), iki mum, tabaklar, vazoda gül; pencerede gece
function nightTex() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 540; const q = c.getContext('2d');
  const gr = q.createLinearGradient(0, 0, 0, 540); gr.addColorStop(0, D('#141a3e')); gr.addColorStop(.7, D('#2a2a5a')); gr.addColorStop(1, D('#4a3a6a')); q.fillStyle = gr; q.fillRect(0, 0, 512, 540);
  q.fillStyle = D('#f4f0d8'); q.beginPath(); q.arc(380, 110, 34, 0, 6.29); q.fill();
  q.fillStyle = D('#ffffff', .6); for (let i = 0; i < 40; i++) q.fillRect((i * 97) % 512, (i * 53) % 260, 3, 3);
  let r = 7; const Rn = () => ((r = (r * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let b = 0; b < 9; b++) { const x = b * 58 - 10, w = 50 + Rn() * 20, h = 90 + Rn() * 140; q.fillStyle = D('#1e1a3a'); q.fillRect(x, 540 - h, w, h);
    for (let y = 540 - h + 12; y < 530; y += 22) for (let xx = x + 8; xx < x + w - 10; xx += 16) if (Rn() > .55) { q.fillStyle = D(Rn() > .5 ? '#ffc870' : '#ffe0a0'); q.fillRect(xx, y, 8, 10); } }
  return texOf(c);
}
function makeTable(scene, L) {
  const g = new THREE.Group(); g.position.copy(MASA); scene.add(g);
  const cloth = flat('#f4eee6');
  const top = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, .03, 40), cloth); top.position.y = .73; g.add(top);
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(.425, .45, .26, 40, 1, true), flat('#e8ded2', { side: THREE.DoubleSide })); skirt.position.y = .6; g.add(skirt);
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(.04, .06, .47, 12), flat('#6a4632')); leg.position.y = .24; g.add(leg);
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(.22, .24, .03, 24), flat('#6a4632')); foot.position.y = .015; g.add(foot);
  for (const [x, z] of [[-.2, .18], [.2, .18]]) {
    const pl = new THREE.Mesh(new THREE.CylinderGeometry(.11, .08, .018, 28), flat('#fbf8f2')); pl.position.set(x, .755, z); g.add(pl);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(.1, .006, 6, 28), flat('#3a6aa8')); rim.rotation.x = Math.PI / 2; rim.position.set(x, .765, z); g.add(rim);
  }
  const vase = new THREE.Mesh(new THREE.CylinderGeometry(.03, .045, .16, 16), flat('#6aa8c8')); vase.position.set(0, .825, -.12); g.add(vase);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(.005, .005, .14, 6), flat('#3a7a4a')); stem.position.set(0, .96, -.12); g.add(stem);
  const rose = new THREE.Mesh(new THREE.SphereGeometry(.035, 14, 10), flat('#c8202e')); rose.scale.y = .8; rose.position.set(0, 1.04, -.12); g.add(rose);
  const flames = [];
  for (const x of [-.16, .16]) {
    const hold = new THREE.Mesh(new THREE.CylinderGeometry(.035, .04, .025, 16), flat('#d8b44a')); hold.position.set(x, .757, -.06); g.add(hold);
    const cnd = new THREE.Mesh(new THREE.CylinderGeometry(.017, .017, .2, 14), flat('#f6eedc')); cnd.position.set(x, .87, -.06); g.add(cnd);
    const fl = new THREE.Mesh(new THREE.SphereGeometry(.011, 10, 8), new THREE.MeshBasicMaterial({ color: HDR(2.0, 1.5, .7) })); fl.scale.set(1, 2.2, 1); fl.position.set(x, .995, -.06); fl.userData.noShadow = true; g.add(fl);
    const halo = glow(scene, [MASA.x + x, 1.0, MASA.z - .06], '#ffb060', .2, 0);
    flames.push({ fl, halo });
  }
  g.traverse(o => { if (o.isMesh && !o.userData.noShadow && o.material.isMeshLambertMaterial) { o.castShadow = true; o.receiveShadow = true; } });
  const light = new THREE.PointLight('#ffb468', 0, 0, 1.5); light.position.set(MASA.x, 1.12, MASA.z + .05); light.castShadow = true;
  light.shadow.mapSize.set(1024, 1024); light.shadow.bias = -.002; light.shadow.radius = 4; L.add(light);
  return { g, flames, light };
}

// ---------------------------------------------------------------- kurulum
export async function setup(ctx) {
  C = ctx; WORDS = ctx.words; LINES = ctx.lines;
  DUR = +(LINES[LINES.length - 1].end + 1.2 + END).toFixed(2);
  const scene = ctx.scene; scene.background = new THREE.Color('#1c1830');
  try { await document.fonts.load('600 40px Poppins'); await document.fonts.load('800 40px Poppins'); } catch (e) { /* yedek */ }
  // salon, akşam: güneş yok; pencereden soğuk ay ışığı, sıcak abajur, masada mumlar
  sets.sp = salonPencere(scene);
  sets.sp.L.traverse(o => {
    if (o.isSpotLight) { o.color.set('#7f90e0'); o.intensity = 1.3; }
    if (o.isHemisphereLight) { o.intensity = .75; o.color.set('#8a90d0'); o.groundColor.set('#4a3a4a'); }
  });
  { const nt = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.8), new THREE.MeshBasicMaterial({ map: nightTex(), color: HDR(1, 1, 1.05) })); nt.position.set(201.2, 1.55, -2.5); sets.sp.g.add(nt); }
  { const fl = new THREE.PointLight('#ffd6b0', .7, 0, 1.4); fl.position.set(199.9, 1.8, .8); sets.sp.L.add(fl); }
  dyn.table = makeTable(sets.sp.g, sets.sp.L);
  // antre akşam (D06 gibi): güneş kapalı; kapının solunda görünen sıcak aplik (ana ışık), merdiven boşluğundan soğuk dolgu
  sets.an = antre(scene);
  sets.an.sun.intensity = 0;
  sets.an.L.traverse(o => { if (o.isHemisphereLight) { sets.an.hemi = o; o.intensity = 1.0; o.color.set('#a8b4e8'); o.groundColor.set('#4a3a4a'); } });
  sets.an.g.traverse(o => { if (o.isMesh && Math.abs(o.position.x - 104.0) < .01) o.material = flat('#5a5070'); });
  {
    const g = sets.an.g, A = V(99.65, 1.86, -2.3);
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .03, 16), flat('#c9a24a')); plate.rotation.x = Math.PI / 2; plate.position.set(A.x, A.y, -2.37); g.add(plate);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .14, 8), flat('#c9a24a')); arm.rotation.x = Math.PI / 2; arm.position.set(A.x, A.y, -2.3); g.add(arm);
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(.07, .12, .16, 20, 1, true), new THREE.MeshBasicMaterial({ color: HDR(1.5, 1.05, .6), side: THREE.DoubleSide })); shade.position.set(A.x, A.y + .02, -2.22); g.add(shade);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(.035, 12, 8), new THREE.MeshBasicMaterial({ color: HDR(2.2, 1.7, 1.0) })); bulb.position.set(A.x, A.y - .03, -2.22); g.add(bulb);
    const key = keySpot('#ffc890', 2.0, [A.x + .05, A.y + .25, -1.95], [99.6, .3, -.4], 60 * Math.PI / 180, { penumbra: .7, decay: 0 }); sets.an.L.add(key); sets.an.L.add(key.target); sets.an.key = key;
    const glw = new THREE.PointLight('#ffb870', .5, 3.0, 1.6); glw.position.set(A.x, A.y, -2.05); sets.an.L.add(glw);
    const wall = new THREE.PointLight('#ffc888', .35, 1.2, 2); wall.position.set(A.x, A.y + .1, -2.25); sets.an.L.add(wall);
    const near = new THREE.PointLight('#ffd8b0', .5, 0, 1.6); near.position.set(99.2, 1.6, .6); sets.an.L.add(near);   // elde tutulanlar için yumuşak ön dolgu
    const boxFill = new THREE.PointLight('#ffd0a0', 1.0, 1.2, 1.5); boxFill.position.set(R.x + .25, R.y + .3, R.z + .35); sets.an.L.add(boxFill);
  }
  sets.an.outside.material.color = HDR(.8, .9, 1.25);
  cast.ayca = new Toon(LOOK.ayca, scene);                                  // evde: yeşil hırka
  cast.nihat = new Toon({ ...LOOK.nihat }, scene);
  dyn.armP = new Arm3D(scene, cast.ayca); dyn.armS = new Arm3D(scene, cast.ayca); dyn.armN = new Arm3D(scene, cast.nihat);
  dyn.jacket = makeJacket(scene); dyn.box = makeBox(scene); dyn.bag = makeBag(scene); dyn.scarf = makeScarf(scene);
  dyn.cam = cameraPath();
  const cue = (t, type, extra = {}) => CUES.push({ t: +t.toFixed(3), type, ...extra });
  cue(0, 'gece', { dur: DUR - END });
  cue(.15, 'kumas'); cue(Wd('L01', 3) - .1, 'whoosh'); cue(Wd('L01', 5), 'vurgu');
  cue(Lb('L02') - .1, 'whoosh'); cue(Wd('L03', 0) + .05, 'klik'); cue(Wd('L03', 2) - .05, 'bildirim');
  cue(Lb('L04') - .1, 'whoosh'); cue(Wd('L05', 5) - .05, 'klik');
  cue(Lb('L06') - .1, 'whoosh'); cue(Wd('L06', 1), 'kumas');
  cue(Wd('L07', 3), 'klik'); cue(Wd('L07', 3) + .35, 'klik');
  cue(Lb('L08') - .25, 'whoosh'); cue(Lb('L09') - .1, 'whoosh'); cue(Wd('L09', 1), 'kumas');
  cue(Lb('L10') - .1, 'whoosh'); cue(Wd('L10', 2), 'kumas'); cue(Lb('L11') - .1, 'whoosh'); cue(Lb('L12') - .1, 'whoosh');
  cue(Wd('L13', 2), 'kumas'); cue(Wd('L13', 5) - .05, 'vurgu'); cue(Wd('L13', 5) + .2, 'kalp', { dur: Le('L14') - Wd('L13', 5) });
  cue(Lb('L14') - .15, 'whoosh'); cue(Le('L14') + .3, 'vurgu'); cue(DUR - END, 'son', { dur: END });
}

// ---------------------------------------------------------------- her kare
const EVE = '#d8c8e0';
const GRADE = { sp: [1.04, .98, .97], an: [1.04, .97, .96] };
export function frame(t, ctx) {
  const { cam, env } = ctx;
  const cp = dyn.cam.apply(cam, t);
  const where = cam.position.x < 150 ? 'an' : 'sp';
  for (const k of ['sp', 'an']) { sets[k].g.visible = k === where; sets[k].L.visible = k === where; }
  for (const c of Object.values(cast)) c.hide();
  dyn.armP.hide(); dyn.armS.hide(); dyn.armN.hide();
  dyn.jacket.g.visible = false; dyn.box.g.visible = false; dyn.box.spark.visible = false; dyn.bag.g.visible = false; dyn.scarf.m.visible = false;
  for (const f of dyn.table.flames) f.halo.visible = false;
  const tint = [.98, .98, 1];
  const A = id => Lb(id) - 2 / FPS;
  const talking = id => t > Lb(id) - .02 && t < Le(id) + .05;
  const bl = (seed, ...sw) => blinkAt(t, seed, sw, FPS);
  const f = p => cam.position.distanceTo(p);
  let look;

  if (where === 'an') {
    const Aa = cast.ayca, late = t > Lb('L07');          // late: gece, boş cep
    sets.an.hemi.intensity = late ? .85 : 1.0; sets.an.key.intensity = late ? 1.7 : 2.0;
    Aa.show(); Aa.place(AYA.x, 0, AYA.z, cam, tint); Aa.castFrom(V(99.7, 2.2, -1.9));
    // ceket: sağ elde, yakasından; cebi ağır (biraz yana sarkar)
    const J = dyn.jacket.g; J.visible = true;
    J.position.copy(CEKET); J.rotation.set(-.05, -.15, (late ? .03 : -.06) + Math.sin(t * 1.6) * .02);
    J.updateMatrixWorld();
    const pocket = J.localToWorld(POCKET.clone());
    dyn.armS.set(1, J.localToWorld(V(.09, -.02, .01)), { sag: .05, tint });
    let ex = 'focused', lk = .5, lid = .2, brow = 0, lookY = -.1, sweat = 0, noL = false;
    if (!late) {
      // kutu: cepte (üstü görünür) -> sol el çeker -> okuma noktası; açılır, kapanır; cebe geri
      const B = dyn.box; B.g.visible = true;
      const inP = pocket.clone().add(V(0, -.018, .022));
      const pull = ramp(t, Le('L01') - .35, Lb('L02') + .05) * (1 - ramp(t, Wd('L06', 1) - .2, Wd('L06', 3)));
      B.g.position.copy(inP).lerp(R, pull);
      B.g.rotation.set(lerp(-Math.PI / 2 + .1, .55, pull), lerp(-.15, .1, pull), lerp(.05, -.06, pull));
      const open = ramp(t, Wd('L03', 0) - .1, Wd('L03', 1)) * (1 - ramp(t, Wd('L05', 5) - .15, Wd('L05', 5) + .2));
      B.lidP.rotation.x = -1.95 * open;
      B.br.visible = open > .05;
      B.g.updateMatrixWorld();
      const sp = ramp(t, Wd('L03', 2) - .1, Wd('L03', 2) + .2) * (1 - ramp(t, Wd('L03', 3) + .3, Wd('L03', 4) + .3));
      if (sp > .01) { B.spark.visible = true; B.spark.position.copy(B.g.localToWorld(V(.014, BH + .03, .012))); B.spark.material.opacity = sp; B.spark.scale.setScalar(.035 + .02 * Math.sin(t * 20)); }
      const reach = ramp(t, Wd('L01', 5) - .2, Le('L01') - .3) * (1 - ramp(t, Wd('L06', 3), Wd('L06', 4) + .2));
      if (reach > .02) {
        noL = true;
        const grip = B.g.localToWorld(V(-BW / 2 - .006, BH * .45, 0));
        dyn.armP.set(-1, Aa.toWorld(-150, 620).lerp(grip, reach), { sag: .04, tint: [.92, .92, 1] });
      }
      if (t < Lb('L02')) { ex = t < Wd('L01', 5) ? 'neutral' : 'focused'; lk = .55; lid = .25; lookY = -.25; }
      else if (t < Lb('L04')) { ex = t < Wd('L03', 2) ? 'focused' : 'surprised'; lk = -.35; lid = .2; brow = .2; lookY = -.25; }
      else if (t < Lb('L05')) { ex = t < Wd('L04', 2) ? 'surprised' : 'smile'; lk = .15; lid = .1; lookY = -.05; }
      else if (t < Lb('L06')) { ex = 'smile'; lk = -.3; lid = .25; lookY = -.2; }
      else { ex = t < Wd('L06', 4) ? 'smile' : 'neutral'; lk = .55; lid = .3; lookY = -.15; }
    } else {
      // gece: sol el cebe girer, astar ters döner: boş
      const reach = ramp(t, Wd('L13', 1), Wd('L13', 2) + .1) * (1 - ramp(t, Wd('L13', 5) + .1, Wd('L13', 5) + .6));
      const L = dyn.jacket.lin, out = ramp(t, Wd('L13', 5) - .2, Wd('L13', 5) + .2);
      L.visible = out > .02; L.scale.set(1, Math.max(.05, out), 1);
      if (reach > .02) { noL = true; dyn.armP.set(-1, Aa.toWorld(-150, 620).lerp(pocket.clone().add(V(-.01, -.035, .07)), reach), { sag: .04, tint: [.92, .92, 1] }); }
      if (t < Lb('L14')) { ex = t < Wd('L13', 5) ? 'focused' : 'surprised'; lk = .45; lid = t < Wd('L13', 5) ? .3 : 0; brow = .3; lookY = -.25; }
      else { ex = 'worried'; lk = .2; lookY = -.1; lid = .1; brow = .35; sweat = t > Wd('L14', 2) ? 1 : 0; }
    }
    Aa.draw({ expr: ex, look: lk, lookY, lid, brow, gazeX: lk * 1.1, sweat,
      blink: bl(7, A('L02'), A('L04'), A('L05'), A('L06'), A('L14')),
      noArmR: true, noArmL: noL, armL: [14, 10], lit: 1, shade: EVE, rim: { color: '#ffb870', a: .5 } });
    const boxShot = t > Lb('L02') - .1 && t < Lb('L04') - .1;
    const pocketShot = t < Wd('L01', 3) - .1 || (t > Lb('L13') - .1 && t < Lb('L14') - .15);
    if (pocketShot) look = { focus: f(pocket), coc: 8, range: .3 };
    else if (boxShot) look = { focus: f(R), coc: 10, range: .12 };
    else look = { focus: f(V(AYA.x, 1.4, AYA.z)), coc: 6, range: .8 };
    Object.assign(look, { sat: 1.1, lift: [.09, .08, .12], bloom: .7, vignette: .3, contrast: 1.06 });
    look.tint = GRADE.an;
  } else {
    const Nn = cast.nihat, Aa = cast.ayca, T = dyn.table;
    // mumlar: L07'de yakılır
    let lit = 0;
    T.flames.forEach((fl, i) => {
      const on = ramp(t, Wd('L07', 3) + i * .35, Wd('L07', 3) + i * .35 + .25); lit += on / 2;
      const fk = 1 + Math.sin(t * 13 + i * 2) * .08 + Math.sin(t * 29 + i) * .05;
      fl.fl.visible = on > .02; fl.fl.scale.set(on, 2.2 * on * fk, on);
      fl.halo.visible = on > .02; fl.halo.material.opacity = .45 * on; fl.halo.scale.setScalar(.18 * fk);
    });
    T.light.intensity = 1.5 * lit * (1 + Math.sin(t * 11) * .04);
    // Nihat: L08 başında sağdan girer, paketi uzatır (L08 sonu - L09), sonra bırakır
    const enter = ramp(t, Lb('L08') - .55, Wd('L08', 1));
    const offer = ramp(t, Wd('L08', 2), Le('L08') + .2) * (1 - ramp(t, Le('L09') + .05, Lb('L10') - .1));
    const handed = t > Lb('L10') - .1;
    if (t > Lb('L08') - .55) {
      const nx = lerp(N_GIR.x, NIS.x, enter), nz = lerp(N_GIR.z, NIS.z, enter);
      Nn.show(); Nn.place(nx, 0, nz, cam, tint); Nn.castFrom(V(MASA.x, 1.4, MASA.z));
      let nEx = 'smile', nLk = -.55;
      if (t < Lb('L09')) nEx = t < Wd('L08', 1) ? 'smile' : 'grin';
      else if (t < Lb('L12')) { nEx = 'smile'; nLk = -.6; }
      else nEx = t < Wd('L12', 3) ? 'smug' : 'neutral';
      Nn.draw({ expr: nEx, look: nLk, lookY: 0, lid: .2, blink: bl(9, A('L08'), A('L09'), A('L12')),
        mouth: talking('L08') || talking('L12') ? flap(env, t) : 0,
        noArmL: !handed, armL: [16, 20], armR: t > A('L12') && t < Le('L12') ? [55, 30] : [14, 10],
        lean: t > A('L12') && t < Le('L12') ? -2 : 0,
        bob: enter > 0 && enter < 1 ? Math.abs(Math.sin(t * 9)) * 6 : 0, lit: -1, shade: EVE, rim: { color: '#ffb468', a: .55 } });
      const Bg = dyn.bag.g; Bg.visible = true;
      if (!handed) {
        const side = Nn.toWorld(-150, 640).add(V(0, .02, .06));
        Bg.position.copy(side.lerp(BAG, offer)); Bg.rotation.set(0, lerp(.2, -.15, offer), Math.sin(t * 3) * .03 * (1 - offer));
        dyn.armN.set(-1, Bg.position.clone().add(V(-.05, -.07, 0)), { sag: .05, tint: [.92, .92, 1] });
      } else { Bg.position.set(200.25, .36, -1.45); Bg.rotation.set(0, .35, .08); }
    }
    // Ayça: masanın solunda; L10-L11'de eşarbı iki elinde tutar
    Aa.show(); Aa.place(AYS.x, 0, AYS.z, cam, tint); Aa.castFrom(V(MASA.x, 1.4, MASA.z));
    const sc = ramp(t, Lb('L10') - .1, Wd('L10', 3)) * (1 - ramp(t, Lb('L12') + .2, Lb('L12') + .6));
    const hold = t > Lb('L10') - .1 && t < Lb('L12') + .6;
    if (hold) {
      const M = dyn.scarf.m; M.visible = true;
      M.position.set(ESARP.x, lerp(1.02, ESARP.y, sc), ESARP.z); M.rotation.set(-.06, .05, 0); M.scale.set(lerp(.5, 1, sc), lerp(.3, 1, sc), 1);
      M.updateMatrixWorld();
      dyn.armP.set(-1, M.localToWorld(V(-.24, -.02, .02)), { sag: .05, tint });
      dyn.armS.set(1, M.localToWorld(V(.24, -.02, .02)), { sag: .05, tint });
    }
    let ex = 'neutral', lk = .5, lid = .2, brow = 0, lookY = 0;
    if (t < Lb('L08')) { ex = t < Wd('L07', 4) ? 'smile' : 'neutral'; lk = .2; lid = .3; lookY = -.2; }
    else if (t < Lb('L09')) { ex = 'smile'; lk = .65; lid = .15; }
    else if (t < Lb('L10')) { ex = t < Wd('L09', 5) ? 'smile' : 'focused'; lk = .55; lid = .25; lookY = -.2; }
    else if (t < Lb('L11')) { ex = t < Wd('L10', 3) ? 'surprised' : 'focused'; lk = .1; lid = .1; brow = .2; lookY = -.25; }
    else if (t < Lb('L12')) { ex = t < Wd('L11', 2) ? 'smile' : 'worried'; lk = .6; lid = .15; brow = .2; }
    else { ex = t < Wd('L12', 3) ? 'worried' : 'focused'; lk = .6; lid = .3; brow = .25; }
    Aa.draw({ expr: ex, look: lk, lookY, lid, brow, gazeX: lk * 1.1, blink: bl(11, A('L08'), A('L10'), A('L11'), A('L12')),
      mouth: talking('L11') ? flap(env, t) : 0, noArmL: hold, noArmR: hold,
      armL: [14, 10], armR: [14, 10], lit: 1, shade: EVE, rim: { color: '#ffb468', a: .55 } });
    const bagShot = t > Lb('L09') - .1 && t < Lb('L10') - .1;
    const onN = (t > Lb('L08') - .25 && t < Lb('L09') - .1) || (t > Lb('L12') - .1);
    if (bagShot) look = { focus: f(BAG.clone().add(V(0, -.15, 0))), coc: 8, range: .3 };
    else if (onN) look = { focus: f(V(NIS.x, 1.5, NIS.z)), coc: 6, range: .8 };
    else if (t < Lb('L08')) look = { focus: f(V(MASA.x, 1.0, MASA.z)), coc: 3, range: 2.0 };
    else look = { focus: f(V(AYS.x, 1.35, AYS.z)), coc: 6, range: .8 };
    Object.assign(look, { sat: 1.1, lift: [.09, .075, .12], bloom: .55, vignette: .32, contrast: 1.07 });
    look.tint = GRADE.sp;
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
