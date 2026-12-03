// Çapkın Nihat · Bölüm 8 · "Asansör"
// Set: ASANSÖR (x≈500, ev.js'e yeni eklendi): kabin önden açık, kapı arka duvarda; ardında 2. kat sahanlığı (Daire 3) ya da zemin
// kat holü. Ana ışık tavandaki sıcak yuvarlak lamba; soğuk karşıt: holün gün ışığı + kat göstergesi. Yeni karakter: Selin (kadro.js).
// Her şey satır saatlerine bağlı: Lb('L05') = satırın başı, Wd('L05', 3) = o satırın 4. kelimesinin başı (voice/words.json).
// İç ses satırlarında ağız oynamaz; yalnızca yüksek sesle konuşanın ağzı oynar (Selin L05, L07, L11, L13; Ayça L06, L10).
import * as THREE from 'three';
import { Toon, Arm3D, flap, blinkAt } from '/engine/src/toon.js';
import { CamPath, smoother } from '/engine/src/camera.js';
import { flat } from '/engine/src/paint.js';
import { glow } from '/engine/src/fx.js';
import { LOOK as KADRO } from '/lib/kadro.js';
import { asansor, AS, V } from '/lib/ev.js';

export const NAME = 'capkin-nihat-08';
export const FPS = 30;
export let DUR = 50;
export const CUES = [];
export const LOOK = KADRO;
export const BOLUM = { no: 8, ad: 'Asansör', soru: 'Sence Selin ve Nihat: sadece komşu mu?', sonraki: '9. BÖLÜM YARIN 20.00' };

const S = smoother;
const ramp = (t, a, b) => S((t - a) / (b - a));
const lerp = (a, b, k) => a + (b - a) * k;
let C, LINES, WORDS, cast = {}, sets = {}, dyn = {};
const Lb = id => LINES.find(l => l.id === id).start;
const Le = id => LINES.find(l => l.id === id).end;
const Wd = (id, n) => WORDS.filter(w => w.line === id)[n].start;
const END = 3.2;

const AY = AS.ayca, SE = AS.selin;
const SE_YAN = V(498.6, 0, -2.75);                       // Selin sahanlıkta, duvarın ardında (görünmez)
const SE_DIS = V(499.55, 0, -2.75);                      // sol kanadın ardında: yalnız kolu aralıktan uzanır
const SE_KAPI = V(500.0, 0, -2.3);                        // zemin katta kapının eşiğinde
const SE_GIT = V(498.85, 0, -2.45);                       // sola çıkıp gider (duvarın ardı)
const GAP = V(500.22, 1.14, -1.9);                        // kapı aralığından uzanıp sağ kanadı tutan el
const ZBTN = V(500.76, 1.1, -.75);                        // panelde "Z" düğmesi

