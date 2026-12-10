// Çapkın Nihat · Bölüm 15 · "Yüzleşme"
// İki set, bir sert kesme:
// (1) ANTRE akşam (x≈100, `antre`; D14'teki gibi güneş kapalı, kapı yanındaki görünen sıcak aplik ana ışık): D14'ün sorusu ilk on
//     saniyede cevaplanır — Nihat "Ben... boşanmak istiyorum." der: Derya'nın ezberlettiği cümle. Ayça sakin: "Önce mutfağa gel."
// (2) MUTFAK gece (x≈700, `mutfak`) — sert kesme L04: ada tezgâhın ardında Ayça (sağ) ve Nihat (sol). Ayça adaya dört kanıtı tek tek
//     koyar: stepnedeki ikinci telefon, Dalga Kafe fişi (iki tiramisu), Selin'in bileğindeki bileziğin fotoğrafı, ve en son Dalga Kafe
//     kaydı (telefondan Derya'nın sesi). Nihat bir kez yalan dener, kayıtla susar. Ayça bağırmaz, şartını söyler.
//     Son: Nihat "Peki ya sen? Sen de hiçbir şey söylemedin..." → Ayça'nın sakladığı bir şey var mı?
// Sesler: Ayça (iç ses + L03, L12) Vindemiatrix, Nihat Algenib, Derya (kayıttan, görünmez) Kore.
// Zamanlar satır saatlerinden: Lb('L05') satır başı, Wd('L05', 3) satırın 4. kelimesi. İç ses satırlarında ağız oynamaz.
import * as THREE from 'three';
import { Toon, Arm3D, flap, blinkAt } from '/engine/src/toon.js';
import { CamPath, smoother } from '/engine/src/camera.js';
import { flat } from '/engine/src/paint.js';
import { LOOK as KADRO } from '/lib/kadro.js';
import { mutfak, MT, antre, V, HDR, texOf, keySpot } from '/lib/ev.js';

export const NAME = 'capkin-nihat-15';
export const FPS = 30;
export let DUR = 50;
export const CUES = [];
export const LOOK = KADRO;
export const BOLUM = { no: 15, ad: 'Yüzleşme', soru: 'Sence Ayça ne saklıyor: bir sır mı, bir plan mı?', sonraki: '16. BÖLÜM YARIN 20.00' };

const S = smoother;
const ramp = (t, a, b) => S((t - a) / (b - a));
const lerp = (a, b, k) => a + (b - a) * k;
let C, LINES, WORDS, cast = {}, sets = {}, dyn = {};
const Lb = id => LINES.find(l => l.id === id).start;
const Le = id => LINES.find(l => l.id === id).end;
const Wd = (id, n) => WORDS.filter(w => w.line === id)[n].start;
const END = 3.2;

// antre
const AY_AN = V(99.3, 0, -.9), N_IN = V(100.45, 0, -1.75);
// mutfak: Ayça sağda, Nihat solda (adanın ardında)
const AY = MT.ayca, NI = MT.derya;
const TOP = MT.top;
const REST = [V(699.80, TOP + .008, -.64), V(699.99, TOP + .003, -.66), V(700.17, TOP + .003, -.64), V(700.36, TOP + .008, -.62)];
const ROTZ = [.25, -.12, .18, -.3];
const HOLD_A = V(AY.x - .1, 1.06, AY.z + .38);         // Ayça'nın elinde, göğüs hizasında
const ITEM_LINE = ['L05', 'L06', 'L07', 'L09'];
const itemTimes = k => {                                   // [elinde belirir, adaya iner, kol çekilir]
  const id = ITEM_LINE[k];
  const b = k === 3 ? Lb(id) - .1 : Lb(id) - .45;
  const e = k === 3 ? Wd(id, 2) + .1 : Wd(id, 0) + .25;
  return [b, e, e + .35];
};
const closeCam = (p, fov = 26) => [[p.x + .03, p.y + .42, p.z + .36], [p.x, p.y, p.z], fov];

