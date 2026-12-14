// Çapkın Nihat · Bölüm 19 · "El Yazısı" (2. sezon, 3. bölüm)
// İki set, bir sert kesme:
// (1) ATÖLYE akşam (x≈900, `atolye`): D18'in sorusu ilk on saniyede cevaplanır — Ayça Kaan'ı arar (telefon tezgâhta, hoparlörde, kayıtta).
//     Kaan: Derya onu aramış ama o da kaydetmiş; karısına çoktan güvenmiyor. Yeni bilgi: "O imzayı Nihat atmadı. Derya attı."
// (2) MUTFAK gece (x≈700, `mutfak`, eski ev; Nihat yok) — sert kesme L07: Ayça söze değil kanıta inanır: doğum günü kartları kutusu.
//     Sahte imzayı Derya'nın kartının yanına koyar: aynı kıvrık "A". Kutunun dibinde bir fotoğraf: Derya ile Nihat sahilde,
//     arkasında Derya'nın yazısı "İlk yıl dönümümüz". Son merak (yeni tür: nesne/ters köşe): Derya ile Nihat eskiden sevgili miydi?
// Sesler: Ayça (iç ses + L02) Vindemiatrix, Kaan Charon (yalnız telefondan; yüzü hiç gösterilmez). Nihat ve Derya görünmez.
// Zamanlar satır saatlerinden: Lb('L05') satır başı, Wd('L05', 3) satırın 4. kelimesi. İç ses satırlarında ağız oynamaz.
import * as THREE from 'three';
import { Toon, Arm3D, flap, blinkAt } from '/engine/src/toon.js';
import { CamPath, smoother } from '/engine/src/camera.js';
import { flat } from '/engine/src/paint.js';
import { LOOK as KADRO } from '/lib/kadro.js';
import { atolye, AT, mutfak, MT, V, HDR, texOf } from '/lib/ev.js';

export const NAME = 'capkin-nihat-19';
export const FPS = 30;
export let DUR = 50;
export const CUES = [];
export const LOOK = KADRO;
export const BOLUM = { no: 19, ad: 'El Yazısı', soru: "Sence Derya'nın sırrı ne: eski aşk mı, yeni plan mı?", sonraki: '20. BÖLÜM YARIN 20.00' };

const S = smoother;
const ramp = (t, a, b) => S((t - a) / (b - a));
const lerp = (a, b, k) => a + (b - a) * k;
let C, LINES, WORDS, cast = {}, sets = {}, dyn = {};
const Lb = id => LINES.find(l => l.id === id).start;
const Le = id => LINES.find(l => l.id === id).end;
const Wd = (id, n) => WORDS.filter(w => w.line === id)[n].start;
const END = 3.2;

// atölye: Ayça tezgâhın ardında, telefon önünde (hoparlörde)
const AYT = AT.ayca, TOPA = AT.top;
const PH_DESK = V(900.22, TOPA + .006, -1.28);
const AYCAM = [900.6, 1.5, 1.45], AYCAM2 = [900.55, 1.49, 1.15];
// mutfak: Ayça adanın ardında (sağda); ada üstünde kutu (solda), kart + ipotek kâğıdı (önde), fotoğraf
const AY = MT.ayca, TOP = MT.top;
const BOX = V(699.78, TOP, -.6);
const CARD = V(700.24, TOP + .004, -.52);
const LETTER = V(700.5, TOP + .006, -.5);
const PAPERS = V(700.37, TOP, -.52);
const PHOTO_IN = V(699.78, TOP + .1, -.6), PHOTO_UP = V(699.95, TOP + .2, -.58), PHOTO_AT = V(700.0, TOP + .008, -.66);
const closeCam = (p, fov = 26, dy = .42, dz = .36) => [[p.x, p.y + dy, p.z + dz], [p.x, p.y, p.z], fov];
const MCAM = [700.58, 1.5, 1.35], MCAM2 = [700.53, 1.49, 1.15];

