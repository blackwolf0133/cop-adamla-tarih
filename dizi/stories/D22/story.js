// Çapkın Nihat · Bölüm 22 · "Depo 12" (2. sezon, finalden önceki bölüm)
// Setler: DEPO KORİDORU (x≈1100, `depo`) ↔ DEPONUN İÇİ (x≈1200, `depoIc`, ev.js'e yeni eklendi).
// D21'in sorusu ilk saniyelerde cevaplanır: içerideki Derya. On beş yıllık takıntı (pano) ve sahte imza denemeleri ortaya çıkar.
// Ayça hamle yapar: kanıtı kepengin altından çeker, açık kilidi takar, polisi çağırır. Derya ilk kez sakinliğini kaybeder.
// Son merak: geriye Nihat kalır, "Ona son sözüm ne olacaktı?" → D23 final ilk cümlede devralır.
// Sesler: Ayça (iç ses + L08, L10) Vindemiatrix, Derya Kore (L04, L07, L09). Nihat görünmez. kadro.js'e `polis` eklendi (konuşmaz).
import * as THREE from 'three';
import { Toon, Arm3D, flap, blinkAt } from '/engine/src/toon.js';
import { CamPath, smoother } from '/engine/src/camera.js';
import { flat } from '/engine/src/paint.js';
import { glow } from '/engine/src/fx.js';
import { LOOK as KADRO } from '/lib/kadro.js';
import { depo, DP, depoIc, DI, V, HDR, texOf } from '/lib/ev.js';

export const NAME = 'capkin-nihat-22';
export const FPS = 30;
export let DUR = 50;
export const CUES = [];
export const LOOK = KADRO;
export const BOLUM = { no: 22, ad: 'Depo 12', soru: "Ayça'nın son sözü: Sence ne olacak?", sonraki: 'BÜYÜK FİNAL YARIN 20.00' };

const S = smoother;
const ramp = (t, a, b) => S((t - a) / (b - a));
const lerp = (a, b, k) => a + (b - a) * k;
let C, LINES, WORDS, cast = {}, sets = {}, dyn = {};
const Lb = id => LINES.find(l => l.id === id).start;
const Le = id => LINES.find(l => l.id === id).end;
const Wd = (id, n) => WORDS.filter(w => w.line === id)[n].start;
const END = 3.2;

const DA = DP.ayca, DE = DI.derya;
const PHP = V(1099.78, .135, -2.22);                      // telefon: kepengin aralığında
const closeCam = (p, fov = 26, dy = .42, dz = .36) => [[p.x, p.y + dy, p.z + dz], [p.x, p.y, p.z], fov];
const ACAM = [DA.x + .06, 1.5, DA.z + 3.0], ACAM2 = [DA.x + .04, 1.49, DA.z + 2.7], AL = [DA.x - .03, 1.42, DA.z];
const DCAM = [DE.x + .05, 1.5, DE.z + 3.0], DCAM2 = [DE.x + .03, 1.49, DE.z + 2.65], DL = [DE.x, 1.38, DE.z];
const WIDEI = [1200.0, 1.62, 2.6], WIDEIL = [1200.0, 1.28, -1.6];
const LOW = [1100.02, .8, .55], LOWL = [1099.9, .3, -2.6];
// hangi anda kamera deponun içinde (Derya'nın tarafında)
const insideAt = t => (t >= Wd('L01', 4) - .1 && t < Wd('L05', 4) - .1) || (t >= Lb('L07') - .1 && t < Lb('L08') - .1) || (t >= Lb('L09') - .1 && t < Lb('L10') - .1) || (t >= Lb('L11') - .1 && t < Lb('L12') - .1);

