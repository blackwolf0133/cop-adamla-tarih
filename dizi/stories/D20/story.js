// Çapkın Nihat · Bölüm 20 · "Saat" (2. sezon, 4. bölüm)
// Tek set, sert kesme yok: SAHİL gün batımı (x≈1000, `sahil`, ev.js'e yeni eklendi) — D19'daki fotoğrafın çekildiği yer.
// D19'un sorusu ilk on saniyede cevaplanır: Nihat "Senden önceydi" der; ama fotoğrafta kolundaki saati ona Ayça beşinci yıl
// dönümlerinde almıştır → ilişki evlilik sürerken başlamış. Derya sırrı saklamak için para istemiş (ipotek). Ayça yazılı itiraf alır.
// Son merak (yeni tür: yansıma): büyüteçle bakınca saatin camında fotoğrafı çeken üçüncü kişi.
// Sesler: Ayça (iç ses + L04, L08) Vindemiatrix, Nihat Algenib (L02, L06). İç ses satırlarında ağız oynamaz.
import * as THREE from 'three';
import { Toon, Arm3D, flap, blinkAt } from '/engine/src/toon.js';
import { CamPath, smoother } from '/engine/src/camera.js';
import { flat } from '/engine/src/paint.js';
import { LOOK as KADRO } from '/lib/kadro.js';
import { sahil, SH, V, HDR, texOf } from '/lib/ev.js';

export const NAME = 'capkin-nihat-20';
export const FPS = 30;
export let DUR = 50;
export const CUES = [];
export const LOOK = KADRO;
export const BOLUM = { no: 20, ad: 'Saat', soru: 'Sence fotoğrafı kim çekti: Kaan mı, Selin mi?', sonraki: '21. BÖLÜM YARIN 20.00' };

const S = smoother;
const ramp = (t, a, b) => S((t - a) / (b - a));
const lerp = (a, b, k) => a + (b - a) * k;
let C, LINES, WORDS, cast = {}, sets = {}, dyn = {};
const Lb = id => LINES.find(l => l.id === id).start;
const Le = id => LINES.find(l => l.id === id).end;
const Wd = (id, n) => WORDS.filter(w => w.line === id)[n].start;
const END = 3.2;

const AY = SH.ayca, NI = SH.nihat, TOP = SH.top;
const PHOTO = V(1000.16, TOP + .006, -1.1);          // fotoğraf: taş duvarın üstünde, ikisinin arasında
const PAPER = V(999.62, TOP + .005, -1.06);          // itiraf kâğıdı: Nihat'ın önünde
const PHS = 1.35;                                    // fotoğraf biraz büyük (okunsun)
// saatin fotoğraf üzerindeki yeri (480x360 çizimde 243,266) -> dünya
const WATCH = V(PHOTO.x + (243 / 480 - .5) * .16 * PHS, PHOTO.y + .003, PHOTO.z + (266 / 360 - .5) * .12 * PHS);
const LENS = V(WATCH.x, TOP + .05, WATCH.z);
const closeCam = (p, fov = 26, dy = .42, dz = .36) => [[p.x, p.y + dy, p.z + dz], [p.x, p.y, p.z], fov];
const ACAM = [1000.58, 1.5, 1.45], ACAM2 = [1000.54, 1.49, 1.15], AL = [AY.x, 1.42, AY.z];
const NCAM = [999.45, 1.6, 1.5], NCAM2 = [999.48, 1.6, 1.2], NL = [NI.x, 1.52, NI.z];
const WIDE = [1000.05, 1.72, 2.85], WIDEL = [1000.04, 1.42, -1.5];

