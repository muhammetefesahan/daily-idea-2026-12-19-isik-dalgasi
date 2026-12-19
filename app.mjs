import {
  RENKLER, DESENLER, SINIR, renk, kodla, coz, programHatasi, sonrakiBaslangic, dalgaSuresi,
} from './core.mjs';

const $ = id => document.getElementById(id);
const ANAHTAR = 'isik-dalgasi-v1';
const SIMGE = { degisim: '🎨', nabiz: '💓', dalga: '🌊', gokkusagi: '🌈', kovalamaca: '🏃' };
const sayi = (x, k = 0) => x.toLocaleString('tr-TR', { maximumFractionDigits: k });
const ikiHane = n => String(n).padStart(2, '0');
const saatYaz = ms => { const d = new Date(ms); return `${ikiHane(d.getHours())}:${ikiHane(d.getMinutes())}:${ikiHane(d.getSeconds())}`; };
function sureYaz(sn) {
  sn = Math.round(sn);
  if (sn < 60) return `${sn} sn`;
  if (sn < 3600) return `${Math.floor(sn / 60)} dk ${ikiHane(sn % 60)} sn`;
  return `${Math.floor(sn / 3600)} sa ${Math.floor((sn % 3600) / 60)} dk`;
}

// ---------- Durum ----------
const simdi = () => Date.now() + katil.fark;
let kur = { desen: 'dalga', renkler: [0, 2, 4], bpm: 120, hiz: 12, genislik: 5, uzunluk: 40, baslangic: sonrakiBaslangic(Date.now()) };
let katil = { koltuk: 12, fark: 0 };
try {
  const k = JSON.parse(localStorage.getItem(ANAHTAR));
  if (k?.kur && !programHatasi(k.kur)) kur = k.kur;
  if (k?.katil && Number.isFinite(k.katil.fark)) katil = { koltuk: k.katil.koltuk, fark: k.katil.fark };
} catch { /* bozuk kayıt: yok say */ }
if (Date.now() - kur.baslangic > 86400000) kur.baslangic = sonrakiBaslangic(Date.now()); // bir günden eski gösteri: yenile
const kaydet = () => { try { localStorage.setItem(ANAHTAR, JSON.stringify({ kur, katil })); } catch { /* gizli pencere vb. */ } };
const acilis = Date.now();

// Bağlantıyla gelen kod (…/index.html#A-3C-…)
{
  const h = decodeURIComponent(location.hash.slice(1));
  const r = h ? coz(h) : null;
  if (r?.program) kur = r.program;
}

// ---------- Kurulum girdileri ----------
$('desenler').innerHTML = DESENLER.map(d => `<button role="radio" data-d="${d.id}"><span>${SIMGE[d.id]}</span>${d.ad}</button>`).join('');
$('desenler').addEventListener('click', e => {
  const b = e.target.closest('[data-d]'); if (!b) return;
  kur.desen = b.dataset.d; kurDegisti();
});
$('renkler').innerHTML = RENKLER.map((r, i) => `<button data-r="${i}" style="background:${r.hex};color:${r.hex}" title="${r.ad}" aria-label="${r.ad}"></button>`).join('');
$('renkler').addEventListener('click', e => {
  const b = e.target.closest('[data-r]'); if (!b) return;
  const i = +b.dataset.r, yer = kur.renkler.indexOf(i);
  if (yer >= 0) { if (kur.renkler.length > 1) kur.renkler.splice(yer, 1); }
  else if (kur.renkler.length < SINIR.renk[1]) kur.renkler.push(i);
  kurDegisti();
});
for (const id of ['bpm', 'hiz', 'genislik', 'uzunluk']) {
  $(id).addEventListener('input', () => {
    const v = Math.round(Number($(id).value)), [a, b] = SINIR[id];
    if (id === 'uzunluk') {
      const gecerli = Number.isFinite(v) && v >= a && v <= b;
      $(id).classList.toggle('hatali', !gecerli);
      if (!gecerli) return;
    }
    kur[id] = v; kurDegisti(id === 'uzunluk');
  });
}
// Vuruşa dokun: son dokunuşların arasındaki ortalama süreden tempo
let dokunuslar = [];
$('vurus').addEventListener('click', () => {
  const t = performance.now();
  if (dokunuslar.length && t - dokunuslar.at(-1) > 2000) dokunuslar = [];
  dokunuslar.push(t); dokunuslar = dokunuslar.slice(-5);
  if (dokunuslar.length >= 2) {
    const ara = (dokunuslar.at(-1) - dokunuslar[0]) / (dokunuslar.length - 1);
    kur.bpm = Math.min(SINIR.bpm[1], Math.max(SINIR.bpm[0], Math.round(60000 / ara)));
    kurDegisti();
  }
  $('vurus').textContent = dokunuslar.length >= 2 ? `👆 ${kur.bpm} vuruş/dk · dokunmaya devam` : '👆 Vuruşa dokun…';
});
$('yeniBaslangic').addEventListener('click', () => { kur.baslangic = sonrakiBaslangic(Date.now()); kurDegisti(); });

