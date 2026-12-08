// Çapkın Nihat · Bölüm 13 · "Aynı Yer"
// Tek set: KAFE İÇİ (x≈800, ev.js `kafeIc`, yeni): Dalga Kafe'nin içi, ikindi. Arka duvarda geniş deniz penceresi (ANA IŞIK: ikindi
// güneşi, kafes deseni), solda giriş kapısı (soğuk gün ışığı). Ayça arka sağdaki masada (saksının ardında), telefonu kayıtta.
// Önce Selin, sonra Derya kapıdan girer; öndeki masaya yan yana otururlar. D12'nin sorusu ilk on saniyede cevaplanır (gelen Nihat değil).
// Yeni gerçek: Selin'in sesi, D02/D10'da telefonu açan "Kaan"ın sesi (ikisi de Leda). Sesler: Ayça (iç ses) Vindemiatrix, Selin Leda,
// Derya Kore. Ayça bu bölümde yüksek sesle konuşmaz. Sert kesmeler: yalnız L12'deki telefon yakını.
// Zamanlar satır saatlerinden: Lb('L05') satır başı, Wd('L05', 3) satırın 4. kelimesi. İç ses satırlarında ağız oynamaz.
import * as THREE from 'three';
import { Toon, Arm3D, flap, blinkAt } from '/engine/src/toon.js';
import { CamPath, smoother } from '/engine/src/camera.js';
import { LOOK as KADRO } from '/lib/kadro.js';
import { kafeIc, KI, V } from '/lib/ev.js';

export const NAME = 'capkin-nihat-13';
export const FPS = 30;
export let DUR = 50;
export const CUES = [];
export const LOOK = KADRO;
export const BOLUM = { no: 13, ad: 'Aynı Yer', soru: 'Sence Derya ile Selin: ne planlıyor?', sonraki: '14. BÖLÜM YARIN 20.00' };

const S = smoother;
const ramp = (t, a, b) => S((t - a) / (b - a));
let C, LINES, WORDS, cast = {}, sets = {}, dyn = {};
const Lb = id => LINES.find(l => l.id === id).start;
const Le = id => LINES.find(l => l.id === id).end;
const Wd = (id, n) => WORDS.filter(w => w.line === id)[n].start;
const END = 3.2;

const AY = KI.ayca, SE = KI.selin, DE = KI.derya, PH = KI.phone, IN = KI.doorIn;
const SIT = KI.sit;
const FACE = (p, h = 1.2) => [p.x, h, p.z];

