// ev.js — Ayça ile Nihat'ın evi: bölümlerin ortak setleri (yatak odası, antre, salon penceresi, merdiven, sahil kafe, asansör, otopark, mutfak, kafe içi, atölye, sahil, depo, depo içi).
// Kurallar (yumurta-stili): her sette görünen BİR ana ışık, sıcak-soğuk karşıtlığı, gerçek gölgeler, büyük duvarlarda desen,
// hiçbir yüzey başka bir yüzeyle aynı düzlemde değil (titreme), saf siyah yok.
import * as THREE from 'three';
import { woodTex, carpetTex, painted, flat, rng, shade, D } from '/engine/src/paint.js';
import { PLUM } from '/engine/src/toon.js';
import { holedWall, vistaMat, nightCityTex, dayGardenTex } from '/engine/src/vista.js';
import { glow } from '/engine/src/fx.js';

export const V = (...a) => new THREE.Vector3(...a);
export const HDR = (r, g, b) => new THREE.Color().setRGB(r, g, b);
const DEG = Math.PI / 180;

function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
export function texOf(c, rep = [1, 1]) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); return t; }

// ---------------------------------------------------------------- dokular
// duvar kâğıdı: açık zemin üstünde ince çizgili damask motifleri (açık dolgu + ince koyu çizgi)
export function wallpaperTex({ base = '#8d9cc8', motif = '#a9b6dc', line, w = 512, h = 512, rep = [1, 1], seed = 5 } = {}) {
  const [c, g] = cv(w, h); g.fillStyle = base; g.fillRect(0, 0, w, h);
  const R = rng(seed), ln = line || shade(base, .62);
  for (let i = 0; i < 260; i++) { g.fillStyle = shade(base, .95 + R() * .1); g.globalAlpha = .3; g.beginPath(); g.ellipse(R() * w, R() * h, 30 * R() + 10, 12 * R() + 6, R() * 3, 0, 6.29); g.fill(); }
  g.globalAlpha = 1;
  for (const [x, y] of [[w * .25, h * .25], [w * .75, h * .75], [w * .75, -h * .25], [w * .25, h * 1.25], [-w * .25, h * .75], [w * 1.25, h * .75]]) {
    g.save(); g.translate(x, y); g.fillStyle = motif; g.strokeStyle = ln; g.lineWidth = 3;
    g.beginPath(); g.moveTo(0, -70); g.bezierCurveTo(38, -40, 30, 10, 0, 44); g.bezierCurveTo(-30, 10, -38, -40, 0, -70); g.fill(); g.stroke();   // yaprak
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, 30); g.bezierCurveTo(s * 50, 20, s * 64, -20, s * 40, -40); g.stroke();
      g.beginPath(); g.arc(s * 40, -46, 7, 0, 6.29); g.fill(); g.stroke(); }
    g.beginPath(); g.moveTo(0, 44); g.lineTo(0, 74); g.stroke(); g.restore();
  }
  g.strokeStyle = shade(base, .85); g.lineWidth = 2; g.globalAlpha = .6;
  for (const x of [0, w / 2]) { g.beginPath(); g.moveTo(x + 2, 0); g.lineTo(x + 2, h); g.stroke(); }
  g.globalAlpha = 1;
  return texOf(c, rep);
}
// yatak örtüsü: geniş kareli, kenarı şeritli pike
export function quiltTex({ base = '#d08a3e', alt = '#e3a95c', line = '#8a5220', w = 512, h = 512, rep = [1, 1] } = {}) {
  const [c, g] = cv(w, h); g.fillStyle = base; g.fillRect(0, 0, w, h);
  const n = 4, s = w / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if ((i + j) % 2) { g.fillStyle = alt; g.fillRect(i * s, j * s, s, s); }
  g.strokeStyle = line; g.lineWidth = 3; g.setLineDash([10, 8]);
  for (let k = 0; k <= n; k++) { g.beginPath(); g.moveTo(k * s, 0); g.lineTo(k * s, h); g.stroke(); g.beginPath(); g.moveTo(0, k * s); g.lineTo(w, k * s); g.stroke(); }
  g.setLineDash([]); g.fillStyle = shade(base, 1.25);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.beginPath(); g.arc(i * s + s / 2, j * s + s / 2, 10, 0, 6.29); g.fill(); }
  return texOf(c, rep);
}
// zemin karosu / parke
export function tileFloorTex({ a = '#c9b89a', b = '#b9a684', line = '#7a6a50', w = 512, h = 512, rep = [1, 1] } = {}) {
  const [c, g] = cv(w, h), n = 4, s = w / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * s, j * s, s, s); }
  g.strokeStyle = line; g.lineWidth = 2;
  for (let k = 0; k <= n; k++) { g.beginPath(); g.moveTo(k * s, 0); g.lineTo(k * s, h); g.stroke(); g.beginPath(); g.moveTo(0, k * s); g.lineTo(w, k * s); g.stroke(); }
  return texOf(c, rep);
}
// düğün fotoğrafı: iki yumurta kafa, gelinlik ve damatlık (Ayça + Nihat, 12 yıl önce)
export function weddingPhotoTex() {
  const [c, g] = cv(512, 640);
  let gr = g.createLinearGradient(0, 0, 0, 640); gr.addColorStop(0, D('#f3d9c4')); gr.addColorStop(1, D('#d9a7a0')); g.fillStyle = gr; g.fillRect(0, 0, 512, 640);
  g.fillStyle = D('#ffffff', .35); for (let i = 0; i < 18; i++) { g.beginPath(); g.arc(40 + (i * 97) % 440, 40 + (i * 53) % 260, 6 + (i % 3) * 4, 0, 6.29); g.fill(); }
  const ink = D('#2a1a2c');
  const head = (x, y, r) => { g.fillStyle = '#ffffff'; g.strokeStyle = ink; g.lineWidth = 7; g.beginPath(); g.ellipse(x, y, r, r * .93, 0, 0, 6.29); g.fill(); g.stroke();
    g.fillStyle = ink; for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * r * .3, y - r * .05, r * .12, 0, Math.PI); g.fill(); g.fillRect(x + s * r * .3 - r * .16, y - r * .07, r * .32, 5); }
    g.lineWidth = 5; g.beginPath(); g.arc(x, y + r * .28, r * .22, .3, Math.PI - .3); g.stroke(); };
  // damat (sol): siyah takım, papyon; gelin (sağ): duvak, gelinlik
  g.fillStyle = D('#2c2a3a'); g.strokeStyle = ink; g.lineWidth = 7; g.beginPath(); g.roundRect(80, 330, 170, 330, 60); g.fill(); g.stroke();
  g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(140, 336); g.lineTo(165, 420); g.lineTo(190, 336); g.closePath(); g.fill();
  g.fillStyle = D('#b8323a'); g.beginPath(); g.moveTo(150, 346); g.lineTo(180, 360); g.lineTo(150, 372); g.closePath(); g.fill(); g.beginPath(); g.moveTo(180, 346); g.lineTo(150, 360); g.lineTo(180, 372); g.closePath(); g.fill();
  g.fillStyle = D('#1f1a22'); g.beginPath(); g.ellipse(165, 200, 98, 70, 0, Math.PI, 0); g.fill();
  head(165, 250, 92);
  g.fillStyle = D('#f8f4ee'); g.beginPath(); g.moveTo(300, 340); g.bezierCurveTo(260, 500, 250, 600, 240, 660); g.lineTo(480, 660); g.bezierCurveTo(470, 600, 460, 500, 420, 340); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = D('#ffffff', .7); g.beginPath(); g.moveTo(300, 150); g.bezierCurveTo(230, 260, 240, 420, 250, 520); g.lineTo(470, 520); g.bezierCurveTo(480, 420, 490, 260, 420, 150); g.closePath(); g.fill();
  g.fillStyle = D('#4a2a1e'); g.beginPath(); g.ellipse(360, 230, 100, 110, 0, Math.PI * .95, Math.PI * 2.05); g.fill();
  head(360, 260, 88);
  g.fillStyle = D('#f4a6b0', .5); for (const x of [335, 385]) { g.beginPath(); g.ellipse(x, 280, 16, 8, 0, 0, 6.29); g.fill(); }
  g.fillStyle = D('#f8f4ee'); for (let k = 0; k < 7; k++) { g.beginPath(); g.arc(300 + k * 20, 150 - Math.sin(k / 6 * Math.PI) * 26, 12, 0, 6.29); g.fill(); g.stroke(); }   // taç
  for (const [x, y, col] of [[262, 420, '#f2a7b8'], [282, 438, '#ffffff'], [250, 446, '#f6d06a']]) { g.fillStyle = D(col); g.beginPath(); g.arc(x, y, 16, 0, 6.29); g.fill(); g.stroke(); }  // buket
  return texOf(c);
}
// telefon ekranı (kilit ekranı + bildirim)
export function phoneScreen(c, { saat = '02:14', gonderen = 'Bizim Takımdaki Kaan', mesaj = 'Yarın aynı yerde mi?', bildirim = 1, vurgu = 0 } = {}) {
  const g = c.getContext('2d'), w = c.width, h = c.height;
  let gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, D('#2a3a8a')); gr.addColorStop(1, D('#6a3a8a')); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = D('#ffffff', .1); for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(w * (.2 + i * .15), h * (.7 - (i % 2) * .1), w * .25, 0, 6.29); g.fill(); }
  g.fillStyle = D('#ffffff'); g.textAlign = 'center'; g.font = `600 ${w * .26}px Poppins, sans-serif`; g.fillText(saat, w / 2, h * .22);
  g.font = `500 ${w * .055}px Poppins, sans-serif`; g.fillStyle = D('#e8e8ff', .85); g.fillText('Cuma, 27 Kasım', w / 2, h * .28);
  if (bildirim <= 0) return;
  g.globalAlpha = Math.min(1, bildirim);
  const bx = w * .06, by = h * .38 - (1 - Math.min(1, bildirim)) * h * .04, bw = w * .88, bh = h * .2;
  g.fillStyle = D('#f6f4fb', .94); g.beginPath(); g.roundRect(bx, by, bw, bh, w * .06); g.fill();
  if (vurgu > 0) { g.strokeStyle = D('#ffcf5a', vurgu); g.lineWidth = w * .015; g.stroke(); }
  // uygulama simgesi (yeşil konuşma balonu) + gönderen + futbol topu
  g.fillStyle = D('#3fbf6a'); g.beginPath(); g.roundRect(bx + w * .04, by + h * .025, w * .11, w * .11, w * .03); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.ellipse(bx + w * .095, by + h * .025 + w * .05, w * .035, w * .028, 0, 0, 6.29); g.fill();
  g.textAlign = 'left'; g.fillStyle = D('#1a1630'); g.font = `700 ${w * .062}px Poppins, sans-serif`;
  g.fillText(gonderen, bx + w * .19, by + h * .055);
  const ballX = bx + w * .19 + g.measureText(gonderen).width + w * .05, ballY = by + h * .045;
  g.fillStyle = '#fff'; g.strokeStyle = D('#1a1630'); g.lineWidth = w * .008; g.beginPath(); g.arc(ballX, ballY, w * .028, 0, 6.29); g.fill(); g.stroke();
  g.fillStyle = D('#1a1630'); g.beginPath(); for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + k * 2 * Math.PI / 5; g.lineTo(ballX + Math.cos(a) * w * .011, ballY + Math.sin(a) * w * .011); } g.fill();
  g.font = `500 ${w * .045}px Poppins, sans-serif`; g.fillStyle = D('#6a6680'); g.fillText('şimdi', bx + w * .19, by + h * .09);
  g.font = `600 ${w * .072}px Poppins, sans-serif`; g.fillStyle = D('#1a1630'); g.fillText(mesaj, bx + w * .06, by + h * .155);
  g.globalAlpha = 1;
}
// dijital saat ekranı
export function clockFace(c, text = '02:14', on = 1) {
  const g = c.getContext('2d'); g.fillStyle = '#100808'; g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = `rgba(255,${120 + 40 * on},${60},${.25 + .75 * on})`; g.font = `700 ${c.height * .72}px Poppins, monospace`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, c.width / 2, c.height * .54);
}

// ---------------------------------------------------------------- yardımcılar
export function shadows(g) {
  g.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh) return;
    if (o.material.isMeshLambertMaterial) o.receiveShadow = true;
    if (/Box|Cylinder|Extrude|Lathe|Torus|Capsule|Sphere/.test(o.geometry.type) && !o.userData.noShadow) o.castShadow = true;
  });
}
export function keySpot(color, intensity, pos, target, angle, { map, size = 2048, near = .5, far = 40, penumbra = .4, decay = 0 } = {}) {
  const l = new THREE.SpotLight(color, intensity, 0, angle, penumbra, decay);
  l.position.set(...pos); l.target.position.set(...target); l.castShadow = true;
  l.shadow.mapSize.set(size, size); l.shadow.camera.near = near; l.shadow.camera.far = far; l.shadow.bias = -.0006; l.shadow.normalBias = .03; l.shadow.radius = 3;
  if (map) l.map = map;
  return l;
}
export function gobo(draw, s = 512) {
  const [c, g] = cv(s, s); g.fillStyle = '#000'; g.fillRect(0, 0, s, s); draw(g, s);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const box = (w, h, d, mat, x, y, z, parent) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); parent.add(m); return m; };
const plane = (w, h, mat, x, y, z, ry, parent) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.y = ry || 0; parent.add(m); return m; };
// yumuşak kenarlı kutu (yastık, yorgan): yuvarlatılmış köşeler
function soft(w, h, d, r, mat) {
  const s = new THREE.Shape(), x = w / 2 - r, y = h / 2 - r;
  s.moveTo(-x, -h / 2); s.lineTo(x, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -y); s.lineTo(w / 2, y); s.quadraticCurveTo(w / 2, h / 2, x, h / 2);
  s.lineTo(-x, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, y); s.lineTo(-w / 2, -y); s.quadraticCurveTo(-w / 2, -h / 2, -x, -h / 2);
  const geo = new THREE.ExtrudeGeometry(s, { depth: d - 2 * r * .6, bevelEnabled: true, bevelSize: r * .6, bevelThickness: r * .6, bevelSegments: 4, curveSegments: 8 });
  geo.translate(0, 0, -(d - 2 * r * .6) / 2); return new THREE.Mesh(geo, mat);
}
// bir lamba: abajur (ışık yanınca içi parlar), gövde, ampul ışığı
function lamp(parent, x, y, z, { shade: shadeCol = '#e8d8b8', base = '#5a6a8a' } = {}) {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  const b = new THREE.Mesh(new THREE.CylinderGeometry(.06, .08, .22, 18), flat(base)); b.position.y = .11; g.add(b);
  const st = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .14, 8), flat('#c9a64a')); st.position.y = .29; g.add(st);
  const shM = new THREE.MeshLambertMaterial({ color: shadeCol, side: THREE.DoubleSide, emissive: new THREE.Color('#000') });
  const sh = new THREE.Mesh(new THREE.CylinderGeometry(.1, .16, .2, 24, 1, true), shM); sh.position.y = .44; sh.userData.noShadow = true; g.add(sh);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(.035, 12, 8), new THREE.MeshBasicMaterial({ color: '#3a3020' })); bulb.position.y = .4; g.add(bulb);
  const light = new THREE.PointLight('#ffc78a', 0, 0, 1.4); light.position.y = .42; light.castShadow = true; light.shadow.mapSize.set(1024, 1024); light.shadow.bias = -.002; light.shadow.radius = 4; g.add(light);
  const halo = glow(parent, [x, y + .44, z], '#ffb870', .9, 0);
  return { g, set(on) { light.intensity = 3.2 * on; shM.emissive.setRGB(1.2 * on, .8 * on, .38 * on); bulb.material.color.setRGB(.25 + 3 * on, .2 + 2.2 * on, .12 + 1 * on); halo.material.opacity = .55 * on; halo.visible = on > .01; } };
}

