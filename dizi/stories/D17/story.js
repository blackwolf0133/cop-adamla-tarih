// Çapkın Nihat · Bölüm 17 · "Gerçek Kaan" (2. sezon, 1. bölüm)
// Tek set: ATÖLYE akşam (x≈900, `atolye`). Sert kesme yok; kamera Ayça, buzlu cam kapı, tezgâhtaki kâğıtlar ve telefon arasında whip'le gezer.
// D16 köprüsü ilk on saniyede: Ayça kapıyı açmaz, önce ses kaydını başlatır, getirileni kapının altından ister. Siluet bir zarf iter.
// Zarfta evin ipotek kâğıdı; altında Ayça'nın (sahte) imzası. Ayça kira sözleşmesindeki gerçek imzasıyla karşılaştırır, fotoğrafını
// avukatı Leyla Hanım'a yollar. Kapıdaki adam: "Ben Kaan." — gerçek Kaan, Derya'nın kocası; zarfı ona Derya vermiş.
// Sesler: Ayça (iç ses + L02, L08) Vindemiatrix, Kaan Charon (yüzü hiç gösterilmez: yalnız camın ardında siluet).
// Zamanlar satır saatlerinden: Lb('L05') satır başı, Wd('L05', 3) satırın 4. kelimesi. İç ses satırlarında ağız oynamaz.
import * as THREE from 'three';
import { Toon, Arm3D, flap, blinkAt } from '/engine/src/toon.js';
import { CamPath, smoother } from '/engine/src/camera.js';
import { flat } from '/engine/src/paint.js';
import { LOOK as KADRO } from '/lib/kadro.js';
import { atolye, AT, V, HDR, texOf } from '/lib/ev.js';

export const NAME = 'capkin-nihat-17';
export const FPS = 30;
export let DUR = 50;
export const CUES = [];
export const LOOK = KADRO;
export const BOLUM = { no: 17, ad: 'Gerçek Kaan', soru: "Sence Derya'nın amacı ne: yardım mı, tuzak mı?", sonraki: '18. BÖLÜM YARIN 20.00' };

const S = smoother;
const ramp = (t, a, b) => S((t - a) / (b - a));
let C, LINES, WORDS, cast = {}, sets = {}, dyn = {};
const Lb = id => LINES.find(l => l.id === id).start;
const Le = id => LINES.find(l => l.id === id).end;
const Wd = (id, n) => WORDS.filter(w => w.line === id)[n].start;
const END = 3.2;

const AY = AT.ayca, TOP = AT.top;
const DOOR = AT.door;
// tezgâhın üstü: telefon (Ayça'nın önünde, solda), ipotek kâğıdı ve kira sözleşmesi yan yana (önde)
const PH_DESK = V(900.22, TOP + .006, -1.28);
const LETTER = V(900.3, TOP + .004, -.9);
const CONTRACT = V(900.52, TOP + .006, -.88);
const PAPERS = V(900.41, TOP, -.9);
// kapının altından içeri kayan zarf
const ENV0 = V(DOOR.x, .006, DOOR.z - .05), ENV1 = V(DOOR.x + .05, .006, DOOR.z + .42);
const closeCam = (p, fov = 26, dy = .42, dz = .36) => [[p.x, p.y + dy, p.z + dz], [p.x, p.y, p.z], fov];
const AYCAM = [900.6, 1.5, 1.45], AYCAM2 = [900.55, 1.49, 1.15];
const DOORCAM = [898.75, 1.45, .9];

