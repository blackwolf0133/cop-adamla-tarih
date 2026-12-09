// Çapkın Nihat · Bölüm 14 · "Kayıt"
// Üç set, iki sert kesme:
// (1) KAFE İÇİ (x≈800, ev.js `kafeIc`, ikindi): D13'ün sorusu ilk on saniyede cevaplanır — Derya: "Nihat bu akşam boşanmak istediğini
//     söyleyecek. Ben söylettim." Ters köşe: planı kuran Derya (Nihat ona borçlu, on beş yıllık kıskançlık); Selin yalnız bir piyon.
//     Ayça arka masada, telefonu kayıtta.
// (2) MUTFAK gece (x≈700, `mutfak`) — sert kesme L07: Ayça kaydı adada dinler, eli bir an titrer, sonra durur; kaydı üç yere yedekler
//     (bulut, e-posta, avukat). Karar: "şartları ben koyacaktım".
// (3) ANTRE akşam (x≈100, `antre`; D06'daki gibi güneş kapalı, kapı yanındaki görünen sıcak aplik ana ışık) — sert kesme L11:
//     anahtar sesi, kapı açılır, Nihat girer: "Ayça... konuşmamız lazım."
// Sesler: Ayça (iç ses) Vindemiatrix, Derya Kore, Selin Leda, Nihat Algenib. Ayça bu bölümde yüksek sesle konuşmaz.
// Zamanlar satır saatlerinden: Lb('L05') satır başı, Wd('L05', 3) satırın 4. kelimesi. İç ses satırlarında ağız oynamaz.
import * as THREE from 'three';
import { Toon, Arm3D, flap, blinkAt } from '/engine/src/toon.js';
import { CamPath, smoother } from '/engine/src/camera.js';
import { flat } from '/engine/src/paint.js';
import { LOOK as KADRO } from '/lib/kadro.js';
import { kafeIc, KI, mutfak, MT, antre, V, HDR, texOf, keySpot } from '/lib/ev.js';

export const NAME = 'capkin-nihat-14';
export const FPS = 30;
export let DUR = 50;
export const CUES = [];
export const LOOK = KADRO;
export const BOLUM = { no: 14, ad: 'Kayıt', soru: 'Sence Nihat ne söyleyecek: yalan mı, gerçek mi?', sonraki: '15. BÖLÜM YARIN 20.00' };

const S = smoother;
const ramp = (t, a, b) => S((t - a) / (b - a));
const lerp = (a, b, k) => a + (b - a) * k;
let C, LINES, WORDS, cast = {}, sets = {}, dyn = {};
const Lb = id => LINES.find(l => l.id === id).start;
const Le = id => LINES.find(l => l.id === id).end;
const Wd = (id, n) => WORDS.filter(w => w.line === id)[n].start;
const END = 3.2;

// kafe
const AY = KI.ayca, SE = KI.selin, DE = KI.derya, PH = KI.phone, SIT = KI.sit;
const FACE = (p, h = 1.2) => [p.x, h, p.z];
// mutfak
const AYM = V(700.22, 0, -1.12);
const PHA = V(699.98, .918, -.6);                       // Ayça'nın telefonu adada (ekranı yukarı)
const HOLD = V(AYM.x - .04, 1.04, AYM.z + .4);         // elde, göğüs hizasında
// antre
const AY_AN = V(99.3, 0, -.9);
const N_KAPI = V(100.62, 0, -2.5), N_IN = V(100.45, 0, -1.75);

