// Minimax ve alfa-beta budama. Ekranı bilmez.
//
// Puanlar her zaman bilgisayarın gözünden:
//   artı  = bilgisayar kazanır
//   0     = berabere
//   eksi  = insan kazanır
// Sayı büyüdükçe oyun daha erken biter (1 + kalan boş kare sayısı).
const YapayZeka = (() => {
  const oyun = typeof module !== "undefined" ? require("./oyun.js") : Oyun;

  // Önce orta, sonra köşeler, sonra kenarlar: alfa-beta daha çok budar.
  const DENEME_SIRASI = [4, 0, 2, 6, 8, 1, 3, 5, 7];

  // Oyun bittiyse puanı, bitmediyse null döndürür.
  function sonucPuani(tahta, bilgisayar) {
    const k = oyun.kazanan(tahta);
    if (k) {
      const bos = tahta.filter((kare) => kare === "").length;
      return k.tas === bilgisayar ? 1 + bos : -(1 + bos);
    }
    return oyun.doluMu(tahta) ? 0 : null;
  }

  // sira: şimdi oynayacak taş. sayac.dugum: bakılan durum sayısı.
  function minimax(tahta, sira, bilgisayar, sayac) {
    sayac.dugum++;
    const sonuc = sonucPuani(tahta, bilgisayar);
    if (sonuc !== null) return sonuc;

    const enBuyukMu = sira === bilgisayar;
    let enIyi = enBuyukMu ? -Infinity : Infinity;
    for (const kare of DENEME_SIRASI) {
      if (tahta[kare]) continue;
      tahta[kare] = sira;
      const deger = minimax(tahta, oyun.digeri(sira), bilgisayar, sayac);
      tahta[kare] = "";
      enIyi = enBuyukMu ? Math.max(enIyi, deger) : Math.min(enIyi, deger);
    }
    return enIyi;
  }

  // alfa: bilgisayarın şimdiden garantilediği en iyi puan.
  // beta: insanın şimdiden garantilediği en iyi (en küçük) puan.
  // alfa >= beta olunca kalan hamlelere bakmaya gerek yoktur.
  function alfabeta(tahta, sira, bilgisayar, alfa, beta, sayac) {
    sayac.dugum++;
    const sonuc = sonucPuani(tahta, bilgisayar);
    if (sonuc !== null) return sonuc;

    const enBuyukMu = sira === bilgisayar;
    let enIyi = enBuyukMu ? -Infinity : Infinity;
    for (const kare of DENEME_SIRASI) {
      if (tahta[kare]) continue;
      tahta[kare] = sira;
      const deger = alfabeta(tahta, oyun.digeri(sira), bilgisayar, alfa, beta, sayac);
      tahta[kare] = "";
      if (enBuyukMu) {
        enIyi = Math.max(enIyi, deger);
        alfa = Math.max(alfa, enIyi);
      } else {
        enIyi = Math.min(enIyi, deger);
        beta = Math.min(beta, enIyi);
      }
      if (alfa >= beta) break;
    }
    return enIyi;
  }

  // Ağacı çizmek için: bir durumun yalnız bir alt basamağı.
  // yontem: "minimax" ya da "alfabeta".
  // Her çocukta alfa/beta, o çocuğa bakılırken geçerli olan pencere.
  function incele(tahta, sira, bilgisayar, yontem, alfa = -Infinity, beta = Infinity) {
    const kopya = [...tahta];
    const sayac = { dugum: 1 };
    const enBuyukMu = sira === bilgisayar;
    const cocuklar = [];
    let enIyi = enBuyukMu ? -Infinity : Infinity;
    let enIyiKare = null;
    let kesildi = false;

    for (const kare of DENEME_SIRASI) {
      if (kopya[kare]) continue;
      kopya[kare] = sira;
      const cocuk = { kare, tahta: [...kopya], budandi: kesildi, deger: null, sinir: "", alfa, beta };

      if (!kesildi) {
        const sonraki = oyun.digeri(sira);
        if (yontem === "minimax") {
          cocuk.deger = minimax(kopya, sonraki, bilgisayar, sayac);
        } else {
          cocuk.deger = alfabeta(kopya, sonraki, bilgisayar, alfa, beta, sayac);
          // Budama yüzünden kesin değer yerine sınır bulunmuş olabilir.
          // Oyunu bitiren hamlenin puanı ise her zaman kesindir.
          if (sonucPuani(kopya, bilgisayar) === null) {
            if (cocuk.deger <= alfa) cocuk.sinir = "≤";
            else if (cocuk.deger >= beta) cocuk.sinir = "≥";
          }
        }

        const dahaIyi = enBuyukMu ? cocuk.deger > enIyi : cocuk.deger < enIyi;
        if (dahaIyi) {
          enIyi = cocuk.deger;
          enIyiKare = kare;
        }
        if (yontem === "alfabeta") {
          if (enBuyukMu) alfa = Math.max(alfa, enIyi);
          else beta = Math.min(beta, enIyi);
          kesildi = alfa >= beta;
        }
      }

      kopya[kare] = "";
      cocuklar.push(cocuk);
    }

    return { cocuklar, enIyiKare, deger: enIyi, dugumSayisi: sayac.dugum };
  }

  // hataOrani > 0 ise bilgisayar bazen rastgele oynar (kolay mod).
  function hamleSec(tahta, bilgisayar, hataOrani = 0, rastgele = Math.random) {
    if (rastgele() < hataOrani) {
      const boslar = DENEME_SIRASI.filter((kare) => !tahta[kare]);
      return boslar[Math.floor(rastgele() * boslar.length)];
    }
    return incele(tahta, bilgisayar, bilgisayar, "alfabeta").enIyiKare;
  }

  return { sonucPuani, minimax, alfabeta, incele, hamleSec };
})();

if (typeof module !== "undefined") module.exports = YapayZeka;
