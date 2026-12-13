// Çapkın Nihat · Bölüm 18 · "Pazarlık" (2. sezon, 2. bölüm)
// Tek set: ATÖLYE akşam (x≈900, `atolye`). Sert kesme yok; kamera Ayça (tezgâhın ardında), Derya (müşteri tarafı, önde sağda),
// tezgâhtaki tiramisu / telefon ve buzlu cam kapı arasında whip'le gezer.
// D17 köprüsü ilk on saniyede: "Yardım mı, oyun mu?" — Ayça Derya'yı kendisi çağırır, önüne tiramisu koyar, telefonu kayıtta.
// Ayça hamle yapar: "Sabah bankayı aradım. Kredi donduruldu." Derya'nın ağzından kaçar: "O paranın yarısı benimdi!"
// Son merak (yeni tür: kulak misafiri olunan ses): Derya camın ardında birini arar: "Kaan, plan değişti." Kaan da mı oyunun içinde?
// Sesler: Ayça (iç ses + L05, L08) Vindemiatrix, Derya Kore. Nihat görünmez. Ağlama yok.
// Zamanlar satır saatlerinden: Lb('L05') satır başı, Wd('L05', 3) satırın 4. kelimesi. İç ses satırlarında ağız oynamaz.
import * as THREE from 'three';
import { Toon, Arm3D, flap, blinkAt } from '/engine/src/toon.js';
import { CamPath, smoother } from '/engine/src/camera.js';
import { flat } from '/engine/src/paint.js';
import { LOOK as KADRO } from '/lib/kadro.js';
import { atolye, AT, V, HDR, texOf } from '/lib/ev.js';

export const NAME = 'capkin-nihat-18';
export const FPS = 30;
export let DUR = 50;
export const CUES = [];
export const LOOK = KADRO;
export const BOLUM = { no: 18, ad: 'Pazarlık', soru: 'Sence Kaan: kurban mı, ortak mı?', sonraki: '19. BÖLÜM YARIN 20.00' };

const S = smoother;
const ramp = (t, a, b) => S((t - a) / (b - a));
const lerp = (a, b, k) => a + (b - a) * k;
let C, LINES, WORDS, cast = {}, sets = {}, dyn = {};
const Lb = id => LINES.find(l => l.id === id).start;
const Le = id => LINES.find(l => l.id === id).end;
const Wd = (id, n) => WORDS.filter(w => w.line === id)[n].start;
const END = 3.2;

const AY = AT.ayca, TOP = AT.top;
const DOOR = AT.door;
// Derya müşteri tarafında, tezgâhın önünde sağda
const DE = V(901.28, 0, -.4);
// telefon: vitrinin sağ-arka köşesinde, Ayça'nın önünde (kayıtta)
const PH_DESK = V(900.3, TOP + .006, -1.34);
// tiramisu tabağı: Ayça'nın önünden Derya'nın önüne kayar
const PL0 = V(900.78, TOP, -1.36), PL1 = V(901.2, TOP, -.81);
const closeCam = (p, fov = 26, dy = .42, dz = .36) => [[p.x, p.y + dy, p.z + dz], [p.x, p.y, p.z], fov];
const AYCAM = [900.6, 1.5, 1.45], AYCAM2 = [900.55, 1.49, 1.15];
const DECAM = [DE.x + .15, 1.47, DE.z + 2.2], DECAM2 = [DE.x + .12, 1.46, DE.z + 1.95];
const DEL = [DE.x, 1.36, DE.z];
const WIDE = [900.98, 1.64, 2.6], WIDEL = [900.95, 1.2, -1.05];
const EXITCAM = [899.6, 1.55, 2.3], EXITL = [899.4, 1.15, -1.2];
const DOORCAM = [898.75, 1.45, .9];