function kurYaz(uzunlukDahil = true) {
  document.querySelectorAll('[data-d]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.d === kur.desen)));
  document.querySelectorAll('[data-r]').forEach(b => {
    const s = kur.renkler.indexOf(+b.dataset.r);
    b.setAttribute('aria-pressed', String(s >= 0));
    b.innerHTML = s >= 0 ? `<span style="color:#0d0709">${s + 1}</span>` : '';
  });
  const d = DESENLER.find(x => x.id === kur.desen);
  const kullanir = { bpm: ['degisim', 'nabiz', 'kovalamaca'], hiz: ['dalga', 'gokkusagi'], gen: ['dalga'], renk: ['degisim', 'nabiz', 'dalga', 'kovalamaca'] };
  $('bpm').closest('.iki-sutun').style.opacity = kullanir.bpm.includes(kur.desen) ? 1 : 0.45;
  $('hizAlan').style.opacity = kullanir.hiz.includes(kur.desen) ? 1 : 0.45;
  $('genAlan').style.opacity = kullanir.gen.includes(kur.desen) ? 1 : 0.45;
  $('renkler').style.opacity = kullanir.renk.includes(kur.desen) ? 1 : 0.45;
  const ek = kur.desen === 'dalga' ? ` ${kur.uzunluk} koltukluk sırayı ${sayi(dalgaSuresi(kur), 1)} saniyede geçiyor.`
    : kur.desen === 'gokkusagi' ? ' Renk seçimi ve tempo bu desende kullanılmıyor.'
    : kur.desen === 'kovalamaca' ? ` ${Math.max(2, kur.renkler.length)} grup var; her renk bir grup.` : '';
  $('desenNot').textContent = d.aciklama + ek;
  $('bpm').value = kur.bpm; $('bpmY').textContent = `${kur.bpm} vuruş/dk`;
  $('hiz').value = kur.hiz; $('hizY').textContent = `saniyede ${kur.hiz} koltuk`;
  $('genislik').value = kur.genislik; $('genY').textContent = `${kur.genislik} koltuk`;
  if (uzunlukDahil) { $('uzunluk').value = kur.uzunluk; $('uzunluk').classList.remove('hatali'); }
  $('koltuk').max = kur.uzunluk;
}
function kodYaz() {
  const k = kodla(kur);
  $('kod').textContent = k;
  if (!kodElle) { $('kodGir').value = k; kodHatasi(null); }
}
let kodElle = false; // katılımcı kodu kendisi yazdıysa üzerine yazma
function kurDegisti(uzunlukElle = false) {
  kodElle = false;
  if (location.hash) history.replaceState(null, '', location.pathname + location.search); // eski bağlantı kodu ayarları ezmesin
  kurYaz(!uzunlukElle); kodYaz(); kaydet(); katilKontrol();
}

// ---------- Katılma ----------
function kodHatasi(m) { $('kodHata').hidden = !m; $('kodHata').textContent = m || ''; $('kodGir').classList.toggle('hatali', !!m); }
$('kodGir').addEventListener('input', () => {
  kodElle = true;
  const v = $('kodGir').value.trim();
  if (!v) { kodHatasi('Gösteriyi kuran kişinin verdiği kodu yaz.'); katilKontrol(); return; }
  const r = coz(v);
  if (r.hata) { kodHatasi(r.hata); katilKontrol(); return; }
  kodHatasi(null);
  kur = r.program; kurYaz(); $('kod').textContent = kodla(kur); kaydet(); katilKontrol();
});
$('koltuk').value = katil.koltuk;
$('koltuk').addEventListener('input', () => { katil.koltuk = Math.round(Number($('koltuk').value)); kaydet(); katilKontrol(); });
$('fark').value = katil.fark;
const farkYaz = () => { $('farkY').textContent = katil.fark === 0 ? 'yok' : `${katil.fark > 0 ? '+' : '−'}${sayi(Math.abs(katil.fark) / 1000, 2)} sn`; };
$('fark').addEventListener('input', () => { katil.fark = Number($('fark').value); farkYaz(); kaydet(); });
function katilKontrol() {
  const kOk = Number.isInteger(katil.koltuk) && katil.koltuk >= 1 && katil.koltuk <= kur.uzunluk;
  $('koltuk').classList.toggle('hatali', !kOk);
  const kodOk = $('kodHata').hidden;
  $('yak').disabled = !(kOk && kodOk);
  $('yak').textContent = !kodOk ? 'Önce kodu düzelt' : !kOk ? `Koltuk 1 ile ${kur.uzunluk} arasında olmalı` : '💡 Işığı yak';
}

// ---------- Kopyalama ----------
async function kopya(metin, ne) {
  let tamam = false;
  try { await navigator.clipboard.writeText(metin); tamam = true; } catch {
    const ta = document.createElement('textarea'); ta.value = metin; document.body.appendChild(ta); ta.select();
    try { tamam = document.execCommand('copy'); } catch { /* yok */ }
    ta.remove();
  }
  $('kopyaNot').textContent = tamam ? `${ne} kopyalandı.` : `${ne} kopyalanamadı; elle seçip kopyala: ${metin}`;
}
$('kopyala').addEventListener('click', () => kopya(kodla(kur), 'Kod'));
$('baglanti').addEventListener('click', () => kopya(location.href.split('#')[0] + '#' + kodla(kur), 'Bağlantı'));

// ---------- Tribün önizlemesi ----------
function tribunCiz(t, deneme) {
  const cv = $('tribun'), c = cv.getContext('2d'), W = cv.width, H = cv.height;
  c.fillStyle = '#050304'; c.fillRect(0, 0, W, H);
  const goster = Math.min(kur.uzunluk, 40), SIRA = 5;
  for (let s = 0; s < SIRA; s++) {
    const olcek = 0.55 + 0.45 * (s / (SIRA - 1));              // arka sıra küçük, ön sıra büyük
    const y = 40 + s * ((H - 70) / (SIRA - 1)), bosluk = (W - 40) / goster;
    for (let k = 0; k < goster; k++) {
      const x = 20 + bosluk * (k + 0.5);
      const r = renk(kur, k, t);
      const [cr, cg, cb] = r.rgb, yaricap = Math.max(3, bosluk * 0.42) * olcek;
      // parıltı
      const g = c.createRadialGradient(x, y, 0, x, y, yaricap * 3.2);
      g.addColorStop(0, `rgba(${cr},${cg},${cb},${0.55 * r.parlaklik})`); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g; c.fillRect(x - yaricap * 3.2, y - yaricap * 3.2, yaricap * 6.4, yaricap * 6.4);
      c.fillStyle = `rgb(${cr},${cg},${cb})`;
      c.fillRect(x - yaricap * 0.6, y - yaricap, yaricap * 1.2, yaricap * 2);
    }
  }
  // benim koltuğum: ön sırada
  const ben = katil.koltuk - 1;
  if (ben >= 0 && ben < goster) {
    const bosluk = (W - 40) / goster, x = 20 + bosluk * (ben + 0.5), y = H - 30;
    c.strokeStyle = '#ffcf3a'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, Math.max(9, bosluk * 0.55), 0, Math.PI * 2); c.stroke();
    c.fillStyle = '#ffcf3a'; c.font = '700 13px Rubik, system-ui'; c.textAlign = 'center'; c.fillText('sen', x, H - 6); c.textAlign = 'left';
  }
  if (deneme) { c.fillStyle = 'rgba(255,241,210,.7)'; c.font = '600 13px Rubik, system-ui'; c.fillText('deneme gösterimi', 12, 20); }
}

