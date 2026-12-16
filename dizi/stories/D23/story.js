// Çapkın Nihat · Bölüm 23 · "Son Sayfa" (DİZİ FİNALİ)
// Setler: ATÖLYE (x≈900, `atolye`, akşam) → sert kesme L13 → YATAK ODASI (x≈0, `yatakOdasi`, gece; düğün fotoğrafı yok, Ayça tek başına).
// D22'nin sorusu ilk cümlede açılır ("son sözüm iki kelimeydi"), L11'de kapanır: "Afiyet olsun."
// Kapanan ipler: Derya tutuklandı, Selin ve Kaan tanık, ipotek iptal, boşanma. Halkalar: "Kapıyı açmadım" (D17) → "Bu kez açtım";
// iki tiramisu (D05) → tek kişilik paket; "Gece iki on dört, telefon titredi" (D01) → "Bakmadım". Açık soru bırakılmaz.
// Sesler: Ayça (iç ses + L09, L11) Vindemiatrix, Nihat Algenib (L06, L08). Müşteriler konuşmaz.
import * as THREE from 'three';
import { Toon, Arm3D, flap, blinkAt } from '/engine/src/toon.js';
import { CamPath, smoother } from '/engine/src/camera.js';
import { flat } from '/engine/src/paint.js';
import { LOOK as KADRO } from '/lib/kadro.js';
import { atolye, AT, yatakOdasi, YO, phoneScreen, clockFace, V, HDR, texOf } from '/lib/ev.js';

export const NAME = 'capkin-nihat-23';
export const FPS = 30;
export let DUR = 50;
export const CUES = [];
export const LOOK = KADRO;
export const BOLUM = { no: 23, ad: 'Final', soru: 'Sence hangisi doğruydu: Şans mı, afiyet olsun mu?', sonraki: 'FİNAL · YENİ DİZİ ÇOK YAKINDA' };

const S = smoother;
const ramp = (t, a, b) => S((t - a) / (b - a));
const lerp = (a, b, k) => a + (b - a) * k;
let C, LINES, WORDS, cast = {}, sets = {}, dyn = {};
const Lb = id => LINES.find(l => l.id === id).start;
const Le = id => LINES.find(l => l.id === id).end;
const Wd = (id, n) => WORDS.filter(w => w.line === id)[n].start;
const END = 3.6;

const AY = AT.ayca, TOP = AT.top, DOOR = AT.door;
const NI = V(901.3, 0, -.4);
const NEWS = V(901.14, TOP + .006, -.95), DOC1 = V(901.08, TOP + .008, -.93), DOC2 = V(901.3, TOP + .01, -.9);
const PLA = V(900.98, TOP, -.95), PLB = V(901.16, TOP, -.83);
const closeCam = (p, fov = 26, dy = .42, dz = .36) => [[p.x, p.y + dy, p.z + dz], [p.x, p.y, p.z], fov];
const ACAM = [900.6, 1.5, 1.45], ACAM2 = [900.55, 1.49, 1.15], AL = [AY.x, 1.42, AY.z];
const NCAM = [NI.x + .13, 1.62, NI.z + 2.4], NCAM2 = [NI.x + .1, 1.6, NI.z + 2.15], NL = [NI.x, 1.5, NI.z];
const WIDE = [901.07, 1.68, 2.8], WIDEL = [901.04, 1.24, -1.05];
const bedT = () => Lb('L13') - .15;

