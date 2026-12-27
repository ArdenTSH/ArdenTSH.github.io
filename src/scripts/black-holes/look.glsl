#version 300 es
// How the scene is drawn on the paper: engraved lines along the orbits of the gas, aquatint,
// graph paper and stars. To change the look of the drawing, change this file.
// The gas model and the pencil pass are adapted from the black hole renderer by Otto Seiskari and
// Adriwin, MIT licence: public/licenses/black-hole-renderer.txt
precision highp float;
out vec4 colour;
// density = canvas pixels per CSS pixel
uniform float unit;
uniform vec2 size, mid;
uniform sampler2D gasMap, skyMap, orbitMap, lastMap, grainMap, hueMap;
uniform float hue;
uniform float moved, pace, clock, density, lens, wavePhase, waveLength, relief, grid, gridWidth;
// One ink on one sheet. The paper is cream; a thin film of ink left on the plate makes it tan, and the plate is wiped clean where the gas is bright.
const vec3 CREAM = vec3(.945, .912, .836), TAN = vec3(.750, .716, .648), INK = vec3(.076, .064, .056);
// the gas of one hole is printed in an ink with a little red in it, the other's with a little blue
const vec3 RED = vec3(.40, .085, .060), BLUE = vec3(.050, .150, .350);
float hash(float n) {
  return fract(sin(n * 91.3458) * 47453.5453);
}
// pressure of the burin along one line: slow, different for every line, and it closes on itself after a full turn
float pressure(float id, float turn) {
  float x = fract(turn) * 13., i = floor(x), f = x - i;
  f = f * f * (3. - 2. * f);
  return mix(hash(id + i * 7.13), hash(id + mod(i + 1., 13.) * 7.13), f);
}
// adds one sample of the gas to two running averages: light in front of a hole, and light beside it. The last pixel round a hole, where paths wind up and the numbers are only noise, is left out of both
void add(vec4 g, float k, inout vec2 front, inout vec2 beside) {
  front += k * smoothstep(.93, 1., g.b) * vec2(g.r, 1.);
  beside += k * (1. - smoothstep(.0, .07, g.b)) * smoothstep(1.66, 1.82, g.a) * vec2(g.r, 1.);
}
void main() {
  vec2 uv = gl_FragCoord.xy / size, px = density / size, at = gl_FragCoord.xy / density;
  float texel = density > 1.5 ? 1.5 : 1.;
  vec4 grain = texture(grainMap, at * texel / 256.);
  float cloud = texture(grainMap, at / 1700.).b;
  // direction and spacing of the orbits here
  const float e = 1.6;
  vec4 o = texture(orbitMap, uv), oe = texture(orbitMap, uv + px * vec2(e, 0)), ow = texture(orbitMap, uv - px * vec2(e, 0)), on = texture(orbitMap, uv + px * vec2(0, e)), os = texture(orbitMap, uv - px * vec2(0, e));
  vec2 grad = vec2(oe.r - ow.r, on.r - os.r) / (2. * e);
  float slope = max(length(grad), 1e-4), jump = max(abs(oe.r + ow.r - 2. * o.r), abs(on.r + os.r - 2. * o.r));
  vec2 along = vec2(-grad.y, grad.x) / slope;
  float whole = min(o.a, min(min(oe.a, ow.a), min(on.a, os.a))), sure = smoothstep(.45, .75, whole) * (1. - smoothstep(.35, .8, jump / (slope * e + .004)));
  // the light, smoothed along the orbits so that streaks are long and quiet, and its average across them
  vec4 g0 = texture(gasMap, uv), a1 = texture(gasMap, uv + px * along * 3.), a2 = texture(gasMap, uv - px * along * 3.), a3 = texture(gasMap, uv + px * along * 8.), a4 = texture(gasMap, uv - px * along * 8.);
  vec4 d1 = texture(gasMap, uv + px * vec2(1.3, .7)), d2 = texture(gasMap, uv + px * vec2(-.7, 1.3)), d3 = texture(gasMap, uv + px * vec2(-1.3, -.7)), d4 = texture(gasMap, uv + px * vec2(.7, -1.3)), near = (g0 + d1 + d2 + d3 + d4) * .2;
  // straight out from the nearest hole, and across the orbits
  vec2 away = ((d1.a - d3.a) * vec2(1.3, .7) + (d2.a - d4.a) * vec2(-.7, 1.3)) / 4.36;
  float steep = length(away);
  away /= steep + 1e-5;
  vec2 across = whole > .1 ? grad / slope : away;
  vec4 c1 = texture(gasMap, uv + px * across * 8.), c2 = texture(gasMap, uv - px * across * 8.), c3 = texture(gasMap, uv - px * away * 10.);
  // the black is cut along a line of equal closest approach, which is smooth where the shadow's own edge is not
  float reach = near.a, blur = .035 + .55 * steep, shut = 1. - smoothstep(1.76 - blur, 1.76 + blur, reach + (grain.a - .5) * .03);
  vec2 front = .02 * vec2(near.r, 1.), beside = front, frontSide = vec2(0.), besideSide = vec2(0.), unused;
  add(g0, .10, front, beside);
  add(d1, .08, front, beside);
  add(d2, .08, front, beside);
  add(d3, .08, front, beside);
  add(d4, .08, front, beside);
  add(a1, .19, front, beside);
  add(a2, .19, front, beside);
  add(a3, .10, front, beside);
  add(a4, .10, front, beside);
  add(c1, .5, frontSide, besideSide);
  add(c2, .5, frontSide, besideSide);
  add(c3, .25 * (1. - smoothstep(.9, 1., near.b)), front, unused);
  vec2 own = mix(beside, front, shut), side = mix(besideSide, frontSide, shut);
  float light = own.x / max(own.y, .015), mean = mix(light, side.x / max(side.y, .05), min(side.y, 1.) * .56);
  float streak = clamp(light / (mean + .01), .4, 1.8), shown = light * mix(1., streak, .8);
  // tone: bright gas is bare paper, dim gas is bitten dark and lets go into the open sheet; the last lines before a hole run together into its black; in front of a hole gas can only lift the black
  // too few good samples to call it bright: the ragged tip of a small second image
  shown *= mix(smoothstep(.46, .82, own.y), 1., shut);
  float bright = smoothstep(.055, .46, shown), body = 1. - exp(-light * 26.), lift = .92 * pow(smoothstep(.0, .40, shown), .66), brink = 1. - smoothstep(1.78, 2.12, reach);
  lift *= mix(smoothstep(.2, .7, lift), 1., sure);
  // darker streaks inside the bright gas are cut as well
  float groove = bright * smoothstep(.0, .30, 1.03 - streak);
  // the aquatint reaches further out than the lines
  float dim = max(.84 * body, brink) * (1. - bright), tone = mix(max(dim, .62 * groove), 1. - lift, shut), solid = pow(tone, 7.), haze = mix(max(dim, (1. - exp(-light * 60.)) * (1. - bright) * .84), tone, shut);
  // engraved lines along the orbits; a new line starts between two others when they drift apart. The faster a hole sweeps across the page the further apart they are ruled, so that the eye can follow them
  float closest = (density > 1.5 ? 2.9 : 3.4) + 3.4 * pace, want = log2(1. / (closest * slope * 16.)), level = floor(want), part = want - level, count = 16. * exp2(level), ph = o.r * count, pitch = 1. / (count * slope);
  float turn = atan(o.b, o.g) / 6.2831853, i1 = round(ph), i2 = round(ph - .5) + .5, id1 = i1 / count * 37., id2 = i2 / count * 37.;
  float grow = smoothstep(.15, 1., part), p1 = pressure(id1, turn - .0716 * clock / pow(1.6 * exp(i1 / count), 1.5)), p2 = pressure(id2, turn - .0716 * clock / pow(1.6 * exp(i2 / count), 1.5)), loose = .34 * mix(1., .5, part);
  float cover = mix(.05 + .07 * bright + tone * .52 + .43 * solid, .02 + tone, shut), full = .5 * cover * pitch / (1. + grow), rough = (grain.g - .5) * .5, few = (1. - smoothstep(.0, .5, tone)) * (1. - shut), even = max(tone * tone, shut);
  // where the tone is thin, lines lift off the plate
  float w1 = full * mix(.35 + 1.3 * p1, .8 + .4 * p1, even) * smoothstep(few * .75 - .3, few * .75, p1), w2 = full * grow * mix(.35 + 1.3 * p2, .8 + .4 * p2, even) * smoothstep(few * .75 - .3, few * .75, p2);
  float edge = .5 / density + .12, l1 = 1. - smoothstep(-edge, edge, abs(ph - i1 - (hash(id1) - .5) * loose) * pitch - w1 + rough * min(w1, 1.)), l2 = 1. - smoothstep(-edge, edge, abs(ph - i2 - (hash(id2) - .5) * loose) * pitch - w2 + rough * min(w2, 1.));
  // a line carried past faster than about a quarter of its own spacing from one drawing to the next would flicker, so it blurs into the tone it stands for, as it would in a photograph
  float sweep = moved * abs(o.r - texture(lastMap, uv).r) / slope / pitch, blurred = smoothstep(.14, .36, sweep);
  l1 = mix(l1, min(2. * w1 / pitch, 1.), blurred);
  l2 = mix(l2, min(2. * w2 / pitch, 1.), blurred);
  float lines = max(l1 * smoothstep(.0, .34, w1), l2 * smoothstep(.0, .34, w2)) * sure * smoothstep(.01, .2, max(body, brink));
  // aquatint: the tone broken up by rosin grain
  float share = mix(.84, .66, sure), wash = haze * share + (1. - share) * solid, bite = smoothstep(grain.r - .34, grain.r + .34, wash * 1.68 - .34);
  float ink = 1. - (1. - lines * .92) * (1. - mix(wash, bite, mix(.60, .34, sure * tone)) * mix(.84, 1., solid));
  ink = mix(ink, 1. - (1. - tone) * mix(1., 1. - lines, sure), shut);
  // the sheet, wiped clean under the bright gas
  vec3 c = mix(TAN * (1. + (cloud - .5) * .018), CREAM, mix(bright, lift, shut));
  float red = texture(hueMap, uv).r, gasInk = ink;
  vec3 tint = mix(INK, mix(BLUE, RED, red), hue * (1. - .55 * solid) * (1. - shut));
  c = mix(c, c * mix(vec3(.93, .975, 1.03), vec3(1.03, .955, .915), red), hue * max(mix(bright, lift, shut), .5 * body * (1. - shut)));
  // sky: graph paper that bends round the holes, and stars
  vec4 s = texture(skyMap, uv);
  float scale = float(textureSize(skyMap, 0).x) * density / size.x, open = (1. - shut) * exp(-light * 60.) * (1. - brink), soft = .5 / density + .12;
  vec2 upright = (1. - smoothstep(-soft, soft, abs(s.rg) / scale - gridWidth + (grain.g - .5) * .1)) * vec2(s.a, g0.g);
  float rule = max(upright.x, upright.y) * smoothstep(1.9, 2.6, reach) * grid, star = 1. - smoothstep(-soft, soft, s.b / scale + (grain.g - .5) * .7);
  ink = max(ink, max(rule, star * .84) * open);
  // the ripple: two crests an orbit spread from the middle as low ridges in the paper, lit from the upper left
  vec2 q = (gl_FragCoord.xy - mid) / unit / lens;
  float r = length(q) + 1e-4, wavefront = r * 6.2831853 / waveLength - wavePhase, ridge = .5 + .5 * sin(wavefront);
  c *= 1. + relief * 2.6 * ridge * ridge * cos(wavefront) * dot(q / r, vec2(-.6, .8)) * smoothstep(.08, .26, r) / sqrt(max(r / .4, 1.));
  c *= 1. + (grain.a - .5) * .045 + (grain.g - .5) * .022;
  c = mix(c, mix(INK, tint, gasInk / max(ink, 1e-3)), clamp(ink, 0., 1.));
  colour = vec4(c, 1.);
}
