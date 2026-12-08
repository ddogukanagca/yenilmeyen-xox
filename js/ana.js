// Ana dosya: oyunu, tahtayı ve ağaçları birbirine bağlar.
(() => {
  const eleman = (id) => document.getElementById(id);
  const YONTEMLER = ["minimax", "alfabeta"];

  let tahta;
  let sira;
  let bekleyen = null; // bilgisayarın bekleyen hamlesi
  let kok = null;      // ağacın kökü: bilgisayarın son düşündüğü durum
  let yol = [];        // ağaçta açılan kareler

  const ekran = Tahta.kur(eleman("tahta"), insanOynadi);

  function durumYaz(anahtar, sonucMu = false) {
    const durum = eleman("durum");
    durum.textContent = AYARLAR.mesajlar[anahtar];
    durum.classList.toggle("sonuc", sonucMu);
  }

  function yeniOyun() {
    clearTimeout(bekleyen);
    tahta = Oyun.yeniTahta();
    sira = eleman("ilk").value === "insan" ? AYARLAR.insan : AYARLAR.bilgisayar;
    kok = null;
    yol = [];
    ekran.temizle();
    agaclariCiz();
    siradaki();
  }

  function hamle(kare) {
    tahta[kare] = sira;
    ekran.tasKoy(kare, sira);
    sira = Oyun.digeri(sira);
    siradaki();
  }

  function siradaki() {
    const k = Oyun.kazanan(tahta);
    if (k) {
      ekran.kilitle(tahta, true);
      ekran.seritCiz(k.cizgi);
      durumYaz(k.tas === AYARLAR.insan ? "kazandin" : "kaybettin", true);
    } else if (Oyun.doluMu(tahta)) {
      ekran.kilitle(tahta, true);
      durumYaz("berabere", true);
    } else if (sira === AYARLAR.insan) {
      ekran.kilitle(tahta, false);
      durumYaz("sira");
    } else {
      ekran.kilitle(tahta, true);
      durumYaz("dusunuyor");
      bekleyen = setTimeout(bilgisayarOynar, AYARLAR.dusunmeSuresi);
    }
  }

  function insanOynadi(kare) {
    if (sira === AYARLAR.insan && !tahta[kare] && !Oyun.bittiMi(tahta)) hamle(kare);
  }

  function bilgisayarOynar() {
    const hataOrani = eleman("zorluk").value === "kolay" ? AYARLAR.kolayHataOrani : 0;
    const kare = YapayZeka.hamleSec(tahta, AYARLAR.bilgisayar, hataOrani);
    kok = { tahta: [...tahta], bilgisayar: AYARLAR.bilgisayar, oynanan: kare };

    // Başlangıçta ikinci dalı aç: budama genelde orada görünmeye başlar.
    const ilkSatir = YapayZeka.incele(kok.tahta, kok.bilgisayar, kok.bilgisayar, "alfabeta").cocuklar;
    yol = ilkSatir.length > 1 ? [ilkSatir[1].kare] : [];

    agaclariCiz();
    hamle(kare);
  }

  function agaclariCiz() {
    for (const yontem of YONTEMLER) {
      const kutu = eleman(`agac-${yontem}`);
      const sayi = eleman(`sayi-${yontem}`);
      if (!kok) {
        kutu.textContent = "Bilgisayar ilk hamlesini yapınca ağaç burada görünecek.";
        sayi.textContent = "";
        continue;
      }
      const { dugumSayisi } = YapayZeka.incele(kok.tahta, kok.bilgisayar, kok.bilgisayar, yontem);
      sayi.textContent = `${dugumSayisi.toLocaleString("tr-TR")} duruma baktı`;
      Agac.ciz(kutu, kok, yontem, yol, (yeniYol) => {
        yol = yeniYol;
        agaclariCiz();
      });
    }
  }

  eleman("yeni").addEventListener("click", yeniOyun);
  eleman("ilk").addEventListener("change", yeniOyun);
  yeniOyun();
})();
