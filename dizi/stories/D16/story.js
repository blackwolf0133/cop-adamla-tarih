// Çapkın Nihat · Bölüm 16 · "Yeni Sayfa" (1. sezon finali)
// Üç set, iki sert kesme:
// (1) MUTFAK gece (x≈700, `mutfak`): D15'in sorusu ilk on saniyede cevaplanır — Ayça'nın sakladığı şey bir ihanet değil, bir anahtar:
//     üç aydır biriktirdiği parayla kiraladığı küçük dükkânın anahtarı. Ayça anahtarı kira sözleşmesinin üstüne bırakır.
//     Nihat: "Benden habersiz dükkân mı tuttun?" Ayça: "Sen benden habersiz koca bir hayat kurdun, Nihat."
// (2) ANTRE sabah (x≈100, `antre`, güneşli) — sert kesme L05: Ayça bavulunu kapının önüne koyar. Nihat'ın son hamlesi bir söz;
//     Ayça artık yalnızca kanıtlara inanır. Kapıda Derya'nın numarasını siler (on beş yıl, tek tuş).
// (3) ATÖLYE akşam (x≈900, `atolye`, ev.js'e yeni eklendi) — sert kesme L09: tabelada "AYÇA'NIN ATÖLYESİ", ilk tatlı tiramisu.
//     Kapanırken kapı çalar: buzlu camın ardında yüzü görünmeyen bir siluet: "Nihat Bey hakkında bilmediğiniz bir şey var." → 2. sezon.
// Sesler: Ayça (iç ses + L04) Vindemiatrix, Nihat Algenib, kapıdaki yabancı Charon (yüzü hiç gösterilmez).
// Zamanlar satır saatlerinden: Lb('L05') satır başı, Wd('L05', 3) satırın 4. kelimesi. İç ses satırlarında ağız oynamaz.
import * as THREE from 'three';
import { Toon, Arm3D, flap, blinkAt } from '/engine/src/toon.js';
import { CamPath, smoother } from '/engine/src/camera.js';
import { flat } from '/engine/src/paint.js';
import { LOOK as KADRO } from '/lib/kadro.js';
import { mutfak, MT, antre, atolye, AT, V, HDR, texOf } from '/lib/ev.js';

export const NAME = 'capkin-nihat-16';
export const FPS = 30;
export let DUR = 50;
export const CUES = [];
export const LOOK = KADRO;
export const BOLUM = { no: 16, ad: 'Yeni Sayfa', soru: 'Sence kapıdaki kim: gerçek Kaan mı?', sonraki: '2. SEZON · 17. BÖLÜM YARIN 20.00' };

const S = smoother;
const ramp = (t, a, b) => S((t - a) / (b - a));
const lerp = (a, b, k) => a + (b - a) * k;
let C, LINES, WORDS, cast = {}, sets = {}, dyn = {};
const Lb = id => LINES.find(l => l.id === id).start;
const Le = id => LINES.find(l => l.id === id).end;
const Wd = (id, n) => WORDS.filter(w => w.line === id)[n].start;
const END = 3.2;

// mutfak: Ayça sağda, Nihat solda (adanın ardında)
const AY = MT.ayca, NI = MT.derya, TOP = MT.top;
const KEY_HOLD = V(AY.x - .12, 1.08, AY.z + .4);
const KEY_REST = V(700.12, TOP + .012, -.58);
const SHEET_AT = V(700.1, TOP + .004, -.6);
// antre (sabah): Ayça kapının sağında, bavul solunda; Nihat solda
const AY_AN = V(100.98, 0, -1.55), N_AN = V(99.72, 0, -1.3);
const BAG0 = V(100.78, 0, -1.3), BAG1 = V(100.52, 0, -1.72);
const PH_HOLD = V(100.84, 1.0, -1.08);
// atölye
const AYT = AT.ayca;
const closeCam = (p, fov = 26, dy = .42, dz = .36) => [[p.x + .03, p.y + dy, p.z + dz], [p.x, p.y, p.z], fov];

