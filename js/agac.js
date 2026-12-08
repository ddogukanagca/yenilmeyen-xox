// Minimax / alfa-beta ağacını SVG olarak çizer.
// Her basamakta yalnız tıklanan tahtanın altı açılır; böylece ağaç ekrana sığar.
const Agac = (() => {
  const GENISLIK = 560;
  const KUTU = 48;        // küçük tahtanın kenarı
  const ARALIK = 62;      // iki tahtanın sol kenarları arası
  const BASAMAK = 112;    // iki satır arası

  const puanYaz = (deger) => (deger > 0 ? `+${deger}` : `${deger}`.replace("-", "−"));

  // Kök durumdan başlayıp seçili yol boyunca satırları hazırlar.
  function satirlariKur(kok, yontem, yol) {
    let durum = { tahta: kok.tahta, sira: kok.bilgisayar, alfa: -Infinity, beta: Infinity };
    const satirlar = [];
    for (let i = 0; i <= yol.length; i++) {
      const sonuc = YapayZeka.incele(durum.tahta, durum.sira, kok.bilgisayar, yontem, durum.alfa, durum.beta);
      satirlar.push({ ...sonuc, sira: durum.sira });
      const secilen = sonuc.cocuklar.find((c) => c.kare === yol[i]);
      if (!secilen || secilen.budandi || Oyun.bittiMi(secilen.tahta)) break;
      durum = { tahta: secilen.tahta, sira: Oyun.digeri(durum.sira), alfa: secilen.alfa, beta: secilen.beta };
    }
    return satirlar;
  }

  function kucukTahta(tahta, x, y, sonKare) {
    let svg = `<rect class="zemin" x="${x}" y="${y}" width="${KUTU}" height="${KUTU}" rx="5"/>`;
    const k = KUTU / 3;
    svg += `<path class="izgara" d="M${x + k} ${y + 3}v${KUTU - 6}M${x + 2 * k} ${y + 3}v${KUTU - 6}` +
           `M${x + 3} ${y + k}h${KUTU - 6}M${x + 3} ${y + 2 * k}h${KUTU - 6}"/>`;
    tahta.forEach((tas, i) => {
      if (!tas) return;
      const sinif = i === sonKare ? "isaret son" : "isaret";
      svg += `<text class="${sinif}" x="${x + (i % 3) * k + k / 2}" y="${y + Math.floor(i / 3) * k + k / 2 + 4}">${tas}</text>`;
    });
    return svg;
  }

  // kok: { tahta, bilgisayar, oynanan }   yol: açılan karelerin listesi
  // yolSecildi(yeniYol): bir tahtaya tıklanınca çağrılır.
  function ciz(kutu, kok, yontem, yol, yolSecildi) {
    const satirlar = satirlariKur(kok, yontem, yol);
    const ortaX = GENISLIK / 2;

    let govde = `<g class="dugum">${kucukTahta(kok.tahta, ortaX - KUTU / 2, 4, null)}</g>`;
    let ustX = ortaX;
    let ustAlt = 4 + KUTU;

    satirlar.forEach((satir, d) => {
      const y = 4 + (d + 1) * BASAMAK;
      const kimin = satir.sira === kok.bilgisayar ? "Bilgisayar seçer: en büyük" : "Sen seçersin: en küçük";
      govde += `<text class="basamak" x="0" y="${y - 36}">${kimin}</text>`;

      const sol = (GENISLIK - (satir.cocuklar.length * ARALIK - (ARALIK - KUTU))) / 2;
      let sonrakiUstX = ustX;

      satir.cocuklar.forEach((cocuk, i) => {
        const x = sol + i * ARALIK;
        const merkez = x + KUTU / 2;
        const budandiSinifi = cocuk.budandi ? " budandi" : "";
        const secili = yol[d] === cocuk.kare && !cocuk.budandi;
        // En üst satırda gerçekten oynanan hamle, altlarda en iyi hamle işaretlenir.
        const isaretli = cocuk.kare === (d === 0 ? kok.oynanan : satir.enIyiKare);
        const tiklanir = !cocuk.budandi && !Oyun.bittiMi(cocuk.tahta);
        const siniflar = "dugum" + budandiSinifi + (secili ? " secili" : "") +
                         (isaretli ? " en-iyi" : "") + (tiklanir ? " tiklanir" : "");

        govde += `<path class="dal${budandiSinifi}" d="M${ustX} ${ustAlt}L${merkez} ${y}"/>`;
        govde += `<g class="${siniflar}" ${tiklanir ? `data-derinlik="${d}" data-kare="${cocuk.kare}" tabindex="0" role="button"` : ""}>`;
        govde += kucukTahta(cocuk.tahta, x, y, cocuk.kare);
        const yazi = cocuk.budandi ? "budandı" : cocuk.sinir + puanYaz(cocuk.deger);
        govde += `<text class="deger" x="${merkez}" y="${y + KUTU + 15}">${yazi}</text></g>`;

        if (secili) sonrakiUstX = merkez;
      });

      ustX = sonrakiUstX;
      ustAlt = y + KUTU + 20;
    });

    const yukseklik = satirlar.length * BASAMAK + KUTU + 30;
    kutu.innerHTML = `<svg viewBox="-4 0 ${GENISLIK + 8} ${yukseklik}">${govde}</svg>`;

    kutu.querySelectorAll("[data-kare]").forEach((g) => {
      const ac = () => yolSecildi([...yol.slice(0, Number(g.dataset.derinlik)), Number(g.dataset.kare)]);
      g.addEventListener("click", ac);
      g.addEventListener("keydown", (e) => { if (e.key === "Enter") ac(); });
    });
  }

  return { ciz };
})();
