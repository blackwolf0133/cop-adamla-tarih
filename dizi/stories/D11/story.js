// Çapkın Nihat · Bölüm 11 · "Derya"
// İki set: (1) OTOPARK + AÇIK BAGAJ (x≈600, ev.js `otopark`): D10'un cevabı ilk on saniyede (Ayça kapatır, numaranın fotoğrafını
// çeker, telefonu lastiğe geri koyar). (2) MUTFAK (x≈700, ev.js `mutfak`, yeni): ada tezgâhın ardında Ayça (sağ) ve Derya (sol),
// tezgâhta iki çay bardağı ve Derya'nın telefonu. Ana ışık: sarkıt lamba (sıcak, görünür); soğuk karşıt: pencereden akşam mavisi.
// Yeni karakter: derya (kadro.js). Sesler: Ayça Vindemiatrix, Derya Kore. Sert kesme: yalnız L04'te (set değişimi).
// Zamanlar satır saatlerinden: Lb('L05') satır başı, Wd('L05', 3) satırın 4. kelimesi. İç ses satırlarında ağız oynamaz.
import * as THREE from 'three';
import { Toon, Arm3D, flap, blinkAt } from '/engine/src/toon.js';
import { CamPath, smoother } from '/engine/src/camera.js';
import { flat } from '/engine/src/paint.js';
import { LOOK as KADRO } from '/lib/kadro.js';
import { otopark, OT, phoneMissed, mutfak, MT, texOf, V, HDR } from '/lib/ev.js';

export const NAME = 'capkin-nihat-11';
export const FPS = 30;
export let DUR = 50;
export const CUES = [];
export const LOOK = KADRO;
export const BOLUM = { no: 11, ad: 'Derya', soru: 'Sence Derya: Kaan\'ı nereden tanıyor?', sonraki: '12. BÖLÜM YARIN 20.00' };

const S = smoother;
const ramp = (t, a, b) => S((t - a) / (b - a));
let C, LINES, WORDS, cast = {}, sets = {}, dyn = {};
const Lb = id => LINES.find(l => l.id === id).start;
const Le = id => LINES.find(l => l.id === id).end;
const Wd = (id, n) => WORDS.filter(w => w.line === id)[n].start;
const END = 3.2;

// otopark
const AO = OT.ayca, HOLD = V(AO.x - .17, 1.02, AO.z + .24), WELL = OT.well;
// mutfak
const AY = MT.ayca, DE = MT.derya, PH = MT.phone;
const DE_GIRIS = V(698.15, 0, -1.25);

