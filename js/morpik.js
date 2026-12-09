// Morpik: dokununca sırayla yürür, düşünür, tarar. Boşta arada göz kırpar.
// Kullanım: Morpik.ekle(kapsayiciEleman, olcek)
(function () {
  const TEMEL = [
    "...OO......OO...", "...O#O....O#O...", "...O#OOOOOO#O...", "...OHH######O...",
    "..OH#########O..", "..O#WPP##WPP#O..", ".O##PPP##PPP##O.", "O#O#PPP##PPP#O#O",
    "O#O##M####M##O#O", "OOODD#MMMM#DDOOO", "..ODDDDDDDDDDO..", "..ODODO..ODODO..",
    "..OOOOO..OOOOO.."];
  const degis = (o) => { const r = TEMEL.slice(); for (const k in o) r[k] = o[k]; return r; };
  const ADIM = degis({ 11: ".ODODO....ODODO.", 12: ".OOOOO....OOOOO." });
  const KIRP = degis({ 5: "..O##########O..", 7: "O#O##########O#O" });
  const DUSUN = degis({ 5: "..O#WPP##WPP#O..", 6: ".O##WWW##WWW##O.", 7: "O#O#WWW##WWW#O#O",
    8: "O#O##########O#O", 9: "OOODD##MM##DDOOO" });
  const RENK = { O: "#2A1240", "#": "#8A4FD6", H: "#B98AF0", D: "#6A35A8", W: "#FFFFFF", P: "#1A0E2B", M: "#1A0E2B" };
  const TARA = Object.assign({}, RENK, { W: "#BFE6FF", P: "#2E9BFF" });
  const ns = "http://www.w3.org/2000/svg";
  const yap = (ust, ad, oz) => { const e = document.createElementNS(ns, ad); for (const k in oz) e.setAttribute(k, oz[k]); ust.appendChild(e); return e; };

  function ekle(kap, olcek = 3) {
    const svg = yap(kap, "svg", { viewBox: "0 0 16 13", width: 16 * olcek, height: 13 * olcek,
      role: "button", "aria-label": "Morpik, dokun", tabindex: "0" });
    svg.style.cssText = "overflow:visible;cursor:pointer;flex:none";
    svg.setAttribute("data-morpik", "");
    if (!document.getElementById("morpik-stil")) {
      const st = document.createElement("style");
      st.id = "morpik-stil";
      st.textContent = "[data-morpik]:focus:not(:focus-visible){outline:none}";
      document.head.appendChild(st);
    }
    const isin = yap(svg, "polygon", { fill: "#4DB3FF", opacity: 0 });
    const cizgi = yap(svg, "line", { x1: -3, x2: 19, stroke: "#7FD0FF", "stroke-width": 0.25, opacity: 0 });
    const govde = yap(svg, "g", { "shape-rendering": "crispEdges" });
    const balon = yap(svg, "g", { opacity: 0 });
    yap(balon, "circle", { cx: 15.5, cy: 1.5, r: 0.5, fill: "#E6E7EE" });
    yap(balon, "ellipse", { cx: 20.5, cy: -1.5, rx: 4.2, ry: 2, fill: "#E6E7EE" });
    const noktalar = [19, 20.5, 22].map((x) => yap(balon, "circle", { cx: x, cy: -1.5, r: 0.45, fill: "#5B2A86" }));

    function ciz(satirlar, renk, yukari = 0) {
      govde.innerHTML = "";
      govde.setAttribute("transform", `translate(0 ${-yukari})`);
      satirlar.forEach((s, y) => [...s].forEach((c, x) => {
        if (renk[c]) yap(govde, "rect", { x, y, width: 1.02, height: 1.02, fill: renk[c] });
      }));
    }

    let zaman = [], kare = 0, mesgul = false, sira = 0;
    const temizle = () => { zaman.forEach((t) => { clearInterval(t); clearTimeout(t); }); zaman = []; cancelAnimationFrame(kare); };
    function bosta() {
      mesgul = false; ciz(TEMEL, RENK);
      balon.setAttribute("opacity", 0); isin.setAttribute("opacity", 0); cizgi.setAttribute("opacity", 0);
      zaman.push(setInterval(() => { ciz(KIRP, RENK); zaman.push(setTimeout(() => ciz(TEMEL, RENK), 150)); }, 3500));
    }
    function yuru() {
      let f = 0, n = 0;
      zaman.push(setInterval(() => {
        f ^= 1; ciz(f ? ADIM : TEMEL, RENK, f ? 0.3 : 0);
        if (++n > 16) { temizle(); bosta(); }
      }, 150));
    }
    function dusun() {
      ciz(DUSUN, RENK); balon.setAttribute("opacity", 1);
      let i = 0, n = 0;
      zaman.push(setInterval(() => {
        i = (i + 1) % 4; noktalar.forEach((d, k) => d.setAttribute("opacity", k < i ? 1 : 0.25));
        if (++n > 8) { temizle(); bosta(); }
      }, 380));
    }
    function tara() {
      ciz(TEMEL, TARA);
      const bas = performance.now(), sure = 1800, ust = 13.5, alt = 22;
      function adim(simdi) {
        const t = Math.min(1, (simdi - bas) / sure);
        const y = t < 0.5 ? ust + (alt - ust) * t * 2 : alt - (alt - ust) * (t - 0.5) * 2;
        isin.setAttribute("points", `4,6.5 12,6.5 18,${y} -2,${y}`);
        isin.setAttribute("opacity", 0.13);
        cizgi.setAttribute("y1", y); cizgi.setAttribute("y2", y); cizgi.setAttribute("opacity", 0.5);
        if (t < 1) kare = requestAnimationFrame(adim); else { temizle(); bosta(); }
      }
      kare = requestAnimationFrame(adim);
    }
    const hareketler = [yuru, dusun, tara];
    function dokun() {
      if (mesgul) return;
      temizle(); mesgul = true;
      hareketler[sira](); sira = (sira + 1) % hareketler.length;
    }
    svg.addEventListener("click", dokun);
    svg.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); dokun(); } });
    bosta();
    return svg;
  }

  // Canvas'a Morpik çizmek için (ör. labirent). adimda = true ise bacaklar açık kare.
  function tuvaleCiz(cizim, x, y, olcek, adimda = false) {
    (adimda ? ADIM : TEMEL).forEach((s, sy) => [...s].forEach((c, sx) => {
      if (!RENK[c]) return;
      cizim.fillStyle = RENK[c];
      cizim.fillRect(x + sx * olcek, y + sy * olcek, olcek + 0.05, olcek + 0.05);
    }));
  }

  window.Morpik = { ekle, tuvaleCiz };
})();
