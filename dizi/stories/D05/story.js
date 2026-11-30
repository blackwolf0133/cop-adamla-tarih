// Çapkın Nihat · Bölüm 5 · "İki Tiramisu"
// Setler: SALON PENCERESİ (x≈200, sabah), ANTRE (x≈100, sabah). Yeni set yok.
// Her şey satır saatlerine bağlı: Lb('L05') = satırın başı, Wd('L05', 3) = o satırın 4. kelimesinin başı (voice/words.json).
// İç ses satırlarında ağız oynamaz; yalnızca yüksek sesle konuşanın ağzı oynar (Ayça L06, L08; Nihat L07, L09).
import * as THREE from 'three';
import { Toon, Arm3D, flap, blinkAt } from '/engine/src/toon.js';
import { CamPath, smoother } from '/engine/src/camera.js';
import { flat, D } from '/engine/src/paint.js';
import { LOOK as KADRO } from '/lib/kadro.js';
import { antre, salonPencere, SP, V, HDR, texOf } from '/lib/ev.js';

export const NAME = 'capkin-nihat-05';
export const FPS = 30;
export let DUR = 50;
export const CUES = [];
export const LOOK = KADRO;
export const BOLUM = { no: 5, ad: 'İki Tiramisu', soru: 'Sence Ayça o numarayı arasın mı?', sonraki: '6. BÖLÜM YARIN 20.00' };

const S = smoother;
const ramp = (t, a, b) => S((t - a) / (b - a));
const lerp = (a, b, k) => a + (b - a) * k;
let C, LINES, WORDS, cast = {}, sets = {}, dyn = {};
const Lb = id => LINES.find(l => l.id === id).start;
const Le = id => LINES.find(l => l.id === id).end;
const Wd = (id, n) => WORDS.filter(w => w.line === id)[n].start;
const END = 3.2;

const AY = SP.aycaPos;                                   // salon: Ayça pencerenin önünde
const CEKET_EL = V(200.44, 1.2, -.7);                    // ceket yakasından sağ elde
const FIS_OKU = V(199.74, 1.2, -.22);                    // salon: fiş sol elde, okunurken (yakın plan noktası)
const NIHAT = V(98.98, 0, -1.75), AYCA_AN = V(101.0, 0, -1.0);
const FIS_AN0 = V(100.66, 1.08, -.78), FIS_AN1 = V(100.56, 1.4, -.7), FIS_AN2 = V(100.74, 1.2, -.55);   // antre: yanda / Nihat'a / yüzün önünde

