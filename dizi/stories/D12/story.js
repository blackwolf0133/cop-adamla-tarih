// Çapkın Nihat · Bölüm 12 · "Tuzak"
// Üç bölüm, iki set: (1) MUTFAK akşam (x≈700, ev.js `mutfak`): D11'in cevabı ilk on saniyede — Derya gitmiş, Ayça onun bardağını
// kaldırır, hiçbir şey sormamaya karar verir. (2) OTOPARK gece (x≈600, `otopark`): ikinci telefonu lastikten alır, Kaan'a Nihat'ın
// ağzından "Yarın aynı yerde mi?" yazar; cevap: Dalga Kafe, üçte. Mesajları siler, telefonu yerine koyar. (3) MUTFAK sabah: adada
// ses kaydı açık telefon, yedek şarj, güneş gözlüğü; Ayça Derya'yı arar, Derya yalan söyler.
// Sesler: Ayça Vindemiatrix, Derya Kore (görünmez, telefonda). Sert kesmeler: L04 ve L11 (set değişimi). Nihat görünmez.
// Zamanlar satır saatlerinden: Lb('L05') satır başı, Wd('L05', 3) satırın 4. kelimesi. İç ses satırlarında ağız oynamaz.
import * as THREE from 'three';
import { Toon, Arm3D, flap, blinkAt } from '/engine/src/toon.js';
import { CamPath, smoother } from '/engine/src/camera.js';
import { flat } from '/engine/src/paint.js';
import { LOOK as KADRO } from '/lib/kadro.js';
import { otopark, OT, mutfak, MT, texOf, V, HDR } from '/lib/ev.js';

export const NAME = 'capkin-nihat-12';
export const FPS = 30;
export let DUR = 50;
export const CUES = [];
export const LOOK = KADRO;
export const BOLUM = { no: 12, ad: 'Tuzak', soru: 'Sence Dalga Kafe\'de: Ayça\'yı kim bekliyor?', sonraki: '13. BÖLÜM YARIN 20.00' };

const S = smoother;
const ramp = (t, a, b) => S((t - a) / (b - a));
let C, LINES, WORDS, cast = {}, sets = {}, dyn = {};
const Lb = id => LINES.find(l => l.id === id).start;
const Le = id => LINES.find(l => l.id === id).end;
const Wd = (id, n) => WORDS.filter(w => w.line === id)[n].start;
const END = 3.2;

// otopark
const AO = OT.ayca, HOLD = V(AO.x - .17, 1.02, AO.z + .24), WELL = OT.well;
// mutfak: Ayça bu bölümde adanın ortasına daha yakın durur (Derya'nın bardağına uzanabilsin)
const AY = V(700.22, 0, -1.12);
const GLD = MT.glassD.clone();
const GLD_UP = V(700.02, 1.12, -.78);
const PHA = V(699.98, .918, -.6);                     // Ayça'nın kendi telefonu (adada, ekranı yukarı)
const EAR = V(AY.x - .16, 1.36, AY.z + .2);