// ---------------------------------------------------------------- kamera
function cameraPath() {
  const k = [];
  const key = (t, pos, look, fov, move = 'glide', dur = .6, extra = {}) => k.push({ t, pos, look, fov, move, dur, ...extra });
  // kanca: görüşme ekranı yakın -> kapatılır
  key(0, [HOLD.x - .02, HOLD.y + .1, HOLD.z + .95], [HOLD.x, HOLD.y, HOLD.z], 22, 'cut', 0, { creep: .06, drift: .01 });
  // numara (arama kaydı) yakın: flaş
  key(Lb('L02') - .1, [HOLD.x + .01, HOLD.y + .06, HOLD.z + .8], [HOLD.x, HOLD.y, HOLD.z], 19, 'glide', .6, { creep: .05, drift: .01 });
  // geniş: telefonu lastiğe koyar, paneli kapatır
  key(Lb('L03') - .1, [600.5, 1.85, 3.4], [600.75, 1.0, -.3], 44, 'whip', .3, { creep: .1, drift: .02 });
  // MUTFAK (sert kesme): Ayça bardağı koyar
  key(Lb('L04') - .05, [700.62, 1.5, 2.2], [700.42, 1.3, -1.0], 38, 'cut', 0, { creep: .1, drift: .02 });
  // ikili: Derya girer
  key(Lb('L05') - .1, [700.0, 1.58, 2.75], [700.0, 1.28, -1.0], 44, 'whip', .3, { creep: .1, drift: .03 });
  key(Lb('L06') - .1, [700.58, 1.5, 1.35], [AY.x, 1.42, AY.z], 36, 'whip', .28, { creep: .1, drift: .02 });
  key(Lb('L07') - .1, [700.1, 1.55, 2.3], [700.0, 1.36, -1.1], 39, 'whip', .3, { creep: .1, drift: .02 });
  key(Lb('L08') - .1, [699.42, 1.5, 1.35], [DE.x, 1.42, DE.z], 36, 'whip', .28, { creep: .1, drift: .02 });
  key(Lb('L09') - .1, [699.46, 1.49, 1.15], [DE.x, 1.42, DE.z], 33, 'glide', 1.0, { creep: .08, drift: .02 });
  key(Lb('L10') - .1, [700.58, 1.5, 1.35], [AY.x, 1.42, AY.z], 36, 'whip', .28, { creep: .1, drift: .02 });
  // Derya elini uzatır: omuz üstü ikili
  key(Lb('L11') - .1, [699.75, 1.52, 1.75], [699.8, 1.32, -1.0], 38, 'whip', .28, { creep: .1, drift: .02 });
  key(Lb('L12') - .1, [700.56, 1.5, 1.3], [AY.x, 1.42, AY.z], 35, 'whip', .28, { creep: .1, drift: .02 });
  // telefon titrer: yüksek açı ikili (tezgâh görünür)
  key(Lb('L13') - .1, [700.0, 1.82, 2.6], [699.98, 1.08, -.7], 47, 'whip', .3, { creep: .1, drift: .02 });
  // ekran yakın
  key(Lb('L14') - .1, [PH.x + .03, PH.y + .4, PH.z + .38], [PH.x, PH.y, PH.z], 26, 'whip', .3, { creep: .04, drift: .01 });
  // Derya ters çevirir
  key(Lb('L15') - .1, [699.62, 1.56, 1.6], [699.6, 1.18, -.8], 38, 'whip', .3, { creep: .1, drift: .02 });
  // son: Ayça'nın yüzü
  key(Lb('L16') - .15, [700.58, 1.5, 1.35], [AY.x, 1.42, AY.z], 36, 'whip', .3, { creep: .08, drift: .02 });
  key(Le('L16') + .3, [700.52, 1.48, 1.12], [AY.x, 1.43, AY.z], 34, 'glide', 1.6, { creep: .06, drift: .02 });
  return new CamPath(k, { fps: FPS });
}

// ---------------------------------------------------------------- nesneler, ekranlar
function makeHandPhone(scene) {
  const g = new THREE.Group(); scene.add(g);
  const b = new THREE.Mesh(new THREE.BoxGeometry(.08, .16, .009), flat('#1e1c26')); b.position.z = -.006; g.add(b);
  const c = document.createElement('canvas'); c.width = 360; c.height = 720; const tex = texOf(c);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(.07, .14), new THREE.MeshBasicMaterial({ map: tex, color: HDR(1.15, 1.15, 1.15) })); scr.layers.set(1); g.add(scr);
  g.visible = false;
  return { g, c, tex };
}
const heart = (g, cx, cy, s, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(cx, cy + s * .9); g.bezierCurveTo(cx - s * 1.5, cy - s * .1, cx - s * .7, cy - s * 1.1, cx, cy - s * .35);
  g.bezierCurveTo(cx + s * .7, cy - s * 1.1, cx + s * 1.5, cy - s * .1, cx, cy + s * .9); g.fill(); };