// ---------------------------------------------------------------- kamera
function cameraPath() {
  const k = [];
  const key = (t, pos, look, fov, move = 'glide', dur = .6, extra = {}) => k.push({ t, pos, look, fov, move, dur, ...extra });
  const hold = { creep: .07, drift: .02 }, cl = { creep: .05, drift: .01 };
  const on = (t, cam, l, fov = 36, move = 'whip', dur = .28) => key(t, cam, l, fov, move, dur, hold);
  const close = (t, p, fov, dy, dz, move = 'whip', dur = .28) => { const [a, b, f] = closeCam(p, fov, dy, dz); key(t, a, b, f, move, dur, cl); };
  // kanca: Nihat'ın yalvaran yüzü -> "iki kelimeydi" Ayça -> "önce mahkeme" gazete
  on(0, NCAM, NL, 37, 'cut', 0);
  on(Wd('L01', 3) - .1, ACAM, AL);
  close(Wd('L01', 5) - .1, V(NEWS.x, NEWS.y, NEWS.z + .07), 56, .64, .34);
  // gazetenin üç karesi: Selin, Kaan, Derya
  const P = dx => V(NEWS.x + dx, NEWS.y, NEWS.z + .115);
  close(Lb('L02') - .05, P(-.165), 29, .5, .3, 'glide', .5); close(Wd('L02', 3) - .1, P(0), 29, .5, .3); close(Wd('L02', 6) - .1, P(.165), 29, .5, .3);
  // belgeler: ipotek İPTAL, boşanma
  close(Lb('L03') - .1, V(DOC1.x, DOC1.y, DOC1.z + .03), 41, .5, .36); close(Wd('L03', 4) + .05, V(DOC2.x - .01, DOC2.y, DOC2.z + .03), 41, .5, .36, 'glide', .4);
  // dolu atölye
  key(Lb('L04') - .1, [900.5, 1.75, 3.3], [900.5, 1.2, -1.2], 50, 'cut', 0, { creep: .14, drift: .03 });
  on(Wd('L04', 4) - .1, ACAM, AL, 38);
  // kapı
  key(Lb('L05') - .1, [898.75, 1.45, .9], [DOOR.x, 1.3, -2.6], 38, 'whip', .3, cl);
  on(Wd('L05', 4) - .1, ACAM, AL);
  on(Lb('L06') - .1, NCAM, NL, 37); on(Wd('L06', 4) - .1, NCAM2, NL, 36, 'glide', .9);
  on(Lb('L07') - .1, ACAM, AL); on(Wd('L07', 3) - .1, ACAM2, AL, 34, 'glide', .9);
  on(Lb('L08') - .1, NCAM2, NL, 36);
  key(Lb('L09') - .1, WIDE, WIDEL, 42, 'whip', .3, hold); on(Wd('L09', 2) - .1, ACAM2, AL, 35);
  close(Lb('L10') - .1, V(PLB.x - .01, TOP + .01, PLB.z + .03), 46, .4, .46); close(Wd('L10', 5) - .1, V(PLB.x, TOP + .03, PLB.z + .02), 42, .34, .48, 'glide', .5);
  on(Lb('L11') - .1, ACAM2, AL, 34);
  // Nihat çıkar, kapı kapanır
  key(Lb('L12') - .1, [900.25, 1.6, 3.0], [900.15, 1.25, -1.1], 45, 'whip', .3, hold);
  key(Wd('L12', 2) - .1, [898.75, 1.45, .7], [DOOR.x, 1.32, DOOR.z], 37, 'whip', .3, cl);
  // YATAK ODASI: saat -> telefon -> Ayça
  key(bedT(), [YO.clock.x + .2, .74, YO.clock.z + .55], [YO.clock.x - .02, .6, YO.clock.z], 30, 'cut', 0, { creep: .2, drift: .02 });
  key(Wd('L13', 4) - .1, [YO.phone.x + .18, .8, YO.phone.z + .52], [YO.phone.x, .57, YO.phone.z], 31, 'whip', .28, { creep: .15, drift: .02 });
  key(Wd('L13', 6) - .1, [.62, 1.34, .2], [.47, .98, YO.pillowZ], 37, 'whip', .3, { creep: .08, drift: .02 });
  key(Lb('L14') - .1, [.3, 1.5, 1.35], [.28, 1.0, -1.95], 43, 'glide', 1.4, { creep: .08, drift: .02 });
  key(Le('L14') + .1, [.5, 1.34, .55], [.45, 1.0, -2.0], 37, 'glide', 2.2, { creep: .06, drift: .01 });
  return new CamPath(k, { fps: FPS });
}

