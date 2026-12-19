import assert from 'node:assert/strict';
import {
  RENKLER, DESENLER, SINIR, SONUK, KOD_TABANI, hexRgb, hsvRgb, renk, kodla, coz, programHatasi, sonrakiBaslangic, dalgaSuresi,
} from './core.mjs';

let sayac = 0;
const kontrol = (ad, fn) => { try { fn(); sayac++; } catch (e) { console.error('✗ ' + ad); throw e; } };
const yakin = (a, b, tol = 1e-9, ad = '') => assert.ok(Math.abs(a - b) <= tol, `${ad} ${a} ≉ ${b}`);
let tohum = 1912;
const rast = () => ((tohum = (tohum * 1103515245 + 12345) % 2147483648) / 2147483648);
const tam = (a, b) => a + Math.floor(rast() * (b - a + 1));
const ORNEK = { desen: 'dalga', bpm: 120, renkler: [0, 2, 4], hiz: 10, genislik: 3, uzunluk: 40, baslangic: KOD_TABANI + 86400000 };
function rastProgram() {
  return {
    desen: DESENLER[tam(0, DESENLER.length - 1)].id, bpm: tam(...SINIR.bpm),
    renkler: Array.from({ length: tam(1, 6) }, () => tam(0, RENKLER.length - 1)),
    hiz: tam(...SINIR.hiz), genislik: tam(...SINIR.genislik), uzunluk: tam(...SINIR.uzunluk),
    baslangic: KOD_TABANI + tam(0, 2e8) * 1000,
  };
}