// ---------------------------------------------------------------- kamera
function cameraPath() {
  const k = [];
  const key = (t, pos, look, fov, move = 'glide', dur = .6, extra = {}) => k.push({ t, pos, look, fov, move, dur, ...extra });
  const onA = (t, fov = 36, move = 'whip', dur = .28) => key(t, AYCAM, [AY.x, 1.42, AY.z], fov, move, dur, { creep: .08, drift: .02 });
  const onD = (t, fov = 36, move = 'whip', dur = .28) => key(t, DECAM, DEL, fov, move, dur, { creep: .08, drift: .02 });
  // "Yardım mı," -> Ayça'nın eli telefonda: kaydı başlatır
  key(0, [900.48, 1.55, 1.25], [900.42, 1.08, -1.5], 36, 'cut', 0, { creep: .08, drift: .02 });
  // "oyun mu?" -> Derya yakın, tatlı gülümseme
  onD(Wd('L01', 2) - .1, 37);
  // "Öğrenmek için Derya'yı atölyeye ben çağırdım." -> geniş ikili, tabela arkada
  key(Wd('L01', 4) - .1, WIDE, WIDEL, 42, 'whip', .3, { creep: .08, drift: .03 });
  // "Önüne bir tiramisu koydum." -> tabak kayar (üstten)
  { const m = PL0.clone().lerp(PL1, .6); const p = [m.x - .55, m.y + .5, m.z + .45], l = [m.x, m.y, m.z], fv = 34; key(Lb('L02') - .1, p, l, fv, 'whip', .28, { creep: .05, drift: .01 }); }
  // "Telefonum vitrinin arkasında kayıttaydı." -> telefon yakın
  { const [p, l, fv] = closeCam(PH_DESK, 24, .4, .3); key(Wd('L02', 4) - .1, p, l, fv, 'whip', .26, { creep: .05, drift: .01 }); }
  // Derya konuşur
  onD(Lb('L03') - .1);
  key(Wd('L03', 5) - .1, DECAM2, DEL, 35, 'glide', 1.0, { creep: .06, drift: .02 });
  // "Sesi yine fazla sakindi." -> Ayça
  onA(Lb('L04') - .1);
  key(Wd('L04', 4) - .1, AYCAM2, [AY.x, 1.43, AY.z], 34, 'glide', 1.0, { creep: .06, drift: .02 });
  // Ayça: "Sabah bankayı aradım. Kredi donduruldu."
  key(Lb('L05') - .1, WIDE, WIDEL, 42, 'whip', .28, { creep: .06, drift: .02 });
  key(Wd('L05', 3) - .1, AYCAM2, [AY.x, 1.43, AY.z], 34, 'whip', .26, { creep: .06, drift: .02 });
  // Derya: "Donduruldu mu? Ama o paranın yarısı benimdi!"
  onD(Lb('L06') - .1);
  key(Wd('L06', 2) - .1, DECAM2, DEL, 34, 'glide', .8, { creep: .08, drift: .02 });
  // "Birden sustu. Ağzından kaçmıştı." -> Derya, sonra geniş
  key(Wd('L07', 2) - .1, WIDE, WIDEL, 42, 'whip', .3, { creep: .06, drift: .02 });
  // Ayça: "Teşekkürler Derya." -> Ayça; "Hepsi kayıtta." -> telefon
  onA(Lb('L08') - .1);
  { const [p, l, fv] = closeCam(PH_DESK, 24, .4, .3); key(Wd('L08', 2) - .1, p, l, fv, 'whip', .26, { creep: .05, drift: .01 }); }
  // "Yardım değildi..." -> Derya (öfkeli) -> Ayça
  onD(Lb('L09') - .1);
  onA(Wd('L09', 2) - .1);
  // "Tiramisuya dokunmadan çıktı." -> Derya kadrajdan sola çıkar
  key(Lb('L10') - .1, EXITCAM, EXITL, 40, 'whip', .3, { creep: .06, drift: .03 });
  // "Ama camın ardında durup birini aradı." -> kapı: siluet
  key(Wd('L10', 3) - .1, DOORCAM, [DOOR.x, 1.32, DOOR.z], 38, 'whip', .3, { creep: .06, drift: .02 });
  // Derya camın ardından: "Kaan, plan değişti."
  key(Lb('L11') - .1, [898.7, 1.44, .45], [DOOR.x, 1.38, DOOR.z], 34, 'glide', 1.2, { creep: .06, drift: .02 });
  // son: Ayça'ya yavaş yaklaşma
  key(Lb('L12') - .1, [900.6, 1.5, 1.35], [AY.x, 1.43, AY.z], 35, 'whip', .3, { creep: .06, drift: .02 });
  key(Le('L12') + .3, [900.55, 1.49, 1.1], [AY.x, 1.44, AY.z], 34, 'glide', 1.6, { creep: .06, drift: .02 });
  return new CamPath(k, { fps: FPS });
}