// ---------------------------------------------------------------- kamera
function cameraPath() {
  const k = [];
  const key = (t, pos, look, fov, move = 'glide', dur = .6, extra = {}) => k.push({ t, pos, look, fov, move, dur, ...extra });
  // ===== ANTRE: Nihat'ın ezber cümlesi
  key(0, [100.2, 1.72, 1.15], [100.45, 1.56, -1.75], 39, 'cut', 0, { creep: .1, drift: .03 });
  key(Wd('L01', 1) - .1, [100.28, 1.68, .9], [100.45, 1.57, -1.75], 36, 'glide', .7, { creep: .08, drift: .02 });
  // Ayça: "Derya'nın cümlesi."
  key(Lb('L02') - .1, [99.6, 1.5, 1.3], [99.3, 1.48, -.9], 37, 'whip', .28, { creep: .08, drift: .02 });
  key(Wd('L02', 2) - .1, [99.52, 1.5, 1.1], [99.3, 1.49, -.9], 35, 'glide', .8, { creep: .06, drift: .02 });
  // ikili geniş: "Önce mutfağa gel."
  key(Lb('L03') - .1, [99.78, 1.62, 2.6], [99.8, 1.25, -1.3], 48, 'whip', .3, { creep: .1, drift: .03 });
  // ===== MUTFAK (sert kesme): yüksek açı, ada ve ikisi
  key(Lb('L04') - .05, [700.1, 1.85, 2.9], [700.08, 1.1, -.72], 46, 'cut', 0, { creep: .1, drift: .02 });
  // dört nesne: her biri adaya inerken yakın
  for (let i = 0; i < 3; i++) { const [p, l, fv] = closeCam(REST[i]); key(Lb(ITEM_LINE[i]) - .1, p, l, fv, 'whip', .26, { creep: .05, drift: .01 }); }
  // Nihat: yalan dener
  key(Lb('L08') - .1, [699.42, 1.5, 1.35], [NI.x, 1.42, NI.z], 36, 'whip', .28, { creep: .1, drift: .02 });
  // Ayça kaydı açar: Ayça yakın -> telefon yakın
  key(Lb('L09') - .1, [700.58, 1.5, 1.35], [AY.x, 1.42, AY.z], 36, 'whip', .28, { creep: .1, drift: .02 });
  { const [p, l, fv] = closeCam(REST[3], 24); key(Wd('L09', 2) - .15, p, l, fv, 'whip', .26, { creep: .05, drift: .01 }); }
  // kayıttan Derya'nın sesi: "Nihat bana borçlu" -> Nihat'ın yüzü
  key(Wd('L10', 3) - .1, [699.45, 1.5, 1.3], [NI.x, 1.42, NI.z], 35, 'whip', .28, { creep: .08, drift: .02 });
  key(Lb('L11') - .1, [699.48, 1.49, 1.1], [NI.x, 1.43, NI.z], 33, 'glide', 1.0, { creep: .08, drift: .02 });
  // Ayça: şartlar
  key(Lb('L12') - .1, [700.58, 1.5, 1.35], [AY.x, 1.42, AY.z], 36, 'whip', .28, { creep: .1, drift: .02 });
  key(Wd('L12', 3) - .1, [700.53, 1.49, 1.18], [AY.x, 1.43, AY.z], 34, 'glide', .9, { creep: .08, drift: .02 });
  // Nihat: "Peki ya sen?" omuz üstü ikili -> Nihat yakın
  key(Lb('L13') - .1, [700.25, 1.55, 1.85], [699.75, 1.3, -1.0], 40, 'whip', .3, { creep: .1, drift: .02 });
  key(Wd('L13', 3) - .1, [699.45, 1.5, 1.25], [NI.x, 1.42, NI.z], 35, 'whip', .28, { creep: .08, drift: .02 });
  // son: Ayça'nın yüzüne yavaş yaklaşma
  key(Lb('L14') - .15, [700.58, 1.5, 1.35], [AY.x, 1.42, AY.z], 36, 'whip', .3, { creep: .08, drift: .02 });
  key(Le('L14') + .3, [700.52, 1.49, 1.12], [AY.x, 1.44, AY.z], 34, 'glide', 1.6, { creep: .06, drift: .02 });
  return new CamPath(k, { fps: FPS });
}