// ikinci telefonun arama kaydı: Kaan ❤ ve numarası (Ayça fotoğrafını çeker)
function callLog(c) {
  const g = c.getContext('2d'), w = c.width, h = c.height;
  const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#1f2a5a'); gr.addColorStop(1, '#5a2a6a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.textAlign = 'center'; g.fillStyle = '#ffffff';
  g.fillStyle = '#e8e4f4'; g.beginPath(); g.arc(w / 2, h * .2, w * .14, 0, 6.29); g.fill();
  g.fillStyle = '#5a2a6a'; g.font = `800 ${w * .15}px Poppins, sans-serif`; g.fillText('K', w / 2, h * .2 + w * .055);
  g.fillStyle = '#ffffff'; g.font = `700 ${w * .14}px Poppins, sans-serif`; g.fillText('Kaan', w / 2 - w * .05, h * .38); heart(g, w / 2 + w * .22, h * .365, w * .04, '#ff3a4a');
  g.fillStyle = '#f6f4fb'; g.beginPath(); g.roundRect(w * .06, h * .44, w * .88, h * .13, w * .05); g.fill();
  g.fillStyle = '#1a1630'; g.font = `800 ${w * .085}px Poppins, sans-serif`; g.fillText('0532 418 27 09', w / 2, h * .52);
  g.fillStyle = '#e8e4f4'; g.font = `500 ${w * .06}px Poppins, sans-serif`; g.fillText('Son arama · 00:14', w / 2, h * .63);
}
// Derya'nın telefonu: Kaan arıyor (kalpsiz, başka renk), titrer
function deryaRing(c, on, pulse = 0) {
  const g = c.getContext('2d'), w = c.width, h = c.height;
  if (!on) { g.fillStyle = '#0c0b12'; g.fillRect(0, 0, w, h); return; }
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1a5a5a'); gr.addColorStop(1, '#2a2a5a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.textAlign = 'center';
  g.fillStyle = '#e4f4f0'; g.beginPath(); g.arc(w / 2, h * .24, w * .16, 0, 6.29); g.fill();
  g.fillStyle = '#1a5a5a'; g.font = `800 ${w * .17}px Poppins, sans-serif`; g.fillText('K', w / 2, h * .24 + w * .06);
  g.fillStyle = '#ffffff'; g.font = `800 ${w * .2}px Poppins, sans-serif`; g.fillText('Kaan', w / 2, h * .47);
  g.font = `500 ${w * .075}px Poppins, sans-serif`; g.fillStyle = '#d8f0ea'; g.fillText('arıyor…', w / 2, h * .55);
  const r = w * .11 * (1 + .12 * Math.sin(pulse * 9));
  g.fillStyle = '#e8393f'; g.beginPath(); g.arc(w * .28, h * .84, r, 0, 6.29); g.fill();
  g.fillStyle = '#3fbf6a'; g.beginPath(); g.arc(w * .72, h * .84, r, 0, 6.29); g.fill();
}