// ---------------------------------------------------------------- kamera
function cameraPath() {
  const k = [];
  const key = (t, pos, look, fov, move = 'glide', dur = .6, extra = {}) => k.push({ t, pos, look, fov, move, dur, ...extra });
  const R = FIS_OKU;
  // kanca: ceket (yakın) -> cep -> fiş çıkar
  key(0, [200.62, 1.14, .05], [200.5, 1.02, -.7], 34, 'cut', 0, { creep: .2, drift: .02 });
  key(Wd('L01', 3) - .1, [200.6, 1.1, -.12], [200.52, 1.06, -.7], 30, 'glide', .5, { creep: .12, drift: .01 });
  key(Wd('L01', 5) - .15, [200.4, 1.5, 1.35], [200.15, 1.3, -1.0], 40, 'whip', .3, { creep: .1, drift: .03 });
  // fiş: başlık + tarih
  key(Lb('L02') - .1, [R.x + .06, R.y + .1, R.z + .52], [R.x, R.y + .03, R.z], 26, 'whip', .28, { creep: .08, drift: .01 });
  // Ayça'nın yüzü: o gece
  key(Lb('L03') - .1, [200.35, 1.5, 1.25], [200.1, 1.38, -1.0], 38, 'whip', .3, { creep: .1, drift: .03 });
  // fiş: iki tiramisu
  key(Lb('L04') - .1, [R.x + .05, R.y + .02, R.z + .5], [R.x, R.y - .03, R.z], 25, 'whip', .28, { creep: .08, drift: .01 });
  // Ayça: tatlı sevmez
  key(Lb('L05') - .05, [199.7, 1.52, 1.4], [200.05, 1.38, -1.0], 38, 'whip', .3, { creep: .1, drift: .03 });
  // antre: yüzleşme
  key(Lb('L06') - .1, [101.15, 1.5, 1.45], [101.15, 1.36, -1.0], 40, 'whip', .3, { creep: .1, drift: .03 });
  key(Lb('L07') - .1, [99.25, 1.64, .85], [99.0, 1.5, -1.75], 38, 'whip', .28, { creep: .1, drift: .03 });
  key(Lb('L08') - .1, [101.0, 1.5, 1.4], [100.8, 1.36, -1.0], 40, 'whip', .28, { creep: .1, drift: .03 });
  key(Lb('L09') - .1, [99.5, 1.62, 1.1], [99.2, 1.46, -1.75], 40, 'whip', .28, { creep: .1, drift: .03 });
  // Nihat çıkar: Ayça önde, kapı arkada
  key(Lb('L10') - .1, [99.0, 1.6, 1.8], [100.95, 1.25, -1.7], 48, 'glide', .8, { creep: .1, drift: .03 });
  // Ayça yalnız: fişi katlar, çevirir
  key(Lb('L11') - .1, [101.15, 1.42, .95], [100.88, 1.3, -.8], 38, 'glide', .8, { creep: .08, drift: .02 });
  // fişin arkası (sert kesme): numara -> K
  const B = FIS_AN2;
  key(Lb('L12') - .1, [B.x + .04, B.y + .07, B.z + .5], [B.x, B.y + .015, B.z], 25, 'cut', 0, { creep: .08, drift: .01 });
  key(Lb('L13') - .1, [B.x + .03, B.y + .03, B.z + .46], [B.x, B.y + .01, B.z], 24, 'glide', .7, { creep: .08, drift: .01 });
  // son: Ayça'nın yüzü
  key(Lb('L14') - .15, [101.3, 1.5, 1.3], [101.0, 1.4, -1.0], 37, 'whip', .3, { creep: .08, drift: .02 });
  key(Le('L14') + .3, [101.2, 1.48, 1.1], [101.0, 1.42, -1.0], 35, 'glide', 1.6, { creep: .06, drift: .02 });
  return new CamPath(k, { fps: FPS });
}