// ---------------------------------------------------------------- nesneler, ekranlar
const mmss = s => { s = Math.max(0, Math.floor(s)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
function recScreen(c, { sec = 0, pulse = 0, wave = 0 } = {}) {
  const g = c.getContext('2d'), w = c.width, h = c.height;
  g.fillStyle = '#16131f'; g.fillRect(0, 0, w, h);
  g.textAlign = 'center';
  g.fillStyle = '#c8c4d8'; g.font = `600 ${w * .06}px Poppins, sans-serif`; g.fillText('19.42', w / 2, h * .07);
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
function makePlate(scene) {
  const g = new THREE.Group(); scene.add(g);
  const pl = new THREE.Mesh(new THREE.CylinderGeometry(.1, .085, .015, 24), flat('#f4eee8')); pl.position.y = .008; g.add(pl);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(.095, .006, 6, 28), flat('#c9a64a')); rim.rotation.x = Math.PI / 2; rim.position.y = .016; g.add(rim);
  const s = new THREE.Group(); s.rotation.y = .3; g.add(s);
  for (const [h, y, col] of [[.03, .03, '#f2e2c0'], [.022, .056, '#b88a5a'], [.012, .073, '#5a3424']]) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(.1, h, .075), flat(col)); b.position.y = y; s.add(b); }
  const sp = new THREE.Mesh(new THREE.BoxGeometry(.012, .006, .12), flat('#c8ccd4')); sp.position.set(.075, .02, .02); sp.rotation.y = -.4; g.add(sp);
  return g;
}
function makePhone(scene, body) {
  const g = new THREE.Group(); scene.add(g);
  const b = new THREE.Mesh(new THREE.BoxGeometry(.08, .16, .009), flat(body)); b.position.z = -.006; g.add(b);
  const c = document.createElement('canvas'); c.width = 360; c.height = 720; const tex = texOf(c);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(.07, .14), new THREE.MeshBasicMaterial({ map: tex, color: HDR(1.1, 1.1, 1.1) })); scr.layers.set(1); g.add(scr);
  g.visible = false;
  return { g, c, tex };
}

// ---------------------------------------------------------------- kurulum
export async function setup(ctx) {
  C = ctx; WORDS = ctx.words; LINES = ctx.lines;
  DUR = +(LINES[LINES.length - 1].end + 1.2 + END).toFixed(2);
  const scene = ctx.scene; scene.background = new THREE.Color('#2a2438');
  try { await document.fonts.load('500 40px Poppins'); await document.fonts.load('600 40px Poppins'); await document.fonts.load('700 40px Poppins'); await document.fonts.load('800 40px Poppins'); } catch (e) { /* yedek */ }
  sets.at = atolye(scene);
  // siluet daha okunur olsun: buzlu cam biraz daha şeffaf, siluet koyu; Derya'nın kısa saçı ve kulağındaki telefon
  sets.at.glass.material.opacity = .38; sets.at.glass.material.emissive.set('#2a3460');
  {
    const km = new THREE.MeshBasicMaterial({ color: HDR(.07, .06, .14) });
    const hair = new THREE.Mesh(new THREE.SphereGeometry(.29, 18, 14), km); hair.scale.set(1, .85, .7); hair.position.y = 1.7; sets.at.kisi.add(hair);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(.055, .4, 4, 10), km); arm.position.set(.25, 1.38, 0); arm.rotation.z = .35; sets.at.kisi.add(arm);
    const ph = new THREE.Mesh(new THREE.BoxGeometry(.07, .15, .02), km); ph.position.set(.22, 1.62, 0); ph.rotation.z = -.2; sets.at.kisi.add(ph);
    sets.at.kisi.scale.setScalar(.94);
  }
  sets.at.kisi.traverse(o => { if (o.isMesh) { o.material.color = HDR(.07, .06, .14); o.userData.noShadow = true; } });
  cast.ayca = new Toon(LOOK.ayca, scene);
  cast.derya = new Toon({ ...LOOK.derya }, scene);
  dyn.armA = new Arm3D(scene, cast.ayca);
  dyn.plate = makePlate(scene);
  dyn.ph = makePhone(scene, '#c8d4e8'); dyn.phMode = '';
  dyn.cam = cameraPath();
  const cue = (t, type, extra = {}) => CUES.push({ t: +t.toFixed(3), type, ...extra });
  cue(0, 'gece', { dur: DUR - END });
  cue(Wd('L01', 1), 'klik');
  cue(Wd('L01', 2) - .1, 'whoosh'); cue(Wd('L01', 4) - .1, 'whoosh');
  cue(Lb('L02') - .1, 'whoosh'); cue(Wd('L02', 1), 'kumas'); cue(Wd('L02', 4) - .1, 'whoosh');
  for (const id of ['L03', 'L04', 'L05', 'L06', 'L08', 'L09', 'L10', 'L12']) cue(Lb(id) - .1, 'whoosh');
  cue(Wd('L05', 3) - .1, 'whoosh'); cue(Wd('L05', 4), 'vurgu');
  cue(Wd('L06', 6), 'vurgu');
  cue(Wd('L07', 2) - .1, 'whoosh');
  cue(Wd('L08', 2) - .1, 'whoosh'); cue(Wd('L08', 3), 'klik');
  cue(Wd('L09', 2) - .1, 'whoosh');
  cue(Wd('L10', 2), 'kapi'); cue(Wd('L10', 3) - .1, 'whoosh'); cue(Wd('L10', 4), 'kapi_kapan');
  cue(Wd('L11', 1), 'vurgu');
  cue(Lb('L12'), 'kalp', { dur: Le('L12') - Lb('L12') + .4 });
  cue(Le('L12') + .3, 'vurgu'); cue(DUR - END, 'son', { dur: END });
}