// ---------------------------------------------------------------- nesneler, ekranlar
const mmss = s => { s = Math.max(0, Math.floor(s)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
const heart = (g, cx, cy, s, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(cx, cy + s * .9); g.bezierCurveTo(cx - s * 1.5, cy - s * .1, cx - s * .7, cy - s * 1.1, cx, cy - s * .35);
  g.bezierCurveTo(cx + s * .7, cy - s * 1.1, cx + s * 1.5, cy - s * .1, cx, cy + s * .9); g.fill(); };
// ikinci telefonun kilit ekranı
function lockScreen(c) {
  const g = c.getContext('2d'), w = c.width, h = c.height;
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2a2246'); gr.addColorStop(1, '#4a2a4a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.textAlign = 'center'; g.fillStyle = '#ffffff'; g.font = `600 ${w * .22}px Poppins, sans-serif`; g.fillText('21:07', w / 2, h * .24);
  g.font = `500 ${w * .06}px Poppins, sans-serif`; g.fillStyle = '#d8d0ec'; g.fillText('Çarşamba', w / 2, h * .3);
  g.fillStyle = 'rgba(255,255,255,.92)'; g.beginPath(); g.roundRect(w * .06, h * .42, w * .88, h * .14, w * .05); g.fill();
  g.textAlign = 'left'; g.fillStyle = '#1a1630'; g.font = `700 ${w * .075}px Poppins, sans-serif`; g.fillText('Kaan', w * .12, h * .485);
  heart(g, w * .4, h * .472, w * .03, '#e8394a');
  g.fillStyle = '#4a4660'; g.font = `500 ${w * .055}px Poppins, sans-serif`; g.fillText('3 cevapsız arama', w * .12, h * .535);
}
// Dalga Kafe fişi
function receiptTex() {
  const c = document.createElement('canvas'); c.width = 300; c.height = 600; const g = c.getContext('2d'), w = 300, h = 600;
  g.fillStyle = '#f6f2ea'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#2a2436'; g.textAlign = 'center';
  g.font = `800 ${w * .15}px Poppins, sans-serif`; g.fillText('DALGA KAFE', w / 2, h * .1);
  g.font = `500 ${w * .065}px Poppins, sans-serif`; g.fillText('Sahil Yolu No: 7', w / 2, h * .15);
  g.strokeStyle = '#8a8496'; g.setLineDash([6, 6]); g.lineWidth = 2; g.beginPath(); g.moveTo(w * .06, h * .19); g.lineTo(w * .94, h * .19); g.stroke(); g.setLineDash([]);
  g.font = `600 ${w * .07}px Poppins, sans-serif`; g.textAlign = 'left'; g.fillText('SALI', w * .07, h * .25); g.textAlign = 'right'; g.fillText('21:40', w * .93, h * .25);
  g.textAlign = 'left'; g.fillText('MASA 4 · 2 KİŞİ', w * .07, h * .31);
  g.font = `500 ${w * .068}px Poppins, sans-serif`;
  const row = (y, a, b) => { g.textAlign = 'left'; g.fillText(a, w * .07, y); g.textAlign = 'right'; g.fillText(b, w * .93, y); };
  row(h * .39, '2 x Kahve', '180,00'); row(h * .45, '2 x TİRAMİSU', '360,00'); row(h * .51, '1 x Su', '20,00');
  g.strokeStyle = '#d8303a'; g.lineWidth = 5; g.beginPath(); g.ellipse(w * .5, h * .437, w * .47, h * .04, 0, 0, 6.29); g.stroke();
  g.fillStyle = '#2a2436'; g.font = `800 ${w * .08}px Poppins, sans-serif`; row(h * .6, 'TOPLAM', '560,00');
  g.font = `500 ${w * .06}px Poppins, sans-serif`; g.textAlign = 'center'; g.fillText('Yine bekleriz ♥', w / 2, h * .7);
  const t = texOf(c); t.repeat.set(1, 1); return t;
}
// bileziğin fotoğrafı: kırmızı kol, burgulu altın bilezik (asansörde gizlice çekilmiş, hafif eğik)
function photoTex() {
  const c = document.createElement('canvas'); c.width = 480; c.height = 360; const g = c.getContext('2d'), w = 480, h = 360;
  g.fillStyle = '#fbf8f2'; g.fillRect(0, 0, w, h);
  const x0 = 18, y0 = 18, pw = w - 36, ph = h - 36;
  g.save(); g.beginPath(); g.rect(x0, y0, pw, ph); g.clip();
  const bg = g.createLinearGradient(0, y0, 0, y0 + ph); bg.addColorStop(0, '#8a8a9a'); bg.addColorStop(1, '#5a5a6e'); g.fillStyle = bg; g.fillRect(x0, y0, pw, ph);
  // kırmızı kol (elbise kolu) ve bilek
  g.save(); g.translate(w * .5, h * .55); g.rotate(-.35);
  g.fillStyle = '#c8303a'; g.fillRect(-w * .7, -h * .15, w * .55, h * .3);
  g.fillStyle = '#f4d8c4'; g.beginPath(); g.roundRect(-w * .16, -h * .11, w * .7, h * .22, h * .1); g.fill();
  // burgulu altın bilezik
  for (let i = 0; i < 2; i++) { g.strokeStyle = i ? '#ffe08a' : '#c9962a'; g.lineWidth = 12 - i * 5; g.beginPath(); g.ellipse(-w * .06, 0, w * .045, h * .15, 0, 0, 6.29); g.stroke(); }
  g.strokeStyle = '#a87a1a'; g.lineWidth = 3; for (let k = -5; k <= 5; k++) { const yy = k * h * .026; g.beginPath(); g.moveTo(-w * .1, yy - 6); g.lineTo(-w * .02, yy + 6); g.stroke(); }
  g.fillStyle = '#fff6d0'; g.beginPath(); g.arc(-w * .09, -h * .08, 7, 0, 6.29); g.fill();
  g.restore();
  g.restore();
  g.fillStyle = '#4a4460'; g.font = `500 ${w * .045}px Poppins, sans-serif`; g.textAlign = 'right'; g.fillText('asansör · 08.42', w - 24, h - 4);
  return texOf(c);
}
// Dalga Kafe kaydı oynuyor
function playScreen(c, { prog = 0, wave = 0, on = false } = {}) {
  const g = c.getContext('2d'), w = c.width, h = c.height;
  g.fillStyle = '#1a1626'; g.fillRect(0, 0, w, h);
  g.textAlign = 'center';
  g.fillStyle = '#ffffff'; g.font = `700 ${w * .085}px Poppins, sans-serif`; g.fillText('Dalga Kafe', w / 2, h * .16);
  g.fillStyle = '#9a96b4'; g.font = `500 ${w * .055}px Poppins, sans-serif`; g.fillText('Kayıt · 41:27', w / 2, h * .215);
  g.lineCap = 'round'; g.lineWidth = 7;
  for (let i = 0; i < 26; i++) { const x = w * .12 + i * w * .03, a = 6 + Math.abs(Math.sin(i * 1.3 + wave * 6)) * 38 * (.4 + .6 * Math.abs(Math.sin(i * .7 + wave * 2)));
    g.strokeStyle = i / 26 < prog ? '#ffcf5a' : '#5a566e'; g.beginPath(); g.moveTo(x, h * .42 - a); g.lineTo(x, h * .42 + a); g.stroke(); }
  g.fillStyle = '#3a3650'; g.fillRect(w * .1, h * .58, w * .8, h * .008);
  g.fillStyle = '#ffcf5a'; g.fillRect(w * .1, h * .58, w * .8 * prog, h * .008); g.beginPath(); g.arc(w * .1 + w * .8 * prog, h * .584, w * .025, 0, 6.29); g.fill();
  g.fillStyle = '#ffffff'; g.font = `600 ${w * .07}px Poppins, sans-serif`; g.fillText(mmss(prog * 2487), w / 2, h * .66);
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(w / 2, h * .82, w * .13, 0, 6.29); g.fill();
  g.fillStyle = '#1a1626';
  if (on) { g.fillRect(w / 2 - w * .05, h * .82 - w * .06, w * .035, w * .12); g.fillRect(w / 2 + w * .015, h * .82 - w * .06, w * .035, w * .12); }
  else { g.beginPath(); g.moveTo(w / 2 - w * .04, h * .82 - w * .065); g.lineTo(w / 2 + w * .065, h * .82); g.lineTo(w / 2 - w * .04, h * .82 + w * .065); g.fill(); }
}
function makePhone(scene, body) {
  const g = new THREE.Group(); scene.add(g);
  const b = new THREE.Mesh(new THREE.BoxGeometry(.08, .16, .009), flat(body)); b.position.z = -.006; g.add(b);
  const c = document.createElement('canvas'); c.width = 360; c.height = 720; const tex = texOf(c);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(.07, .14), new THREE.MeshBasicMaterial({ map: tex, color: HDR(1.1, 1.1, 1.1) })); scr.layers.set(1); g.add(scr);
  g.visible = false;
  return { g, c, tex };
}
function makeSheet(scene, tex, wdt, hgt) {
  const g = new THREE.Group(); scene.add(g);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(wdt, hgt), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, color: HDR(.82, .78, .74) }));
  m.position.z = .001; g.add(m);
  g.visible = false;
  return { g };
}

