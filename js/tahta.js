// 3D tahtanın ekrandaki hali. Kural bilmez; ne söylenirse onu gösterir.
const Tahta = (() => {
  const SEKILLER = {
    X: '<svg viewBox="0 0 100 100"><path d="M28 28 L72 72 M72 28 L28 72"/></svg>',
    O: '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="25"/></svg>',
  };

  // isik: katmanın ne kadar açık renk olacağı (0 en alt, 1 en üst)
  function katmanEkle(hedef, sinif, yukseklik, isik) {
    const katman = document.createElement("i");
    if (sinif) katman.className = sinif;
    katman.style.transform = `translateZ(${yukseklik}px)`;
    katman.style.setProperty("--isik", `${Math.round(isik * 100)}%`);
    hedef.append(katman);
  }

  // kutu içine tahtayı kurar; tiklandi(kare) tıklanan karenin numarasını alır.
  function kur(kutu, tiklandi) {
    kutu.innerHTML = "";
    for (let z = 0; z < 22; z += 2) katmanEkle(kutu, z === 0 ? "katman golge" : "katman", z, z / 20);

    const yuzey = document.createElement("div");
    yuzey.className = "yuzey";
    const kareler = [];
    for (let i = 0; i < 9; i++) {
      const kare = document.createElement("button");
      kare.type = "button";
      kare.className = "kare";
      kare.setAttribute("aria-label", `${Math.floor(i / 3) + 1}. satır ${(i % 3) + 1}. sütun`);
      kare.addEventListener("click", () => tiklandi(i));
      yuzey.append(kare);
      kareler.push(kare);
    }
    kutu.append(yuzey);

    function tasKoy(i, tas) {
      const dis = document.createElement("span");
      dis.className = `tas ${tas} yeni`;
      for (let z = 0; z < 14; z += 2) katmanEkle(dis, "", z, z / 12);
      dis.insertAdjacentHTML("beforeend", SEKILLER[tas]);
      dis.lastElementChild.style.transform = "translateZ(14px)";
      const golge = document.createElement("span");
      golge.className = "tas-golge";
      kareler[i].append(golge, dis);
    }

    // Kazanan üç karenin üstünden kırmızı şerit geçirir.
    function seritCiz([ilk, , son]) {
      const orta = (k) => ({
        x: kareler[k].offsetLeft + kareler[k].offsetWidth / 2,
        y: kareler[k].offsetTop + kareler[k].offsetHeight / 2,
      });
      const a = orta(ilk);
      const b = orta(son);
      const aci = Math.atan2(b.y - a.y, b.x - a.x);
      const tasma = kareler[0].offsetWidth * 0.4; // uçlar karelerin biraz dışına taşsın
      const serit = document.createElement("div");
      serit.className = "serit";
      serit.style.left = `${a.x - Math.cos(aci) * tasma}px`;
      serit.style.top = `${a.y - Math.sin(aci) * tasma}px`;
      serit.style.width = `${Math.hypot(b.x - a.x, b.y - a.y) + 2 * tasma}px`;
      serit.style.transform = `translateZ(24px) rotate(${aci}rad)`;
      yuzey.append(serit);
    }

    function temizle() {
      kareler.forEach((kare) => (kare.innerHTML = ""));
      yuzey.querySelector(".serit")?.remove();
    }

    function kilitle(tahta, hepsi) {
      kareler.forEach((kare, i) => (kare.disabled = hepsi || tahta[i] !== ""));
    }

    return { tasKoy, seritCiz, temizle, kilitle };
  }

  return { kur };
})();