// ---------------------------------------------------------------- YATAK ODASI (x ≈ 0), gece
// Yatak arka duvara dayalı; kamera ayak ucundan bakar. Uzanan kişiler: yastıktaki kafa kartı (gövdeyi yorgan saklar).
export const YO = { x: 0, pillowZ: -2.02, headY: .98, nihatX: -.5, aycaX: .5, phone: V(-1.3, .556, -2.02), clock: V(1.38, .556, -2.06) };
export function yatakOdasi(scene) {
  const g = new THREE.Group(); scene.add(g); const L = new THREE.Group(); scene.add(L);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(8, 7), painted(woodTex({ base: '#8a6a52', plank: 48, rep: [3, 3] }))); floor.rotation.x = -Math.PI / 2; floor.position.z = -.5; g.add(floor);
  const wp = wallpaperTex({ base: '#7d8cc0', motif: '#99a8d6', rep: [1 / .9, 1 / .9] });
  // arka duvar pencereli (sağda), sol ve sağ duvar
  const back = holedWall(8, 2.8, [1.75, .95, 2.75, 2.25], painted(wp)); back.position.set(0, 0, -2.4); g.add(back);
  const left = plane(7, 2.8, painted(wallpaperTex({ base: '#7d8cc0', motif: '#99a8d6', rep: [1 / .9, 1 / .9], seed: 8 })), -3.2, 1.4, -.5, Math.PI / 2, g);
  plane(7, 2.8, painted(wp), 3.2, 1.4, -.5, -Math.PI / 2, g);
  // duvar altı lambri (duvardan 4 cm önde) + pervaz
  const pan = flat('#e8e2f0');
  box(8, .9, .03, flat('#c9c4dc'), 0, .45, -2.37, g); box(8, .06, .06, pan, 0, .92, -2.35, g); box(8, .1, .04, flat('#6a5a7a'), 0, .05, -2.36, g);
  box(.03, .9, 7, flat('#c9c4dc'), -3.17, .45, -.5, g); box(.06, .06, 7, pan, -3.15, .92, -.5, g);
  // yatak: baza, başlık (kapitone), şilte, yorgan, yastıklar
  const fabric = flat('#6a4a7a'), wood = painted(woodTex({ base: '#6a4632', rep: [1, 1] }));
  box(2.2, .32, 2.25, wood, 0, .16, -1.25, g);
  const head = box(2.3, 1.2, .14, fabric, 0, .74, -2.31, g);
  for (let i = -3; i <= 3; i++) for (const y of [.55, .85, 1.12]) { const b = new THREE.Mesh(new THREE.SphereGeometry(.025, 8, 6), flat('#4a3058')); b.position.set(i * .3, y, -2.235); g.add(b); }
  box(2.1, .22, 2.12, flat('#eae6f2'), 0, .43, -1.22, g);
  const pillowM = flat('#f4f1fa');
  for (const x of [-.5, .5]) { const p = soft(.78, .2, .42, .08, pillowM); p.position.set(x, .66, -2.0); p.rotation.x = -.35; g.add(p); }
  const quilt = soft(2.16, .16, 1.75, .06, painted(quiltTex({ rep: [1.5, 1.5] }))); quilt.position.set(0, .62, -.98); g.add(quilt);
  const fold = soft(2.18, .07, .26, .03, flat('#f4f1fa')); fold.position.set(0, .71, -1.83); g.add(fold);           // çarşaf kıvrımı (kafaların önü)
  for (const x of [-.5, .5]) { const b = soft(.6, .14, 1.4, .07, painted(quiltTex({ rep: [.6, 1.2] }))); b.position.set(x, .7, -1.05); g.add(b); }   // yorganın altındaki bedenler
  // komodinler, telefon (Nihat), saat ve lamba (Ayça), Nihat'ın lambası
  const nsM = painted(woodTex({ base: '#a07850', rep: [1, 1], vertical: true }));
  for (const s of [-1, 1]) { box(.5, .55, .42, nsM, s * 1.38, .275, -2.12, g); box(.42, .16, .02, flat('#8a6440'), s * 1.38, .38, -1.9, g); const k = new THREE.Mesh(new THREE.SphereGeometry(.02, 8, 6), flat('#d8b44a')); k.position.set(s * 1.38, .38, -1.885); g.add(k); }
  const phone = new THREE.Group(); phone.position.copy(YO.phone); g.add(phone);
  const pb = box(.078, .009, .158, flat('#2a2632'), 0, 0, 0, phone);
  const leak = new THREE.Mesh(new THREE.PlaneGeometry(.1, .19), new THREE.MeshBasicMaterial({ color: HDR(.45, .62, 1.15), transparent: true, opacity: 0, depthWrite: false }));
  leak.rotation.x = -Math.PI / 2; leak.position.y = -.004; leak.layers.set(1); phone.add(leak);
  const phoneLight = new THREE.PointLight('#bcd6ff', 0, 0, 1.5); phoneLight.position.set(0, .08, .05); phone.add(phoneLight);
  const [sc] = cv(360, 720), scTex = texOf(sc); scTex.repeat.set(1, 1);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(.07, .14), new THREE.MeshBasicMaterial({ map: scTex, color: HDR(1.15, 1.15, 1.15) })); screen.layers.set(1);
  const handPhone = new THREE.Group(); scene.add(handPhone);                                  // elde kaldırılan telefon (yakın plan)
  box(.08, .16, .009, flat('#2a2632'), 0, 0, -.006, handPhone); screen.position.z = .0; handPhone.add(screen); handPhone.visible = false;
  const clock = new THREE.Group(); clock.position.copy(YO.clock); g.add(clock);
  box(.18, .08, .07, flat('#3a3448'), 0, .04, 0, clock);
  const [cc] = cv(256, 96), ccTex = texOf(cc); clockFace(cc);
  const cface = new THREE.Mesh(new THREE.PlaneGeometry(.15, .055), new THREE.MeshBasicMaterial({ map: ccTex, color: HDR(1.05, .95, .9) })); cface.position.set(0, .042, .036); cface.layers.set(1); clock.add(cface);
  const clockLight = new THREE.PointLight('#ff9a60', .12, 0, 2); clockLight.position.set(0, .1, .12); clock.add(clockLight);
  const lampN = lamp(g, -1.42, .55, -2.2, { base: '#5a6a8a' }), lampA = lamp(g, 1.5, .55, -2.22, { base: '#8a5a6a' });
  // duvarda düğün fotoğrafı (çerçeve duvardan önde)
  box(.86, 1.04, .04, flat('#c9a24a'), 0, 1.9, -2.36, g); plane(.72, .9, new THREE.MeshBasicMaterial({ map: weddingPhotoTex(), color: HDR(.9, .88, .9) }), 0, 1.9, -2.335, 0, g);
  // pencere: kasa, pervaz, cam arkası gece şehri, perdeler
  const winM = flat('#e6e2f2');
  box(1.12, .08, .1, winM, 2.25, .93, -2.36, g); box(1.12, .08, .08, winM, 2.25, 2.27, -2.37, g);
  for (const x of [1.71, 2.79]) box(.08, 1.38, .08, winM, x, 1.6, -2.37, g);
  box(.04, 1.3, .04, winM, 2.25, 1.6, -2.4, g); box(1.0, .04, .04, winM, 2.25, 1.6, -2.4, g);
  const camHold = [0, 1.5, 1.8];
  const vis = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.4), vistaMat(nightCityTex(), { yaw: Math.atan2(2.25 - camHold[0], -2.7 - camHold[2]) + Math.PI, az: 70 * DEG, el: [-12 * DEG, 30 * DEG], gain: 1.25 }));
  vis.position.set(2.25, 1.6, -2.6); g.add(vis);
  const curtainM = painted(curtainTex('#4a3a7a')), curtains = [];
  for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.PlaneGeometry(.55, 2.3, 8, 1), curtainM); c.position.set(2.25 + s * .72, 1.3, -2.28); g.add(c); curtains.push(c);
    const pos = c.geometry.attributes.position; for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin(pos.getX(i) * 40) * .025); c.geometry.computeVertexNormals(); }
  box(1.9, .04, .04, flat('#c9a64a'), 2.25, 2.46, -2.25, g);
  // dolap (sol duvar), halı, saksı
  const wd = painted(woodTex({ base: '#b89a74', rep: [1, 1], vertical: true }));
  box(.6, 2.1, 1.5, wd, -2.88, 1.05, -.2, g); box(.02, 1.9, .01, flat('#6a5040'), -2.575, 1.05, -.2, g);
  for (const z of [-.3, -.1]) { const k = box(.03, .14, .03, flat('#d8b44a'), -2.56, 1.1, z, g); }
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 1.4), painted(carpetTex({ base: '#5a6aa8', band: '#e6b45a', rep: [1, 1] }))); rug.rotation.x = -Math.PI / 2; rug.position.set(0, .006, .55); g.add(rug);
  // ışık: ay ışığı penceresinden (soğuk anahtar, pencere kafesli), şehrin sıcak sokak ışığı, zayıf mavi dolgu
  const moonMap = gobo((q, s) => { q.fillStyle = '#fff'; q.fillRect(s * .2, s * .2, s * .6, s * .6); q.fillStyle = '#000'; q.fillRect(s * .49, s * .2, s * .02, s * .6); q.fillRect(s * .2, s * .49, s * .6, s * .02); });
  const moon = keySpot('#9fb4ff', 3.6, [4.2, 4.4, -5.5], [.1, .6, -1.3], 22 * DEG, { map: moonMap }); L.add(moon); L.add(moon.target);
  const street = new THREE.PointLight('#ff9a50', 1.8, 0, 1.1); street.position.set(2.3, 1.2, -2.8); L.add(street);
  const hemi = new THREE.HemisphereLight('#5a6ac0', '#3a2a50', 1.05); L.add(hemi);
  const fillN = new THREE.PointLight('#8fa0e8', 2.4, 0, 1.6); fillN.position.set(-1.7, 1.15, -1.55); L.add(fillN);           // Nihat'ın komodinine düşen soğuk dolgu (koridor)
  shadows(g);
  [phone, clock].forEach(o => o.traverse(m => { if (m.isMesh) m.castShadow = false; }));
  return { g, L, phone, leak, phoneLight, sc, scTex, screen, handPhone, cc, ccTex, lampN, lampA, moon, hemi, curtains };
}
function curtainTex(base) {
  const [c, g] = cv(256, 512); g.fillStyle = base; g.fillRect(0, 0, 256, 512);
  for (let x = 0; x < 256; x += 32) { const gr = g.createLinearGradient(x, 0, x + 32, 0); gr.addColorStop(0, shade(base, .7)); gr.addColorStop(.5, shade(base, 1.2)); gr.addColorStop(1, shade(base, .7)); g.fillStyle = gr; g.fillRect(x, 0, 32, 512); }
  g.strokeStyle = shade(base, 1.5); g.lineWidth = 3; for (let y = 40; y < 512; y += 90) { g.beginPath(); for (let x = 0; x <= 256; x += 16) g.lineTo(x, y + Math.sin(x / 20) * 6); g.stroke(); }
  return texOf(c);
}

// ---------------------------------------------------------------- ANTRE (x ≈ 100), sabah
export const AN = { x: 100, door: V(100.6, 0, -2.3), mirror: V(98.9, 1.45, -2.33) };
export function antre(scene) {
  const g = new THREE.Group(); scene.add(g); const L = new THREE.Group(); scene.add(L);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(8, 6), painted(tileFloorTex({ rep: [6, 4.5] }))); floor.rotation.x = -Math.PI / 2; floor.position.set(100, 0, -.5); g.add(floor);
  const wp = wallpaperTex({ base: '#e8c9a0', motif: '#f2dcb8', line: '#a8825a', rep: [1 / .8, 1 / .8], seed: 11 });
  // arka duvar: kapı boşluğu (sağda) ; sağ duvar: mutfak kapısı boşluğu (güneş oradan girer)
  const back = holedWall(8, 2.8, [.1, 0, 1.1, 2.1], painted(wp)); back.position.set(100, 0, -2.4); g.add(back);
  const right = holedWall(6, 2.8, [-.2, 0, .8, 2.1], painted(wp)); right.position.set(102.6, 0, -.5); right.rotation.y = -Math.PI / 2; g.add(right);
  plane(6, 2.8, painted(wallpaperTex({ base: '#e8c9a0', motif: '#f2dcb8', line: '#a8825a', rep: [1 / .8, 1 / .8], seed: 12 })), 97.4, 1.4, -.5, Math.PI / 2, g);
  box(8, .9, .03, flat('#7a9a8a'), 100, .45, -2.37, g); box(8, .06, .06, flat('#f2ece0'), 100, .92, -2.35, g);   // yeşil lambri
  // dış kapı (menteşe solda, açılır), kasa, dürbün, kol, buzlu cam şerit
  const kasa = flat('#f2ece0');
  box(.1, 2.18, .14, kasa, 100.05, 1.09, -2.38, g); box(.1, 2.18, .14, kasa, 101.15, 1.09, -2.38, g); box(1.2, .1, .14, kasa, 100.6, 2.15, -2.38, g);
  const pivot = new THREE.Group(); pivot.position.set(100.12, 0, -2.42); g.add(pivot);
  const doorM = painted(woodTex({ base: '#7a4a32', rep: [1, 2], vertical: true }));
  const leaf = box(.96, 2.08, .06, doorM, .48, 1.04, 0, pivot);
  for (const y of [.55, 1.5]) box(.7, .7, .02, flat('#6a3e28'), .48, y, .04, pivot);
  box(.04, .14, .04, flat('#d8b44a'), .86, 1.02, .06, pivot); const eye = new THREE.Mesh(new THREE.CylinderGeometry(.015, .015, .02, 10), flat('#d8b44a')); eye.rotation.x = Math.PI / 2; eye.position.set(.48, 1.55, .05); pivot.add(eye);
  const outside = plane(1.0, 2.1, new THREE.MeshBasicMaterial({ color: HDR(1.05, 1.1, 1.3) }), 100.6, 1.05, -2.6, 0, g);   // merdiven boşluğu ışığı
  // ayna (çerçeveli, duvardan önde) + altında ayakkabılık + anahtar kâsesi, askılık
  box(.72, 1.02, .05, flat('#c9a24a'), AN.mirror.x, AN.mirror.y, -2.36, g);
  const [mc, mg] = cv(256, 384); let gr = mg.createLinearGradient(0, 0, 256, 384); gr.addColorStop(0, D('#dfe9f4')); gr.addColorStop(.5, D('#a9bcd8')); gr.addColorStop(1, D('#e7eef6')); mg.fillStyle = gr; mg.fillRect(0, 0, 256, 384);
  mg.strokeStyle = D('#ffffff', .7); mg.lineWidth = 10; for (const o of [60, 110]) { mg.beginPath(); mg.moveTo(o, 0); mg.lineTo(o + 120, 384); mg.stroke(); }
  plane(.6, .9, new THREE.MeshBasicMaterial({ map: texOf(mc) }), AN.mirror.x, AN.mirror.y, -2.33, 0, g);
  const sk = painted(woodTex({ base: '#f0e6d4', rep: [1, 1] }));
  box(1.1, .85, .38, sk, AN.mirror.x, .425, -2.18, g); box(1.14, .04, .42, flat('#c9b090'), AN.mirror.x, .87, -2.18, g);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(.1, .06, .05, 20), flat('#3a7ab8')); bowl.position.set(AN.mirror.x + .32, .915, -2.15); g.add(bowl);
  box(.6, .05, .05, flat('#6a4632'), 97.75, 1.7, -1.4, g).rotation.y = Math.PI / 2;
  for (const [z, col] of [[-1.6, '#3a5a8a'], [-1.25, '#a85a3a']]) { const c = soft(.07, .75, .32, .03, flat(col)); c.position.set(97.5, 1.3, z); g.add(c); }
  const plant = new THREE.Mesh(new THREE.CylinderGeometry(.16, .12, .34, 16), flat('#c86a3a')); plant.position.set(101.9, .17, -2.05); g.add(plant);
  for (let i = 0; i < 7; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(.14, 10, 8), flat(i % 2 ? '#3f8a5a' : '#2f7a4a')); l.scale.set(.6, 1.5, .6); l.position.set(101.9 + Math.cos(i) * .12, .55 + (i % 3) * .1, -2.05 + Math.sin(i) * .1); l.rotation.z = Math.cos(i) * .4; g.add(l); }
  // mutfak tarafı: kapının ardında sıcak güneşli duvar
  plane(2, 2.6, flat('#f6d6a0'), 104.0, 1.3, -.2, -Math.PI / 2, g);
  // ışık: mutfak penceresinden gelen sabah güneşi (sıcak anahtar, pencere deseni yere ve duvara), soğuk dolgu
  const sunMap = gobo((q, s) => { q.fillStyle = '#fff'; for (const [x, y] of [[.15, .15], [.52, .15], [.15, .52], [.52, .52]]) q.fillRect(s * x, s * y, s * .33, s * .33); });
  const sun = keySpot('#ffd08a', 4.2, [107, 3.2, .6], [100, .2, -1.6], 16 * DEG, { map: sunMap }); L.add(sun); L.add(sun.target);
  const fill = new THREE.HemisphereLight('#b8c8ee', '#7a6a5a', 1.35); L.add(fill);
  const doorLight = new THREE.PointLight('#cfe0ff', 0, 0, 1.4); doorLight.position.set(100.6, 1.4, -2.9); L.add(doorLight);
  shadows(g);
  return { g, L, pivot, doorLight, outside, sun };
}

// ---------------------------------------------------------------- SALON PENCERESİ (x ≈ 200), sabah
export const SP = { x: 200, aycaPos: V(200.05, 0, -1.0) };
export function salonPencere(scene) {
  const g = new THREE.Group(); scene.add(g); const L = new THREE.Group(); scene.add(L);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(8, 6), painted(woodTex({ base: '#9a7454', plank: 48, rep: [3, 3] }))); floor.rotation.x = -Math.PI / 2; floor.position.set(200, 0, -.5); g.add(floor);
  const wp = wallpaperTex({ base: '#c7a6b4', motif: '#dcc0cc', line: '#8a6a7a', rep: [1 / .85, 1 / .85], seed: 21 });
  const back = holedWall(8, 2.8, [.4, .7, 2.0, 2.4], painted(wp)); back.position.set(200, 0, -2.4); g.add(back);
  plane(6, 2.8, painted(wp), 197, 1.4, -.5, Math.PI / 2, g);
  box(8, .7, .03, flat('#8a7a9a'), 200, .35, -2.37, g); box(8, .06, .06, flat('#f2ece0'), 200, .72, -2.35, g);
  const winM = flat('#f2eef6');
  box(1.7, .08, .2, winM, 201.2, .66, -2.32, g); box(1.7, .08, .1, winM, 201.2, 2.44, -2.36, g);
  for (const x of [200.4, 202.0]) box(.08, 1.78, .1, winM, x, 1.55, -2.36, g);
  box(.05, 1.7, .05, winM, 201.2, 1.55, -2.4, g);
  const camHold = [199.6, 1.45, 1.2];
  const vis = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.9), vistaMat(dayGardenTex(), { yaw: Math.atan2(201.2 - camHold[0], -2.7 - camHold[2]) + Math.PI, az: 80 * DEG, el: [-14 * DEG, 30 * DEG], gain: 1.15 }));
  vis.position.set(201.2, 1.55, -2.6); g.add(vis);
  // tül perde (yarı saydam), koltuk köşesi, sehpa, saksı
  const tul = new THREE.Mesh(new THREE.PlaneGeometry(.7, 2.2, 10, 1), new THREE.MeshLambertMaterial({ color: '#f4f0fa', transparent: true, opacity: .55, side: THREE.DoubleSide }));
  tul.position.set(200.2, 1.35, -2.25); { const p = tul.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 30) * .03); tul.geometry.computeVertexNormals(); } tul.userData.noShadow = true; g.add(tul);
  const sofa = soft(1.6, .5, .8, .12, flat('#3a6a8a')); sofa.position.set(198.0, .35, -1.6); g.add(sofa);
  const back2 = soft(1.6, .5, .25, .1, flat('#2f5a78')); back2.position.set(198.0, .75, -1.95); g.add(back2);
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(.18, .14, .4, 16), flat('#e8e2d6')); pot.position.set(202.4, .2, -2.0); g.add(pot);
  for (let i = 0; i < 9; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(.18, 10, 8), flat(i % 2 ? '#4f9a5a' : '#3a7a4a')); l.scale.set(.5, 1.6, .5); l.position.set(202.4 + Math.cos(i * 1.3) * .16, .7 + (i % 3) * .14, -2.0 + Math.sin(i * 1.3) * .12); l.rotation.z = Math.cos(i * 1.3) * .5; g.add(l); }
  // ışık: pencereden serin sabah ışığı (anahtar, kafes deseni), içeride sıcak bir abajur (dolgu)
  const winMap = gobo((q, s) => { q.fillStyle = '#fff'; q.fillRect(s * .18, s * .12, s * .3, s * .76); q.fillRect(s * .52, s * .12, s * .3, s * .76); });
  const day = keySpot('#dfe8ff', 2.6, [203.6, 3.6, -6.5], [199.6, .9, -.4], 20 * DEG, { map: winMap }); L.add(day); L.add(day.target);
  box(.5, .55, .45, painted(woodTex({ base: '#a07850', rep: [1, 1] })), 197.4, .275, -1.9, g); const lampL = lamp(g, 197.4, .55, -1.95, { shade: '#f2dcb0', base: '#c9a64a' }); lampL.set(.7);
  const hemi = new THREE.HemisphereLight('#9fb0e0', '#5a4a5a', .7); L.add(hemi);
  shadows(g);
  return { g, L };
}

