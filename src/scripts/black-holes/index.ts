// The drawing on the home page: two black holes orbiting each other in front of graph paper
// that bends around them.
//
// Every picture is made in two passes. scene.glsl follows one light ray per pixel through the
// field of both holes and writes down what it meets. look.glsl draws that in ink. The scene is
// worked out at three quarters of the screen's size and the ink at full size, which keeps the
// lines sharp at a fraction of the cost.
import SCENE from "./scene.glsl?raw";
import LOOK from "./look.glsl?raw";

// ---- settings worth changing ----------------------------------------------------------------
const SIZE = 0.77;          // size of the holes on the page
const START = 3.45;         // where they stand on their orbit when the page opens (radians)
const LAP = 150;            // seconds for one orbit
const FPS = 30;             // pictures per second
const TINT = 0.34;          // how red the gas of one hole is, and how blue the other's
const SQUARE = 28;          // graph paper: size of a square in pixels
const LINES = 0.5;          // graph paper: strength of its lines
const LINE_WIDTH = 0.42;    // graph paper: half the width of a line in pixels
const WAVES = 0.016;        // how far the gravitational waves stretch the graph paper
const RELIEF = 0.065;        // how strongly they are embossed in it

// ---- the pair and the camera, in units of the pair's combined Schwarzschild radius ------------
const MASS_A = 0.6, MASS_B = 1 - MASS_A;
const GAP = 7.42;           // distance between the holes
const SPEED = Math.sqrt(0.5 / GAP);
const DISTANCE = 11;        // from the camera to the pair
const LENS = 1.5;           // focal length
const TILT = 76;            // how far the orbit is tipped away from us (degrees, 90 is edge-on)
const STEEPEST = 29;        // dragging stops this many degrees short of looking straight down on the orbit, or straight up at it
const PAPER_BEHIND = 26;    // from the pair to the graph paper
const TAU = Math.PI * 2;

type Value = number | number[];

