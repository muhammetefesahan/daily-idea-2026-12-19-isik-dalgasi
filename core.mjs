// Işık Dalgası — hesap çekirdeği (arayüzden bağımsız, test edilebilir)
// Herkes aynı gösteri kodunu girer. Her telefon kendi koltuk numarasından ve kendi saatinden,
// o anda hangi rengi göstereceğini hesaplar. İnternet ya da sunucu gerekmez; yalnızca saatler aynı olmalı.

export const RENKLER = [
  { ad: 'Kırmızı', hex: '#ff3b30' }, { ad: 'Turuncu', hex: '#ff8a3d' }, { ad: 'Sarı', hex: '#ffcf3a' },
  { ad: 'Yeşil', hex: '#5fcf7a' }, { ad: 'Turkuaz', hex: '#5fd7ff' }, { ad: 'Mavi', hex: '#3a6bff' },
  { ad: 'Mor', hex: '#a35bff' }, { ad: 'Pembe', hex: '#ff5fb0' }, { ad: 'Beyaz', hex: '#ffffff' },
];

export const DESENLER = [
  { id: 'degisim', harf: 'D', ad: 'Renk değişimi', aciklama: 'Herkes aynı renkte; her 4 vuruşta bir sonraki renge geçiliyor.' },
  { id: 'nabiz', harf: 'N', ad: 'Nabız', aciklama: 'Her vuruşta herkes birden parlıyor ve yavaşça sönüyor.' },
  { id: 'dalga', harf: 'A', ad: 'Dalga', aciklama: 'Işık sıranın bir ucundan öbür ucuna koltuk koltuk akıyor.' },
  { id: 'gokkusagi', harf: 'G', ad: 'Gökkuşağı', aciklama: 'Sıra boyunca bütün renkler yan yana diziliyor ve kayıyor.' },
  { id: 'kovalamaca', harf: 'K', ad: 'Kovalamaca', aciklama: 'Koltuklar gruplara ayrılıyor; her vuruşta sıradaki grup yanıyor.' },
];

export const SINIR = {
  bpm: [40, 240], hiz: [1, 60], genislik: [1, 20], uzunluk: [2, 999], renk: [1, 6],
};
export const SONUK = 0.06;          // ışığın sönükken kalan parlaklığı (karanlıkta tamamen kapanmasın)
export const KOD_TABANI = Date.UTC(2026, 0, 1); // başlangıç saniyeleri bu andan sayılır
export const ASAL = 1259;           // sağlama için asal sayı (iki base36 hanesine sığar)

export function hexRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export function hsvRgb(h, s = 1, v = 1) {
  h = ((h % 360) + 360) % 360;
  const f = n => { const k = (n + h / 60) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); };
  return [f(5), f(3), f(1)].map(x => Math.round(x * 255));
}
const mod = (a, b) => ((a % b) + b) % b;

// ---------- Bir koltuğun t anındaki rengi ----------
// p: program, koltuk: 0'dan başlayan sıra içi numara, t: başlangıçtan beri geçen ms
// Dönüş: { rgb: [r,g,b] (parlaklık uygulanmış), parlaklik: 0..1, renk: palet sırası ya da null, basladi }
export function renk(p, koltuk, t) {
  if (t < 0) return { rgb: [0, 0, 0], parlaklik: 0, renk: null, basladi: false };
  const vurus = 60000 / p.bpm, n = p.renkler.length;
  const kaplama = (i, b) => {
    const c = hexRgb(RENKLER[p.renkler[mod(i, n)]].hex);
    return { rgb: c.map(x => Math.round(x * b)), parlaklik: b, renk: p.renkler[mod(i, n)], basladi: true };
  };
  const vi = Math.floor(t / vurus);
  switch (p.desen) {
    case 'degisim':
      return kaplama(Math.floor(vi / 4), 1);
    case 'nabiz': {
      const faz = t / vurus - vi;
      return kaplama(vi, SONUK + (1 - SONUK) * Math.exp(-5 * faz));
    }
    case 'dalga': {
      const g = p.genislik, L = p.uzunluk + 2 * g;       // dalga sıranın dışından girip dışına çıkar
      const yol = (t / 1000) * p.hiz;                      // başlangıçtan beri kaç koltuk ilerledi
      const kac = Math.floor(yol / L), tepe = mod(yol, L) - g;
      const d = Math.abs(koltuk - tepe);
      const b = d < g ? 0.5 * (1 + Math.cos((Math.PI * d) / g)) : 0;
      return kaplama(kac, SONUK + (1 - SONUK) * b);
    }
    case 'gokkusagi': {
      const ton = ((koltuk - (t / 1000) * p.hiz) / p.uzunluk) * 360;
      return { rgb: hsvRgb(ton), parlaklik: 1, renk: null, basladi: true };
    }
    case 'kovalamaca': {
      const grup = Math.max(2, n);
      const yanik = mod(koltuk, grup) === mod(vi, grup);
      return kaplama(mod(koltuk, grup), yanik ? 1 : SONUK);
    }
    default:
      throw new Error('Bilinmeyen desen: ' + p.desen);
  }
}