// ---------------------------------------------------------------- kamera
function cameraPath() {
  const k = [];
  const key = (t, pos, look, fov, move = 'glide', dur = .6, extra = {}) => k.push({ t, pos, look, fov, move, dur, ...extra });
  // kanca: Derya'nın bardağı kalkar (yakın), sonra Ayça
  key(0, [700.18, 1.42, 1.35], [700.08, 1.18, -.9], 34, 'cut', 0, { creep: .06, drift: .01 });
  key(Wd('L01', 2) - .1, [AY.x + .1, 1.5, 1.5], [AY.x, 1.38, AY.z], 37, 'whip', .28, { creep: .1, drift: .02 });
  // geniş, yüksek: Derya'nın yeri boş
  key(Lb('L02') - .1, [699.8, 1.68, 2.15], [700.1, 1.22, -.9], 42, 'whip', .3, { creep: .1, drift: .02 });
  // Ayça yakın: karar
  key(Lb('L03') - .1, [AY.x + .25, 1.5, 1.3], [AY.x, 1.42, AY.z], 35, 'whip', .28, { creep: .1, drift: .02 });
  // OTOPARK (sert kesme): geniş, telefonu lastikten alır
  key(Lb('L04') - .05, [600.5, 1.85, 3.4], [600.75, 1.0, -.3], 44, 'cut', 0, { creep: .1, drift: .02 });
  // ekran yakın: sohbet, yazar
  key(Lb('L05') - .1, [HOLD.x - .02, HOLD.y + .1, HOLD.z + .95], [HOLD.x, HOLD.y, HOLD.z], 22, 'whip', .28, { creep: .05, drift: .01 });
  key(Lb('L06') - .1, [HOLD.x - .01, HOLD.y + .06, HOLD.z + .8], [HOLD.x, HOLD.y, HOLD.z], 19, 'glide', .8, { creep: .04, drift: .01 });
  // Ayça bekler: "Hadi. Cevap ver."
  key(Lb('L07') - .1, [601.1, 1.5, 2.6], [AO.x - .02, 1.42, AO.z], 33, 'whip', .28, { creep: .1, drift: .02 });
  // cevap gelir
  key(Lb('L08') - .1, [HOLD.x - .02, HOLD.y + .1, HOLD.z + .95], [HOLD.x, HOLD.y, HOLD.z], 22, 'whip', .28, { creep: .05, drift: .01 });
  key(Lb('L09') - .1, [HOLD.x - .01, HOLD.y + .06, HOLD.z + .78], [HOLD.x, HOLD.y, HOLD.z], 19, 'glide', .8, { creep: .04, drift: .01 });
  // geniş: siler, yerine koyar, paneli kapatır
  key(Lb('L10') - .1, [600.5, 1.85, 3.4], [600.75, 1.0, -.3], 44, 'whip', .3, { creep: .1, drift: .02 });
  // MUTFAK sabah (sert kesme): adadaki hazırlık yakın, sonra Ayça
  key(Lb('L11') - .05, [700.22, 1.85, 1.0], [700.22, .93, -.48], 30, 'cut', 0, { creep: .06, drift: .01 });
  key(Wd('L11', 3) - .1, [AY.x, 1.55, 1.7], [AY.x, 1.25, -1.0], 40, 'glide', .9, { creep: .1, drift: .02 });
  // telefonu alır, kulağa
  key(Lb('L12') - .1, [AY.x + .15, 1.5, 1.45], [AY.x, 1.38, AY.z], 37, 'whip', .28, { creep: .1, drift: .02 });
  key(Lb('L13') - .1, [AY.x + .3, 1.5, 1.3], [AY.x, 1.42, AY.z], 35, 'whip', .28, { creep: .1, drift: .02 });
  // Derya'nın sesi: Ayça dinler (öbür açı)
  key(Lb('L14') - .1, [AY.x - .35, 1.5, 1.3], [AY.x, 1.42, AY.z], 34, 'whip', .28, { creep: .08, drift: .02 });
  key(Lb('L15') - .1, [AY.x + .2, 1.5, 1.25], [AY.x, 1.42, AY.z], 34, 'whip', .28, { creep: .08, drift: .02 });
  // son: yüze yavaş yaklaşma
  key(Lb('L16') - .15, [AY.x + .05, 1.5, 1.35], [AY.x, 1.42, AY.z], 35, 'whip', .3, { creep: .08, drift: .02 });
  key(Le('L16') + .3, [AY.x + .02, 1.48, 1.12], [AY.x, 1.43, AY.z], 33, 'glide', 1.6, { creep: .06, drift: .02 });
  return new CamPath(k, { fps: FPS });
}