// ---------- Tam ekran ışık ----------
let sahneAcik = false, kilit = null;
async function ekranAcikKalsin() {
  try { if ('wakeLock' in navigator) kilit = await navigator.wakeLock.request('screen'); } catch { kilit = null; }
}
$('yak').addEventListener('click', async () => {
  sahneAcik = true; $('sahne').hidden = false;
  try { await document.documentElement.requestFullscreen?.(); } catch { /* izin yoksa da çalışır */ }
  ekranAcikKalsin();
});
function sahneKapat() {
  if (!sahneAcik) return;
  sahneAcik = false; $('sahne').hidden = true;
  kilit?.release?.().catch(() => {}); kilit = null;
  if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
}
$('cik').addEventListener('click', sahneKapat);
$('sahne').addEventListener('dblclick', sahneKapat);
document.addEventListener('keydown', e => { if (e.key === 'Escape') sahneKapat(); });
document.addEventListener('visibilitychange', () => { if (sahneAcik && document.visibilityState === 'visible') ekranAcikKalsin(); });
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && sahneAcik) { /* kullanıcı tam ekrandan çıktı; ışık açık kalsın */ } });

// ---------- Ana döngü ----------
let sonYazi = 0;
function dongu() {
  const an = simdi(), t = an - kur.baslangic, basladi = t >= 0;
  if (sahneAcik) {
    const r = renk(kur, katil.koltuk - 1, t);
    $('sahne').style.background = `rgb(${r.rgb.join(',')})`;
    $('sahneYazi').textContent = basladi ? '' : `Koltuk ${katil.koltuk} · gösteri ${sureYaz(-t / 1000)} sonra başlıyor`;
  } else {
    tribunCiz(basladi ? t : an - acilis, !basladi);
  }
  if (an - sonYazi > 200) {
    sonYazi = an;
    $('geriSayim').innerHTML = basladi
      ? `Başlangıç saati <b>${saatYaz(kur.baslangic)}</b> · başlayalı <b>${sureYaz(t / 1000)}</b> oldu. Geç gelenler de kodu girip katılabilir.`
      : `Başlangıç saati <b>${saatYaz(kur.baslangic)}</b> · <b>${sureYaz(-t / 1000)}</b> kaldı.`;
    $('durum').textContent = basladi ? '● Canlı' : `Başlamasına ${sureYaz(-t / 1000)}`;
    $('durum').classList.toggle('canli', basladi);
    const goster = Math.min(kur.uzunluk, 40);
    $('onizNot').textContent = (basladi ? 'Şu an herkesin telefonunda görünen bu.' : 'Gösteri başlayana kadar desen deneme olarak oynuyor.')
      + (kur.uzunluk > goster ? ` Sıranın ilk ${goster} koltuğu çiziliyor.` : '') + ' Her sıra aynı deseni gösteriyor.';
    const d = new Date(an);
    $('saat').innerHTML = `${saatYaz(an)}<small>.${String(d.getMilliseconds()).padStart(3, '0')}</small>`;
  }
  requestAnimationFrame(dongu);
}

kurYaz(); kodYaz(); farkYaz(); katilKontrol();
requestAnimationFrame(dongu);