// ---------------------------------------------------------------- kamera
function cameraPath() {
  const k = [];
  const key = (t, pos, look, fov, move = 'glide', dur = .6, extra = {}) => k.push({ t, pos, look, fov, move, dur, ...extra });
  const onA = (t, fov = 36, move = 'whip', dur = .28) => key(t, AYCAM, [AYT.x, 1.42, AYT.z], fov, move, dur, { creep: .08, drift: .02 });
  const onPh = (t, move = 'whip') => { const [p, l, fv] = closeCam(PH_DESK, 24, .4, .3); key(t, p, l, fv, move, .26, { creep: .05, drift: .01 }); };
  // ===== ATÖLYE: "Kaan oyunun içinde miydi?" Ayça telefona uzanır
  key(0, [900.45, 1.55, 1.25], [AYT.x - .12, 1.3, AYT.z + .1], 38, 'cut', 0, { creep: .1, drift: .03 });
  // "Bunu ona doğrudan sordum." -> telefon yakın: Kaan aranıyor
  onPh(Wd('L01', 5) - .05);
  // Ayça konuşur
  onA(Lb('L02') - .1);
  key(Wd('L02', 3) - .1, AYCAM2, [AYT.x, 1.43, AYT.z], 34, 'glide', 1.0, { creep: .06, drift: .02 });
  // Kaan (hoparlör): telefon yakın
  onPh(Lb('L03') - .1);
  // Ayça: "Demek Kaan da..."
  onA(Lb('L04') - .1);
  key(Wd('L04', 3) - .1, AYCAM2, [AYT.x, 1.43, AYT.z], 34, 'glide', 1.0, { creep: .06, drift: .02 });
  // Kaan: "Bir şey daha..." -> telefon; "Derya attı." -> Ayça
  onPh(Lb('L05') - .1);
  onA(Wd('L05', 7) - .12);
  // "Ben söze değil, kanıta inanırdım." yavaş yaklaşma
  key(Lb('L06') - .1, [900.58, 1.5, 1.3], [AYT.x, 1.43, AYT.z], 35, 'glide', .6, { creep: .06, drift: .02 });
  // ===== MUTFAK (sert kesme): ada, kutu, Ayça
  key(Lb('L07') - .05, [700.17, 1.75, 1.7], [700.2, 1.02, -.7], 47, 'cut', 0, { creep: .08, drift: .03 });
  // "Hepsini Derya yazmıştı." -> kart yakın
  { const [p, l, fv] = closeCam(CARD, 26, .44, .34); key(Wd('L07', 7) - .1, p, l, fv, 'whip', .28, { creep: .05, drift: .01 }); }
  // L08: ipotek kâğıdı kartın yanına; iki A kırmızı daire
  { const [p, l, fv] = closeCam(PAPERS, 36, .8, .5); key(Lb('L08') - .1, p, l, fv, 'whip', .28, { creep: .05, drift: .01 }); }
  // L09: Ayça (odaklı) -> kutudan fotoğraf
  key(Lb('L09') - .1, MCAM, [AY.x, 1.42, AY.z], 36, 'whip', .28, { creep: .08, drift: .02 });
  // L10: fotoğraf yakın (ön yüz) -> arkası
  { const [p, l, fv] = closeCam(PHOTO_AT, 34, .5, .36); key(Lb('L10') - .1, p, l, fv, 'whip', .28, { creep: .05, drift: .01 }); }
  // L11: Ayça yakın
  key(Lb('L11') - .1, MCAM, [AY.x, 1.42, AY.z], 36, 'whip', .28, { creep: .08, drift: .02 });
  key(Wd('L11', 2) - .1, MCAM2, [AY.x, 1.43, AY.z], 34, 'glide', 1.0, { creep: .06, drift: .02 });
  // son: yavaş yaklaşma
  key(Lb('L12') - .1, [700.56, 1.5, 1.25], [AY.x, 1.43, AY.z], 35, 'glide', .6, { creep: .06, drift: .02 });
  key(Le('L12') + .3, [700.52, 1.49, 1.05], [AY.x, 1.44, AY.z], 34, 'glide', 1.6, { creep: .06, drift: .02 });
  return new CamPath(k, { fps: FPS });
}

