// Çapkın Nihat · Bölüm 21 · "Tanık" (2. sezon, 5. bölüm)
// Setler: ATÖLYE akşam (x≈900, `atolye`) → sert kesme L12 → DEPO KORİDORU gece yarısı (x≈1100, `depo`, ev.js'e yeni eklendi).
// D20'nin sorusu ilk on saniyede cevaplanır: Ayça tezgâha eski bir fotoğraf makinesi koyar, Selin kendi ağzıyla söyler: fotoğrafı O çekmiş.
// Yeni bilgi: fotoğraf hatıra değil, Derya'nın Nihat'a kurduğu tuzağın kanıtı; Selin'i apartmana da Derya taşımış.
// Ayça hamle yapar: Selin'i tanığa çevirir. Selin bileziği çıkarır, Derya'nın deposunun anahtarını bırakır.
// Son merak (yeni tür: ışık / içerideki biri): deponun kilidi açık, kepengin altından ışık sızıyor, içeride ayaklar geziyor.
// Sesler: Ayça (iç ses + L05, L09) Vindemiatrix, Selin Leda (L03, L06, L08, L11). Nihat ve Derya yalnız fotoğrafta.
import * as THREE from 'three';
import { Toon, Arm3D, flap, blinkAt } from '/engine/src/toon.js';
import { CamPath, smoother } from '/engine/src/camera.js';
import { flat } from '/engine/src/paint.js';
import { glow } from '/engine/src/fx.js';
import { LOOK as KADRO } from '/lib/kadro.js';
import { atolye, AT, depo, DP, V, HDR, texOf } from '/lib/ev.js';

export const NAME = 'capkin-nihat-21';
export const FPS = 30;
export let DUR = 50;
export const CUES = [];
export const LOOK = KADRO;
export const BOLUM = { no: 21, ad: 'Tanık', soru: 'Sence içerideki kim: Derya mı, Nihat mı?', sonraki: '22. BÖLÜM YARIN 20.00' };

const S = smoother;
const ramp = (t, a, b) => S((t - a) / (b - a));
const lerp = (a, b, k) => a + (b - a) * k;
let C, LINES, WORDS, cast = {}, sets = {}, dyn = {};
const Lb = id => LINES.find(l => l.id === id).start;
const Le = id => LINES.find(l => l.id === id).end;
const Wd = (id, n) => WORDS.filter(w => w.line === id)[n].start;
const END = 3.2;

const AY = AT.ayca, TOP = AT.top;
const SE = V(901.3, 0, -.4);                          // Selin: müşteri tarafında, tezgâhın önünde sağda
const PHOTO = V(900.93, TOP + .006, -.87), PHS = 1.3;  // D20'deki fotoğraf, tezgâhın üstünde
const CAMP = V(901.27, TOP, -.98);                    // eski fotoğraf makinesi
const CAMH = V(901.07, 1.11, -.12);                   // Selin'in elinde
const BRP = V(901.1, TOP + .012, -.82), KEYP = V(901.22, TOP + .008, -.8);
const DA = DP.ayca;
const closeCam = (p, fov = 26, dy = .42, dz = .36) => [[p.x, p.y + dy, p.z + dz], [p.x, p.y, p.z], fov];
const ACAM = [900.6, 1.5, 1.45], ACAM2 = [900.55, 1.49, 1.15], AL = [AY.x, 1.42, AY.z];
const SCAM = [SE.x + .13, 1.5, SE.z + 2.35], SCAM2 = [SE.x + .1, 1.49, SE.z + 2.1], SL = [SE.x, 1.38, SE.z];
const WIDE = [901.07, 1.64, 2.75], WIDEL = [901.04, 1.2, -1.05];
const cutT = () => Lb('L12') - .12;