// ---------- Gösteri kodu ----------
// Örnek: A-3C-0246-8-3-14-AB12C-0F  (desen, bpm, renkler, hız, genişlik, sıra uzunluğu, başlangıç, sağlama)
const b36 = n => n.toString(36).toUpperCase();
function saglama(govde) {
  const s = govde.replace(/-/g, '');
  let top = 0;
  for (let i = 0; i < s.length; i++) top += (i + 1) * parseInt(s[i], 36);
  return b36(mod(top, ASAL)).padStart(2, '0');
}
export function kodla(p) {
  const d = DESENLER.find(x => x.id === p.desen);
  if (!d) throw new Error('Bilinmeyen desen');
  const sn = Math.round((p.baslangic - KOD_TABANI) / 1000);
  const govde = [d.harf, b36(p.bpm), p.renkler.join(''), b36(p.hiz), b36(p.genislik), b36(p.uzunluk), b36(sn)].join('-');
  return govde + '-' + saglama(govde);
}
const aralik = (x, [a, b]) => Number.isInteger(x) && x >= a && x <= b;
export function coz(metin) {
  const kod = String(metin).toUpperCase().replace(/\s+/g, '').replace(/[–—_]/g, '-');
  const p = kod.split('-');
  if (p.length !== 8 || p.some(x => !x || !/^[0-9A-Z]+$/.test(x))) return { hata: 'Kod 8 parçadan oluşmalı (örneğin A-3C-0246-8-3-14-AB12C-0F).' };
  if (saglama(p.slice(0, 7).join('-')) !== p[7]) return { hata: 'Kodda yazım hatası var: sağlama tutmuyor. Kodu yeniden kontrol et.' };
  const d = DESENLER.find(x => x.harf === p[0]);
  const prog = {
    desen: d?.id, bpm: parseInt(p[1], 36), renkler: [...p[2]].map(Number), hiz: parseInt(p[3], 36),
    genislik: parseInt(p[4], 36), uzunluk: parseInt(p[5], 36), baslangic: KOD_TABANI + parseInt(p[6], 36) * 1000,
  };
  const h = programHatasi(prog);
  return h ? { hata: h } : { program: prog };
}
export function programHatasi(p) {
  if (!DESENLER.some(d => d.id === p.desen)) return 'Desen tanınmadı.';
  if (!aralik(p.bpm, SINIR.bpm)) return `Tempo ${SINIR.bpm[0]} ile ${SINIR.bpm[1]} vuruş/dakika arasında olmalı.`;
  if (!Array.isArray(p.renkler) || p.renkler.length < SINIR.renk[0] || p.renkler.length > SINIR.renk[1]
    || p.renkler.some(r => !Number.isInteger(r) || r < 0 || r >= RENKLER.length)) return `1 ile ${SINIR.renk[1]} arasında renk seçilmeli.`;
  if (!aralik(p.hiz, SINIR.hiz)) return `Hız ${SINIR.hiz[0]} ile ${SINIR.hiz[1]} koltuk/saniye arasında olmalı.`;
  if (!aralik(p.genislik, SINIR.genislik)) return `Dalga genişliği ${SINIR.genislik[0]} ile ${SINIR.genislik[1]} koltuk arasında olmalı.`;
  if (!aralik(p.uzunluk, SINIR.uzunluk)) return `Sıra uzunluğu ${SINIR.uzunluk[0]} ile ${SINIR.uzunluk[1]} koltuk arasında olmalı.`;
  if (!Number.isFinite(p.baslangic) || p.baslangic < KOD_TABANI) return 'Başlangıç saati geçersiz.';
  return null;
}

// Herkesin kodu girmesine vakit kalsın diye başlangıcı en az `pay` saniye sonraki ilk 10 saniyeye yuvarla
export function sonrakiBaslangic(simdi, pay = 30) {
  return Math.ceil((simdi + pay * 1000) / 10000) * 10000;
}
// Dalga bir uçtan öbür uca kaç saniyede gider
export const dalgaSuresi = p => (p.uzunluk + 2 * p.genislik) / p.hiz;