// ---------------------------------------------------------------- kamera
function cameraPath() {
  const k = [];
  const key = (t, pos, look, fov, move = 'glide', dur = .6, extra = {}) => k.push({ t, pos, look, fov, move, dur, ...extra });
  // ===== MUTFAK: Ayça'nın elinde anahtar
  key(0, [700.55, 1.42, 1.5], [AY.x - .05, 1.3, AY.z], 38, 'cut', 0, { creep: .1, drift: .03 });
  // "ihanet" -> Nihat
  key(Wd('L01', 3) - .1, [699.45, 1.5, 1.35], [NI.x, 1.42, NI.z], 36, 'whip', .28, { creep: .08, drift: .02 });
  // "Bir anahtardı." -> anahtar sözleşmenin üstüne iner
  { const [p, l, fv] = closeCam(KEY_REST, 26); key(Wd('L01', 5) - .15, p, l, fv, 'whip', .26, { creep: .05, drift: .01 }); }
  // Ayça: "Üç aydır..."
  key(Lb('L02') - .1, [700.58, 1.5, 1.35], [AY.x, 1.42, AY.z], 36, 'whip', .28, { creep: .1, drift: .02 });
  key(Wd('L02', 4) - .1, [700.53, 1.49, 1.18], [AY.x, 1.43, AY.z], 34, 'glide', .9, { creep: .06, drift: .02 });
  // Nihat: "Benden habersiz dükkân mı tuttun?"
  key(Lb('L03') - .1, [699.45, 1.5, 1.3], [NI.x, 1.42, NI.z], 36, 'whip', .28, { creep: .1, drift: .02 });
  // Ayça: "Sen benden habersiz koca bir hayat kurdun"
  key(Lb('L04') - .1, [700.58, 1.5, 1.35], [AY.x, 1.42, AY.z], 36, 'whip', .28, { creep: .08, drift: .02 });
  key(Wd('L04', 4) - .1, [700.52, 1.49, 1.12], [AY.x, 1.43, AY.z], 34, 'glide', 1.0, { creep: .06, drift: .02 });
  // ===== ANTRE (sert kesme): geniş, bavul kapıya
  key(Lb('L05') - .05, [100.3, 1.55, 2.7], [100.35, 1.2, -1.4], 50, 'cut', 0, { creep: .1, drift: .03 });
  // Nihat: "Gitme..."
  key(Lb('L06') - .1, [99.95, 1.62, 1.1], [N_AN.x, 1.56, N_AN.z], 37, 'whip', .28, { creep: .08, drift: .02 });
  key(Wd('L06', 5) - .1, [99.9, 1.6, .9], [N_AN.x, 1.57, N_AN.z], 35, 'glide', .9, { creep: .06, drift: .02 });
  // Ayça: "Son hamlesi bir sözdü."
  key(Lb('L07') - .1, [101.2, 1.5, 1.4], [AY_AN.x, 1.45, AY_AN.z], 37, 'whip', .28, { creep: .08, drift: .02 });
  key(Wd('L07', 4) - .1, [101.15, 1.5, 1.2], [AY_AN.x, 1.46, AY_AN.z], 35, 'glide', .9, { creep: .06, drift: .02 });
  // telefon yakın: Derya siliniyor
  key(Lb('L08') - .1, [PH_HOLD.x - .06, PH_HOLD.y - .1, PH_HOLD.z + .6], [PH_HOLD.x, PH_HOLD.y, PH_HOLD.z], 22, 'whip', .28, { creep: .05, drift: .01 });
  // ===== ATÖLYE (sert kesme): geniş -> tabela
  key(Lb('L09') - .05, [900.1, 1.5, 2.8], [900.3, 1.2, -1.8], 46, 'cut', 0, { creep: .08, drift: .03 });
  key(Wd('L09', 3) - .1, [900.3, 1.48, 2.3], [900.4, 1.22, -1.8], 44, 'glide', 1.2, { creep: .06, drift: .02 });
  // tiramisu yakın -> Ayça
  { const [p, l, fv] = closeCam(V(AT.slice.x, AT.slice.y + .04, AT.slice.z), 28, .38, .5); key(Lb('L10') - .1, p, l, fv, 'whip', .28, { creep: .05, drift: .01 }); }
  key(Wd('L10', 3) - .1, [900.62, 1.5, 1.45], [AYT.x, 1.42, AYT.z], 36, 'whip', .28, { creep: .08, drift: .02 });
  // kapı çalar: buzlu cam
  key(Lb('L11') - .1, [898.75, 1.45, .9], [AT.door.x, 1.3, -2.6], 38, 'whip', .3, { creep: .06, drift: .02 });
  key(Lb('L12') - .1, [898.68, 1.42, .6], [AT.door.x, 1.32, -2.6], 35, 'glide', 1.2, { creep: .06, drift: .02 });
  // Ayça: şaşkın
  key(Wd('L12', 5) - .1, [900.62, 1.5, 1.45], [AYT.x, 1.42, AYT.z], 36, 'whip', .28, { creep: .08, drift: .02 });
  // son: Ayça'ya yavaş yaklaşma
  key(Lb('L13') - .1, [900.6, 1.5, 1.35], [AYT.x, 1.43, AYT.z], 35, 'glide', .6, { creep: .06, drift: .02 });
  key(Le('L13') + .3, [900.55, 1.49, 1.12], [AYT.x, 1.44, AYT.z], 34, 'glide', 1.6, { creep: .06, drift: .02 });
  return new CamPath(k, { fps: FPS });
}