// ---------------------------------------------------------------- nesneler
// lacivert ceket (boyalı kumaş düzlem): yakalar, düğmeler, sol göğüs cebi
function jacketTex() {
  const c = document.createElement('canvas'); c.width = 460; c.height = 600; const g = c.getContext('2d');
  const ink = D('#2a1a2c'), base = D('#34457a'), dark = D('#24305a');
  g.lineJoin = 'round'; g.lineWidth = 9; g.strokeStyle = ink;
  const body = () => { g.beginPath(); g.moveTo(140, 40); g.lineTo(320, 40); g.lineTo(440, 130); g.lineTo(410, 360); g.lineTo(360, 340);
    g.lineTo(372, 580); g.lineTo(88, 580); g.lineTo(100, 340); g.lineTo(50, 360); g.lineTo(20, 130); g.closePath(); };
  body(); g.fillStyle = base; g.fill(); g.stroke();
  g.save(); body(); g.clip(); g.strokeStyle = dark; g.lineWidth = 7;
  for (const x of [150, 310]) { g.beginPath(); g.moveTo(x, 350); g.quadraticCurveTo(x + 15, 460, x - 8, 580); g.stroke(); }
  g.fillStyle = D('#2c3a6a'); for (let i = 0; i < 40; i++) g.fillRect(100 + (i * 37) % 270, 120 + (i * 61) % 440, 3, 14);   // ince doku
  g.restore();
  g.strokeStyle = ink; g.lineWidth = 6; g.beginPath(); g.moveTo(230, 230); g.lineTo(230, 580); g.stroke();
  g.fillStyle = D('#f2e6d0'); g.beginPath(); g.moveTo(190, 42); g.lineTo(230, 230); g.lineTo(270, 42); g.closePath(); g.fill(); g.stroke();   // gömlek önü
  g.fillStyle = D('#2a3a6e'); g.lineWidth = 8;                                         // yakalar
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(230, 240); g.lineTo(230 + s * 48, 40); g.lineTo(230 + s * 110, 70); g.lineTo(230 + s * 70, 150); g.lineTo(230 + s * 92, 176); g.closePath(); g.fill(); g.stroke(); }
  g.fillStyle = D('#d8c890'); for (const y of [330, 420]) { g.beginPath(); g.arc(245, y, 10, 0, 6.29); g.fill(); g.stroke(); }
  // göğüs cebi (sağ üst, x≈330, y≈205) ve alt cepler
  g.fillStyle = dark; g.fillRect(292, 196, 92, 18); g.strokeRect(292, 196, 92, 18);
  for (const x of [110, 270]) { g.fillRect(x, 440, 90, 18); g.strokeRect(x, 440, 90, 18); }
  return texOf(c);
}
const JW = .46, JH = .6, JY = -.27;                      // ceket düzlemi; askı noktası (el) yakada
const POCKET = V((338 / 460 - .5) * JW, JY + (.5 - 205 / 600) * JH, .012);   // cebin ağzı (grup yerelinde)
function makeJacket(scene) {
  const g = new THREE.Group(); scene.add(g);
  const geo = new THREE.PlaneGeometry(JW, JH, 10, 12);
  const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 12) * .01 + Math.sin(p.getY(i) * 8) * .01);
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: jacketTex(), color: HDR(.95, .93, .98), transparent: true, alphaTest: .3, side: THREE.DoubleSide }));
  m.position.y = JY; m.layers.set(1); g.add(m);
  // cebin önü (fişin önünde): fiş cepteyken yalnız ucu görünür
  const pf = new THREE.Mesh(new THREE.PlaneGeometry(.1, .2), new THREE.MeshBasicMaterial({ color: HDR(.2, .27, .5) }));
  pf.position.set(POCKET.x, POCKET.y - .1, .03); pf.layers.set(1); g.add(pf);
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(.1, .012), new THREE.MeshBasicMaterial({ color: HDR(.12, .15, .3) }));
  pl.position.set(POCKET.x, POCKET.y, .031); pl.layers.set(1); g.add(pl);
  return { g };
}
// fiş: ön yüz (kafe, tarih, iki tiramisu), arka yüz (kırmızı kalemle numara + K)
const RW = .085, RH = .2;
function receiptFront(c, hl) {
  const g = c.getContext('2d'), w = c.width, h = c.height;
  g.fillStyle = D('#f8f4ea'); g.fillRect(0, 0, w, h);
  g.fillStyle = D('#e8e2d2'); for (let x = 0; x < w; x += 24) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + 12, h - 14); g.lineTo(x + 24, h); g.fill(); }   // yırtık kenar
  const ink = D('#2a2436'); g.fillStyle = ink; g.textAlign = 'center';
  g.font = `800 ${w * .15}px Poppins, sans-serif`; g.fillText('DALGA KAFE', w / 2, h * .09);
  g.font = `500 ${w * .065}px Poppins, sans-serif`; g.fillText('Sahil Yolu No: 7', w / 2, h * .135);
  const dash = y => { g.strokeStyle = D('#8a8496'); g.lineWidth = 3; g.setLineDash([10, 8]); g.beginPath(); g.moveTo(w * .06, y); g.lineTo(w * .94, y); g.stroke(); g.setLineDash([]); };
  dash(h * .165);
  // vurgu: sarı işaret kalemi gibi şeritler (tarih ve tiramisu)
  const mark = (y, a) => { if (a <= 0) return; g.fillStyle = D('#ffe04a', .7 * a); g.fillRect(w * .04, y - h * .03, w * .92 * Math.min(1, a * 1.4), h * .042); };
  mark(h * .225, hl.tarih); mark(h * .405, hl.tira); mark(h * .275, hl.tira);
  g.fillStyle = ink; g.textAlign = 'left'; g.font = `700 ${w * .075}px Poppins, sans-serif`;
  g.fillText('SALI  01.12', w * .07, h * .225); g.textAlign = 'right'; g.fillText('21:40', w * .93, h * .225);
  g.textAlign = 'left'; g.font = `600 ${w * .07}px Poppins, sans-serif`; g.fillText('MASA 4 · 2 KİŞİ', w * .07, h * .275);
  dash(h * .31);
  const row = (y, a, b) => { g.textAlign = 'left'; g.fillText(a, w * .07, y); g.textAlign = 'right'; g.fillText(b, w * .93, y); };
  g.font = `700 ${w * .072}px Poppins, sans-serif`;
  row(h * .355, '2 x Türk Kahvesi', '180,00');
  row(h * .405, '2 x TİRAMİSU', '360,00');
  row(h * .455, '1 x Su', '20,00');
  dash(h * .49);
  g.font = `800 ${w * .085}px Poppins, sans-serif`; row(h * .54, 'TOPLAM', '560,00 TL');
  g.font = `500 ${w * .06}px Poppins, sans-serif`; g.textAlign = 'center'; g.fillText('Kart ****  4417', w / 2, h * .6);
  g.fillText('Yine bekleriz ♥', w / 2, h * .66);
  // barkod
  g.fillStyle = ink; let x = w * .15; let s = 3; while (x < w * .85) { const bw = 2 + ((s = (s * 7 + 3) % 11) % 4) * 2; g.fillRect(x, h * .7, bw, h * .08); x += bw + 4; }
  if (hl.tira > 0) {                                     // tiramisu satırına kalp atışı gibi kırmızı daire
    g.strokeStyle = D('#e8343a', hl.tira); g.lineWidth = 6; g.beginPath(); g.ellipse(w * .32, h * .395, w * .3 * (1 + (1 - Math.min(1, hl.tira)) * .3), h * .034, -.04, 0, 6.29); g.stroke();
  }
}
function receiptBack(c, glowK) {
  const g = c.getContext('2d'), w = c.width, h = c.height;
  g.fillStyle = D('#f4efe2'); g.fillRect(0, 0, w, h);
  g.fillStyle = D('#e4dccb'); for (let x = 0; x < w; x += 24) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + 12, h - 14); g.lineTo(x + 24, h); g.fill(); }
  // arkadan silik yansıyan baskı (ters)
  g.save(); g.translate(w, 0); g.scale(-1, 1); g.globalAlpha = .12; g.fillStyle = D('#2a2436'); g.font = `800 ${w * .15}px Poppins, sans-serif`; g.textAlign = 'center'; g.fillText('DALGA KAFE', w / 2, h * .09); g.restore();
  // katlama izi
  g.strokeStyle = D('#c8bfa8'); g.lineWidth = 3; g.beginPath(); g.moveTo(0, h * .5); g.lineTo(w, h * .5); g.stroke();
  // kahve lekesi (iki rakamı örter)
  g.strokeStyle = D('#a8743a', .55); g.lineWidth = 14; g.beginPath(); g.arc(w * .42, h * .27, w * .2, 0, 6.29); g.stroke();
  g.fillStyle = D('#c8945a', .18); g.beginPath(); g.arc(w * .42, h * .27, w * .2, 0, 6.29); g.fill();
  // kırmızı kalem: el yazısı numara (iki satır) + K
  const red = D('#d42a3a');
  if (glowK > 0) { g.fillStyle = D('#ff6a5a', .18 * glowK); g.fillRect(0, h * .17, w, h * .2); }
  g.fillStyle = red; g.textAlign = 'center';
  g.save(); g.translate(w / 2, h * .24); g.rotate(-.06); g.font = `italic 700 ${w * .16}px Poppins, sans-serif`; g.fillText('05•• 418', 0, 0); g.restore();
  g.save(); g.translate(w / 2, h * .33); g.rotate(-.05); g.font = `italic 700 ${w * .16}px Poppins, sans-serif`; g.fillText('27 14', 0, 0); g.restore();
  g.strokeStyle = red; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(w * .2, h * .36); g.quadraticCurveTo(w * .5, h * .38, w * .82, h * .355); g.stroke();
  g.save(); g.translate(w * .55, h * .5); g.rotate(-.08); g.font = `italic 800 ${w * .32}px Poppins, sans-serif`; g.fillText('K.', 0, 0); g.restore();
}
function makeReceipt(scene) {
  const g = new THREE.Group(); scene.add(g);
  const mk = (draw) => { const c = document.createElement('canvas'); c.width = 300; c.height = 720; const tex = texOf(c); return { c, tex }; };
  const F = mk(), B = mk();
  const geo = new THREE.PlaneGeometry(RW, RH, 4, 8);
  { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getY(i) * 30) * .002); geo.computeVertexNormals(); }
  const front = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: F.tex, color: HDR(1.0, .98, .96) })); front.layers.set(1); g.add(front);
  const back = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: B.tex, color: HDR(1.0, .98, .96) })); back.rotation.y = Math.PI; back.position.z = -.0008; back.layers.set(1); g.add(back);
  receiptFront(F.c, { tarih: 0, tira: 0 }); F.tex.needsUpdate = true; receiptBack(B.c, 0); B.tex.needsUpdate = true;
  return { g, F, B, kf: '', kb: '' };
}