// ---------------------------------------------------------------- her kare
const EVE = '#d8c8e0';
export function frame(t, ctx) {
  const { cam, env } = ctx;
  const cp = dyn.cam.apply(cam, t);
  const A = id => Lb(id) - 2 / FPS;
  const talking = id => t > Lb(id) - .02 && t < Le(id) + .05;
  const bl = (seed, ...sw) => blinkAt(t, seed, sw, FPS);
  const f = p => cam.position.distanceTo(p);
  const Aa = cast.ayca, Dd = cast.derya, St = sets.at;
  const tint = [1, .99, 1];
  const LAMP = V(900.45, 2.25, -1.15);
  dyn.armA.hide();

  // tabak: L02'de Ayça'nın önünden Derya'nın önüne kayar
  const pk = ramp(t, Lb('L02'), Wd('L02', 3));
  dyn.plate.position.copy(PL0.clone().lerp(PL1, pk));
  // telefon: bölüm boyunca tezgâhta, kayıtta
  const recSec = 14 + Math.max(0, t - Wd('L01', 1));
  dyn.ph.g.visible = true;
  dyn.ph.g.position.copy(PH_DESK); dyn.ph.g.rotation.set(-Math.PI / 2, 0, 0);
  recScreen(dyn.ph.c, { sec: recSec, pulse: t, wave: t }); dyn.ph.tex.needsUpdate = true;

  // Ayça'nın kolları: L01 telefona dokunur (sol), L02 tabağı iter (sağ)
  let armL = null, armR = null;
  if (t < Wd('L01', 1) + .6) { const k = ramp(t, 0, Wd('L01', 1)); const r = ramp(t, Wd('L01', 1) + .15, Wd('L01', 1) + .6);
    armL = PH_DESK.clone().add(V(.01, .016 + .07 * (1 - k) + .12 * r, .045 - .14 * r)); }
  if (t > Lb('L02') - .35 && t < Wd('L02', 3) + .5) { const r = ramp(t, Wd('L02', 3) + .05, Wd('L02', 3) + .5);
    armR = dyn.plate.position.clone().add(V(-.06, .04 + .12 * r, -.08 - .14 * r)); }

  // Derya: müşteri tarafında; L10'da kapıya yürür ve kadrajdan çıkar
  const walk = ramp(t, Lb('L10') + .1, Wd('L10', 2) + .35);
  const inShop = t < Wd('L10', 3) - .05;
  // siluet: Derya çıkınca camın ardında, telefonla
  St.kisi.visible = t > Wd('L10', 3) - .05;
  St.kisi.position.set(DOOR.x + .05 + Math.sin(t * 1.1) * .012, 0, DOOR.z - .25);

  Aa.show(); Aa.place(AY.x, 0, AY.z, cam, tint); Aa.castFrom(LAMP);
  if (armL) dyn.armA.set(-1, armL, { sag: .05, tint });
  else if (armR) dyn.armA.set(1, armR, { sag: .08, tint });
  {
    let ex = 'focused', lk = .5, lid = .42, brow = .3, lookY = 0;
    if (t < Wd('L01', 2)) { ex = 'focused'; lk = .1; lookY = -.4; }
    else if (t < Lb('L03')) { ex = 'smile'; lk = .55; lookY = -.1; }
    else if (t < Lb('L04')) { ex = 'focused'; lk = .6; }
    else if (t < Lb('L05')) { ex = 'focused'; lk = .5; lid = .44; }
    else if (t < Lb('L06')) { ex = 'smug'; lk = .55; }
    else if (t < Lb('L08')) { ex = 'focused'; lk = .6; brow = .25; }
    else if (t < Lb('L09')) { ex = 'smug'; lk = .55; }
    else if (t < Lb('L10')) { ex = 'proud'; lk = .45; }
    else if (t < Lb('L11')) { ex = 'focused'; lk = -.4; }
    else if (t < Lb('L12')) { ex = 'surprised'; lk = -.7; brow = .35; }
    else { ex = 'worried'; lk = -.55; lookY = -.1; brow = .35; }
    Aa.draw({ expr: ex, look: lk, lookY, lid, brow, gazeX: lk * 1.1,
      blink: bl(31, A('L02'), A('L04'), Wd('L05', 3), A('L07'), A('L09'), A('L11'), A('L12')),
      mouth: talking('L05') || talking('L08') ? flap(env, t) : 0,
      noArmL: !!armL, noArmR: !armL && !!armR, armL: [14, 10], armR: [14, 10], lit: 1, shade: EVE, rim: { color: '#ffc890', a: .45 } });
  }
  if (inShop) {
    Dd.show(); Dd.place(lerp(DE.x, 898.45, walk), 0, DE.z, cam, tint); Dd.castFrom(LAMP);
    let ex = 'smile', lk = -.5, lookY = 0, brow = .3;
    if (t < Lb('L03')) { ex = 'smile'; lk = -.4; lookY = -.15; }
    else if (t < Lb('L04')) { ex = 'smile'; lk = -.55; }
    else if (t < Lb('L06')) { ex = 'neutral'; lk = -.55; }
    else if (t < Wd('L06', 2)) { ex = 'surprised'; lk = -.6; brow = .4; }
    else if (t < Lb('L07')) { ex = 'angry'; lk = -.6; }
    else if (t < Lb('L09')) { ex = 'worried'; lk = -.45; lookY = -.2; brow = .4; }
    else if (t < Lb('L10')) { ex = 'angry'; lk = -.55; }
    else { ex = 'angry'; lk = -1; }
    Dd.draw({ expr: ex, look: lk, lookY, brow, gazeX: lk * 1.1, bob: walk > 0 && walk < 1 ? Math.abs(Math.sin(t * 9)) * .5 : 0,
      blink: bl(47, A('L03'), Wd('L06', 2), A('L07'), A('L09')),
      mouth: talking('L03') || talking('L06') ? flap(env, t) : 0,
      armL: [14, 10], armR: [14, 10], lit: 1, shade: EVE, rim: { color: '#ffc890', a: .4 } });
  } else Dd.hide();

  let look;
  const onPhone = (t > Wd('L02', 4) - .1 && t < Lb('L03') - .1) || (t > Wd('L08', 2) - .1 && t < Lb('L09') - .1);
  const onPlate = t > Lb('L02') - .1 && t < Wd('L02', 4) - .1;
  const onDoor = t > Wd('L10', 3) - .1 && t < Lb('L12') - .1;
  const onD = (t > Wd('L01', 2) - .1 && t < Wd('L01', 4) - .1) || (t > Lb('L03') - .1 && t < Lb('L04') - .1)
    || (t > Lb('L06') - .1 && t < Wd('L07', 2) - .1) || (t > Lb('L09') - .1 && t < Wd('L09', 2) - .1);
  const wide = (t > Wd('L01', 4) - .1 && t < Lb('L02') - .1) || (t > Lb('L05') - .1 && t < Wd('L05', 3) - .1)
    || (t > Wd('L07', 2) - .1 && t < Lb('L08') - .1) || (t > Lb('L10') - .1 && t < Wd('L10', 3) - .1);
  if (t < Wd('L01', 2) - .1) look = { focus: f(PH_DESK), coc: 4, range: .9 };
  else if (onPhone) look = { focus: f(PH_DESK), coc: 8, range: .2 };
  else if (onPlate) look = { focus: f(dyn.plate.position), coc: 7, range: .25 };
  else if (onDoor) look = { focus: f(V(DOOR.x, 1.2, DOOR.z)), coc: 5, range: .9 };
  else if (onD) look = { focus: f(V(DE.x, 1.36, DE.z)), coc: 6, range: .8 };
  else if (wide) look = { focus: f(V(901.1, 1.3, -.6)), coc: 3, range: 1.6 };
  else look = { focus: f(V(AY.x, 1.42, AY.z)), coc: 6, range: .8 };
  Object.assign(look, { sat: 1.1, lift: [.09, .08, .12], bloom: .6, vignette: .3, contrast: 1.06, tint: [1.03, .98, .97] });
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