// ---------------------------------------------------------------- kurulum
export async function setup(ctx) {
  C = ctx; WORDS = ctx.words; LINES = ctx.lines;
  DUR = +(LINES[LINES.length - 1].end + 1.2 + END).toFixed(2);
  const scene = ctx.scene; scene.background = new THREE.Color('#2a2438');
  try { await document.fonts.load('500 40px Poppins'); await document.fonts.load('600 40px Poppins'); await document.fonts.load('700 40px Poppins'); await document.fonts.load('800 40px Poppins'); } catch (e) { /* yedek */ }
  sets.mt = mutfak(scene);
  // antre akşam: güneş kapalı; kapının solunda görünen sıcak aplik (ana ışık), merdiven boşluğundan soğuk dolgu (D14 gibi)
  sets.an = antre(scene);
  sets.an.sun.intensity = 0;
  sets.an.L.traverse(o => { if (o.isHemisphereLight) { o.intensity = 1.0; o.color.set('#a8b4e8'); o.groundColor.set('#4a3a4a'); } });
  sets.an.g.traverse(o => { if (o.isMesh && Math.abs(o.position.x - 104.0) < .01) o.material = flat('#5a5070'); });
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
  sets.an.pivot.rotation.y = 0; sets.an.doorLight.intensity = 0;
  sets.mt.hemi.intensity = .95;
  sets.mt.phone.visible = false; sets.mt.pglow.visible = false;
  sets.mt.glasses[1].visible = false;
  cast.ayca = new Toon(LOOK.ayca, scene);
  cast.nihat = new Toon({ ...LOOK.nihat }, scene);
  dyn.armA = new Arm3D(scene, cast.ayca);
  // dört kanıt
  dyn.p2 = makePhone(scene, '#1e1c26'); lockScreen(dyn.p2.c); dyn.p2.tex.needsUpdate = true;
  dyn.fis = makeSheet(scene, receiptTex(), .075, .15);
  dyn.foto = makeSheet(scene, photoTex(), .13, .0975);
  dyn.own = makePhone(scene, '#c8d4e8');
  dyn.items = [dyn.p2, dyn.fis, dyn.foto, dyn.own];
  dyn.cam = cameraPath();
  const cue = (t, type, extra = {}) => CUES.push({ t: +t.toFixed(3), type, ...extra });
  cue(0, 'gece', { dur: DUR - END });
  cue(Wd('L01', 1), 'vurgu');
  for (const id of ['L02', 'L03', 'L08', 'L09', 'L12', 'L13']) cue(Lb(id) - .1, 'whoosh');
  cue(Wd('L02', 2), 'vurgu');
  cue(Lb('L04') + .1, 'kumas');
  for (let i = 0; i < 4; i++) { const [, e] = itemTimes(i); if (i < 3) cue(Lb(ITEM_LINE[i]) - .1, 'whoosh'); cue(e - .05, 'klik'); }
  cue(Wd('L09', 2) - .15, 'whoosh');
  cue(Wd('L10', 0), 'kalp', { dur: Le('L10') - Wd('L10', 0) + .3 });
  cue(Wd('L10', 3) - .1, 'whoosh');
  cue(Wd('L11', 4), 'vurgu');
  cue(Wd('L12', 3), 'vurgu');
  cue(Wd('L13', 3) - .1, 'whoosh');
  cue(Lb('L14') - .15, 'whoosh'); cue(Lb('L14'), 'kalp', { dur: Le('L14') - Lb('L14') + .4 });
  cue(Le('L14') + .3, 'vurgu'); cue(DUR - END, 'son', { dur: END });
}