// ---------------------------------------------------------------- nesneler, ekranlar
function contractTex() {
  const c = document.createElement('canvas'); c.width = 420; c.height = 560; const g = c.getContext('2d'), w = 420, h = 560;
  g.fillStyle = '#f8f4ec'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#2a2436'; g.textAlign = 'center'; g.font = `800 ${w * .085}px Poppins, sans-serif`; g.fillText('KİRA SÖZLEŞMESİ', w / 2, h * .1);
  g.font = `600 ${w * .055}px Poppins, sans-serif`; g.fillText('Dükkân · Çiçek Sokak No: 4', w / 2, h * .17);
  g.fillStyle = '#9a96a8'; for (let i = 0; i < 9; i++) g.fillRect(w * .1, h * (.25 + i * .055), w * (i % 3 === 2 ? .55 : .8), h * .014);
  g.fillStyle = '#2a2436'; g.textAlign = 'left'; g.font = `500 ${w * .05}px Poppins, sans-serif`; g.fillText('Kiracı:', w * .1, h * .82);
  g.strokeStyle = '#2a4ab8'; g.lineWidth = 4; g.beginPath(); g.moveTo(w * .36, h * .83);
  for (let i = 0; i <= 20; i++) g.lineTo(w * (.36 + i * .024), h * (.81 + Math.sin(i * 1.3) * .02)); g.stroke();
  g.fillStyle = '#2a4ab8'; g.font = `600 ${w * .05}px Poppins, sans-serif`; g.fillText('Ayça', w * .45, h * .9);
  return texOf(c);
}
function tagTex() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d');
  g.fillStyle = '#f2d68a'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#5a3a24'; g.textAlign = 'center'; g.font = '800 56px Poppins, sans-serif'; g.fillText('ATÖLYE', 138, 84);
  g.fillStyle = '#c8a04a'; g.beginPath(); g.arc(26, 64, 12, 0, 6.29); g.fill();
  return texOf(c);
}
// pirinç anahtar + etiketi (yerel x ekseni boyunca)
function makeKey(scene) {
  const g = new THREE.Group(); scene.add(g);
  const brass = flat('#d8b04a');
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.022, .007, 8, 20), brass); ring.rotation.x = Math.PI / 2; ring.position.x = -.03; g.add(ring);
  const shaft = new THREE.Mesh(new THREE.BoxGeometry(.07, .006, .012), brass); shaft.position.x = .025; g.add(shaft);
  for (const dx of [.04, .052]) { const tooth = new THREE.Mesh(new THREE.BoxGeometry(.008, .006, .012), brass); tooth.position.set(dx, 0, .01); g.add(tooth); }
  const tag = new THREE.Mesh(new THREE.PlaneGeometry(.08, .04), new THREE.MeshBasicMaterial({ map: tagTex(), side: THREE.DoubleSide, color: HDR(.9, .86, .8) }));
  tag.rotation.x = -Math.PI / 2; tag.position.set(-.1, .002, .012); tag.rotation.z = .15; g.add(tag);
  g.visible = false;
  return g;
}
function deleteScreen(c, mode = 'ask') {
  const g = c.getContext('2d'), w = c.width, h = c.height;
  g.fillStyle = '#f2f0f6'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#1a1630'; g.textAlign = 'center';
  g.fillStyle = '#e0b23a'; g.beginPath(); g.arc(w / 2, h * .2, w * .14, 0, 6.29); g.fill();
  g.fillStyle = '#ffffff'; g.font = `800 ${w * .14}px Poppins, sans-serif`; g.fillText('D', w / 2, h * .225);
  g.fillStyle = '#1a1630'; g.font = `700 ${w * .1}px Poppins, sans-serif`; g.fillText('Derya', w / 2, h * .36);
  g.fillStyle = '#6a6680'; g.font = `500 ${w * .055}px Poppins, sans-serif`; g.fillText('En yakın arkadaşım', w / 2, h * .41);
  if (mode === 'ask') {
    g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(w * .08, h * .5, w * .84, h * .3, w * .06); g.fill();
    g.fillStyle = '#1a1630'; g.font = `700 ${w * .068}px Poppins, sans-serif`; g.fillText('Kişi silinsin mi?', w / 2, h * .58);
    g.fillStyle = '#e8394a'; g.beginPath(); g.roundRect(w * .16, h * .64, w * .68, h * .1, w * .05); g.fill();
    g.fillStyle = '#ffffff'; g.font = `800 ${w * .075}px Poppins, sans-serif`; g.fillText('SİL', w / 2, h * .705);
  } else {
    g.fillStyle = '#e8394a'; g.beginPath(); g.roundRect(w * .1, h * .52, w * .8, h * .12, w * .06); g.fill();
    g.fillStyle = '#ffffff'; g.font = `700 ${w * .07}px Poppins, sans-serif`; g.fillText('Kişi silindi ✓', w / 2, h * .6);
  }
}
function makePhone(scene, body) {
  const g = new THREE.Group(); scene.add(g);
  const b = new THREE.Mesh(new THREE.BoxGeometry(.08, .16, .009), flat(body)); b.position.z = -.006; g.add(b);
  const c = document.createElement('canvas'); c.width = 360; c.height = 720; const tex = texOf(c);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(.07, .14), new THREE.MeshBasicMaterial({ map: tex, color: HDR(1.05, 1.05, 1.05) })); scr.layers.set(1); g.add(scr);
  g.visible = false;
  return { g, c, tex };
}
function makeBag(scene) {
  const g = new THREE.Group(); scene.add(g);
  const body = new THREE.Mesh(new THREE.BoxGeometry(.42, .6, .24), flat('#c8605a')); body.position.y = .36; g.add(body);
  for (const dx of [-.12, 0, .12]) { const r = new THREE.Mesh(new THREE.BoxGeometry(.02, .56, .245), flat('#a84a46')); r.position.set(dx, .36, 0); g.add(r); }
  for (const dx of [-.16, .16]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .03, 12), flat('#2a2632')); w.rotation.z = Math.PI / 2; w.position.set(dx, .035, .08); g.add(w); }
  for (const dx of [-.08, .08]) { const p = new THREE.Mesh(new THREE.BoxGeometry(.02, .32, .02), flat('#5a5a6a')); p.position.set(dx, .82, -.08); g.add(p); }
  const hnd = new THREE.Mesh(new THREE.BoxGeometry(.2, .03, .035), flat('#2a2632')); hnd.position.set(0, .98, -.08); g.add(hnd);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
}

