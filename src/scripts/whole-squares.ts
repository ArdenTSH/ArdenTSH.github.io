// Rounds the height of figures, tables and code blocks up to whole squares, so that the text
// after them stays on the ruled lines.
const SQUARE = 28;
const band = document.querySelector<HTMLElement>(".band");

if (band) {
  const fit = () => {
    if (innerWidth <= 1040) return;
    for (const block of band.querySelectorAll<HTMLElement>("figure, .table-scroll, pre")) {
      block.style.paddingBottom = "0px";
      const height = block.getBoundingClientRect().bottom - band.getBoundingClientRect().top;
      block.style.paddingBottom = ((SQUARE - (height % SQUARE)) % SQUARE) + "px";
    }
  };
  document.fonts.ready.then(fit);
  addEventListener("load", fit);
  addEventListener("resize", fit);
}

export {};