// ---------------------------------------------------------------- APARTMAN MERDİVENİ (x ≈ 300), akşam
// Ayça'ların sahanlığı (y = 0), merdiven sağa doğru alt kata iner (alt sahanlık y = -1.36). Alt katın kapısı (Daire 3) arka duvarda,
// altından sıcak ışık sızar. Ana ışık: sahanlıktaki duvar apliği (sıcak, görünür); dolgu: merdiven penceresinden soğuk akşam.
export const MD = { x: 300, aycaPos: V(300.6, 0, -.85), kapiAyca: V(298.7, 0, -2.4), altKapi: V(304.9, -1.36, -2.4), altY: -1.36 };
function doorNo(n) {
  const [c, g] = cv(128, 96); g.fillStyle = D('#e8d38a'); g.beginPath(); g.roundRect(4, 4, 120, 88, 14); g.fill();
  g.strokeStyle = D('#6a4a20'); g.lineWidth = 6; g.stroke(); g.fillStyle = D('#3a2410'); g.font = '800 64px Poppins, sans-serif'; g.textAlign = 'center'; g.fillText(String(n), 64, 72);
  return texOf(c);
}
export function merdiven(scene) {
  const g = new THREE.Group(); scene.add(g); const L = new THREE.Group(); scene.add(L);
  const X = 300, Y1 = MD.altY;
  // zeminler: sahanlık (mozaik), alt kat zemini (boşluğun altı da)
  const tf = tileFloorTex({ a: '#b8b0a4', b: '#a39a8e', line: '#6a625a', rep: [3, 3] });
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(3.7, 4), painted(tf)); fl.rotation.x = -Math.PI / 2; fl.position.set(X - .65, 0, -.4); g.add(fl);
  const fl2 = new THREE.Mesh(new THREE.PlaneGeometry(5, 4), painted(tileFloorTex({ a: '#a8a094', b: '#958c80', line: '#5a524a', rep: [4, 3] }))); fl2.rotation.x = -Math.PI / 2; fl2.position.set(X + 3.7, Y1, -.4); g.add(fl2);
  // sahanlığın kenarı (kalın döşeme alnı, boşluğa bakan)
  box(.12, 1.36, 4, flat('#c9c0b2'), X + 1.14, Y1 / 2 - .005, -.4, g);
  // duvarlar: arka (yeşil yağlı boya alt, desenli üst), sol, sağ
  const wp = wallpaperTex({ base: '#c9b98a', motif: '#dccf9e', line: '#8a7a4a', rep: [1 / .85, 1 / .85], seed: 31 });
  plane(10, 5, painted(wp), X + 2, .9, -2.4, 0, g);
  box(10, 1.0, .03, flat('#4f7a64'), X + 2, .5, -2.37, g); box(10, .05, .05, flat('#e8e0c8'), X + 2, 1.02, -2.35, g);
  box(10, 1.0, .03, flat('#4f7a64'), X + 2, Y1 + .5, -2.36, g);
  plane(4, 5, painted(wallpaperTex({ base: '#c9b98a', motif: '#dccf9e', line: '#8a7a4a', rep: [1 / .85, 1 / .85], seed: 32 })), X - 2.5, .9, -.4, Math.PI / 2, g);
  plane(4, 5, painted(wp), X + 6.2, .9, -.4, -Math.PI / 2, g);
  // basamaklar: 8 adet, arka duvar boyunca sağa iner
  const st = flat('#d8d0c2'), stE = flat('#8a8276');
  for (let i = 0; i < 8; i++) {
    const top = -(i + 1) * .17, x0 = X + 1.2 + i * .3;
    box(.3, top - Y1 + .001, 1.2, st, x0 + .15, (top + Y1) / 2, -1.8, g);
    box(.31, .025, 1.22, stE, x0 + .15, top - .01, -1.8, g);                 // basamak burnu (koyu şerit)
  }
  // korkuluk: sahanlık kenarı boyunca ve merdiven boyunca eğik
  const rail = flat('#5a3a2a'), bar = flat('#2f2a34');
  const rx = X + 1.12;
  for (let z = -1.15; z <= .95; z += .24) box(.025, .95, .025, bar, rx, .475, z, g);
  { const r = box(.07, .06, 2.2, rail, rx, .98, -.1, g); }
  for (let i = 0; i <= 8; i++) { const x = X + 1.2 + i * .3, y = -(i) * .17; box(.025, .95, .025, bar, x, y + .3, -1.18, g); }
  { const len = Math.hypot(2.4, 1.36), r = new THREE.Mesh(new THREE.BoxGeometry(len, .06, .07), rail); r.position.set(X + 2.4, .125, -1.18); r.rotation.z = -Math.atan2(1.36, 2.4); g.add(r); }
  // Ayça'ların kapısı (Daire 7): kasa, kapı, numara, paspas, ayakkabılık
  const kasa = flat('#efe6d4');
  box(.1, 2.18, .12, kasa, MD.kapiAyca.x - .52, 1.09, -2.36, g); box(.1, 2.18, .12, kasa, MD.kapiAyca.x + .52, 1.09, -2.36, g); box(1.14, .1, .12, kasa, MD.kapiAyca.x, 2.15, -2.36, g);
  box(.94, 2.08, .05, painted(woodTex({ base: '#7a4a32', rep: [1, 2], vertical: true })), MD.kapiAyca.x, 1.04, -2.37, g);
  for (const y of [.55, 1.5]) box(.68, .68, .02, flat('#6a3e28'), MD.kapiAyca.x, y, -2.34, g);
  box(.04, .14, .04, flat('#d8b44a'), MD.kapiAyca.x + .36, 1.02, -2.33, g);
  plane(.16, .12, new THREE.MeshLambertMaterial({ map: doorNo(7) }), MD.kapiAyca.x, 1.72, -2.325, 0, g);
  const mat = new THREE.Mesh(new THREE.PlaneGeometry(.9, .5), painted(carpetTex({ base: '#8a4a3a', band: '#e6b45a', rep: [1, 1] }))); mat.rotation.x = -Math.PI / 2; mat.position.set(MD.kapiAyca.x, .006, -1.95); g.add(mat);
  box(.7, .45, .3, painted(woodTex({ base: '#a07850', rep: [1, 1] })), X - 1.85, .225, -2.2, g);
  // alt kat kapısı (Daire 3): altından sıcak ışık, önünde paspas
  const ax = MD.altKapi.x;
  box(.1, 2.18, .12, kasa, ax - .52, Y1 + 1.09, -2.35, g); box(.1, 2.18, .12, kasa, ax + .52, Y1 + 1.09, -2.35, g); box(1.14, .1, .12, kasa, ax, Y1 + 2.15, -2.35, g);
  box(.94, 2.06, .05, painted(woodTex({ base: '#9a3a3a', rep: [1, 2], vertical: true })), ax, Y1 + 1.05, -2.36, g);
  box(.04, .14, .04, flat('#d8b44a'), ax - .36, Y1 + 1.02, -2.32, g);
  plane(.16, .12, new THREE.MeshLambertMaterial({ map: doorNo(3) }), ax, Y1 + 1.72, -2.325, 0, g);
  const leak = plane(.9, .03, new THREE.MeshBasicMaterial({ color: HDR(1.6, 1.05, .55) }), ax, Y1 + .016, -2.33, 0, g); leak.layers.set(1);
  const leakFloor = new THREE.Mesh(new THREE.PlaneGeometry(1.0, .4), new THREE.MeshBasicMaterial({ color: HDR(1.0, .65, .3), transparent: true, opacity: .35, depthWrite: false })); leakFloor.rotation.x = -Math.PI / 2; leakFloor.position.set(ax, Y1 + .008, -2.15); leakFloor.layers.set(1); g.add(leakFloor);
  const leakL = new THREE.PointLight('#ffb070', 1.6, 0, 1.6); leakL.position.set(ax, Y1 + .1, -2.0); L.add(leakL);
  const mat2 = new THREE.Mesh(new THREE.PlaneGeometry(.8, .45), painted(carpetTex({ base: '#d86a8a', band: '#f2d6a0', rep: [1, 1] }))); mat2.rotation.x = -Math.PI / 2; mat2.position.set(ax, Y1 + .006, -1.95); g.add(mat2);
  // saksı (alt kat kapısının yanında)
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(.15, .11, .32, 16), flat('#e8e2d6')); pot.position.set(ax + .85, Y1 + .16, -2.1); g.add(pot);
  for (let i = 0; i < 7; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(.14, 10, 8), flat(i % 2 ? '#4f9a5a' : '#3a7a4a')); l.scale.set(.5, 1.5, .5); l.position.set(ax + .85 + Math.cos(i) * .1, Y1 + .55 + (i % 3) * .1, -2.1 + Math.sin(i) * .08); l.rotation.z = Math.cos(i) * .5; g.add(l); }
  // ışık: sahanlık apliği (ana, sıcak, görünür) + alt kat apliği (zayıf) + soğuk akşam dolgusu
  const ap = new THREE.Group(); ap.position.set(X + .3, 2.05, -2.36); g.add(ap);
  box(.1, .16, .06, flat('#c9a64a'), 0, 0, .02, ap);
  const shadeM = new THREE.MeshBasicMaterial({ color: HDR(1.8, 1.35, .8) }); const sh = new THREE.Mesh(new THREE.SphereGeometry(.11, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), shadeM); sh.rotation.x = Math.PI; sh.position.set(0, -.02, .12); sh.layers.set(1); ap.add(sh);
  glow(g, [X + .3, 1.98, -2.2], '#ffb870', 1.0, .6);
  const key = keySpot('#ffc58a', 5.5, [X + .3, 2.0, -2.0], [X + .7, 0, -.2], 62 * DEG, { penumbra: .7 }); key.decay = 0; L.add(key); L.add(key.target);
  const ap2 = new THREE.PointLight('#ffc08a', .9, 0, 1.5); ap2.position.set(X + 4.2, Y1 + 2.0, -2.0); L.add(ap2); glow(g, [X + 4.2, Y1 + 2.0, -2.25], '#ffb870', .6, .5);
  const hemi = new THREE.HemisphereLight('#7080c8', '#4a3a40', .9); L.add(hemi);
  const win = new THREE.PointLight('#9fb4ff', 1.2, 0, 1.2); win.position.set(X - 2.2, 1.8, .8); L.add(win);
  shadows(g);
  return { g, L, leakL, key };
}

// ---------------------------------------------------------------- SAHİL KAFE (x ≈ 400), gece
// Sahil yolunda küçük bir kafe (sol arkada, sıcak camlar, çizgili tente, "DALGA KAFE" tabelası), önünde park etmiş araba
// (Nihat'ın: lacivert, önü +x'e bakar, yolcu tarafı kameraya dönük), sağ arkada korkuluk ve gece denizi.
// Ana ışık: korkuluk başındaki sokak lambası (sıcak, görünür). Dolgu: denizden soğuk ay ışığı. Kafenin kapısı açılabilir (KF.door).
export const KF = { x: 400, car: V(400.9, 0, -1.6), seat: V(401.05, 1.1, -1.22), plate: V(398.9, .56, -1.6), aycaPos: V(401.25, 0, -.35), door: V(397.9, 0, -3.2) };
function seaNightTex(w = 4096, h = 2048) {
  // panorama: 100° geniş, yükseklik -12°…30°; ufuk 0°'de, karşı kıyı ışıkları, ay ve denizde ay yolu
  const [c, g] = cv(w, h), az = 100, e0 = -12, e1 = 30, X = r => w * (.5 + r / az), Y = e => h * (1 - (e - e0) / (e1 - e0)), s = w / az, R = rng(41);
  let gr = g.createLinearGradient(0, Y(e1), 0, Y(0));
  gr.addColorStop(0, D('#141a5a')); gr.addColorStop(.55, D('#2c3a9a')); gr.addColorStop(.85, D('#6a5ab8')); gr.addColorStop(1, D('#c07ab0'));
  g.fillStyle = gr; g.fillRect(0, 0, w, Y(0));
  for (let i = 0; i < 900; i++) { g.globalAlpha = .3 + R() * .6; g.fillStyle = D(R() < .2 ? '#ffe6b8' : '#eef2ff'); g.beginPath(); g.arc(R() * w, Y(4 + R() * 26), 1.2 + R() * 2.4, 0, 6.29); g.fill(); }
  g.globalAlpha = 1;
  const mx = X(12), my = Y(14), mr = 2.2 * s;
  const halo = g.createRadialGradient(mx, my, mr * .8, mx, my, mr * 5); halo.addColorStop(0, 'rgba(220,228,255,.5)'); halo.addColorStop(1, 'rgba(160,170,255,0)');
  g.fillStyle = halo; g.fillRect(mx - mr * 6, my - mr * 6, mr * 12, mr * 12);
  g.fillStyle = D('#f4f0dc'); g.beginPath(); g.arc(mx, my, mr, 0, 6.29); g.fill(); g.strokeStyle = 'rgba(16,18,48,.8)'; g.lineWidth = 6; g.stroke();
  g.fillStyle = D('#dcd6bc'); for (const [dx, dy, r] of [[-.3, -.2, .22], [.35, .25, .16], [.1, .45, .1]]) { g.beginPath(); g.arc(mx + dx * mr, my + dy * mr, r * mr, 0, 6.29); g.fill(); }
  // karşı kıyı: alçak tepeler, pencere ışıkları, bir kule
  g.fillStyle = D('#2a2660'); g.beginPath(); g.moveTo(0, Y(0));
  for (let x = 0; x <= w; x += 32) g.lineTo(x, Y(1.2 + Math.sin(x / 260) * .7 + Math.sin(x / 90) * .25)); g.lineTo(w, Y(0)); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(16,18,48,.8)'; g.lineWidth = 4; g.stroke();
  for (let i = 0; i < 520; i++) { g.fillStyle = D(R() < .7 ? '#ffd27a' : '#fff2c8'); g.globalAlpha = .6 + R() * .4; g.fillRect(R() * w, Y(.15 + R() * 1.4), 3 + R() * 3, 3 + R() * 2); }
  g.globalAlpha = 1;
  { const tx = X(-22); g.fillStyle = D('#2a2660'); g.fillRect(tx - 14, Y(5.2), 28, Y(0) - Y(5.2)); g.beginPath(); g.moveTo(tx - 20, Y(5.2)); g.lineTo(tx, Y(7.4)); g.lineTo(tx + 20, Y(5.2)); g.fill(); g.fillStyle = D('#ffd27a'); g.fillRect(tx - 6, Y(4.6), 12, 10); }
  // deniz: koyu lacivertten yakına doğru açılan mavi, yatay dalga çizgileri, ay yolu
  gr = g.createLinearGradient(0, Y(0), 0, h); gr.addColorStop(0, D('#2a3478')); gr.addColorStop(1, D('#18205a'));
  g.fillStyle = gr; g.fillRect(0, Y(0), w, h - Y(0));
  for (let i = 0; i < 700; i++) { const y = Y(-R() * 12), len = 20 + R() * 90 * (1 + (Y(0) - y) / -200); g.strokeStyle = D(R() < .5 ? '#3a4a9a' : '#4a5ab0'); g.lineWidth = 2 + R() * 2; g.beginPath(); g.moveTo(R() * w, y); g.lineTo(R() * w + len, y); g.stroke(); }
  for (let i = 0; i < 260; i++) { const e = -R() * 12, sp = (1 + -e * .9) * s * .6, x = mx + (R() - .5) * sp * 2; g.fillStyle = D(R() < .5 ? '#f4f0dc' : '#c8ccf0'); g.globalAlpha = .5 + R() * .5; g.fillRect(x, Y(e), 14 + R() * 40, 3 + R() * 3); }
  g.globalAlpha = 1;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function kafeSign() {
  const [c, g] = cv(512, 128); g.fillStyle = D('#2a1a3a'); g.beginPath(); g.roundRect(4, 4, 504, 120, 22); g.fill();
  g.strokeStyle = D('#ffd27a'); g.lineWidth = 6; g.stroke();
  g.fillStyle = D('#ffe2a0'); g.font = '800 70px Poppins, sans-serif'; g.textAlign = 'center'; g.fillText('DALGA KAFE', 256, 88);
  return texOf(c);
}
function awningTex() {
  const [c, g] = cv(512, 128);
  for (let i = 0; i < 8; i++) { g.fillStyle = D(i % 2 ? '#f2ead8' : '#2f7a8a'); g.fillRect(i * 64, 0, 64, 128); }
  g.fillStyle = D('#1f5a68'); for (let i = 0; i < 8; i++) { g.beginPath(); g.arc(i * 64 + 32, 128, 32, Math.PI, 0); g.fill(); }
  return texOf(c);
}
export function plateTex(text = '34 NHT 38') {
  const [c, g] = cv(512, 112); g.fillStyle = D('#f6f6f2'); g.beginPath(); g.roundRect(3, 3, 506, 106, 12); g.fill();
  g.strokeStyle = D('#1a1a2a'); g.lineWidth = 6; g.stroke();
  g.fillStyle = D('#2a4ab8'); g.beginPath(); g.roundRect(6, 6, 62, 100, [10, 0, 0, 10]); g.fill();
  g.fillStyle = D('#ffffff'); g.font = '800 34px Poppins, sans-serif'; g.textAlign = 'center'; g.fillText('TR', 37, 92);
  g.fillStyle = D('#1a1a2a'); g.font = '800 76px Poppins, sans-serif'; g.fillText(text, 290, 84);
  return texOf(c);
}
// araba: gövde kutuları (yuvarlatılmış), kabin, camlar (yarı saydam, yansımalı), tekerler, farlar; önü +x
function car(parent, at) {
  const g = new THREE.Group(); g.position.copy(at); parent.add(g);
  const paint = flat('#4a66a8'), dark = flat('#1c2440'), chrome = flat('#c8ccd8'), tyre = flat('#2a2632'), rim = flat('#9aa0b4');
  const body = soft(3.9, .62, 1.7, .16, paint); body.position.set(0, .62, 0); g.add(body);
  const skirt = box(3.7, .14, 1.62, dark, 0, .26, 0, g);
  // kabin: tavan + A/B/C direkleri (yanlar açık, camın ardından içerisi görünür), ön ve arka cam
  const strut = (x0, y0, x1, y1, z) => { const len = Math.hypot(x1 - x0, y1 - y0), m = new THREE.Mesh(new THREE.BoxGeometry(len, .07, .07), paint); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, z); m.rotation.z = Math.atan2(y1 - y0, x1 - x0); g.add(m); return m; };
  const roof = soft(1.62, .07, 1.5, .03, paint); roof.position.set(-.4, 1.5, 0); g.add(roof);
  for (const z of [-.72, .72]) { strut(1.0, .93, .35, 1.5, z); strut(-1.6, .97, -1.15, 1.5, z); strut(-.2, .93, -.2, 1.5, z); }
  const shield = new THREE.Mesh(new THREE.PlaneGeometry(1.44, Math.hypot(.65, .57)), new THREE.MeshBasicMaterial({ color: HDR(.2, .26, .45), transparent: true, opacity: .7, depthWrite: false, side: THREE.DoubleSide }));
  shield.position.set(.675, 1.215, 0); shield.rotation.set(0, Math.PI / 2, 0); shield.rotateX(-Math.atan2(.65, .57)); shield.layers.set(1); g.add(shield);
  const rear = shield.clone(); rear.position.set(-1.375, 1.235, 0); rear.rotation.set(0, -Math.PI / 2, 0); rear.rotateX(-Math.atan2(.45, .53)); g.add(rear);
  box(.5, .2, 1.4, flat('#2a2638'), .7, 1.02, 0, g);                       // ön konsol (göğüs)
  box(3.4, .04, 1.4, flat('#2a2638'), -.3, .93, 0, g);                      // iç taban
  // camlar: kabinin yanlarından biraz dışarıda (aynı düzlemde değil), içi koyu
  const glassTex = (() => { const [c, q] = cv(512, 128); const gr = q.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, D('#3a4a7a', .55)); gr.addColorStop(1, D('#1c2240', .35)); q.fillStyle = gr; q.fillRect(0, 0, 512, 128);
    q.fillStyle = D('#ffd8a0', .35); q.beginPath(); q.moveTo(60, 0); q.lineTo(120, 0); q.lineTo(60, 128); q.lineTo(0, 128); q.fill(); q.fillStyle = D('#dfe6ff', .22); q.beginPath(); q.moveTo(330, 0); q.lineTo(360, 0); q.lineTo(300, 128); q.lineTo(270, 128); q.fill(); return texOf(c); })();
  const winShape = new THREE.Shape(); winShape.moveTo(-1.45, .06); winShape.lineTo(.88, .06); winShape.lineTo(.32, .52); winShape.lineTo(-1.1, .52); winShape.closePath();
  const winGeo = new THREE.ShapeGeometry(winShape); { const uv = winGeo.attributes.uv, p = winGeo.attributes.position; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + 1.45) / 2.33, (p.getY(i) - .06) / .46); }
  const glassM = new THREE.MeshBasicMaterial({ map: glassTex, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  { const w = new THREE.Mesh(winGeo, glassM); w.position.set(0, .92, -.762); w.layers.set(1); g.add(w); }   // yolcu tarafının camı (+z) inik: içerisi görünür
  { const w = new THREE.Mesh(winGeo, glassM); w.scale.set(1, .18, 1); w.position.set(0, .92, .762); w.layers.set(1); g.add(w); }
  // koltuklar (cam arkasında görünür): ön yolcu koltuğu kameraya yakın taraf
  const seatM = flat('#5a4a5a');
  for (const z of [-.38, .38]) { const sb = soft(.55, .18, .5, .06, seatM); sb.position.set(.15, .99, z); g.add(sb); const bk = soft(.16, .55, .5, .06, seatM); bk.position.set(-.14, 1.28, z); bk.rotation.z = -.2; g.add(bk); }
  // tekerler
  for (const [x, z] of [[1.25, .8], [-1.25, .8], [1.25, -.8], [-1.25, -.8]]) {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(.34, .34, .24, 24), tyre); w.rotation.x = Math.PI / 2; w.position.set(x, .34, z); g.add(w);
    const h = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .03, 18), rim); h.rotation.x = Math.PI / 2; h.position.set(x, .34, z + Math.sign(z) * .125); g.add(h);
  }
  // farlar (önde sıcak beyaz, sönük), stoplar (arkada kırmızı), tamponlar, kapı kolu, ayna
  for (const z of [-.55, .55]) { box(.04, .12, .32, new THREE.MeshLambertMaterial({ color: '#f4eed8', emissive: '#4a4430' }), 2.06, .72, z, g); box(.04, .12, .3, new THREE.MeshLambertMaterial({ color: '#c8303a', emissive: '#5a0a10' }), -2.06, .74, z, g); }
  box(.12, .16, 1.72, chrome, 2.04, .4, 0, g); box(.12, .16, 1.72, chrome, -2.04, .4, 0, g);
  for (const x of [.3, -.6]) box(.2, .04, .04, chrome, x, .86, .87, g);
  { const m = box(.14, .1, .12, paint, .78, 1.0, .9, g); }
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(.52, .114), new THREE.MeshBasicMaterial({ map: plateTex(), color: HDR(.95, .93, .9) })); plate.layers.set(1); plate.position.set(-2.11, .56, 0); plate.rotation.y = -Math.PI / 2; g.add(plate);
  const plateF = plate.clone(); plateF.position.set(2.11, .56, 0); plateF.rotation.y = Math.PI / 2; g.add(plateF);
  return g;
}
export function sahilKafe(scene) {
  const g = new THREE.Group(); scene.add(g); const L = new THREE.Group(); scene.add(L);
  const X = 400;
  // zemin: kaldırım taşı (sahil yolu), korkuluğa kadar
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(16, 8.5), painted(tileFloorTex({ a: '#7a7490', b: '#6a6482', line: '#4a4460', rep: [10, 5.5] }))); fl.rotation.x = -Math.PI / 2; fl.position.set(X + 1, 0, -.55); g.add(fl);
  // park çizgileri
  for (const x of [398.6, 403.2]) { const l = new THREE.Mesh(new THREE.PlaneGeometry(.08, 2.2), flat('#d8d4c4')); l.rotation.x = -Math.PI / 2; l.position.set(x, .004, -1.6); g.add(l); }
  // deniz + gökyüzü: uzak bir panorama düzlemi (vista), korkuluğun ardında
  const vis = new THREE.Mesh(new THREE.PlaneGeometry(40, 14), vistaMat(seaNightTex(), { yaw: Math.PI, az: 100 * DEG, el: [-12 * DEG, 30 * DEG], gain: 1.1 }));
  vis.position.set(X + 3, 5.5, -9.5); g.add(vis);
  const visL = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), vis.material); visL.position.set(X + 16, 5.5, -2.5); visL.rotation.y = -Math.PI / 2; g.add(visL);
  // sahil duvarı + korkuluk (z = -4.8), denizin önünde
  box(16, .45, .35, flat('#a8a0b8'), X + 2, .225, -4.85, g); box(16.1, .06, .42, flat('#c8c0d4'), X + 2, .47, -4.85, g);
  const bar = flat('#3a3450');
  for (let x = X - 5.8; x <= X + 9.8; x += .5) box(.04, .62, .04, bar, x, .8, -4.85, g);
  box(16, .06, .08, flat('#5a4a6a'), X + 2, 1.12, -4.85, g); box(16, .03, .04, bar, X + 2, .82, -4.85, g);
  // kafe: sol arkada, cephe z = -3.2 (x 393…399.2), yan duvar x = 399.2'de denize bakar
  const wp = wallpaperTex({ base: '#d8a878', motif: '#e8c094', line: '#9a6a48', rep: [2, 1.4], seed: 51 });
  const front = holedWall(6.2, 3.4, [-1.8, .7, 1.2, 2.3], painted(wp)); front.position.set(396.1, 0, -3.2); g.add(front);
  plane(2.6, 3.4, painted(wp), 399.2, 1.7, -4.5, Math.PI / 2, g);
  box(6.3, .5, .3, flat('#6a4a3a'), 396.1, .25, -3.1, g);                                     // cephe altı süpürgelik (önde)
  // camlar: içeriden sıcak ışık (masalar, lambalar boyalı), çerçeve
  const [ic, iq] = cv(512, 256); { const gr = iq.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, D('#ffcf86')); gr.addColorStop(1, D('#e8904a')); iq.fillStyle = gr; iq.fillRect(0, 0, 512, 256);
    for (const x of [70, 230, 390]) { iq.fillStyle = D('#fff2c8'); iq.beginPath(); iq.arc(x, 40, 22, 0, 6.29); iq.fill(); iq.strokeStyle = D('#6a3a20'); iq.lineWidth = 4; iq.beginPath(); iq.moveTo(x, 0); iq.lineTo(x, 20); iq.stroke();
      iq.fillStyle = D('#7a4a2a'); iq.fillRect(x - 50, 170, 100, 12); iq.fillRect(x - 6, 180, 12, 76); iq.fillStyle = D('#a8603a'); iq.beginPath(); iq.roundRect(x - 80, 150, 30, 106, 6); iq.fill(); iq.beginPath(); iq.roundRect(x + 50, 150, 30, 106, 6); iq.fill(); } }
  const inside = plane(3.0, 1.6, new THREE.MeshBasicMaterial({ map: texOf(ic), color: HDR(1.25, 1.1, .95) }), 395.8, 1.5, -3.35, 0, g); inside.layers.set(1);
  const fr = flat('#3a2a3a');
  box(3.1, .08, .1, fr, 395.8, .7, -3.17, g); box(3.1, .08, .1, fr, 395.8, 2.3, -3.17, g);
  for (const x of [394.25, 395.8, 397.35]) box(.08, 1.66, .1, fr, x, 1.5, -3.17, g);
  // kapı (x ≈ 397.9): menteşe sağda, dışarı doğru açılır; arkasında sıcak iç ışık
  const kasa = flat('#efe2c8');
  box(.1, 2.2, .14, kasa, 397.35 + .05, 1.1, -3.16, g); box(.1, 2.2, .14, kasa, 398.45, 1.1, -3.16, g); box(1.2, .1, .14, kasa, 397.9, 2.2, -3.16, g);
  // kapının ardı: holedWall'da kapı için ayrı delik yok; cephenin önüne kapı boşluğu gibi parlak bir pano + kanat
  const doorGlow = plane(.94, 2.08, new THREE.MeshBasicMaterial({ color: HDR(1.5, 1.05, .6) }), 397.9, 1.05, -3.185, 0, g); doorGlow.layers.set(1);
  const pivot = new THREE.Group(); pivot.position.set(398.38, 0, -3.15); g.add(pivot);
  const leaf = box(.94, 2.06, .05, painted(woodTex({ base: '#2f6a7a', rep: [1, 2], vertical: true })), -.47, 1.04, 0, pivot);
  box(.6, .9, .02, new THREE.MeshLambertMaterial({ color: '#ffd8a0', emissive: '#a86a30' }), -.47, 1.45, .03, pivot);
  box(.04, .16, .05, flat('#d8b44a'), -.86, 1.0, .05, pivot);
  // tente (çizgili, eğik) ve tabela
  const aw = new THREE.Mesh(new THREE.PlaneGeometry(6.0, 1.0), painted(awningTex(), { side: THREE.DoubleSide })); aw.position.set(396.1, 2.62, -2.85); aw.rotation.x = -.95; g.add(aw);
  box(6.0, .06, .06, flat('#1f5a68'), 396.1, 2.22, -2.5, g);
  const sign = plane(1.6, .4, new THREE.MeshBasicMaterial({ map: kafeSign(), color: HDR(1.2, 1.15, 1.05) }), 396.1, 3.12, -3.15, 0, g); sign.layers.set(1);
  // dış masa (cephe önünde, solda) ve sandalyeler
  const tbl = new THREE.Mesh(new THREE.CylinderGeometry(.35, .35, .04, 20), flat('#e8e0d0')); tbl.position.set(394.6, .74, -2.5); g.add(tbl);
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .72, 8), bar); leg.position.set(394.6, .37, -2.5); g.add(leg);
  for (const dx of [-.5, .5]) { box(.36, .04, .36, flat('#2f6a7a'), 394.6 + dx, .45, -2.5, g); box(.04, .45, .36, flat('#2f6a7a'), 394.6 + dx * 1.45, .68, -2.5, g); }
  // ip ışıkları: kafe tentesinden sokak lambasına sarkan, küçük sıcak ampuller
  const lp = V(402.9, 0, -3.6);
  const a0 = V(399.0, 2.6, -2.6), a1 = V(lp.x, 2.9, lp.z);
  for (let i = 0; i <= 18; i++) { const u = i / 18, p = a0.clone().lerp(a1, u); p.y -= Math.sin(u * Math.PI) * .45;
    const b = new THREE.Mesh(new THREE.SphereGeometry(.035, 8, 6), new THREE.MeshBasicMaterial({ color: HDR(2.2, 1.6, .8) })); b.position.copy(p); b.layers.set(1); g.add(b);
    if (i % 3 === 0) glow(g, [p.x, p.y, p.z], '#ffb870', .3, .5); }
  { const pts = []; for (let i = 0; i <= 30; i++) { const u = i / 30, p = a0.clone().lerp(a1, u); p.y -= Math.sin(u * Math.PI) * .45 - .03; pts.push(p); } const cu = new THREE.CatmullRomCurve3(pts); const w = new THREE.Mesh(new THREE.TubeGeometry(cu, 40, .006, 4), bar); w.userData.noShadow = true; g.add(w); }
  // sokak lambası (ANA IŞIK): direk, kol, sıcak fener
  const post = new THREE.Mesh(new THREE.CylinderGeometry(.06, .09, 3.3, 12), flat('#2f2a44')); post.position.set(lp.x, 1.65, lp.z); g.add(post);
  box(.6, .05, .05, flat('#2f2a44'), lp.x - .3, 3.25, lp.z, g);
  const lampG = new THREE.Mesh(new THREE.CylinderGeometry(.13, .2, .3, 12), new THREE.MeshBasicMaterial({ color: HDR(2.0, 1.45, .8) })); lampG.position.set(lp.x - .55, 3.08, lp.z); lampG.layers.set(1); g.add(lampG);
  box(.46, .06, .46, flat('#2f2a44'), lp.x - .55, 3.25, lp.z, g);
  glow(g, [lp.x - .55, 3.0, lp.z], '#ffb870', 1.4, .8);
  const key = keySpot('#ffc58a', 9.0, [lp.x - .55, 3.0, lp.z], [400.6, 0, -1.0], 60 * DEG, { penumbra: .75 }); key.decay = 0; L.add(key); L.add(key.target);
  // kafeden sızan sıcak ışık (cam önü) + kapı açılınca yere düşen ışık
  const cafeL = new THREE.PointLight('#ffb070', 3.5, 0, 1.4); cafeL.position.set(395.8, 1.6, -2.4); L.add(cafeL);
  const tenteL = new THREE.PointLight('#ffc890', 2.2, 0, 1.3); tenteL.position.set(397.4, 2.4, -1.6); L.add(tenteL);
  const doorL = new THREE.PointLight('#ffb070', 0, 0, 1.3); doorL.position.set(397.9, 1.4, -2.6); L.add(doorL);
  const spill = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.6), new THREE.MeshBasicMaterial({ color: HDR(1.1, .7, .35), transparent: true, opacity: 0, depthWrite: false }));
  spill.rotation.x = -Math.PI / 2; spill.position.set(398.1, .006, -1.85); spill.layers.set(1); g.add(spill);
  // soğuk dolgu: denizden ay ışığı + gökyüzü
  const moon = new THREE.DirectionalLight('#8fa4ff', 1.3); moon.position.set(408, 6, -12); moon.target.position.set(400, 0, -1); L.add(moon); L.add(moon.target);
  const hemi = new THREE.HemisphereLight('#8a96e0', '#4a4058', 1.6); L.add(hemi);
  const theCar = car(g, KF.car);
  shadows(g);
  return { g, L, key, pivot, doorL, spill, doorGlow, car: theCar };
}