// ---------------------------------------------------------------- kamera
function cameraPath() {
  const k = [];
  const key = (t, pos, look, fov, move = 'glide', dur = .6, extra = {}) => k.push({ t, pos, look, fov, move, dur, ...extra });
  const hold = { creep: .07, drift: .02 }, cl = { creep: .05, drift: .01 };
  const on = (t, cam, l, fov = 36, move = 'cut', dur = 0) => key(t, cam, l, fov, move, dur, hold);
  key(0, LOW, LOWL, 36, 'cut', 0, { creep: .12, drift: .015 });
  // "Sarı bir kazak." -> yalnız gövde; "Derya." -> yüzü
  key(Wd('L01', 4) - .1, [DE.x + .05, 1.2, DE.z + 2.9], [DE.x, .89, DE.z], 11, 'cut', 0, cl);
  on(Wd('L01', 7) - .12, DCAM, DL, 36, 'glide', .45);
  // pano, sonra soldan sağa kay
  key(Lb('L02') - .1, [1199.3, 1.75, .5], [1199.25, 1.74, -2.6], 30, 'whip', .28, cl);
  key(Wd('L02', 3) - .1, [1200.5, 1.8, .45], [1200.75, 1.76, -2.6], 30, 'glide', 2.2, cl);
  // imza denemeleri
  { const [a, b, f] = closeCam(V(DI.sheet.x - .01, DI.sheet.y, DI.sheet.z), 41, .56, .42); key(Lb('L03') - .1, a, b, f, 'whip', .28, cl); key(Wd('L03', 3) - .1, [a[0], a[1] - .1, a[2] - .03], [b[0], b[1], b[2] + .03], 34, 'glide', 1.2, cl); }
  on(Lb('L04') - .1, DCAM, DL, 36, 'whip', .28);
  key(Lb('L05') - .1, WIDEI, WIDEIL, 42, 'glide', .6, hold);
  // telefon kepengin altında
  key(Wd('L05', 4) - .1, [1099.86, .3, -1.42], [PHP.x + .03, PHP.y + .03, PHP.z], 46, 'cut', 0, cl);
  // kilit
  key(Lb('L06') - .1, [DP.lock.x + .1, DP.lock.y + .16, DP.lock.z + 1.0], [DP.lock.x + .03, DP.lock.y, DP.lock.z], 32, 'whip', .3, cl);
  on(Lb('L07') - .1, DCAM, DL); on(Wd('L07', 3) - .1, DCAM2, DL, 35, 'glide', .8);
  on(Lb('L08') - .1, ACAM, AL); on(Wd('L08', 6) - .1, ACAM2, AL, 34, 'glide', .9);
  on(Lb('L09') - .1, DCAM2, DL, 35); on(Wd('L09', 3) - .1, [DE.x + .03, 1.49, DE.z + 2.45], DL, 35, 'glide', .7);
  on(Lb('L10') - .1, ACAM, AL); on(Wd('L10', 3) - .1, ACAM2, AL, 34, 'glide', .9);
  key(Lb('L11') - .1, WIDEI, WIDEIL, 42, 'cut', 0, hold); on(Wd('L11', 4) - .1, DCAM2, DL, 36, 'whip', .28);
  // polis: geniş koridor
  key(Lb('L12') - .1, [1100.0, 1.5, 3.2], [1099.97, 1.34, -2.2], 44, 'cut', 0, { creep: .12, drift: .02 });
  on(Lb('L13') - .1, ACAM, AL, 36, 'whip', .3);
  key(Le('L13') + .3, ACAM2, [DA.x - .02, 1.43, DA.z], 34, 'glide', 1.6, hold);
  return new CamPath(k, { fps: FPS });
}

