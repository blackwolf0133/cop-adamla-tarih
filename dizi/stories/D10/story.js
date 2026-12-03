// Çapkın Nihat · Bölüm 10 · "Ayça Cevap Verir"
// Set: OTOPARK + AÇIK BAGAJ (x≈600, ev.js `otopark`): arabanın arkası kameraya bakar, kapak yukarıda (iç yüzü gri), kapağa asılı sıcak çalışma lambası
// (ana ışık), tavanda soğuk floresan (karşıt). Bagaj tabanı kalkınca yuvarlak stepne yuvası, lastiğin jantında ikinci telefon.
// Zamanlar satır saatlerinden: Lb('L05') satır başı, Wd('L05', 3) satırın 4. kelimesi. İç ses satırlarında ağız oynamaz; yalnız Ayça L08.
import * as THREE from 'three';
import { Toon, Arm3D, flap, blinkAt } from '/engine/src/toon.js';
import { CamPath, smoother } from '/engine/src/camera.js';
import { flat } from '/engine/src/paint.js';
import { glow } from '/engine/src/fx.js';
import { LOOK as KADRO } from '/lib/kadro.js';
import { otopark, OT, phoneMissed, texOf, V, HDR } from '/lib/ev.js';

export const NAME = 'capkin-nihat-10';
export const FPS = 30;
export let DUR = 50;
export const CUES = [];
export const LOOK = KADRO;
export const BOLUM = { no: 10, ad: 'Ayça Cevap Verir', soru: 'Sence Ayça: şimdi ne yapmalı?', sonraki: '11. BÖLÜM YARIN 20.00' };

const S = smoother;
const ramp = (t, a, b) => S((t - a) / (b - a));
const lerp = (a, b, k) => a + (b - a) * k;
let C, LINES, WORDS, cast = {}, sets = {}, dyn = {};
const Lb = id => LINES.find(l => l.id === id).start;
const Le = id => LINES.find(l => l.id === id).end;
const Wd = (id, n) => WORDS.filter(w => w.line === id)[n].start;
const END = 3.2;

const AY = OT.ayca;
const WELL = OT.well;
const HOLD = V(AY.x - .17, 1.02, AY.z + .24);

// ---------------------------------------------------------------- kamera
function cameraPath() {
  const k = [];
  const key = (t, pos, look, fov, move = 'glide', dur = .6, extra = {}) => k.push({ t, pos, look, fov, move, dur, ...extra });
  // kanca: çalan telefon yakın
  key(0, [HOLD.x - .02, HOLD.y + .1, HOLD.z + .95], [HOLD.x, HOLD.y, HOLD.z], 22, 'cut', 0, { creep: .06, drift: .01 });
  key(Lb('L02') - .1, [HOLD.x - .01, HOLD.y + .06, HOLD.z + .8], [HOLD.x, HOLD.y, HOLD.z], 19, 'glide', .8, { creep: .05, drift: .01 });
  // Ayça: bekler
  key(Lb('L03') - .1, [601.1, 1.5, 2.85], [AY.x - .02, 1.42, AY.z], 35, 'whip', .28, { creep: .1, drift: .02 });
  // yeşil düğme
  key(Lb('L04') - .1, [HOLD.x - .02, HOLD.y + .08, HOLD.z + .85], [HOLD.x, HOLD.y, HOLD.z], 20, 'whip', .28, { creep: .05, drift: .01 });
  // Ayça kulağa götürür
  key(Lb('L05') - .1, [601.05, 1.5, 2.6], [AY.x - .02, 1.42, AY.z], 33, 'whip', .28, { creep: .1, drift: .02 });
  key(Lb('L06') - .1, [601.0, 1.48, 2.3], [AY.x - .02, 1.43, AY.z], 29, 'glide', 1.4, { creep: .08, drift: .02 });
  // karşıdan ses: telefon yakın (ses dalgası)
  key(Lb('L07') - .1, [HOLD.x, HOLD.y + .2, HOLD.z + .9], [AY.x - .1, 1.36, AY.z], 24, 'whip', .28, { creep: .06, drift: .01 });
  key(Lb('L08') - .1, [601.12, 1.5, 2.45], [AY.x - .02, 1.43, AY.z], 31, 'whip', .28, { creep: .08, drift: .02 });
  key(Lb('L09') - .1, [HOLD.x, HOLD.y + .22, HOLD.z + .85], [AY.x - .1, 1.36, AY.z], 23, 'whip', .28, { creep: .06, drift: .01 });
  key(Lb('L10') - .1, [601.05, 1.48, 2.5], [AY.x - .02, 1.43, AY.z], 31, 'glide', 1.2, { creep: .06, drift: .02 });
  key(Lb('L11') - .1, [HOLD.x, HOLD.y + .24, HOLD.z + .8], [AY.x - .1, 1.36, AY.z], 21, 'whip', .28, { creep: .05, drift: .01 });
  // Ayça: şok
  key(Lb('L12') - .1, [601.1, 1.5, 2.3], [AY.x - .02, 1.43, AY.z], 31, 'whip', .28, { creep: .08, drift: .02 });
  key(Lb('L13') - .1, [601.05, 1.48, 2.5], [AY.x - .02, 1.43, AY.z], 31, 'glide', 1.2, { creep: .06, drift: .02 });
  key(Lb('L14') - .1, [601.05, 1.48, 2.4], [AY.x - .02, 1.43, AY.z], 30, 'glide', 1.2, { creep: .05, drift: .02 });
  key(Lb('L15') - .15, [601.0, 1.47, 2.3], [AY.x - .02, 1.43, AY.z], 29, 'glide', 1.8, { creep: .04, drift: .02 });
  return new CamPath(k, { fps: FPS });
}