// ---------------------------------------------------------------- ASANSÖR (x ≈ 500)
// Apartmanın asansörü: kabin, kamera açık önden bakar. Kapı arka duvarda (iki kanat, yanlara kayar); kapının ardında kat sahanlığı:
// `kat` (2. kat: Daire 3'ün kırmızı kapısı, sıcak aplik) ya da `zemin` (giriş holü: posta kutuları, cam kapıdan soğuk gün ışığı).
// Ana ışık: tavandaki yuvarlak sıcak lamba (görünür). Soğuk karşıt: kapı açıkken holün gün ışığı + kat göstergesinin mavi ışığı.
export const AS = { x: 500, ayca: V(500.42, 0, -1.15), selin: V(499.58, 0, -1.1), panel: V(500.78, 1.2, -.75), doorZ: -2.0 };
function metalTex({ base = '#b8b4c4', line = '#8a86a0', w = 512, h = 512, rep = [1, 1] } = {}) {
  const [c, g] = cv(w, h); g.fillStyle = base; g.fillRect(0, 0, w, h);
  const R = rng(51); g.globalAlpha = .25; for (let i = 0; i < 400; i++) { g.fillStyle = shade(base, .9 + R() * .2); g.fillRect(0, R() * h, w, 1 + R() * 2); } g.globalAlpha = 1;
  g.strokeStyle = line; g.lineWidth = 3; const s = 64;                                   // eşkenar dörtgen kabartma deseni
  for (let y = 0; y <= h; y += s) for (let x = ((y / s) % 2) * s / 2; x <= w; x += s) {
    g.beginPath(); g.moveTo(x, y - s * .38); g.lineTo(x + s * .26, y); g.lineTo(x, y + s * .38); g.lineTo(x - s * .26, y); g.closePath(); g.stroke();
    g.fillStyle = shade(base, 1.12); g.beginPath(); g.arc(x, y, 4, 0, 6.29); g.fill();
  }
  return texOf(c, rep);
}
function floorDisplay(c, text = '2', ok = 0) {
  const g = c.getContext('2d'), w = c.width, h = c.height;
  g.fillStyle = D('#141a2a'); g.fillRect(0, 0, w, h); g.strokeStyle = D('#c9a64a'); g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8);
  g.fillStyle = D('#ffb040'); g.font = '800 92px Poppins, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w * .62, h * .55);
  g.fillStyle = D(ok ? '#ffb040' : '#5a4a30'); g.beginPath(); g.moveTo(w * .2, h * .32); g.lineTo(w * .3, h * .32); g.lineTo(w * .25, h * .72); g.closePath(); g.fill();   // aşağı ok
}
function buttonsTex() {
  const [c, g] = cv(160, 400); g.fillStyle = D('#c9c4d2'); g.fillRect(0, 0, 160, 400); g.strokeStyle = D('#6a6680'); g.lineWidth = 6; g.strokeRect(3, 3, 154, 394);
  const ls = ['4', '3', '2', '1', 'Z']; g.font = '700 30px Poppins, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  ls.forEach((t, i) => { const y = 50 + i * 62; g.fillStyle = D(t === 'Z' ? '#ffb040' : '#efeaf4'); g.beginPath(); g.arc(80, y, 22, 0, 6.29); g.fill(); g.strokeStyle = D('#4a4660'); g.lineWidth = 4; g.stroke(); g.fillStyle = D('#2a2440'); g.fillText(t, 80, y + 1); });
  g.fillStyle = D('#c83a3a'); g.beginPath(); g.arc(80, 362, 18, 0, 6.29); g.fill(); g.stroke();   // alarm
  return texOf(c);
}
export function asansor(scene) {
  const g = new THREE.Group(); scene.add(g); const L = new THREE.Group(); scene.add(L);
  const X = 500, Z = AS.doorZ, xl = X - .8, xr = X + .8, hD = 2.1, top = 2.42;
  // zemin: koyu kauçuk karo
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.2), painted(tileFloorTex({ a: '#5a5068', b: '#4a425a', line: '#2e2a3a', rep: [3, 4] }))); fl.rotation.x = -Math.PI / 2; fl.position.set(X, 0, Z + 1.1); g.add(fl);
  // tavan + sıcak yuvarlak lamba (ana ışık, görünür)
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.2), flat('#d8d0c0')); ceil.rotation.x = Math.PI / 2; ceil.position.set(X, top, Z + 1.1); g.add(ceil);
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(.24, .24, .03, 32), flat('#c9a64a')); ring.position.set(X, top - .016, -1.05); g.add(ring);
  const lampM = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .02, 32), new THREE.MeshBasicMaterial({ color: HDR(2.0, 1.55, .95) })); lampM.position.set(X, top - .035, -1.05); lampM.layers.set(1); g.add(lampM);
  glow(g, [X, top - .08, -1.05], '#ffc070', .9, .55);
  const key = keySpot('#ffcc94', 4.2, [X, top - .06, -1.0], [X, 0, -1.1], 70 * DEG, { penumbra: .8 }); L.add(key); L.add(key.target);
  // arka duvar: alt yarı ahşap lambri + pirinç tutamak, üst yarı desenli metal; ortada kapı boşluğu (1.1 m)
  const met = painted(metalTex({ rep: [1, 1] })), wood = painted(woodTex({ base: '#8a5a3a', rep: [1, 1], vertical: true }));
  for (const s of [-1, 1]) {
    const cx = X + s * (.55 + .125);
    box(.25, hD, .04, met, cx, hD / 2, Z, g);
  }
  box(1.6, top - hD, .04, met, X, (top + hD) / 2, Z, g);
  // yan duvarlar: üst desenli metal, alt ahşap lambri, pirinç tutamak
  for (const [x, ry] of [[xl, Math.PI / 2], [xr, -Math.PI / 2]]) {
    plane(2.2, top, painted(metalTex({ rep: [2.2 / 1.2, top / 1.2] })), x, top / 2, Z + 1.1, ry, g);
    box(.03, .95, 2.15, wood, x + (x < X ? .016 : -.016), .475, Z + 1.1, g);
    box(.05, .05, 1.9, flat('#d8b44a'), x + (x < X ? .07 : -.07), .95, Z + 1.05, g);
  }
  // kapı kasası (pirinç) ve kat göstergesi
  for (const s of [-1, 1]) box(.05, hD, .08, flat('#c9a64a'), X + s * .575, hD / 2, Z + .03, g);
  box(1.2, .06, .08, flat('#c9a64a'), X, hD + .03, Z + .03, g);
  const [dc] = cv(256, 128), dTex = texOf(dc); floorDisplay(dc, '2');
  const disp = plane(.34, .17, new THREE.MeshBasicMaterial({ map: dTex, color: HDR(1.2, 1.2, 1.2) }), X, hD + .17, Z + .025, 0, g);
  glow(g, [X, hD + .17, Z + .06], '#ffa040', .35, .35);
  // kapı kanatları (paslanmaz, dikey çizgili), duvarın ardına kayar
  const leafM = painted(metalTex({ base: '#a8b0c4', line: '#7a8098' }));
  const doorL = box(.56, hD, .03, leafM, X - .28, hD / 2, Z - .04, g), doorR = box(.56, hD, .03, leafM, X + .28, hD / 2, Z - .04, g);
  // buton paneli (sağ duvar)
  plane(.16, .4, painted(buttonsTex()), AS.panel.x, AS.panel.y, AS.panel.z, -Math.PI / 2, g);
  const blue = new THREE.PointLight('#7a9aff', .5, 1.4, 1.6); blue.position.set(X, hD + .1, Z + .3); L.add(blue);
  // ---- kapının ardı: 2. kat sahanlığı (Daire 3) ve zemin kat holü
  const outFloor = new THREE.Mesh(new THREE.PlaneGeometry(4, 2.2), painted(tileFloorTex({ a: '#b8b0a4', b: '#a39a8e', line: '#6a625a', rep: [4, 2] }))); outFloor.rotation.x = -Math.PI / 2; outFloor.position.set(X, -.004, Z - 1.15); g.add(outFloor);
  const kat = new THREE.Group(), zemin = new THREE.Group(); g.add(kat); g.add(zemin);
  {
    const wp = wallpaperTex({ base: '#c9b98a', motif: '#dccf9e', line: '#8a7a4a', rep: [1 / .85, 1 / .85], seed: 31 });
    plane(4, 3, painted(wp), X, 1.5, Z - 2.1, 0, kat);
    box(4, 1.0, .03, flat('#4f7a64'), X, .5, Z - 2.08, kat);
    const dx = X + .25, kasa = flat('#efe6d4');
    box(.1, 2.18, .12, kasa, dx - .52, 1.09, Z - 2.06, kat); box(.1, 2.18, .12, kasa, dx + .52, 1.09, Z - 2.06, kat); box(1.14, .1, .12, kasa, dx, 2.15, Z - 2.06, kat);
    box(.94, 2.06, .05, painted(woodTex({ base: '#9a3a3a', rep: [1, 2], vertical: true })), dx, 1.04, Z - 2.07, kat);
    plane(.16, .12, new THREE.MeshLambertMaterial({ map: doorNo(3) }), dx, 1.72, Z - 2.04, 0, kat);
    const sc = new THREE.Mesh(new THREE.SphereGeometry(.09, 14, 10), new THREE.MeshBasicMaterial({ color: HDR(1.8, 1.3, .75) })); sc.position.set(X - .9, 2.0, Z - 2.0); sc.layers.set(1); kat.add(sc);
    const kl = new THREE.PointLight('#ffb878', 1.6, 0, 1.4); kl.position.set(X - .7, 1.9, Z - 1.6); kat.add(kl);
  }
  {
    const wp = wallpaperTex({ base: '#d8d2c2', motif: '#e8e2d2', line: '#9a927a', rep: [1 / .85, 1 / .85], seed: 44 });
    plane(4, 3, painted(wp), X, 1.5, Z - 2.1, 0, zemin);
    box(4, .9, .03, flat('#6a7a9a'), X, .45, Z - 2.08, zemin);
    // posta kutuları: 3x4 küçük kapak
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) {
      box(.2, .14, .06, flat(j === 1 && i === 2 ? '#c9a64a' : '#8a8aa0'), X - .62 + i * .22, 1.15 + j * .16, Z - 2.05, zemin);
      box(.12, .012, .01, flat('#3a3a4a'), X - .62 + i * .22, 1.17 + j * .16, Z - 2.015, zemin);
    }
    // giriş cam kapısı: soğuk gün ışığı
    const gl = plane(.9, 2.1, new THREE.MeshBasicMaterial({ color: HDR(1.25, 1.45, 1.75) }), X + .75, 1.05, Z - 2.06, 0, zemin); gl.layers.set(1);
    box(.06, 2.2, .08, flat('#3a3a4a'), X + .28, 1.1, Z - 2.05, zemin); box(.06, 2.2, .08, flat('#3a3a4a'), X + 1.22, 1.1, Z - 2.05, zemin);
    const day = new THREE.PointLight('#b8ccff', 2.4, 0, 1.2); day.position.set(X + .6, 1.6, Z - 1.6); zemin.add(day);
    zemin.visible = false;
  }
  const hemi = new THREE.HemisphereLight('#9aa4e0', '#4a3a4a', .8); L.add(hemi);
  const front = new THREE.PointLight('#ffd8b0', .5, 0, 1.6); front.position.set(X, 1.7, 1.2); L.add(front);
  shadows(g);
  return { g, L, key, doorL, doorR, kat, zemin, hemi, setFloor(t, ok) { floorDisplay(dc, t, ok); dTex.needsUpdate = true; },
    open(k) { doorL.position.x = X - .28 - .56 * k; doorR.position.x = X + .28 + .56 * k; } };
}

