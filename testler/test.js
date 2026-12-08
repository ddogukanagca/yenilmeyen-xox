// Çalıştırmak için:  node --test testler/test.js
const test = require("node:test");
const assert = require("node:assert");
const Oyun = require("../js/oyun.js");
const YapayZeka = require("../js/yapayzeka.js");

const tahtaKur = (yazi) => [...yazi].map((h) => (h === "." ? "" : h));

test("kazanan çizgiyi bulur", () => {
  assert.deepStrictEqual(Oyun.kazanan(tahtaKur("X...X...X")), { tas: "X", cizgi: [0, 4, 8] });
  assert.strictEqual(Oyun.kazanan(tahtaKur("XOXXOOOXX")), null);
});

test("bilgisayar kazanabiliyorsa kazanır, gerekiyorsa engeller", () => {
  assert.strictEqual(YapayZeka.hamleSec(tahtaKur("OO.XX...."), "O"), 2);
  assert.strictEqual(YapayZeka.hamleSec(tahtaKur("XX..O...."), "O"), 2);
});

// İnsanın yapabileceği bütün hamleler denenir.
function hicKaybetmiyor(tahta, sira) {
  const k = Oyun.kazanan(tahta);
  if (k) return assert.strictEqual(k.tas, "O", `kaybetti: ${tahta.join(",")}`);
  if (Oyun.doluMu(tahta)) return;

  const kareler = sira === "O"
    ? [YapayZeka.hamleSec(tahta, "O")]
    : tahta.map((_, i) => i).filter((i) => !tahta[i]);

  for (const kare of kareler) {
    const yeni = [...tahta];
    yeni[kare] = sira;
    hicKaybetmiyor(yeni, Oyun.digeri(sira));
  }
}

test("insan başlayınca bilgisayar hiç kaybetmez", () => hicKaybetmiyor(Oyun.yeniTahta(), "X"));
test("bilgisayar başlayınca hiç kaybetmez", () => hicKaybetmiyor(Oyun.yeniTahta(), "O"));

test("alfa-beta aynı hamleyi daha az duruma bakarak bulur", () => {
  for (const yazi of ["X........", "....X....", "XO..X....", "X...O...X"]) {
    const tahta = tahtaKur(yazi);
    const m = YapayZeka.incele(tahta, "O", "O", "minimax");
    const a = YapayZeka.incele(tahta, "O", "O", "alfabeta");
    assert.strictEqual(a.enIyiKare, m.enIyiKare);
    assert.strictEqual(a.deger, m.deger);
    assert.ok(a.dugumSayisi < m.dugumSayisi);
  }
});

// Oyunda ulaşılabilecek bütün durumlar (iki tarafın da başlayabildiği).
function butunDurumlar() {
  const gorulen = new Map();
  (function gez(tahta, sira) {
    const anahtar = tahta.map((t) => t || ".").join("") + sira;
    if (gorulen.has(anahtar) || Oyun.bittiMi(tahta)) return;
    gorulen.set(anahtar, { tahta, sira });
    tahta.forEach((t, i) => {
      if (t) return;
      const yeni = [...tahta];
      yeni[i] = sira;
      gez(yeni, Oyun.digeri(sira));
    });
  })(Oyun.yeniTahta(), "X");
  return [...gorulen.values()];
}

test("her durumda alfa-beta ile minimax aynı hamleyi ve puanı bulur", () => {
  const durumlar = butunDurumlar();
  assert.strictEqual(durumlar.length, 4520); // bitmemiş durum sayısı
  for (const { tahta, sira } of durumlar) {
    const m = YapayZeka.incele(tahta, sira, sira, "minimax");
    const a = YapayZeka.incele(tahta, sira, sira, "alfabeta");
    assert.strictEqual(a.enIyiKare, m.enIyiKare);
    assert.strictEqual(a.deger, m.deger);
  }
});

test("alfa-beta ağacında yazan puanlar ve sınırlar doğrudur", () => {
  const bilgisayar = "O";
  (function gez(tahta, sira, alfa, beta, derinlik) {
    const sonuc = YapayZeka.incele(tahta, sira, bilgisayar, "alfabeta", alfa, beta);
    for (const c of sonuc.cocuklar) {
      if (c.budandi) continue;
      const sonraki = Oyun.digeri(sira);
      const gercek = YapayZeka.minimax([...c.tahta], sonraki, bilgisayar, { dugum: 0 });
      if (c.sinir === "≤") assert.ok(gercek <= c.deger);
      else if (c.sinir === "≥") assert.ok(gercek >= c.deger);
      else assert.strictEqual(c.deger, gercek);
      if (derinlik < 4 && !Oyun.bittiMi(c.tahta)) gez(c.tahta, sonraki, c.alfa, c.beta, derinlik + 1);
    }
  })(tahtaKur("X........"), "O", -Infinity, Infinity, 0);
});

test("kolay modda da yalnız boş kareye oynar", () => {
  const tahta = tahtaKur("XOX.O.X..");
  for (let i = 0; i < 200; i++) assert.strictEqual(tahta[YapayZeka.hamleSec(tahta, "O", 1)], "");
});
