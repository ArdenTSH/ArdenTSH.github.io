// Lets the drawing run on to the left of the paper: the slice of it that lies just under the
// paper's right edge is shown again in the strip along the left edge of the window.
const edge = document.querySelector<HTMLCanvasElement>(".drawing .edge");
const whole = document.querySelector<HTMLCanvasElement>(".drawing canvas:not(.edge)");
const paper = document.querySelector(".band");
const ctx = edge?.getContext("2d");

if (edge && whole && paper && ctx) {
  const copy = () => {
    if (innerWidth <= 1040 || !whole.width) return;
    const k = whole.width / whole.clientWidth, w = Math.round(edge.clientWidth * k), h = whole.height;
    const x = Math.round((paper.getBoundingClientRect().right - edge.clientWidth - whole.getBoundingClientRect().left) * k);
    if (edge.width !== w || edge.height !== h) { edge.width = w; edge.height = h; }
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(whole, x, 0, w, h, 0, 0, w, h);
  };
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) setInterval(copy, 500);
  else {
    let last = 0;
    const again = (now: number) => {
      requestAnimationFrame(again);
      if (now - last > 30) { last = now; copy(); }
    };
    requestAnimationFrame(again);
  }
}

export {};