// ---------------------------------------------------------------- OTOPARK + AÇIK BAGAJ (x ≈ 600), D09 "Stepne"
// Arabanın arkası kameraya (+z) bakar. Ana ışık: bagaj kapağına kıskaçla asılı sıcak çalışma lambası; soğuk karşıt: tavandaki floresan.
export const OT = { x: 600, well: V(600.35, .66, -.55), ayca: V(601.05, 0, .35), keyPos: V(600.0, 1.0, .1) };
function phoneMissed(c, { mode = 'off', pulse = 0 } = {}) {
  const g = c.getContext('2d'), w = c.width, h = c.height;
  if (mode === 'off') { g.fillStyle = '#0c0b12'; g.fillRect(0, 0, w, h); return; }
  const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, D('#1f2a5a')); gr.addColorStop(1, D('#5a2a6a')); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = D('#ffffff'); g.textAlign = 'center'; g.font = `600 ${w * .26}px Poppins, sans-serif`; g.fillText('21:40', w / 2, h * .2);
  const heart = (cx, cy, s, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(cx, cy + s * .9); g.bezierCurveTo(cx - s * 1.5, cy - s * .1, cx - s * .7, cy - s * 1.1, cx, cy - s * .35);
    g.bezierCurveTo(cx + s * .7, cy - s * 1.1, cx + s * 1.5, cy - s * .1, cx, cy + s * .9); g.fill(); };
  if (mode === 'call') {
    g.fillStyle = D('#ffffff'); g.font = `700 ${w * .15}px Poppins, sans-serif`; g.fillText('Kaan', w / 2 - w * .06, h * .42); heart(w / 2 + w * .25, h * .4, w * .045, D('#ff3a4a'));
    g.font = `600 ${w * .075}px Poppins, sans-serif`; g.fillStyle = D('#bfffd0', .95); g.fillText('görüşme  00:' + String(Math.min(59, Math.floor(pulse))).padStart(2, '0'), w / 2, h * .5);
    g.fillStyle = D('#e8393f'); g.beginPath(); g.arc(w / 2, h * .84, w * .11, 0, 6.29); g.fill();
    return;
  }
  if (mode === 'ring') {
    g.fillStyle = D('#ffffff'); g.font = `700 ${w * .15}px Poppins, sans-serif`; g.fillText('Kaan', w / 2 - w * .06, h * .42); heart(w / 2 + w * .25, h * .4, w * .045, D('#ff3a4a'));
    g.font = `500 ${w * .07}px Poppins, sans-serif`; g.fillStyle = D('#e8e8ff', .9); g.fillText('arıyor…', w / 2, h * .5);
    const r = w * .11 * (1 + .12 * Math.sin(pulse * 9));
    g.fillStyle = D('#e8393f'); g.beginPath(); g.arc(w * .28, h * .84, r, 0, 6.29); g.fill();
    g.fillStyle = D('#3fbf6a'); g.beginPath(); g.arc(w * .72, h * .84, r, 0, 6.29); g.fill();
    return;
  }
  const bx = w * .06, by = h * .34, bw = w * .88, bh = h * .26;
  g.fillStyle = D('#f6f4fb', .95); g.beginPath(); g.roundRect(bx, by, bw, bh, w * .06); g.fill();
  if (pulse > 0) { g.strokeStyle = D('#ffcf5a', pulse); g.lineWidth = w * .018; g.stroke(); }
  g.fillStyle = D('#3fbf6a'); g.beginPath(); g.roundRect(bx + w * .05, by + h * .035, w * .12, w * .12, w * .03); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.arc(bx + w * .11, by + h * .035 + w * .06, w * .035, 0, 6.29); g.fill();
  g.textAlign = 'left'; g.fillStyle = D('#1a1630'); g.font = `800 ${w * .1}px Poppins, sans-serif`; g.fillText('Kaan', bx + w * .22, by + h * .085);
  heart(bx + w * .22 + g.measureText('Kaan').width + w * .09, by + h * .066, w * .04, D('#ff3a4a'));
  g.fillStyle = D('#c0242e'); g.font = `700 ${w * .075}px Poppins, sans-serif`; g.fillText('3 cevapsız arama', bx + w * .06, by + h * .19);
}
export { phoneMissed };
export function otopark(scene) {
  const g = new THREE.Group(); scene.add(g); const L = new THREE.Group(); scene.add(L);
  const X = OT.x;
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), painted(tileFloorTex({ a: '#6c6a78', b: '#646270', line: '#44424e', rep: [9, 9] }))); fl.rotation.x = -Math.PI / 2; fl.position.set(X, 0, -1); g.add(fl);
  plane(10, 3.2, flat('#7e7c8c'), X, 1.6, -4.6, 0, g);
  box(10, .22, .04, flat('#d8b030'), X, .35, -4.56, g); for (let i = -4; i <= 4; i++) { const s = box(.5, .22, .045, flat('#22202c'), X + i * 1.1, .35, -4.55, g); s.rotation.z = 0; }
  box(.55, 3.2, .55, flat('#8a8898'), X - 2.6, 1.6, -3.6, g); box(.57, .5, .57, flat('#d8b030'), X - 2.6, .25, -3.6, g);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(10, 9), flat('#46445a')); ceil.rotation.x = Math.PI / 2; ceil.position.set(X, 3.1, -1); g.add(ceil);
  const tube = new THREE.Mesh(new THREE.BoxGeometry(1.6, .05, .14), new THREE.MeshBasicMaterial({ color: HDR(.95, 1.25, 1.5) })); tube.position.set(X + 1.6, 3.04, -2.6); tube.layers.set(1); g.add(tube);
  glow(g, [X + 1.6, 3.0, -2.6], '#a8c4ff', 1.1, .45);
  const cool = new THREE.PointLight('#9ab8ff', 1.1, 0, 1.3); cool.position.set(X + 1.6, 2.7, -2.2); L.add(cool);
  // ---- arabanın arkası
  const car = new THREE.Group(); car.position.set(X, 0, 0); g.add(car);
  const paint = flat('#4a66a8'), dark = flat('#1c2440'), carpet = flat('#3a3846'), liner = flat('#6a6878');
  box(1.7, .5, .08, paint, 0, .55, 0, car); box(1.78, .17, .22, flat('#5e6276'), 0, .3, .08, car);
  for (const s of [-1, 1]) { box(.34, .14, .05, new THREE.MeshLambertMaterial({ color: '#c8303a', emissive: '#4a0a10' }), s * .66, .72, .05, car); box(.1, .26, 1.6, paint, s * .8, .91, -.8, car); }
  { const pl = new THREE.Mesh(new THREE.PlaneGeometry(.52, .114), new THREE.MeshBasicMaterial({ map: plateTex(), color: HDR(.95, .93, .9) })); pl.layers.set(1); pl.position.set(0, .5, .06); car.add(pl); }
  box(1.6, .8, .08, flat('#4a3c4e'), 0, 1.18, -1.65, car);                                // arka koltuk sırtı
  { const sh = new THREE.Shape(); sh.moveTo(-.75, -.775); sh.lineTo(.75, -.775); sh.lineTo(.75, .775); sh.lineTo(-.75, .775); sh.closePath();
    const hole = new THREE.Path(); hole.absarc(OT.well.x - OT.x, -(OT.well.z + .85), .36, 0, Math.PI * 2, true); sh.holes.push(hole);
    const fm = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .04, bevelEnabled: false, curveSegments: 32 }), flat('#46445a'));
    fm.rotation.x = -Math.PI / 2; fm.position.set(0, .75, -.85); car.add(fm); }                                // bagaj tabanı (kalıcı katman)
  // stepne yuvası: yuvarlak çukur + lastik + jant
  const wx = OT.well.x - X, wz = OT.well.z;
  const wellWall = new THREE.Mesh(new THREE.CylinderGeometry(.36, .36, .22, 32, 1, true), new THREE.MeshLambertMaterial({ color: '#2a2834', side: THREE.DoubleSide })); wellWall.position.set(wx, .66, wz); car.add(wellWall);
  const tyre = new THREE.Mesh(new THREE.TorusGeometry(.26, .095, 14, 36), flat('#454058')); tyre.rotation.x = Math.PI / 2; tyre.position.set(wx, .64, wz); car.add(tyre);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .03, 28), flat('#a4a8bc')); hub.position.set(wx, .61, wz); car.add(hub);
  const hub2 = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, .035, 16), flat('#6a6e84')); hub2.position.set(wx, .62, wz); car.add(hub2);
  // ikinci telefon: yuvanın içinde, ekranı yukarı
  const phone = new THREE.Group(); phone.position.set(OT.well.x, .66, wz); phone.rotation.y = .5; scene.add(phone);
  const pb = new THREE.Mesh(new THREE.BoxGeometry(.074, .012, .15), flat('#1e1c26')); phone.add(pb);
  const [pc] = cv(360, 720), pTex = texOf(pc); phoneMissed(pc, { mode: 'off' });
  const ps = new THREE.Mesh(new THREE.PlaneGeometry(.066, .138), new THREE.MeshBasicMaterial({ map: pTex, color: HDR(1.1, 1.1, 1.1) })); ps.rotation.x = -Math.PI / 2; ps.position.y = .0065; ps.layers.set(1); phone.add(ps);
  const pglow = glow(scene, [OT.well.x, .74, wz], '#a8c4ff', .5, 0);
  // bagaj tabanı kapağı (kaldırılan panel): menteşe ön kenarda
  const panelPivot = new THREE.Group(); panelPivot.position.set(X, .81, -1.58); scene.add(panelPivot);
  const panel = box(1.46, .045, 1.5, carpet, 0, 0, .75, panelPivot);
  const handle = box(.2, .03, .06, flat('#c8c0b0'), .35, .03, 1.2, panelPivot);
  // eşyalar (panelin üstünde): torba, mont, battaniye
  const items = new THREE.Group(); items.position.set(X, .84, -.8); scene.add(items);
  { const b = soft(.5, .3, .34, .06, flat('#5a5a7a')); b.position.set(-.45, .15, .1); items.add(b);
    const m = soft(.55, .16, .4, .05, flat('#6a4a4a')); m.position.set(.0, .08, -.2); m.rotation.y = .2; items.add(m);
    const k = soft(.6, .12, .38, .04, flat('#6a6a64')); k.position.set(-.1, .06, .3); items.add(k); }
  // kapak: ön kenardaki menteşeden yukarı; iç yüzü (+z) gri döşeme
  const lidPivot = new THREE.Group(); lidPivot.position.set(X, .97, -1.58); scene.add(lidPivot);
  const lidMats = [paint, paint, paint, liner, paint, paint];
  const lid = new THREE.Mesh(new THREE.BoxGeometry(1.64, .05, 1.65), lidMats); lid.position.set(0, 0, .825); lidPivot.add(lid);
  // sıcak çalışma lambası: kapağın iç yüzüne kıskaçlı, kafesli
  const lampG = new THREE.Group(); scene.add(lampG);
  const cage = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .24, 12, 1, true), new THREE.MeshBasicMaterial({ color: '#2a2630', wireframe: true })); cage.rotation.z = Math.PI / 2; lampG.add(cage);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(.045, 12, 8), new THREE.MeshBasicMaterial({ color: HDR(2.4, 1.8, 1.0) })); bulb.layers.set(1); lampG.add(bulb);
  const lampGlow = glow(scene, [0, 0, 0], '#ffc070', .9, .55);
  const key = keySpot('#ffc890', 7.0, [X - .5, 2.4, 1.0], [X + .15, .7, -.6], 52 * DEG, { penumbra: .8 }); L.add(key); L.add(key.target);
  const warm = new THREE.PointLight('#ffb878', 1.3, 0, 1.4); L.add(warm);
  const hemi = new THREE.HemisphereLight('#8a96d8', '#3a3040', 1.2); L.add(hemi);
  const fill = new THREE.PointLight('#ffd8b0', 2.2, 0, 1.3); fill.position.set(X + .2, 1.5, .5); L.add(fill);
  const wl = new THREE.PointLight('#ffe0b8', 3.0, 0, 1.4); wl.position.set(OT.well.x + .1, 1.35, OT.well.z + .55); L.add(wl);
  shadows(g);
  const api = { g, L, key, phone, pc, pTex, pglow, items, panelPivot, lidPivot, lampG, lampGlow, warm, hemi, lidAngle: 0,
    setLid(a) { lidPivot.rotation.x = -a * 1.26; const ang = -a * 1.26; lampG.position.set(X - .35, .97 + Math.sin(-ang) * 1.3, -1.58 + Math.cos(-ang) * 1.3 - .08); lampGlow.position.copy(lampG.position); warm.position.copy(lampG.position).add(V(0, -.15, .4)); },
    setPanel(k) { panelPivot.rotation.x = -k * 1.75; },
    setScreen(o) { phoneMissed(pc, o); pTex.needsUpdate = true; } };
  api.setLid(0); api.setPanel(0);
  return api;
}

// ---------------------------------------------------------------- MUTFAK (x ≈ 700), akşamüstü, D11 "Derya"
// Ayça'nın mutfağı: arka duvar boyunca tezgâh + üst dolaplar, sağ arkada pencere (akşam şehri, soğuk), solda buzdolabı.
// Önde bir ada tezgâh (üstü y = MT.top): karakterler adanın ARKASINDA durur, kamera önden bakar. Adanın üstünde iki çay bardağı,
// kurabiye tabağı ve Derya'nın telefonu (ekranı yukarı; story ekranı kendi çizer: api.pc / api.pTex).
// Ana ışık: adanın üstünde sarkan sıcak sarkıt lamba (görünür). Soğuk karşıt: pencereden akşam mavisi.
export const MT = { x: 700, top: .91, ayca: V(700.45, 0, -1.12), derya: V(699.52, 0, -1.1), phone: V(699.6, .918, -.42),
  glassA: V(700.72, .91, -.55), glassD: V(699.9, .91, -.56), lamp: V(700, 1.98, -.55) };
function backsplashTex() {
  const [c, g] = cv(512, 256); g.fillStyle = D('#eef0f2'); g.fillRect(0, 0, 512, 256);
  const s = 64;
  for (let y = 0; y < 256; y += s) for (let x = 0; x < 512; x += s) {
    g.fillStyle = D((x / s + y / s) % 2 ? '#e4ecf4' : '#f4f2ec'); g.fillRect(x + 2, y + 2, s - 4, s - 4);
    g.strokeStyle = D('#3a7aa8'); g.lineWidth = 4; g.beginPath(); g.arc(x + s / 2, y + s / 2, 14, 0, 6.29); g.stroke();
    g.fillStyle = D('#3a7aa8'); for (const [dx, dy] of [[0, -22], [22, 0], [0, 22], [-22, 0]]) { g.beginPath(); g.arc(x + s / 2 + dx, y + s / 2 + dy, 4, 0, 6.29); g.fill(); }
  }
  g.strokeStyle = D('#a8b0bc'); g.lineWidth = 3; for (let x = 0; x <= 512; x += s) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); } for (let y = 0; y <= 256; y += s) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  return texOf(c, [3, 1]);
}
export function mutfak(scene) {
  const g = new THREE.Group(); scene.add(g); const L = new THREE.Group(); scene.add(L);
  const X = MT.x;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(8, 7), painted(tileFloorTex({ a: '#d8c4a4', b: '#b88a6a', line: '#7a5a44', rep: [6, 5] }))); floor.rotation.x = -Math.PI / 2; floor.position.set(X, 0, -.5); g.add(floor);
  // duvarlar: arka (pencere sağda), sol, sağ; üst kısım desenli duvar kâğıdı
  const wp = wallpaperTex({ base: '#9ec2a8', motif: '#b8d6bf', line: '#5a8a6a', rep: [1 / .85, 1 / .85], seed: 71 });
  const back = holedWall(8, 2.8, [1.1, 1.0, 2.3, 2.3], painted(wp)); back.position.set(X, 0, -2.4); g.add(back);
  plane(7, 2.8, painted(wallpaperTex({ base: '#9ec2a8', motif: '#b8d6bf', line: '#5a8a6a', rep: [1 / .85, 1 / .85], seed: 72 })), X - 3.2, 1.4, -.5, Math.PI / 2, g);
  plane(7, 2.8, painted(wp), X + 3.2, 1.4, -.5, -Math.PI / 2, g);
  // tezgâh arası fayans (duvardan önde), arka tezgâh (dolaplar + üst tabla), üst dolaplar
  plane(3.0, .6, painted(backsplashTex()), X - 1.0, 1.22, -2.37, 0, g);
  const cab = flat('#e8dcc4'), cabD = flat('#c8b89a'), knob = flat('#c9a64a');
  box(3.1, .86, .6, cab, X - 1.0, .43, -2.08, g);
  box(3.2, .05, .66, flat('#5a4a5a'), X - 1.0, .885, -2.06, g);
  for (let i = 0; i < 5; i++) { const cx = X - 2.25 + i * .62; box(.56, .7, .02, cabD, cx, .42, -1.77, g); box(.12, .025, .03, knob, cx, .7, -1.755, g); }
  box(2.4, .72, .36, cab, X - 1.25, 2.02, -2.2, g);
  for (let i = 0; i < 4; i++) { const cx = X - 2.15 + i * .6; box(.54, .64, .02, cabD, cx, 2.02, -2.01, g); box(.025, .12, .03, knob, cx + .2, 1.8, -1.995, g); }
  // ocak üstündeki çaydanlık (iki katlı) — tezgâhın üstünde, solda
  { const k = new THREE.Mesh(new THREE.CylinderGeometry(.12, .14, .2, 20), flat('#d84a3a')); k.position.set(X - 1.7, 1.01, -2.05); g.add(k);
    const k2 = new THREE.Mesh(new THREE.CylinderGeometry(.08, .1, .14, 18), flat('#d84a3a')); k2.position.set(X - 1.7, 1.18, -2.05); g.add(k2);
    const kl = new THREE.Mesh(new THREE.SphereGeometry(.025, 10, 8), flat('#2a2632')); kl.position.set(X - 1.7, 1.27, -2.05); g.add(kl); }
  // saksıda fesleğen (tezgâhın sağ ucu)
  { const p = new THREE.Mesh(new THREE.CylinderGeometry(.08, .06, .14, 14), flat('#c86a3a')); p.position.set(X + .35, .98, -2.1); g.add(p);
    for (let i = 0; i < 7; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(.07, 10, 8), flat(i % 2 ? '#4f9a5a' : '#3a7a4a')); l.scale.set(.8, 1.1, .8); l.position.set(X + .35 + Math.cos(i) * .06, 1.1 + (i % 3) * .05, -2.1 + Math.sin(i) * .05); g.add(l); } }
  // buzdolabı (solda)
  box(.78, 1.95, .66, flat('#b9cbe0'), X - 2.85, .975, -1.95, g); box(.03, .4, .03, flat('#e8eef6'), X - 2.5, 1.3, -1.61, g);
  box(.78, .02, .02, flat('#8a9ab4'), X - 2.85, 1.25, -1.615, g);
  // pencere: kasa, cam arkası akşam şehri, perde
  const winM = flat('#f2eef6');
  box(1.32, .08, .14, winM, X + 1.7, .97, -2.35, g); box(1.32, .08, .1, winM, X + 1.7, 2.33, -2.37, g);
  for (const x of [X + 1.08, X + 2.32]) box(.08, 1.4, .1, winM, x, 1.65, -2.37, g);
  box(.04, 1.3, .04, winM, X + 1.7, 1.65, -2.4, g);
  const camHold = [X, 1.5, 2.2];
  const vis = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.5), vistaMat(nightCityTex(), { yaw: Math.atan2(X + 1.7 - camHold[0], -2.7 - camHold[2]) + Math.PI, az: 70 * DEG, el: [-12 * DEG, 30 * DEG], gain: 1.2 }));
  vis.position.set(X + 1.7, 1.65, -2.6); g.add(vis);
  const curt = new THREE.Mesh(new THREE.PlaneGeometry(.45, 1.6, 8, 1), painted(curtainTex('#c8605a'))); curt.position.set(X + 2.55, 1.6, -2.3); g.add(curt);
  { const pos = curt.geometry.attributes.position; for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin(pos.getX(i) * 40) * .025); curt.geometry.computeVertexNormals(); }
  // ada tezgâh: gövde (koyu yeşil, panelli), tabla (açık, gövdeden taşar)
  const isl = flat('#5a8a78');
  box(1.9, .86, .62, isl, X, .43, -.47, g);
  for (const dx of [-.62, 0, .62]) box(.56, .66, .02, flat('#4f7f6e'), X + dx, .45, -.15, g);
  box(2.04, .05, .76, flat('#a89478'), X, MT.top - .025, -.47, g);
  box(2.06, .02, .78, flat('#c9bca4'), X, MT.top - .055, -.47, g);
  // kurabiye tabağı
  { const pl = new THREE.Mesh(new THREE.CylinderGeometry(.13, .11, .018, 24), flat('#f4f0ea')); pl.position.set(X + .02, MT.top + .009, -.36); g.add(pl);
    for (let i = 0; i < 5; i++) { const ck = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, .014, 14), flat('#c8904a')); ck.position.set(X + .02 + Math.cos(i * 1.26) * .06, MT.top + .026 + (i % 2) * .006, -.36 + Math.sin(i * 1.26) * .06); ck.rotation.x = (i % 2 ? .15 : -.1); g.add(ck); } }
  // çay bardakları (ince belli) + tabaklar: story taşır (api.glasses)
  const glasses = [MT.glassA, MT.glassD].map(p => {
    const gg = new THREE.Group(); gg.position.copy(p); g.add(gg);
    const sau = new THREE.Mesh(new THREE.CylinderGeometry(.055, .045, .01, 20), flat('#f2f0f4')); sau.position.y = .005; gg.add(sau);
    const prof = [[0, .01], [.022, .01], [.026, .03], [.019, .055], [.025, .085], [.028, .1]].map(([r, y]) => new THREE.Vector2(r, y));
    const tea = new THREE.Mesh(new THREE.LatheGeometry(prof.slice(0, 5), 20), new THREE.MeshLambertMaterial({ color: '#b8401e', emissive: '#4a1206' })); tea.scale.setScalar(.96); gg.add(tea);
    const gl = new THREE.Mesh(new THREE.LatheGeometry(prof, 20), new THREE.MeshLambertMaterial({ color: '#e8f0ff', transparent: true, opacity: .35, side: THREE.DoubleSide, depthWrite: false })); gl.userData.noShadow = true; gg.add(gl);
    return gg;
  });
  // Derya'nın telefonu: adanın üstünde, ekranı yukarı
  const phone = new THREE.Group(); phone.position.copy(MT.phone); phone.rotation.y = -.35; scene.add(phone);
  const pbody = new THREE.Mesh(new THREE.BoxGeometry(.076, .012, .155), flat('#e8c8b8')); phone.add(pbody);         // pembe kılıf
  const back2 = new THREE.Mesh(new THREE.BoxGeometry(.07, .002, .148), flat('#2a2632')); back2.position.y = -.0065; phone.add(back2);
  const [pc] = cv(360, 720), pTex = texOf(pc); { const q = pc.getContext('2d'); q.fillStyle = '#0c0b12'; q.fillRect(0, 0, 360, 720); }
  const ps = new THREE.Mesh(new THREE.PlaneGeometry(.068, .142), new THREE.MeshBasicMaterial({ map: pTex, color: HDR(.95, .95, .95) })); ps.rotation.x = -Math.PI / 2; ps.position.y = .0065; ps.layers.set(1); phone.add(ps);
  const pglow = glow(scene, [MT.phone.x, MT.phone.y + .05, MT.phone.z], '#a8c4ff', .35, 0);
  // sarkıt lamba (ANA IŞIK): tavandan kablo, sıcak kubbe, içi parlak
  const lp = MT.lamp;
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, .8, 6), flat('#2a2632')); cord.position.set(lp.x, lp.y + .5, lp.z); g.add(cord);
  const shadeM = flat('#d8a03a', { side: THREE.DoubleSide });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(.2, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), shadeM); dome.position.set(lp.x, lp.y, lp.z); dome.userData.noShadow = true; g.add(dome);
  const inner = new THREE.Mesh(new THREE.CircleGeometry(.19, 24), new THREE.MeshBasicMaterial({ color: HDR(2.2, 1.7, 1.0) })); inner.rotation.x = Math.PI / 2; inner.position.set(lp.x, lp.y + .002, lp.z); inner.layers.set(1); g.add(inner);
  glow(g, [lp.x, lp.y - .05, lp.z], '#ffc070', 1.0, .6);
  const key = keySpot('#ffc890', 4.2, [lp.x, lp.y - .05, lp.z + .1], [X + .05, .9, -1.0], 64 * DEG, { penumbra: .75 }); L.add(key); L.add(key.target);
  // dolgu: pencereden soğuk akşam, gökyüzü; önden zayıf sıcak (yüzler için)
  const win = new THREE.PointLight('#8fa8ff', 2.0, 0, 1.3); win.position.set(X + 1.7, 1.7, -1.8); L.add(win);
  const hemi = new THREE.HemisphereLight('#8a9ad8', '#4a3a40', 1.0); L.add(hemi);
  const front = new THREE.PointLight('#ffd8b0', 1.6, 0, 1.5); front.position.set(X - .2, 1.8, 1.4); L.add(front);
  shadows(g);
  phone.traverse(m => { if (m.isMesh) m.castShadow = false; });
  return { g, L, key, phone, pc, pTex, pglow, glasses, hemi };
}