// ---------------------------------------------------------------- nesneler
const INK = '#2a1a2c';
function kafa(g, x, y, r, o) {                                             // küçük yumurta kafa çizimi (gazete fotoğrafları)
  g.save(); g.translate(x, y); g.strokeStyle = INK; g.lineWidth = 7;
  g.fillStyle = o.cloth; g.beginPath(); g.roundRect(-r * .82, r * .72, r * 1.64, r * 3, 34); g.fill(); g.stroke();
  if (o.hair) { g.fillStyle = o.hair; g.beginPath(); g.ellipse(0, r * .02, r * 1.2, r * 1.2, 0, 0, 6.29); g.fill(); g.stroke(); }
  g.fillStyle = o.sil ? o.cloth : '#fff'; g.beginPath(); g.ellipse(0, r * .08, r, r * .93, 0, 0, 6.29); g.fill(); g.stroke();
  if (!o.sil) { g.fillStyle = INK; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * r * .32, 0, r * .13, 0, Math.PI); g.fill(); g.lineWidth = 6; g.beginPath(); g.moveTo(s * r * .16, -r * (o.kiz ? .12 : .24)); g.lineTo(s * r * .5, -r * (o.kiz ? .3 : .26)); g.stroke(); } g.beginPath(); if (o.kiz) g.arc(0, r * .55, r * .2, Math.PI + .3, -.3); else { g.moveTo(-r * .16, r * .42); g.lineTo(r * .16, r * .42); } g.stroke(); }
  g.restore();
}
function newsTex() {
  const c = document.createElement('canvas'); c.width = 1560; c.height = 1080; const g = c.getContext('2d'); g.fillStyle = '#f2ead8'; g.fillRect(0, 0, 1560, 1080);
  g.fillStyle = INK; g.textAlign = 'center'; g.font = '800 112px Poppins, sans-serif'; g.fillText('SAHTE İMZA DAVASI', 780, 130); g.fillRect(50, 165, 1460, 8); g.font = '700 50px Poppins, sans-serif'; g.fillText('Depodaki sır mahkemede çözüldü', 780, 236); g.fillRect(50, 265, 1460, 4);
  const pan = (x, bg, t1, t2, draw) => { g.save(); g.fillStyle = bg; g.fillRect(x, 300, 450, 500); g.beginPath(); g.rect(x, 300, 450, 500); g.clip(); draw(x + 225); g.restore(); g.strokeStyle = INK; g.lineWidth = 8; g.strokeRect(x, 300, 450, 500); g.fillStyle = INK; g.font = '800 60px Poppins, sans-serif'; g.fillText(t1, x + 225, 872); g.font = '700 42px Poppins, sans-serif'; g.fillStyle = '#b8323a'; g.fillText(t2, x + 225, 930); };
  pan(55, '#e8b8a0', 'SELİN', 'Tanık oldu', x => kafa(g, x, 490, 118, { cloth: '#c8303a', hair: '#e8c25a' }));
  pan(555, '#a8b8d8', 'KAAN', 'Kayıtları verdi', x => { kafa(g, x, 500, 112, { cloth: '#3c4468', sil: 1 }); g.fillStyle = '#f2ead8'; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.roundRect(x + 40, 640, 150, 100, 14); g.fill(); g.stroke(); g.fillStyle = '#e8393f'; g.beginPath(); g.arc(x + 72, 690, 14, 0, 6.29); g.fill(); g.fillStyle = INK; g.font = '800 36px Poppins, sans-serif'; g.fillText('KAYIT', x + 132, 704); });
  pan(1055, '#8a8a9c', 'DERYA', 'Tutuklandı', x => { kafa(g, x, 490, 118, { cloth: '#e0b23a', hair: '#1a1418', kiz: 1 }); g.fillStyle = '#4a4e64'; g.strokeStyle = INK; g.lineWidth = 4; for (let i = 0; i < 5; i++) { g.beginPath(); g.rect(x - 196 + i * 92, 290, 22, 520); g.fill(); g.stroke(); } });
  g.fillStyle = '#b8b0a0'; for (const x of [55, 555, 1055]) for (let i = 0; i < 3; i++) g.fillRect(x, 962 + i * 34, i === 2 ? 280 : 450, 12);
  return texOf(c);
}
// resmî belge: başlık + satırlar; `k` 0..1 damga iner
function docDraw(c, o, k) {
  const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#f8f4ec'; g.fillRect(0, 0, 630, 840); g.fillStyle = INK; g.textAlign = 'center'; g.font = '800 62px Poppins, sans-serif'; o.b.forEach((s, i) => g.fillText(s, 315, 105 + i * 70)); g.fillRect(190, 200, 250, 6);
  g.fillStyle = '#a09cac'; for (let i = 0; i < 9; i++) g.fillRect(64, 250 + i * 50, i % 3 === 2 ? 330 : 502, 14); g.fillStyle = INK; g.textAlign = 'left'; g.font = '600 32px Poppins, sans-serif'; g.fillText(o.alt, 64, 776);
  if (k > 0) { g.save(); g.translate(330, 450); g.rotate(-.24); const s = 2.2 - 1.2 * k; g.scale(s, s); g.globalAlpha = Math.min(1, k * 1.5); g.strokeStyle = o.col; g.fillStyle = o.col; g.lineWidth = 14; g.beginPath(); g.roundRect(-250, -82, 500, 164, 22); g.stroke(); g.textAlign = 'center'; g.font = `800 ${o.fs}px Poppins, sans-serif`; g.fillText(o.d, 0, o.fs * .36); g.restore(); }
}
function makeDoc(scene, o, p, rz) {
  const c = document.createElement('canvas'); c.width = 630; c.height = 840; docDraw(c, o, 0); const tex = texOf(c), m = new THREE.Mesh(new THREE.PlaneGeometry(.21, .28), new THREE.MeshBasicMaterial({ map: tex, color: HDR(.93, .89, .86) })); m.rotation.set(-Math.PI / 2, 0, rz); m.position.copy(p); scene.add(m);
  return { m, p, set(k) { k = Math.round(k * 8) / 8; if (k !== this.k) { this.k = k; docDraw(c, o, k); tex.needsUpdate = true; } } };
}
function makeSlice(scene) {
  const g = new THREE.Group(); scene.add(g); const pl = new THREE.Mesh(new THREE.CylinderGeometry(.08, .07, .012, 28), flat('#f4eee8')); pl.position.y = .006; g.add(pl);
  for (const [h, y, col] of [[.034, .03, '#fbeccc'], [.024, .059, '#d8a468'], [.014, .078, '#7a4630']]) { const b = new THREE.Mesh(new THREE.BoxGeometry(.095, h, .07), flat(col)); b.position.y = y; b.rotation.y = .3; g.add(b); }
  return g;
}
function makeBox(scene) {                                                   // altı açık pasta kutusu: dilimin üstüne iner
  const g = new THREE.Group(); scene.add(g); const b = new THREE.Mesh(new THREE.BoxGeometry(.2, .12, .17), flat('#f6c8d0')); b.position.y = .062; g.add(b);
  const r1 = new THREE.Mesh(new THREE.BoxGeometry(.026, .124, .174), flat('#3f8a78')); r1.position.y = .063; g.add(r1); const r2 = new THREE.Mesh(new THREE.BoxGeometry(.204, .124, .026), flat('#3f8a78')); r2.position.y = .0632; g.add(r2);
  for (const s of [-1, 1]) { const t = new THREE.Mesh(new THREE.TorusGeometry(.024, .008, 8, 20), flat('#3f8a78')); t.position.set(s * .024, .138, 0); t.rotation.set(.5, 0, s * .5); g.add(t); }
  const c = document.createElement('canvas'); c.width = 320; c.height = 130; const q = c.getContext('2d'); q.fillStyle = '#fff8ea'; q.fillRect(0, 0, 320, 130); q.fillStyle = '#2f5a54'; q.textAlign = 'center'; q.font = '800 46px Poppins, sans-serif'; q.fillText("AYÇA'NIN", 160, 58); q.font = '700 38px Poppins, sans-serif'; q.fillText('ATÖLYESİ', 160, 104);
  const e = new THREE.Mesh(new THREE.PlaneGeometry(.105, .043), new THREE.MeshBasicMaterial({ map: texOf(c), color: HDR(.95, .92, .9) })); e.position.set(0, .06, .089); g.add(e); return g;
}

