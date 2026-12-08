// Oyunun kuralları. Ekranı bilmez: veri alır, veri döndürür.
// Tahta 9 elemanlı bir dizidir; boş kare "" ile gösterilir.
//   0 | 1 | 2
//   3 | 4 | 5
//   6 | 7 | 8
const Oyun = (() => {
  const CIZGILER = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // satırlar
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // sütunlar
    [0, 4, 8], [2, 4, 6],            // çaprazlar
  ];

  const yeniTahta = () => Array(9).fill("");

  const digeri = (tas) => (tas === "X" ? "O" : "X");

  // Kazanan varsa { tas, cizgi }, yoksa null.
  function kazanan(tahta) {
    for (const cizgi of CIZGILER) {
      const [a, b, c] = cizgi;
      if (tahta[a] && tahta[a] === tahta[b] && tahta[a] === tahta[c]) {
        return { tas: tahta[a], cizgi };
      }
    }
    return null;
  }

  const doluMu = (tahta) => tahta.every((kare) => kare !== "");

  const bittiMi = (tahta) => kazanan(tahta) !== null || doluMu(tahta);

  return { yeniTahta, digeri, kazanan, doluMu, bittiMi };
})();

if (typeof module !== "undefined") module.exports = Oyun;