// ---------------------------------------------------------------- kamera
function cameraPath() {
  const k = [];
  const key = (t, pos, look, fov, move = 'glide', dur = .6, extra = {}) => k.push({ t, pos, look, fov, move, dur, ...extra });
  // kanca: Ayça "Z"ye basar, kapı kapanıyor -> aralıktan bir el
  key(0, [500.85, 1.42, 1.35], [500.62, 1.22, -1.0], 38, 'cut', 0, { creep: .12, drift: .02 });
  key(Wd('L01', 3) - .15, [499.9, 1.3, .3], [500.08, 1.12, -1.95], 34, 'whip', .3, { creep: .1, drift: .02 });
  // bilezik yakın
  key(Lb('L02') - .1, [499.98, 1.22, -.5], [GAP.x - .1, GAP.y, GAP.z - .05], 28, 'glide', .7, { creep: .08, drift: .01 });
  // Ayça'nın yüzü
  key(Lb('L03') - .1, [500.62, 1.5, 1.3], [500.42, 1.42, -1.15], 36, 'whip', .3, { creep: .1, drift: .02 });
  // Selin girer: kapı açık, ardında Daire 3
  key(Lb('L04') - .1, [499.8, 1.5, 1.45], [499.8, 1.32, -1.6], 40, 'whip', .3, { creep: .1, drift: .03 });
  key(Lb('L05') - .1, [499.66, 1.5, 1.3], [499.6, 1.42, -1.1], 36, 'glide', .6, { creep: .1, drift: .02 });
  key(Lb('L06') - .1, [500.5, 1.5, 1.3], [500.42, 1.42, -1.15], 36, 'whip', .28, { creep: .1, drift: .02 });
  // Selin bileğini gösterir
  key(Lb('L07') - .1, [499.62, 1.45, 1.3], [499.54, 1.36, -1.1], 37, 'whip', .28, { creep: .1, drift: .02 });
  // ikili: sessizlik
  key(Lb('L08') - .1, [500.0, 1.55, 2.45], [500.0, 1.3, -1.2], 42, 'whip', .3, { creep: .1, drift: .03 });
  // vanilya: Ayça koku alır
  key(Lb('L09') - .1, [500.28, 1.5, 1.45], [500.22, 1.4, -1.15], 38, 'glide', .8, { creep: .1, drift: .02 });
  key(Lb('L10') - .1, [500.55, 1.5, 1.25], [500.42, 1.42, -1.15], 35, 'whip', .28, { creep: .1, drift: .02 });
  key(Lb('L11') - .1, [499.64, 1.5, 1.25], [499.58, 1.42, -1.1], 35, 'whip', .28, { creep: .1, drift: .02 });
  // zemin kat: kapı açılır (geniş)
  key(Lb('L12') - .1, [500.0, 1.5, 2.6], [500.0, 1.3, -1.6], 44, 'whip', .3, { creep: .1, drift: .03 });
  // Selin eşikte, Ayça önde (omuz üstü)
  key(Lb('L13') - .15, [499.75, 1.5, 1.0], [499.98, 1.4, -2.3], 36, 'glide', .8, { creep: .1, drift: .02 });
  key(Lb('L14') - .1, [499.7, 1.48, .8], [499.92, 1.4, -2.3], 33, 'glide', 1.0, { creep: .08, drift: .02 });
  // son: Ayça'nın yüzü
  key(Lb('L15') - .15, [500.6, 1.5, 1.3], [500.42, 1.42, -1.15], 37, 'whip', .3, { creep: .08, drift: .02 });
  key(Le('L15') + .3, [500.52, 1.48, 1.1], [500.42, 1.43, -1.15], 35, 'glide', 1.6, { creep: .06, drift: .02 });
  return new CamPath(k, { fps: FPS });
}

// ---------------------------------------------------------------- nesneler
// burgulu altın bilezik (D07'deki tasarım): iki tel birbirine sarılı; bileğe takılı
class Helix extends THREE.Curve {
  constructor(r, a, n, ph) { super(); this.r = r; this.a = a; this.n = n; this.ph = ph; }
  getPoint(u, out = new THREE.Vector3()) {
    const th = u * Math.PI * 2, w = th * this.n + this.ph, rr = this.r + Math.cos(w) * this.a;
    return out.set(Math.cos(th) * rr, Math.sin(th) * rr, Math.sin(w) * this.a);
  }
}
function makeBracelet(scene) {
  const g = new THREE.Group(); scene.add(g);
  const gold = new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(1.25, .9, .32) });
  for (const ph of [0, Math.PI]) { const m = new THREE.Mesh(new THREE.TubeGeometry(new Helix(.03, .005, 16, ph), 220, .0045, 6, true), gold); m.layers.set(1); g.add(m); }
  const spark = glow(scene, [0, 0, 0], '#fff2c0', .06, 0);
  g.visible = false;
  return { g, spark };
}
const Z_AX = new THREE.Vector3(0, 0, 1);
function wearOn(br, shoulder, hand, t, sp = 0) {
  const dir = hand.clone().sub(shoulder).normalize();
  br.g.visible = true; br.g.position.copy(hand).addScaledVector(dir, -.08);
  br.g.quaternion.setFromUnitVectors(Z_AX, dir);
  if (sp > .01) { br.spark.visible = true; br.spark.position.copy(br.g.position).add(V(.012, .018, .02)); br.spark.material.opacity = sp; br.spark.scale.setScalar(.05 + .025 * Math.sin(t * 18)); }
}
// vanilya kokusu: Selin'den Ayça'ya süzülen altın kıvrımlar
function makeWisps(scene) {
  const w = []; for (let i = 0; i < 9; i++) { const s = glow(scene, [0, 0, 0], i % 2 ? '#ffe0a0' : '#ffc870', .12, 0); w.push(s); }
  return w;
}