// ---------------------------------------------------------------- kamera
function cameraPath() {
  const k = [];
  const key = (t, pos, look, fov, move = 'glide', dur = .6, extra = {}) => k.push({ t, pos, look, fov, move, dur, ...extra });
  // kanca: masadaki telefon yakın, kayıt başlar
  key(0, [PH.x + .05, 1.6, PH.z + .8], [PH.x, PH.y, PH.z], 25, 'cut', 0, { creep: .06, drift: .01 });
  // geniş: kafe, deniz penceresi, Ayça en arka masada
  key(Lb('L02') - .1, [799.9, 1.62, 2.7], [800.4, 1.05, -1.9], 47, 'whip', .3, { creep: .1, drift: .03 });
  // Ayça orta plan: telefon masada
  key(Wd('L02', 6) - .1, [801.35, 1.32, -.35], FACE(AY, 1.05), 38, 'whip', .28, { creep: .1, drift: .02 });
  // kapı açılır: gelen Nihat değil
  key(Lb('L03') - .1, [797.85, 1.45, -.4], [796.95, 1.2, -3.4], 40, 'whip', .3, { creep: .1, drift: .02 });
  // Selin kapıdan masaya yürür (geniş-orta)
  key(Lb('L04') - .1, [798.3, 1.5, 1.6], [798.2, 1.15, -1.9], 42, 'whip', .3, { creep: .1, drift: .03 });
  key(Wd('L04', 6) - .1, [798.85, 1.34, 1.05], FACE(SE, 1.2), 36, 'glide', .7, { creep: .1, drift: .02 });
  // ikinci kişi: kapı
  key(Lb('L05') - .1, [797.85, 1.45, -.4], [796.95, 1.2, -3.4], 40, 'whip', .3, { creep: .1, drift: .02 });
  key(Lb('L06') - .1, [799.75, 1.5, 1.7], [799.6, 1.15, -1.9], 42, 'whip', .3, { creep: .1, drift: .03 });
  key(Wd('L06', 6) - .1, [799.7, 1.34, 1.05], FACE(DE, 1.2), 36, 'glide', .6, { creep: .1, drift: .02 });
  // ikisi aynı masada, arkada Ayça
  key(Lb('L07') - .1, [799.7, 1.65, 3.4], [800.0, 1.0, -1.6], 56, 'whip', .3, { creep: .1, drift: .03 });
  // Selin konuşur / Derya cevap verir
  key(Lb('L08') - .1, [798.9, 1.3, 1.2], FACE(SE, 1.2), 36, 'whip', .28, { creep: .1, drift: .02 });
  key(Lb('L09') - .1, [799.58, 1.3, 1.2], FACE(DE, 1.18), 36, 'whip', .28, { creep: .1, drift: .02 });
  // Ayça: sesi tanır
  key(Lb('L10') - .1, [801.4, 1.3, -.4], FACE(AY, 1.18), 36, 'whip', .28, { creep: .1, drift: .02 });
  // Selin'e yavaş yaklaşma: Kaan = Selin
  key(Lb('L11') - .1, [798.95, 1.3, 1.25], FACE(SE, 1.2), 37, 'whip', .3, { creep: .12, drift: .02, roll: -3 });
  // Ayça başını eğer -> kayıt sürüyor (sert kesme: telefon yakın)
  key(Lb('L12') - .1, [801.38, 1.3, -.45], FACE(AY, 1.12), 37, 'whip', .28, { creep: .1, drift: .02 });
  key(Wd('L12', 2) - .05, [PH.x + .02, 1.36, PH.z + .9], [PH.x, PH.y, PH.z], 25, 'cut', 0, { creep: .06, drift: .01 });
  // Selin Derya'ya döner: ikili
  key(Lb('L13') - .1, [799.23, 1.45, 2.3], [799.23, 1.12, -1.0], 46, 'whip', .3, { creep: .1, drift: .02 });
  // Derya: soğuk cevap
  key(Lb('L14') - .1, [799.6, 1.28, 1.1], FACE(DE, 1.18), 35, 'whip', .28, { creep: .1, drift: .02 });
  // son: Ayça'nın yüzüne yavaş yaklaşma
  key(Lb('L15') - .15, [801.42, 1.3, -.35], FACE(AY, 1.18), 37, 'whip', .3, { creep: .08, drift: .02 });
  key(Le('L15') + .3, [801.44, 1.28, -.6], FACE(AY, 1.19), 35, 'glide', 1.6, { creep: .06, drift: .02 });
  return new CamPath(k, { fps: FPS });
}