export function drawBlackHoles(canvas: HTMLCanvasElement, giveUp: () => void) {
  // The picture is only repainted where it can be seen, so what was drawn before has to stay.
  const gl = canvas.getContext("webgl2", { antialias: false, preserveDrawingBuffer: true });
  if (!gl || !gl.getExtension("EXT_color_buffer_float")) throw new Error("WebGL 2 with float targets is needed");

  // ---- programs ------------------------------------------------------------------------------
  const compile = (type: number, text: string) => {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, text);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? "shader");
    return shader;
  };
  const program = (fragment: string) => {
    const id = gl.createProgram()!;
    gl.attachShader(id, compile(gl.VERTEX_SHADER, "#version 300 es\nin vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }"));
    gl.attachShader(id, compile(gl.FRAGMENT_SHADER, fragment));
    gl.bindAttribLocation(id, 0, "p");
    gl.linkProgram(id);
    if (!gl.getProgramParameter(id, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(id) ?? "program");
    const uniforms = new Map<string, { at: WebGLUniformLocation; type: number }>();
    for (let i = 0; i < gl.getProgramParameter(id, gl.ACTIVE_UNIFORMS); i++) {
      const { name, type } = gl.getActiveUniform(id, i)!;
      uniforms.set(name, { at: gl.getUniformLocation(id, name)!, type });
    }
    return (values: Record<string, Value>) => {
      gl.useProgram(id);
      for (const [name, value] of Object.entries(values)) {
        const uniform = uniforms.get(name);
        if (!uniform) continue;
        if (Array.isArray(value)) value.length === 3 ? gl.uniform3fv(uniform.at, value) : gl.uniform2fv(uniform.at, value);
        else if (uniform.type === gl.INT || uniform.type === gl.SAMPLER_2D) gl.uniform1i(uniform.at, value);
        else gl.uniform1f(uniform.at, value);
      }
    };
  };
  const scene = program(SCENE), look = program(LOOK);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);   // one triangle over everything
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  // ---- the pictures scene.glsl writes, each with its own texture unit ---------------------------
  // The orbits are kept twice, for this drawing and for the one before it.
  const GAS = 0, SKY = 1, ORBIT = [2, 4], GRAIN = 3, HUE = 5;
  const units = [GAS, SKY, ORBIT[0], ORBIT[1], HUE];
  const maps = new Map<number, WebGLTexture>();
  const targets = [gl.createFramebuffer(), gl.createFramebuffer()];
  let turn = 0;            // which of the two this drawing uses
  let known = 0;           // 1 once there is a drawing before this one

  let W = 1, H = 1;        // the canvas
  let w = 1, h = 1;        // the scene
  let density = 1;         // canvas pixels per CSS pixel
  let level = 0;           // 0 is full quality; a slow machine moves down to 3
  let from = 0;            // where the paper ends and the open space begins
  let edge = 0;            // how much shows to the left of the paper
  const resize = () => {
    const paper = document.querySelector(".band")?.getBoundingClientRect();
    from = paper && innerWidth > 1040 ? Math.round(paper.right) : 0;
    edge = paper && from ? Math.round(paper.left) : 0;
    const wide = canvas.clientWidth, high = canvas.clientHeight, share = 0.75 * [1, 0.75, 0.55, 0.4][level];
    density = Math.min(devicePixelRatio || 1, 2) * [1, 0.75, 0.5, 0.5][level];
    W = canvas.width = Math.max(1, Math.round(wide * density));
    H = canvas.height = Math.max(1, Math.round(high * density));
    w = Math.max(1, Math.round(wide * share));
    h = Math.max(1, Math.round(high * share));
    known = 0;
    for (const unit of units) {
      gl.deleteTexture(maps.get(unit) ?? null);
      const map = gl.createTexture()!;
      maps.set(unit, map);
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, map);
      gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, w, h);
      for (const f of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, f, gl.LINEAR);
      for (const f of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, f, gl.CLAMP_TO_EDGE);
    }
    targets.forEach((target, k) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, target);
      const outputs = [GAS, SKY, ORBIT[k], HUE].map((unit, i) => {
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, maps.get(unit)!, 0);
        return gl.COLOR_ATTACHMENT0 + i;
      });
      gl.drawBuffers(outputs);
    });
  };

  const grain = paperGrain(256);
  gl.activeTexture(gl.TEXTURE0 + GRAIN);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, grain);
  for (const f of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, f, gl.LINEAR);

  // ---- one drawing ---------------------------------------------------------------------------
  let angle = START, tilt = (TILT * Math.PI) / 180, clock = 20;
  const draw = () => {
    const all = canvas.clientWidth, open = all - from, high = canvas.clientHeight, middle = from + open / 2;
    const roll = -Math.atan2(high, open);                 // the pair hangs along the diagonal of the open space
    const unit = SIZE * (0.5 * open + 0.42 * high);
    const c = Math.cos(angle), s = Math.sin(angle), ct = Math.cos(tilt), st = Math.sin(tilt);
    const eye = [0, -DISTANCE * st, DISTANCE * ct], ahead = [0, st, -ct];
    const right = [Math.cos(roll), Math.sin(roll) * ct, Math.sin(roll) * st];
    const up = [-Math.sin(roll), Math.cos(roll) * ct, Math.cos(roll) * st];
    const waves = { wavePhase: (clock * TAU) / 14, waveLength: 0.27 };

    // how far the faster hole moves across the page between two drawings, in CSS pixels
    const onPage = (r: number, a: number) => {
      const p = [r * Math.cos(a) - eye[0], r * Math.sin(a) - eye[1], -eye[2]];
      const dot = (q: number[]) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2], k = (unit * LENS) / dot(ahead);
      return [dot(right) * k, dot(up) * k];
    };
    const next = angle + TAU / LAP / FPS;
    const pace = Math.max(...[MASS_B * GAP, -MASS_A * GAP].map((r) => {
      const p = onPage(r, angle), q = onPage(r, next);
      return Math.hypot(p[0] - q[0], p[1] - q[1]);
    }));

    // only the open space and the strip to the left of the paper are painted
    const paint = (scale: number, height: number, more: number) => {
      gl.enable(gl.SCISSOR_TEST);
      for (const [a, b] of from ? [[0, edge], [from, all]] : [[0, all]]) {
        const x = Math.max(0, Math.floor((a - more) * scale));
        gl.scissor(x, 0, Math.ceil((b + more) * scale) - x, height);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      gl.disable(gl.SCISSOR_TEST);
    };

    gl.bindFramebuffer(gl.FRAMEBUFFER, targets[turn]);
    gl.viewport(0, 0, w, h);
    scene({
      size: [w, h], mid: [(middle * w) / all, h / 2], unit: (unit * w) / all,
      eye, right, up, ahead, lens: LENS, clock, ...waves, wave: WAVES,
      holeA: [MASS_B * GAP * c, MASS_B * GAP * s, 0], velA: [-MASS_B * SPEED * s, MASS_B * SPEED * c, 0], massA: MASS_A,
      holeB: [-MASS_A * GAP * c, -MASS_A * GAP * s, 0], velB: [MASS_A * SPEED * s, -MASS_A * SPEED * c, 0], massB: MASS_B,
      inner: 1.6, width: 8, gain: 0.5, falloff: 0.8,      // the gas: where it begins, how far it reaches, how bright it is
      steps: 110, stride: 0.2, samples: 1,                // the light rays
      cells: 2.5, squares: (LENS * unit) / SQUARE, behind: PAPER_BEHIND,
    });
    paint(w / all, h, 14);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, W, H);
    look({
      size: [W, H], mid: [middle * density, H / 2], unit: unit * density, density, lens: LENS, clock, ...waves,
      gasMap: GAS, skyMap: SKY, orbitMap: ORBIT[turn], lastMap: ORBIT[1 - turn], hueMap: HUE, grainMap: GRAIN,
      hue: TINT, moved: known, pace, relief: RELIEF, grid: LINES, gridWidth: LINE_WIDTH,
    });
    paint(density, H, 1);
    turn = 1 - turn;
    known = 1;
  };

  // ---- dragging, and keeping time --------------------------------------------------------------
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const steepest = (STEEPEST * Math.PI) / 180;
  let held: [number, number] | null = null, changed = false, stopped = false;
  const stop = () => { if (stopped) return; stopped = true; giveUp(); };
  canvas.addEventListener("webglcontextlost", stop);
  canvas.addEventListener("pointerdown", (e) => {
    if (e.button || e.ctrlKey) return;
    held = [e.clientX, e.clientY];
    canvas.setPointerCapture(e.pointerId);
  });
  for (const type of ["pointerup", "pointercancel"]) canvas.addEventListener(type, () => { held = null; });
  canvas.addEventListener("pointermove", (e) => {
    if (!held) return;
    angle += (e.clientX - held[0]) * 0.003;
    tilt = Math.min(Math.PI - steepest, Math.max(steepest, tilt + (held[1] - e.clientY) * 0.002));
    held = [e.clientX, e.clientY];
    changed = true;
  });
  addEventListener("resize", () => { if (!stopped) { resize(); draw(); } });

  // A machine that cannot keep up gets a coarser drawing, and in the end the still picture.
  const begun = performance.now();
  let before = 0, late = 0;
  const keepUp = (dt: number) => {
    if (performance.now() - begun < 2000) return;
    late = Math.max(0, late + (dt > 45 ? Math.min(dt, 500) : -20));
    if (late < 700) return;
    late = 0;
    if (level < 3) { level++; resize(); } else stop();
  };
  document.addEventListener("visibilitychange", () => { before = performance.now(); late = 0; });

  const scrolledPast = () => innerWidth <= 1040 && scrollY > canvas.clientHeight;
  const tick = (now: number) => {
    if (stopped) return;
    requestAnimationFrame(tick);
    const dt = now - before;
    if (dt < 1000 / FPS - 3) return;
    before = now;
    if ((still || scrolledPast()) && !changed) return;
    changed = false;
    if (!still) {
      const seconds = Math.min(dt, 100) / 1000;
      clock += seconds;
      if (!held) angle += (seconds / LAP) * TAU;
    }
    keepUp(dt);
    if (!stopped) draw();
  };
  resize();
  draw();
  requestAnimationFrame(tick);
}