// ---------------------------------------------------------------- KAFE İÇİ (x ≈ 800), ikindi, D13 "Aynı Yer"
// Dalga Kafe'nin içi; kamera önden (+z) bakar. Arka duvarda (z = -3.6) sağda geniş pencere: gündüz denizi. ANA IŞIK: pencereden giren
// sıcak ikindi güneşi (görünür güneş + kafes deseni yere ve masalara). Soğuk karşıt: soldaki giriş kapısının gün ışığı + gökyüzü dolgusu.
// Önde solda iki kişilik masa (Selin + Derya), arkada sağda Ayça'nın masası; aralarında büyük saksı. Masa örtüleri yere kadar iner:
// oturan karakterin kartı y = KI.sit'e iner, örtü bacakları saklar. Sağ duvarda tezgâh + tatlı vitrini (tiramisu), sarkıt lambalar (sönük-sıcak).
export const KI = { x: 800, sit: -.2, top: .76, ayca: V(801.45, 0, -2.78), aycaTable: V(801.45, 0, -2.38), selin: V(798.8, 0, -1.02), derya: V(799.66, 0, -1.02),
  table: V(799.23, 0, -.62), door: V(796.9, 0, -3.6), doorIn: V(796.9, 0, -3.25), phone: V(801.22, .772, -2.2), plant: V(800.35, 0, -2.05) };
function daySeaTex(w = 4096, h = 2048) {
  // panorama: 100° geniş, yükseklik -12°…30°; ufuk 0°: açık gök, güneş (sağ üstte), bulutlar, karşı kıyı, ışıltılı deniz, martılar
  const [c, g] = cv(w, h), az = 100, e0 = -12, e1 = 30, X = r => w * (.5 + r / az), Y = e => h * (1 - (e - e0) / (e1 - e0)), s = w / az, R = rng(83);
  const INK = 'rgba(30,26,60,.85)';
  let gr = g.createLinearGradient(0, Y(e1), 0, Y(0)); gr.addColorStop(0, D('#3a86d8')); gr.addColorStop(.6, D('#7ec0f0')); gr.addColorStop(1, D('#f4e4c4'));
  g.fillStyle = gr; g.fillRect(0, 0, w, Y(0));
  const sx = X(16), sy = Y(17), sr = 2.0 * s;
  const halo = g.createRadialGradient(sx, sy, sr * .6, sx, sy, sr * 6); halo.addColorStop(0, 'rgba(255,240,200,.85)'); halo.addColorStop(1, 'rgba(255,220,160,0)');
  g.fillStyle = halo; g.fillRect(sx - sr * 7, sy - sr * 7, sr * 14, sr * 14);
  g.fillStyle = D('#fff6d8'); g.beginPath(); g.arc(sx, sy, sr, 0, 6.29); g.fill();
  for (const [r, e, k] of [[-30, 12, 1.4], [-8, 20, 1.1], [34, 9, 1.0], [-44, 22, 1.3], [5, 7, .7]]) {
    const u = s * k, x = X(r), y = Y(e);
    g.fillStyle = D('#ffffff'); for (const [dx, dy, rr] of [[-2, 0, 1.1], [-.8, -.8, 1.4], [.6, -1.1, 1.5], [1.9, -.4, 1.1], [2.8, .1, .8]]) { g.beginPath(); g.arc(x + dx * u, y + dy * u, rr * u, 0, 6.29); g.fill(); }
    g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(x - 3 * u, y + .6 * u); g.lineTo(x + 3.6 * u, y + .6 * u); g.stroke();
  }
  // karşı kıyı: mavi tepeler, beyaz evler
  g.fillStyle = D('#7a9ad0'); g.beginPath(); g.moveTo(0, Y(0));
  for (let x = 0; x <= w; x += 32) g.lineTo(x, Y(1.6 + Math.sin(x / 300) * .9 + Math.sin(x / 110) * .3)); g.lineTo(w, Y(0)); g.closePath(); g.fill();
  g.strokeStyle = INK; g.lineWidth = 4; g.stroke();
  for (let i = 0; i < 320; i++) { g.fillStyle = D(R() < .7 ? '#f4f0e8' : '#e8a080'); g.fillRect(R() * w, Y(.2 + R() * 1.2), 6 + R() * 6, 5 + R() * 4); }
  // deniz
  gr = g.createLinearGradient(0, Y(0), 0, h); gr.addColorStop(0, D('#3a8ac8')); gr.addColorStop(1, D('#1f5a9a'));
  g.fillStyle = gr; g.fillRect(0, Y(0), w, h - Y(0));
  for (let i = 0; i < 800; i++) { const y = Y(-R() * 12), len = 20 + R() * 80; g.strokeStyle = D(R() < .5 ? '#5aa8e0' : '#2a70b0'); g.lineWidth = 2 + R() * 3; g.beginPath(); const x = R() * w; g.moveTo(x, y); g.lineTo(x + len, y); g.stroke(); }
  for (let i = 0; i < 300; i++) { const e = -R() * 12, sp = (1 + -e * .8) * s * .7, x = sx + (R() - .5) * sp * 2; g.fillStyle = D(R() < .6 ? '#fff4d0' : '#ffffff'); g.globalAlpha = .5 + R() * .5; g.fillRect(x, Y(e), 12 + R() * 36, 3 + R() * 3); }
  g.globalAlpha = 1;
  // bir yelkenli, martılar
  { const x = X(-12), y = Y(-1.2), u = s * .9; g.strokeStyle = INK; g.lineWidth = 4;
    g.fillStyle = D('#f4f0e8'); g.beginPath(); g.moveTo(x - u, y); g.lineTo(x + u, y); g.lineTo(x + u * .7, y + u * .3); g.lineTo(x - u * .7, y + u * .3); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(x, y - 1.8 * u); g.lineTo(x + u * .8, y - .1 * u); g.lineTo(x, y - .1 * u); g.closePath(); g.fill(); g.stroke(); }
  g.strokeStyle = INK; g.lineWidth = 5; g.lineCap = 'round';
  for (const [r, e] of [[-4, 10], [-1.5, 12], [24, 6], [-24, 7]]) { const x = X(r), y = Y(e), u = s * .5; g.beginPath(); g.moveTo(x - u, y); g.quadraticCurveTo(x - u * .5, y - u * .6, x, y); g.quadraticCurveTo(x + u * .5, y - u * .6, x + u, y); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function kafeMenu() {
  const [c, g] = cv(384, 512); g.fillStyle = D('#2a3a34'); g.fillRect(0, 0, 384, 512);
  g.strokeStyle = D('#c9a64a'); g.lineWidth = 14; g.strokeRect(7, 7, 370, 498);
  g.fillStyle = D('#f4ecd8'); g.textAlign = 'center'; g.font = '800 46px Poppins, sans-serif'; g.fillText('DALGA', 192, 78); g.font = '600 30px Poppins, sans-serif'; g.fillText('KAFE', 192, 116);
  g.textAlign = 'left'; g.font = '500 28px Poppins, sans-serif';
  [['Türk kahvesi', '90'], ['Çay', '30'], ['Latte', '120'], ['Tiramisu', '160'], ['Limonata', '95']].forEach(([a, b], i) => { g.fillStyle = D('#f4ecd8'); g.fillText(a, 36, 190 + i * 62); g.fillStyle = D('#f2c46a'); g.textAlign = 'right'; g.fillText(b, 350, 190 + i * 62); g.textAlign = 'left'; });
  return texOf(c);
}
export function kafeIc(scene) {
  const g = new THREE.Group(); scene.add(g); const L = new THREE.Group(); scene.add(L);
  const X = KI.x, BZ = -3.6;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(9, 8), painted(woodTex({ base: '#a07a58', plank: 48, rep: [4, 3.5] }))); floor.rotation.x = -Math.PI / 2; floor.position.set(X, 0, -.6); g.add(floor);
  // duvarlar: arka (geniş pencere sağda), sol, sağ — deniz mavisi zeminde açık motifli duvar kâğıdı, altta ahşap lambri
  const wp = wallpaperTex({ base: '#6fa4b4', motif: '#8cbcc8', line: '#3f6a7a', rep: [1 / .85, 1 / .85], seed: 81 });
  const back = holedWall(9, 3.0, [.6, .85, 3.6, 2.55], painted(wp)); back.position.set(X, 0, BZ); g.add(back);
  plane(8, 3.0, painted(wallpaperTex({ base: '#6fa4b4', motif: '#8cbcc8', line: '#3f6a7a', rep: [1 / .85, 1 / .85], seed: 82 })), X - 4.5, 1.5, -.6, Math.PI / 2, g);
  plane(8, 3.0, painted(wp), X + 4.5, 1.5, -.6, -Math.PI / 2, g);
  const lam = painted(woodTex({ base: '#7a5236', rep: [3, 1], vertical: true }));
  box(3.6, .85, .03, lam, X - 2.6, .425, BZ + .03, g); box(.6, .85, .03, lam, X + 4.1, .425, BZ + .03, g); box(.6, .85, .03, lam, X + .3, .425, BZ + .03, g);
  box(9, .05, .06, flat('#f2e6cc'), X, .87, BZ + .05, g);
  box(.03, .85, 8, lam, X - 4.47, .425, -.6, g); box(.03, .85, 8, lam, X + 4.47, .425, -.6, g);
  // pencere: kasa, kayıt, pervaz; ardında gündüz denizi
  const winM = flat('#f4f0e6');
  box(3.12, .1, .22, winM, X + 2.1, .82, BZ + .04, g); box(3.12, .1, .12, winM, X + 2.1, 2.58, BZ, g);
  for (const x of [X + .57, X + 3.63]) box(.1, 1.8, .14, winM, x, 1.7, BZ, g);
  for (const x of [X + 1.6, X + 2.6]) box(.05, 1.7, .06, winM, x, 1.7, BZ - .03, g);
  box(3.0, .05, .06, winM, X + 2.1, 2.1, BZ - .03, g);
  const camHold = [X, 1.4, 2.4];
  const vis = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.0), vistaMat(daySeaTex(), { yaw: Math.atan2(X + 2.1 - camHold[0], BZ - .3 - camHold[2]) + Math.PI, az: 100 * DEG, el: [-12 * DEG, 30 * DEG], gain: 1.2 }));
  vis.position.set(X + 2.1, 1.7, BZ - .35); g.add(vis);
  // giriş kapısı (solda, arka duvarda): ardında soğuk gün ışığı; kanat içeri açılır (menteşe solda)
  const kasa = flat('#efe2c8'), dx0 = KI.door.x;
  box(.1, 2.24, .14, kasa, dx0 - .53, 1.12, BZ + .05, g); box(.1, 2.24, .14, kasa, dx0 + .53, 1.12, BZ + .05, g); box(1.16, .1, .14, kasa, dx0, 2.22, BZ + .05, g);
  const outside = plane(.96, 2.16, new THREE.MeshBasicMaterial({ color: HDR(1.35, 1.5, 1.75) }), dx0, 1.08, BZ + .015, 0, g); outside.layers.set(1);
  const pivot = new THREE.Group(); pivot.position.set(dx0 - .47, 0, BZ + .06); g.add(pivot);
  box(.94, 2.12, .05, painted(woodTex({ base: '#2f6a7a', rep: [1, 2], vertical: true })), .47, 1.06, .0, pivot);
  box(.6, .95, .02, new THREE.MeshLambertMaterial({ color: '#cfe4f4', emissive: '#4a6a8a' }), .47, 1.45, .03, pivot);
  box(.04, .16, .05, flat('#d8b44a'), .86, 1.0, .05, pivot);
  // menü panosu (sol duvarda değil, arka duvarda kapının sağında)
  box(.62, .82, .04, flat('#c9a64a'), X - 1.55, 1.75, BZ + .04, g);
  plane(.54, .72, painted(kafeMenu()), X - 1.55, 1.75, BZ + .065, 0, g);
  // tezgâh + tatlı vitrini (sağ duvar boyunca), espresso makinesi
  const cab = flat('#e8d8bc');
  box(.6, 1.0, 2.2, cab, X + 4.1, .5, -.4, g); box(.66, .05, 2.26, flat('#5a4a5a'), X + 4.1, 1.02, -.4, g);
  for (let i = 0; i < 3; i++) box(.02, .8, .62, flat('#c8b490'), X + 3.79, .48, -1.1 + i * .7, g);
  const vit = new THREE.Mesh(new THREE.BoxGeometry(.5, .32, .9), new THREE.MeshLambertMaterial({ color: '#e8f4ff', transparent: true, opacity: .35, depthWrite: false })); vit.position.set(X + 4.1, 1.21, -.75); vit.userData.noShadow = true; g.add(vit);
  for (let i = 0; i < 3; i++) { box(.14, .07, .14, flat('#c8a074'), X + 4.08, 1.09, -1.05 + i * .3, g); box(.14, .025, .14, flat('#5a3a2a'), X + 4.08, 1.14, -1.05 + i * .3, g); }   // tiramisu dilimleri
  box(.36, .42, .34, flat('#b8babd'), X + 4.1, 1.25, .25, g); box(.3, .06, .2, flat('#2a2632'), X + 4.0, 1.12, .25, g);
  // sarkıt lambalar (sönük-sıcak; görünür ama ana ışık pencere)
  const pend = [];
  for (const [px, pz] of [[KI.table.x, KI.table.z - .1], [KI.aycaTable.x, KI.aycaTable.z - .05]]) {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, .9, 6), flat('#2a2632')); cord.position.set(px, 2.55, pz); g.add(cord);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(.17, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), flat('#2f6a7a', { side: THREE.DoubleSide })); dome.position.set(px, 2.1, pz); dome.userData.noShadow = true; g.add(dome);
    const inner = new THREE.Mesh(new THREE.CircleGeometry(.16, 20), new THREE.MeshBasicMaterial({ color: HDR(1.8, 1.4, .85) })); inner.rotation.x = Math.PI / 2; inner.position.set(px, 2.102, pz); inner.layers.set(1); g.add(inner);
    glow(g, [px, 2.05, pz], '#ffc070', .6, .4);
    const pl = new THREE.PointLight('#ffc890', 1.2, 0, 1.6); pl.position.set(px, 1.95, pz); L.add(pl); pend.push(pl);
  }
  // masalar: üst tabla + yere kadar örtü (oturanların bacaklarını saklar), sandalye sırtları (oturanın arkasında)
  const table = (at, w, d, cloth) => {
    box(w + .08, .04, d + .08, flat('#c49a6c'), at.x, KI.top - .02, at.z, g);
    box(w, KI.top - .04, d, flat(cloth), at.x, (KI.top - .04) / 2, at.z, g);
    box(w + .002, .05, d + .002, flat(shade(cloth, .8)), at.x, .08, at.z, g);
  };
  table(KI.table, 1.5, .62, '#e8d6b0');
  table(KI.aycaTable, .9, .62, '#e8d6b0');
  const chairM = painted(woodTex({ base: '#6a4430', rep: [1, 1] }));
  for (const p of [KI.selin, KI.derya, KI.ayca]) { box(.46, .5, .04, chairM, p.x, .78, p.z - .22, g); for (const s of [-1, 1]) box(.04, .78, .04, chairM, p.x + s * .21, .39, p.z - .22, g); }
  // fincanlar: ön masada iki, Ayça'nın masasında bir
  const cups = [];
  for (const [x, z] of [[KI.table.x - .38, KI.table.z + .1], [KI.table.x + .4, KI.table.z + .12], [KI.aycaTable.x + .26, KI.aycaTable.z + .12]]) {
    const cg = new THREE.Group(); cg.position.set(x, KI.top, z); g.add(cg);
    const sau = new THREE.Mesh(new THREE.CylinderGeometry(.07, .06, .012, 20), flat('#f4f0ea')); sau.position.y = .006; cg.add(sau);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(.042, .034, .065, 18), flat('#f4f0ea')); cup.position.y = .045; cg.add(cup);
    const cof = new THREE.Mesh(new THREE.CircleGeometry(.038, 16), flat('#5a3420')); cof.rotation.x = -Math.PI / 2; cof.position.y = .076; cg.add(cof);
    cups.push(cg);
  }
  // büyük saksı (Ayça'nın masası ile ön masa arasında, sol önünde): Ayça'yı yarı saklar
  { const p = KI.plant; const pot = new THREE.Mesh(new THREE.CylinderGeometry(.24, .18, .5, 18), flat('#d8c8b0')); pot.position.set(p.x, .25, p.z); g.add(pot);
    for (let i = 0; i < 14; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(.2, 10, 8), flat(i % 2 ? '#4f9a5a' : '#3a7a4a')); l.scale.set(.42, 1.7, .42); const a = i * 2.4;
      l.position.set(p.x + Math.cos(a) * .2, .75 + (i % 4) * .17, p.z + Math.sin(a) * .14); l.rotation.z = Math.cos(a) * .55; l.rotation.x = Math.sin(a) * .35; g.add(l); } }
  // Ayça'nın telefonu (masada, ekranı yukarı; story ekranı çizer: api.pc / api.pTex)
  const phone = new THREE.Group(); phone.position.copy(KI.phone); phone.rotation.y = .25; scene.add(phone);
  phone.add(new THREE.Mesh(new THREE.BoxGeometry(.076, .01, .155), flat('#1e1c26')));
  const [pc] = cv(360, 720), pTex = texOf(pc); { const q = pc.getContext('2d'); q.fillStyle = '#0c0b12'; q.fillRect(0, 0, 360, 720); }
  const ps = new THREE.Mesh(new THREE.PlaneGeometry(.068, .142), new THREE.MeshBasicMaterial({ map: pTex, color: HDR(1.0, 1.0, 1.0) })); ps.rotation.x = -Math.PI / 2; ps.position.y = .0055; ps.layers.set(1); phone.add(ps);
  // ışık: ikindi güneşi pencereden (ANA, sıcak, kafes deseni) + pencerede görünen güneş; soğuk gökyüzü dolgusu, kapıdan soğuk gün ışığı
  const sunMap = gobo((q, s) => { q.fillStyle = '#fff'; for (const [x, y] of [[.08, .1], [.39, .1], [.7, .1], [.08, .53], [.39, .53], [.7, .53]]) q.fillRect(s * x, s * y, s * .27, s * .38); });
  const sun = keySpot('#ffd49a', 6.0, [X + 3.6, 3.6, BZ - 4.5], [X + .4, 0, -.9], 30 * DEG, { map: sunMap, far: 60 }); sun.decay = 0; L.add(sun); L.add(sun.target);
  const hemi = new THREE.HemisphereLight('#a8c4f0', '#6a5040', 1.25); L.add(hemi);
  const doorL = new THREE.PointLight('#cfe0ff', 0, 0, 1.3); doorL.position.set(dx0, 1.5, BZ + .6); L.add(doorL);
  const front = new THREE.PointLight('#ffe0c0', 1.4, 0, 1.5); front.position.set(X - .2, 1.9, 1.6); L.add(front);
  const winFill = new THREE.PointLight('#fff0d0', 1.6, 0, 1.3); winFill.position.set(X + 2.1, 1.6, BZ + .6); L.add(winFill);
  shadows(g);
  phone.traverse(m => { if (m.isMesh) m.castShadow = false; });
  return { g, L, sun, hemi, pivot, doorL, outside, phone, pc, pTex, cups, pend,
    setDoor(k) { pivot.rotation.y = -k * 1.35; doorL.intensity = 2.2 * k; } };
}