// ---------------------------------------------------------------- kamera
function cameraPath() {
  const k = [];
  const key = (t, pos, look, fov, move = 'glide', dur = .6, extra = {}) => k.push({ t, pos, look, fov, move, dur, ...extra });
  const hold = { creep: .07, drift: .02 }, cl = { creep: .05, drift: .01 };
  const on = (t, cam, l, fov = 36, move = 'whip', dur = .28) => key(t, cam, l, fov, move, dur, hold);
  const close = (t, p, fov, dy, dz, move = 'whip', dur = .28) => { const [a, b, f] = closeCam(p, fov, dy, dz); key(t, a, b, f, move, dur, cl); };
  // "Sevgili miydiler?" -> Ayça'nın eli fotoğrafı duvara koyar, yakın
  close(0, PHOTO, 38, .5, .38, 'cut', 0);
  // "Nihat'ı, o fotoğraftaki sahile çağırdım." -> geniş: gün batımı, ikisi
  key(Wd('L01', 2) - .1, WIDE, WIDEL, 43, 'whip', .3, { creep: .07, drift: .012 });
  // Nihat konuşur
  on(Lb('L02') - .1, NCAM, NL);
  on(Wd('L02', 3) - .1, NCAM2, NL, 35, 'glide', .9);
  // "Fotoğrafa yeniden baktım." -> Ayça; "Kolunda bir saat vardı." -> fotoğraf, saate yaklaş
  on(Lb('L03') - .1, ACAM, AL);
  close(Wd('L03', 3) - .1, PHOTO, 37, .48, .34);
  close(Wd('L03', 5) + .25, V(WATCH.x + .01, WATCH.y, WATCH.z - .015), 17, .44, .3, 'glide', .7);
  // Ayça konuşur; "Beşinci yıl dönümümüzde" -> Nihat'ın yüzü
  on(Lb('L04') - .1, ACAM2, AL, 35);
  on(Wd('L04', 5) - .1, NCAM, NL);
  // "Derya beni ona vermemişti." -> Ayça; "Onu benden almıştı." yaklaş
  on(Lb('L05') - .1, ACAM, AL);
  on(Wd('L05', 4) - .1, ACAM2, AL, 33, 'glide', .9);
  // Nihat itiraf eder
  on(Lb('L06') - .1, NCAM, NL);
  on(Wd('L06', 3) - .1, NCAM2, NL, 34, 'glide', .9);
  // "Demek borç dediği buydu..." -> geniş -> Ayça
  key(Lb('L07') - .1, WIDE, WIDEL, 42, 'whip', .3, { creep: .06, drift: .012 });
  on(Wd('L07', 4) - .1, ACAM, AL);
  // "Şimdi bunların hepsini yaz." -> Ayça; "Altına da" -> kâğıt yakın
  on(Lb('L08') - .1, ACAM2, AL, 35, 'glide', .6);
  close(Wd('L08', 4) - .1, PAPER, 34, .56, .42);
  // L09: kâğıt (yazı, imza) -> Ayça kâğıdı alır
  close(Lb('L09') + .1, V(PAPER.x + .005, PAPER.y, PAPER.z + .1), 33, .56, .42, 'glide', .6);
  on(Wd('L09', 3) - .1, ACAM, AL);
  // L10: Nihat gider (geniş) -> büyüteç
  key(Lb('L10') - .1, WIDE, WIDEL, 42, 'whip', .3, { creep: .06, drift: .012 });
  on(Wd('L10', 2) - .1, ACAM, [AY.x - .06, 1.36, AY.z], 37);
  // L11: büyütecin içi
  close(Lb('L11') - .1, LENS, 24, .42, .3);
  close(Wd('L11', 4) + .9, LENS, 17, .42, .28, 'glide', 1.1);
  // son: yavaş yaklaşma
  on(Lb('L12') - .1, [1000.56, 1.5, 1.3], AL, 35);
  key(Le('L12') + .3, [1000.52, 1.49, 1.05], [AY.x, 1.44, AY.z], 34, 'glide', 1.6, hold);
  return new CamPath(k, { fps: FPS });
}