// ---------------------------------------------------------------- kamera
function cameraPath() {
  const k = [];
  const key = (t, pos, look, fov, move = 'glide', dur = .6, extra = {}) => k.push({ t, pos, look, fov, move, dur, ...extra });
  // ===== KAFE
  // kanca: masadaki telefon yakın (kayıt sürüyor), Ayça'nın eli telefonu öne iter
  key(0, [801.35, 1.32, -.35], FACE(AY, 1.02), 38, 'cut', 0, { creep: .1, drift: .02 });
  key(Wd('L01', 1) - .1, [PH.x + .05, 1.6, PH.z + .8], [PH.x, PH.y, PH.z], 25, 'whip', .25, { creep: .06, drift: .01 });
  // ikili geniş: önde Selin + Derya, arkada saksının ardında Ayça
  key(Wd('L01', 3) - .1, [799.23, 1.45, 2.3], [799.23, 1.12, -1.0], 46, 'whip', .3, { creep: .1, drift: .03 });
  // Derya: "Ben söylettim."
  key(Lb('L02') - .1, [799.6, 1.28, 1.1], FACE(DE, 1.18), 36, 'whip', .28, { creep: .08, drift: .02 });
  key(Wd('L02', 6) - .1, [799.62, 1.27, .95], FACE(DE, 1.18), 34, 'glide', .7, { creep: .06, drift: .02 });
  // Selin: piyon
  key(Lb('L03') - .1, [798.9, 1.3, 1.2], FACE(SE, 1.2), 36, 'whip', .28, { creep: .1, drift: .02 });
  // Derya: borç
  key(Lb('L04') - .1, [799.95, 1.3, 1.15], FACE(DE, 1.18), 35, 'whip', .28, { creep: .1, drift: .02 });
  // ikili, sonra Derya'ya eğik yaklaşma: kıskançlık
  key(Lb('L05') - .1, [799.23, 1.45, 2.3], [799.23, 1.12, -1.0], 46, 'whip', .3, { creep: .1, drift: .02 });
  key(Wd('L05', 5) - .1, [799.58, 1.28, 1.05], FACE(DE, 1.18), 35, 'whip', .28, { creep: .1, drift: .02, roll: -3 });
  // Ayça: gerçeği anlar
  key(Lb('L06') - .1, [801.4, 1.3, -.4], FACE(AY, 1.18), 36, 'whip', .3, { creep: .1, drift: .02 });
  // ===== MUTFAK gece (sert kesme): adadaki telefon -> Ayça
  key(Lb('L07') - .05, [PHA.x - .35, 1.42, PHA.z + .38], [PHA.x, PHA.y, PHA.z], 26, 'cut', 0, { creep: .06, drift: .01 });
  key(Wd('L07', 3) - .1, [AYM.x + .1, 1.55, 1.7], [AYM.x, 1.3, AYM.z], 38, 'glide', .8, { creep: .1, drift: .02 });
  // eli titrer (telefon elde)
  key(Lb('L08') - .1, [AYM.x - .1, 1.45, 1.35], [AYM.x - .08, 1.3, AYM.z], 37, 'whip', .28, { creep: .1, drift: .02 });
  // ekran yakın: üç yedek
  key(Lb('L09') - .1, [HOLD.x - .02, HOLD.y + .1, HOLD.z + .95], [HOLD.x, HOLD.y, HOLD.z], 22, 'whip', .28, { creep: .05, drift: .01 });
  key(Wd('L09', 4) - .1, [HOLD.x - .01, HOLD.y + .06, HOLD.z + .8], [HOLD.x, HOLD.y, HOLD.z], 19, 'glide', .8, { creep: .04, drift: .01 });
  // karar: Ayça yakın
  key(Lb('L10') - .1, [AYM.x + .25, 1.5, 1.3], [AYM.x, 1.42, AYM.z], 35, 'whip', .28, { creep: .1, drift: .02 });
  key(Wd('L10', 4) - .1, [AYM.x + .1, 1.5, 1.15], [AYM.x, 1.43, AYM.z], 34, 'glide', .9, { creep: .08, drift: .02 });
  // ===== ANTRE akşam (sert kesme): kapı açılır
  key(Lb('L11') - .05, [99.2, 1.6, 2.2], [99.9, 1.2, -1.8], 48, 'cut', 0, { creep: .1, drift: .03 });
  // Nihat: "konuşmamız lazım"
  key(Lb('L12') - .1, [100.2, 1.72, 1.15], [100.45, 1.56, -1.75], 39, 'whip', .3, { creep: .1, drift: .03 });
  // son: Ayça'nın yüzüne yavaş yaklaşma
  key(Lb('L13') - .15, [99.6, 1.5, 1.3], [99.3, 1.48, -.9], 37, 'whip', .3, { creep: .08, drift: .02 });
  key(Le('L13') + .3, [99.5, 1.5, 1.1], [99.3, 1.5, -.9], 35, 'glide', 1.6, { creep: .06, drift: .02 });
  return new CamPath(k, { fps: FPS });
}