// ---------------------------------------------------------------- nesneler
function makePhone(scene) {
  const g = new THREE.Group(); scene.add(g);
  const b = new THREE.Mesh(new THREE.BoxGeometry(.3, .16, .012), flat('#c8d4e8')); b.position.z = -.008; g.add(b);
  const c = document.createElement('canvas'); c.width = 960; c.height = 480; const tex = texOf(c);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(.284, .142), new THREE.MeshBasicMaterial({ map: tex, color: HDR(1.05, 1.05, 1.05) })); scr.layers.set(1); g.add(scr);
  g.visible = false; return { g, c, tex };
}
// telefon ekranı: kepengin altından çekilen video (Derya, pano, masa) + KAYIT
function filmScreen(c, t, sec) {
  const g = c.getContext('2d'), ink = '#2a1a2c'; g.fillStyle = '#6a5a82'; g.fillRect(0, 0, 960, 480);
  g.fillStyle = '#b88a5c'; g.fillRect(120, 20, 720, 230); for (let i = 0; i < 7; i++) { g.fillStyle = '#f8f2e8'; g.fillRect(150 + i * 98, 50 + (i % 2) * 60, 70, 90); g.fillStyle = ['#8ac0e0', '#f0c88a', '#c8a0d8'][i % 3]; g.fillRect(157 + i * 98, 57 + (i % 2) * 60, 56, 60); g.fillStyle = '#fff'; g.beginPath(); g.arc(185 + i * 98, 92 + (i % 2) * 60, 17, 0, 6.29); g.fill(); }
  const x = 480 + Math.sin(t * 2.4) * 14; g.strokeStyle = ink; g.lineWidth = 9; g.fillStyle = '#e0b23a'; g.beginPath(); g.roundRect(x - 68, 250, 136, 200, 40); g.fill(); g.stroke();
  g.fillStyle = '#1a1418'; g.beginPath(); g.ellipse(x, 176, 106, 102, 0, 0, 6.29); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, 186, 84, 78, 0, 0, 6.29); g.fill(); g.stroke();
  g.fillStyle = ink; for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * 28, 182, 11, 0, Math.PI); g.fill(); } g.lineWidth = 6; g.beginPath(); g.moveTo(x - 18, 224); g.lineTo(x + 18, 224); g.stroke();
  g.fillStyle = '#a8764e'; g.fillRect(0, 392, 960, 88); g.fillStyle = '#f8f4ec'; for (const px of [230, 330, 620]) g.fillRect(px, 404, 76, 46);
  g.fillStyle = `rgba(232,57,63,${.6 + .4 * Math.abs(Math.sin(t * 4))})`; g.beginPath(); g.arc(56, 56, 18, 0, 6.29); g.fill(); g.fillStyle = '#fff'; g.font = '700 42px Poppins, sans-serif'; g.textAlign = 'left'; g.fillText('KAYIT 00:' + String(Math.floor(sec)).padStart(2, '0'), 88, 71);
  g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 5; for (const [a, b, p, q] of [[300, 60, 1, 1], [660, 60, -1, 1], [300, 400, 1, -1], [660, 400, -1, -1]]) { g.beginPath(); g.moveTo(a + p * 44, b); g.lineTo(a, b); g.lineTo(a, b + q * 44); g.stroke(); }
}