// ---------------------------------------------------------------- kurulum
export async function setup(ctx) {
  C = ctx; WORDS = ctx.words; LINES = ctx.lines;
  DUR = +(LINES[LINES.length - 1].end + 2.2 + END).toFixed(2);
  const scene = ctx.scene; scene.background = new THREE.Color('#2a2438');
  try { for (const f of ['500', '600', '700', '800']) await document.fonts.load(f + ' 40px Poppins'); } catch (e) { /* yedek */ }
  sets.at = atolye(scene); sets.yo = yatakOdasi(scene);
  sets.at.g.children.forEach(o => { if (Math.abs(o.position.x - AT.slice.x) < .1 && Math.abs(o.position.z - AT.slice.z) < .06 && o.position.y > TOP && o.position.y < TOP + .1) o.visible = false; });
  // düğün fotoğrafı ve çerçevesi kalktı
  sets.yo.g.children.forEach(o => { if (Math.abs(o.position.x) < .01 && Math.abs(o.position.y - 1.9) < .01 && o.position.z > -2.4 && o.position.z < -2.3) o.visible = false; });
  // Nihat'ın tarafı boş: yorganın altındaki ikinci beden kalksın
  sets.yo.g.children.forEach(o => { if (Math.abs(o.position.x + .5) < .01 && Math.abs(o.position.y - .7) < .01) o.visible = false; }); sets.yo.hemi.intensity = 3.2;
  // camın ardındaki siluet: Nihat (jöleli saç, uzun boy)
  sets.at.glass.material.opacity = .38; sets.at.glass.material.emissive.set('#2a3460'); sets.at.kisi.scale.setScalar(1.04);
  sets.at.kisi.traverse(o => { if (o.isMesh) { o.material.color = HDR(.07, .06, .14); o.userData.noShadow = true; } });
  cast.ayca = new Toon(LOOK.ayca, scene); cast.nihat = new Toon(LOOK.nihat, scene); cast.selin = new Toon(LOOK.selin, scene);
  cast.m1 = new Toon({ id: 'm1', hairStyle: 'bob', hair: '#c8c4d0', part: -1, lashes: true, blush: true, cloth: '#6a5aa8', clothDark: '#42366e', collar: true, height: 1.5, headW: 262, headH: 248 }, scene);
  cast.m2 = new Toon({ id: 'm2', hairStyle: 'short', hair: '#6a4228', cloth: '#3a8ab0', clothDark: '#225a78', collar: true, height: 1.74, headW: 274, headH: 256 }, scene);
  cast.gece = new Toon({ ...LOOK.ayca, cloth: '#d6c2e6', clothDark: '#a28ab8', buttons: false }, scene);
  dyn.armA = new Arm3D(scene, cast.ayca); dyn.armN = new Arm3D(scene, cast.nihat);
  dyn.news = new THREE.Mesh(new THREE.PlaneGeometry(.52, .36), new THREE.MeshBasicMaterial({ map: newsTex(), color: HDR(.94, .9, .87) })); dyn.news.rotation.x = -Math.PI / 2; dyn.news.position.copy(NEWS); scene.add(dyn.news);
  dyn.d1 = makeDoc(scene, { b: ['İPOTEK', 'SÖZLEŞMESİ'], alt: 'İmza: sahte', d: 'İPTAL', fs: 130, col: '#d02a34' }, DOC1, .06); dyn.d2 = makeDoc(scene, { b: ['BOŞANMA', 'KARARI'], alt: 'Ayça  /  Nihat', d: 'ONAYLANDI', fs: 72, col: '#2a7a5a' }, DOC2, -.08);
  dyn.slice = makeSlice(scene); dyn.box = makeBox(scene);
  // müşterilerin önündeki tabaklar
  dyn.cups = new THREE.Group(); scene.add(dyn.cups); for (const x of [900.98, 901.32]) { const s = makeSlice(dyn.cups); s.position.set(x, TOP, -.92); }
  phoneScreen(sets.yo.sc, { bildirim: 0 });
  dyn.cam = cameraPath();
  const cue = (t, type, extra = {}) => CUES.push({ t: +t.toFixed(3), type, ...extra });
  cue(0, 'gece', { dur: DUR - END });
  cue(Wd('L01', 3) - .1, 'whoosh'); cue(Wd('L01', 5) - .1, 'whoosh'); cue(Wd('L01', 5), 'kumas'); cue(Wd('L02', 3) - .1, 'whoosh'); cue(Wd('L02', 6) - .1, 'whoosh'); cue(Wd('L02', 7), 'kapi_kapan');
  cue(Lb('L03') - .1, 'whoosh'); cue(Wd('L03', 2) + .1, 'kapi_kapan'); cue(Wd('L03', 6) + .1, 'kapi_kapan');
  cue(Lb('L04'), 'vurgu'); cue(Wd('L04', 4) - .1, 'whoosh');
  for (const id of ['L05', 'L06', 'L07', 'L08', 'L09', 'L10', 'L11', 'L12']) cue(Lb(id) - .1, 'whoosh');
  for (const d of [0, .22, .44]) cue(Wd('L05', 2) + d, 'klik'); cue(Wd('L05', 5), 'kapi');
  cue(Wd('L10', 5), 'kumas'); cue(Wd('L10', 5) + .3, 'klik'); cue(Lb('L11') + .1, 'vurgu'); cue(Wd('L12', 2), 'kapi_kapan');
  cue(Wd('L13', 4) - .05, 'titresim', { dur: 1.0 }); cue(Wd('L13', 6) - .1, 'whoosh');
  cue(Le('L14') + .4, 'vurgu'); cue(DUR - END, 'son', { dur: END });
}

