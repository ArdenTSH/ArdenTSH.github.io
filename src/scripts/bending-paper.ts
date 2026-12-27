// The squares of the paper bend a little towards the cursor, as if the pointer carried mass.
// Only a patch around it is redrawn, and only while something moves; the patch meets the
// printed squares exactly where the bending ends. Mouse only, and not when animations are off.
const REACH = 260;        // how far around the cursor the paper bends, in pixels
const PULL = 0.18;        // how strongly
const SQUARE = 28, DROP = 21;
const PIN = 26;           // the edges of the paper stay straight over this distance

const paper = document.querySelector<HTMLElement>(".band");
const patch = document.createElement("canvas"), ctx = patch.getContext("2d");
const mouse = matchMedia("(hover: hover) and (pointer: fine)").matches;
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

if (paper && ctx && mouse && !calm) {
  const style = getComputedStyle(document.documentElement), size = 2 * REACH;
  const ground = style.getPropertyValue("--paper"), rule = style.getPropertyValue("--rule");
  let x = 0, y = 0, toX = 0, toY = 0;          // where the bend is, and where it is going
  let bend = 0, toBend = 0;                    // how far it is switched on, 0 to 1
  let at: [number, number] = [0, 0], running = false, density = 0;
  patch.setAttribute("aria-hidden", "true");
  patch.style.cssText = `position:absolute;z-index:-1;width:${size}px;height:${size}px;max-width:none;margin:0;pointer-events:none;display:none`;
  paper.append(patch);

  const draw = () => {
    const now = Math.min(devicePixelRatio || 1, 2);
    if (now !== density) { density = now; patch.width = patch.height = size * density; }
    const wide = paper.offsetWidth, high = paper.offsetHeight, x0 = Math.round(x) - REACH, y0 = Math.round(y) - REACH;
    patch.style.left = x0 + "px";
    patch.style.top = y0 + "px";
    ctx.setTransform(density, 0, 0, density, 0, 0);
    ctx.clearRect(0, 0, size, size);
    ctx.save();
    ctx.beginPath();
    ctx.rect(-x0, -y0, wide, high);            // never past the edges of the paper
    ctx.clip();
    ctx.fillStyle = ground;
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = rule;
    ctx.lineWidth = 1;
    const point = (px: number, py: number, first: boolean) => {
      const dx = px - x, dy = py - y, far = (dx * dx + dy * dy) / (REACH * REACH);
      let pull = 0;
      if (far < 1) {
        const e = Math.max(0, Math.min(1, Math.min(px, wide - px) / PIN));
        pull = PULL * bend * (1 - far) * (1 - far) * e * e * (3 - 2 * e);
      }
      const u = px - dx * pull - x0, v = py - dy * pull - y0;
      if (first) ctx.moveTo(u, v); else ctx.lineTo(u, v);
    };
    for (let a = Math.ceil(x0 / SQUARE) * SQUARE; a <= x0 + size; a += SQUARE) {
      ctx.beginPath();
      for (let i = 0; i <= size; i += 8) point(a + 0.5, y0 + i, !i);
      ctx.stroke();
    }
    for (let a = Math.ceil((y0 - DROP) / SQUARE) * SQUARE + DROP; a <= y0 + size; a += SQUARE) {
      ctx.beginPath();
      for (let i = 0; i <= size; i += 8) point(x0 + i, a + 0.5, !i);
      ctx.stroke();
    }
    ctx.restore();
  };
  const step = () => {
    x += (toX - x) * 0.26;
    y += (toY - y) * 0.26;
    bend += (toBend - bend) * 0.22;
    draw();
    if (Math.abs(toX - x) < 0.4 && Math.abs(toY - y) < 0.4 && Math.abs(toBend - bend) < 0.004) {
      bend = toBend;
      if (!bend) patch.style.display = "none";
      running = false;
    } else requestAnimationFrame(step);
  };
  const aim = (on: boolean) => {
    if (on) {
      const r = paper.getBoundingClientRect();
      toX = at[0] - r.left;
      toY = at[1] - r.top;
      if (!bend && !toBend) { x = toX; y = toY; patch.style.display = "block"; }
    }
    toBend = on ? 1 : 0;
    if (!running && (on || bend)) { running = true; requestAnimationFrame(step); }
  };
  addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") return;
    at = [e.clientX, e.clientY];
    aim(e.target instanceof Node && paper.contains(e.target));
  }, { passive: true });
  addEventListener("scroll", () => { if (toBend) aim(true); }, { passive: true });
  addEventListener("blur", () => aim(false));
  document.documentElement.addEventListener("mouseleave", () => aim(false));
}

export {};