// ---------------------------------------------------------------- kurulum
export async function setup(ctx) {
  C = ctx; WORDS = ctx.words; LINES = ctx.lines;
  DUR = +(LINES[LINES.length - 1].end + 1.2 + END).toFixed(2);
  const scene = ctx.scene; scene.background = new THREE.Color('#2a2438');
  try { for (const f of ['500', '600', '700', '800']) await document.fonts.load(f + ' 40px Poppins'); } catch (e) { /* yedek */ }
  sets.dp = depo(scene); sets.di = depoIc(scene);
  // 12 numaranın kepengi + alt çıtası + sürgüsü: polis gelince birlikte kalkar
  dyn.shut = sets.dp.g.children.filter(o => o.isMesh && o.geometry.type === 'BoxGeometry' && Math.abs(o.position.x - DP.door.x) < .3 && o.position.y < 1.6 && o.position.z > -2.7 && (o.geometry.parameters.width === 1.7 || Math.abs(o.position.y - DP.lock.y - .085) < .02)); dyn.shut.push(sets.dp.lock); dyn.shut.forEach(o => { o.userData.y0 = o.position.y; });
  // kepenk kalkınca görünen iç: sıcak duvar + koyu kartonlar (koridordan bakış)
  dyn.back = new THREE.Group(); scene.add(dyn.back); { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 2.4), new THREE.MeshBasicMaterial({ color: HDR(.62, .36, .26) })); w.position.set(DP.door.x, 1.2, -3.35); dyn.back.add(w); const f = new THREE.Mesh(new THREE.PlaneGeometry(1.9, .8), new THREE.MeshBasicMaterial({ color: HDR(.42, .26, .24) })); f.rotation.x = -Math.PI / 2; f.position.set(DP.door.x, .006, -2.98); dyn.back.add(f); dyn.back.add(glow(dyn.back, [DP.door.x, 1.9, -3.3], '#ffc070', 1.5, .5)); for (const [dx, s] of [[-.62, .5], [.62, .44]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(s, s, .2), new THREE.MeshBasicMaterial({ color: HDR(.36, .2, .15) })); b.position.set(DP.door.x + dx, s / 2, -3.2); dyn.back.add(b); } }
  // siren ışıkları
  dyn.sb = new THREE.PointLight('#3a6aff', 0, 0, 1.2); dyn.sb.position.set(1098.6, 1.9, -.4); dyn.sr = new THREE.PointLight('#ff3a4a', 0, 0, 1.2); dyn.sr.position.set(1101.4, 1.9, -.4); sets.dp.L.add(dyn.sb, dyn.sr);
  cast.ayca = new Toon(LOOK.ayca, scene); cast.derya = new Toon(LOOK.derya, scene); cast.polis = new Toon(LOOK.polis, scene);
  dyn.armA = new Arm3D(scene, cast.ayca); dyn.armD = new Arm3D(scene, cast.derya);
  dyn.ph = makePhone(scene);
  dyn.ball = new THREE.Mesh(new THREE.IcosahedronGeometry(.05, 0), flat('#f4ecdc')); scene.add(dyn.ball);
  dyn.cam = cameraPath();
  const cue = (t, type, extra = {}) => CUES.push({ t: +t.toFixed(3), type, ...extra });
  cue(0, 'gece', { dur: DUR - END });
  cue(Wd('L01', 4) - .1, 'whoosh'); cue(Wd('L01', 7), 'vurgu');
  for (const id of ['L02', 'L03', 'L04', 'L06', 'L07', 'L08', 'L09', 'L10', 'L11', 'L13']) cue(Lb(id) - .1, 'whoosh');
  cue(Wd('L04', 1), 'kumas'); cue(Wd('L05', 1), 'kumas'); cue(Wd('L05', 4) - .1, 'whoosh'); cue(Wd('L05', 5), 'klik');
  cue(Wd('L06', 4), 'klik'); cue(Wd('L06', 4) + .06, 'kapi_kapan'); cue(Wd('L10', 6), 'vurgu');
  cue(Lb('L11'), 'kalp', { dur: Le('L11') - Lb('L11') }); cue(Lb('L12') - .1, 'vurgu'); cue(Wd('L12', 4) - .1, 'kapi'); cue(Wd('L12', 6), 'kapi_kapan');
  cue(Le('L13') + .3, 'vurgu'); cue(DUR - END, 'son', { dur: END });
}