// ---------------------------------------------------------------- ekranlar
const mmss = s => { s = Math.max(0, Math.floor(s)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
// kafe: masadaki telefon, ses kaydı sürüyor
function recScreen(c, { sec = 0, clock = '15.06', pulse = 0, wave = 0 } = {}) {
  const g = c.getContext('2d'), w = c.width, h = c.height;
  g.fillStyle = '#16131f'; g.fillRect(0, 0, w, h);
  g.textAlign = 'center';
  g.fillStyle = '#c8c4d8'; g.font = `600 ${w * .06}px Poppins, sans-serif`; g.fillText(clock, w / 2, h * .07);
  g.fillStyle = '#ffffff'; g.font = `700 ${w * .1}px Poppins, sans-serif`; g.fillText('Ses Kaydı', w / 2, h * .19);
  g.strokeStyle = '#ff6a6a'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath();
  for (let i = 0; i < 26; i++) { const x = w * .12 + i * w * .03, a = 6 + Math.abs(Math.sin(i * 1.7 + wave * 7)) * 40 * (.4 + .6 * Math.abs(Math.sin(i * .5 + wave * 3))); g.moveTo(x, h * .4 - a); g.lineTo(x, h * .4 + a); }
  g.stroke();
  g.fillStyle = '#ffffff'; g.font = `600 ${w * .15}px Poppins, sans-serif`; g.fillText(mmss(sec), w / 2, h * .6);
  g.fillStyle = `rgba(232,57,63,${.55 + .45 * Math.abs(Math.sin(pulse * 3))})`; g.beginPath(); g.arc(w * .3, h * .66, w * .025, 0, 6.29); g.fill();
  g.fillStyle = '#ff8a8a'; g.font = `700 ${w * .055}px Poppins, sans-serif`; g.fillText('KAYITTA', w * .52, h * .675);
  g.strokeStyle = '#ffffff'; g.lineWidth = 8; g.beginPath(); g.arc(w / 2, h * .83, w * .14, 0, 6.29); g.stroke();
  g.fillStyle = '#e8393f'; g.beginPath(); g.roundRect(w / 2 - w * .065, h * .83 - w * .065, w * .13, w * .13, w * .02); g.fill();
}
// mutfak: kaydı dinler (oynatma) -> yedekler
function playScreen(c, { prog = 0, wave = 0 } = {}) {
  const g = c.getContext('2d'), w = c.width, h = c.height;
  g.fillStyle = '#1a1626'; g.fillRect(0, 0, w, h);
  g.textAlign = 'center';
  g.fillStyle = '#c8c4d8'; g.font = `600 ${w * .06}px Poppins, sans-serif`; g.fillText('23.48', w / 2, h * .07);
  g.fillStyle = '#ffffff'; g.font = `700 ${w * .085}px Poppins, sans-serif`; g.fillText('Dalga Kafe', w / 2, h * .18);
  g.fillStyle = '#9a96b4'; g.font = `500 ${w * .055}px Poppins, sans-serif`; g.fillText('Kayıt · 41:27', w / 2, h * .235);
  g.lineCap = 'round'; g.lineWidth = 7;
  for (let i = 0; i < 26; i++) { const x = w * .12 + i * w * .03, a = 6 + Math.abs(Math.sin(i * 1.3 + wave * 6)) * 38 * (.4 + .6 * Math.abs(Math.sin(i * .7 + wave * 2)));
    g.strokeStyle = i / 26 < prog ? '#ffcf5a' : '#5a566e'; g.beginPath(); g.moveTo(x, h * .42 - a); g.lineTo(x, h * .42 + a); g.stroke(); }
  g.fillStyle = '#3a3650'; g.fillRect(w * .1, h * .58, w * .8, h * .008);
  g.fillStyle = '#ffcf5a'; g.fillRect(w * .1, h * .58, w * .8 * prog, h * .008); g.beginPath(); g.arc(w * .1 + w * .8 * prog, h * .584, w * .025, 0, 6.29); g.fill();
  g.fillStyle = '#ffffff'; g.font = `600 ${w * .07}px Poppins, sans-serif`; g.fillText(mmss(prog * 2487), w / 2, h * .66);
  // duraklat simgesi (oynuyor)
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(w / 2, h * .82, w * .13, 0, 6.29); g.fill();
  g.fillStyle = '#1a1626'; g.fillRect(w / 2 - w * .05, h * .82 - w * .06, w * .035, w * .12); g.fillRect(w / 2 + w * .015, h * .82 - w * .06, w * .035, w * .12);
}
function backupScreen(c, { n = 0, hi = 0 } = {}) {
  const g = c.getContext('2d'), w = c.width, h = c.height;
  g.fillStyle = '#f2eef6'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#2a3a5a'; g.fillRect(0, 0, w, h * .13);
  g.textAlign = 'left'; g.fillStyle = '#ffffff'; g.font = `700 ${w * .08}px Poppins, sans-serif`; g.fillText('Paylaş · Kayıt', w * .07, h * .088);
  g.fillStyle = '#1a1630'; g.font = `600 ${w * .058}px Poppins, sans-serif`; g.fillText('Dalga Kafe · 41:27', w * .07, h * .21);
  const rows = [['☁', 'Bulut', 'yedeklendi'], ['✉', 'E-posta', 'gönderildi'], ['⚖', 'Av. Leyla Aksoy', 'gönderildi']];
  rows.forEach(([ic, a, b], i) => {
    const y = h * (.29 + i * .2), on = i < n;
    g.globalAlpha = on ? 1 : .35;
    g.fillStyle = i === 2 && hi > 0 ? '#fff2c8' : '#ffffff'; g.beginPath(); g.roundRect(w * .05, y, w * .9, h * .16, w * .04); g.fill();
    if (i === 2 && hi > 0) { g.strokeStyle = '#ffb83a'; g.lineWidth = w * .014; g.stroke(); }
    g.fillStyle = '#3a5a8a'; g.font = `700 ${w * .09}px Poppins, sans-serif`; g.textAlign = 'center'; g.fillText(ic, w * .16, y + h * .1);
    g.textAlign = 'left'; g.fillStyle = '#1a1630'; g.font = `700 ${w * .062}px Poppins, sans-serif`; g.fillText(a, w * .27, y + h * .07);
    g.fillStyle = '#6a6680'; g.font = `500 ${w * .05}px Poppins, sans-serif`; g.fillText(b, w * .27, y + h * .12);
    if (on) { g.fillStyle = '#3fbf6a'; g.beginPath(); g.arc(w * .86, y + h * .08, w * .05, 0, 6.29); g.fill();
      g.strokeStyle = '#ffffff'; g.lineWidth = w * .015; g.beginPath(); g.moveTo(w * .835, y + h * .08); g.lineTo(w * .855, y + h * .095); g.lineTo(w * .89, y + h * .062); g.stroke(); }
    g.globalAlpha = 1;
  });
}
function makeHandPhone(scene, body = '#c8d4e8') {
  const g = new THREE.Group(); scene.add(g);
  const b = new THREE.Mesh(new THREE.BoxGeometry(.08, .16, .009), flat(body)); b.position.z = -.006; g.add(b);
  const c = document.createElement('canvas'); c.width = 360; c.height = 720; const tex = texOf(c);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(.07, .14), new THREE.MeshBasicMaterial({ map: tex, color: HDR(1.15, 1.15, 1.15) })); scr.layers.set(1); g.add(scr);
  g.visible = false;
  return { g, c, tex };
}

// ---------------------------------------------------------------- kurulum
export async function setup(ctx) {
  C = ctx; WORDS = ctx.words; LINES = ctx.lines;
  DUR = +(LINES[LINES.length - 1].end + 1.2 + END).toFixed(2);
  const scene = ctx.scene; scene.background = new THREE.Color('#2a2438');
  try { await document.fonts.load('600 40px Poppins'); await document.fonts.load('700 40px Poppins'); await document.fonts.load('800 40px Poppins'); } catch (e) { /* yedek */ }
  sets.k = kafeIc(scene);
  sets.mt = mutfak(scene);
  // antre akşam: güneş kapalı; kapının solunda görünen sıcak aplik (ana ışık), merdiven boşluğundan soğuk dolgu (D06 gibi)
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
  sets.mt.hemi.intensity = .95;
  cast.ayca = new Toon(LOOK.ayca, scene);
  cast.selin = new Toon(LOOK.selin, scene);
  cast.derya = new Toon(LOOK.derya, scene);
  cast.nihat = new Toon({ ...LOOK.nihat }, scene);
  dyn.armA = new Arm3D(scene, cast.ayca);
  dyn.own = makeHandPhone(scene);
  dyn.cam = cameraPath();
  const cue = (t, type, extra = {}) => CUES.push({ t: +t.toFixed(3), type, ...extra });
  cue(0, 'sabah', { dur: Lb('L07') - .05 });
  cue(Lb('L07') - .05, 'gece', { dur: DUR - END - Lb('L07') + .05 });
  cue(.3, 'kumas');
  cue(Wd('L01', 1) - .1, 'whoosh'); cue(Wd('L01', 3) - .1, 'whoosh');
  for (const id of ['L02', 'L03', 'L04', 'L05', 'L06', 'L08', 'L09', 'L10', 'L12']) cue(Lb(id) - .1, 'whoosh');
  cue(Wd('L02', 6), 'vurgu');
  cue(Wd('L05', 5) - .1, 'whoosh'); cue(Wd('L05', 8), 'vurgu');
  cue(Wd('L06', 4), 'kalp', { dur: Le('L06') - Wd('L06', 4) + .3 });
  cue(Lb('L07') + .1, 'klik');
  cue(Wd('L08', 0), 'kumas');
  cue(Wd('L09', 0) + .2, 'bildirim'); cue(Wd('L09', 2), 'bildirim'); cue(Wd('L09', 3), 'bildirim'); cue(Wd('L09', 5), 'vurgu');
  cue(Wd('L10', 4), 'vurgu');
  cue(Wd('L11', 3) - .2, 'kapi'); cue(Lb('L12') + .5, 'kapi_kapan');
  cue(Lb('L13') - .15, 'whoosh'); cue(Lb('L13'), 'kalp', { dur: Le('L13') - Lb('L13') + .4 });
  cue(Le('L13') + .3, 'vurgu'); cue(DUR - END, 'son', { dur: END });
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
  const Aa = cast.ayca, Se = cast.selin, De = cast.derya, Nn = cast.nihat;
  dyn.armA.hide(); dyn.own.g.visible = false;
  let look;
  const inKafe = t < Lb('L07') - .05;
  const inAntre = t >= Lb('L11') - .05;

  if (inKafe) {
    // ================= KAFE İÇİ (ikindi)
    const tint = [.99, .98, .98];
    const St = sets.k, SUN = V(803.6, 3.6, -8.1);
    Nn.hide(); St.setDoor(0);
    // telefon: kayıt sürüyor (kırk bir dakikaya yaklaşıyor); Ayça telefonu masada öne iter
    const push = ramp(t, .15, Wd('L01', 1) - .2);
    St.phone.position.set(PH.x - .01 * push, PH.y, PH.z + .05 * push);
    const sec = 39 * 60 + 2 + t;
    const psk = Math.floor(sec) + '/' + Math.round(t * 10);
    if (psk !== dyn.psk) { recScreen(St.pc, { sec, clock: '15.04', pulse: t, wave: t }); St.pTex.needsUpdate = true; dyn.psk = psk; }
    // Ayça: arka masada oturur
    Aa.show(); Aa.place(AY.x, SIT, AY.z, cam, tint); Aa.castFrom(SUN);
    const reach = ramp(t, -.3, .15) * (1 - ramp(t, Wd('L01', 1) - .2, Wd('L01', 1) + .15));
    let noR = false;
    if (reach > .02) { noR = true; dyn.armA.set(1, Aa.toWorld(150, 640).lerp(V(St.phone.position.x + .02, PH.y + .02, St.phone.position.z - .07), reach), { sag: .04, tint }); }
    let ex = 'focused', lk = -.8, lid = .4, brow = .2, lookY = -.1;
    if (t < Wd('L01', 2)) { ex = 'focused'; lk = -.3; lookY = -.5; }
    else if (t < Lb('L02')) { ex = 'focused'; lk = -.8; lookY = -.15; lid = .42; }
    else if (t < Lb('L03')) { ex = t < Wd('L02', 3) ? 'focused' : 'surprised'; lk = -.8; brow = .35; }
    else if (t < Lb('L05')) { ex = 'worried'; lk = -.8; lookY = -.1; brow = .3; }
    else if (t < Lb('L06')) { ex = 'worried'; lk = -.8; brow = .35; }
    else if (t < Wd('L06', 4)) { ex = 'worried'; lk = -.7; lookY = -.2; brow = .35; }
    else { ex = 'focused'; lk = -.75; lookY = -.1; lid = .45; brow = .35; }
    Aa.draw({ expr: ex, look: lk, lookY, lid, brow, gazeX: lk * 1.1,
      blink: bl(14, A('L02'), Wd('L02', 3), A('L03'), A('L06'), Wd('L06', 4)),
      mouth: 0, noArmR: noR, armL: [14, 10], armR: [14, 10], lit: 1, shade: SH, rim: { color: '#ffd49a', a: .55 } });
    // Selin: ön masanın solunda
    Se.show(); Se.place(SE.x, SIT, SE.z, cam, tint); Se.castFrom(SUN);
    {
      let x = 'neutral', l = .6, li = .32, b = 0, tilt = 0;
      if (t < Lb('L03')) { x = t < Wd('L02', 6) ? 'neutral' : 'surprised'; l = .7; b = .2; }
      else if (t < Lb('L04')) { x = 'worried'; l = .85; b = .3; tilt = -4; }
      else if (t < Lb('L05')) { x = 'worried'; l = .8; b = .3; }
      else { x = 'neutral'; l = .75; li = .38; b = .2; }
      Se.draw({ expr: x, look: l, lookY: 0, lid: li, brow: b, tilt, gazeX: l * 1.1,
        blink: bl(23, A('L03'), A('L04'), Wd('L02', 6)),
        mouth: talking('L03') ? flap(env, t) : 0, armL: [14, 10], armR: [14, 10], lit: 1, shade: SH, rim: { color: '#ffd49a', a: .5 } });
    }
    // Derya: ön masanın sağında
    De.show(); De.place(DE.x, SIT, DE.z, cam, tint); De.castFrom(SUN);
    {
      let x = 'neutral', l = -.55, li = .42, ly = 0;
      if (t < Lb('L02')) { x = 'neutral'; l = -.6; li = .42; }
      else if (t < Lb('L03')) { x = t < Wd('L02', 6) ? 'neutral' : 'smug'; l = -.5; li = .45; }
      else if (t < Lb('L04')) { x = 'neutral'; l = -.65; li = .4; }
      else if (t < Lb('L05')) { x = 'smug'; l = -.35; li = .48; ly = -.05; }
      else if (t < Wd('L05', 5)) { x = 'angry'; l = -.4; li = .4; }
      else { x = 'smug'; l = -.3; li = .5; ly = -.05; }
      De.draw({ expr: x, look: l, lookY: ly, lid: li, brow: 0, gazeX: l * 1.1,
        blink: bl(31, A('L02'), Wd('L02', 6), A('L04'), A('L05'), Wd('L05', 5)),
        mouth: talking('L02') || talking('L04') || talking('L05') ? flap(env, t) : 0,
        armL: [14, 10], armR: [14, 10], lit: 1, shade: SH, rim: { color: '#ffd49a', a: .5 } });
    }
    const onPhone = t > Wd('L01', 1) - .1 && t < Wd('L01', 3) - .1;
    const onA0 = t < Wd('L01', 1) - .1;
    const onS = t > Lb('L03') - .1 && t < Lb('L04') - .1;
    const onD = (t > Lb('L02') - .1 && t < Lb('L03') - .1) || (t > Lb('L04') - .1 && t < Lb('L05') - .1) || (t > Wd('L05', 5) - .1 && t < Lb('L06') - .1);
    const onA = t > Lb('L06') - .1 || onA0;
    if (onPhone) look = { focus: f(PH), coc: 7, range: .25 };
    else if (onA) look = { focus: f(V(AY.x, 1.2, AY.z)), coc: 6, range: .8 };
    else if (onS) look = { focus: f(V(SE.x, 1.2, SE.z)), coc: 6, range: .8 };
    else if (onD) look = { focus: f(V(DE.x, 1.2, DE.z)), coc: 6, range: .8 };
    else look = { focus: f(V(799.6, 1.1, -1.4)), coc: 3, range: 2.0 };
    Object.assign(look, { sat: 1.1, lift: [.08, .08, .1], bloom: .6, vignette: .28, contrast: 1.06, tint: [1.03, 1.0, .97] });
  } else if (!inAntre) {
    // ================= MUTFAK (gece)
    const tint = [.98, .98, 1];
    const St = sets.mt;
    Se.hide(); De.hide(); Nn.hide();
    St.phone.visible = false; St.pglow.visible = false;
    const [gA, gD] = St.glasses; gA.visible = true; gD.visible = false;
    Aa.show(); Aa.place(AYM.x, 0, AYM.z, cam, tint); Aa.castFrom(V(MT.lamp.x, MT.lamp.y, MT.lamp.z));
    // telefon: adada (oynatma) -> L08'de ele (titrer, sonra durur) -> L09 yedekleme -> L10'da adaya geri
    const upB = Lb('L08') - .3, upE = Wd('L08', 1);
    const dnB = Wd('L10', 1), dnE = Wd('L10', 3);
    const up = ramp(t, upB, upE) * (1 - ramp(t, dnB, dnE));
    const shake = t > upE - .2 && t < Wd('L08', 4) ? (1 - ramp(t, Wd('L08', 3), Wd('L08', 4))) : 0;
    const flatP = PHA.clone().add(V(0, .008, 0));
    const pos = flatP.clone().lerp(HOLD, up).add(V(Math.sin(t * 47) * .007 * shake, Math.sin(t * 61) * .005 * shake, 0));
    const op = dyn.own; op.g.visible = true; op.g.position.copy(pos);
    const qFlat = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, .3));
    if (up > .97) op.g.lookAt(cam.position);
    else { const qUp = new THREE.Quaternion().setFromEuler(new THREE.Euler(-.15, 0, 0)); op.g.quaternion.slerpQuaternions(qFlat, qUp, up); }
    // ekran
    const backup = t > Lb('L09') - .3;
    const n = !backup ? 0 : t < Wd('L09', 0) + .2 ? 0 : t < Wd('L09', 2) ? 1 : t < Wd('L09', 3) ? 2 : 3;
    const hi = t > Wd('L09', 5) ? 1 : 0;
    const prog = .55 + .4 * ramp(t, Lb('L07'), Lb('L09'));
    const sk = backup ? 'b' + n + hi : 'p' + Math.round(t * 10);
    if (sk !== dyn.osk) { if (backup) backupScreen(op.c, { n, hi }); else playScreen(op.c, { prog, wave: t }); op.tex.needsUpdate = true; dyn.osk = sk; }
    let armTo = null;
    if (t > upB - .35 && t < dnE + .3) armTo = pos.clone().add(V(-.035, -.05, -.01));
    if (armTo) dyn.armA.set(-1, armTo, { sag: .05, tint });
    let ex = 'focused', lk = -.2, lid = .35, brow = .2, lookY = -.4;
    if (t < Lb('L08')) { ex = 'focused'; lk = -.2; lookY = -.5; lid = .42; brow = .25; }
    else if (t < Wd('L08', 4)) { ex = 'worried'; lk = -.45; lookY = -.3; brow = .35; }
    else if (t < Lb('L09')) { ex = 'focused'; lk = -.45; lookY = -.3; lid = .42; brow = .3; }
    else if (t < Lb('L10')) { ex = 'focused'; lk = -.45; lookY = -.3; lid = .38; }
    else if (t < Wd('L10', 4)) { ex = 'focused'; lk = .1; lookY = -.05; lid = .42; brow = .3; }
    else { ex = 'smug'; lk = .05; lookY = 0; lid = .46; brow = .25; }
    Aa.draw({ expr: ex, look: lk, lookY, lid, brow, gazeX: lk * 1.1,
      blink: bl(17, A('L08'), Wd('L08', 4), A('L09'), A('L10'), Wd('L10', 4)),
      mouth: 0, noArmL: !!armTo, armR: [14, 10], lit: 1, shade: SH, rim: { color: '#ffc890', a: .45 } });
    const phShot = t < Wd('L07', 3) - .1;
    const scrShot = t > Lb('L09') - .1 && t < Lb('L10') - .1;
    if (phShot) look = { focus: f(PHA), coc: 7, range: .25 };
    else if (scrShot) { look = { focus: f(HOLD), coc: 8, range: .2 }; Aa.hide(); dyn.armA.hide(); }
    else look = { focus: f(V(AYM.x, 1.45, AYM.z)), coc: 6, range: .8 };
    Object.assign(look, { sat: 1.1, lift: [.09, .08, .12], bloom: .55, vignette: .32, contrast: 1.06, tint: [1.02, .99, .98] });
  } else {
    // ================= ANTRE (akşam)
    const tint = [1, 1, 1];
    Se.hide(); De.hide();
    const open = ramp(t, Wd('L11', 3) - .1, Wd('L11', 4) + .2) * (1 - ramp(t, Lb('L12') + .4, Lb('L12') + .9));
    sets.an.pivot.rotation.y = open * 1.4; sets.an.doorLight.intensity = 1.2 * open;
    const inside = ramp(t, Wd('L11', 4) + .1, Lb('L12') + .4);
    if (open > .25 || t > Lb('L12')) {
      Nn.show(); Nn.place(lerp(N_KAPI.x, N_IN.x, inside), 0, lerp(N_KAPI.z, N_IN.z, inside), cam, tint); Nn.castFrom(V(99.7, 2.2, -1.9));
      let nEx = 'neutral', nLid = .38, nLk = -.55, nBrow = .1;
      if (t < Lb('L12')) { nEx = 'neutral'; nLid = .35; nLk = -.5; }
      else if (t < Lb('L13')) { nEx = 'worried'; nLid = .3; nLk = -.6; nBrow = .25; }
      else { nEx = 'neutral'; nLid = .42; nLk = -.6; }
      Nn.draw({ expr: nEx, look: nLk, lookY: 0, lid: nLid, brow: nBrow, gazeX: nLk * 1.1, blink: bl(9, A('L12'), A('L13')),
        mouth: talking('L12') ? flap(env, t) : 0,
        armL: [16, 20], armR: inside < 1 ? [55, 40] : [16, 14], propR: inside < 1 ? 'keys' : undefined,
        bob: inside > 0 && inside < 1 ? Math.abs(Math.sin(t * 9)) * 6 : 0, lit: -1, shade: EVE, rim: { color: '#ffb870', a: .55 } });
    } else Nn.hide();
    // Ayça: aynanın önünde, kollar kavuşuk, kapıya bakar
    Aa.show(); Aa.place(AY_AN.x, 0, AY_AN.z, cam, tint); Aa.castFrom(V(99.7, 2.2, -1.9));
    let ex = 'focused', lk = .7, lid = .35, brow = .2, lookY = 0;
    if (t < Wd('L11', 3)) { ex = 'focused'; lk = .6; lid = .4; }
    else if (t < Lb('L13')) { ex = 'focused'; lk = .75; lid = .38; brow = .25; }
    else if (t < Le('L13') - .8) { ex = 'focused'; lk = .55; lid = .45; brow = .35; }
    else { ex = 'smug'; lk = .5; lid = .45; brow = .3; }
    Aa.draw({ expr: ex, look: lk, lookY, lid, brow, gazeX: lk * 1.1, blink: bl(10, Wd('L11', 3), A('L13'), Le('L13') - .8),
      mouth: 0, armL: [60, 120], armR: [60, 120], lit: 1, shade: EVE, rim: { color: '#ffb870', a: .5 } });
    const onN = t > Lb('L12') - .1 && t < Lb('L13') - .15;
    if (onN) look = { focus: f(V(N_IN.x, 1.5, N_IN.z)), coc: 6, range: .8 };
    else if (t < Lb('L12') - .1) look = { focus: f(V(100.2, 1.3, -1.6)), coc: 3, range: 2.4 };
    else look = { focus: f(V(AY_AN.x, 1.4, AY_AN.z)), coc: 6, range: .8 };
    Object.assign(look, { sat: 1.1, lift: [.09, .08, .12], bloom: .6, vignette: .3, contrast: 1.06, tint: [1.04, .97, .96] });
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