// ---------------------------------------------------------------- nesneler
// D19'daki fotoğrafın aynısı (sahil, kalp) + Nihat'ın Derya'nın omzuna attığı kolu ve kolundaki altın saat
function photoTex() {
  const c = document.createElement('canvas'); c.width = 1440; c.height = 1080; const g = c.getContext('2d'); g.scale(3, 3);
  g.fillStyle = '#f8f4ee'; g.fillRect(0, 0, 480, 360);
  const X0 = 18, Y0 = 18, W = 444, H = 290;
  let gr = g.createLinearGradient(0, Y0, 0, Y0 + H); gr.addColorStop(0, '#f6b88a'); gr.addColorStop(.45, '#f4d4a8'); gr.addColorStop(.46, '#4a8ab8'); gr.addColorStop(.7, '#3a6a9a'); gr.addColorStop(.71, '#e8d0a0'); gr.addColorStop(1, '#d8b888');
  g.fillStyle = gr; g.fillRect(X0, Y0, W, H);
  g.fillStyle = '#ffe8a0'; g.beginPath(); g.arc(380, 120, 26, 0, 6.29); g.fill();
  const ink = '#2a1a2c';
  const head = (x, y, r) => { g.fillStyle = '#ffffff'; g.strokeStyle = ink; g.lineWidth = 5; g.beginPath(); g.ellipse(x, y, r, r * .93, 0, 0, 6.29); g.fill(); g.stroke();
    g.fillStyle = ink; for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * r * .3, y - r * .05, r * .12, 0, Math.PI); g.fill(); }
    g.lineWidth = 4; g.beginPath(); g.arc(x, y + r * .28, r * .22, .3, Math.PI - .3); g.stroke(); };
  // Nihat (sol): bordo gömlek, jöleli siyah saç
  g.fillStyle = '#8a2a3a'; g.strokeStyle = ink; g.lineWidth = 5; g.beginPath(); g.roundRect(110, 210, 110, 110, 36); g.fill(); g.stroke();
  g.fillStyle = '#1f1a22'; g.beginPath(); g.ellipse(165, 150, 62, 44, 0, Math.PI, 0); g.fill();
  head(165, 170, 56);
  // Derya (sağ): sarı kazak, koyu bob saç
  g.fillStyle = '#e0b23a'; g.beginPath(); g.roundRect(250, 215, 104, 105, 36); g.fill(); g.stroke();
  g.fillStyle = '#1a1418'; g.beginPath(); g.ellipse(302, 172, 68, 66, 0, Math.PI * .9, Math.PI * 2.1); g.fill();
  head(302, 178, 54);
  g.fillStyle = 'rgba(244,166,176,.6)'; for (const x of [284, 320]) { g.beginPath(); g.ellipse(x, 194, 10, 5, 0, 0, 6.29); g.fill(); }
  // aralarında kalp
  g.fillStyle = '#e8394a'; g.beginPath(); const hx = 234, hy = 120, s = 16; g.moveTo(hx, hy + s * .9); g.bezierCurveTo(hx - s * 1.5, hy - s * .1, hx - s * .7, hy - s * 1.1, hx, hy - s * .35); g.bezierCurveTo(hx + s * .7, hy - s * 1.1, hx + s * 1.5, hy - s * .1, hx, hy + s * .9); g.fill();
  // Nihat'ın kolu ve saati
  g.lineCap = 'round'; g.strokeStyle = ink; g.lineWidth = 11; g.beginPath(); g.moveTo(206, 238); g.quadraticCurveTo(216, 284, 266, 258); g.stroke();
  g.fillStyle = ink; g.beginPath(); g.arc(270, 256, 11, 0, 6.29); g.fill();
  g.fillStyle = '#e8b84a'; g.lineWidth = 2.5; g.beginPath(); g.arc(243, 266, 11, 0, 6.29); g.fill(); g.stroke();
  g.fillStyle = '#f6fbff'; g.beginPath(); g.arc(243, 266, 7.5, 0, 6.29); g.fill();
  g.lineWidth = 1.6; g.beginPath(); g.moveTo(243, 261); g.lineTo(243, 266); g.lineTo(247, 268); g.stroke();
  return texOf(c);
}
function heart(g, x, y, s, col) { g.fillStyle = col; g.beginPath(); g.moveTo(x, y + s * .9); g.bezierCurveTo(x - s * 1.5, y - s * .1, x - s * .7, y - s * 1.1, x, y - s * .35); g.bezierCurveTo(x + s * .7, y - s * 1.1, x + s * 1.5, y - s * .1, x, y + s * .9); g.fill(); }
// büyütecin içi: saat dev gibi; kadranda A ♥ N; `yans` ile camda fotoğrafı çeken kişinin yansıması belirir
function lensDraw(c, yans) {
  const g = c.getContext('2d'), w = 720; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, w);
  g.save(); g.beginPath(); g.arc(360, 360, 358, 0, 6.29); g.clip();
  g.fillStyle = '#8a2a3a'; g.fillRect(0, 0, w, w); g.fillStyle = '#e0b23a'; g.fillRect(470, 0, 250, w);
  const ink = '#2a1a2c'; g.strokeStyle = ink; g.lineWidth = 12; g.beginPath(); g.moveTo(470, 0); g.lineTo(470, w); g.stroke();
  g.lineWidth = 200; g.beginPath(); g.moveTo(-40, 410); g.lineTo(760, 310); g.stroke();                     // kol
  g.save(); g.translate(360, 360); g.rotate(-.12);
  g.fillStyle = '#9a5a34'; g.strokeStyle = ink; g.lineWidth = 10; g.beginPath(); g.roundRect(-110, -330, 220, 660, 30); g.fill(); g.stroke();   // kayış
  g.fillStyle = '#e8b84a'; g.beginPath(); g.arc(0, 0, 262, 0, 6.29); g.fill(); g.stroke();
  g.fillStyle = '#c8922e'; g.beginPath(); g.arc(0, 0, 232, 0, 6.29); g.fill();
  g.fillStyle = '#f4f2ea'; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 216, 0, 6.29); g.fill(); g.stroke();
  for (let i = 0; i < 12; i++) { g.save(); g.rotate(i * Math.PI / 6); g.fillStyle = ink; g.fillRect(-6, -204, 12, i % 3 ? 22 : 40); g.restore(); }
  g.fillStyle = '#8a5a1a'; g.textAlign = 'center'; g.font = '800 50px Poppins, sans-serif'; g.fillText('A', -52, -84); g.fillText('N', 52, -84); heart(g, 0, -102, 17, '#d8394a');
  g.strokeStyle = ink; g.lineCap = 'round'; g.lineWidth = 14; g.beginPath(); g.moveTo(0, 0); g.lineTo(-92, -62); g.stroke(); g.lineWidth = 9; g.beginPath(); g.moveTo(0, 0); g.lineTo(120, -76); g.stroke();
  g.fillStyle = '#c8922e'; g.beginPath(); g.arc(0, 0, 14, 0, 6.29); g.fill();
  if (yans > 0) {                                                                                            // camdaki yansıma
    g.save(); g.globalAlpha = yans; g.beginPath(); g.arc(0, 0, 214, 0, 6.29); g.clip();
    const gr = g.createLinearGradient(0, -214, 0, 214); gr.addColorStop(0, '#f2b48e'); gr.addColorStop(.6, '#c88aa0'); gr.addColorStop(.62, '#6a78a8'); gr.addColorStop(1, '#d8b888'); g.globalAlpha = yans * .9; g.fillStyle = gr; g.fillRect(-220, -220, 440, 440);
    g.globalAlpha = yans; g.fillStyle = '#2c2038';
    g.beginPath(); g.roundRect(-82, 42, 164, 220, 60); g.fill();                                             // gövde
    g.beginPath(); g.ellipse(0, -28, 84, 78, 0, 0, 6.29); g.fill();                                          // baş
    g.lineWidth = 22; g.strokeStyle = '#2c2038'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 72, 80); g.quadraticCurveTo(s * 150, 60, s * 74, -8); g.stroke(); }   // kollar makineyi tutar
    g.fillStyle = '#5c4c70'; g.strokeStyle = '#f0d8c0'; g.lineWidth = 5; g.beginPath(); g.roundRect(-74, -58, 148, 84, 14); g.fill(); g.stroke(); g.beginPath(); g.roundRect(-26, -76, 52, 20, 6); g.fill(); g.stroke();
    g.fillStyle = '#1c1428'; g.beginPath(); g.arc(0, -14, 32, 0, 6.29); g.fill(); g.stroke(); g.fillStyle = '#bfe0ff'; g.beginPath(); g.arc(-10, -24, 9, 0, 6.29); g.fill();
    g.fillStyle = '#fff6d0'; g.beginPath(); g.arc(52, -42, 8, 0, 6.29); g.fill();
    g.restore();
  }
  g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 14; g.beginPath(); g.arc(0, 0, 188, Math.PI * 1.08, Math.PI * 1.36); g.stroke();
  g.restore(); g.restore();
}
function makeLens(scene) {
  const g = new THREE.Group(); scene.add(g);
  const c = document.createElement('canvas'); c.width = c.height = 720; const tex = texOf(c);
  const R = .062;
  const gl = new THREE.Mesh(new THREE.CircleGeometry(R, 48), new THREE.MeshBasicMaterial({ map: tex, color: HDR(.95, .92, .9) })); gl.rotation.x = -Math.PI / 2; gl.layers.set(1); g.add(gl);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(R + .003, .006, 10, 48), flat('#c9a64a')); rim.rotation.x = Math.PI / 2; g.add(rim);
  const h = new THREE.Mesh(new THREE.CylinderGeometry(.009, .012, .12, 12), flat('#6a3a3a')); const a = -.5;                  // sap: sağ arkaya, Ayça'ya doğru
  h.position.set(Math.cos(a) * (R + .065), 0, Math.sin(a) * (R + .065)); h.rotation.order = 'YXZ'; h.rotation.set(0, -a, Math.PI / 2); g.add(h);
  g.visible = false; g.userData.grip = V(Math.cos(a) * (R + .1), .012, Math.sin(a) * (R + .1));
  return { g, c, tex, y: -1 };
}
// itiraf kâğıdı: satırlar `k` ile yazılır, sonra imza (`im`)
const ROWS = ['Evliyken Derya ile', 'ilişkim oldu. Susmak', 'için para istedi. Evi', 'bu yüzden ipotek', 'ettirdik. İmzayı', 'Derya attı.'];
function paperDraw(c, k, im) {
  const g = c.getContext('2d'), w = 420, h = 560; g.fillStyle = '#f8f4ec'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#2a2436'; g.textAlign = 'center'; g.font = '800 46px Poppins, sans-serif'; g.fillText('İTİRAF', w / 2, 72); g.fillRect(150, 88, 120, 4);
  const rows = ROWS;
  g.textAlign = 'left'; g.fillStyle = '#2a3a8a'; g.font = 'italic 600 33px Poppins, sans-serif';
  const n = rows.join('').length * k; let u = 0; rows.forEach((r, i) => { const m = Math.max(0, Math.min(r.length, Math.floor(n - u))); g.fillText(r.slice(0, m), 36, 142 + i * 48); u += r.length; });
  g.fillStyle = '#8a8698'; g.fillRect(200, 500, 180, 3); g.font = '500 22px Poppins, sans-serif'; g.fillText('İmza', 200, 528);
  if (im > 0) { g.save(); g.beginPath(); g.rect(180, 410, 220 * im, 100); g.clip(); g.strokeStyle = '#2a3a8a'; g.lineWidth = 6; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(212, 488); g.lineTo(222, 430); g.lineTo(254, 486); g.lineTo(264, 426); g.bezierCurveTo(274, 500, 290, 440, 300, 478); g.bezierCurveTo(312, 440, 322, 500, 336, 462); g.quadraticCurveTo(350, 480, 384, 446); g.stroke(); g.restore(); }
}