// ---------------------------------------------------------------- nesneler
function makeHandPhone(scene) {
  const g = new THREE.Group(); scene.add(g);
  const b = new THREE.Mesh(new THREE.BoxGeometry(.08, .16, .009), flat('#1e1c26')); b.position.z = -.006; g.add(b);
  const c = document.createElement('canvas'); c.width = 360; c.height = 720; const tex = texOf(c);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(.07, .14), new THREE.MeshBasicMaterial({ map: tex, color: HDR(1.15, 1.15, 1.15) })); scr.layers.set(1); g.add(scr);
  g.visible = false;
  return { g, c, tex, key: '' };
}
function makeKeys(scene) { return null; }

// ---------------------------------------------------------------- kurulum
export async function setup(ctx) {
  C = ctx; WORDS = ctx.words; LINES = ctx.lines;
  DUR = +(LINES[LINES.length - 1].end + 1.2 + END).toFixed(2);
  const scene = ctx.scene; scene.background = new THREE.Color('#2a2438');
  try { await document.fonts.load('600 40px Poppins'); await document.fonts.load('800 40px Poppins'); } catch (e) { /* yedek */ }
  sets.ot = otopark(scene);
  cast.ayca = new Toon(LOOK.ayca, scene);
  dyn.armA = new Arm3D(scene, cast.ayca);
  dyn.hp = makeHandPhone(scene);
  dyn.cam = cameraPath();
  const cue = (t, type, extra = {}) => CUES.push({ t: +t.toFixed(3), type, ...extra });
  cue(0, 'gece', { dur: DUR - END });
  cue(.2, 'titresim', { dur: 2.2 }); cue(3.2, 'titresim', { dur: 2.4 });
  cue(Lb('L03') - .1, 'whoosh'); cue(Lb('L04') - .1, 'whoosh'); cue(Wd('L04', 3), 'klik');
  cue(Lb('L05') - .1, 'whoosh'); cue(Lb('L06') - .1, 'whoosh');
  cue(Lb('L07') - .1, 'whoosh'); cue(Lb('L07'), 'vurgu'); cue(Lb('L08') - .1, 'whoosh');
  cue(Lb('L09') - .1, 'whoosh'); cue(Lb('L10') - .1, 'whoosh'); cue(Lb('L11') - .1, 'whoosh'); cue(Lb('L11'), 'vurgu');
  cue(Lb('L12') - .1, 'whoosh'); cue(Wd('L12', 1), 'kalp', { dur: Le('L15') - Wd('L12', 1) });
  cue(Le('L15') + .3, 'vurgu'); cue(DUR - END, 'son', { dur: END });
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
  const St = sets.ot;
  dyn.armA.hide(); dyn.hp.g.visible = false;

  // set: kapak tamamen açık, panel kalkık, eşyalar ve yuvadaki telefon yok (Ayça telefonu aldı)
  St.setLid(1); St.setPanel(1); St.items.visible = false; St.phone.visible = false; St.pglow.visible = false;
  St.hemi.intensity = 1.2;

  // ---- ekran durumu: çalıyor -> görüşme (L04 sonunda yeşile basılır)
  const press = Wd('L04', 3) + .1;
  const mode = t < press ? 'ring' : 'call';
  const pulse = mode === 'ring' ? (t > Lb('L03') ? .5 + .5 * Math.sin(t * 8) : t) : (t - press);
  const sk = mode + (mode === 'ring' ? Math.round(pulse * 8) : Math.floor(pulse));
  if (sk !== dyn.sk) { phoneMissed(dyn.hp.c, { mode, pulse }); dyn.hp.tex.needsUpdate = true; dyn.sk = sk; }

  // ---- Ayça: telefon sol elde; L05'te kulağa götürür
  const Aa = cast.ayca;
  Aa.show(); Aa.place(AY.x, 0, AY.z, cam, tint); Aa.castFrom(V(600.1, 1.9, -.4));
  const EAR = V(AY.x - .15, 1.36, AY.z + .2);
  const toEar = ramp(t, Lb('L05'), Wd('L05', 3));
  const hold = HOLD.clone().lerp(EAR, toEar);
  dyn.armA.set(-1, hold, { sag: .05, tint });
  const hp = dyn.hp.g; hp.visible = true; hp.position.copy(hold).add(V(0, .03, .02)); hp.lookAt(cam.position);
  let ex = 'worried', lk = -.5, lid = .15, brow = .3, lookY = -.2, sweat = 0;
  if (t < Lb('L03')) { ex = 'worried'; lk = -.6; lookY = -.25; brow = .3; }
  else if (t < Lb('L05')) { ex = 'focused'; lk = -.6; lookY = -.25; lid = .25; brow = .15; }
  else if (t < Lb('L07')) { ex = 'worried'; lk = .1; lookY = -.05; brow = .35; lid = .1; }
  else if (t < Lb('L08')) { ex = 'surprised'; lk = .1; brow = .4; lid = .05; }
  else if (t < Lb('L10')) { ex = 'surprised'; lk = -.2; lookY = -.1; brow = .4; lid = .05; }
  else if (t < Lb('L12')) { ex = 'worried'; lk = .15; brow = .45; lid = .05; sweat = t > Wd('L10', 2) ? 1 : 0; }
  else { ex = 'worried'; lk = -.2; lookY = -.1; brow = .45; lid = .05; sweat = 1; }
  Aa.draw({ expr: ex, look: lk, lookY, lid, brow, gazeX: lk * 1.1, sweat,
    blink: bl(11, A('L03'), A('L05'), A('L06'), A('L08'), A('L10'), A('L12'), A('L14')),
    mouth: 0, noArmL: true, armR: [14, 10], lit: 1, shade: SH, rim: { color: '#ffc890', a: .5 } });
  // telefon yakın planlarında Ayça kadraja girmesin
  const onPhone = (t < Lb('L03') - .1) || (t > Lb('L04') - .1 && t < Lb('L05') - .1) || (t > Lb('L07') - .1 && t < Lb('L08') - .1) || (t > Lb('L09') - .1 && t < Lb('L10') - .1) || (t > Lb('L11') - .1 && t < Lb('L12') - .1);
  if (onPhone) { Aa.hide(); dyn.armA.hide(); }

  // odak
  let look;
  if (onPhone) look = { focus: f(hold), coc: 8, range: .2 };
  else look = { focus: f(V(AY.x, 1.45, AY.z)), coc: 6, range: .8 };
  Object.assign(look, { sat: 1.08, lift: [.09, .08, .12], bloom: .6, vignette: .34, contrast: 1.07, tint: [1.02, .99, .98] });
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