// ---------------------------------------------------------------- her kare
const NIGHT = '#b8bce4', WARMSH = '#d8c4d4';
export function frame(t, ctx) {
  const { cam, env } = ctx;
  const cp = dyn.cam.apply(cam, t);
  const A = id => Lb(id) - 2 / FPS;
  const talking = id => t > Lb(id) - .02 && t < Le(id) + .05;
  const bl = (seed, ...sw) => blinkAt(t, seed, sw, FPS);
  const f = p => cam.position.distanceTo(p);
  const on = (a, b) => t > a - .1 && t < b - .1;
  const Aa = cast.ayca, Dd = cast.derya, Pp = cast.polis, ic = insideAt(t + 1e-4);
  dyn.armA.hide(); dyn.armD.hide(); dyn.ph.g.visible = false; dyn.ball.visible = false; dyn.back.visible = !ic && t > Lb('L12') - .2;
  sets.dp.g.visible = sets.dp.L.visible = !ic; sets.di.g.visible = sets.di.L.visible = ic;
  for (const c of Object.values(cast)) c.hide();
  let look;
  if (ic) {
    const tint = [1, .98, .97]; const shake = t > Lb('L09') ? Math.sin(t * 38) * .008 * (talking('L09') || on(Lb('L11'), Lb('L12')) ? 1 : 0) : 0;
    Dd.show(); Dd.place(DE.x + shake, 0, DE.z, cam, tint); Dd.castFrom(DI.lamp);
    // Derya kâğıtları buruşturup torbaya atar (L01-L05)
    let hand = null;
    if (t < Lb('L06')) { const u = ((t + .3) % 1.5) / 1.5, go = Math.max(0, Math.min(1, u / .55)), back = Math.max(0, (u - .6) / .4);
      const a = V(DI.sheet.x + .3, DI.top + .06, -1.12), b = V(DI.bag.x - .02, DI.top + .46, DI.bag.z); const p = a.clone().lerp(b, S(go)); p.y += Math.sin(go * Math.PI) * .1;
      if (u < .6) { dyn.ball.visible = true; dyn.ball.position.copy(p); dyn.ball.rotation.set(go * 3, go * 2, 0); hand = p.clone().add(V(-.04, .02, -.03)); } else hand = b.clone().lerp(a, S(back)).add(V(-.04, .04, -.03)); }
    if (hand) dyn.armD.set(1, hand, { sag: .06, tint });
    let ex = 'neutral', lk = .2, lookY = -.3, brow = .2, sweat = 0;
    if (t < Lb('L04')) { ex = 'focused'; lk = .3; }
    else if (t < Lb('L05')) { ex = 'smug'; lk = .25; lookY = -.15; }
    else if (t < Lb('L07')) { ex = 'focused'; lk = .3; }
    else if (t < Lb('L08')) { ex = t < Wd('L07', 3) ? 'surprised' : 'worried'; lk = -.1; lookY = -.05; brow = .35; sweat = ramp(t, Wd('L07', 3), Wd('L07', 4)); }
    else { ex = 'angry'; lk = -.05; lookY = 0; sweat = 1; }
    const shout = on(Lb('L11'), Lb('L12'));
    Dd.draw({ expr: ex, look: lk, lookY, brow, sweat, gazeX: lk * 1.1, bob: shout ? Math.abs(Math.sin(t * 11)) * 5 : 0,
      blink: bl(47, A('L04'), A('L05'), Wd('L07', 3)), mouth: ['L04', 'L07', 'L09'].some(talking) ? flap(env, t) : shout ? .35 + .5 * Math.abs(Math.sin(t * 10)) : 0,
      noArmR: !!hand, armL: t > Lb('L09') ? [70 + Math.sin(t * 12) * 8, 60] : [14, 10], armR: t > Lb('L09') ? [70 - Math.sin(t * 12) * 8, 60] : [14, 10], lit: -1, shade: WARMSH, rim: { color: '#ffc890', a: .45 } });
    if (on(Lb('L02'), Lb('L03'))) look = { focus: f(V(1200, 1.7, -2.55)), coc: 3, range: 1.0 };
    else if (on(Lb('L03'), Lb('L04'))) look = { focus: f(DI.sheet), coc: 7, range: .3 };
    else look = { focus: f(V(DE.x, 1.38, DE.z)), coc: 4, range: 1.1 };
    Object.assign(look, { sat: 1.1, lift: [.09, .08, .12], bloom: .6, vignette: .32, contrast: 1.06, tint: [1.02, .98, .98] });
  } else {
    const D = sets.dp, tint = [.93, .95, 1.04];
    const pol = t > Lb('L12') - .12, up = ramp(t, Wd('L12', 4) - .1, Wd('L12', 6) + .1);
    D.setLight((1 - up * .9) * (1 + .03 * Math.sin(t * 13)));
    dyn.shut.forEach(o => { o.position.y = o.userData.y0 + 1.97 * up; }); sets.dp.lock.visible = up < .5;
    // kilit: L06'da kapanır
    const ck = ramp(t, Wd('L06', 3), Wd('L06', 4) + .05); D.lock.rotation.z = .14 * (1 - ck); for (const i of [2, 3, 4]) { const o = D.lock.children[i]; o.userData.y ??= o.position.y; o.position.y = o.userData.y - .024 * ck; } D.lock.children[4].scale.y = 1 + 1.6 * ck;
    // içeride gezen ayaklar (ilk plan)
    D.feet.visible = t < Wd('L01', 4); D.feet.position.x = DP.door.x - .1 + Math.sin(t * 1.1) * .38; D.feet.position.y = Math.abs(Math.sin(t * 4)) * .01;
    const siren = pol ? 1 - .35 * ramp(t, Lb('L13'), Le('L13')) : 0, ph = Math.sin(t * 7); dyn.sb.intensity = siren * 5 * Math.max(0, ph); dyn.sr.intensity = siren * 3.4 * Math.max(0, -ph);
    const low = t < Wd('L01', 4), phone = on(Wd('L05', 4), Lb('L06'));
    if (phone) {
      const k = ramp(t, Wd('L05', 4) - .2, Wd('L05', 5) + .1); dyn.ph.g.visible = true; dyn.ph.g.position.copy(PHP).add(V(.1 * (1 - k), .02 * (1 - k), .16 * (1 - k))); dyn.ph.g.rotation.set(-.12, .06, 0);
      filmScreen(dyn.ph.c, t, 3 + t - Wd('L05', 4)); dyn.ph.tex.needsUpdate = true;
      const h = dyn.ph.g.position.clone().add(V(.155, -.03, .02)); const own = dyn.armA.toon; dyn.armA.toon = { shoulder: () => h.clone().add(V(.5, .42, .2)), mesh: { rotation: { y: 0 } } }; dyn.armA.set(1, h, { sag: .03, tint }); dyn.armA.toon = own;
    } else {
      Aa.show(); Aa.place(pol ? DA.x + .14 : DA.x, 0, DA.z, cam, tint); Aa.castFrom(V(1100, 2.8, -1.2));
      const lockS = on(Lb('L06'), Lb('L07')); let hand = null;
      if (lockS) { const r = ramp(t, Wd('L06', 4) + .2, Wd('L06', 5) + .2); hand = DP.lock.clone().add(V(.062 + .12 * r, -.05, .05 + .06 * r)); dyn.armA.set(-1, hand, { sag: .05, tint }); }
      let ex = 'focused', lk = -.4, lookY = 0, lid = .4, brow = .28;
      if (low) { lookY = -.3; } else if (t < Lb('L10') - .2) { ex = t < Wd('L08', 6) ? 'focused' : 'smug'; } else if (t < Lb('L12') - .2) { ex = t < Wd('L10', 3) ? 'focused' : 'proud'; } else if (t < Lb('L13')) { ex = 'proud'; lk = -.6; } else { ex = t < Wd('L13', 5) ? 'proud' : 'focused'; lk = -.15; lookY = -.05; }
      Aa.draw({ expr: ex, look: lk, lookY, lid, brow, gazeX: lk * 1.1, blink: bl(53, Wd('L08', 6), Wd('L10', 3), A('L13'), Wd('L13', 5)), mouth: talking('L08') || talking('L10') ? flap(env, t) : 0,
        noArmL: !!hand, armL: [14, 10], armR: [14, 10], lit: -1, shade: NIGHT, rim: { color: pol && ph > 0 ? '#6a94ff' : '#ffb870', a: .45 } });
      if (pol && t < Lb('L13') - .05) {
        Pp.show(); const pk = ramp(t, Lb('L12') - .1, Wd('L12', 3)); Pp.place(lerp(1098.5, 1099.3, pk), 0, -1.75, cam, tint); Pp.castFrom(V(1100, 2.8, -1.2));
        Pp.draw({ expr: 'focused', look: .55, lookY: 0, brow: .25, blink: bl(61), bob: pk < 1 ? Math.abs(Math.sin(t * 9)) * 6 : 0, armL: [14, 10], armR: t > Wd('L12', 4) ? [62, 12] : [14, 10], lit: 1, shade: NIGHT, rim: { color: ph > 0 ? '#6a94ff' : '#ff8a90', a: .45 } });
        Dd.show(); Dd.place(DP.door.x, 0, -2.92, cam, [.98, .92, .9]);
        Dd.draw({ expr: t < Wd('L12', 6) ? 'surprised' : 'worried', look: -.1, lookY: -.1, sweat: 1, blink: bl(47, Wd('L12', 6)), armL: t > Wd('L12', 5) ? [150, 10] : [14, 10], armR: t > Wd('L12', 5) ? [150, 10] : [14, 10], lit: 1, shade: WARMSH, rim: { color: '#ffc890', a: .5 } });
      }
    }
    if (low) look = { focus: f(V(DP.door.x, .1, -2.5)), coc: 5, range: .8 };
    else if (phone) look = { focus: f(PHP), coc: 6, range: .3 };
    else if (on(Lb('L06'), Lb('L07'))) look = { focus: f(DP.lock), coc: 6, range: .35 };
    else if (on(Lb('L12'), Lb('L13'))) look = { focus: f(V(1099.9, 1.3, -2.1)), coc: 2, range: 2.0 };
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