// ---------------------------------------------------------------- kurulum
export async function setup(ctx) {
  C = ctx; WORDS = ctx.words; LINES = ctx.lines;
  DUR = +(LINES[LINES.length - 1].end + 1.2 + END).toFixed(2);
  const scene = ctx.scene; scene.background = new THREE.Color('#6a5a98');
  try { for (const f of ['500', '600', '700', '800', 'italic 600']) await document.fonts.load(f + ' 40px Poppins'); } catch (e) { /* yedek */ }
  sets.sh = sahil(scene);
  cast.ayca = new Toon(LOOK.ayca, scene); cast.nihat = new Toon(LOOK.nihat, scene);
  dyn.armA = new Arm3D(scene, cast.ayca); dyn.armN = new Arm3D(scene, cast.nihat);
  dyn.photo = new THREE.Mesh(new THREE.PlaneGeometry(.16 * PHS, .12 * PHS), new THREE.MeshBasicMaterial({ map: photoTex(), color: HDR(.94, .9, .88) })); dyn.photo.rotation.x = -Math.PI / 2; scene.add(dyn.photo);
  dyn.ring = new THREE.Mesh(new THREE.RingGeometry(.0105, .013, 36), new THREE.MeshBasicMaterial({ color: HDR(1.2, .18, .2), side: THREE.DoubleSide })); dyn.ring.rotation.x = -Math.PI / 2; dyn.ring.position.copy(WATCH); scene.add(dyn.ring);
  dyn.lens = makeLens(scene);
  const pc = document.createElement('canvas'); pc.width = 420; pc.height = 560; dyn.pc = pc; dyn.ptex = texOf(pc);
  dyn.paper = new THREE.Mesh(new THREE.PlaneGeometry(.21, .28), new THREE.MeshBasicMaterial({ map: dyn.ptex, color: HDR(.92, .88, .86) })); dyn.paper.rotation.order = 'YXZ'; scene.add(dyn.paper);
  dyn.pen = new THREE.Group(); { const b = new THREE.Mesh(new THREE.CylinderGeometry(.005, .005, .12, 10), flat('#2a3a8a')); b.position.y = .075; dyn.pen.add(b); const n = new THREE.Mesh(new THREE.ConeGeometry(.005, .016, 10), flat('#d8b44a')); n.rotation.x = Math.PI; n.position.y = .008; dyn.pen.add(n); } scene.add(dyn.pen);
  dyn.cam = cameraPath();
  const cue = (t, type, extra = {}) => CUES.push({ t: +t.toFixed(3), type, ...extra });
  cue(0, 'sabah', { dur: DUR - END });
  cue(.15, 'kumas'); cue(Wd('L01', 2) - .1, 'whoosh');
  for (const id of ['L02', 'L03', 'L04', 'L05', 'L06', 'L07', 'L10', 'L11', 'L12']) cue(Lb(id) - .1, 'whoosh');
  cue(Wd('L03', 3) - .1, 'whoosh'); cue(Wd('L03', 5), 'vurgu');
  cue(Wd('L04', 5), 'vurgu'); cue(Wd('L07', 4) - .1, 'whoosh');
  cue(Wd('L08', 4) - .1, 'whoosh'); cue(Wd('L08', 4), 'kumas'); cue(Wd('L09', 3) - .1, 'kumas');
  cue(Wd('L10', 3), 'kumas'); cue(Wd('L11', 2), 'vurgu');
  cue(Lb('L12'), 'kalp', { dur: Le('L12') - Lb('L12') + .4 });
  cue(Le('L12') + .3, 'vurgu'); cue(DUR - END, 'son', { dur: END });
}