// ---------------------------------------------------------------- kurulum
export async function setup(ctx) {
  C = ctx; WORDS = ctx.words; LINES = ctx.lines;
  DUR = +(LINES[LINES.length - 1].end + 1.2 + END).toFixed(2);
  const scene = ctx.scene; scene.background = new THREE.Color('#2a2438');
  try { await document.fonts.load('600 40px Poppins'); await document.fonts.load('800 40px Poppins'); } catch (e) { /* yedek */ }
  sets.as = asansor(scene);
  cast.ayca = new Toon(LOOK.ayca, scene);
  cast.selin = new Toon(LOOK.selin, scene);
  dyn.armA = new Arm3D(scene, cast.ayca); dyn.armS = new Arm3D(scene, cast.selin);
  dyn.br = makeBracelet(scene); dyn.wisps = makeWisps(scene);
  dyn.cam = cameraPath();
  dyn.floor = '';
  const cue = (t, type, extra = {}) => CUES.push({ t: +t.toFixed(3), type, ...extra });
  cue(0, 'sabah', { dur: DUR - END });
  cue(.2, 'klik'); cue(.5, 'kapi_kapan');
  cue(Wd('L01', 3) - .15, 'whoosh'); cue(Wd('L01', 4), 'klik');
  cue(Wd('L02', 3), 'bildirim'); cue(Lb('L03') - .1, 'whoosh'); cue(Wd('L03', 2), 'vurgu');
  cue(Lb('L04') - .1, 'whoosh'); cue(Lb('L04'), 'kumas');
  cue(Wd('L05', 2), 'kapi_kapan'); cue(Lb('L06') - .1, 'whoosh');
  cue(Lb('L07') - .1, 'whoosh'); cue(Wd('L07', 2), 'kumas');
  cue(Lb('L08') - .1, 'whoosh'); cue(Lb('L10') - .1, 'whoosh'); cue(Lb('L11') - .1, 'whoosh');
  cue(Lb('L12') - .1, 'whoosh'); cue(Wd('L12', 2), 'bildirim'); cue(Wd('L12', 4) - .2, 'kumas');
  cue(Wd('L13', 2), 'kalp', { dur: Le('L15') - Wd('L13', 2) });
  cue(Lb('L15') - .15, 'whoosh'); cue(Lb('L15') + .3, 'kapi_kapan'); cue(Le('L15') + .3, 'vurgu'); cue(DUR - END, 'son', { dur: END });
}