// ---------------------------------------------------------------- nesneler, ekranlar
const mmss = s => { s = Math.max(0, Math.floor(s)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
// arama ekranı: Kaan, hoparlör açık, kayıt
function callScreen(c, { sec = 0, ringing = false, pulse = 0, wave = 0, speak = 0 } = {}) {
  const g = c.getContext('2d'), w = c.width, h = c.height;
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1f2a4a'); gr.addColorStop(1, '#2a1f3a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.textAlign = 'center';
  g.fillStyle = '#5a6a9a'; g.beginPath(); g.arc(w / 2, h * .2, w * .15, 0, 6.29); g.fill();
  g.fillStyle = '#ffffff'; g.font = `800 ${w * .15}px Poppins, sans-serif`; g.fillText('K', w / 2, h * .225);
  g.font = `700 ${w * .11}px Poppins, sans-serif`; g.fillText('Kaan', w / 2, h * .36);
  g.fillStyle = '#c8d0e8'; g.font = `600 ${w * .065}px Poppins, sans-serif`; g.fillText(ringing ? 'Aranıyor…' : mmss(sec), w / 2, h * .42);
  if (!ringing) {
    g.strokeStyle = '#8ad8ff'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath();
    for (let i = 0; i < 22; i++) { const x = w * .16 + i * w * .032, a = 4 + speak * Math.abs(Math.sin(i * 1.7 + wave * 7)) * 34 * (.4 + .6 * Math.abs(Math.sin(i * .5 + wave * 3))); g.moveTo(x, h * .52 - a); g.lineTo(x, h * .52 + a); }
    g.stroke();
    g.fillStyle = `rgba(232,57,63,${.55 + .45 * Math.abs(Math.sin(pulse * 3))})`; g.beginPath(); g.arc(w * .3, h * .62, w * .025, 0, 6.29); g.fill();
    g.fillStyle = '#ff8a8a'; g.font = `700 ${w * .055}px Poppins, sans-serif`; g.fillText('KAYITTA', w * .52, h * .635);
  }
  // hoparlör (açık) + kırmızı kapatma
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(w * .3, h * .8, w * .09, 0, 6.29); g.fill();
  g.fillStyle = '#1f2a4a'; g.font = `700 ${w * .08}px Poppins, sans-serif`; g.fillText('🔊', w * .3, h * .825);
  g.fillStyle = '#e8393f'; g.beginPath(); g.arc(w * .7, h * .8, w * .09, 0, 6.29); g.fill();
  g.fillStyle = '#ffffff'; g.font = `700 ${w * .045}px Poppins, sans-serif`; g.fillText('Hoparlör', w * .3, h * .9);
}
// kıvrık "A": Derya'nın el yazısı (kartta da, sahte imzada da birebir aynı)
function loopA(g, x, y, s, col = '#2a4ab8', lw = 4) {
  g.save(); g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(x - s * .5, y + s * .5);
  g.bezierCurveTo(x - s * .2, y - s * .2, x - s * .05, y - s * .9, x + s * .08, y - s * .55);
  g.bezierCurveTo(x + s * .12, y - s * .2, x + s * .25, y + s * .3, x + s * .45, y + s * .5);
  g.moveTo(x - s * .45, y + s * .1);
  g.bezierCurveTo(x - s * .9, y - s * .25, x - s * .1, y - s * .35, x + s * .35, y + s * .02);   // kıvrık bağ çizgisi
  g.bezierCurveTo(x + s * .55, y + s * .15, x + s * .55, y - s * .25, x + s * .3, y - s * .2);
  g.stroke(); g.restore();
}
function cardTex() {
  const c = document.createElement('canvas'); c.width = 420; c.height = 560; const g = c.getContext('2d'), w = 420, h = 560;
  g.fillStyle = '#fbeef0'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#e8a0b0'; g.lineWidth = 10; g.strokeRect(14, 14, w - 28, h - 28);
  for (let i = 0; i < 14; i++) { g.fillStyle = ['#f6c44a', '#e86a8a', '#6ab8e8'][i % 3]; g.beginPath(); g.arc(40 + (i * 61) % 340, 40 + (i * 37) % 90, 6 + (i % 3) * 2, 0, 6.29); g.fill(); }
  g.textAlign = 'center'; g.fillStyle = '#c8405a'; g.font = `800 ${w * .085}px Poppins, sans-serif`; g.fillText('İyi ki doğdun', w / 2, h * .33);
  // el yazısı: "Ayça'm" (kıvrık A) + imza
  loopA(g, w * .3, h * .47, 54, '#2a4ab8', 5);
  g.fillStyle = '#2a4ab8'; g.textAlign = 'left'; g.font = `italic 600 ${w * .1}px Poppins, sans-serif`; g.fillText("yça'm!", w * .37, h * .5);
  g.fillStyle = '#5a5a8a'; for (let i = 0; i < 3; i++) g.fillRect(w * .14, h * (.58 + i * .05), w * (i === 2 ? .45 : .72), h * .008);
  g.fillStyle = '#2a4ab8'; g.font = `italic 600 ${w * .07}px Poppins, sans-serif`; g.fillText('Sevgiyle, Derya', w * .3, h * .82);
  return texOf(c);
}
function letterTex() {
  const c = document.createElement('canvas'); c.width = 420; c.height = 560; const g = c.getContext('2d'), w = 420, h = 560;
  g.fillStyle = '#f4f0f8'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#2a3a6a'; g.fillRect(0, 0, w, h * .06);
  g.fillStyle = '#2a2436'; g.textAlign = 'center'; g.font = `800 ${w * .08}px Poppins, sans-serif`; g.fillText('İPOTEK SÖZLEŞMESİ', w / 2, h * .14);
  g.font = `600 ${w * .05}px Poppins, sans-serif`; g.fillText('Lale Sokak No: 12 · Daire 5', w / 2, h * .2);
  g.fillStyle = '#9a96a8'; for (let i = 0; i < 7; i++) g.fillRect(w * .1, h * (.27 + i * .055), w * (i % 3 === 2 ? .55 : .8), h * .014);
  g.fillStyle = '#2a2436'; g.textAlign = 'left'; g.font = `500 ${w * .05}px Poppins, sans-serif`; g.fillText('Eş onayı:', w * .08, h * .72);
  loopA(g, w * .3, h * .82, 54, '#2a4ab8', 5);
  g.fillStyle = '#2a4ab8'; g.font = `italic 600 ${w * .1}px Poppins, sans-serif`; g.fillText('yça Y.', w * .37, h * .85);
  return texOf(c);
}
function makeSheet(scene, tex) {
  const g = new THREE.Group(); scene.add(g);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(.18, .24), new THREE.MeshBasicMaterial({ map: tex, color: HDR(.86, .82, .8) }));
  m.rotation.x = -Math.PI / 2; g.add(m);
  g.visible = false;
  return g;
}
// "A" harflerinin çevresinde kırmızı daire (kâğıdın yerel koordinatında)
function addRing(sheet, x, z) {
  const ring = new THREE.Mesh(new THREE.RingGeometry(.03, .037, 32), new THREE.MeshBasicMaterial({ color: HDR(1.1, .18, .2), side: THREE.DoubleSide }));
  ring.rotation.x = -Math.PI / 2; ring.position.set(x, .002, z); ring.visible = false; sheet.add(ring);
  return ring;
}
function photoFrontTex() {
  const c = document.createElement('canvas'); c.width = 480; c.height = 360; const g = c.getContext('2d');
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
  return texOf(c);
}
function photoBackTex() {
  const c = document.createElement('canvas'); c.width = 480; c.height = 360; const g = c.getContext('2d');
  g.fillStyle = '#efe6d6'; g.fillRect(0, 0, 480, 360);
  g.fillStyle = '#c8bca8'; g.font = '600 22px Poppins, sans-serif'; g.textAlign = 'center'; g.fillText('FOTO · KODAK', 240, 330);
  g.fillStyle = '#2a4ab8'; g.textAlign = 'left'; g.font = 'italic 700 44px Poppins, sans-serif'; g.fillText('İlk yıl dönümümüz', 46, 150);
  g.font = 'italic 600 36px Poppins, sans-serif'; g.fillText('— D.', 300, 220);
  g.fillStyle = '#e8394a'; g.beginPath(); const hx = 260, hy = 204, s = 14; g.moveTo(hx, hy + s * .9); g.bezierCurveTo(hx - s * 1.5, hy - s * .1, hx - s * .7, hy - s * 1.1, hx, hy - s * .35); g.bezierCurveTo(hx + s * .7, hy - s * 1.1, hx + s * 1.5, hy - s * .1, hx, hy + s * .9); g.fill();
  return texOf(c);
}
function makePhoto(scene) {
  const g = new THREE.Group(); scene.add(g);
  const front = new THREE.Mesh(new THREE.PlaneGeometry(.16, .12), new THREE.MeshBasicMaterial({ map: photoFrontTex(), color: HDR(.9, .86, .84) }));
  front.rotation.x = -Math.PI / 2; front.position.y = .001; g.add(front);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(.16, .12), new THREE.MeshBasicMaterial({ map: photoBackTex(), color: HDR(.9, .86, .84) }));
  back.rotation.x = Math.PI / 2; back.rotation.z = Math.PI; back.position.y = -.001; g.add(back);
  g.visible = false;
  return g;
}
// eski ayakkabı kutusu (kapağı yanında), içinde kart destesi
function makeBox(scene) {
  const g = new THREE.Group(); scene.add(g);
  const m = flat('#c8606a'), mi = flat('#8a3a4a');
  const W = .3, D = .22, H = .11, th = .008;
  const bot = new THREE.Mesh(new THREE.BoxGeometry(W, th, D), mi); bot.position.y = th / 2; g.add(bot);
  for (const [w, d, x, z] of [[W, th, 0, D / 2], [W, th, 0, -D / 2], [th, D, W / 2, 0], [th, D, -W / 2, 0]]) { const s = new THREE.Mesh(new THREE.BoxGeometry(w, H, d), m); s.position.set(x, H / 2, z); g.add(s); }
  for (let i = 0; i < 4; i++) { const cd = new THREE.Mesh(new THREE.BoxGeometry(.2, .012, .14), flat(['#fbeef0', '#f4e8c8', '#e8f0f8', '#f8e0e8'][i])); cd.position.set(-.02 + i * .01, .02 + i * .013, i % 2 ? .01 : -.01); cd.rotation.y = (i - 1.5) * .12; g.add(cd); }
  const lid = new THREE.Group(); const lt = new THREE.Mesh(new THREE.BoxGeometry(W + .02, th, D + .02), m); lid.add(lt);
  for (const [w, d, x, z] of [[W + .02, th, 0, D / 2 + .01], [W + .02, th, 0, -D / 2 - .01], [th, D + .02, W / 2 + .01, 0], [th, D + .02, -W / 2 - .01, 0]]) { const s = new THREE.Mesh(new THREE.BoxGeometry(w, .03, d), m); s.position.set(x, -.015, z); lid.add(s); }
  lid.position.set(-.05, .03, -.28); lid.rotation.set(.05, .3, 0); g.add(lid);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  g.visible = false;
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
  try { await document.fonts.load('500 40px Poppins'); await document.fonts.load('600 40px Poppins'); await document.fonts.load('700 40px Poppins'); await document.fonts.load('800 40px Poppins'); await document.fonts.load('italic 600 40px Poppins'); } catch (e) { /* yedek */ }
  sets.at = atolye(scene);
  sets.at.kisi.visible = false;
  sets.mt = mutfak(scene);
  sets.mt.hemi.intensity = .95;
  sets.mt.phone.visible = false; sets.mt.pglow.visible = false;
  for (const gl of sets.mt.glasses) gl.visible = false;
  cast.ayca = new Toon(LOOK.ayca, scene);
  dyn.armA = new Arm3D(scene, cast.ayca);
  dyn.ph = makePhone(scene, '#c8d4e8');
  dyn.box = makeBox(scene); dyn.box.position.copy(BOX); dyn.box.rotation.y = .12;
  dyn.card = makeSheet(scene, cardTex()); dyn.card.position.copy(CARD); dyn.card.rotation.y = .08;
  dyn.letter = makeSheet(scene, letterTex()); dyn.letter.rotation.y = -.06;
  // A harfleri: kart (w*.3, h*.47) ve ipotek (w*.3, h*.82) -> yerel (x, z)
  dyn.ringC = addRing(dyn.card, -.09 + .3 * .18 - .036, -.12 + .47 * .24);
  dyn.ringL = addRing(dyn.letter, -.09 + .3 * .18 - .036, -.12 + .82 * .24);
  dyn.ringC.position.x = -.09 + .3 * .18; dyn.ringL.position.x = -.09 + .3 * .18;
  dyn.photo = makePhoto(scene);
  dyn.cam = cameraPath();
  const cue = (t, type, extra = {}) => CUES.push({ t: +t.toFixed(3), type, ...extra });
  cue(0, 'gece', { dur: DUR - END });
  cue(Wd('L01', 4) - .1, 'whoosh'); cue(Wd('L01', 5), 'klik');
  for (const id of ['L02', 'L03', 'L04', 'L05', 'L08', 'L09', 'L10', 'L11']) cue(Lb(id) - .1, 'whoosh');
  cue(Wd('L05', 7) - .12, 'whoosh'); cue(Wd('L05', 7), 'vurgu');
  cue(Lb('L07') + .1, 'kumas');
  cue(Wd('L07', 7) - .1, 'whoosh');
  cue(Wd('L08', 3), 'kumas'); cue(Wd('L08', 6), 'vurgu');
  cue(Wd('L09', 4), 'kumas');
  cue(Wd('L10', 5), 'kumas'); cue(Wd('L10', 7), 'vurgu');
  cue(Lb('L12'), 'kalp', { dur: Le('L12') - Lb('L12') + .4 });
  cue(Le('L12') + .3, 'vurgu'); cue(DUR - END, 'son', { dur: END });
}