// ---------------------------------------------------------------- kurulum
export async function setup(ctx) {
  C = ctx; WORDS = ctx.words; LINES = ctx.lines;
  DUR = +(LINES[LINES.length - 1].end + 1.2 + END).toFixed(2);
  const scene = ctx.scene; scene.background = new THREE.Color('#2a2438');
  try { await document.fonts.load('500 40px Poppins'); await document.fonts.load('600 40px Poppins'); await document.fonts.load('700 40px Poppins'); await document.fonts.load('800 40px Poppins'); } catch (e) { /* yedek */ }
  sets.mt = mutfak(scene);
  sets.mt.hemi.intensity = .95;
  sets.mt.phone.visible = false; sets.mt.pglow.visible = false;
  sets.mt.glasses[1].visible = false;
  sets.an = antre(scene);
  sets.an.pivot.rotation.y = 0;
  { const c = new THREE.Mesh(new THREE.PlaneGeometry(8, 6), flat('#f2e2c8')); c.rotation.x = Math.PI / 2; c.position.set(100, 2.8, -.5); sets.an.g.add(c); }
  sets.at = atolye(scene);
  cast.ayca = new Toon(LOOK.ayca, scene);
  cast.nihat = new Toon({ ...LOOK.nihat }, scene);
  dyn.armA = new Arm3D(scene, cast.ayca);
  dyn.key = makeKey(scene);
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(.18, .24), new THREE.MeshBasicMaterial({ map: contractTex(), color: HDR(.84, .8, .76) }));
    m.rotation.x = -Math.PI / 2; m.rotation.z = -.12; m.position.copy(SHEET_AT); scene.add(m); dyn.sheet = m; }
  dyn.bag = makeBag(scene); dyn.bag.position.copy(BAG0);
  dyn.ph = makePhone(scene, '#c8d4e8'); deleteScreen(dyn.ph.c, 'ask'); dyn.ph.tex.needsUpdate = true; dyn.phMode = 'ask';
  dyn.cam = cameraPath();
  const cue = (t, type, extra = {}) => CUES.push({ t: +t.toFixed(3), type, ...extra });
  cue(0, 'gece', { dur: Lb('L05') });
  cue(Lb('L05'), 'sabah', { dur: Lb('L09') - Lb('L05') });
  cue(Lb('L09'), 'gece', { dur: DUR - END - Lb('L09') });
  cue(Wd('L01', 3) - .1, 'whoosh'); cue(Wd('L01', 5) - .15, 'whoosh'); cue(Wd('L01', 6), 'klik');
  for (const id of ['L02', 'L03', 'L04', 'L06', 'L07', 'L08', 'L11']) cue(Lb(id) - .1, 'whoosh');
  cue(Wd('L04', 4), 'vurgu');
  cue(Lb('L05') + .1, 'kumas');
  cue(Wd('L07', 4), 'vurgu');
  cue(Wd('L08', 6), 'klik');
  cue(Lb('L09') + .1, 'vurgu');
  cue(Lb('L10') - .1, 'whoosh'); cue(Wd('L10', 3) - .1, 'whoosh');
  cue(Wd('L11', 3), 'klik'); cue(Wd('L11', 3) + .22, 'klik'); cue(Wd('L11', 3) + .44, 'klik');
  cue(Lb('L12'), 'kalp', { dur: Le('L12') - Lb('L12') + .3 });
  cue(Wd('L12', 5) - .1, 'whoosh');
  cue(Lb('L13'), 'kalp', { dur: Le('L13') - Lb('L13') + .4 });
  cue(Le('L13') + .3, 'vurgu'); cue(DUR - END, 'son', { dur: END });
}