// ---------------------------------------------------------------- kamera
function cameraPath() {
  const k = [];
  const key = (t, pos, look, fov, move = 'glide', dur = .6, extra = {}) => k.push({ t, pos, look, fov, move, dur, ...extra });
  const hold = { creep: .07, drift: .02 }, cl = { creep: .05, drift: .01 };
  const on = (t, cam, l, fov = 36, move = 'whip', dur = .28) => key(t, cam, l, fov, move, dur, hold);
  const close = (t, p, fov, dy, dz, move = 'whip', dur = .28) => { const [a, b, f] = closeCam(p, fov, dy, dz); key(t, a, b, f, move, dur, cl); };
  // "Fotoğrafı çeken kimdi?" -> fotoğraf, Ayça'nın eli
  close(0, PHOTO, 37, .48, .34, 'cut', 0);
  // "Tezgâha eski bir..." -> Ayça makineyi koyar -> "makinesi koydum" makine yakın
  on(Wd('L01', 3) - .1, [900.85, 1.5, 1.5], [900.78, 1.3, -1.6], 38);
  close(Wd('L01', 6) - .1, V(CAMP.x, CAMP.y + .045, CAMP.z), 36, .3, .72);
  // "Sonra alt kat komşumuz Selin'i" -> geniş: Selin girer -> "kahveye" Selin yakın
  key(Lb('L02') - .1, WIDE, WIDEL, 42, 'whip', .3, hold);
  // Selin makineyi alır
  on(Lb('L03') - .1, SCAM, SL, 37);
  on(Wd('L03', 3) - .1, SCAM2, SL, 37, 'glide', .9);
  // "Kimse sormadan söyledi." -> Ayça
  on(Lb('L04') - .1, ACAM, AL);
  on(Wd('L04', 3) - .1, ACAM2, AL, 34, 'glide', .9);
  // Ayça: "Bu fotoğrafı da onunla mı çektin?" -> fotoğraf -> Selin'in yüzü
  close(Lb('L05') - .1, PHOTO, 37, .48, .34);
  on(Wd('L05', 3) - .1, ACAM2, AL, 35);
  on(Le('L05') + .02, SCAM, SL, 36);
  // Selin itiraf eder
  on(Wd('L06', 3) - .1, SCAM2, SL, 35, 'glide', .9);
  // "Demek aşk değildi." -> kalp çatlar; "Derya, Nihat'a..." -> Ayça
  close(Lb('L07') - .1, V(PHOTO.x, PHOTO.y, PHOTO.z - .01), 36, .48, .34);
  on(Wd('L07', 3) - .1, ACAM, AL);
  // Selin
  on(Lb('L08') - .1, SCAM2, SL, 35);
  // Ayça şartını söyler: geniş -> yakın
  key(Lb('L09') - .1, WIDE, WIDEL, 42, 'whip', .3, hold);
  on(Wd('L09', 4) - .1, ACAM2, AL, 34);
  // bilezik ve anahtar
  close(Lb('L10') - .1, V(901.16, TOP, -.83), 40, .46, .38);
  // "Derya'nın deposu." -> anahtarın etiketi; "Yarın sabah boşaltacak." -> Selin
  close(Lb('L11') - .1, V(KEYP.x - .025, KEYP.y, KEYP.z - .005), 27, .42, .32, 'glide', .5);
  on(Wd('L11', 2) - .1, SCAM2, SL, 35);
  // ---- DEPO: "Sabahı beklemedim." geniş
  key(cutT(), [1100.12, 1.5, 2.35], [1100.08, 1.38, -2.2], 42, 'cut', 0, { creep: .1, drift: .02 });
  // "Gece yarısı o kapının önündeydim." -> kilit: açık
  key(Wd('L12', 4) - .1, [DP.lock.x + .1, DP.lock.y + .16, DP.lock.z + 1.0], [DP.lock.x + .03, DP.lock.y, DP.lock.z], 32, 'whip', .3, cl);
  // "Ama kapının altından ışık sızıyordu." -> yere yakın
  key(Lb('L13') - .1, [1100.02, .8, .55], [1099.9, .3, -2.6], 36, 'whip', .3, { creep: .08, drift: .015 });
  // "İçeride kim vardı?" -> Ayça
  on(Wd('L13', 5) - .1, [DA.x + .06, 1.5, DA.z + 3.05], [DA.x - .03, 1.42, DA.z], 35);
  key(Le('L13') + .3, [DA.x + .04, 1.49, DA.z + 2.75], [DA.x - .02, 1.43, DA.z], 34, 'glide', 1.6, hold);
  return new CamPath(k, { fps: FPS });
}