// ---------------------------------------------------------------- kurulum
export async function setup(ctx) {
  C = ctx; WORDS = ctx.words; LINES = ctx.lines;
  DUR = +(LINES[LINES.length - 1].end + 1.2 + END).toFixed(2);
  const scene = ctx.scene; scene.background = new THREE.Color('#1c1830');
  try { await document.fonts.load('600 40px Poppins'); await document.fonts.load('800 40px Poppins'); await document.fonts.load('italic 700 40px Poppins'); } catch (e) { /* yedek */ }
  sets.sp = salonPencere(scene); { const fl = new THREE.PointLight('#fff0dc', 1.6, 0, 1.4); fl.position.set(200.7, 1.7, .6); sets.sp.L.add(fl); }
  sets.an = antre(scene);
  cast.ayca = new Toon({ ...LOOK.ayca, cloth: '#d6c2e6', clothDark: '#a28ab8', buttons: false }, scene);     // sabah: leylak sabahlık
  cast.nihat = new Toon({ ...LOOK.nihat }, scene);
  dyn.armS = new Arm3D(scene, cast.ayca); dyn.armP = new Arm3D(scene, cast.ayca);
  dyn.jacket = makeJacket(scene); dyn.rc = makeReceipt(scene);
  dyn.cam = cameraPath();
  const cue = (t, type, extra = {}) => CUES.push({ t: +t.toFixed(3), type, ...extra });
  cue(0, 'sabah', { dur: DUR - END });
  cue(.15, 'kumas'); cue(Wd('L01', 3) - .1, 'kumas'); cue(Wd('L01', 5) - .1, 'vurgu');
  cue(Lb('L02') - .1, 'whoosh'); cue(Lb('L03') - .1, 'whoosh');
  cue(Lb('L04') - .1, 'whoosh'); cue(Wd('L04', 3) - .05, 'kalp', { dur: 2.6 });
  cue(Lb('L05') - .05, 'whoosh'); cue(Lb('L06') - .1, 'whoosh'); cue(Lb('L07') - .1, 'whoosh'); cue(Lb('L08') - .1, 'whoosh'); cue(Lb('L09') - .1, 'whoosh');
  cue(Wd('L10', 3) - .25, 'kapi'); cue(Le('L10') - .15, 'kapi_kapan');
  cue(Wd('L11', 1) - .1, 'kumas'); cue(Lb('L12') - .1, 'vurgu'); cue(Lb('L12') + .3, 'kalp', { dur: Le('L14') - Lb('L12') });
  cue(Le('L14') + .3, 'vurgu'); cue(DUR - END, 'son', { dur: END });
}