// ---------------------------------------------------------------- her kare
const EVE = '#d8c8e0', SH = '#d8cce4';
export function frame(t, ctx) {
  const { cam, env } = ctx;
  const cp = dyn.cam.apply(cam, t);
  const A = id => Lb(id) - 2 / FPS;
  const talking = id => t > Lb(id) - .02 && t < Le(id) + .05;
  const bl = (seed, ...sw) => blinkAt(t, seed, sw, FPS);
  const f = p => cam.position.distanceTo(p);
  const Aa = cast.ayca;
  dyn.armA.hide(); dyn.ph.g.visible = false; dyn.box.visible = false; dyn.card.visible = false; dyn.letter.visible = false; dyn.photo.visible = false;
  let look;
  if (t < Lb('L07') - .05) {
    // ================= ATÖLYE (akşam): Kaan'la hoparlörden konuşma, kayıtta
    const tint = [1, .99, 1];
    const LAMP = V(900.45, 2.25, -1.15);
    sets.at.kisi.visible = false;
    const callT = Wd('L01', 4);
    const ringing = t < Lb('L02') - .2;
    const kaanTalk = talking('L03') || talking('L05');
    dyn.ph.g.visible = true; dyn.ph.g.position.copy(PH_DESK); dyn.ph.g.rotation.set(-Math.PI / 2, 0, 0);
    callScreen(dyn.ph.c, { sec: 12 + Math.max(0, t - callT), ringing, pulse: t, wave: t, speak: kaanTalk ? Math.min(1, flap(env, t) * 1.6 + .25) : .15 });
    dyn.ph.tex.needsUpdate = true;
    // L01: Ayça telefona uzanır, "sordum"da dokunur, sonra elini çeker
    let armTo = null;
    if (t < callT + .5) { const k = ramp(t, 0, callT); const r = ramp(t, callT + .1, callT + .5);
      armTo = PH_DESK.clone().add(V(.05, .03 + .05 * (1 - k) + .12 * r, -.06 - .1 * r)); }
    Aa.show(); Aa.place(AYT.x, 0, AYT.z, cam, tint); Aa.castFrom(LAMP);
    if (armTo) dyn.armA.set(-1, armTo, { sag: .05, tint });
    {
      let ex = 'focused', lk = -.2, lid = .42, brow = .3, lookY = -.3;
      if (t < Lb('L02')) { ex = 'focused'; lk = -.3; lookY = -.35; }
      else if (t < Lb('L03')) { ex = 'focused'; lk = -.2; lookY = -.3; brow = .25; }
      else if (t < Lb('L04')) { ex = 'focused'; lk = -.25; lookY = -.35; }
      else if (t < Lb('L05')) { ex = t < Wd('L04', 3) ? 'focused' : 'smug'; lk = -.45; lookY = -.1; lid = .44; }
      else if (t < Wd('L05', 7)) { ex = 'focused'; lk = -.25; lookY = -.35; }
      else if (t < Lb('L06')) { ex = 'surprised'; lk = -.3; lookY = -.2; brow = .35; }
      else { ex = t < Wd('L06', 3) ? 'focused' : 'proud'; lk = -.45; lookY = 0; lid = .42; brow = .22; }
      Aa.draw({ expr: ex, look: lk, lookY, lid, brow, gazeX: lk * 1.1,
        blink: bl(41, A('L02'), A('L04'), Wd('L04', 3), Wd('L05', 7), A('L06'), Wd('L06', 3)),
        mouth: talking('L02') ? flap(env, t) : 0,
        noArmL: !!armTo, armL: [14, 10], armR: [14, 10], lit: 1, shade: EVE, rim: { color: '#ffc890', a: .45 } });
    }
    const onPh = (t > Wd('L01', 5) - .05 && t < Lb('L02') - .1) || (t > Lb('L03') - .1 && t < Lb('L04') - .1) || (t > Lb('L05') - .1 && t < Wd('L05', 7) - .12);
    if (onPh) look = { focus: f(PH_DESK), coc: 8, range: .2 };
    else look = { focus: f(V(AYT.x, 1.42, AYT.z)), coc: 6, range: .8 };
    Object.assign(look, { sat: 1.1, lift: [.09, .08, .12], bloom: .6, vignette: .3, contrast: 1.06, tint: [1.03, .98, .97] });
  } else {
    // ================= MUTFAK (gece, eski ev): kartlar, sahte imza, fotoğraf
    const tint = [.98, .98, 1];
    const LAMP = V(MT.lamp.x, MT.lamp.y, MT.lamp.z);
    dyn.box.visible = true;
    dyn.card.visible = true;
    // ipotek kâğıdı: L08'de Ayça'nın eliyle kartın yanına iner
    const lIn = ramp(t, Lb('L08') + .05, Wd('L08', 3));
    dyn.letter.visible = t > Lb('L08') - .1;
    dyn.letter.position.copy(LETTER).add(V(.05 * (1 - lIn), .16 * (1 - lIn), .12 * (1 - lIn)));
    const ringsOn = t > Wd('L08', 6) - .05;
    dyn.ringC.visible = ringsOn; dyn.ringL.visible = ringsOn;
    // fotoğraf: L09'da kutudan çıkar, adaya iner; L10'da "Arkasında"da ters çevrilir
    const pOut = ramp(t, Wd('L09', 3), Wd('L09', 5) + .2);
    const pDown = ramp(t, Wd('L09', 5) + .2, Le('L09') + .3);
    const flip = ramp(t, Wd('L10', 4) - .1, Wd('L10', 5) + .1);
    dyn.photo.visible = t > Wd('L09', 3) - .05;
    const pp = pOut < 1 ? PHOTO_IN.clone().lerp(PHOTO_UP, pOut) : PHOTO_UP.clone().lerp(PHOTO_AT, pDown);
    pp.y += Math.sin(flip * Math.PI) * .07;
    dyn.photo.position.copy(pp);
    dyn.photo.rotation.set(lerp(-.6, 0, Math.max(pDown, 0)) * (pOut < 1 ? 1 : 1 - pDown), .1, flip * Math.PI);
    let armTo = null;
    if (t > Lb('L08') && t < Wd('L08', 3) + .4) { const r = ramp(t, Wd('L08', 3), Wd('L08', 3) + .4); armTo = dyn.letter.position.clone().add(V(.06, .01 + .12 * r, .02 - .1 * r)); }
    else if (t > Wd('L09', 3) - .3 && t < Le('L09') + .6) armTo = dyn.photo.position.clone().add(V(.07, .015, .03));
    else if (t > Wd('L10', 4) - .3 && t < Wd('L10', 5) + .5) armTo = dyn.photo.position.clone().add(V(.08, .015, .02));
    Aa.show(); Aa.place(AY.x, 0, AY.z, cam, tint); Aa.castFrom(LAMP);
    if (armTo) dyn.armA.set(-1, armTo, { sag: .05, tint });
    {
      let ex = 'focused', lk = -.4, lid = .42, brow = .25, lookY = -.35;
      if (t < Lb('L08')) { ex = 'focused'; lk = -.5; lookY = -.4; }
      else if (t < Lb('L09')) { ex = t < Wd('L08', 6) ? 'focused' : 'smug'; lk = -.2; lookY = -.4; lid = .44; }
      else if (t < Lb('L10')) { ex = 'focused'; lk = -.6; lookY = -.35; brow = .3; }
      else if (t < Lb('L11')) { ex = t < Wd('L10', 7) ? 'focused' : 'surprised'; lk = -.4; lookY = -.4; brow = .35; }
      else if (t < Lb('L12')) { ex = 'worried'; lk = -.3; lookY = -.15; brow = .35; }
      else { ex = 'worried'; lk = -.45; lookY = -.05; brow = .35; lid = .4; }
      Aa.draw({ expr: ex, look: lk, lookY, lid, brow, gazeX: lk * 1.1,
        blink: bl(43, A('L08'), Wd('L08', 6), A('L09'), A('L10'), Wd('L10', 7), A('L11'), A('L12')),
        mouth: 0, noArmL: !!armTo, armL: [14, 10], armR: [14, 10], lit: 1, shade: SH, rim: { color: '#ffc890', a: .45 } });
    }
    const onCard = t > Wd('L07', 7) - .1 && t < Lb('L08') - .1;
    const onPapers = t > Lb('L08') - .1 && t < Lb('L09') - .1;
    const onPhoto = t > Lb('L10') - .1 && t < Lb('L11') - .1;
    if (onCard) look = { focus: f(CARD), coc: 8, range: .2 };
    else if (onPapers) look = { focus: f(PAPERS), coc: 7, range: .3 };
    else if (onPhoto) look = { focus: f(PHOTO_AT), coc: 8, range: .2 };
    else if (t < Wd('L07', 7)) look = { focus: f(V(700.2, 1.1, -.8)), coc: 3, range: 1.6 };
    else look = { focus: f(V(AY.x, 1.42, AY.z)), coc: 6, range: .8 };
    Object.assign(look, { sat: 1.1, lift: [.09, .08, .12], bloom: .55, vignette: .32, contrast: 1.06, tint: [1.02, .99, .98] });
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