// ---------------------------------------------------------------- her kare
const SH = '#d8cce4';
export function frame(t, ctx) {
  const { cam, env } = ctx;
  const cp = dyn.cam.apply(cam, t);
  const A = id => Lb(id) - 2 / FPS;
  const talking = id => t > Lb(id) - .02 && t < Le(id) + .05;
  const bl = (seed, ...sw) => blinkAt(t, seed, sw, FPS);
  const f = p => cam.position.distanceTo(p);
  const tint = [.98, .98, 1];
  const St = sets.as;
  dyn.armA.hide(); dyn.armS.hide(); dyn.br.g.visible = false; dyn.br.spark.visible = false;
  for (const w of dyn.wisps) w.visible = false;

  // kapı: kanca kapanır, el durdurur, yeniden açılır; Selin girince kapanır; zeminde açılır; sonda kapanır
  const ground = t > Lb('L08');
  let open;
  if (t < Lb('L05')) open = 1 - .75 * ramp(t, .1, Wd('L01', 3)) + .75 * ramp(t, Le('L02') - .1, Lb('L04') - .2);
  else if (t < Lb('L12')) open = 1 - ramp(t, Wd('L05', 2), Le('L05') + .3);
  else open = ramp(t, Wd('L12', 4) - .25, Wd('L12', 4) + .6) * (1 - ramp(t, Lb('L15') + .3, Le('L15')));
  St.open(open);
  St.kat.visible = !ground; St.zemin.visible = ground;
  const fl = t < Lb('L08') ? '2' : t < Wd('L11', 3) ? '1' : 'Z', mv = t > Le('L05') && t < Wd('L12', 2);
  if (fl + mv !== dyn.floor) { St.setFloor(fl, mv); dyn.floor = fl + mv; }
  St.hemi.intensity = ground && open > .1 ? .8 + .25 * open : .8;

  // ---- Ayça: sağda, panelin önünde
  const Aa = cast.ayca;
  Aa.show(); Aa.place(AY.x, 0, AY.z, cam, tint); Aa.castFrom(V(500, 2.36, -1.0));
  const press = ramp(t, 0, .25) * (1 - ramp(t, Wd('L01', 2), Wd('L01', 3) - .1));
  let noR = false;
  if (press > .02) { noR = true; dyn.armA.set(1, Aa.toWorld(150, 640).lerp(ZBTN, Math.min(1, press * 1.05)), { sag: .05, tint }); }
  let ex = 'neutral', lk = -.2, lid = .25, brow = 0, lookY = 0, sweat = 0;
  if (t < Wd('L01', 3)) { ex = 'neutral'; lk = .6; lookY = -.1; }
  else if (t < Lb('L03')) { ex = t < Wd('L02', 3) ? 'focused' : 'surprised'; lk = -.7; lookY = -.3; lid = .2; brow = .2; }
  else if (t < Lb('L04')) { ex = t < Wd('L03', 2) ? 'surprised' : 'worried'; lk = -.3; lookY = -.15; brow = .3; }
  else if (t < Lb('L06')) { ex = t < Lb('L05') ? 'focused' : 'smile'; lk = -.6; lid = .2; }
  else if (t < Lb('L07')) { ex = 'smile'; lk = -.6; lid = .2; }
  else if (t < Lb('L08')) { ex = t < Wd('L07', 3) ? 'smile' : 'focused'; lk = -.65; lookY = -.2; lid = .3; }
  else if (t < Lb('L09')) { ex = 'focused'; lk = .2; lookY = -.3; lid = .4; brow = .2; }
  else if (t < Lb('L10')) { ex = t < Wd('L09', 2) ? 'focused' : 'worried'; lk = -.25; lookY = .05; lid = t < Wd('L09', 2) ? .55 : .15; brow = .25; }
  else if (t < Lb('L11')) { ex = 'smile'; lk = -.6; lid = .25; }
  else if (t < Lb('L12')) { ex = t < Wd('L11', 2) ? 'focused' : 'surprised'; lk = -.6; brow = .25; }
  else if (t < Lb('L13')) { ex = 'focused'; lk = -.4; lookY = -.05; lid = .3; }
  else if (t < Lb('L15')) { ex = t < Wd('L13', 3) ? 'focused' : 'surprised'; lk = -.45; brow = .3; lid = .15; }
  else { ex = 'worried'; lk = -.2; lookY = -.1; lid = .1; brow = .35; sweat = t > Wd('L15', 2) ? 1 : 0; }
  Aa.draw({ expr: ex, look: lk, lookY, lid, brow, gazeX: lk * 1.1, sweat,
    blink: bl(7, A('L03'), A('L05'), A('L07'), A('L08'), A('L09'), A('L11'), A('L13'), A('L15')),
    mouth: talking('L06') || talking('L10') ? flap(env, t) : 0,
    noArmR: noR, armL: [14, 10], armR: [14, 10], lit: 1, shade: SH, rim: { color: '#ffc890', a: .45 } });
  // aralık yakın planında kamera Ayça'nın hemen yanında: kartı kadraja girmesin
  if (t > Wd('L01', 3) - .15 && t < Lb('L03') - .1) Aa.hide();

  // ---- Selin
  const Se = cast.selin;
  let sp, sv = true;
  if (t < Lb('L04') - .3) sp = SE_YAN.clone().lerp(SE_DIS, ramp(t, Wd('L01', 3) - .7, Wd('L01', 3) - .25));
  else if (t < Lb('L13') - .3) sp = SE_DIS.clone().lerp(SE, ramp(t, Lb('L04') - .3, Wd('L04', 3)));
  else if (t < Wd('L14', 1)) sp = SE.clone().lerp(SE_KAPI, ramp(t, Lb('L13') - .3, Wd('L13', 1)));
  else sp = SE_KAPI.clone().lerp(SE_GIT, ramp(t, Wd('L14', 1), Le('L14') + .2));
  if (t > Le('L14') + .25) sv = false;
  const walking = (t > Lb('L04') - .3 && t < Wd('L04', 3)) || (t > Lb('L13') - .3 && t < Wd('L13', 1)) || (t > Wd('L14', 1) && t < Le('L14') + .2);
  if (sv) {
    Se.show(); Se.place(sp.x, 0, sp.z, cam, tint); Se.castFrom(V(500, 2.36, -1.0));
    // kol: kancada aralıktan uzanır; L02'de bileği görünür; L07'de bileğini kaldırıp gösterir
    let noL = false;
    const reach = ramp(t, Wd('L01', 3) - .25, Wd('L01', 4)) * (1 - ramp(t, Le('L02') + .2, Lb('L03') + .3));
    const show = ramp(t, Lb('L07') - .1, Wd('L07', 2)) * (1 - ramp(t, Lb('L08') + .3, Lb('L08') + .9));
    if (reach > .02) {
      noL = true; const sh = Se.shoulder(-1);
      const h = Se.toWorld(-150, 640).lerp(GAP, reach);
      dyn.armS.set(-1, h, { sag: .03, tint });
      wearOn(dyn.br, sh, h, t, ramp(t, Wd('L02', 3) - .15, Wd('L02', 3) + .2) * (1 - ramp(t, Le('L02'), Le('L02') + .4)));
    } else if (show > .02) {
      noL = true; const sh = Se.shoulder(-1);
      const h = Se.toWorld(-150, 640).lerp(Se.toWorld(-125, 270, .12), show);
      dyn.armS.set(-1, h, { sag: .05, tint });
      wearOn(dyn.br, sh, h, t, ramp(t, Wd('L07', 3) - .1, Wd('L07', 3) + .2) * (1 - ramp(t, Le('L07') + .2, Le('L07') + .6)));
    }
    let sx = 'smile', sl = .55, sly = 0, slid = .25, sbrow = 0;
    if (t < Lb('L05')) { sx = 'smile'; sl = .5; }
    else if (t < Lb('L07')) { sx = t < Lb('L06') ? 'grin' : 'smile'; sl = .65; }
    else if (t < Lb('L08')) { sx = t < Wd('L07', 3) ? 'laugh' : 'smile'; sl = .3; sly = -.15; }
    else if (t < Lb('L10')) { sx = 'smug'; sl = -.2; sly = -.05; slid = .4; }
    else if (t < Lb('L11')) { sx = 'smile'; sl = .5; }
    else if (t < Lb('L12')) { sx = t < Wd('L11', 2) ? 'surprised' : 'laugh'; sl = .6; }
    else if (t < Lb('L13')) { sx = 'smile'; sl = .1; }
    else if (t < Lb('L14')) { sx = t < Wd('L13', 2) ? 'smile' : 'smug'; sl = .5; slid = .35; }
    else { sx = t < Wd('L14', 1) ? 'smile' : 'smug'; sl = .45; slid = .3; }
    // zemin katta eşikte gün ışığı arkadan: soğuk kenar ışığı
    const back = t > Lb('L13') - .3;
    Se.draw({ expr: sx, look: sl, lookY: sly, lid: slid, brow: sbrow, gazeX: sl * 1.1,
      blink: bl(13, A('L05'), A('L07'), A('L08'), A('L11'), A('L13'), A('L14')),
      mouth: ['L05', 'L07', 'L11', 'L13'].some(talking) ? flap(env, t) : 0,
      noArmL: noL, armL: [14, 10], armR: walking ? [20, 14] : [14, 10],
      bob: walking ? Math.abs(Math.sin(t * 9)) * 6 : 0,
      lit: -1, shade: SH, rim: back ? { color: '#b8ccff', a: .7 } : { color: '#ffc890', a: .45 } });
  } else Se.hide();

  // vanilya: L09'da Selin'den Ayça'ya süzülür
  const vk = ramp(t, Lb('L09') - .1, Lb('L09') + .4) * (1 - ramp(t, Le('L09') + .1, Le('L09') + .6));
  if (vk > .01) dyn.wisps.forEach((w, i) => {
    const u = ((t - Lb('L09')) * .35 + i / 9) % 1;
    w.visible = true;
    w.position.set(lerp(SE.x + .1, AY.x - .14, u), 1.25 + Math.sin(u * 6.28 + i) * .06 + u * .15, -1.0 + Math.cos(u * 9 + i) * .05 + .12);
    w.material.opacity = vk * .95 * Math.sin(u * Math.PI); w.scale.setScalar(.1 + .04 * Math.sin(i + t * 3));
  });

  // odak
  let look;
  const gapShot = t > Wd('L01', 3) - .15 && t < Lb('L03') - .1;
  const onS = (t > Lb('L04') - .1 && t < Lb('L06') - .1) || (t > Lb('L07') - .1 && t < Lb('L08') - .1) || (t > Lb('L11') - .1 && t < Lb('L12') - .1);
  const onDoor = t > Lb('L13') - .15 && t < Lb('L15') - .15;
  if (gapShot) look = { focus: f(GAP), coc: 9, range: .15 };
  else if (onS) look = { focus: f(V(sp.x, 1.45, sp.z)), coc: 6, range: .8 };
  else if (onDoor) look = { focus: f(V(sp.x, 1.45, sp.z)), coc: 7, range: .7 };
  else if ((t > Lb('L08') - .1 && t < Lb('L09') - .1) || (t > Lb('L12') - .1 && t < Lb('L13') - .15)) look = { focus: f(V(500, 1.4, -1.15)), coc: 3, range: 1.6 };
  else look = { focus: f(V(AY.x, 1.45, AY.z)), coc: 6, range: .8 };
  Object.assign(look, { sat: 1.1, lift: [.09, .08, .11], bloom: .55, vignette: .3, contrast: 1.06, tint: [1.03, .99, .97] });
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
