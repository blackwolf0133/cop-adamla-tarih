// Çapkın Nihat · Bölüm 9 · "Stepne"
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

export const NAME = 'capkin-nihat-09';
export const FPS = 30;
export let DUR = 50;
export const CUES = [];
export const LOOK = KADRO;
export const BOLUM = { no: 9, ad: 'Stepne', soru: 'Sence Ayça: telefonu açmalı mı?', sonraki: '10. BÖLÜM YARIN 20.00' };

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
  // kanca: Ayça anahtarı tutuyor
  key(0, [601.0, 1.5, 3.05], [601.0, 1.12, .35], 38, 'cut', 0, { creep: .12, drift: .02 });
  // otopark: araba, kapak yavaş açılır
  key(Wd('L01', 3) - .1, [599.6, 1.7, 5.0], [600.1, .9, -.3], 38, 'whip', .3, { creep: .1, drift: .03 });
  key(Lb('L03') - .1, [599.9, 2.0, 3.3], [600.05, .85, -.7], 40, 'whip', .3, { creep: .1, drift: .03 });
  key(Lb('L04') - .1, [600.4, 1.9, 2.4], [600.05, .8, -.7], 36, 'glide', .7, { creep: .08, drift: .02 });
  // panel kalkar
  key(Lb('L05') - .1, [600.9, 1.9, 2.6], [600.2, .9, -.8], 38, 'whip', .28, { creep: .1, drift: .02 });
  // lastik parlıyor
  key(Lb('L06') - .1, [600.5, 1.65, 1.4], [WELL.x - .02, WELL.y + .05, WELL.z], 34, 'glide', .8, { creep: .08, drift: .01 });
  // telefon yakın
  key(Lb('L07') - .1, [WELL.x - .05, 1.15, WELL.z + .8], [WELL.x, WELL.y + .03, WELL.z], 30, 'glide', .8, { creep: .06, drift: .01 });
  // Ayça yüzü
  key(Lb('L08') - .1, [601.1, 1.5, 2.85], [AY.x - .02, 1.42, AY.z], 35, 'whip', .28, { creep: .1, drift: .02 });
  // ekran yanar: telefon elde, yakın
  key(Lb('L09') - .1, [HOLD.x - .02, HOLD.y + .14, HOLD.z + 1.15], [HOLD.x, HOLD.y, HOLD.z], 26, 'glide', .6, { creep: .08, drift: .01 });
  key(Lb('L10') - .1, [HOLD.x - .02, HOLD.y + .1, HOLD.z + .95], [HOLD.x, HOLD.y, HOLD.z], 22, 'glide', 1.0, { creep: .06, drift: .01 });
  key(Lb('L11') - .1, [HOLD.x - .01, HOLD.y + .06, HOLD.z + .8], [HOLD.x, HOLD.y, HOLD.z], 19, 'glide', 1.0, { creep: .05, drift: .01 });
  // Ayça: hatırlıyor
  key(Lb('L12') - .1, [601.15, 1.5, 2.8], [AY.x - .02, 1.42, AY.z], 35, 'whip', .28, { creep: .1, drift: .02 });
  key(Lb('L13') - .1, [601.05, 1.48, 2.6], [AY.x - .02, 1.43, AY.z], 33, 'glide', 1.2, { creep: .08, drift: .02 });
  // ekran tekrar yanar
  key(Lb('L14') - .1, [HOLD.x - .02, HOLD.y + .12, HOLD.z + 1.0], [HOLD.x, HOLD.y, HOLD.z], 24, 'whip', .28, { creep: .06, drift: .01 });
  key(Lb('L15') - .1, [HOLD.x - .01, HOLD.y + .08, HOLD.z + .8], [HOLD.x, HOLD.y, HOLD.z], 19, 'glide', 1.4, { creep: .05, drift: .01 });
  // son: Ayça'nın yüzü
  key(Le('L15') - .5, [601.1, 1.5, 2.7], [AY.x - .02, 1.43, AY.z], 33, 'whip', .35, { creep: .06, drift: .02 });
  key(Le('L15') + .3, [601.05, 1.48, 2.45], [AY.x - .02, 1.43, AY.z], 31, 'glide', 1.6, { creep: .05, drift: .02 });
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
  cue(.3, 'klik'); cue(Wd('L01', 3) - .1, 'whoosh'); cue(Wd('L02', 3), 'kapi_kapan');
  cue(Lb('L03') - .1, 'whoosh'); cue(Lb('L04') - .1, 'whoosh'); cue(Wd('L05', 0), 'kumas');
  cue(Lb('L06') - .1, 'whoosh'); cue(Wd('L06', 4), 'bildirim'); cue(Wd('L07', 1), 'vurgu');
  cue(Lb('L08') - .1, 'whoosh'); cue(Lb('L09') - .1, 'whoosh'); cue(Wd('L09', 0), 'bildirim');
  cue(Wd('L10', 0), 'vurgu'); cue(Wd('L11', 0), 'vurgu');
  cue(Lb('L12') - .1, 'whoosh'); cue(Wd('L13', 4), 'kalp', { dur: Le('L15') - Wd('L13', 4) });
  cue(Lb('L14') - .1, 'whoosh'); cue(Wd('L14', 5), 'bildirim'); cue(Lb('L15') + .2, 'vurgu');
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

  // kapak: L02'de açılır; bagaj tabanı: L05'te kalkar; eşyalar L05'e dek görünür
  St.setLid(ramp(t, Wd('L02', 3), Lb('L03') - .1));
  const lift = ramp(t, Lb('L05') + .1, Wd('L05', 1) + .2);
  St.setPanel(lift);
  St.items.visible = t < Lb('L05') + .05;
  // telefon: yuvada (L07'ye dek), sonra elde
  const pickup = ramp(t, Lb('L08') - .35, Lb('L08') + .35);
  const inWell = t < Lb('L08') - .3;
  St.phone.visible = inWell;
  const glint = ramp(t, Lb('L06') + .3, Lb('L06') + .9) * (1 - ramp(t, Lb('L07') + .6, Lb('L07') + 1.1));
  St.pglow.visible = inWell && glint > .01; St.pglow.material.opacity = glint * .9; St.pglow.scale.setScalar(.2 + .06 * Math.sin(t * 8));
  St.hemi.intensity = 1.2;

  // ---- ekran durumu
  const mode = t < Lb('L09') ? 'off' : t < Lb('L14') ? 'lock' : 'ring';
  const pulse = mode === 'lock' ? (t > Lb('L11') && t < Le('L11') + .8 ? .6 + .4 * Math.sin((t - Lb('L11')) * 10) : (t > Lb('L10') ? .5 : 0)) : mode === 'ring' ? t : 0;
  const sk = mode + Math.round(pulse * 6);
  if (sk !== dyn.sk) { St.setScreen({ mode, pulse }); phoneMissed(dyn.hp.c, { mode, pulse }); dyn.hp.tex.needsUpdate = true; dyn.sk = sk; }

  // ---- Ayça: sağda; anahtarı tutar, tabanı kaldırır, telefonu alır
  const Aa = cast.ayca;
  Aa.show(); Aa.place(AY.x, 0, AY.z, cam, tint); Aa.castFrom(V(600.1, 1.9, -.4));
  let noR = false, noL = false, propR = null, armR = [14, 10], armL = [14, 10];
  if (t < Lb('L02')) { propR = 'keys'; armR = [38, 18]; }
  else if (t < Lb('L04')) { armR = [20, 12]; }
  // L04-L05: sağ el tabanın tutamağına uzanır, kaldırır
  const reach = ramp(t, Lb('L04') + .4, Lb('L05') - .05) * (1 - ramp(t, Wd('L05', 2) + .3, Le('L05')));
  const grabPos = V(600.35, .9 + lift * .5, -.28 - lift * .5);
  if (reach > .02) { noR = true; dyn.armA.set(1, Aa.toWorld(150, 640).lerp(grabPos, reach), { sag: .06, tint }); }
  // L06-L07: el yuvaya uzanır, telefonu alır (L08'de elde)
  const dip = ramp(t, Lb('L07') + .4, Le('L07') + .15) * (1 - pickup);
  const hold = HOLD;
  if (dip > .02) { noR = true; dyn.armA.set(1, Aa.toWorld(150, 640).lerp(V(WELL.x + .02, .76, WELL.z + .12), dip), { sag: .05, tint }); }
  if (pickup > .02) {
    noL = true;
    dyn.armA.set(-1, Aa.toWorld(-150, 640).lerp(hold, pickup), { sag: .05, tint });
    const hp = dyn.hp.g; hp.visible = true;
    hp.position.copy(V(WELL.x + .02, .76, WELL.z + .12).lerp(hold, pickup)).add(V(0, .02, 0));
    hp.lookAt(cam.position);
  }
  // L08'den sonra telefon sol elde sabit
  if (t >= Lb('L08') + .35) {
    noL = true; dyn.armA.set(-1, hold, { sag: .05, tint });
    const hp = dyn.hp.g; hp.visible = true; hp.position.copy(hold).add(V(0, .03, .02)); hp.lookAt(cam.position);
  }
  let ex = 'neutral', lk = -.2, lid = .25, brow = 0, lookY = 0, sweat = 0, tilt = 0;
  if (t < Lb('L02')) { ex = 'focused'; lk = .1; lid = .3; }
  else if (t < Lb('L03')) { ex = 'focused'; lk = -.3; lookY = -.1; lid = .25; }
  else if (t < Lb('L05')) { ex = 'focused'; lk = -.6; lookY = -.25; lid = .3; brow = .1; }
  else if (t < Lb('L06')) { ex = 'surprised'; lk = -.6; lookY = -.3; brow = .15; }
  else if (t < Lb('L08')) { ex = t < Wd('L07', 1) ? 'surprised' : 'worried'; lk = -.65; lookY = -.35; brow = .3; lid = .15; }
  else if (t < Lb('L09')) { ex = 'worried'; lk = .1; lookY = -.2; brow = .3; lid = .15; }
  else if (t < Lb('L12')) { ex = 'surprised'; lk = -.7; lookY = -.2; brow = .3; lid = .1; }
  else if (t < Lb('L14')) { ex = 'worried'; lk = .1; lookY = 0; brow = .35; lid = .1; }
  else { ex = 'worried'; lk = -.6; lookY = -.2; brow = .4; lid = .08; sweat = t > Lb('L15') ? 1 : 0; }
  Aa.draw({ expr: ex, look: lk, lookY, lid, brow, gazeX: lk * 1.1, sweat,
    blink: bl(9, A('L03'), A('L05'), A('L07'), A('L09'), A('L12'), A('L14')),
    mouth: talking('L08') ? flap(env, t) : 0,
    noArmR: noR, noArmL: noL, propR, armL, armR, lit: 1, shade: SH, rim: { color: '#ffc890', a: .5 } });
  // yakın planlarda (bagaj, telefon) Ayça kadraja girmesin
  const noAyca = (t > Wd('L01', 3) - .1 && t < Lb('L03') - .1 && false) || (t > Lb('L06') - .1 && t < Lb('L08') - .1) || (t > Lb('L09') - .1 && t < Lb('L12') - .1) || (t > Lb('L14') - .1 && t < Le('L15') - .5);
  if (noAyca) { Aa.hide(); if (t > Lb('L09') - .1) dyn.armA.hide(); }

  // odak
  let look;
  const onWell = t > Lb('L06') - .1 && t < Lb('L08') - .1;
  const onPhone = (t > Lb('L09') - .1 && t < Lb('L12') - .1) || (t > Lb('L14') - .1 && t < Le('L15') - .5);
  if (onPhone) look = { focus: f(hold), coc: 8, range: .2 };
  else if (onWell) look = { focus: f(V(WELL.x, WELL.y, WELL.z)), coc: 7, range: .3 };
  else if (t > Lb('L02') - .1 && t < Lb('L06') - .1) look = { focus: f(V(600.1, .85, -.7)), coc: 4, range: 1.1 };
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