// ---------------------------------------------------------------- kamera
function cameraPath() {
  const k = [];
  const key = (t, pos, look, fov, move = 'glide', dur = .6, extra = {}) => k.push({ t, pos, look, fov, move, dur, ...extra });
  const onA = (t, fov = 36, move = 'whip', dur = .28) => key(t, AYCAM, [AY.x, 1.42, AY.z], fov, move, dur, { creep: .08, drift: .02 });
  // "Kapıyı açmadım." Ayça telefona uzanır, gözü kapıda
  key(0, [900.45, 1.55, 1.25], [AY.x - .12, 1.3, AY.z + .1], 38, 'cut', 0, { creep: .1, drift: .03 });
  // "açmadım" -> buzlu camda siluet
  key(Wd('L01', 1) - .1, DOORCAM, [DOOR.x, 1.3, DOOR.z], 38, 'whip', .28, { creep: .06, drift: .02 });
  // "Önce telefonumda kaydı başlattım." -> masadaki telefon yakın
  { const [p, l, fv] = closeCam(PH_DESK, 24, .4, .3); key(Wd('L01', 2) - .1, p, l, fv, 'whip', .26, { creep: .05, drift: .01 }); }
  // Ayça konuşur
  onA(Lb('L02') - .1);
  key(Wd('L02', 3) - .1, AYCAM2, [AY.x, 1.43, AY.z], 34, 'glide', 1.0, { creep: .06, drift: .02 });
  // kapı: siluet eğilir, zarf içeri kayar (yer görünsün)
  key(Lb('L03') - .1, [898.8, 1.4, .7], [DOOR.x, .85, DOOR.z + .1], 40, 'whip', .3, { creep: .06, drift: .02 });
  // ipotek kâğıdı (üstten)
  { const [p, l, fv] = closeCam(LETTER, 26, .46, .32); key(Lb('L04') - .1, p, l, fv, 'whip', .28, { creep: .05, drift: .01 }); }
  // Ayça: "Altında benim imzam vardı."
  onA(Lb('L05') - .1);
  key(Wd('L05', 4) - .1, AYCAM2, [AY.x, 1.43, AY.z], 34, 'glide', 1.0, { creep: .06, drift: .02 });
  // iki kâğıt yan yana
  { const [p, l, fv] = closeCam(PAPERS, 40, .95, .6); key(Lb('L06') - .1, p, l, fv, 'whip', .28, { creep: .05, drift: .01 }); }
  // elde telefon: avukata gönderildi
  { const [p, l, fv] = closeCam(PH_DESK, 24, .4, .3); key(Lb('L07') - .1, p, l, fv, 'whip', .28, { creep: .05, drift: .01 }); }
  // Ayça: "Bunu bana neden getirdiniz?"
  onA(Lb('L08') - .1);
  // kapı: "Çünkü benim adımı da kullandı. Ben Kaan."
  key(Lb('L09') - .1, DOORCAM, [DOOR.x, 1.32, DOOR.z], 38, 'whip', .3, { creep: .06, drift: .02 });
  key(Wd('L09', 5) - .1, [898.7, 1.44, .45], [DOOR.x, 1.36, DOOR.z], 34, 'glide', .9, { creep: .06, drift: .02 });
  // Ayça: "Telefondaki Kaan, Selin çıkmıştı."
  onA(Lb('L10') - .1);
  key(Wd('L10', 4) - .1, AYCAM2, [AY.x, 1.43, AY.z], 34, 'glide', 1.0, { creep: .06, drift: .02 });
  // kapı: "Bu zarfı bana karım verdi."
  key(Lb('L11') - .1, DOORCAM, [DOOR.x, 1.32, DOOR.z], 37, 'whip', .3, { creep: .06, drift: .02 });
  // "Derya." -> Ayça (şaşkın)
  onA(Wd('L11', 5) - .12);
  // son: Ayça'ya yavaş yaklaşma
  key(Lb('L12') - .1, [900.6, 1.5, 1.35], [AY.x, 1.43, AY.z], 35, 'glide', .6, { creep: .06, drift: .02 });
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
// avukata gönderilen fotoğraf (sohbet ekranı)
function chatScreen(c, { sent = 0 } = {}) {
  const g = c.getContext('2d'), w = c.width, h = c.height;
  g.fillStyle = '#ece6f2'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#2a3a5a'; g.fillRect(0, 0, w, h * .14);
  g.fillStyle = '#e8c46a'; g.beginPath(); g.arc(w * .14, h * .07, w * .07, 0, 6.29); g.fill();
  g.fillStyle = '#2a3a5a'; g.textAlign = 'center'; g.font = `800 ${w * .07}px Poppins, sans-serif`; g.fillText('⚖', w * .14, h * .087);
  g.textAlign = 'left'; g.fillStyle = '#ffffff'; g.font = `700 ${w * .068}px Poppins, sans-serif`; g.fillText('Av. Leyla Aksoy', w * .25, h * .08);
  g.fillStyle = '#c8d0e8'; g.font = `500 ${w * .045}px Poppins, sans-serif`; g.fillText('çevrimiçi', w * .25, h * .115);
  // gönderilen fotoğraf: iki kâğıt, iki imza
  const bx = w * .2, by = h * .2, bw = w * .74, bh = h * .44;
  g.fillStyle = '#d8f0c8'; g.beginPath(); g.roundRect(bx, by, bw, bh + h * .1, w * .04); g.fill();
  g.fillStyle = '#5a4a5a'; g.fillRect(bx + w * .03, by + w * .03, bw - w * .06, bh - w * .03);
  for (const [dx, col] of [[0, '#f8f4ec'], [.5, '#f4f0f8']]) {
    const px = bx + w * .06 + dx * (bw - w * .12), pw = (bw - w * .12) * .46;
    g.fillStyle = col; g.fillRect(px, by + h * .04, pw, bh * .8);
    g.fillStyle = '#b0acbc'; for (let i = 0; i < 5; i++) g.fillRect(px + pw * .1, by + h * (.07 + i * .035), pw * .8, h * .008);
    g.strokeStyle = '#2a4ab8'; g.lineWidth = 4; g.beginPath();
    for (let i = 0; i <= 10; i++) g.lineTo(px + pw * (.15 + i * .07), by + bh * .66 + (dx ? Math.sin(i * 1.3) : (i % 2 ? -1 : 1)) * h * .012);
    g.stroke();
    g.strokeStyle = '#e8393f'; g.lineWidth = 4; g.beginPath(); g.ellipse(px + pw * .5, by + bh * .66, pw * .48, h * .035, 0, 0, 6.29); g.stroke();
  }
  g.fillStyle = '#1a1630'; g.font = `600 ${w * .05}px Poppins, sans-serif`; g.fillText('İmzalar aynı değil.', bx + w * .04, by + bh + h * .045);
  g.textAlign = 'right'; g.fillStyle = sent ? '#3a8ad8' : '#8a86a0'; g.font = `700 ${w * .045}px Poppins, sans-serif`;
  g.fillText(sent ? '19.44 ✓✓' : '19.44 ✓', bx + bw - w * .03, by + bh + h * .085);
  g.textAlign = 'center'; g.fillStyle = sent ? '#2a7a4a' : '#8a86a0'; g.font = `700 ${w * .06}px Poppins, sans-serif`;
  g.fillText(sent ? 'Gönderildi ✓' : 'Gönderiliyor…', w / 2, h * .8);
}
function paperTex(kind) {
  const c = document.createElement('canvas'); c.width = 420; c.height = 560; const g = c.getContext('2d'), w = 420, h = 560;
  g.fillStyle = kind === 'ipotek' ? '#f4f0f8' : '#f8f4ec'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#2a2436'; g.textAlign = 'center';
  if (kind === 'ipotek') {
    g.fillStyle = '#2a3a6a'; g.fillRect(0, 0, w, h * .06);
    g.fillStyle = '#2a2436'; g.font = `800 ${w * .08}px Poppins, sans-serif`; g.fillText('İPOTEK SÖZLEŞMESİ', w / 2, h * .14);
    g.font = `600 ${w * .05}px Poppins, sans-serif`; g.fillText('Lale Sokak No: 12 · Daire 5', w / 2, h * .2);
  } else {
    g.font = `800 ${w * .085}px Poppins, sans-serif`; g.fillText('KİRA SÖZLEŞMESİ', w / 2, h * .12);
    g.font = `600 ${w * .055}px Poppins, sans-serif`; g.fillText('Dükkân · Çiçek Sokak No: 4', w / 2, h * .19);
  }
  g.fillStyle = '#9a96a8'; for (let i = 0; i < 8; i++) g.fillRect(w * .1, h * (.27 + i * .055), w * (i % 3 === 2 ? .55 : .8), h * .014);
  g.fillStyle = '#2a2436'; g.textAlign = 'left'; g.font = `500 ${w * .05}px Poppins, sans-serif`;
  g.fillText(kind === 'ipotek' ? 'Eş onayı:' : 'Kiracı:', w * .08, h * .82);
  g.strokeStyle = '#2a4ab8'; g.lineWidth = 4; g.beginPath(); g.moveTo(w * .38, h * .83);
  if (kind === 'ipotek') for (let i = 0; i <= 12; i++) g.lineTo(w * (.38 + i * .04), h * (.81 + (i % 2 ? -.025 : .02)));   // köşeli, acemi imza
  else for (let i = 0; i <= 20; i++) g.lineTo(w * (.38 + i * .024), h * (.81 + Math.sin(i * 1.3) * .02));                // Ayça'nın yuvarlak imzası
  g.stroke();
  g.fillStyle = '#2a4ab8'; g.font = `600 ${w * .05}px Poppins, sans-serif`; g.fillText(kind === 'ipotek' ? 'Ayça Y.' : 'Ayça', w * .47, h * .9);
  return texOf(c);
}
function makePaper(scene, kind) {
  const g = new THREE.Group(); scene.add(g);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(.18, .24), new THREE.MeshBasicMaterial({ map: paperTex(kind), color: HDR(.86, .82, .78) }));
  m.rotation.x = -Math.PI / 2; g.add(m);
  // imza çevresinde kırmızı daire (başta gizli)
  const ring = new THREE.Mesh(new THREE.RingGeometry(.044, .052, 32), new THREE.MeshBasicMaterial({ color: HDR(1.1, .18, .2), side: THREE.DoubleSide }));
  ring.rotation.x = -Math.PI / 2; ring.scale.set(1.25, .55, 1); ring.position.set(.03, .002, .08); ring.visible = false; g.add(ring);
  g.visible = false;
  return { g, ring };
}
function makeEnvelope(scene) {
  const c = document.createElement('canvas'); c.width = 300; c.height = 200; const g = c.getContext('2d');
  g.fillStyle = '#f2ece0'; g.fillRect(0, 0, 300, 200);
  g.strokeStyle = '#c8bca8'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 0); g.lineTo(150, 110); g.lineTo(300, 0); g.stroke();
  g.fillStyle = '#2a3a6a'; g.fillRect(20, 150, 90, 26); g.fillStyle = '#ffffff'; g.font = '700 18px Poppins, sans-serif'; g.fillText('BANKA', 30, 170);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(.3, .2), new THREE.MeshBasicMaterial({ map: texOf(c), color: HDR(.9, .88, .9) }));
  m.rotation.x = -Math.PI / 2; m.visible = false; scene.add(m);
  return m;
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
  // siluet daha okunur olsun: buzlu cam biraz daha şeffaf, siluet daha koyu
  sets.at.glass.material.opacity = .38; sets.at.glass.material.emissive.set('#2a3460');
  sets.at.kisi.traverse(o => { if (o.isMesh) o.material.color = HDR(.07, .06, .14); });
  cast.ayca = new Toon(LOOK.ayca, scene);
  dyn.armA = new Arm3D(scene, cast.ayca);
  dyn.letter = makePaper(scene, 'ipotek');
  dyn.contract = makePaper(scene, 'kira');
  dyn.env = makeEnvelope(scene);
  dyn.ph = makePhone(scene, '#c8d4e8'); dyn.phMode = '';
  dyn.cam = cameraPath();
  const cue = (t, type, extra = {}) => CUES.push({ t: +t.toFixed(3), type, ...extra });
  cue(0, 'gece', { dur: DUR - END });
  cue(Wd('L01', 1) - .1, 'whoosh'); cue(Wd('L01', 2) - .1, 'whoosh'); cue(Wd('L01', 4), 'klik');
  for (const id of ['L02', 'L03', 'L04', 'L05', 'L06', 'L07', 'L08', 'L09', 'L10', 'L11']) cue(Lb(id) - .1, 'whoosh');
  cue(Wd('L03', 2), 'kumas');
  cue(Wd('L06', 4), 'vurgu');
  cue(Wd('L07', 0) + .2, 'klik');
  cue(Wd('L09', 5), 'vurgu');
  cue(Wd('L11', 5) - .12, 'whoosh'); cue(Wd('L11', 5), 'vurgu');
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
  const Aa = cast.ayca, St = sets.at;
  const tint = [1, .99, 1];
  const LAMP = V(900.45, 2.25, -1.15);
  dyn.armA.hide();

  // siluet: bölüm boyunca camın ardında; L03'te eğilip zarfı iter
  St.kisi.visible = true;
  const crouch = ramp(t, Lb('L03') + .1, Wd('L03', 2)) * (1 - ramp(t, Le('L03') + .2, Le('L03') + .8));
  St.kisi.position.set(DOOR.x + Math.sin(t * 1.3) * .015, -.32 * crouch, DOOR.z - .25);

  // zarf: L03'te kapının altından içeri kayar, L04'te yerden kalkmış (Ayça'nın tezgâhında)
  dyn.env.visible = t > Lb('L03') && t < Lb('L04') - .05;
  if (dyn.env.visible) { const k = ramp(t, Wd('L03', 2) - .1, Wd('L03', 4)); dyn.env.position.copy(ENV0.clone().lerp(ENV1, k)); dyn.env.rotation.z = .25 * k; }

  // kâğıtlar: ipotek L04'ten itibaren tezgâhta; kira sözleşmesi L06'da yukarıdan yanına iner
  dyn.letter.g.visible = t > Lb('L04') - .12;
  dyn.letter.g.position.copy(LETTER); dyn.letter.g.rotation.y = .08;
  const cIn = ramp(t, Lb('L06') + .05, Wd('L06', 3));
  dyn.contract.g.visible = t > Lb('L06');
  dyn.contract.g.position.copy(CONTRACT).add(V(.06 * (1 - cIn), .14 * (1 - cIn), .1 * (1 - cIn))); dyn.contract.g.rotation.y = -.1;
  const ringsOn = t > Wd('L06', 4) - .05;
  dyn.letter.ring.visible = ringsOn; dyn.contract.ring.visible = ringsOn;

  // telefon: L01-L06 tezgâhta (kayıt), L07'de Ayça'nın elinde (fotoğraf, avukat)
  const recSec = Math.max(0, t - Wd('L01', 4));
  let armTo = null;
  const phChat = t > Lb('L07') - .3;
  dyn.ph.g.visible = true;
  dyn.ph.g.position.copy(PH_DESK); dyn.ph.g.rotation.set(-Math.PI / 2, 0, 0);
  if (phChat) {
    const mode = t > Wd('L07', 4) ? 'sent' : 'send';
    if (mode !== dyn.phMode) { chatScreen(dyn.ph.c, { sent: mode === 'sent' }); dyn.ph.tex.needsUpdate = true; dyn.phMode = mode; }
    // L07 başında Ayça telefona dokunur (fotoğraf + gönder)
    if (t < Wd('L07', 4) + .4) { const r = ramp(t, Wd('L07', 4), Wd('L07', 4) + .4); armTo = PH_DESK.clone().add(V(.05, .03 + .12 * r, -.06 - .1 * r)); }
  } else {
    recScreen(dyn.ph.c, { sec: recSec, pulse: t, wave: t }); dyn.ph.tex.needsUpdate = true; dyn.phMode = 'rec';
    // L01: Ayça telefona uzanır, "başlattım"da dokunur, sonra elini çeker
    if (t < Wd('L01', 4) + .5) { const k = ramp(t, 0, Wd('L01', 4)); const r = ramp(t, Wd('L01', 4) + .1, Wd('L01', 4) + .5);
      armTo = PH_DESK.clone().add(V(.05, .03 + .05 * (1 - k) + .12 * r, -.06 - .1 * r)); }
  }

  Aa.show(); Aa.place(AY.x, 0, AY.z, cam, tint); Aa.castFrom(LAMP);
  if (armTo) dyn.armA.set(-1, armTo, { sag: .05, tint });
  {
    let ex = 'focused', lk = -.6, lid = .42, brow = .3, lookY = 0;
    if (t < Lb('L02')) { ex = 'focused'; lk = -.7; lookY = -.1; }
    else if (t < Lb('L04')) { ex = 'focused'; lk = -.8; brow = .25; }
    else if (t < Lb('L05')) { ex = 'focused'; lk = -.2; lookY = -.4; }
    else if (t < Wd('L05', 4)) { ex = 'worried'; lk = -.2; lookY = -.3; brow = .35; }
    else if (t < Lb('L06')) { ex = 'focused'; lk = -.3; lookY = -.2; }
    else if (t < Lb('L08')) { ex = 'focused'; lk = -.2; lookY = -.35; }
    else if (t < Lb('L10')) { ex = 'focused'; lk = -.8; brow = .25; }
    else if (t < Lb('L11')) { ex = 'focused'; lk = -.6; lid = .44; brow = .3; }
    else if (t < Wd('L11', 5)) { ex = 'focused'; lk = -.8; }
    else if (t < Lb('L12')) { ex = 'surprised'; lk = -.75; brow = .35; }
    else { ex = 'worried'; lk = -.55; lookY = -.1; brow = .35; }
    Aa.draw({ expr: ex, look: lk, lookY, lid, brow, gazeX: lk * 1.1,
      blink: bl(31, A('L02'), A('L04'), Wd('L05', 4), A('L08'), A('L10'), Wd('L11', 5), A('L12')),
      mouth: talking('L02') || talking('L08') ? flap(env, t) : 0,
      noArmL: !!armTo, armL: [14, 10], armR: [14, 10], lit: 1, shade: EVE, rim: { color: '#ffc890', a: .45 } });
  }

  let look;
  const onDoor = (t > Wd('L01', 1) - .1 && t < Wd('L01', 2) - .1) || (t > Lb('L03') - .1 && t < Lb('L04') - .1)
    || (t > Lb('L09') - .1 && t < Lb('L10') - .1) || (t > Lb('L11') - .1 && t < Wd('L11', 5) - .12);
  const onDesk = t > Wd('L01', 2) - .1 && t < Lb('L02') - .1;
  const onLetter = t > Lb('L04') - .1 && t < Lb('L05') - .1;
  const onPapers = t > Lb('L06') - .1 && t < Lb('L07') - .1;
  const onHeld = t > Lb('L07') - .1 && t < Lb('L08') - .1;  // tezgâhtaki telefon
  if (onDoor) look = { focus: f(V(DOOR.x, 1.2, DOOR.z)), coc: 5, range: .9 };
  else if (onDesk) look = { focus: f(PH_DESK), coc: 8, range: .2 };
  else if (onLetter) look = { focus: f(LETTER), coc: 8, range: .2 };
  else if (onPapers) look = { focus: f(PAPERS), coc: 7, range: .3 };
  else if (onHeld) look = { focus: f(PH_DESK), coc: 8, range: .2 };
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