// ---------------------------------------------------------------- her kare
const EVE = '#d8c8e0', NIGHT = '#cdd2f4';
export function frame(t, ctx) {
  const { cam, env } = ctx;
  const cp = dyn.cam.apply(cam, t);
  const A = id => Lb(id) - 2 / FPS;
  const talking = id => t > Lb(id) - .02 && t < Le(id) + .05;
  const bl = (seed, ...sw) => blinkAt(t, seed, sw, FPS);
  const f = p => cam.position.distanceTo(p);
  const on = (a, b) => t > a - .1 && t < b - .1;
  const bed = t >= bedT() - 1e-4; let look;
  for (const c of Object.values(cast)) c.hide(); dyn.armA.hide(); dyn.armN.hide();
  sets.at.g.visible = sets.at.L.visible = !bed; sets.yo.g.visible = sets.yo.L.visible = bed;
  for (const o of [dyn.news, dyn.d1.m, dyn.d2.m, dyn.slice, dyn.box, dyn.cups]) o.visible = false;
  if (!bed) {
    const tint = [1, .99, 1], LAMP = V(900.45, 2.25, -1.15), Aa = cast.ayca, Nn = cast.nihat, full = on(Lb('L04'), Lb('L05'));
    // gazete ve belgeler
    dyn.news.visible = on(Wd('L01', 5), Lb('L03'));
    if (on(Lb('L03'), Lb('L04'))) { dyn.d1.m.visible = true; dyn.d1.set(ramp(t, Wd('L03', 2), Wd('L03', 2) + .2)); const k = ramp(t, Wd('L03', 4) - .3, Wd('L03', 4) + .2); dyn.d2.m.visible = k > 0; dyn.d2.m.position.copy(DOC2).add(V(.4 * (1 - k), .02 * (1 - k), 0)); dyn.d2.set(ramp(t, Wd('L03', 6), Wd('L03', 6) + .2)); }
    // tiramisu + kutu: L09'da Nihat'ın önüne gelir, "Paket."te kutu iner
    const give = t > Lb('L09') - .1 && t < Lb('L12') + .1, sk = ramp(t, Wd('L09', 2), Wd('L09', 4) + .2), bk = ramp(t, Wd('L10', 5) - .25, Wd('L10', 5) + .25);
    let hand = null;
    if (give) { dyn.slice.visible = bk < 1; dyn.slice.position.copy(PLA).lerp(PLB, sk); dyn.box.visible = t > Wd('L10', 4) - .2; dyn.box.position.copy(PLB).add(V(-.1 * (1 - bk), .34 * (1 - bk), -.1 * (1 - bk))); dyn.box.rotation.y = -.15;
      if (sk < 1 && t > Wd('L09', 2) - .3) hand = dyn.slice.position.clone().add(V(-.075, .02, -.04)); else if (dyn.box.visible && t < Lb('L11') + .1) hand = dyn.box.position.clone().add(V(-.11, .07, -.03)); }
    Aa.show(); Aa.place(AY.x, 0, AY.z, cam, tint); Aa.castFrom(LAMP); if (hand) dyn.armA.set(1, hand, { sag: .06, tint });
    let ex = 'focused', lk = .45, lid = .4, brow = .25, lookY = 0;
    if (t < Lb('L02')) { ex = 'proud'; lk = .1; }
    else if (full) { ex = t < Wd('L04', 4) ? 'smile' : 'laugh'; lk = .15; }
    else if (t < Wd('L05', 4)) { ex = 'smile'; lk = -.5; }
    else if (t < Lb('L06')) { ex = 'focused'; lk = -.5; }
    else if (t < Lb('L07')) { ex = 'neutral'; lk = .55; }
    else if (t < Lb('L08')) { ex = t < Wd('L07', 3) ? 'neutral' : 'smug'; lk = t < Wd('L07', 3) ? .5 : -.5; lookY = t < Wd('L07', 3) ? 0 : -.2; }
    else if (t < Lb('L10')) { ex = t < Wd('L09', 2) ? 'neutral' : 'smile'; lk = .55; }
    else if (t < Lb('L12')) { ex = 'smug'; lk = .5; }
    else { ex = 'proud'; lk = -.4; }
    Aa.draw({ expr: ex, look: lk, lookY, lid, brow, gazeX: lk * 1.1, blink: bl(31, A('L04'), A('L06'), A('L07'), Wd('L07', 3), Wd('L09', 2), A('L11'), A('L12')), mouth: talking('L09') || talking('L11') ? flap(env, t) : 0,
      noArmR: !!hand, armL: [14, 10], armR: [14, 10], lit: 1, shade: EVE, rim: { color: '#ffc890', a: .45 } });
    // müşteriler
    if (full) { dyn.cups.visible = true;
      for (const [c, x, z, e, l, sd] of [[cast.m1, 900.02, -.45, 'smile', .4, 13], [cast.m2, 899.72, -1.0, 'laugh', .5, 17], [cast.selin, 901.1, -.4, 'smile', -.5, 19]]) { c.show(); c.place(x, 0, z, cam, tint); c.castFrom(LAMP); c.draw({ expr: e, look: l, lookY: -.05, gazeX: l * 1.1, blink: bl(sd), bob: Math.abs(Math.sin(t * 2.6 + sd)) * 3, armL: [14, 10], armR: [14, 10], lit: l > 0 ? 1 : -1, shade: EVE, rim: { color: '#ffc890', a: .4 } }); } }
    // siluet: önce gelir (L05), sonunda gider (L12)
    const go = ramp(t, Wd('L12', 2) + .1, Le('L12') + .5); sets.at.kisi.visible = on(Lb('L05'), Wd('L05', 5)) || t > Wd('L12', 2) - .1; sets.at.kisi.position.x = DOOR.x - .95 * go; 
    // Nihat
    const walk = ramp(t, Le('L11') + .25, Wd('L12', 2) + .1), nOn = t < Wd('L01', 5) - .1 || (t > Lb('L06') - .15 && walk < 1 && t < Wd('L12', 2) - .1);
    if (nOn) {
      const nx = lerp(NI.x, 898.6, walk); Nn.show(); Nn.place(nx, 0, NI.z, cam, tint); Nn.castFrom(LAMP);
      let hN = null; if (t > Lb('L11') + .3) { const k = ramp(t, Lb('L11') + .3, Le('L11') + .3); hN = PLB.clone().add(V(0, .03, 0)).lerp(V(nx - .12, 1.0, NI.z + .16), k); dyn.box.visible = true; dyn.box.position.copy(hN).add(V(0, -.02, 0)); dyn.armN.set(-1, hN.clone().add(V(.09, .04, .06)), { sag: .05, tint }); }
      let x = 'worried', l = -.5, ly = 0, sw = 0; if (t < Lb('L02')) { sw = 1; } else if (t < Lb('L08')) { x = 'worried'; ly = t < Wd('L06', 1) ? -.1 : 0; sw = 1; } else if (t < Lb('L09')) { x = 'smile'; } else if (t < Wd('L10', 5)) { x = 'smile'; ly = -.2; } else if (t < Lb('L12')) { x = 'surprised'; ly = -.2; } else { x = 'worried'; l = -.9; ly = -.3; }
      const beg = t < Wd('L01', 5) || on(Lb('L06'), Lb('L07'));
      Nn.draw({ expr: x, look: l, lookY: ly, brow: .35, sweat: sw, gazeX: l * 1.1, bob: walk > 0 && walk < 1 ? Math.abs(Math.sin(t * 8)) * 5 : 0, blink: bl(29, A('L08'), A('L09'), Wd('L10', 5), A('L12')), mouth: talking('L06') || talking('L08') ? flap(env, t) : 0,
        noArmL: !!hN, armL: beg ? [42, 40] : [14, 10], armR: beg ? [42, 40] : [14, 10], lit: -1, shade: EVE, rim: { color: '#ffc890', a: .4 } });
    }
    if (dyn.news.visible) look = { focus: f(NEWS), coc: 4, range: .4 }; else if (on(Lb('L03'), Lb('L04'))) look = { focus: f(DOC1), coc: 5, range: .35 };
    else if (on(Lb('L04'), Wd('L04', 4))) look = { focus: f(V(900.5, 1.3, -.9)), coc: 2, range: 2 }; else if (on(Lb('L05'), Wd('L05', 4)) || t > Wd('L12', 2) - .1) look = { focus: f(V(DOOR.x, 1.2, DOOR.z)), coc: 5, range: .9 };
    else if (on(Lb('L10'), Lb('L11'))) look = { focus: f(PLB), coc: 6, range: .3 }; else if (on(Lb('L09'), Wd('L09', 2)) || t > Lb('L12') - .1) look = { focus: f(V(900.8, 1.3, -.8)), coc: 3, range: 1.6 };
    else if (t < Wd('L01', 3) - .1 || on(Lb('L06'), Lb('L07')) || on(Lb('L08'), Lb('L09'))) look = { focus: f(V(NI.x, 1.5, NI.z)), coc: 6, range: .8 }; else look = { focus: f(V(AY.x, 1.42, AY.z)), coc: 6, range: .8 };
    Object.assign(look, { sat: 1.1, lift: [.09, .08, .12], bloom: .6, vignette: .28, contrast: 1.06, tint: [1.03, .98, .97] });
  } else {
    // ---------------- YATAK ODASI: D01'in aynası
    const Y = sets.yo, G = cast.gece, tint = [.99, .99, .95], buzz = t > Wd('L13', 4) - .05 && t < Wd('L13', 4) + .95, uyku = ramp(t, Wd('L13', 6) + .5, Wd('L13', 6) + .9);
    Y.handPhone.visible = false; Y.lampN.set(0); Y.lampA.set(0);
    Y.phone.position.set(YO.phone.x + (buzz ? Math.sin(t * 160) * .004 : 0), YO.phone.y, YO.phone.z + (buzz ? Math.cos(t * 130) * .003 : 0)); Y.phone.rotation.y = buzz ? Math.sin(t * 90) * .05 : 0;
    Y.leak.material.opacity = buzz ? .6 : 0; Y.phoneLight.intensity = buzz ? .7 : 0; if (!dyn.ck) { dyn.ck = 1; clockFace(Y.cc, '02:14'); Y.ccTex.needsUpdate = true; }
    G.show(); G.place(.5, YO.headY - 1.64 * (800 / 916) + Math.sin(t * 1.5) * .006, YO.pillowZ + .08, cam, tint); G.castFrom(V(4.2, 4.4, -5.5));
    G.draw({ expr: 'smile', lid: .3, look: uyku > .5 ? .05 : -.6, lookY: 0, gazeX: uyku > .5 ? 0 : -.6, blink: uyku > .5 ? 1 : uyku > 0 ? .5 : 0, mouth: 0, tilt: -8, armL: [10, 4], armR: [10, 4], lit: 1, shade: NIGHT, rim: { color: '#8fa4ff', a: .3 } });
    if (t < Wd('L13', 4) - .1) look = { focus: f(YO.clock), coc: 8, range: .3 }; else if (t < Wd('L13', 6) - .1) look = { focus: f(YO.phone), coc: 8, range: .3 }; else look = { focus: f(V(.5, .95, YO.pillowZ)), coc: 4, range: 1.0 };
    Object.assign(look, { sat: 1.12, lift: [.085, .08, .15], bloom: .95, vignette: .32, contrast: 1.07, tint: [.96, .97, 1.06] });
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