// ---------------------------------------------------------------- ATÖLYE (x ≈ 900), akşam, D16 "Yeni Sayfa"
// Ayça'nın kendi küçük tatlı atölyesi; kamera önden (+z) bakar. Önde tezgâh (üstü y = AT.top), Ayça tezgâhın ARKASINDA durur.
// Arka duvarda (z = -2.6) solda buzlu camlı giriş kapısı: ardında akşam mavisi (soğuk karşıt); camın ardında belirecek bir siluet
// (api.kisi, başta gizli). Tezgâhın üstünde, arka duvarda tabela "AYÇA'NIN ATÖLYESİ". ANA IŞIK: tezgâhın üstündeki iki sarkıt lamba
// (görünür, sıcak). Tezgâhta cam vitrin (pastalar) ve sağda bir tepsi tiramisu + tabakta bir dilim.
export const AT = { x: 900, top: .975, ayca: V(900.55, 0, -1.68), door: V(898.5, 0, -2.6), slice: V(900.98, .975, -.98), sign: V(900.5, 2.32, -2.55) };
function atolyeSign() {
  const [c, g] = cv(1024, 288); g.fillStyle = D('#2f5a54'); g.fillRect(0, 0, 1024, 288);
  g.strokeStyle = D('#e8c46a'); g.lineWidth = 12; g.strokeRect(14, 14, 996, 260);
  g.fillStyle = D('#f8ecd6'); g.textAlign = 'center'; g.font = '800 104px Poppins, sans-serif'; g.fillText("AYÇA'NIN", 512, 128);
  g.font = '700 84px Poppins, sans-serif'; g.fillText('ATÖLYESİ', 512, 222);
  g.fillStyle = D('#e8c46a'); for (const x of [120, 904]) { g.beginPath(); g.arc(x, 150, 26, 0, 6.29); g.fill(); g.fillStyle = D('#f8ecd6'); g.beginPath(); g.arc(x, 136, 10, 0, 6.29); g.fill(); g.fillStyle = D('#e8c46a'); }
  return texOf(c);
}
export function atolye(scene) {
  const g = new THREE.Group(); scene.add(g); const L = new THREE.Group(); scene.add(L);
  const X = AT.x, BZ = -2.6, dX = AT.door.x;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(8, 6.5), painted(tileFloorTex({ a: '#ecdcca', b: '#c89a94', line: '#8a5a5a', rep: [6, 5] }))); floor.rotation.x = -Math.PI / 2; floor.position.set(X, 0, -.4); g.add(floor);
  // duvarlar: pudra pembe zeminde açık motifli duvar kâğıdı; altta nane yeşili lambri
  const wp = wallpaperTex({ base: '#d8a4a8', motif: '#ecc4c4', line: '#9a5e66', rep: [1 / .8, 1 / .8], seed: 91 });
  const back = holedWall(8, 2.9, [dX - X - .5, 0, dX - X + .5, 2.15], painted(wp)); back.position.set(X, 0, BZ); g.add(back);
  plane(6.5, 2.9, painted(wallpaperTex({ base: '#d8a4a8', motif: '#ecc4c4', line: '#9a5e66', rep: [1 / .8, 1 / .8], seed: 92 })), X - 3.6, 1.45, -.4, Math.PI / 2, g);
  plane(6.5, 2.9, painted(wp), X + 3.6, 1.45, -.4, -Math.PI / 2, g);
  const lam = flat('#7aa894');
  box(dX - .5 - (X - 4), .9, .03, lam, (X - 4 + dX - .5) / 2, .45, BZ + .03, g);
  box(X + 4 - (dX + .5), .9, .03, lam, (X + 4 + dX + .5) / 2, .45, BZ + .03, g);
  box(8, .05, .06, flat('#f4ece0'), X, .92, BZ + .05, g);
  box(.03, .9, 6.5, lam, X - 3.57, .45, -.4, g); box(.03, .9, 6.5, lam, X + 3.57, .45, -.4, g);
  // kapı: kasa, çerçeveli kanat, buzlu cam; ardında akşam mavisi; camın üstünde küçük zil
  const kasa = flat('#f4ece0');
  box(.1, 2.24, .14, kasa, dX - .55, 1.12, BZ + .05, g); box(.1, 2.24, .14, kasa, dX + .55, 1.12, BZ + .05, g); box(1.2, .1, .14, kasa, dX, 2.2, BZ + .05, g);
  const outside = plane(1.0, 2.15, new THREE.MeshBasicMaterial({ color: HDR(.42, .55, 1.05) }), dX, 1.07, BZ - .5, 0, g);
  const fr = flat('#2f5a54');
  box(.96, .55, .05, fr, dX, .3, BZ + .02, g); box(.96, .32, .05, fr, dX, 1.96, BZ + .02, g);
  box(.17, 1.3, .05, fr, dX - .395, 1.15, BZ + .02, g); box(.17, 1.3, .05, fr, dX + .395, 1.15, BZ + .02, g);
  box(.04, .16, .05, flat('#d8b44a'), dX + .37, 1.0, BZ + .07, g);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(.62, 1.3), new THREE.MeshLambertMaterial({ color: '#dce6f4', emissive: '#3a4a74', transparent: true, opacity: .55, depthWrite: false }));
  glass.position.set(dX, 1.15, BZ + .02); glass.userData.noShadow = true; g.add(glass);
  { const b = new THREE.Mesh(new THREE.SphereGeometry(.05, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), flat('#d8b44a', { side: THREE.DoubleSide })); b.position.set(dX, 2.3, BZ + .12); b.userData.noShadow = true; g.add(b); }
  // camın ardındaki siluet (başta gizli): gövde + yumurta baş, koyu ve düz
  const kisi = new THREE.Group(); kisi.position.set(dX, 0, BZ - .25); g.add(kisi);
  const km = new THREE.MeshBasicMaterial({ color: HDR(.13, .12, .24) });
  { const b = new THREE.Mesh(new THREE.CapsuleGeometry(.24, .7, 6, 16), km); b.position.y = .95; b.scale.z = .5; kisi.add(b);
    const h = new THREE.Mesh(new THREE.SphereGeometry(.24, 18, 14), km); h.scale.set(1, 1.15, .7); h.position.y = 1.62; kisi.add(h); }
  kisi.traverse(o => { o.userData.noShadow = true; }); kisi.visible = false;
  // tabela (arka duvarda, tezgâhın üstünde)
  box(1.72, .5, .05, flat('#e8c46a'), AT.sign.x, AT.sign.y, BZ + .04, g);
  plane(1.64, .44, painted(atolyeSign()), AT.sign.x, AT.sign.y, BZ + .068, 0, g);
  // sağda raflar: kavanozlar, pasta standı
  const shelfM = painted(woodTex({ base: '#e8d4b8', rep: [1, 1] }));
  for (const y of [1.35, 1.75]) box(1.3, .04, .28, shelfM, X + 2.6, y, BZ + .15, g);
  const jarC = ['#e8a05a', '#c86a6a', '#f2d68a', '#8ab49a', '#d4a0c8'];
  for (let i = 0; i < 5; i++) for (const y of [1.37, 1.77]) { const j = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, .16, 14), flat(jarC[(i + (y > 1.5 ? 2 : 0)) % 5])); j.position.set(X + 2.1 + i * .25, y + .08, BZ + .15); g.add(j);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(.065, .065, .03, 14), flat('#f4ece0')); lid.position.set(X + 2.1 + i * .25, y + .175, BZ + .15); g.add(lid); }
  // tezgâh: gövde (krem, panelli), koyu tabla
  const cab = flat('#f0e2cc');
  box(2.3, AT.top - .04, .6, cab, X + .4, (AT.top - .04) / 2, -1.1, g);
  for (const dx of [-.75, 0, .75]) box(.66, .7, .02, flat('#7aa894'), X + .4 + dx, .48, -.79, g);
  box(2.42, .05, .72, flat('#5a4a5a'), X + .4, AT.top - .025, -1.08, g);
  // cam vitrin (solda), içinde pastalar
  const vit = new THREE.Mesh(new THREE.BoxGeometry(.9, .32, .5), new THREE.MeshLambertMaterial({ color: '#e8f4ff', transparent: true, opacity: .3, depthWrite: false })); vit.position.set(X - .25, AT.top + .16, -1.1); vit.userData.noShadow = true; g.add(vit);
  box(.92, .02, .52, flat('#c9a64a'), X - .25, AT.top + .33, -1.1, g);
  for (const [dx, col, top] of [[-.28, '#f4d0d8', '#e85a7a'], [0, '#f2e2b8', '#7a4a2a'], [.28, '#e8f0d8', '#8ab45a']]) {
    const ck = new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, .1, 20), flat(col)); ck.position.set(X - .25 + dx, AT.top + .06, -1.1); g.add(ck);
    const tp = new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, .02, 20), flat(top)); tp.position.set(X - .25 + dx, AT.top + .12, -1.1); g.add(tp); }
  // tiramisu tepsisi + tabakta bir dilim (önde, sağda)
  box(.3, .07, .2, flat('#e8d2a8'), X + .7, AT.top + .035, -1.12, g); box(.3, .015, .2, flat('#6a3e2a'), X + .7, AT.top + .077, -1.12, g);
  box(.32, .02, .22, flat('#c9c4cc'), X + .7, AT.top + .01, -1.12, g);
  const sl = AT.slice;
  { const pl = new THREE.Mesh(new THREE.CylinderGeometry(.1, .085, .015, 24), flat('#cfc4c0')); pl.position.set(sl.x, sl.y + .008, sl.z); g.add(pl);
    const s1 = box(.09, .03, .07, flat('#f2e2c0'), sl.x, sl.y + .03, sl.z, g); s1.rotation.y = .3;
    const s2 = box(.09, .022, .07, flat('#b88a5a'), sl.x, sl.y + .056, sl.z, g); s2.rotation.y = .3;
    const s3 = box(.09, .012, .07, flat('#5a3424'), sl.x, sl.y + .073, sl.z, g); s3.rotation.y = .3;
    const sp = box(.012, .006, .12, flat('#c8ccd4'), sl.x + .07, sl.y + .02, sl.z + .02, g); sp.rotation.y = -.4; }
  // tezgâhın sağ ucunda vazoda çiçek
  { const v = new THREE.Mesh(new THREE.CylinderGeometry(.05, .04, .18, 14), flat('#3a7ab8')); v.position.set(X + 1.42, AT.top + .09, -1.18); g.add(v);
    for (let i = 0; i < 5; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(.035, 10, 8), flat(i % 2 ? '#f2d04a' : '#f4f0ea')); f.position.set(X + 1.42 + Math.cos(i * 1.3) * .05, AT.top + .24 + (i % 2) * .04, -1.18 + Math.sin(i * 1.3) * .04); g.add(f); } }
  // önde solda büyük saksı
  { const pot = new THREE.Mesh(new THREE.CylinderGeometry(.2, .15, .42, 18), flat('#e8e0d4')); pot.position.set(X - 2.5, .21, -1.4); g.add(pot);
    for (let i = 0; i < 10; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(.18, 10, 8), flat(i % 2 ? '#4f9a5a' : '#3a7a4a')); l.scale.set(.45, 1.6, .45); const a = i * 2.4;
      l.position.set(X - 2.5 + Math.cos(a) * .16, .7 + (i % 3) * .15, -1.4 + Math.sin(a) * .12); l.rotation.z = Math.cos(a) * .5; g.add(l); } }
  // tavan (geniş planlarda üstte boşluk kalmasın)
  { const c = new THREE.Mesh(new THREE.PlaneGeometry(8, 6.5), flat('#e8d8cc')); c.rotation.x = Math.PI / 2; c.position.set(X, 2.9, -.4); g.add(c); }
  // sarkıt lambalar (ANA IŞIK): tezgâhın üstünde iki sıcak kubbe
  for (const px of [X - .05, X + .95]) {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, .7, 6), flat('#2a2632')); cord.position.set(px, 2.6, -1.15); g.add(cord);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(.16, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), flat('#2f5a54', { side: THREE.DoubleSide })); dome.position.set(px, 2.25, -1.15); dome.userData.noShadow = true; g.add(dome);
    const inner = new THREE.Mesh(new THREE.CircleGeometry(.15, 20), new THREE.MeshBasicMaterial({ color: HDR(2.1, 1.6, .95) })); inner.rotation.x = Math.PI / 2; inner.position.set(px, 2.252, -1.15); inner.layers.set(1); g.add(inner);
    glow(g, [px, 2.2, -1.15], '#ffc070', .7, .45);
  }
  const key = keySpot('#ffc890', 4.0, [X + .45, 2.3, -.9], [X + .4, .6, -1.5], 62 * DEG, { penumbra: .75 }); L.add(key); L.add(key.target);
  // dolgu: kapı camından soğuk akşam mavisi, gökyüzü yarıküresi; önden zayıf sıcak (yüzler için)
  const doorL = new THREE.PointLight('#8fa8ff', 2.0, 0, 1.3); doorL.position.set(dX, 1.5, BZ + .5); L.add(doorL);
  const hemi = new THREE.HemisphereLight('#9aa8e0', '#5a4048', 1.0); L.add(hemi);
  const front = new THREE.PointLight('#ffd8b0', 1.5, 0, 1.5); front.position.set(X + .2, 1.8, 1.5); L.add(front);
  shadows(g);
  return { g, L, key, hemi, kisi, outside, glass, doorL };
}

// ---------------------------------------------------------------- SAHİL (x ≈ 1000), gün batımı, D20 "Saat"
// Derya ile Nihat'ın eski fotoğrafındaki sahil; kamera önden (+z) bakar. Önde bele kadar taş duvar (üstü y = SH.top, masa gibi kullanılır),
// Ayça (sağ) ve Nihat (sol) duvarın ARKASINDA durur. Arkada korkuluk, deniz ve ANA IŞIK: ufka inen güneş (görünür, sıcak);
// soğuk karşıt: mor gökyüzü ve denizden gelen mavi dolgu. Solda sokak feneri, korkulukta can simidi, sağda bank.
export const SH = { x: 1000, top: .95, ayca: V(1000.5, 0, -1.65), nihat: V(999.55, 0, -1.65), sun: V(1000.3, 4.2, -14) };
function sunsetSeaTex(w = 4096, h = 2048) {
  // panorama: 100° geniş, yükseklik -12°…30°; ufuk 0°'de; güneş ortada, alçakta; denizde ışık yolu
  const [c, g] = cv(w, h), az = 100, e0 = -12, e1 = 30, X = r => w * (.5 + r / az), Y = e => h * (1 - (e - e0) / (e1 - e0)), s = w / az, R = rng(107);
  const INK = 'rgba(52,26,64,.8)';
  let gr = g.createLinearGradient(0, Y(e1), 0, Y(0));
  gr.addColorStop(0, D('#5a5ab0')); gr.addColorStop(.4, D('#a878b8')); gr.addColorStop(.72, D('#f09a88')); gr.addColorStop(1, D('#ffd48a'));
  g.fillStyle = gr; g.fillRect(0, 0, w, Y(0));
  const sx = X(-1), sy = Y(6.5), sr = 2.3 * s;
  const halo = g.createRadialGradient(sx, sy, sr * .7, sx, sy, sr * 6); halo.addColorStop(0, 'rgba(255,226,150,.85)'); halo.addColorStop(1, 'rgba(255,170,110,0)');
  g.fillStyle = halo; g.fillRect(sx - sr * 7, sy - sr * 7, sr * 14, sr * 14);
  g.fillStyle = D('#fff0b8'); g.beginPath(); g.arc(sx, sy, sr, 0, 6.29); g.fill();
  // ince, yatay akşam bulutları
  for (const [r, e, k] of [[-18, 13, 1.5], [10, 15, 1.2], [26, 9, 1.4], [-34, 8, 1.2], [-7, 20, 1.3], [38, 19, 1.5], [15, 23, 1]]) {
    const x = X(r), y = Y(e), u = s * k; g.fillStyle = D(e > 14 ? '#d89ac0' : '#ffc0a0');
    for (const [dx, dy, a, b] of [[0, 0, 4, .45], [-1.6, -.4, 2.2, .4], [1.8, .35, 2.6, .35]]) { g.beginPath(); g.ellipse(x + dx * u, y + dy * u, a * u, b * u, 0, 0, 6.29); g.fill(); } }
  // karşı kıyı
  g.fillStyle = D('#8a5a92'); g.beginPath(); g.moveTo(0, Y(0));
  for (let x = 0; x <= w; x += 32) g.lineTo(x, Y(1.3 + Math.sin(x / 280) * .8 + Math.sin(x / 100) * .3)); g.lineTo(w, Y(0)); g.closePath(); g.fill();
  g.strokeStyle = INK; g.lineWidth = 4; g.stroke();
  for (let i = 0; i < 200; i++) { g.fillStyle = D('#ffd88a'); g.globalAlpha = .5 + R() * .5; g.fillRect(R() * w, Y(.15 + R()), 5, 5); } g.globalAlpha = 1;
  // deniz + güneş yolu
  gr = g.createLinearGradient(0, Y(0), 0, h); gr.addColorStop(0, D('#c87a98')); gr.addColorStop(.35, D('#6a5aa8')); gr.addColorStop(1, D('#3a4488'));
  g.fillStyle = gr; g.fillRect(0, Y(0), w, h - Y(0));
  for (let i = 0; i < 800; i++) { const y = Y(-R() * 12), x = R() * w; g.strokeStyle = D(R() < .5 ? '#a878b8' : '#4a4a98'); g.lineWidth = 2 + R() * 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 20 + R() * 80, y); g.stroke(); }
  for (let i = 0; i < 380; i++) { const e = -R() * 12, sp = (1 + -e * .7) * s * .7; g.fillStyle = D(R() < .6 ? '#ffe09a' : '#ffb880'); g.globalAlpha = .5 + R() * .5; g.fillRect(sx + (R() - .5) * sp * 2, Y(e), 14 + R() * 40, 4 + R() * 3); }
  g.globalAlpha = 1;
  g.strokeStyle = INK; g.lineWidth = 5; g.lineCap = 'round';
  for (const [r, e] of [[-6, 11], [-4, 12.6], [7, 11.5], [-22, 10]]) { const x = X(r), y = Y(e), u = s * .55; g.beginPath(); g.moveTo(x - u, y); g.quadraticCurveTo(x - u * .5, y - u * .6, x, y); g.quadraticCurveTo(x + u * .5, y - u * .6, x + u, y); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function stoneTex({ w = 512, h = 256, rep = [1, 1] } = {}) {
  const [c, g] = cv(w, h), R = rng(61); g.fillStyle = '#8a7a86'; g.fillRect(0, 0, w, h);
  const rows = 4, rh = h / rows;
  for (let r = 0; r < rows; r++) { let x = r % 2 ? -50 : 0; const sh = [128, 96, 144, 80, 64]; for (let i = 0; x < w; i++) { const bw = sh[(i + r * 2) % 5]; g.fillStyle = shade(['#d8bca8', '#c8a89c', '#e0c8b0', '#bca0a0'][Math.floor(R() * 4)], .95 + R() * .08); g.beginPath(); g.roundRect(x + 3, r * rh + 3, bw - 6, rh - 6, 10); g.fill(); g.strokeStyle = '#6a5566'; g.lineWidth = 3; g.stroke(); x += bw; } }
  return texOf(c, rep);
}
export function sahil(scene) {
  const g = new THREE.Group(); scene.add(g); const L = new THREE.Group(); scene.add(L);
  const X = SH.x;
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(16, 9), painted(tileFloorTex({ a: '#d0a894', b: '#b88e88', line: '#7a5a68', rep: [10, 5.6] }))); fl.rotation.x = -Math.PI / 2; fl.position.set(X, 0, -.2); g.add(fl);
  const vis = new THREE.Mesh(new THREE.PlaneGeometry(46, 18), vistaMat(sunsetSeaTex(), { yaw: Math.PI, az: 100 * DEG, el: [-12 * DEG, 30 * DEG], gain: 1.05 }));
  vis.position.set(X, 6, -11); g.add(vis);
  // arka korkuluk: alçak taş set, direkler, küpeşte
  box(16, .3, .35, painted(stoneTex({ rep: [8, .5] })), X, .15, -4.6, g);
  const bar = flat('#4a3a5e');
  for (let x = X - 7.75; x < X + 8; x += .5) box(.035, .6, .035, bar, x, .6, -4.6, g);
  box(16, .06, .09, flat('#7a4a52'), X, .93, -4.6, g);
  // öndeki taş duvar (masa yüksekliğinde) + düz kapak taşı
  box(5.2, SH.top - .06, .46, painted(stoneTex({ rep: [3, 1] })), X, (SH.top - .06) / 2, -1.08, g);
  box(5.36, .06, .6, flat('#d2c8c4'), X, SH.top - .03, -1.08, g);
  // sokak feneri (solda, sönük)
  const post = new THREE.Mesh(new THREE.CylinderGeometry(.045, .07, 2.9, 12), bar); post.position.set(X - 2.1, 1.45, -3.6); g.add(post);
  const lan = new THREE.Mesh(new THREE.CylinderGeometry(.16, .1, .32, 8), flat('#f4dca8')); lan.position.set(X - 2.1, 3.05, -3.6); g.add(lan);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(.02, .2, .12, 8), bar); cap.position.set(X - 2.1, 3.27, -3.6); g.add(cap);
  // can simidi (korkulukta, solda)
  for (let i = 0; i < 8; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(.22, .06, 10, 8, Math.PI / 4), flat(i % 2 ? '#f4ece0' : '#d8484a')); t.position.set(X - 1.25, .68, -4.48); t.rotation.z = i * Math.PI / 4; g.add(t); }
  // bank (sağda)
  const wd = painted(woodTex({ base: '#a8684a', rep: [2, 1] }));
  for (const z of [-3.5, -3.34, -3.18]) box(1.3, .04, .13, wd, X + 1.9, .46, z, g);
  for (const y of [.66, .84]) box(1.3, .12, .04, wd, X + 1.9, y, -3.6, g);
  for (const dx of [-.55, .55]) { box(.05, .46, .4, bar, X + 1.9 + dx, .23, -3.35, g); box(.05, .5, .05, bar, X + 1.9 + dx, .68, -3.64, g); }
  // ışık: güneş (arkadan, sıcak), gök dolgusu (mor-mavi), önden yumuşak sıcak
  const key = keySpot('#ffb070', 3.6, [SH.sun.x, SH.sun.y, SH.sun.z + 4], [X, 0, -1.2], 40 * DEG, { penumbra: .6, far: 30 }); L.add(key); L.add(key.target);
  const hemi = new THREE.HemisphereLight('#d0c0f0', '#b08a90', 2.6); L.add(hemi);
  const front = new THREE.PointLight('#ffe4d0', 5.5, 0, 1.1); front.position.set(X - .4, 2.6, 2.6); L.add(front);
  shadows(g);
  return { g, L, key, hemi, front };
}