// ---------------------------------------------------------------- nesneler
// D19'daki fotoğrafın aynısı (sahil, kalp) + Nihat'ın Derya'nın omzuna attığı kolu ve kolundaki altın saat
function drawPhoto(c, br = 0) {
  const g = c.getContext('2d'); g.setTransform(3, 0, 0, 3, 0, 0);
  g.fillStyle = '#f8f4ee'; g.fillRect(0, 0, 480, 360);
  const X0 = 18, Y0 = 18, W = 444, H = 290;
  let gr = g.createLinearGradient(0, Y0, 0, Y0 + H); gr.addColorStop(0, '#f6b88a'); gr.addColorStop(.45, '#f4d4a8'); gr.addColorStop(.46, '#4a8ab8'); gr.addColorStop(.7, '#3a6a9a'); gr.addColorStop(.71, '#e8d0a0'); gr.addColorStop(1, '#d8b888');
  g.fillStyle = gr; g.fillRect(X0, Y0, W, H);
  g.fillStyle = '#ffe8a0'; g.beginPath(); g.arc(380, 120, 26, 0, 6.29); g.fill();
  const ink = '#2a1a2c';
  const head = (x, y, r) => { g.fillStyle = '#ffffff'; g.strokeStyle = ink; g.lineWidth = 5; g.beginPath(); g.ellipse(x, y, r, r * .93, 0, 0, 6.29); g.fill(); g.stroke();
    g.fillStyle = ink; for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * r * .3, y - r * .05, r * .12, 0, Math.PI); g.fill(); }
    g.lineWidth = 4; g.beginPath(); g.arc(x, y + r * .28, r * .22, .3, Math.PI - .3); g.stroke(); };
  // Nihat (sol): bordo gömlek, jöleli siyah saç
  g.fillStyle = '#8a2a3a'; g.strokeStyle = ink; g.lineWidth = 5; g.beginPath(); g.roundRect(110, 210, 110, 110, 36); g.fill(); g.stroke();
  g.fillStyle = '#1f1a22'; g.beginPath(); g.ellipse(165, 150, 62, 44, 0, Math.PI, 0); g.fill();
  head(165, 170, 56);
  // Derya (sağ): sarı kazak, koyu bob saç
  g.fillStyle = '#e0b23a'; g.beginPath(); g.roundRect(250, 215, 104, 105, 36); g.fill(); g.stroke();
  g.fillStyle = '#1a1418'; g.beginPath(); g.ellipse(302, 172, 68, 66, 0, Math.PI * .9, Math.PI * 2.1); g.fill();
  head(302, 178, 54);
  g.fillStyle = 'rgba(244,166,176,.6)'; for (const x of [284, 320]) { g.beginPath(); g.ellipse(x, 194, 10, 5, 0, 0, 6.29); g.fill(); }
  // aralarında kalp: br ile ortadan çatlayıp iki yana düşer
  for (const sd of [-1, 1]) { g.save(); g.translate(234 + sd * 9 * br, 118 - 34 * br); g.rotate(sd * .42 * br); g.scale(1 + .5 * br, 1 + .5 * br);
    g.beginPath(); if (br > .02) { g.moveTo(0, -40); g.lineTo(0, -9); g.lineTo(4, -3); g.lineTo(-4, 4); g.lineTo(3, 10); g.lineTo(0, 40); g.lineTo(sd * 60, 40); g.lineTo(sd * 60, -40); g.closePath(); } else g.rect(sd < 0 ? -60 : -1, -40, 61, 80); g.clip();
    const s = 16; g.fillStyle = br > .02 ? '#b03a5a' : '#e8394a'; g.beginPath(); g.moveTo(0, s * .9); g.bezierCurveTo(-s * 1.5, -s * .1, -s * .7, -s * 1.1, 0, -s * .35); g.bezierCurveTo(s * .7, -s * 1.1, s * 1.5, -s * .1, 0, s * .9); g.fill(); g.restore(); }
  // Nihat'ın kolu ve saati
  g.lineCap = 'round'; g.strokeStyle = ink; g.lineWidth = 11; g.beginPath(); g.moveTo(206, 238); g.quadraticCurveTo(216, 284, 266, 258); g.stroke();
  g.fillStyle = ink; g.beginPath(); g.arc(270, 256, 11, 0, 6.29); g.fill();
  g.fillStyle = '#e8b84a'; g.lineWidth = 2.5; g.beginPath(); g.arc(243, 266, 11, 0, 6.29); g.fill(); g.stroke();
  g.fillStyle = '#f6fbff'; g.beginPath(); g.arc(243, 266, 7.5, 0, 6.29); g.fill();
  g.lineWidth = 1.6; g.beginPath(); g.moveTo(243, 261); g.lineTo(243, 266); g.lineTo(247, 268); g.stroke();
}
// eski fotoğraf makinesi: bordo deri gövde, gümüş üst, mercek +z'ye bakar
function makeCamera(scene) {
  const g = new THREE.Group(); scene.add(g); const m = (geo, col, x, y, z, rx = 0) => { const o = new THREE.Mesh(geo, flat(col)); o.position.set(x, y, z); o.rotation.x = rx; g.add(o); return o; };
  m(new THREE.BoxGeometry(.2, .082, .06), '#d8606a', 0, .041, 0); m(new THREE.BoxGeometry(.2, .034, .062), '#ffffff', 0, .099, 0); m(new THREE.BoxGeometry(.064, .026, .05), '#ffffff', 0, .128, 0);
  m(new THREE.BoxGeometry(.202, .006, .064), '#4a2436', 0, .08, 0);
  m(new THREE.CylinderGeometry(.042, .044, .034, 28), '#ffffff', 0, .05, .045, Math.PI / 2); m(new THREE.CylinderGeometry(.034, .034, .02, 28), '#4a3450', 0, .05, .066, Math.PI / 2);
  const gl = new THREE.Mesh(new THREE.CircleGeometry(.026, 28), new THREE.MeshBasicMaterial({ color: HDR(.3, .5, .95) })); gl.position.set(0, .05, .0775); g.add(gl);
  const hi = new THREE.Mesh(new THREE.CircleGeometry(.007, 16), new THREE.MeshBasicMaterial({ color: HDR(1.1, 1.15, 1.2) })); hi.position.set(-.009, .06, .0785); g.add(hi);
  const ff = new THREE.Mesh(new THREE.PlaneGeometry(.036, .016), new THREE.MeshBasicMaterial({ color: HDR(.75, .9, 1.1) })); ff.position.set(0, .128, .0265); g.add(ff);
  m(new THREE.CylinderGeometry(.011, .011, .014, 14), '#d84a4a', .074, .122, 0); m(new THREE.CylinderGeometry(.018, .018, .012, 16), '#b8b0c0', -.07, .121, 0);
  m(new THREE.CylinderGeometry(.012, .012, .006, 14), '#f4d88a', .072, .1, .032, Math.PI / 2);
  g.scale.setScalar(1.2); return g;
}
// anahtar + "DEPO 12" etiketi; düz (xy düzleminde) kurulur
function makeKey(scene) {
  const g = new THREE.Group(); scene.add(g); const gold = flat('#ffd890');
  const r = new THREE.Mesh(new THREE.TorusGeometry(.02, .006, 10, 24), gold); g.add(r);
  const s = new THREE.Mesh(new THREE.CylinderGeometry(.005, .005, .07, 10), gold); s.position.y = .055; g.add(s);
  for (const y of [.07, .084]) { const d = new THREE.Mesh(new THREE.BoxGeometry(.018, .008, .007), gold); d.position.set(.011, y, 0); g.add(d); }
  const c = document.createElement('canvas'); c.width = 420; c.height = 240; const q = c.getContext('2d');
  q.fillStyle = '#f2e6cc'; q.beginPath(); q.roundRect(4, 4, 412, 232, 40); q.fill(); q.strokeStyle = '#2a1a2c'; q.lineWidth = 10; q.stroke(); q.fillStyle = '#2a1a2c'; q.beginPath(); q.arc(48, 120, 17, 0, 6.29); q.fill();
  q.textAlign = 'center'; q.font = '800 84px Poppins, sans-serif'; q.fillStyle = '#b8323a'; q.fillText('DEPO', 238, 108); q.fillStyle = '#2a1a2c'; q.fillText('12', 238, 198);
  const tg = new THREE.Mesh(new THREE.PlaneGeometry(.084, .048), new THREE.MeshBasicMaterial({ map: texOf(c), color: HDR(.95, .92, .88), transparent: true, side: THREE.DoubleSide })); tg.position.set(-.052, -.034, .003); tg.rotation.z = .3; g.add(tg);
  g.visible = false; return g;
}
// burgulu altın bilezik (D07-D08)
class Helix extends THREE.Curve {
  constructor(r, a, n, ph) { super(); this.r = r; this.a = a; this.n = n; this.ph = ph; }
  getPoint(u, out = new THREE.Vector3()) {
    const th = u * Math.PI * 2, w = th * this.n + this.ph, rr = this.r + Math.cos(w) * this.a;
    return out.set(Math.cos(th) * rr, Math.sin(th) * rr, Math.sin(w) * this.a);
  }
}
function makeBracelet(scene) {
  const g = new THREE.Group(); scene.add(g);
  const gold = new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(1.0, .68, .2) });
  for (const ph of [0, Math.PI]) { const m = new THREE.Mesh(new THREE.TubeGeometry(new Helix(.03, .005, 16, ph), 220, .0045, 6, true), gold); m.layers.set(1); g.add(m); }
  const spark = glow(scene, [0, 0, 0], '#fff2c0', .06, 0);
  g.visible = false;
  return { g, spark };
}