// ---------------------------------------------------------------- her kare
const DAY = '#ece8f6';
const GRADE = { sp: [1, 1, 1.02], an: [1.03, 1.0, .95] };
function receiptFaces(t) {
  const R = dyn.rc;
  const tarih = ramp(t, Wd('L02', 3) - .1, Wd('L02', 3) + .4) * (1 - ramp(t, Lb('L03'), Lb('L03') + .3));
  const tira = ramp(t, Wd('L04', 3) - .1, Wd('L04', 3) + .35);
  const kf = `${tarih.toFixed(2)}|${tira.toFixed(2)}`;
  if (R.kf !== kf) { R.kf = kf; receiptFront(R.F.c, { tarih, tira }); R.F.tex.needsUpdate = true; }
  const gk = ramp(t, Lb('L12') + .2, Lb('L12') + .8);
  const kb = gk.toFixed(2);
  if (R.kb !== kb) { R.kb = kb; receiptBack(R.B.c, gk); R.B.tex.needsUpdate = true; }
}
export function frame(t, ctx) {
  const { cam, env } = ctx;
  const cp = dyn.cam.apply(cam, t);
  const where = cam.position.x < 150 ? 'an' : 'sp';
  for (const k of ['sp', 'an']) { sets[k].g.visible = k === where; sets[k].L.visible = k === where; }
  for (const c of Object.values(cast)) c.hide();
  dyn.armS.hide(); dyn.armP.hide();
  dyn.jacket.g.visible = where === 'sp';
  const tint = [.98, .98, 1];
  const A = id => Lb(id) - 2 / FPS;
  const talking = id => t > Lb(id) - .02 && t < Le(id) + .05;
  const bl = (seed, ...sw) => blinkAt(t, seed, sw, FPS);
  const f = p => cam.position.distanceTo(p);
  const RC = dyn.rc.g;
  receiptFaces(t);
  let look;

  if (where === 'sp') {
    const Aa = cast.ayca;
    Aa.show(); Aa.place(AY.x, 0, AY.z, cam, tint); Aa.castFrom(V(203.6, 3.6, -6.5));
    // ceket: sağ elde, yakasından tutulur; hafifçe sallanır
    const J = dyn.jacket.g;
    J.position.copy(CEKET_EL); J.rotation.set(-.05, -.15, .04 + Math.sin(t * 1.6) * .02);
    J.updateMatrixWorld();
    // fiş: cepte (ucu görünür) -> sol el çeker -> okuma noktası
    const pocket = J.localToWorld(POCKET.clone());
    const pull = ramp(t, Wd('L01', 5) - .25, Wd('L01', 5) + .45);
    const inPocket = pocket.clone().add(V(0, -.07, .01));
    RC.position.copy(inPocket.clone().lerp(FIS_OKU, pull));
    RC.rotation.set(lerp(-.05, -.1, pull), lerp(-.15, .08, pull), lerp(.08, -.04, pull));
    RC.visible = true;
    const reach = ramp(t, Wd('L01', 3) - .3, Wd('L01', 3) + .3);
    RC.updateMatrixWorld();
    const grip = RC.localToWorld(V(-RW / 2 + .004, lerp(.07, -.095, pull), -.03));
    if (reach > .02) {
      const rest = Aa.toWorld(-150, 620);
      dyn.armP.set(-1, rest.clone().lerp(grip, reach), { sag: .04, tint: [.92, .92, 1] });
    }
    dyn.armS.set(1, J.localToWorld(V(.09, -.02, .01)), { sag: .05, tint });
    // ifade
    let ex = 'focused', lk = .5, lid = .2, brow = 0, lookY = -.1;
    if (t < Wd('L01', 5)) { ex = 'neutral'; lk = .55; lid = .25; lookY = -.25; }
    else if (t < Lb('L03')) { ex = 'focused'; lk = -.35; lid = .3; lookY = -.25; }
    else if (t < Lb('L04')) { ex = 'worried'; lk = .2; lid = .1; brow = .3; lookY = -.05; }
    else if (t < Lb('L05')) { ex = 'surprised'; lk = -.35; lid = 0; brow = .3; lookY = -.25; }
    else { ex = t < Wd('L05', 3) ? 'focused' : 'angry'; lk = .15; lid = .3; brow = .1; lookY = -.05; }
    Aa.draw({ expr: ex, look: lk, lookY, lid, brow, gazeX: lk * 1.1, blink: bl(5, A('L02'), A('L03'), A('L05')),
      noArmR: true, noArmL: reach > .02, armL: [14, 10], lit: 1, shade: DAY, rim: { color: '#dfe8ff', a: .5 } });
    const rcShot = (t > Lb('L02') - .1 && t < Lb('L03') - .1) || (t > Lb('L04') - .1 && t < Lb('L05') - .05);
    if (t < Wd('L01', 5) - .15) look = { focus: f(pocket), coc: 8, range: .3 };
    else if (rcShot) look = { focus: f(RC.position), coc: 10, range: .12 };
    else look = { focus: f(V(AY.x, 1.4, AY.z)), coc: 6, range: .8 };
    Object.assign(look, { sat: 1.08, lift: [.085, .085, .13], bloom: .8, vignette: .28, contrast: 1.07 });
  } else {
    const Nn = cast.nihat, Aa = cast.ayca;
    // Nihat: aynada yaka düzeltir (L07), döner (L09), kapıya yürür ve çıkar (L10)
    const walk = ramp(t, Lb('L10') - .05, Wd('L10', 3) - .1);
    const open = ramp(t, Wd('L10', 3) - .25, Wd('L10', 3) + .35) * (1 - ramp(t, Le('L10') - .15, Le('L10') + .3));
    const gone = t > Wd('L10', 4) + .15;
    const nx = lerp(NIHAT.x, 100.5, walk), nz = lerp(NIHAT.z, lerp(-1.85, -2.2, ramp(t, Wd('L10', 3), Wd('L10', 4) + .15)), walk);
    if (!gone) {
      Nn.show(); Nn.place(nx, 0, nz, cam, tint); Nn.castFrom(V(107, 3.2, .6));
      const fixing = t < A('L09') + .2;
      const nEx = t < A('L09') ? 'smug' : t < Le('L09') ? 'smile' : 'smug';
      Nn.draw({ expr: nEx, look: fixing ? -.55 : .65, lookY: fixing ? -.2 : 0, blink: bl(7, A('L07'), A('L09'), A('L10')),
        mouth: talking('L07') || talking('L09') ? flap(env, t) : 0,
        armL: fixing ? [150 + Math.sin(t * 9) * 8, 70] : t > A('L09') && t < Le('L09') ? [55, 30] : [16, 20],
        armR: fixing ? [140, 80] : t > A('L09') && t < Le('L09') ? [55, 30] : walk > 0 ? [55, 40] : [14, 8],
        propR: walk > .3 ? 'keys' : undefined, lean: t > A('L09') && t < Le('L09') ? -2 : 0,
        bob: walk > 0 && walk < 1 ? Math.abs(Math.sin(t * 9)) * 6 : 0, lit: 1, shade: DAY, rim: { color: '#ffd59a', a: .4 } });
    }
    sets.an.pivot.rotation.y = open * 1.4; sets.an.doorLight.intensity = 2.2 * open;
    // Ayça: fiş sol elde; L08'de Nihat'a kaldırır, L11'de yüzünün önüne getirip çevirir
    Aa.show(); Aa.place(AYCA_AN.x, 0, AYCA_AN.z, cam, tint); Aa.castFrom(V(107, 3.2, .6));
    const up = ramp(t, Lb('L08') - .1, Wd('L08', 1)) * (1 - ramp(t, Le('L09') - .4, Le('L09') + .2));
    const near = ramp(t, Lb('L11') - .1, Wd('L11', 1));
    const flip = ramp(t, Wd('L11', 1) + .1, Wd('L11', 3) - .05);
    RC.position.copy(FIS_AN0.clone().lerp(FIS_AN1, up).lerp(FIS_AN2, near));
    RC.rotation.set(-.06, lerp(lerp(.25, .5, up), .05, near) + flip * Math.PI, lerp(-.05, -.02, near) + Math.sin(t * 1.3) * .015);
    RC.visible = true; RC.updateMatrixWorld();
    dyn.armP.set(-1, RC.localToWorld(V((flip > .5 ? 1 : -1) * (RW / 2 - .004), -.095, flip > .5 ? .03 : -.03)), { sag: .04, tint });
    let ex = 'focused', lk = -.8, lid = .2, brow = 0, lookY = 0;
    if (t < Lb('L07')) { ex = 'angry'; lid = .25; }
    else if (t < Lb('L08')) { ex = 'focused'; lid = .3; }
    else if (t < Lb('L09')) { ex = 'angry'; lid = .3; brow = .2; }
    else if (t < Lb('L10')) { ex = 'focused'; lid = .25; }
    else if (t < Lb('L11')) { ex = 'worried'; lk = -.75; lid = .15; brow = .25; }
    else if (t < Lb('L14')) { ex = t < Wd('L11', 3) ? 'focused' : 'surprised'; lk = -.4; lookY = -.3; lid = 0; brow = .35; }
    else { ex = 'worried'; lk = -.3; lookY = -.15; lid = .1; brow = .35; }
    Aa.draw({ expr: ex, look: lk, lookY, lid, brow, gazeX: lk * 1.1, blink: bl(8, A('L07'), A('L09'), A('L11'), A('L14')),
      mouth: talking('L06') || talking('L08') ? flap(env, t) : 0, sweat: t > Lb('L13') && t < Le('L14') ? 1 : 0,
      noArmL: true, armR: [18, 20], lit: 1, shade: DAY, rim: { color: '#ffd59a', a: .5 } });
    const onN = (t > Lb('L07') - .1 && t < Lb('L08') - .1) || (t > Lb('L09') - .1 && t < Lb('L10') - .1);
    const back = t > Lb('L12') - .1 && t < Lb('L14') - .15;
    if (back) look = { focus: f(RC.position), coc: 10, range: .12 };
    else if (onN) look = { focus: f(V(NIHAT.x, 1.5, NIHAT.z)), coc: 6, range: .8 };
    else if (t > Lb('L10') - .1 && t < Lb('L11') - .1) look = { focus: f(V(AYCA_AN.x, 1.4, AYCA_AN.z)), coc: 3, range: 2.4 };
    else look = { focus: f(V(AYCA_AN.x, 1.4, AYCA_AN.z)), coc: 6, range: .8 };
    Object.assign(look, { sat: 1.15, lift: [.09, .085, .12], bloom: .8, vignette: .24, contrast: 1.06 });
  }
  look.tint = GRADE[where];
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
    g.globalAlpha = q; g.font = `800 ${54 * k}px Poppins, sans-serif`; g.fillStyle = '#ffffff';
    const words = BOLUM.soru.split(' '), mid = Math.ceil(words.length / 2);
    g.fillText(words.slice(0, mid).join(' '), W / 2, H * .58); g.fillText(words.slice(mid).join(' '), W / 2, H * .58 + 66 * k);
    g.font = `700 ${34 * k}px Poppins, sans-serif`; g.fillStyle = '#ffd27a'; g.fillText('YORUMLARA YAZ ↓', W / 2, H * .58 + 150 * k);
    g.restore();
  }
}