// ---------------------------------------------------------------- telefon ekranı: ses kaydı
const mmss = s => { s = Math.max(0, Math.floor(s)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
function recScreen(c, { on = false, sec = 0, clock = '14.20', pulse = 0, wave = 0 } = {}) {
  const g = c.getContext('2d'), w = c.width, h = c.height;
  g.fillStyle = '#16131f'; g.fillRect(0, 0, w, h);
  g.textAlign = 'center';
  g.fillStyle = '#c8c4d8'; g.font = `600 ${w * .06}px Poppins, sans-serif`; g.fillText(clock, w / 2, h * .07);
  g.fillStyle = '#ffffff'; g.font = `700 ${w * .1}px Poppins, sans-serif`; g.fillText('Ses Kaydı', w / 2, h * .19);
  // dalga
  g.strokeStyle = on ? '#ff6a6a' : '#5a566e'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath();
  for (let i = 0; i < 26; i++) { const x = w * .12 + i * w * .03, a = on ? 6 + Math.abs(Math.sin(i * 1.7 + wave * 7)) * 40 * (.4 + .6 * Math.abs(Math.sin(i * .5 + wave * 3))) : 6; g.moveTo(x, h * .4 - a); g.lineTo(x, h * .4 + a); }
  g.stroke();
  g.fillStyle = '#ffffff'; g.font = `600 ${w * .15}px Poppins, sans-serif`; g.fillText(mmss(sec), w / 2, h * .6);
  if (on) { g.fillStyle = `rgba(232,57,63,${.55 + .45 * Math.abs(Math.sin(pulse * 3))})`; g.beginPath(); g.arc(w * .3, h * .66, w * .025, 0, 6.29); g.fill();
    g.fillStyle = '#ff8a8a'; g.font = `700 ${w * .055}px Poppins, sans-serif`; g.fillText('KAYITTA', w * .52, h * .675); }
  // düğme: hazırda kırmızı daire, kayıtta kırmızı kare
  g.strokeStyle = '#ffffff'; g.lineWidth = 8; g.beginPath(); g.arc(w / 2, h * .83, w * .14, 0, 6.29); g.stroke();
  g.fillStyle = '#e8393f';
  if (on) { g.beginPath(); g.roundRect(w / 2 - w * .065, h * .83 - w * .065, w * .13, w * .13, w * .02); g.fill(); }
  else { g.beginPath(); g.arc(w / 2, h * .83, w * .11, 0, 6.29); g.fill(); }
}

// ---------------------------------------------------------------- kurulum
export async function setup(ctx) {
  C = ctx; WORDS = ctx.words; LINES = ctx.lines;
  DUR = +(LINES[LINES.length - 1].end + 1.2 + END).toFixed(2);
  const scene = ctx.scene; scene.background = new THREE.Color('#2a2438');
  try { await document.fonts.load('600 40px Poppins'); await document.fonts.load('700 40px Poppins'); } catch (e) { /* yedek */ }
  sets.k = kafeIc(scene);
  cast.ayca = new Toon(LOOK.ayca, scene);
  cast.selin = new Toon(LOOK.selin, scene);
  cast.derya = new Toon(LOOK.derya, scene);
  dyn.armA = new Arm3D(scene, cast.ayca);
  dyn.cam = cameraPath();
  // yürüyüş zamanları
  dyn.seWalk = [Wd('L03', 3), Wd('L04', 5) + .1];
  dyn.deWalk = [Wd('L05', 2), Wd('L06', 5)];
  const cue = (t, type, extra = {}) => CUES.push({ t: +t.toFixed(3), type, ...extra });
  cue(0, 'sabah', { dur: DUR - END });
  cue(Wd('L01', 3), 'klik');
  cue(Lb('L02') - .1, 'whoosh'); cue(Wd('L02', 6) - .1, 'whoosh');
  cue(Lb('L03') - .1, 'whoosh'); cue(Lb('L03') + .05, 'kapi');
  cue(Lb('L04') - .1, 'whoosh'); cue(Wd('L04', 6), 'vurgu');
  cue(Lb('L05') - .1, 'whoosh'); cue(Lb('L05') + .05, 'kapi');
  cue(Lb('L06') - .1, 'whoosh'); cue(Wd('L06', 6), 'vurgu');
  for (const id of ['L07', 'L08', 'L09', 'L10', 'L11', 'L13', 'L14']) cue(Lb(id) - .1, 'whoosh');
  cue(Wd('L07', 1), 'kumas'); cue(Wd('L10', 2), 'vurgu'); cue(Wd('L11', 3), 'vurgu');
  cue(Lb('L12') - .1, 'whoosh'); cue(Wd('L12', 2), 'klik');
  cue(Lb('L15') - .15, 'whoosh'); cue(Lb('L15'), 'kalp', { dur: Le('L15') - Lb('L15') + .4 });
  cue(Le('L15') + .3, 'vurgu'); cue(DUR - END, 'son', { dur: END });
}

// yürüyüş: kapıdan (IN) bir ara noktadan masadaki yere; sonra oturur (kart y = SIT'e iner)
function walkPos(t, [b, e], from, via, to) {
  const k = ramp(t, b, e);
  const p = k < .5 ? from.clone().lerp(via, k * 2) : via.clone().lerp(to, (k - .5) * 2);
  const sit = ramp(t, e - .05, e + .45);
  return { p, k, walking: t > b && t < e, sit, y: SIT * sit };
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
  const tint = [.99, .98, .98];
  const St = sets.k, Aa = cast.ayca, Se = cast.selin, De = cast.derya;
  const SUN = V(803.6, 3.6, -8.1);
  dyn.armA.hide();
  let look;

  // ---- kapı: L03'te ve L05'te açılır-kapanır
  const door = Math.max(ramp(t, Lb('L03'), Wd('L03', 1)) * (1 - ramp(t, Wd('L04', 1), Wd('L04', 3))),
    ramp(t, Lb('L05'), Wd('L05', 1)) * (1 - ramp(t, Lb('L06') + .3, Wd('L06', 3))));
  St.setDoor(door);

  // ---- telefon: hazır -> L01'de kayıt başlar; L12'de süre ilerlemiş (otuz sekiz dakika)
  const press = Wd('L01', 3);
  const rec = t > press;
  const sec = !rec ? 0 : t < Lb('L03') ? (t - press) : 38 * 60 + 12 + (t - Lb('L03'));
  const clock = t < Lb('L03') ? '14.20' : '14.58';
  const psk = (rec ? 'r' : 'h') + Math.floor(sec) + '/' + Math.round(t * 10);
  if (psk !== dyn.psk) { recScreen(St.pc, { on: rec, sec, clock, pulse: t, wave: t }); St.pTex.needsUpdate = true; dyn.psk = psk; }

  // ---- Ayça: arka masada oturur
  Aa.show(); Aa.place(AY.x, SIT, AY.z, cam, tint); Aa.castFrom(SUN);
  const tap = ramp(t, press - .45, press) * (1 - ramp(t, press + .15, press + .6));
  let noR = false;
  if (tap > .02) { noR = true; dyn.armA.set(1, Aa.toWorld(150, 640).lerp(V(PH.x + .01, PH.y + .03, PH.z), tap), { sag: .04, tint }); }
  let ex = 'focused', lk = -.3, lid = .3, brow = .1, lookY = 0, lean = 0;
  if (t < Lb('L02')) { ex = 'focused'; lk = -.4; lookY = -.45; lid = .4; }
  else if (t < Lb('L03')) { ex = 'focused'; lk = -.45; lookY = -.1; lid = .35; }
  else if (t < Lb('L05')) { ex = t < Wd('L03', 3) ? 'focused' : 'surprised'; lk = -.85; lookY = -.05; brow = .3; }
  else if (t < Lb('L07')) { ex = 'surprised'; lk = -.85; brow = .35; }
  else if (t < Lb('L10')) { ex = 'focused'; lk = -.8; lookY = -.15; lid = .42; brow = .2; }
  else if (t < Lb('L11')) { ex = t < Wd('L10', 2) ? 'surprised' : 'focused'; lk = -.8; brow = .35; lid = .3; }
  else if (t < Lb('L12')) { ex = 'focused'; lk = -.75; lid = .45; brow = .3; }
  else if (t < Lb('L13')) { ex = 'focused'; lk = -.4; lookY = -.55; lid = .5; brow = .1; lean = -3; }
  else if (t < Lb('L15')) { ex = 'worried'; lk = -.8; lookY = -.25; brow = .3; }
  else { ex = 'focused'; lk = -.55; lookY = -.1; lid = .42; brow = .35; }
  Aa.draw({ expr: ex, look: lk, lookY, lid, brow, lean, gazeX: lk * 1.1,
    blink: bl(13, A('L02'), A('L03'), Wd('L03', 3), A('L07'), A('L10'), A('L12'), A('L13'), A('L15')),
    mouth: 0, noArmR: noR, armL: [14, 10], armR: [14, 10], lit: 1, shade: SH, rim: { color: '#ffd49a', a: .55 } });

  // ---- Selin: kapıdan girer, ön masanın soluna oturur
  const sw = walkPos(t, dyn.seWalk, IN, V(797.9, 0, -1.9), V(SE.x, 0, SE.z));
  if (t > Lb('L03') + .05) {
    Se.show(); Se.place(sw.p.x, sw.y, sw.p.z, cam, tint); Se.castFrom(SUN);
    let x = 'smile', l = .5, ly = 0, li = .3, b = 0, tilt = 0;
    if (t < Lb('L07')) { x = 'smile'; l = sw.walking ? .6 : .4; }
    else if (t < Lb('L08')) { x = 'smile'; l = .7; }
    else if (t < Lb('L09')) { x = 'worried'; l = .6; b = .25; }
    else if (t < Lb('L13')) { x = 'neutral'; l = .55; li = .32; }
    else if (t < Lb('L14')) { x = 'worried'; l = .9; b = .3; tilt = -4; }
    else { x = 'surprised'; l = .9; b = .3; }
    Se.draw({ expr: x, look: l, lookY: ly, lid: li, brow: b, tilt, gazeX: l * 1.1,
      blink: bl(23, A('L07'), A('L08'), A('L09'), A('L13'), A('L14')),
      mouth: talking('L08') || talking('L13') ? flap(env, t) : 0,
      armL: sw.walking ? [20, 14] : [14, 10], armR: sw.walking ? [20, 14] : [14, 10],
      bob: sw.walking ? Math.abs(Math.sin(t * 9)) * 6 : 0, lit: 1, shade: SH, rim: { color: '#ffd49a', a: .5 } });
  } else Se.hide();

  // ---- Derya: ikinci gelen, ön masanın sağına oturur
  const dw = walkPos(t, dyn.deWalk, IN, V(800.05, 0, -1.85), V(DE.x, 0, DE.z));
  if (t > Lb('L05') + .05) {
    De.show(); De.place(dw.p.x, dw.y, dw.p.z, cam, tint); De.castFrom(SUN);
    let x = 'neutral', l = .4, ly = 0, li = .32, b = 0;
    if (t < Lb('L07')) { x = 'neutral'; l = .5; }
    else if (t < Lb('L08')) { x = 'smile'; l = -.7; }
    else if (t < Lb('L09')) { x = 'neutral'; l = -.6; li = .38; }
    else if (t < Lb('L10')) { x = 'smile'; l = -.7; li = .35; }
    else if (t < Lb('L13')) { x = 'neutral'; l = -.55; li = .4; }
    else if (t < Lb('L14')) { x = 'neutral'; l = -.6; li = .42; }
    else if (t < Lb('L15')) { x = 'smug'; l = -.35; li = .48; ly = -.05; }
    else { x = 'smug'; l = -.5; li = .45; }
    De.draw({ expr: x, look: l, lookY: ly, lid: li, brow: b, gazeX: l * 1.1,
      blink: bl(31, A('L07'), A('L09'), A('L10'), A('L14')),
      mouth: talking('L09') || talking('L14') ? flap(env, t) : 0,
      armL: dw.walking ? [20, 14] : [14, 10], armR: dw.walking ? [20, 14] : [14, 10],
      bob: dw.walking ? Math.abs(Math.sin(t * 9)) * 6 : 0, lit: 1, shade: SH, rim: { color: '#ffd49a', a: .5 } });
  } else De.hide();

  // ---- odak
  const onPhone = t < Lb('L02') - .1 || (t > Wd('L12', 2) - .05 && t < Lb('L13') - .1);
  const onA = (t > Wd('L02', 6) - .1 && t < Lb('L03') - .1) || (t > Lb('L10') - .1 && t < Lb('L11') - .1) || (t > Lb('L12') - .1 && t < Wd('L12', 2) - .05) || t > Lb('L15') - .15;
  const onS = (t > Lb('L08') - .1 && t < Lb('L09') - .1) || (t > Lb('L11') - .1 && t < Lb('L12') - .1) || (t > Wd('L04', 6) - .1 && t < Lb('L05') - .1);
  const onD = (t > Lb('L09') - .1 && t < Lb('L10') - .1) || (t > Lb('L14') - .1 && t < Lb('L15') - .15) || (t > Wd('L06', 6) - .1 && t < Lb('L07') - .1);
  const onDoor = (t > Lb('L03') - .1 && t < Lb('L04') - .1) || (t > Lb('L05') - .1 && t < Lb('L06') - .1);
  if (onPhone) look = { focus: f(PH), coc: 7, range: .25 };
  else if (onA) look = { focus: f(V(AY.x, 1.2, AY.z)), coc: 6, range: .8 };
  else if (onS) look = { focus: f(V(SE.x, 1.2, SE.z)), coc: 6, range: .8 };
  else if (onD) look = { focus: f(V(DE.x, 1.2, DE.z)), coc: 6, range: .8 };
  else if (onDoor) look = { focus: f(V(796.9, 1.2, -3.1)), coc: 4, range: 1.4 };
  else look = { focus: f(V(799.6, 1.1, -1.4)), coc: 3, range: 2.0 };
  Object.assign(look, { sat: 1.1, lift: [.08, .08, .1], bloom: .6, vignette: .28, contrast: 1.06, tint: [1.03, 1.0, .97] });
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
