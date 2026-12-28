// Hero'daki kelime değiştirme efekti
const kelimeler = ['prototipe', 'yazılıma', 'projeye', 'teknolojiye'];
const hedef = document.getElementById('degisen');

let kelimeNo = 0;   // şu an hangi kelimedeyiz
let harfNo = 0;     // kelimenin kaçıncı harfindeyiz
let siliyor = false;

function yaz() {
  const kelime = kelimeler[kelimeNo];

  if (!siliyor) {
    harfNo++;
    hedef.textContent = kelime.slice(0, harfNo);
    if (harfNo === kelime.length) {
      siliyor = true;
      setTimeout(yaz, 1500);  // kelime tamamlanınca bekle
      return;
    }
  } else {
    harfNo--;
    hedef.textContent = kelime.slice(0, harfNo);
    if (harfNo === 0) {
      siliyor = false;
      kelimeNo = (kelimeNo + 1) % kelimeler.length;
    }
  }
  setTimeout(yaz, siliyor ? 50 : 100);
}

yaz();

// Rakamlar ekrana gelince sayarak artsın
const sayilar = document.querySelectorAll('.stat-sayi[data-hedef]');

const gozcu = new IntersectionObserver((kayitlar) => {
  kayitlar.forEach((kayit) => {
    if (!kayit.isIntersecting) return;   // henüz ekranda değilse geç
    sayiyiSay(kayit.target);
    gozcu.unobserve(kayit.target);        // bir kere saysın yeter
  });
}, { threshold: 0.6 });

sayilar.forEach((s) => gozcu.observe(s));

function sayiyiSay(el) {
  const hedef = Number(el.dataset.hedef);
  const sure = 1500;                      // milisaniye
  const baslangic = performance.now();

  function adim(simdi) {
    const oran = Math.min((simdi - baslangic) / sure, 1);
    el.textContent = Math.round(hedef * oran);
    if (oran < 1) requestAnimationFrame(adim);
  }
  requestAnimationFrame(adim);
}

// Kimlik kartları: tıklayınca dön
document.querySelectorAll('.kimlik').forEach((kart) => {
  kart.addEventListener('click', () => kart.classList.toggle('cevrildi'));
});


// ===== Komut paleti (Cmd+K / Ctrl+K) =====
const komutlar = [
  { ad: 'Ana Sayfa',   komut: 'cd ~',               hedef: '#anasayfa',   anahtar: 'ana sayfa home baslangic' },
  { ad: 'Hakkımızda',  komut: 'cat hakkimizda.txt', hedef: '#hakkimizda', anahtar: 'hakkimizda biz kimiz' },
  { ad: 'Etkinlikler', komut: 'git log',            hedef: '#etkinlikler', anahtar: 'etkinlik gecmis commit' },
  { ad: 'Ekip',        komut: 'ls ekip/',           hedef: '#ekip',       anahtar: 'ekip uyeler yonetim kurulu' },
  { ad: 'Sıkça Sorulan Sorular', komut: 'man fitech', hedef: '#sss',     anahtar: 'sss soru sorular yardim' },
  { ad: 'İletişim',    komut: 'ping fitech',        hedef: '#iletisim',   anahtar: 'iletisim mail eposta instagram linkedin whatsapp' },
];

const palet = document.getElementById('palet');
const girdi = document.getElementById('palet-input');
const liste = document.getElementById('palet-liste');

let gorunen = [];   // aramaya uyan komutlar
let secili = 0;     // oklarla seçili olan sıra

// Türkçe harfleri sadeleştir: "Etkinlikler" ile "etkinlikler" ve "iletişim" ile "iletisim" aynı olsun
function sade(metin) {
  return metin
    .toLocaleLowerCase('tr')
    .replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g')
    .replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c');
}

function listele() {
  const aranan = sade(girdi.value.trim());
  gorunen = komutlar.filter((k) =>
    sade(k.ad + ' ' + k.komut + ' ' + k.anahtar).includes(aranan)
  );
  secili = 0;
  ciz();
}

function ciz() {
  liste.innerHTML = '';
  if (gorunen.length === 0) {
    liste.innerHTML = '<li class="palet-bos">command not found</li>';
    return;
  }
  gorunen.forEach((k, i) => {
    const li = document.createElement('li');
    li.className = 'palet-oge' + (i === secili ? ' secili' : '');
    li.innerHTML = `<span>${k.ad}</span><code>${k.komut}</code>`;
    li.addEventListener('click', () => git(k));
    liste.appendChild(li);
  });
}

function paletiAc() {
  palet.hidden = false;
  girdi.value = '';
  listele();
  girdi.focus();
}
function paletiKapat() { palet.hidden = true; }

function git(k) {
  paletiKapat();
  document.querySelector(k.hedef).scrollIntoView({ behavior: 'smooth' });
}

// Kısayol: Cmd+K (Mac) veya Ctrl+K
document.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    palet.hidden ? paletiAc() : paletiKapat();
  }
  if (e.key === 'Escape') paletiKapat();
});