// One tile of paper, made once. Red: grain of the aquatint. Green: tooth of the paper. Blue: slow
// cloud. Alpha: fine tooth. Every channel is spread evenly over its range, so that a tone t inks
// exactly the share t of the red one. N is a power of two.
function paperGrain(N: number) {
  const n = N * N;
  let seed = 20;
  const random = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const white = () => Float32Array.from({ length: n }, random);
  const blur = (from: Float32Array, r: number) => {
    const reach = Math.ceil(r * 3), kernel: number[] = [];
    let sum = 0;
    for (let i = -reach; i <= reach; i++) {
      const v = Math.exp((-i * i) / (2 * r * r));
      kernel.push(v);
      sum += v;
    }
    for (const down of [false, true]) {
      const to = new Float32Array(n);
      for (let y = 0; y < N; y++)
        for (let x = 0; x < N; x++) {
          let v = 0;
          for (let i = -reach; i <= reach; i++)
            v += kernel[i + reach] * from[down ? ((y + i) & (N - 1)) * N + x : y * N + ((x + i) & (N - 1))];
          to[y * N + x] = v / sum;
        }
      from = to;
    }
    return from;
  };
  const less = (a: Float32Array, b: Float32Array) => a.map((v, i) => v - b[i]);
  const spread = (f: Float32Array) => {
    const order = Uint32Array.from({ length: n }, (_, i) => i).sort((a, b) => f[a] - f[b]), out = new Uint8Array(n);
    order.forEach((at, i) => { out[at] = (i * 256) / n; });
    return out;
  };
  const a = white(), b = white();
  const channels = [less(blur(a, 0.75), blur(a, 1.7)), less(blur(b, 1.5), blur(b, 7)), blur(white(), 22), less(white(), blur(a, 0.9))].map(spread);
  const tile = new Uint8Array(n * 4);
  channels.forEach((channel, c) => channel.forEach((v, i) => { tile[i * 4 + c] = v; }));
  return tile;
}