// ---------------------------------------------------------------- kurulum
export async function setup(ctx) {
  C = ctx; WORDS = ctx.words; LINES = ctx.lines;
  DUR = +(LINES[LINES.length - 1].end + 1.2 + END).toFixed(2);
  const scene = ctx.scene; scene.background = new THREE.Color('#2a2438');
  try { await document.fonts.load('600 40px Poppins'); await document.fonts.load('800 40px Poppins'); } catch (e) { /* yedek */ }
  sets.ot = otopark(scene);
  sets.mt = mutfak(scene);
  cast.ayca = new Toon(LOOK.ayca, scene);
  cast.derya = new Toon(LOOK.derya, scene);
  dyn.armA = new Arm3D(scene, cast.ayca); dyn.armD = new Arm3D(scene, cast.derya);
  dyn.hp = makeHandPhone(scene);
  dyn.cam = cameraPath();
  const cue = (t, type, extra = {}) => CUES.push({ t: +t.toFixed(3), type, ...extra });
  cue(0, 'gece', { dur: Lb('L04') });
  cue(Lb('L04'), 'sabah', { dur: DUR - END - Lb('L04') });
  cue(Wd('L01', 4), 'klik');
  cue(Lb('L02') - .1, 'whoosh'); cue(Wd('L02', 2), 'klik');
  cue(Lb('L03') - .1, 'whoosh'); cue(Wd('L03', 3), 'kumas'); cue(Wd('L03', 5), 'kapi_kapan');
  cue(Lb('L04') + .1, 'klik');
  cue(Lb('L05') - .1, 'whoosh'); cue(Wd('L05', 2), 'kumas');
  for (const id of ['L06', 'L07', 'L08', 'L10', 'L11', 'L12', 'L13', 'L14', 'L15']) cue(Lb(id) - .1, 'whoosh');
  cue(Wd('L09', 4), 'vurgu');
  cue(Wd('L13', 4), 'titresim', { dur: Le('L14') + .2 - Wd('L13', 4) });
  cue(Wd('L14', 5), 'vurgu');
  cue(Wd('L15', 2), 'kumas');
  cue(Lb('L16') - .15, 'whoosh'); cue(Lb('L16'), 'kalp', { dur: Le('L16') - Lb('L16') + .4 });
  cue(Le('L16') + .3, 'vurgu'); cue(DUR - END, 'son', { dur: END });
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
  dyn.armA.hide(); dyn.armD.hide(); dyn.hp.g.visible = false;
  const Aa = cast.ayca, De = cast.derya;
  let look;

  if (t < Lb('L04') - .05) {
    // ================= OTOPARK
    const St = sets.ot;
    St.setLid(1); St.items.visible = false; St.hemi.intensity = 1.2;
    De.hide();
    const press = Wd('L01', 4);
    const putB = Lb('L03'), putE = Wd('L03', 3);
    const closeB = Wd('L03', 4), closeE = Le('L03') + .1;
    St.setPanel(1 - ramp(t, closeB, closeE));
    // ekran: görüşme -> (kapatıldı) arama kaydı -> sönük
    const mode = t < press ? 'call' : t < putE ? 'log' : 'off';
    const sk = mode + (mode === 'call' ? Math.floor(13 + t) : '');
    if (sk !== dyn.sk) {
      if (mode === 'log') callLog(dyn.hp.c); else phoneMissed(dyn.hp.c, { mode, pulse: 13 + t });
      dyn.hp.tex.needsUpdate = true; dyn.sk = sk;
    }
    // telefon elde; L03'te yuvaya iner, sonra yuvada (sönük)
    Aa.show(); Aa.place(AO.x, 0, AO.z, cam, tint); Aa.castFrom(V(600.1, 1.9, -.4));
    const inWell = t > putE;
    St.phone.visible = inWell; St.pglow.visible = false;
    if (inWell && dyn.wellSk !== 1) { St.setScreen({ mode: 'off' }); dyn.wellSk = 1; }
    const down = ramp(t, putB, putE);
    const hand = HOLD.clone().lerp(V(WELL.x, WELL.y + .05, WELL.z), down);
    const hp = dyn.hp.g;
    if (!inWell) {
      hp.visible = true; hp.position.copy(hand).add(V(0, .03, .02));
      if (down < .05) hp.lookAt(cam.position);
      else { hp.quaternion.slerpQuaternions(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 0)), new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, .5)), down); }
    }
    // kol: telefonu tutar; koyduktan sonra paneli kapatırken kenarı tutar
    let armTo = null;
    if (!inWell) armTo = hand;
    else if (t < closeE) armTo = V(600.35, .81 + Math.sin(1.75 * (1 - ramp(t, closeB, closeE))) * 1.25, -1.58 + Math.cos(1.75 * (1 - ramp(t, closeB, closeE))) * 1.25);
    if (armTo) dyn.armA.set(-1, armTo, { sag: .05, tint });
    let ex = 'focused', lk = -.5, lid = .3, brow = .15, lookY = -.25;
    if (t > putB) { ex = 'focused'; lk = -.6; lookY = -.35; lid = .35; }
    Aa.draw({ expr: ex, look: lk, lookY, lid, brow, gazeX: lk * 1.1,
      blink: bl(5, A('L02'), A('L03')), mouth: 0, noArmL: !!armTo, armR: [14, 10], lit: 1, shade: SH, rim: { color: '#ffc890', a: .5 } });
    const onPhone = t < Lb('L03') - .1;
    if (onPhone) { Aa.hide(); dyn.armA.hide(); }
    look = onPhone ? { focus: f(HOLD), coc: 8, range: .2 } : { focus: f(V(AO.x, 1.2, AO.z - .3)), coc: 4, range: 1.4 };
    Object.assign(look, { sat: 1.08, lift: [.09, .08, .12], bloom: .6, vignette: .34, contrast: 1.07, tint: [1.02, .99, .98] });
  } else {
    // ================= MUTFAK
    const St = sets.mt;
    St.hemi.intensity = 1.0;
    // ---- Derya'nın telefonu: L13'te çalar ve titrer, L15'te Derya ters çevirir
    const ringOn = t > Wd('L13', 4) && t < Wd('L15', 3);
    const flipK = ramp(t, Wd('L15', 1), Wd('L15', 3) + .15);
    const rsk = ringOn ? 'r' + Math.round(t * 8) : 'o';
    if (rsk !== dyn.rsk) { deryaRing(St.pc, ringOn, t); St.pTex.needsUpdate = true; dyn.rsk = rsk; }
    const buzz = ringOn && flipK < .05 ? Math.sin(t * 90) * (((t * 1.8) % 1) < .6 ? 1 : 0) : 0;
    St.phone.position.set(PH.x + buzz * .004, PH.y + Math.sin(flipK * Math.PI) * .09, PH.z);
    St.phone.rotation.set(0, -.35 + buzz * .03, flipK * Math.PI);
    St.pglow.visible = ringOn; St.pglow.material.opacity = ringOn ? .25 : 0;

    // ---- Ayça: sağda; L04'te bardağı tezgâha koyar
    Aa.show(); Aa.place(AY.x, 0, AY.z, cam, tint); Aa.castFrom(V(MT.lamp.x, MT.lamp.y, MT.lamp.z));
    const gA = St.glasses[0];
    const setK = ramp(t, Lb('L04'), Wd('L04', 3));
    const gStart = V(AY.x + .12, 1.0, AY.z + .3);
    gA.position.copy(gStart.clone().lerp(MT.glassA, setK));
    let noR = false;
    if (t < Wd('L04', 3) + .35) { noR = true; dyn.armA.set(1, gA.position.clone().add(V(.02, .05, .0)), { sag: .05, tint }); }
    let ex = 'focused', lk = -.5, lid = .3, brow = .1, lookY = 0;
    if (t < Lb('L05')) { ex = t < Wd('L04', 2) ? 'focused' : 'proud'; lk = .1; lookY = -.25; lid = .35; }
    else if (t < Lb('L06')) { ex = 'smile'; lk = -.55; }
    else if (t < Lb('L07')) { ex = 'focused'; lk = -.6; brow = .15; }
    else if (t < Lb('L08')) { ex = 'worried'; lk = -.55; brow = .2; }
    else if (t < Lb('L10')) { ex = t < Wd('L09', 3) ? 'focused' : 'focused'; lk = -.55; lid = .4; brow = .25; }
    else if (t < Lb('L11')) { ex = 'focused'; lk = -.6; lid = .3; brow = .2; }
    else if (t < Lb('L12')) { ex = 'neutral'; lk = -.55; lid = .35; }
    else if (t < Lb('L13')) { ex = 'smug'; lk = -.3; lid = .45; }
    else if (t < Lb('L16')) { ex = t < Wd('L13', 4) ? 'smug' : 'surprised'; lk = -.45; lookY = -.3; brow = .3; }
    else { ex = 'focused'; lk = -.6; lookY = -.05; lid = .42; brow = .35; }
    Aa.draw({ expr: ex, look: lk, lookY, lid, brow, gazeX: lk * 1.1,
      blink: bl(11, A('L05'), A('L06'), A('L07'), A('L08'), A('L10'), A('L12'), A('L13'), A('L16')),
      mouth: talking('L06') || talking('L10') ? flap(env, t) : 0,
      noArmR: noR, armL: [14, 10], armR: [14, 10], lit: 1, shade: SH, rim: { color: '#ffc890', a: .45 } });

    // ---- Derya: L05'te soldan girer
    const walkB = Lb('L05') - .2, walkE = Le('L05') + .3;
    const dp = DE_GIRIS.clone().lerp(DE, ramp(t, walkB, walkE));
    const walking = t > walkB && t < walkE;
    if (t > walkB) {
      De.show(); De.place(dp.x, 0, dp.z, cam, tint); De.castFrom(V(MT.lamp.x, MT.lamp.y, MT.lamp.z));
      let noL = false;
      // L11: "numarayı bana ver" — eli Ayça'ya doğru uzanır; L15: telefonu ters çevirir
      const reach = ramp(t, Wd('L11', 2), Wd('L11', 4)) * (1 - ramp(t, Lb('L12') + .2, Lb('L12') + .8));
      const grab = ramp(t, Lb('L15') - .1, Wd('L15', 1)) * (1 - ramp(t, Le('L15') + .1, Le('L15') + .6));
      if (reach > .02) { noL = false; dyn.armD.set(1, De.toWorld(150, 640).lerp(V(700.05, 1.02, -.75), reach), { sag: .04, tint }); }
      if (grab > .02) {
        const ph = St.phone.position.clone().add(V(.0, .02, 0));
        dyn.armD.set(1, De.toWorld(150, 640).lerp(ph, grab), { sag: .04, tint });
      }
      const armOut = reach > .02 || grab > .02;
      let dx = 'smile', dl = .55, dly = 0, dlid = .3, db = 0;
      if (t < Lb('L06')) { dx = 'smile'; dl = .55; }
      else if (t < Lb('L08')) { dx = 'neutral'; dl = .55; dlid = .32; }
      else if (t < Lb('L09')) { dx = 'neutral'; dl = .5; dlid = .38; }
      else if (t < Lb('L10')) { dx = 'neutral'; dl = .4; dly = -.15; dlid = .45; }
      else if (t < Lb('L11')) { dx = 'focused'; dl = .55; dlid = .35; }
      else if (t < Lb('L12')) { dx = 'smile'; dl = .55; dlid = .3; }
      else if (t < Lb('L13')) { dx = 'neutral'; dl = .5; dlid = .35; }
      else if (t < Lb('L15')) { dx = t < Wd('L13', 4) ? 'neutral' : 'surprised'; dl = .3; dly = -.35; db = .3; }
      else if (t < Lb('L16')) { dx = 'grin'; dl = .6; dly = -.1; }
      else { dx = 'smile'; dl = .55; dlid = .3; }
      De.draw({ expr: dx, look: dl, lookY: dly, lid: dlid, brow: db, gazeX: dl * 1.1,
        blink: bl(17, A('L06'), A('L08'), A('L09'), A('L11'), A('L13'), A('L15')),
        mouth: talking('L08') || talking('L11') ? flap(env, t) : 0,
        noArmR: armOut, armL: walking ? [20, 14] : [14, 10], armR: walking ? [20, 14] : [14, 10],
        bob: walking ? Math.abs(Math.sin(t * 9)) * 6 : 0,
        lit: -1, shade: SH, rim: { color: '#ffc890', a: .45 } });
    } else De.hide();

    // odak
    const onPhone = t > Lb('L14') - .1 && t < Lb('L15') - .1;
    const onA = (t > Lb('L06') - .1 && t < Lb('L07') - .1) || (t > Lb('L10') - .1 && t < Lb('L11') - .1) || (t > Lb('L12') - .1 && t < Lb('L13') - .1) || t > Lb('L16') - .15 || t < Lb('L05') - .1;
    const onD = (t > Lb('L08') - .1 && t < Lb('L10') - .1) || (t > Lb('L15') - .1 && t < Lb('L16') - .15);
    if (onPhone) { look = { focus: f(PH), coc: 8, range: .15 }; Aa.hide(); De.hide(); dyn.armA.hide(); dyn.armD.hide(); }
    else if (onA) look = { focus: f(V(AY.x, 1.45, AY.z)), coc: 6, range: .8 };
    else if (onD) look = { focus: f(V(DE.x, 1.4, DE.z)), coc: 6, range: .9 };
    else look = { focus: f(V(700, 1.35, -1.0)), coc: 3, range: 1.6 };
    Object.assign(look, { sat: 1.1, lift: [.09, .08, .11], bloom: .55, vignette: .3, contrast: 1.06, tint: [1.03, .99, .97] });
  }
  look.blur = cp.moving > .15 ? 16 : 0;
  look.captions = t < DUR - END;
  return look;
}

// ---------------------------------------------------------------- yazı katmanı: dizi adı, flaş, son kart
export function overlay(g, t, ctx) {
  const W = ctx.W, H = ctx.H, k = W / 1080;
  // fotoğraf flaşı
  const fl = LINES ? Math.max(0, 1 - Math.abs(t - Wd('L02', 2) - .05) / .18) : 0;
  if (fl > 0) { g.save(); g.fillStyle = `rgba(255,255,255,${.85 * fl})`; g.fillRect(0, 0, W, H); g.restore(); }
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