// ---------------------------------------------------------------- kurulum
export async function setup(ctx) {
  C = ctx; WORDS = ctx.words; LINES = ctx.lines;
  DUR = +(LINES[LINES.length - 1].end + 1.2 + END).toFixed(2);
  const scene = ctx.scene; scene.background = new THREE.Color('#2a2438');
  try { for (const f of ['500', '600', '700', '800']) await document.fonts.load(f + ' 40px Poppins'); } catch (e) { /* yedek */ }
  sets.at = atolye(scene); sets.dp = depo(scene);
  // tezgâhın önündeki sabit tiramisu tabağı kalksın: yerine fotoğraf ve makine gelecek
  sets.at.g.children.forEach(o => { if (Math.abs(o.position.x - AT.slice.x) < .1 && Math.abs(o.position.z - AT.slice.z) < .06 && o.position.y > TOP && o.position.y < TOP + .1) o.visible = false; });
  cast.ayca = new Toon(LOOK.ayca, scene); cast.selin = new Toon(LOOK.selin, scene);
  dyn.armA = new Arm3D(scene, cast.ayca); dyn.armS = new Arm3D(scene, cast.selin); dyn.armS2 = new Arm3D(scene, cast.selin);
  const pc = document.createElement('canvas'); pc.width = 1440; pc.height = 1080; drawPhoto(pc, 0); dyn.pc = pc; dyn.ptex = texOf(pc); dyn.pbr = 0;
  dyn.photo = new THREE.Mesh(new THREE.PlaneGeometry(.16 * PHS, .12 * PHS), new THREE.MeshBasicMaterial({ map: dyn.ptex, color: HDR(.94, .9, .88) })); dyn.photo.rotation.x = -Math.PI / 2; scene.add(dyn.photo);
  dyn.camera = makeCamera(scene); dyn.key = makeKey(scene); dyn.br = makeBracelet(scene);
  dyn.cam = cameraPath();
  const cue = (t, type, extra = {}) => CUES.push({ t: +t.toFixed(3), type, ...extra });
  cue(0, 'gece', { dur: DUR - END });
  cue(.15, 'kumas'); cue(Wd('L01', 3) - .1, 'whoosh'); cue(Wd('L01', 5), 'klik'); cue(Wd('L01', 6) - .1, 'whoosh');
  for (const id of ['L02', 'L03', 'L04', 'L05', 'L07', 'L08', 'L09', 'L10', 'L13']) cue(Lb(id) - .1, 'whoosh');
  cue(Lb('L02') + .05, 'kapi'); cue(Wd('L03', 1), 'kumas');
  cue(Wd('L05', 3) - .1, 'whoosh'); cue(Le('L05') + .05, 'vurgu'); cue(Wd('L07', 1) - .05, 'klik'); cue(Wd('L07', 3) - .1, 'whoosh');
  cue(Wd('L09', 4) - .1, 'whoosh'); cue(Wd('L10', 1), 'klik'); cue(Wd('L10', 5), 'klik'); cue(Wd('L11', 2) - .1, 'whoosh');
  cue(cutT(), 'kapi_kapan'); cue(Wd('L12', 4) - .1, 'whoosh'); cue(Wd('L12', 5), 'klik');
  cue(Wd('L13', 3), 'vurgu'); cue(Wd('L13', 5) - .1, 'whoosh');
  cue(Lb('L13'), 'kalp', { dur: Le('L13') - Lb('L13') + .4 });
  cue(Le('L13') + .3, 'vurgu'); cue(DUR - END, 'son', { dur: END });
}