// ---------------------------------------------------------------- her kare
const SHD = '#e4c8dc', RIM = { color: '#ffc890', a: .42, w: .3 };
export function frame(t, ctx) {
  const { cam, env } = ctx;
  const cp = dyn.cam.apply(cam, t);
  const A = id => Lb(id) - 2 / FPS;
  const talking = id => t > Lb(id) - .02 && t < Le(id) + .05;
  const bl = (seed, ...sw) => blinkAt(t, seed, sw, FPS);
  const f = p => cam.position.distanceTo(p);
  const Aa = cast.ayca, Nn = cast.nihat, tint = [1, .97, .96];
  dyn.armA.hide(); dyn.armN.hide();

  // fotoğraf: ilk saniyede Ayça'nın eliyle duvara iner
  const pIn = ramp(t, -.35, .7);
  dyn.photo.position.copy(PHOTO).add(V(.015 * (1 - pIn), .07 * (1 - pIn), -.01 * (1 - pIn)));
  dyn.photo.rotation.z = -.14 * (1 - pIn);
  dyn.ring.visible = t > Wd('L03', 5) - .05 && t < Lb('L04') - .1;
  // kâğıt: L08'de Nihat'ın önüne kayar; yazılır, imzalanır; L09'da Ayça alır
  const kIn = ramp(t, Lb('L08') + .1, Wd('L08', 2)), kOut = ramp(t, Wd('L09', 3) - .3, Wd('L09', 3) + .35);
  const w0 = Wd('L08', 4), w1 = Lb('L09') + .1, s1 = Wd('L09', 1) + .45;
  const wr = t < w0 - .4 ? 0 : .5 + .5 * Math.max(0, Math.min(1, (t - w0) / (w1 - w0))), im = Math.max(0, Math.min(1, (t - w1) / (s1 - w1)));
  dyn.paper.visible = t > Lb('L08') + .05 && kOut < 1;
  dyn.paper.position.copy(PAPER).add(V(.6 * (1 - kIn) + .5 * kOut, .16 * kOut, -.1 * kOut)); dyn.paper.rotation.set(-Math.PI / 2, 0, .04);
  if (dyn.paper.visible) { const kk = `${wr.toFixed(3)}|${im.toFixed(3)}`; if (kk !== dyn.pk) { dyn.pk = kk; paperDraw(dyn.pc, wr, im); dyn.ptex.needsUpdate = true; } }
  // kalem ucu yazının üstünde gezer
  const writing = t > w0 - .35 && t < s1 + .12; dyn.pen.visible = writing;
  if (writing) {
    let row = 0, n = Math.floor(ROWS.join('').length * wr); while (row < 5 && n > ROWS[row].length) n -= ROWS[row++].length;
    let px = wr < 1 ? 40 + 16.5 * n : 212 + 172 * im, py = wr < 1 ? 142 + row * 48 : 466 + Math.sin(t * 30) * 16;
    dyn.pen.position.set(PAPER.x + (px / 420 - .5) * .21, PAPER.y + .004, PAPER.z + (py / 560 - .5) * .28); dyn.pen.rotation.set(-.35, 0, -.6 + Math.sin(t * 22) * .06);
  }
  // büyüteç: L10'da Ayça'nın elinde fotoğrafın üstüne iner
  const l0 = Wd('L10', 2) - .2, lIn = ramp(t, l0, Le('L10') + .1);
  const lensOn = t > l0 && t < Lb('L12') + .2; dyn.lens.g.visible = lensOn;
  if (lensOn) {
    const p = LENS.clone().add(V(.16 * (1 - lIn) + Math.sin(t * 1.3) * .001, .24 * (1 - lIn), -.1 * (1 - lIn))); dyn.lens.g.position.copy(p);
    const y = Math.round(ramp(t, Wd('L11', 2) - .3, Wd('L11', 3) + .5) * 30) / 30; if (y !== dyn.lens.y) { dyn.lens.y = y; lensDraw(dyn.lens.c, y); dyn.lens.tex.needsUpdate = true; }
  }
  // Ayça'nın eli (duvarın üstündeki işler)
  let hand = null;
  if (t < 1.1) { const r = ramp(t, .7, 1.1); hand = dyn.photo.position.clone().add(V(.085 + .05 * r, .012 + .1 * r, -.03 - .12 * r)); }
  else if (t > Lb('L08') && t < Wd('L08', 2) + .3) { const r = ramp(t, Wd('L08', 2), Wd('L08', 2) + .3); hand = dyn.paper.position.clone().add(V(.09 + .12 * r, .012 + .08 * r, -.06 - .1 * r)); }
  else if (t > Wd('L09', 3) - .3 && kOut < 1) hand = dyn.paper.position.clone().add(V(.08, .012, -.05));
  else if (lensOn) hand = dyn.lens.g.position.clone().add(dyn.lens.g.userData.grip);
  Aa.show(); Aa.place(AY.x, 0, AY.z, cam, tint); Aa.castFrom(SH.sun);
  if (hand) dyn.armA.set(-1, hand, { sag: .05, tint });
  {
    let ex = 'focused', lk = -.55, lookY = 0, lid = .4, brow = .25;
    if (t < Lb('L02')) { lk = -.5; }
    else if (t < Lb('L03')) { lk = -.6; }
    else if (t < Lb('L04')) { lk = -.4; lookY = -.35; }
    else if (t < Lb('L05')) { ex = 'focused'; lk = -.6; }
    else if (t < Lb('L06')) { ex = t < Wd('L05', 4) ? 'worried' : 'angry'; lk = -.35; lookY = -.1; }
    else if (t < Lb('L07')) { lk = -.6; }
    else if (t < Lb('L08')) { ex = 'focused'; lk = -.35; lookY = -.1; }
    else if (t < Lb('L09')) { ex = 'proud'; lk = -.55; }
    else if (t < Lb('L10')) { ex = 'smug'; lk = -.4; lookY = -.15; lid = .44; }
    else if (t < Lb('L11')) { ex = 'focused'; lk = -.4; lookY = -.4; }
    else if (t < Lb('L12')) { ex = 'surprised'; lk = -.35; lookY = -.35; }
    else { ex = t < Wd('L12', 7) ? 'surprised' : 'worried'; lk = -.3; lookY = -.05; brow = .35; }
    Aa.draw({ expr: ex, look: lk, lookY, lid, brow, gazeX: lk * 1.1,
      blink: bl(53, A('L03'), A('L05'), Wd('L05', 4), A('L07'), A('L08'), A('L09'), A('L10'), A('L12'), Wd('L12', 7)),
      mouth: talking('L04') || talking('L08') ? flap(env, t) : 0,
      noArmL: !!hand, armL: [14, 10], armR: [14, 10], lit: -1, shade: SHD, rim: RIM });
  }
  // Nihat: L10'un başında sola yürüyüp kadrajdan çıkar
  const walk = ramp(t, Lb('L10') - .25, Wd('L10', 2) + .1);
  if (walk < 1) {
    Nn.show(); Nn.place(lerp(NI.x, NI.x - 1.9, walk), 0, NI.z, cam, tint); Nn.castFrom(SH.sun);
    if (writing) dyn.armN.set(1, dyn.pen.position.clone().add(V(.05, .07, -.025)), { sag: .04, tint });
    let ex = 'smug', lk = .5, lookY = 0, brow = .2, sweat = 0;
    if (t < Lb('L03')) { ex = 'smug'; }
    else if (t < Wd('L04', 2)) { ex = 'smile'; lk = .5; }
    else if (t < Lb('L06')) { ex = 'surprised'; lk = .5; lookY = -.1; sweat = ramp(t, Wd('L04', 5), Wd('L04', 5) + .3); }
    else if (t < Lb('L08')) { ex = 'worried'; lk = t < Wd('L06', 3) ? .3 : .5; lookY = -.15; sweat = 1; }
    else if (t < Lb('L10')) { ex = 'worried'; lk = .15; lookY = -.4; }
    else { ex = 'worried'; lk = -.9; lookY = -.2; }
    Nn.draw({ expr: ex, look: lk, lookY, brow, sweat, gazeX: lk * 1.1, bob: walk > 0 ? Math.abs(Math.sin(t * 9)) * 6 : 0,
      blink: bl(29, A('L03'), Wd('L04', 2), A('L06'), A('L08'), A('L10')),
      mouth: talking('L02') || talking('L06') ? flap(env, t) : 0,
      noArmR: writing, armL: [14, 10], armR: t > Lb('L02') - .1 && t < Lb('L03') ? [22, 38] : [14, 10], lit: 1, shade: SHD, rim: RIM });
  } else Nn.hide();

  let look; const on = (a, b) => t > a - .1 && t < b - .1;
  if (t < Wd('L01', 2) - .1 || on(Wd('L03', 3), Lb('L04'))) look = { focus: f(PHOTO), coc: 8, range: .25 };
  else if (on(Wd('L08', 4), Wd('L09', 3))) look = { focus: f(PAPER), coc: 7, range: .3 };
  else if (on(Lb('L11'), Lb('L12'))) look = { focus: f(LENS), coc: 8, range: .2 };
  else if (on(Wd('L01', 2), Lb('L02')) || on(Lb('L07'), Wd('L07', 4)) || on(Lb('L10'), Wd('L10', 2))) look = { focus: f(V(1000, 1.3, -1.65)), coc: 3, range: 1.6 };
  else if (on(Lb('L02'), Lb('L03')) || on(Wd('L04', 5), Lb('L05')) || on(Lb('L06'), Lb('L07'))) look = { focus: f(V(NI.x, 1.5, NI.z)), coc: 5, range: .9 };
  else look = { focus: f(V(AY.x, 1.42, AY.z)), coc: 5, range: .9 };
  Object.assign(look, { sat: 1.1, lift: [.1, .08, .12], bloom: .5, vignette: .28, contrast: 1.05, tint: [1.03, .98, .97] });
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