// ---------------------------------------------------------------- her kare
const SH = '#d8cce4', EVE = '#d8c8e0';
export function frame(t, ctx) {
  const { cam, env } = ctx;
  const cp = dyn.cam.apply(cam, t);
  const A = id => Lb(id) - 2 / FPS;
  const talking = id => t > Lb(id) - .02 && t < Le(id) + .05;
  const bl = (seed, ...sw) => blinkAt(t, seed, sw, FPS);
  const f = p => cam.position.distanceTo(p);
  const Aa = cast.ayca, Nn = cast.nihat;
  dyn.armA.hide(); for (const it of dyn.items) it.g.visible = false;
  let look;
  const inAntre = t < Lb('L04') - .05;

  if (inAntre) {
    // ================= ANTRE (akşam)
    const tint = [1, 1, 1];
    sets.an.pivot.rotation.y = 0; sets.an.doorLight.intensity = 0;
    // L03'ün sonunda Ayça mutfağa (sola) döner
    const go = ramp(t, Wd('L03', 3), Le('L03') + .4);
    Nn.show(); Nn.place(N_IN.x, 0, N_IN.z, cam, tint); Nn.castFrom(V(99.7, 2.2, -1.9));
    {
      let x = 'neutral', li = .4, lk = -.55, br = .1, ly = 0;
      if (t < Wd('L01', 1)) { x = 'worried'; li = .3; lk = -.6; ly = -.2; br = .2; }
      else if (t < Lb('L02')) { x = 'neutral'; li = .42; lk = -.6; }
      else if (t < Lb('L03')) { x = 'neutral'; li = .38; lk = -.6; }
      else { x = 'surprised'; lk = -.5; br = .25; }
      Nn.draw({ expr: x, look: lk, lookY: ly, lid: li, brow: br, gazeX: lk * 1.1, blink: bl(9, Wd('L01', 1), A('L02'), A('L03')),
        mouth: talking('L01') ? flap(env, t) : 0, armL: [16, 20], armR: [16, 14], lit: -1, shade: EVE, rim: { color: '#ffb870', a: .55 } });
    }
    Aa.show(); Aa.place(lerp(AY_AN.x, AY_AN.x - .35, go), 0, AY_AN.z, cam, tint); Aa.castFrom(V(99.7, 2.2, -1.9));
    {
      let ex = 'focused', lk = .7, lid = .4, brow = .25;
      if (t < Lb('L02')) { ex = 'focused'; lk = .7; lid = .42; }
      else if (t < Wd('L02', 2)) { ex = 'smug'; lk = .6; lid = .46; brow = .2; }
      else if (t < Lb('L03')) { ex = 'smug'; lk = .55; lid = .48; brow = .3; }
      else if (t < Wd('L03', 3)) { ex = 'focused'; lk = .7; lid = .38; }
      else { ex = 'focused'; lk = -.6; lid = .38; }
      Aa.draw({ expr: ex, look: lk, lookY: 0, lid, brow, gazeX: lk * 1.1, blink: bl(10, A('L02'), Wd('L02', 2), A('L03'), Wd('L03', 3)),
        mouth: talking('L03') ? flap(env, t) : 0, armL: go > 0 ? [18, 14] : [60, 120], armR: go > 0 ? [18, 14] : [60, 120],
        bob: go > 0 && go < 1 ? Math.abs(Math.sin(t * 9)) * 6 : 0, lit: 1, shade: EVE, rim: { color: '#ffb870', a: .5 } });
    }
    const onN = t < Lb('L02') - .1;
    const onA = t > Lb('L02') - .1 && t < Lb('L03') - .1;
    if (onN) look = { focus: f(V(N_IN.x, 1.5, N_IN.z)), coc: 6, range: .8 };
    else if (onA) look = { focus: f(V(AY_AN.x, 1.4, AY_AN.z)), coc: 6, range: .8 };
    else look = { focus: f(V(99.9, 1.3, -1.3)), coc: 3, range: 2.4 };
    Object.assign(look, { sat: 1.1, lift: [.09, .08, .12], bloom: .6, vignette: .3, contrast: 1.06, tint: [1.04, .97, .96] });
  } else {
    // ================= MUTFAK (gece)
    const tint = [.98, .98, 1];
    const St = sets.mt;
    St.phone.visible = false; St.pglow.visible = false; St.glasses[1].visible = false;
    const LAMP = V(MT.lamp.x, MT.lamp.y, MT.lamp.z);
    Aa.show(); Aa.place(AY.x, 0, AY.z, cam, tint); Aa.castFrom(LAMP);
    Nn.show(); Nn.place(NI.x, 0, NI.z, cam, tint); Nn.castFrom(LAMP);
    // ---- dört kanıt: elinde belirir, kavisle adaya iner
    let armTo = null;
    const qFlat = rz => new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, rz));
    for (let i = 0; i < 4; i++) {
      const [b, e, r] = itemTimes(i);
      if (t < b) continue;
      const it = dyn.items[i]; it.g.visible = true;
      const k = ramp(t, b, e);
      const pos = HOLD_A.clone().lerp(REST[i], k); pos.y += Math.sin(k * Math.PI) * .05;
      it.g.position.copy(pos);
      it.g.quaternion.copy(qFlat(ROTZ[i] * k));
      if (t < r) armTo = pos.clone().add(V(.015, .012, -.035).multiplyScalar(t < e ? 1 : 1 + (t - e) / .35 * 4));
    }
    // Ayça'nın telefonu: L09'da oynatılır
    {
      const on = t > Wd('L09', 2) + .1;
      const prog = .2 + .55 * ramp(t, Wd('L09', 2), Le('L11'));
      const sk = on ? 'p' + Math.round(t * 10) : 'x';
      if (t > itemTimes(3)[0] && sk !== dyn.osk) { playScreen(dyn.own.c, { prog, wave: t, on }); dyn.own.tex.needsUpdate = true; dyn.osk = sk; }
    }
    if (armTo) dyn.armA.set(-1, armTo, { sag: .05, tint });
    // ---- Ayça
    {
      let ex = 'focused', lk = -.55, lid = .4, brow = .25, lookY = 0;
      const lay = ITEM_LINE.some((id, i) => { const [b, , r] = itemTimes(i); return t > b - .1 && t < r; });
      if (t < Lb('L05') - .5) { ex = 'focused'; lk = -.5; lid = .42; }
      else if (lay) { ex = 'focused'; lk = -.45; lookY = -.4; lid = .42; }
      else if (t < Lb('L09')) { ex = 'focused'; lk = -.6; lid = .44; brow = .3; }
      else if (t < Lb('L11')) { ex = 'smug'; lk = -.6; lid = .46; brow = .25; }
      else if (t < Lb('L12')) { ex = 'focused'; lk = -.6; lid = .42; brow = .3; }
      else if (t < Lb('L13')) { ex = t < Wd('L12', 1) ? 'focused' : 'proud'; lk = -.55; lid = .4; brow = .25; }
      else if (t < Lb('L14')) { ex = t < Wd('L13', 3) ? 'focused' : 'surprised'; lk = -.6; brow = .3; }
      else { ex = 'worried'; lk = -.4; lookY = -.15; lid = .4; brow = .35; }
      Aa.draw({ expr: ex, look: lk, lookY, lid, brow, gazeX: lk * 1.1,
        blink: bl(17, A('L05'), A('L09'), A('L11'), A('L12'), Wd('L12', 1), A('L13'), Wd('L13', 3), A('L14')),
        mouth: talking('L12') ? flap(env, t) : 0,
        noArmL: !!armTo, armL: [14, 10], armR: [14, 10], lit: 1, shade: SH, rim: { color: '#ffc890', a: .45 } });
    }
    // ---- Nihat
    {
      let x = 'neutral', lk = .55, li = .38, br = .1, ly = 0, sweat = 0;
      if (t < Lb('L05')) { x = 'neutral'; lk = .55; }
      else if (t < Lb('L08')) { x = 'worried'; lk = .3; ly = -.35; br = .25; }
      else if (t < Lb('L09')) { x = 'smile'; lk = .55; li = .3; }
      else if (t < Wd('L10', 3)) { x = 'worried'; lk = .35; ly = -.35; br = .3; }
      else if (t < Lb('L12')) { x = 'surprised'; lk = .4; ly = -.2; br = .35; sweat = ramp(t, Lb('L11'), Wd('L11', 4)); }
      else if (t < Lb('L13')) { x = 'worried'; lk = .55; br = .3; sweat = 1; }
      else if (t < Wd('L13', 3)) { x = 'neutral'; lk = .55; li = .42; }
      else { x = 'neutral'; lk = .6; li = .48; br = .05; }
      Nn.draw({ expr: x, look: lk, lookY: ly, lid: li, brow: br, gazeX: lk * 1.1, sweat,
        blink: bl(19, A('L05'), A('L08'), A('L09'), Wd('L10', 3), A('L12'), A('L13'), Wd('L13', 3)),
        mouth: talking('L08') || talking('L13') ? flap(env, t) : 0,
        armL: [14, 10], armR: t > Lb('L08') && t < Le('L08') ? [40, 30] : [14, 10], lit: -1, shade: SH, rim: { color: '#ffc890', a: .45 } });
    }
    // ---- odak
    const item = [0, 1, 2].find(i => t > Lb(ITEM_LINE[i]) - .1 && t < (i < 2 ? Lb(ITEM_LINE[i + 1]) : Lb('L08')) - .1);
    const onOwn = t > Wd('L09', 2) - .15 && t < Wd('L10', 3) - .1;
    const onN = (t > Lb('L08') - .1 && t < Lb('L09') - .1) || (t > Wd('L10', 3) - .1 && t < Lb('L12') - .1) || (t > Wd('L13', 3) - .1 && t < Lb('L14') - .15);
    const onA = (t > Lb('L09') - .1 && t < Wd('L09', 2) - .15) || (t > Lb('L12') - .1 && t < Lb('L13') - .1) || t > Lb('L14') - .15;
    if (item !== undefined) { look = { focus: f(REST[item]), coc: 8, range: .18 }; }
    else if (onOwn) look = { focus: f(REST[3]), coc: 8, range: .18 };
    else if (onN) look = { focus: f(V(NI.x, 1.4, NI.z)), coc: 6, range: .9 };
    else if (onA) look = { focus: f(V(AY.x, 1.45, AY.z)), coc: 6, range: .8 };
    else look = { focus: f(V(700, 1.2, -.9)), coc: 3, range: 1.8 };
    Object.assign(look, { sat: 1.1, lift: [.09, .08, .12], bloom: .55, vignette: .32, contrast: 1.06, tint: [1.02, .99, .98] });
  }
  look.blur = cp.moving > .15 ? 16 : 0;
  look.captions = t < DUR - END;
  return look;
}

// ---------------------------------------------------------------- yazı katmanı: dizi adı, son kart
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