// ---------------------------------------------------------------- nesneler, ekranlar
function makeHandPhone(scene, body = '#1e1c26') {
  const g = new THREE.Group(); scene.add(g);
  const b = new THREE.Mesh(new THREE.BoxGeometry(.08, .16, .009), flat(body)); b.position.z = -.006; g.add(b);
  const c = document.createElement('canvas'); c.width = 360; c.height = 720; const tex = texOf(c);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(.07, .14), new THREE.MeshBasicMaterial({ map: tex, color: HDR(1.15, 1.15, 1.15) })); scr.layers.set(1); g.add(scr);
  g.visible = false;
  return { g, c, tex };
}
const heart = (g, cx, cy, s, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(cx, cy + s * .9); g.bezierCurveTo(cx - s * 1.5, cy - s * .1, cx - s * .7, cy - s * 1.1, cx, cy - s * .35);
  g.bezierCurveTo(cx + s * .7, cy - s * 1.1, cx + s * 1.5, cy - s * .1, cx, cy + s * .9); g.fill(); };
// ikinci telefon: Kaan ❤ ile sohbet. typed: yazılan kısım; sent: gönderildi; reply: 0..1 cevap; wiped: silindi
const MSG = 'Yarın aynı yerde mi?';
function chat(c, { off = false, typed = '', sent = false, reply = 0, wiped = false } = {}) {
  const g = c.getContext('2d'), w = c.width, h = c.height;
  if (off) { g.fillStyle = '#0c0b12'; g.fillRect(0, 0, w, h); return; }
  g.fillStyle = '#e9e2d6'; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(160,140,110,.18)'; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc((i * 97) % w, (i * 173) % h, 8 + (i % 4) * 3, 0, 6.29); g.fill(); }
  // başlık
  g.fillStyle = '#2a3a5a'; g.fillRect(0, 0, w, h * .13);
  g.fillStyle = '#e8e4f4'; g.beginPath(); g.arc(w * .14, h * .075, w * .065, 0, 6.29); g.fill();
  g.fillStyle = '#2a3a5a'; g.font = `800 ${w * .07}px Poppins, sans-serif`; g.textAlign = 'center'; g.fillText('K', w * .14, h * .075 + w * .025);
  g.textAlign = 'left'; g.fillStyle = '#ffffff'; g.font = `700 ${w * .085}px Poppins, sans-serif`; g.fillText('Kaan', w * .25, h * .088);
  heart(g, w * .25 + g.measureText('Kaan').width + w * .06, h * .078, w * .03, '#ff3a4a');
  if (wiped) {
    g.textAlign = 'center'; g.fillStyle = 'rgba(40,36,60,.55)'; g.font = `500 ${w * .055}px Poppins, sans-serif`; g.fillText('Bu sohbet temizlendi', w / 2, h * .48);
  } else {
    if (sent) {
      g.font = `600 ${w * .072}px Poppins, sans-serif`;
      const tw = g.measureText(MSG).width, bw = tw + w * .1, bx = w * .95 - bw, by = h * .36;
      g.fillStyle = '#c8f0b8'; g.beginPath(); g.roundRect(bx, by, bw, h * .1, w * .04); g.fill();
      g.fillStyle = '#1a2a1a'; g.textAlign = 'left'; g.fillText(MSG, bx + w * .05, by + h * .062);
      g.fillStyle = '#3a8ad8'; g.font = `700 ${w * .045}px Poppins, sans-serif`; g.textAlign = 'right'; g.fillText('00.41 ✓✓', w * .93, by + h * .135);
    }
    if (reply > 0) {
      g.globalAlpha = Math.min(1, reply);
      const by = h * .55, bx = w * .05, bw = w * .8, bh = h * .15;
      g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(bx, by, bw, bh, w * .04); g.fill();
      if (reply < 1.5) { g.strokeStyle = '#ffcf5a'; g.lineWidth = w * .012; g.stroke(); }
      g.textAlign = 'left'; g.fillStyle = '#1a1630'; g.font = `700 ${w * .068}px Poppins, sans-serif`;
      g.fillText('Evet. Dalga Kafe.', bx + w * .05, by + h * .06); g.fillText('Saat 15.00 ☕', bx + w * .05, by + h * .115);
      g.fillStyle = '#6a6680'; g.font = `500 ${w * .045}px Poppins, sans-serif`; g.fillText('00.43', bx + w * .05, by + h * .19);
      g.globalAlpha = 1;
    }
  }
  // yazma kutusu
  g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(w * .04, h * .86, w * .74, h * .09, w * .05); g.fill();
  g.fillStyle = '#3fbf6a'; g.beginPath(); g.arc(w * .88, h * .905, w * .075, 0, 6.29); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(w * .855, h * .88); g.lineTo(w * .915, h * .905); g.lineTo(w * .855, h * .93); g.fill();
  g.textAlign = 'left'; g.font = `600 ${w * .062}px Poppins, sans-serif`;
  if (typed) { g.fillStyle = '#1a1630'; g.fillText(typed + '|', w * .09, h * .917); }
  else { g.fillStyle = '#9a96a8'; g.fillText('Mesaj', w * .09, h * .917); }
}
// Ayça'nın kendi telefonu: ses kaydı hazır -> Derya aranıyor -> görüşme
function ownPhone(c, mode, s = 0) {
  const g = c.getContext('2d'), w = c.width, h = c.height;
  if (mode === 'rec') {
    g.fillStyle = '#1a1626'; g.fillRect(0, 0, w, h);
    g.textAlign = 'center'; g.fillStyle = '#ffffff'; g.font = `700 ${w * .1}px Poppins, sans-serif`; g.fillText('Ses Kaydı', w / 2, h * .2);
    g.strokeStyle = '#6a6680'; g.lineWidth = 6; g.beginPath(); for (let i = 0; i < 30; i++) { const x = w * .1 + i * w * .027, a = 8 + (i * 37 % 23); g.moveTo(x, h * .42 - a); g.lineTo(x, h * .42 + a); } g.stroke();
    g.fillStyle = '#ffffff'; g.font = `600 ${w * .12}px Poppins, sans-serif`; g.fillText('00:00', w / 2, h * .6);
    g.fillStyle = '#e8393f'; g.beginPath(); g.arc(w / 2, h * .8, w * .12, 0, 6.29); g.fill();
    g.strokeStyle = '#ffffff'; g.lineWidth = 8; g.beginPath(); g.arc(w / 2, h * .8, w * .15, 0, 6.29); g.stroke();
    return;
  }
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3a5a4a'); gr.addColorStop(1, '#2a2a4a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.textAlign = 'center';
  g.fillStyle = '#f4ecd0'; g.beginPath(); g.arc(w / 2, h * .24, w * .16, 0, 6.29); g.fill();
  g.fillStyle = '#9a7418'; g.font = `800 ${w * .17}px Poppins, sans-serif`; g.fillText('D', w / 2, h * .24 + w * .06);
  g.fillStyle = '#ffffff'; g.font = `800 ${w * .17}px Poppins, sans-serif`; g.fillText('Derya', w / 2, h * .47);
  g.font = `500 ${w * .075}px Poppins, sans-serif`; g.fillStyle = '#d8f0ea';
  g.fillText(mode === 'dial' ? 'aranıyor…' : 'görüşme 00:' + String(Math.min(59, Math.floor(s))).padStart(2, '0'), w / 2, h * .55);
  g.fillStyle = '#e8393f'; g.beginPath(); g.arc(w / 2, h * .84, w * .11, 0, 6.29); g.fill();
}
function makeProps(scene) {
  const g = new THREE.Group(); scene.add(g);
  // güneş gözlüğü: iki koyu cam + köprü + saplar (katlı)
  const sg = new THREE.Group(); sg.position.set(700.5, MT.top + .012, -.42); sg.rotation.y = -.3; g.add(sg);
  const lens = new THREE.MeshLambertMaterial({ color: '#2a2234', emissive: '#0a0810' });
  for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(.034, .034, .008, 20), lens); l.scale.set(1, 1, .8); l.position.x = s * .042; sg.add(l);
    const r = new THREE.Mesh(new THREE.TorusGeometry(.035, .005, 6, 20), flat('#c9a64a')); r.rotation.x = Math.PI / 2; r.scale.set(1, .8, 1); r.position.set(s * .042, .004, 0); sg.add(r);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(.09, .005, .006), flat('#c9a64a')); arm.position.set(s * .02, .006, -.03); sg.add(arm); }
  { const br = new THREE.Mesh(new THREE.BoxGeometry(.016, .005, .005), flat('#c9a64a')); br.position.y = .004; sg.add(br); }
  // yedek şarj: küçük beyaz kutu + kablo
  const pb = new THREE.Mesh(new THREE.BoxGeometry(.07, .022, .12), flat('#f0ecf4')); pb.position.set(700.27, MT.top + .011, -.36); pb.rotation.y = .25; g.add(pb);
  const led = new THREE.Mesh(new THREE.BoxGeometry(.02, .004, .004), new THREE.MeshBasicMaterial({ color: HDR(.4, 1.6, .6) })); led.position.set(700.27 + .02, MT.top + .023, -.31); led.layers.set(1); g.add(led);
  const cab = new THREE.Mesh(new THREE.TorusGeometry(.05, .004, 6, 20, 4.5), flat('#e8e4ee')); cab.rotation.x = Math.PI / 2; cab.position.set(700.2, MT.top + .004, -.25); g.add(cab);
  g.visible = false;
  return g;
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
  dyn.armA = new Arm3D(scene, cast.ayca);
  dyn.hp = makeHandPhone(scene);
  dyn.own = makeHandPhone(scene, '#c8d4e8');
  dyn.props = makeProps(scene);
  dyn.cam = cameraPath();
  const cue = (t, type, extra = {}) => CUES.push({ t: +t.toFixed(3), type, ...extra });
  cue(0, 'gece', { dur: Lb('L11') });
  cue(Lb('L11'), 'sabah', { dur: DUR - END - Lb('L11') });
  cue(.05, 'kumas');
  cue(Wd('L01', 2) - .1, 'whoosh');
  for (const id of ['L02', 'L03', 'L05', 'L07', 'L08', 'L10', 'L12', 'L13', 'L14', 'L15']) cue(Lb(id) - .1, 'whoosh');
  cue(Wd('L03', 3), 'klik');
  cue(Lb('L04') + .1, 'klik'); cue(Wd('L04', 1), 'kumas');
  for (let i = 0; i < 4; i++) cue(Wd('L06', i), 'klik');
  cue(Le('L06') + .05, 'bildirim');
  cue(Wd('L08', 3), 'titresim', { dur: .9 }); cue(Wd('L08', 4), 'bildirim');
  cue(Wd('L09', 2), 'vurgu');
  cue(Wd('L10', 1), 'klik'); cue(Wd('L10', 3), 'kumas'); cue(Wd('L10', 4) + .3, 'kapi_kapan');
  cue(Lb('L11') + .1, 'klik');
  cue(Wd('L12', 2), 'kumas');
  cue(Wd('L15', 3), 'vurgu');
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
  dyn.armA.hide(); dyn.hp.g.visible = false; dyn.own.g.visible = false; dyn.props.visible = false;
  const Aa = cast.ayca;
  let look;
  const inOt = t >= Lb('L04') - .05 && t < Lb('L11') - .05;

  if (inOt) {
    // ================= OTOPARK (gece)
    const St = sets.ot;
    St.setLid(1); St.items.visible = false; St.hemi.intensity = 1.2;
    const pickB = Wd('L04', 1), pickE = Wd('L04', 4);
    const wipe = Wd('L10', 1);
    const putB = Wd('L10', 2), putE = Wd('L10', 4);
    const closeB = putE + .05, closeE = Le('L10') + .35;
    St.setPanel(1 - ramp(t, closeB, closeE));
    // ekran
    const nch = Math.round(MSG.length * ramp(t, Lb('L06'), Le('L06') - .05));
    const sent = t > Le('L06') + .05;
    const rep = t > Wd('L08', 4) ? (t < Wd('L09', 0) + 1.2 ? 1 : 2) : 0;
    const wiped = t > wipe;
    const off = t < Lb('L05') - .3 || t > putE;
    const sk = [off, nch, sent, rep, wiped].join();
    if (sk !== dyn.sk) { chat(dyn.hp.c, { off, typed: sent ? '' : MSG.slice(0, nch), sent, reply: rep, wiped }); dyn.hp.tex.needsUpdate = true; dyn.sk = sk; }
    // telefon: yuvada -> elde (L04) -> yuvaya (L10)
    const inWell = t < pickB + .05 || t > putE;
    St.phone.visible = inWell; St.pglow.visible = false;
    if (dyn.wellSk !== 1) { St.setScreen({ mode: 'off' }); dyn.wellSk = 1; }
    Aa.show(); Aa.place(AO.x, 0, AO.z, cam, tint); Aa.castFrom(V(600.1, 1.9, -.4));
    const wellP = V(WELL.x, WELL.y + .05, WELL.z);
    const up = ramp(t, pickB, pickE), down = ramp(t, putB, putE);
    const hand = t < putB ? wellP.clone().lerp(HOLD, up) : HOLD.clone().lerp(wellP, down);
    const hp = dyn.hp.g;
    const flatQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, .5));
    if (!inWell) {
      hp.visible = true; hp.position.copy(hand).add(V(0, .03, .02));
      const k = t < putB ? 1 - up : down;
      if (k < .05) hp.lookAt(cam.position);
      else { const q0 = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 0)); hp.quaternion.slerpQuaternions(q0, flatQ, k); }
    }
    let armTo = null;
    if (t > pickB - .3 && !inWell) armTo = hand;
    else if (t < pickB) armTo = null;
    else if (t < closeE) armTo = V(600.35, .81 + Math.sin(1.75 * (1 - ramp(t, closeB, closeE))) * 1.25, -1.58 + Math.cos(1.75 * (1 - ramp(t, closeB, closeE))) * 1.25);
    if (armTo) dyn.armA.set(-1, armTo, { sag: .05, tint });
    let ex = 'focused', lk = -.5, lid = .3, brow = .15, lookY = -.3;
    if (t < Lb('L05')) { ex = 'focused'; lk = -.6; lookY = -.4; }
    else if (t < Lb('L08')) { ex = t < Lb('L07') ? 'focused' : 'focused'; lk = -.55; lookY = -.3; lid = .35; brow = .25; }
    else if (t < Lb('L10')) { ex = 'smug'; lk = -.5; lookY = -.3; lid = .45; }
    else { ex = 'proud'; lk = -.6; lookY = -.35; lid = .35; }
    Aa.draw({ expr: ex, look: lk, lookY, lid, brow, gazeX: lk * 1.1,
      blink: bl(5, A('L05'), A('L07'), A('L10')), mouth: talking('L07') ? flap(env, t) : 0,
      noArmL: !!armTo, armR: [14, 10], lit: 1, shade: SH, rim: { color: '#ffc890', a: .5 } });
    const onPhone = (t > Lb('L05') - .1 && t < Lb('L07') - .1) || (t > Lb('L08') - .1 && t < Lb('L10') - .1);
    if (onPhone) { Aa.hide(); dyn.armA.hide(); }
    look = onPhone ? { focus: f(HOLD), coc: 8, range: .2 } : { focus: f(V(AO.x, 1.2, AO.z - .3)), coc: 4, range: 1.4 };
    Object.assign(look, { sat: 1.08, lift: [.09, .08, .12], bloom: .6, vignette: .34, contrast: 1.07, tint: [1.02, .99, .98] });
  } else {
    // ================= MUTFAK (akşam: L01-L03, sabah: L11-)
    const St = sets.mt;
    const morning = t > Lb('L11') - .1;
    St.hemi.intensity = morning ? 1.25 : 1.0;
    St.phone.visible = false; St.pglow.visible = false;
    const [gA, gD] = St.glasses;
    Aa.show(); Aa.place(AY.x, 0, AY.z, cam, tint); Aa.castFrom(V(MT.lamp.x, MT.lamp.y, MT.lamp.z));
    let armTo = null;
    if (!morning) {
      // Derya'nın bardağını kaldırır, bakar, L03'te bırakır
      gA.visible = true; gD.visible = true;
      const up = ramp(t, -.4, Wd('L01', 2)), dn = ramp(t, Wd('L03', 2), Wd('L03', 4));
      gD.position.copy(GLD.clone().lerp(GLD_UP, up * (1 - dn)));
      if (t < Wd('L03', 4) + .3) armTo = gD.position.clone().add(V(.0, .05, .0));
    } else {
      gA.visible = true; gD.visible = false;
      dyn.props.visible = true;
      // kendi telefonu: adada (ses kaydı) -> L12'de kulağa
      const lift = ramp(t, Wd('L12', 1), Le('L12') + .15);
      const op = dyn.own;
      const mode = t < Wd('L12', 1) ? 'rec' : t < Lb('L13') - .1 ? 'dial' : 'call';
      const sk = mode + (mode === 'call' ? Math.floor(t - Lb('L13')) : '');
      if (sk !== dyn.osk) { ownPhone(op.c, mode, t - Lb('L13')); op.tex.needsUpdate = true; dyn.osk = sk; }
      op.g.visible = true;
      const pos = PHA.clone().add(V(0, .008, 0)).lerp(EAR, lift);
      op.g.position.copy(pos);
      const qFlat = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, .3));
      const qEar = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -.9, .15));
      op.g.quaternion.slerpQuaternions(qFlat, qEar, lift);
      if (t > Wd('L12', 1) - .35) armTo = pos.clone().add(V(0, -.03, .0));
    }
    if (armTo) dyn.armA.set(-1, armTo, { sag: .05, tint });
    let ex = 'focused', lk = -.5, lid = .3, brow = .1, lookY = 0;
    if (t < Lb('L02')) { ex = 'neutral'; lk = -.6; lookY = -.15; lid = .38; }
    else if (t < Lb('L03')) { ex = 'focused'; lk = -.3; lookY = -.1; lid = .4; brow = .2; }
    else if (t < Lb('L11')) { ex = t < Wd('L03', 3) ? 'focused' : 'smug'; lk = .1; lookY = -.05; lid = .42; brow = .25; }
    else if (t < Wd('L11', 3)) { ex = 'focused'; lk = .2; lookY = -.4; lid = .35; }
    else if (t < Lb('L12')) { ex = 'proud'; lk = .1; lookY = -.1; }
    else if (t < Lb('L14')) { ex = 'smile'; lk = .15; lookY = -.05; }
    else if (t < Lb('L15')) { ex = 'neutral'; lk = .3; lookY = -.05; lid = .38; }
    else if (t < Lb('L16')) { ex = 'smug'; lk = .2; lookY = -.05; lid = .48; brow = .2; }
    else { ex = 'focused'; lk = .05; lookY = 0; lid = .42; brow = .35; }
    Aa.draw({ expr: ex, look: lk, lookY, lid, brow, gazeX: lk * 1.1,
      blink: bl(11, A('L02'), A('L03'), A('L12'), A('L14'), A('L15'), A('L16')),
      mouth: talking('L13') ? flap(env, t) : 0,
      noArmL: !!armTo, armR: [14, 10], lit: 1, shade: SH, rim: { color: '#ffc890', a: .45 } });
    const onProps = (t < Wd('L01', 2) - .1) || (morning && t < Wd('L11', 3) - .1);
    if (onProps) look = { focus: f(morning ? V(700.2, .95, -.45) : gD.position), coc: 6, range: .4 };
    else look = { focus: f(V(AY.x, 1.45, AY.z)), coc: 6, range: .8 };
    Object.assign(look, morning
      ? { sat: 1.12, lift: [.1, .09, .1], bloom: .55, vignette: .28, contrast: 1.05, tint: [1.05, 1.0, .95] }
      : { sat: 1.1, lift: [.09, .08, .11], bloom: .55, vignette: .3, contrast: 1.06, tint: [1.03, .99, .97] });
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
