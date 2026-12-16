// Çapkın Nihat: sabit kadro. Her bölüm aynı görünüşleri kullanır (karakter tutarlılığı).
export const LOOK = {
  // Ayça: 34, sakin, dikkatli; uzun koyu kestane saç, yeşil hırka (evde), kirpik
  ayca: { id: 'ayca', hairStyle: 'long', hair: '#4a2a1e', part: -1, lashes: true, cloth: '#4f8a78', clothDark: '#2f5c4e', collar: false, buttons: '#e8dcc0', height: 1.64, headW: 268, headH: 252 },
  // Nihat: 38, kendini beğenmiş; jöleli geriye taranmış siyah saç, bordo gömlek, altın zincir
  nihat: { id: 'nihat', hairStyle: 'slick', hair: '#1f1a22', sideburns: true, cloth: '#8a2a3a', clothDark: '#5a1626', chain: true, height: 1.78, headW: 282, headH: 262 },
  // Selin: alt kat komşusu (Daire 3), kısa sarı bob saç, kırmızı elbise, kirpik, allık; kokusu vanilya
  selin: { id: 'selin', hairStyle: 'bob', hair: '#e8c25a', part: 1, lashes: true, blush: true, cloth: '#c8303a', clothDark: '#86182a', collar: false, height: 1.66, headW: 262, headH: 248 },
  // Derya: Ayça'nın en yakın arkadaşı (on beş yıllık); koyu kıvırcık saç (bob, koyu), sarı kazak, kirpik; sakin, fazla sakin
  derya: { id: 'derya', hairStyle: 'bob', hair: '#1a1418', part: 1, lashes: true, cloth: '#e0b23a', clothDark: '#9a7418', collar: true, height: 1.62, headW: 274, headH: 254 },
  // Polis memuru (D22): lacivert üniforma, altın düğme, kısa saç; konuşmaz
  polis: { id: 'polis', hairStyle: 'short', hair: '#3a2c28', cloth: '#2c4a8a', clothDark: '#1a2c5c', collar: true, buttons: '#e8c25a', height: 1.8, headW: 276, headH: 258 },
};