// ---------------------------------------------------------------- DEPO KORİDORU (x ≈ 1100), gece yarısı, D21 "Tanık"
// Kiralık depoların koridoru; kamera önden (+z) bakar. Arka duvarda (z = -2.6) üç turuncu kepenk: 11, 12 (ortada, x = DP.door.x), 13.
// 12 numaranın kepengi yerden biraz aralık: altından SICAK ışık sızar (api.setLight(0..1)); içeride gezen ayaklar: api.feet (x'i story oynatır).
// Ayça kepengin ÖNÜNDE, sağda durur. ANA IŞIK: tavandaki soğuk floresan (görünür); sıcak karşıt: kapı altındaki ışık.
// Kepengin sürgüsünde asma kilit (DP.lock), açık durur.
export const DP = { x: 1100, ayca: V(1100.42, 0, -1.85), door: V(1099.85, 0, -2.6), lock: V(1099.78, 1.04, -2.5), gap: .17 };
function shutterTex() {
  const [c, g] = cv(512, 1024); g.fillStyle = D('#d8743a'); g.fillRect(0, 0, 512, 1024);
  for (let y = 0; y < 1024; y += 64) { g.fillStyle = D('#ee9454'); g.fillRect(0, y + 6, 512, 16); g.fillStyle = D('#b85a30'); g.fillRect(0, y + 44, 512, 12); g.fillStyle = D('#6a2e2e'); g.fillRect(0, y + 58, 512, 5); }
  const R = rng(43); g.globalAlpha = .35; for (let i = 0; i < 26; i++) { g.strokeStyle = D(R() < .5 ? '#8a4030' : '#f4b47a'); g.lineWidth = 3; const x = R() * 512, y = R() * 1024; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 20 + R() * 40, y + R() * 8); g.stroke(); } g.globalAlpha = 1;
  return texOf(c);
}
function depoSign(no) {
  const [c, g] = cv(512, 192); g.fillStyle = D('#2c3a6a'); g.fillRect(0, 0, 512, 192); g.strokeStyle = D('#f4ece0'); g.lineWidth = 10; g.strokeRect(12, 12, 488, 168);
  g.fillStyle = D('#f8f2e6'); g.textAlign = 'center'; g.font = '800 108px Poppins, sans-serif'; g.fillText('DEPO ' + no, 256, 134); return texOf(c);
}
export function depo(scene) {
  const g = new THREE.Group(); scene.add(g); const L = new THREE.Group(); scene.add(L);
  const X = DP.x, BZ = DP.door.z, dX = DP.door.x;
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(9, 8), painted(tileFloorTex({ a: '#7c8098', b: '#72768e', line: '#4c4e68', rep: [6, 5.4] }))); fl.rotation.x = -Math.PI / 2; fl.position.set(X, 0, .4); g.add(fl);
  const st = new THREE.Mesh(new THREE.PlaneGeometry(9, .09), flat('#e0b83a')); st.rotation.x = -Math.PI / 2; st.position.set(X, .004, -1.25); g.add(st);
  const cl = new THREE.Mesh(new THREE.PlaneGeometry(9, 8), flat('#5a5e84')); cl.rotation.x = Math.PI / 2; cl.position.set(X, 2.95, .4); g.add(cl);
  // arka duvar: sütunlar + üst kiriş (kepenklerin arası); üstte boru
  const wall = flat('#8088b4'), band = flat('#4a5488');
  for (const px of [dX - 2.85, dX - .95, dX + .95, dX + 2.85]) { box(.2, 2.95, .22, wall, px, 1.475, BZ + .02, g); box(.21, .5, .23, band, px, .25, BZ + .02, g); }
  box(9, .85, .2, wall, X, 2.53, BZ, g); box(9, .07, .24, band, X, 2.13, BZ + .02, g);
  { const pipe = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, 9, 12), flat('#c8586a')); pipe.rotation.z = Math.PI / 2; pipe.position.set(X, 2.8, BZ + .2); g.add(pipe); }
  // kepenkler
  const sm = painted(shutterTex());
  for (const [no, k, y0] of [[11, -1, .02], [12, 0, DP.gap], [13, 1, .02]]) {
    const cx = dX + k * 1.9, hh = 2.1 - y0; box(1.7, hh, .06, sm, cx, y0 + hh / 2, BZ - .04, g); box(1.7, .07, .09, flat('#8a8ea8'), cx, y0 + .035, BZ - .03, g);
    plane(.72, .27, painted(depoSign(no)), cx, 2.42, BZ + .108, 0, g);
  }
  // sürgü + açık asma kilit
  box(.34, .05, .03, flat('#b8bccc'), DP.lock.x, DP.lock.y + .085, BZ + .02, g); box(.05, .12, .04, flat('#8a8ea8'), DP.lock.x, DP.lock.y + .085, BZ + .03, g);
  const lock = new THREE.Group(); lock.position.copy(DP.lock); lock.rotation.z = .14; g.add(lock);
  box(.1, .085, .035, flat('#d8a83a'), 0, -.045, 0, lock); box(.014, .03, .004, flat('#4a3420'), 0, -.05, .021, lock);
  { const a = new THREE.Mesh(new THREE.TorusGeometry(.032, .008, 8, 20, Math.PI), flat('#d4d8e4')); a.position.set(0, .04, 0); lock.add(a);
    const l1 = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, .05, 8), flat('#d4d8e4')); l1.position.set(.032, .018, 0); lock.add(l1);
    const l2 = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, .018, 8), flat('#d4d8e4')); l2.position.set(-.032, .034, 0); lock.add(l2); }   // sol ucu boşta: kilit AÇIK
  // kapı altındaki ışık: içerisi (parlak düzlem) + yere vuran ışık + sıcak nokta ışık
  const inM = new THREE.MeshBasicMaterial({ color: HDR(0, 0, 0) });
  const inside = new THREE.Mesh(new THREE.PlaneGeometry(1.7, .34), inM); inside.position.set(dX, .16, BZ - .45); g.add(inside);
  const inFloor = new THREE.Mesh(new THREE.PlaneGeometry(1.7, .5), inM); inFloor.rotation.x = -Math.PI / 2; inFloor.position.set(dX, .003, BZ - .22); g.add(inFloor);
  const [sc, sg] = cv(256, 256); { const gr = sg.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(.3, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); sg.fillStyle = gr; sg.beginPath(); sg.moveTo(26, 0); sg.lineTo(230, 0); sg.lineTo(256, 256); sg.lineTo(0, 256); sg.fill(); }
  const spM = new THREE.MeshBasicMaterial({ map: texOf(sc), color: HDR(1.5, .95, .42), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  const spill = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.15), spM); spill.rotation.x = -Math.PI / 2; spill.position.set(dX, .008, BZ + .55); g.add(spill);
  const warm = new THREE.PointLight('#ffb060', 0, 4, 1.4); warm.position.set(dX, .12, BZ + .35); L.add(warm);
  // içerideki ayaklar: kapı aralığında iki koyu gölge + yere uzayan gölgeleri
  const feet = new THREE.Group(); feet.position.set(dX - 1.3, 0, 0); feet.visible = false; g.add(feet);
  { const fm = new THREE.MeshBasicMaterial({ color: HDR(.07, .04, .08) }), sh = new THREE.MeshBasicMaterial({ color: '#2a2440', transparent: true, opacity: .62, depthWrite: false });
    for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.BoxGeometry(.13, .5, .1), fm); b.position.set(s * .12, .25, BZ - .24); feet.add(b);
      const q = new THREE.Mesh(new THREE.PlaneGeometry(.15, .8), sh); q.rotation.x = -Math.PI / 2; q.position.set(s * .13, .012, BZ + .42); feet.add(q); }
    feet.traverse(o => { o.userData.noShadow = true; }); }
  // tavandaki floresan (ANA IŞIK, görünür)
  box(1.5, .05, .2, flat('#c8cce0'), X - .05, 2.92, -1.75, g);
  const tube = new THREE.Mesh(new THREE.BoxGeometry(1.36, .05, .09), new THREE.MeshBasicMaterial({ color: HDR(1.15, 1.45, 1.8) })); tube.position.set(X - .05, 2.87, -1.75); tube.layers.set(1); tube.userData.noShadow = true; g.add(tube);
  const halo = glow(g, [X - .05, 2.82, -1.7], '#a8c4ff', 1.3, .5);
  const key = keySpot('#bcccff', 3.4, [X - .05, 2.8, -.9], [dX, .7, -2.4], 64 * DEG, { penumbra: .8 }); L.add(key); L.add(key.target);
  const hemi = new THREE.HemisphereLight('#98a8f0', '#4a4470', 1.5); L.add(hemi);
  const front = new THREE.PointLight('#c8ccff', 1.3, 0, 1.3); front.position.set(X + .2, 1.8, 1.4); L.add(front);
  shadows(g);
  const api = { g, L, key, lock, feet, halo, setLight(k) { inM.color.setRGB(.12 + 1.35 * k, .09 + .82 * k, .12 + .26 * k); spM.opacity = .42 * k; warm.intensity = 1.0 * k; } };
  api.setLight(1);
  return api;
}

// ---------------------------------------------------------------- DEPO 12'NİN İÇİ (x ≈ 1200), gece, D22 "Depo 12"
// Derya'nın gizli deposu; kamera önden (+z) bakar. Arka duvarda mantar pano: Ayça'nın on beş yıllık fotoğrafları, kırmızı ipler.
// Önde masa (üstü y = DI.top): imza denemeleri (api.sheets) ve çöp torbası (sağda). Derya masanın ARKASINDA durur.
// ANA IŞIK: masanın üstünde sarkan çıplak sıcak ampul (görünür); soğuk karşıt: soldan koridorun mavi ışığı.
export const DI = { x: 1200, top: .86, derya: V(1200.12, 0, -1.72), sheet: V(1199.86, .866, -1.0), bag: V(1200.66, .86, -1.08), lamp: V(1199.8, 2.12, -1.35) };
function panoTex() {
  const [c, g] = cv(1800, 1000), R = rng(77); g.fillStyle = '#b88a5c'; g.fillRect(0, 0, 1800, 1000);
  for (let i = 0; i < 1500; i++) { g.fillStyle = R() < .5 ? '#a67a4e' : '#c89a6c'; g.fillRect(R() * 1800, R() * 1000, 8, 5); }
  const ink = '#2a1a2c', P = [];
  const foto = (x, y, w, h, bg, cloth, yil, rot) => { g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = 'rgba(60,30,30,.35)'; g.fillRect(-w / 2 + 8, -h / 2 + 10, w, h); g.fillStyle = '#f8f2e8'; g.fillRect(-w / 2, -h / 2, w, h); g.strokeStyle = ink; g.lineWidth = 4; g.strokeRect(-w / 2, -h / 2, w, h);
    g.save(); g.beginPath(); g.rect(-w / 2 + 14, -h / 2 + 14, w - 28, h - 62); g.clip(); g.fillStyle = bg; g.fillRect(-w / 2, -h / 2, w, h);
    const r = w * .23; g.fillStyle = '#4a2a1e'; g.beginPath(); g.ellipse(0, -8, r * 1.28, r * 1.35, 0, 0, 6.29); g.fill(); g.fillRect(-r * 1.2, -8, r * 2.4, h * .3);
    g.fillStyle = cloth; g.lineWidth = 5; g.beginPath(); g.roundRect(-r * .8, r * .7, r * 1.6, h, 24); g.fill(); g.stroke();
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(0, 0, r, r * .93, 0, 0, 6.29); g.fill(); g.stroke(); g.fillStyle = ink; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * r * .32, -r * .05, r * .13, 0, Math.PI); g.fill(); } g.lineWidth = 4; g.beginPath(); g.arc(0, r * .28, r * .24, .3, Math.PI - .3); g.stroke(); g.restore();
    g.fillStyle = '#b8323a'; g.textAlign = 'center'; g.font = '800 34px Poppins, sans-serif'; g.fillText(yil, 0, h / 2 - 14); g.fillStyle = '#e8394a'; g.beginPath(); g.arc(0, -h / 2 + 6, 11, 0, 6.29); g.fill(); g.stroke(); g.restore(); P.push([x, y - h / 2 + 8]); };
  const bg = ['#8ac0e0', '#f0c88a', '#c8a0d8', '#a0d0a0', '#f0a898'], cl = ['#4f8a78', '#d6c2e6', '#c86a7a', '#5a7ac0', '#e0a050'];
  let k = 0; for (const [y, xs] of [[250, [180, 480, 790, 1090, 1370, 1640]], [690, [260, 590, 900, 1210, 1540]]]) for (const x of xs) { foto(x, y, 230, 300, bg[k % 5], cl[(k * 2) % 5], String(2012 + k + (k > 5 ? 2 : 0)), (R() - .5) * .16); k++; }
  g.strokeStyle = '#d8303a'; g.lineWidth = 5; g.beginPath(); [0, 6, 1, 7, 2, 8, 3, 9, 4, 10, 5].forEach((i, n) => n ? g.lineTo(...P[i]) : g.moveTo(...P[i])); g.stroke();
  return texOf(c);
}
function imzaTex(seed = 1) {
  const [c, g] = cv(420, 560), R = rng(seed); g.fillStyle = '#f8f4ec'; g.fillRect(0, 0, 420, 560); g.lineCap = 'round'; g.lineJoin = 'round';
  for (let r = 0; r < 6; r++) { const y = 62 + r * 84, j = () => (R() - .5) * 10; g.strokeStyle = '#2a3a8a'; g.lineWidth = 6; g.beginPath(); g.moveTo(60 + j(), y + 24); g.bezierCurveTo(90, y - 60 + j(), 112, y - 46, 116 + j(), y + 26); g.moveTo(74, y + 4); g.lineTo(122, y); g.moveTo(140, y - 4); g.quadraticCurveTo(152, y + 34 + j(), 172, y); g.quadraticCurveTo(166, y + 60, 146, y + 44); g.moveTo(206, y - 2); g.quadraticCurveTo(180, y + 10, 206, y + 24); g.quadraticCurveTo(232, y - 20, 246, y + 10); g.quadraticCurveTo(270, y + 40, 360 + j(), y + j()); g.stroke();
    if (r < 5) { g.strokeStyle = '#d8394a'; g.lineWidth = 7; g.beginPath(); g.moveTo(374, y - 14); g.lineTo(402, y + 18); g.moveTo(402, y - 14); g.lineTo(374, y + 18); g.stroke(); } else { g.strokeStyle = '#3a9a5a'; g.lineWidth = 9; g.beginPath(); g.moveTo(368, y + 4); g.lineTo(382, y + 20); g.lineTo(408, y - 18); g.stroke(); } }
  return texOf(c);
}
export function depoIc(scene) {
  const g = new THREE.Group(); scene.add(g); const L = new THREE.Group(); scene.add(L); const X = DI.x, BZ = -2.6;
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), painted(tileFloorTex({ a: '#7a6a78', b: '#70606e', line: '#4a3a50', rep: [4, 4] }))); fl.rotation.x = -Math.PI / 2; fl.position.set(X, 0, 0); g.add(fl);
  plane(6, 3, painted(wallpaperTex({ base: '#6a5a82', motif: '#7a6a94', line: '#4a3c60', rep: [4, 2], seed: 14 })), X, 1.5, BZ, 0, g);
  const cl = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), flat('#4a3e5e')); cl.rotation.x = Math.PI / 2; cl.position.set(X, 2.9, 0); g.add(cl);
  box(3.0, 1.72, .05, flat('#7a4a32'), X, 1.72, BZ + .04, g); plane(2.88, 1.6, new THREE.MeshLambertMaterial({ map: panoTex(), emissive: '#2a2024' }), X, 1.72, BZ + .07, 0, g);
  // kartonlar
  const kt = flat('#c8986a'), bant = flat('#a87648');
  for (const [x, y, z, s] of [[-1.35, 0, -2.0, .62], [-1.4, .5, -2.05, .5], [1.4, 0, -2.05, .6], [1.36, .48, -2.1, .48]]) { box(s, s * .8, s * .8, kt, X + x, y + s * .4, z, g); box(s * .16, s * .81, s * .81, bant, X + x, y + s * .4, z, g); }
  // masa
  box(2.3, .06, .78, painted(woodTex({ base: '#a8764e', rep: [2, 1] })), X, DI.top - .03, -1.0, g); box(2.16, .12, .68, flat('#6a4636'), X, DI.top - .12, -1.0, g);
  for (const dx of [-1.03, 1.03]) for (const z of [-1.3, -.7]) box(.07, DI.top - .1, .07, flat('#6a4636'), X + dx, (DI.top - .1) / 2, z, g);
  const sheets = []; [[0, 0, .08], [-.27, .03, -.16], [.25, -.07, -.1]].forEach(([dx, dz, r], i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(.21, .28), new THREE.MeshBasicMaterial({ map: imzaTex(i + 3), color: HDR(.92, .86, .8) })); m.rotation.order = 'YXZ'; m.rotation.set(-Math.PI / 2, r, 0); m.position.set(DI.sheet.x + dx, DI.sheet.y + i * .0015, DI.sheet.z + dz); g.add(m); sheets.push(m); });
  // çöp torbası (masanın üstünde, ağzı açık)
  { const b = new THREE.Mesh(new THREE.SphereGeometry(.2, 18, 12), flat('#4a4a72')); b.scale.set(1, .95, .8); b.position.set(DI.bag.x, DI.top + .17, DI.bag.z); g.add(b); const n = new THREE.Mesh(new THREE.CylinderGeometry(.17, .1, .12, 18, 1, true), flat('#5c5c88', { side: THREE.DoubleSide })); n.position.set(DI.bag.x, DI.top + .38, DI.bag.z); g.add(n); }
  // çıplak ampul (ANA IŞIK)
  const P = DI.lamp; { const co = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, .74, 6), flat('#2a2632')); co.position.set(P.x, P.y + .43, P.z); g.add(co); const so = new THREE.Mesh(new THREE.CylinderGeometry(.028, .028, .07, 12), flat('#8a7a5a')); so.position.set(P.x, P.y + .07, P.z); g.add(so); }
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(.055, 16, 12), new THREE.MeshBasicMaterial({ color: HDR(2.3, 1.7, .9) })); bulb.position.copy(P); bulb.layers.set(1); bulb.userData.noShadow = true; g.add(bulb); glow(g, [P.x, P.y, P.z], '#ffc070', 1.0, .55);
  const key = keySpot('#ffc890', 4.4, [P.x, P.y + .25, P.z + .5], [X, .9, -2.1], 74 * DEG, { penumbra: .8 }); L.add(key); L.add(key.target);
  const cool = new THREE.PointLight('#7a94ff', 1.8, 0, 1.3); cool.position.set(X - 2.2, 1.2, .8); L.add(cool);
  const hemi = new THREE.HemisphereLight('#a0a0e0', '#5a4048', 1.3); L.add(hemi);
  const front = new THREE.PointLight('#ffd8b0', 1.8, 0, 1.4); front.position.set(X, 1.9, 1.2); L.add(front);
  shadows(g); return { g, L, key, sheets };
}