// ---------------------------------------------------------------- her kare
const SH = '#d8cce4', DAY = '#e4d4d8', EVE = '#d8c8e0';
export function frame(t, ctx) {
  const { cam, env } = ctx;
  const cp = dyn.cam.apply(cam, t);
  const A = id => Lb(id) - 2 / FPS;
  const talking = id => t > Lb(id) - .02 && t < Le(id) + .05;
  const bl = (seed, ...sw) => blinkAt(t, seed, sw, FPS);
  const f = p => cam.position.distanceTo(p);
  const Aa = cast.ayca, Nn = cast.nihat;
  dyn.armA.hide(); dyn.key.visible = false; dyn.sheet.visible = false; dyn.ph.g.visible = false; dyn.bag.visible = false;
  sets.at.kisi.visible = false;
  let look;
  const inMutfak = t < Lb('L05') - .05;
  const inAntre = !inMutfak && t < Lb('L09') - .05;

  if (inMutfak) {
    // ================= MUTFAK (gece)
    const tint = [.98, .98, 1];
    const LAMP = V(MT.lamp.x, MT.lamp.y, MT.lamp.z);
    Aa.show(); Aa.place(AY.x, 0, AY.z, cam, tint); Aa.castFrom(LAMP);
    Nn.show(); Nn.place(NI.x, 0, NI.z, cam, tint); Nn.castFrom(LAMP);
    dyn.sheet.visible = true;
    // anahtar: başta Ayça'nın elinde, "Bir anahtardı"da sözleşmenin üstüne iner
    const kb = Wd('L01', 5) - .25, ke = Wd('L01', 6) + .1, kr = ke + .35;
    const k = ramp(t, kb, ke);
    const pos = KEY_HOLD.clone().lerp(KEY_REST, k); pos.y += Math.sin(k * Math.PI) * .05;
    dyn.key.visible = true; dyn.key.position.copy(pos);
    dyn.key.rotation.set(lerp(-1.2, 0, k), lerp(.4, -.5, k), 0);
    let armTo = null;
    if (t < kr) armTo = pos.clone().add(V(.02, .01, -.03).multiplyScalar(t < ke ? 1 : 1 + (t - ke) / .35 * 4));
    if (armTo) dyn.armA.set(-1, armTo, { sag: .05, tint });
    // ---- Ayça
    {
      let ex = 'focused', lk = -.45, lid = .4, brow = .25, lookY = 0;
      if (t < kb) { ex = 'focused'; lk = -.4; lookY = -.25; lid = .42; }
      else if (t < kr) { ex = 'focused'; lk = -.4; lookY = -.4; lid = .42; }
      else if (t < Lb('L03')) { ex = 'smug'; lk = -.6; lid = .46; brow = .2; }
      else if (t < Lb('L04')) { ex = 'focused'; lk = -.6; lid = .42; brow = .3; }
      else { ex = t < Wd('L04', 3) ? 'focused' : 'proud'; lk = -.55; lid = .4; brow = .25; }
      Aa.draw({ expr: ex, look: lk, lookY, lid, brow, gazeX: lk * 1.1,
        blink: bl(21, kb, kr, A('L03'), A('L04'), Wd('L04', 3)),
        mouth: talking('L04') ? flap(env, t) : 0,
        noArmL: !!armTo, armL: [14, 10], armR: [14, 10], lit: 1, shade: SH, rim: { color: '#ffc890', a: .45 } });
    }
    // ---- Nihat
    {
      let x = 'neutral', lk = .55, li = .42, br = .05, ly = 0, sweat = 0;
      if (t < Wd('L01', 5)) { x = 'neutral'; lk = .55; li = .46; }
      else if (t < Lb('L03')) { x = 'surprised'; lk = .4; ly = -.3; br = .3; }
      else if (t < Lb('L04')) { x = 'angry'; lk = .55; br = .2; }
      else { x = 'worried'; lk = .55; br = .3; sweat = ramp(t, Wd('L04', 3), Le('L04')); }
      Nn.draw({ expr: x, look: lk, lookY: ly, lid: li, brow: br, gazeX: lk * 1.1, sweat,
        blink: bl(23, Wd('L01', 5), A('L03'), A('L04')),
        mouth: talking('L03') ? flap(env, t) : 0,
        armL: [14, 10], armR: t > Lb('L03') && t < Le('L03') ? [40, 30] : [14, 10], lit: -1, shade: SH, rim: { color: '#ffc890', a: .45 } });
    }
    const onKey = t > Wd('L01', 5) - .15 && t < Lb('L02') - .1;
    const onN = (t > Wd('L01', 3) - .1 && t < Wd('L01', 5) - .15) || (t > Lb('L03') - .1 && t < Lb('L04') - .1);
    if (onKey) look = { focus: f(KEY_REST), coc: 8, range: .18 };
    else if (onN) look = { focus: f(V(NI.x, 1.4, NI.z)), coc: 6, range: .9 };
    else look = { focus: f(V(AY.x, 1.4, AY.z)), coc: 6, range: .8 };
    Object.assign(look, { sat: 1.1, lift: [.09, .08, .12], bloom: .55, vignette: .32, contrast: 1.06, tint: [1.02, .99, .98] });
  } else if (inAntre) {
    // ================= ANTRE (sabah, güneşli)
    const tint = [1, 1, 1];
    const SUN = V(104, 2.6, .2);
    sets.an.pivot.rotation.y = 0; sets.an.doorLight.intensity = 0;
    // bavul: L05'te Ayça'nın eliyle kapının önüne kayar
    const bk = ramp(t, Lb('L05') + .3, Wd('L05', 4) + .2);
    dyn.bag.visible = true; dyn.bag.position.copy(BAG0.clone().lerp(BAG1, bk));
    let armTo = null;
    if (t < Wd('L05', 4) + .55) armTo = dyn.bag.position.clone().add(V(0, .98, -.08 + .035)).add(V(.02, .01, .02).multiplyScalar(1 + Math.max(0, t - Wd('L05', 4) - .2) / .35 * 3));
    // telefon: L08'de Ayça'nın elinde, göğüs hizasında
    const phOn = t > Lb('L08') - .35;
    if (phOn) {
      dyn.ph.g.visible = true; dyn.ph.g.position.copy(PH_HOLD); dyn.ph.g.rotation.set(-.25, .12, 0);
      const mode = t > Wd('L08', 6) ? 'done' : 'ask';
      if (mode !== dyn.phMode) { deleteScreen(dyn.ph.c, mode); dyn.ph.tex.needsUpdate = true; dyn.phMode = mode; }
      armTo = PH_HOLD.clone().add(V(.03, -.07, -.01));
    }
    Aa.show(); Aa.place(AY_AN.x, 0, AY_AN.z, cam, tint); Aa.castFrom(SUN);
    Nn.show(); Nn.place(N_AN.x, 0, N_AN.z, cam, tint); Nn.castFrom(SUN);
    if (armTo) dyn.armA.set(-1, armTo, { sag: .05, tint });
    {
      let ex = 'focused', lk = -.5, lid = .4, brow = .25, lookY = 0;
      if (t < Lb('L06')) { ex = 'focused'; lk = -.3; lookY = -.3; }
      else if (t < Lb('L07')) { ex = 'neutral'; lk = -.65; lid = .44; }
      else if (t < Lb('L08')) { ex = t < Wd('L07', 4) ? 'focused' : 'proud'; lk = -.5; lid = .42; }
      else { ex = 'focused'; lk = -.2; lookY = -.35; lid = .44; }
      Aa.draw({ expr: ex, look: lk, lookY, lid, brow, gazeX: lk * 1.1,
        blink: bl(25, A('L06'), A('L07'), Wd('L07', 4), A('L08')),
        mouth: 0, noArmL: !!armTo, armL: [16, 12], armR: [16, 12], lit: -1, shade: DAY, rim: { color: '#ffd08a', a: .5 } });
    }
    {
      let x = 'worried', lk = .6, li = .38, br = .3;
      if (t < Lb('L06')) { x = 'worried'; lk = .6; }
      else if (t < Lb('L07')) { x = t < Wd('L06', 6) ? 'worried' : 'smile'; lk = .65; br = .35; }
      else { x = 'worried'; lk = .55; br = .3; }
      Nn.draw({ expr: x, look: lk, lookY: 0, lid: li, brow: br, gazeX: lk * 1.1,
        blink: bl(27, A('L06'), Wd('L06', 6), A('L07')),
        mouth: talking('L06') ? flap(env, t) : 0,
        armL: t > Lb('L06') && t < Le('L06') ? [42, 34] : [16, 12], armR: t > Lb('L06') && t < Le('L06') ? [42, 34] : [16, 12],
        lit: -1, shade: DAY, rim: { color: '#ffd08a', a: .5 } });
    }
    const onN = t > Lb('L06') - .1 && t < Lb('L07') - .1;
    const onA = t > Lb('L07') - .1 && t < Lb('L08') - .1;
    const onP = t > Lb('L08') - .1;
    if (onN) look = { focus: f(V(N_AN.x, 1.5, N_AN.z)), coc: 6, range: .8 };
    else if (onA) look = { focus: f(V(AY_AN.x, 1.4, AY_AN.z)), coc: 6, range: .8 };
    else if (onP) look = { focus: f(PH_HOLD), coc: 8, range: .2 };
    else look = { focus: f(V(100.4, 1.2, -1.5)), coc: 3, range: 2.2 };
    Object.assign(look, { sat: 1.12, lift: [.08, .08, .1], bloom: .55, vignette: .26, contrast: 1.05, tint: [1.03, 1.0, .97] });
  } else {
    // ================= ATÖLYE (akşam)
    const tint = [1, .99, 1];
    const LAMP = V(900.45, 2.25, -1.15);
    const St = sets.at;
    St.kisi.visible = t > Wd('L11', 3) - .4;
    if (St.kisi.visible) St.kisi.position.x = AT.door.x + Math.sin(t * 1.3) * .015;
    Aa.show(); Aa.place(AYT.x, 0, AYT.z, cam, tint); Aa.castFrom(LAMP);
    Nn.hide();
    {
      let ex = 'proud', lk = 0, lid = .4, brow = .2, lookY = 0;
      if (t < Lb('L10')) { ex = 'proud'; lk = .1; lookY = .25; }
      else if (t < Lb('L11')) { ex = 'smile'; lk = .05; lookY = -.1; lid = .42; }
      else if (t < Wd('L11', 3)) { ex = 'smile'; lk = -.2; lookY = -.2; }
      else if (t < Wd('L12', 5)) { ex = 'focused'; lk = -.8; brow = .3; }
      else if (t < Lb('L13')) { ex = 'surprised'; lk = -.75; brow = .35; }
      else { ex = 'worried'; lk = -.55; lookY = -.1; brow = .35; }
      Aa.draw({ expr: ex, look: lk, lookY, lid, brow, gazeX: lk * 1.1,
        blink: bl(29, A('L10'), A('L11'), Wd('L11', 3), Wd('L12', 5), A('L13')),
        mouth: 0, armL: [14, 10], armR: [14, 10], lit: 1, shade: EVE, rim: { color: '#ffc890', a: .45 } });
    }
    const onSlice = t > Lb('L10') - .1 && t < Wd('L10', 3) - .1;
    const onDoor = t > Lb('L11') - .1 && t < Wd('L12', 5) - .1;
    const onSign = t > Wd('L09', 3) - .1 && t < Lb('L10') - .1;
    if (onSlice) look = { focus: f(AT.slice), coc: 8, range: .2 };
    else if (onDoor) look = { focus: f(V(AT.door.x, 1.3, -2.6)), coc: 5, range: .8 };
    else if (onSign) look = { focus: f(AT.sign), coc: 4, range: 1.2 };
    else if (t < Lb('L10')) look = { focus: f(V(900.3, 1.3, -1.6)), coc: 3, range: 2.2 };
    else look = { focus: f(V(AYT.x, 1.42, AYT.z)), coc: 6, range: .8 };
    Object.assign(look, { sat: 1.1, lift: [.09, .08, .12], bloom: .6, vignette: .3, contrast: 1.06, tint: [1.03, .98, .97] });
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
    g.font = `600 ${28 * k}px Poppins, sans-serif`; g.fillStyle = '#ffffff'; g.fillText(`${BOLUM.no}. BÖLÜM · ${BOLUM.ad.toLocaleUpperCase('tr-TR')} · SEZON FİNALİ`, W / 2, H * .085 + 44 * k);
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