// Kutuda yazarken: arama, oklar, Enter
girdi.addEventListener('input', listele);
girdi.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    secili = Math.min(secili + 1, gorunen.length - 1);
    ciz();
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    secili = Math.max(secili - 1, 0);
    ciz();
  } else if (e.key === 'Enter' && gorunen[secili]) {
    git(gorunen[secili]);
  }
});

// Arka plana veya ⌘K düğmesine tıklama
palet.addEventListener('click', (e) => { if (e.target === palet) paletiKapat(); });
document.getElementById('palet-ac').addEventListener('click', paletiAc);

// ===== Gizli oyun: logoya 5 kere tıkla =====
const navLogo = document.querySelector('.navbar-brand img');
const oyun = document.getElementById('oyun');
const oyunAlan = document.getElementById('oyun-alan');
const oyunMesaj = document.getElementById('oyun-mesaj');
const skorYazi = document.getElementById('oyun-skor');
const sureYazi = document.getElementById('oyun-sure');

let tikSayisi = 0;
let tikSifirla;
let skor = 0;
let kalanSure = 20;
let sureSayaci;
let bugSayaci;

// Logoya art arda tıklama sayacı (tıklar arası 1,5 saniyeyi geçerse sıfırlanır)
navLogo.addEventListener('click', () => {
  tikSayisi++;
  clearTimeout(tikSifirla);
  tikSifirla = setTimeout(() => { tikSayisi = 0; }, 1500);

  if (tikSayisi >= 5) {
    tikSayisi = 0;
    oyunuAc();
  }
});

function oyunuAc() {
  oyun.hidden = false;
  oyunuBaslat();
}

function oyunuBaslat() {
  durdur();
  skor = 0;
  kalanSure = 20;
  skorYazi.textContent = skor;
  sureYazi.textContent = kalanSure;
  oyunMesaj.textContent = 'Bug\'ları yakala! Ekranda kaldıkları süre kısa.';
  oyunAlan.innerHTML = '';

  sureSayaci = setInterval(() => {
    kalanSure--;
    sureYazi.textContent = kalanSure;
    if (kalanSure <= 0) oyunuBitir();
  }, 1000);

  bugSayaci = setInterval(bugCikar, 700);
}

function bugCikar() {
  const bug = document.createElement('button');
  bug.className = 'bug';
  bug.textContent = 'bug';
  bug.style.left = Math.random() * (oyunAlan.clientWidth - 60) + 'px';
  bug.style.top = Math.random() * (oyunAlan.clientHeight - 32) + 'px';

  bug.addEventListener('click', () => {
    skor++;
    skorYazi.textContent = skor;
    bug.remove();
  });

  oyunAlan.appendChild(bug);
  setTimeout(() => bug.remove(), 1200);   // 1,2 saniye sonra kaçar
}

function oyunuBitir() {
  durdur();
  oyunAlan.innerHTML = '';

  let unvan = 'stajyer';
  if (skor >= 8) unvan = 'junior';
  if (skor >= 14) unvan = 'senior';
  if (skor >= 20) unvan = 'efsane';

  oyunMesaj.innerHTML =
    `süre doldu! ${skor} bug yakaladın → unvanın: <b>${unvan}</b>` +
    `<button id="tekrar-oyna" type="button">tekrar oyna</button>`;
  document.getElementById('tekrar-oyna').addEventListener('click', oyunuBaslat);
}

function durdur() {
  clearInterval(sureSayaci);
  clearInterval(bugSayaci);
}

function oyunuKapat() {
  durdur();
  oyun.hidden = true;
}

document.getElementById('oyun-kapat').addEventListener('click', oyunuKapat);
oyun.addEventListener('click', (e) => { if (e.target === oyun) oyunuKapat(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') oyunuKapat(); });

// ===== Etkinlikler: yatay zaman çizgisi =====
const tl = document.getElementById('tl');
const kartlar = tl.querySelectorAll('.tl-kart');
const detaylar = document.querySelectorAll('.tl-detay');

function etkinlikSec(kart) {
  kartlar.forEach((k) => {
    k.classList.toggle('on', k === kart);
    k.setAttribute('aria-pressed', k === kart);
  });
  detaylar.forEach((d) => { d.hidden = d.id !== kart.dataset.hedef; });
}

kartlar.forEach((k) => k.addEventListener('click', () => etkinlikSec(k)));

document.getElementById('tl-sol').addEventListener('click', () => {
  tl.scrollBy({ left: -420, behavior: 'smooth' });
});
document.getElementById('tl-sag').addEventListener('click', () => {
  tl.scrollBy({ left: 420, behavior: 'smooth' });
});

document.getElementById('kalan-gun').textContent =
  Math.max(0, Math.ceil((hedefTarih - new Date()) / 86400000));

etkinlikSec(kartlar[kartlar.length - 1]);   // açılışta yaklaşan etkinlik seçili
tl.scrollLeft = tl.scrollWidth;              // çizgi en sağa kaysın