// ---------------------------------------------------------------- her kare
const EVE = '#d8c8e0', NIGHT = '#b8bce4';
export function frame(t, ctx) {
  const { cam, env } = ctx;
  const cp = dyn.cam.apply(cam, t);
  const A = id => Lb(id) - 2 / FPS;
  const talking = id => t > Lb(id) - .02 && t < Le(id) + .05;
  const bl = (seed, ...sw) => blinkAt(t, seed, sw, FPS);
  const f = p => cam.position.distanceTo(p);
  const on = (a, b) => t > a - .1 && t < b - .1;
  const Aa = cast.ayca, Ss = cast.selin, inDepo = t >= cutT() - 1e-4;
  const tint = inDepo ? [.93, .95, 1.04] : [1, .99, 1];
  dyn.armA.hide(); dyn.armS.hide(); dyn.armS2.hide();
  sets.at.g.visible = sets.at.L.visible = !inDepo; sets.dp.g.visible = sets.dp.L.visible = inDepo;
  dyn.photo.visible = dyn.camera.visible = !inDepo; dyn.br.g.visible = dyn.br.spark.visible = false; dyn.key.visible = false;
  let look;

  if (!inDepo) {
    const LAMP = V(900.45, 2.25, -1.15);
    // fotoğraf: ilk saniyede Ayça'nın eliyle iner; L07'de üstündeki kalp çatlar
    const pIn = ramp(t, -.35, .7);
    dyn.photo.position.copy(PHOTO).add(V(.02 * (1 - pIn), .07 * (1 - pIn), -.02 * (1 - pIn))); dyn.photo.rotation.z = -.1 - .1 * (1 - pIn);
    const br = Math.round(ramp(t, Wd('L07', 1) - .25, Wd('L07', 1) + .25) * 12) / 12; if (br !== dyn.pbr) { dyn.pbr = br; drawPhoto(dyn.pc, br); dyn.ptex.needsUpdate = true; }
    // makine: L01'de Ayça koyar; L03'te Selin alır; L04'te tezgâha geri döner
    const cIn = ramp(t, Wd('L01', 3) - .1, Wd('L01', 5) + .15), up = ramp(t, Lb('L03') - .35, Wd('L03', 1) + .1) * (1 - ramp(t, Lb('L04') + .1, Lb('L04') + .9));
    dyn.camera.visible = t > Wd('L01', 3) - .3;
    dyn.camera.position.copy(CAMP).add(V(-.18 * (1 - cIn), .2 * (1 - cIn), -.12 * (1 - cIn))).lerp(CAMH, up); dyn.camera.rotation.set(0, -.18 * (1 - up) + Math.sin(t * 2.2) * .12 * up, Math.sin(t * 3.1) * .05 * up);

    // bilezik + anahtar (L10): Selin'in eli bırakır
    const b0 = Lb('L10') - .1, b1 = Wd('L10', 1) + .15, k0 = Wd('L10', 3) - .2, k1 = Wd('L10', 5) + .1;
    const bIn = ramp(t, b0, b1), kIn = ramp(t, k0, k1);
    let sHand = null, sHand2 = null;
    if (up > .02) { sHand = dyn.camera.position.clone().add(V(-.125, .05, .02)); sHand2 = dyn.camera.position.clone().add(V(.125, .05, .02)); }
    if (t > b0) {
      dyn.br.g.visible = true; dyn.br.g.position.copy(BRP).add(V(.06 * (1 - bIn), .13 * (1 - bIn), .2 * (1 - bIn))); dyn.br.g.rotation.set(-Math.PI / 2, 0, 0); dyn.br.g.scale.setScalar(1.15);
      const sp = ramp(t, b1, b1 + .2) * (1 - ramp(t, b1 + .5, b1 + .9)); if (sp > .01) { dyn.br.spark.visible = true; dyn.br.spark.position.copy(BRP).add(V(.02, .02, .01)); dyn.br.spark.material.opacity = sp; }
      if (t > k0 + .02) { dyn.key.visible = true; dyn.key.position.copy(KEYP).add(V(.05 * (1 - kIn), .1 * (1 - kIn), .42 * (1 - kIn))); dyn.key.rotation.set(-Math.PI / 2, 0, -.25); }
      const r1 = ramp(t, b1 + .1, k0 + .05), r2 = ramp(t, k1 + .1, k1 + .6);
      if (t < k0 + .02) sHand2 = dyn.br.g.position.clone().add(V(.04 + .05 * r1, .014 + .08 * r1, .02 + .12 * r1));
      else if (r2 < 1) sHand2 = dyn.key.position.clone().add(V(.018 + .05 * r2, .016 + .08 * r2, .03 + .16 * r2));
    }
    // Ayça'nın eli
    let hand = null;
    if (t < Wd('L01', 3) - .3) { const r = ramp(t, .8, 1.4); hand = dyn.photo.position.clone().add(V(-.07, .012 + .06 * r, -.085 - .12 * r)); }
    else if (t < Wd('L01', 6) + .6 && dyn.camera.visible) { const r = ramp(t, Wd('L01', 6) + .1, Wd('L01', 6) + .6); hand = dyn.camera.position.clone().add(V(-.125 - .05 * r, .06 + .08 * r, -.01 - .12 * r)); }
    else if (t > Lb('L05') - .35 && t < Wd('L05', 3)) hand = dyn.photo.position.clone().add(V(-.05, .014, -.07));
    Aa.show(); Aa.place(AY.x, 0, AY.z, cam, tint); Aa.castFrom(LAMP);
    if (hand) dyn.armA.set(1, hand, { sag: .06, tint });
    {
      let ex = 'focused', lk = .5, lid = .42, brow = .28, lookY = 0;
      if (t < Lb('L02')) { ex = 'focused'; lk = .35; lookY = -.35; }
      else if (t < Lb('L04')) { ex = 'smile'; lk = .55; lookY = -.05; }
      else if (t < Lb('L05')) { ex = 'smug'; lk = .45; }
      else if (t < Lb('L06')) { ex = 'focused'; lk = .6; }
      else if (t < Lb('L08')) { ex = t < Wd('L07', 6) ? 'focused' : 'angry'; lk = .35; lookY = -.15; }
      else if (t < Lb('L09')) { ex = 'focused'; lk = .6; }
      else if (t < Lb('L10')) { ex = t < Wd('L09', 4) ? 'focused' : 'proud'; lk = .58; }
      else { ex = 'smug'; lk = .5; lookY = -.1; }
      Aa.draw({ expr: ex, look: lk, lookY, lid, brow, gazeX: lk * 1.1,
        blink: bl(31, A('L02'), A('L04'), A('L05'), Wd('L07', 3), Wd('L07', 6), A('L09'), Wd('L09', 4)),
        mouth: talking('L05') || talking('L09') ? flap(env, t) : 0,
        noArmR: !!hand, armL: [14, 10], armR: [14, 10], lit: 1, shade: EVE, rim: { color: '#ffc890', a: .45 } });
    }
    // Selin: L02'de kapıdan yürüyüp tezgâhın önüne gelir
    const inn = ramp(t, Lb('L02') - .2, Wd('L02', 5));
    if (t > Lb('L02') - .2) {
      Ss.show(); Ss.place(lerp(899.3, SE.x, inn), 0, lerp(.1, SE.z, inn), cam, tint); Ss.castFrom(LAMP);
      if (sHand) dyn.armS.set(-1, sHand, { sag: .1, tint }); if (sHand2) dyn.armS2.set(1, sHand2, { sag: .1, tint });
      if (sHand2 && t < Lb('L05')) { const d = sHand2.clone().sub(Ss.shoulder(1)).normalize(); dyn.br.g.visible = true; dyn.br.g.scale.setScalar(1); dyn.br.g.position.copy(sHand2).addScaledVector(d, -.07); dyn.br.g.quaternion.setFromUnitVectors(V(0, 0, 1), d); }
      let ex = 'smile', lk = -.5, lookY = 0, brow = .3, sweat = 0;
      if (t < Lb('L03')) { ex = 'smile'; lk = inn < 1 ? .6 : -.45; }
      else if (t < Lb('L04')) { ex = t < Wd('L03', 3) ? 'grin' : 'smile'; lk = -.2; lookY = -.3; }
      else if (t < Lb('L05')) { ex = 'smile'; lk = -.5; }
      else if (t < Wd('L06', 3)) { ex = 'surprised'; lk = -.45; lookY = -.1; sweat = ramp(t, Le('L05'), Le('L05') + .3); }
      else if (t < Lb('L08')) { ex = 'worried'; lk = -.3; lookY = -.2; sweat = 1; }
      else if (t < Lb('L09')) { ex = 'worried'; lk = -.5; lookY = -.1; }
      else if (t < Lb('L11')) { ex = 'worried'; lk = -.4; lookY = -.35; }
      else { ex = 'focused'; lk = -.5; }
      Ss.draw({ expr: ex, look: lk, lookY, brow, sweat, gazeX: lk * 1.1, bob: inn > 0 && inn < 1 ? Math.abs(Math.sin(t * 9)) * 6 : 0,
        blink: bl(47, A('L03'), Wd('L03', 3), A('L04'), Le('L05'), Wd('L06', 3), A('L08'), A('L11')),
        mouth: ['L03', 'L06', 'L08', 'L11'].some(talking) ? flap(env, t) : 0,
        noArmL: !!sHand, noArmR: !!sHand2, armL: [14, 10], armR: [14, 10], lit: -1, shade: EVE, rim: { color: '#ffc890', a: .4 } });
    } else Ss.hide();

    if (t < Wd('L01', 3) - .1 || on(Lb('L05'), Wd('L05', 3)) || on(Lb('L07'), Wd('L07', 3))) look = { focus: f(PHOTO), coc: 7, range: .3 };
    else if (on(Wd('L01', 6), Lb('L02'))) look = { focus: f(CAMP), coc: 7, range: .3 };
    else if (on(Lb('L10'), Wd('L11', 2))) look = { focus: f(BRP), coc: 7, range: .25 };
    else if (on(Lb('L02'), Lb('L03')) || on(Lb('L09'), Wd('L09', 4))) look = { focus: f(V(901.1, 1.3, -.6)), coc: 3, range: 1.6 };
    else if (on(Lb('L03'), Lb('L04')) || (t > Le('L05') && t < Lb('L07') - .1) || on(Lb('L08'), Lb('L09')) || t > Wd('L11', 2) - .1) look = { focus: f(V(SE.x, 1.36, SE.z)), coc: 6, range: .8 };
    else look = { focus: f(V(AY.x, 1.42, AY.z)), coc: 6, range: .8 };
    Object.assign(look, { sat: 1.1, lift: [.09, .08, .12], bloom: .6, vignette: .3, contrast: 1.06, tint: [1.03, .98, .97] });
  } else {
    // ---------------- DEPO
    Ss.hide();
    const D = sets.dp, lit = Math.max(.55, ramp(t, Lb('L13') - .3, Wd('L13', 3) + .2));
    D.setLight(lit * (1 + .03 * Math.sin(t * 13)));
    // içerideki ayaklar: "sızıyordu" ile soldan sağa geçer
    const fw = (t - Wd('L13', 1)) / (Wd('L13', 5) - Wd('L13', 1)); D.feet.visible = fw > 0 && t < Wd('L13', 5) + .6; D.feet.position.x = DP.door.x - .95 + 1.2 * Math.max(0, fw); D.feet.position.y = Math.abs(Math.sin(t * 5)) * .012;
    // Ayça yürüyerek girer; kilide uzanır: kilit zaten açık
    const wk = ramp(t, cutT() - .5, Wd('L12', 1) + .7);
    Aa.show(); Aa.place(lerp(DA.x + .75, DA.x, wk), 0, DA.z, cam, tint); Aa.castFrom(V(1100, 2.8, -1.2));
    const h0 = Wd('L12', 4) - .3, h1 = Wd('L12', 5) + .1, hk = ramp(t, h0, h1), reach = t > h0 && t < Lb('L13') + .1;
    let hand = null;
    dyn.key.visible = t < Wd('L13', 5) - .1;
    if (reach) { dyn.key.position.copy(DP.lock).add(V(.2 - .1 * hk, -.07, .16 - .05 * hk)); dyn.key.rotation.set(0, 0, Math.PI / 2 + .25); hand = dyn.key.position.clone().add(V(.022, -.004, .012)); }
    else if (dyn.key.visible) { hand = V(Aa.mesh.position.x - .3, 1.0 + Math.sin(t * 2) * .008, DA.z + .12); dyn.key.position.copy(hand).add(V(-.012, .03, .02)); dyn.key.rotation.set(0, 0, .2); }
    if (hand) dyn.armA.set(-1, hand, { sag: .05, tint });
    let ex = 'focused', lk = -.45, lookY = 0, lid = .4, brow = .28;
    if (t < Lb('L13')) { ex = 'focused'; lookY = -.05; }
    else if (t < Wd('L13', 5)) { ex = 'surprised'; lookY = -.4; }
    else { ex = t < Le('L13') ? 'surprised' : 'focused'; lk = -.4; lookY = -.2; brow = .35; }
    Aa.draw({ expr: ex, look: lk, lookY, lid, brow, gazeX: lk * 1.1, bob: wk < 1 ? Math.abs(Math.sin(t * 9)) * 6 : 0,
      blink: bl(53, A('L13'), Le('L13')), mouth: 0, noArmL: !!hand, armL: [14, 10], armR: [14, 10], lit: -1, shade: NIGHT, rim: { color: '#ffb870', a: .4 } });
    if (on(Wd('L12', 4), Lb('L13'))) look = { focus: f(DP.lock), coc: 6, range: .35 };
    else if (on(Lb('L13'), Wd('L13', 5))) look = { focus: f(V(DP.door.x, .1, -2.5)), coc: 5, range: .8 };
    else if (t < Wd('L12', 4)) look = { focus: f(V(1100, 1.3, -2.1)), coc: 3, range: 1.6 };
    else look = { focus: f(V(DA.x, 1.42, DA.z)), coc: 4, range: 1.0 };
    Object.assign(look, { sat: 1.1, lift: [.09, .09, .14], bloom: .6, vignette: .3, contrast: 1.05, tint: [.99, .99, 1.03] });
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
    g.font = `600 ${28 * k}px Poppins, sans-serif`; g.fillStyle = '#ffffff'; g.fillText(`2. SEZON · ${BOLUM.no}. BÖLÜM · ${BOLUM.ad.toLocaleUpperCase('tr-TR')}`, W / 2, H * .085 + 44 * k);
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