kontrol('renk paleti ve dönüşümler', () => {
  assert.equal(RENKLER.length, 9);
  for (const r of RENKLER) assert.match(r.hex, /^#[0-9a-f]{6}$/);
  assert.deepEqual(hexRgb('#ffcf3a'), [255, 207, 58]);
  assert.deepEqual(hsvRgb(0), [255, 0, 0]); assert.deepEqual(hsvRgb(120), [0, 255, 0]);
  assert.deepEqual(hsvRgb(240), [0, 0, 255]); assert.deepEqual(hsvRgb(-120), hsvRgb(240));
});

kontrol('kod gidip geliyor; küçük harf ve boşluk sorun değil', () => {
  for (let i = 0; i < 500; i++) {
    const p = rastProgram();
    assert.equal(programHatasi(p), null);
    const k = kodla(p);
    assert.deepEqual(coz(k).program, p, k);
    assert.deepEqual(coz(' ' + k.toLowerCase().replace(/-/g, ' - ') + ' ').program, p);
  }
});

kontrol('tek harflik yazım hatası ve yan yana yer değiştirme yakalanıyor', () => {
  const k = kodla(ORNEK), H = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let denenen = 0;
  for (let i = 0; i < k.length; i++) {
    if (k[i] === '-') continue;
    for (const c of H) {
      if (c === k[i]) continue;
      const y = k.slice(0, i) + c + k.slice(i + 1);
      assert.ok(coz(y).hata, `yakalanmadı: ${y}`); denenen++;
    }
    const j = i + 1;
    if (j < k.length && k[j] !== '-' && k[j] !== k[i]) {
      const y = k.slice(0, i) + k[j] + k[i] + k.slice(j + 1);
      assert.ok(coz(y).hata, `yer değiştirme yakalanmadı: ${y}`);
    }
  }
  assert.ok(denenen > 400);
  assert.match(coz('merhaba').hata, /8 parça/);
  assert.match(coz('').hata, /8 parça/);
});

kontrol('geçersiz program reddediliyor', () => {
  assert.match(programHatasi({ ...ORNEK, bpm: 300 }), /Tempo/);
  assert.match(programHatasi({ ...ORNEK, renkler: [] }), /renk/);
  assert.match(programHatasi({ ...ORNEK, renkler: [9] }), /renk/);
  assert.match(programHatasi({ ...ORNEK, uzunluk: 1 }), /Sıra/);
  assert.match(programHatasi({ ...ORNEK, desen: 'x' }), /Desen/);
  // sağlaması doğru ama aralık dışı bir kod: tempo 20
  const govde = kodla({ ...ORNEK, bpm: 40 }).replace(/^A-14-/, 'A-K-');
  const duz = govde.split('-').slice(0, 7).join('-');
  let top = 0; const s = duz.replace(/-/g, '');
  for (let i = 0; i < s.length; i++) top += (i + 1) * parseInt(s[i], 36);
  const kod = duz + '-' + (top % 1259).toString(36).toUpperCase().padStart(2, '0');
  assert.match(coz(kod).hata, /Tempo/);
});

kontrol('başlamadan önce karanlık; renkler her zaman 0–255 tam sayı', () => {
  for (const d of DESENLER) assert.deepEqual(renk({ ...ORNEK, desen: d.id }, 5, -1).rgb, [0, 0, 0]);
  for (let i = 0; i < 3000; i++) {
    const p = rastProgram(), r = renk(p, tam(0, p.uzunluk - 1), rast() * 1e7);
    assert.ok(r.basladi && r.parlaklik >= SONUK - 1e-12 && r.parlaklik <= 1 + 1e-12);
    for (const x of r.rgb) assert.ok(Number.isInteger(x) && x >= 0 && x <= 255, String(r.rgb));
  }
});

kontrol('renk değişimi: herkes aynı renkte, 4 vuruşta bir değişiyor', () => {
  const p = { ...ORNEK, desen: 'degisim' }; // 120 bpm: vuruş 500 ms, 4 vuruş 2 sn
  for (const t of [0, 700, 1999]) for (const k of [0, 13, 39]) assert.equal(renk(p, k, t).renk, 0);
  assert.equal(renk(p, 7, 2000).renk, 2); assert.equal(renk(p, 7, 4000).renk, 4); assert.equal(renk(p, 7, 6000).renk, 0);
});

kontrol('nabız: her vuruşta tepe, vuruş aralığıyla tekrarlıyor', () => {
  const p = { ...ORNEK, desen: 'nabiz' };
  yakin(renk(p, 3, 0).parlaklik, 1); yakin(renk(p, 3, 1500).parlaklik, 1);
  for (const t of [100, 250, 499]) {
    yakin(renk(p, 3, t).parlaklik, renk(p, 3, t + 500).parlaklik, 1e-9);
    assert.ok(renk(p, 3, t).parlaklik < renk(p, 3, t - 50).parlaklik);
  }
  assert.equal(renk(p, 3, 0).renk, 0); assert.equal(renk(p, 3, 500).renk, 2);
});

kontrol('dalga: koltuklar sırayla yanıyor, uçtan uca süre uzunluk ÷ hız', () => {
  const p = ORNEK; // 10 koltuk/sn, genişlik 3, 40 koltuk
  yakin(dalgaSuresi(p), 4.6);
  // tepe t anında koltuk = t·hız − genişlik konumunda
  for (const k of [0, 10, 39]) {
    const t = ((k + p.genislik) / p.hiz) * 1000;
    yakin(renk(p, k, t).parlaklik, 1, 1e-9, `koltuk ${k}`);
    yakin(renk(p, k + p.genislik, t).parlaklik, SONUK, 1e-9);
  }
  // her koltuğun ilk yandığı an, koltuk numarasıyla artıyor
  const ilk = k => { for (let t = 0; t < 5000; t += 5) if (renk(p, k, t).parlaklik > 0.5) return t; return null; };
  const a = [0, 5, 20, 39].map(ilk);
  for (let i = 1; i < a.length; i++) assert.ok(a[i] > a[i - 1], a.join(','));
  // bir sonraki dalga bir sonraki renkte
  assert.equal(renk(p, 0, 300).renk, 0); assert.equal(renk(p, 0, 4600 + 300).renk, 2);
});

kontrol('gökkuşağı: komşu koltuklar komşu renkte, desen hızla kayıyor', () => {
  const p = { ...ORNEK, desen: 'gokkusagi', uzunluk: 36 };
  for (const t of [0, 1234, 98765]) for (const k of [0, 5, 30]) {
    assert.deepEqual(renk(p, k, t + 1000 / p.hiz).rgb, renk(p, k - 1, t).rgb);
    assert.deepEqual(renk(p, k, t).rgb, renk(p, k + 36, t).rgb);
  }
  assert.deepEqual(renk(p, 0, 0).rgb, [255, 0, 0]); assert.deepEqual(renk(p, 12, 0).rgb, [0, 255, 0]);
});

kontrol('kovalamaca: her vuruşta yalnızca bir grup yanıyor', () => {
  const p = { ...ORNEK, desen: 'kovalamaca' }; // 3 renk → 3 grup
  for (let v = 0; v < 12; v++) {
    const t = v * 500 + 10;
    const yanan = [0, 1, 2].filter(k => renk(p, k, t).parlaklik === 1);
    assert.deepEqual(yanan, [v % 3]);
    assert.equal(renk(p, 3 + (v % 3), t).parlaklik, 1);
  }
  // tek renkte bile iki grup
  const tek = { ...p, renkler: [5] };
  assert.notEqual(renk(tek, 0, 10).parlaklik, renk(tek, 1, 10).parlaklik);
});

kontrol('başlangıç en az 30 sn sonraki ilk 10 saniyeye yuvarlanıyor', () => {
  for (const s of [0, 1, 9999, 10000, 123456789]) {
    const b = sonrakiBaslangic(s);
    assert.equal(b % 10000, 0); assert.ok(b - s >= 30000 && b - s < 40000, `${s} → ${b}`);
  }
});

console.log(`${sayac} kontrol geçti.`);

// index.html tek dosya ve kaynaklarla güncel mi (çift tıklayınca çalışsın diye)
{
  const { uret } = await import('./yap.mjs');
  const { readFileSync } = await import('node:fs');
  const h = readFileSync(new URL('index.html', import.meta.url), 'utf8');
  if (h !== uret()) throw new Error('index.html eski: node yap.mjs çalıştır');
  if (/<script[^>]+src=/.test(h) || /href="style\.css"/.test(h)) throw new Error('index.html ayrı dosya yüklüyor');
  console.log('index.html tek dosya ve güncel.');
}
