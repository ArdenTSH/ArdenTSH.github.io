#version 300 es
// What each line of sight meets on its way past the two holes, written into four pictures
// that look.glsl then draws in ink. Lengths are in units of the pair's combined Schwarzschild radius.
// The gas model and the pencil pass are adapted from the black hole renderer by Otto Seiskari and
// Adriwin, MIT licence: public/licenses/black-hole-renderer.txt
precision highp float;
precision highp int;
// r light of the gas, g strength of the graph paper's level lines, b shadow (0..1), a closest approach to a hole
layout(location = 0) out vec4 gasOut;
// r, g distance to the nearest upright and level line of the graph paper, b star light, a strength of the upright lines
layout(location = 1) out vec4 skyOut;
// r log(radius / inner edge) of the first gas met, g cos and b sin of its orbital angle, a how much of the light is from that first crossing (0 = no gas here)
layout(location = 2) out vec4 orbitOut;
// r whose gas this is: 1 the first hole's, 0 the second's
layout(location = 3) out vec4 hueOut;
uniform float unit;
uniform vec2 size, mid;
uniform vec3 eye, right, up, ahead, holeA, holeB, velA, velB;
uniform float massA, massB, clock, lens, inner, width, wave, wavePhase, waveLength, cells, gain, falloff, squares, behind;
uniform int steps;
uniform float stride;
uniform int samples;
const float PI = 3.14159265;
float hash12(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * .1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash12(i), hash12(i + vec2(1, 0)), f.x), mix(hash12(i + vec2(0, 1)), hash12(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
  float s = 0., a = .5;
  for (int i = 0; i < 4; i++) {
    s += a * noise(p);
    p = p * 2.03 + vec2(17.13, -11.7);
    a *= .5;
  }
  return s;
}
float turbulence(float r, float angle, float t) {
  float phase = angle - .45 * t / pow(max(r, 1.001), 1.5);
  vec2 u = vec2(cos(phase), sin(phase));
  float large = fbm(vec2(r * 2.5 + u.x * 4.5, u.y * 4.5 + t * .08)), small = fbm(vec2(r * 12. + u.x * 15. + 2.5 * large, u.y * 15. - t * .18)), micro = fbm(vec2(r * 25. + u.x * 35. - small * 4., u.y * 35. + t * .55));
  float swirl = sin(12. * phase + 8. * log(max(r, 1.001)) + small * 4.), plasma = mix(mix(large, small, .5), micro, .3 + .5 * exp(-.8 * max(r - inner, 0.)));
  return max((.4 + 1.25 * plasma) * (.8 + .2 * (.6 + .4 * swirl)), .02);
}
// light sent towards the camera by one hole's gas, where the line of sight crosses the orbital plane
float gas(vec3 at, vec3 dir, vec3 hole, vec3 vel, float mass, float seed, out vec3 orbit) {
  vec3 d = at - hole;
  float r = length(d.xy) / mass;
  orbit = vec3(log(max(r / inner, 1e-3)), d.xy / (length(d.xy) + 1e-5));
  if (r < inner || r > inner + width) return 0.;
  float n = (r - inner) / width, x = max(r / inner, 1.0001), glow = exp(-8. * (r - inner));
  float flux = 18. * (1. - sqrt(1. / x)) / (x * x * x) * (1. + pow(1. / x, 3.5));
  float I = flux * turbulence(r, atan(d.y, d.x) + seed, clock) * smoothstep(.0, .12, n) * (1. - smoothstep(.7, 1., n)) * (1. + .7 * glow) * (.4 + .6 * abs(dir.z));
  float M = 2. * r;
  vec3 v = vel + vec3(-d.y, d.x, 0.) / (length(d.xy) + 1e-4) * clamp(M / (pow(M, 1.5) + .9), 0., .9);
  float shift = max((1. + dot(dir, v)) / sqrt(max(1. - dot(v, v), 1e-4)), .05);
  return gain * I * pow(inner / r, falloff) * smoothstep(2.5, 7., length(at - eye)) / pow(shift, 3.) * sqrt(max(1. - 1. / r, .02));
}
vec3 bend(vec3 p, vec3 v) {
  vec3 a = p - holeA, b = p - holeB, ha = cross(a, v), hb = cross(b, v);
  float ra = dot(a, a), rb = dot(b, b);
  return -1.5 * (massA * dot(ha, ha) * a / (ra * ra * sqrt(ra)) + massB * dot(hb, hb) * b / (rb * rb * sqrt(rb)));
}
float rule(float x, float w) {
  float f = fwidth(x);
  return (1. - smoothstep(f * w, f * (w + 1.2), .5 - abs(fract(x) - .5))) * (1. - smoothstep(.25, .7, f));
}
// the gravitational waves, running outwards: they stretch space one way while they squeeze it the other way, and
// the two directions turn with the pair, so the squeezed places lie on a spiral with two arms
vec2 ripple(vec2 q) {
  float r = length(q) + 1e-4, a = r * 6.2831853 / waveLength - wavePhase;
  return wave * smoothstep(.02, .18, r) / sqrt(max(r / .4, 1.)) * (cos(a) * vec2(q.x, -q.y) - sin(a) * q.yx) / r;
}
void main() {
  vec4 g = vec4(0.), first = vec4(0.);
  float nearest = 99., moved = 0., mine = 0.;
  vec2 sheet = vec2(0.), ruled = vec2(0.);
  float onSheet = 0.;
  for (int k = 0; k < samples; k++) {
    vec2 j = samples == 1 ? vec2(0.) : vec2(fract(float(k) * .618034 + .25) - .5, (float(k) + .5) / float(samples) - .5);
    vec2 s = (gl_FragCoord.xy + j - mid) / unit;
    vec3 v = normalize(s.x * right + s.y * up + lens * ahead), p = eye;
    float far = length(eye) * 1.8, shut = 0., close = 99.;
    bool lost = false;
    vec2 pass = vec2(99.);
    for (int i = 0; i < steps; i++) {
      float ra = length(p - holeA), rb = length(p - holeB);
      pass = min(pass, vec2(ra / massA, rb / massB));
      if (ra < massA || rb < massB) {
        lost = true;
        break;
      }
      float h = stride * min(ra / (1. + .6 * massA / ra), rb / (1. + .6 * massB / rb));
      v += .5 * h * bend(p, v);
      vec3 n = p + h * v;
      v += .5 * h * bend(n, v);
      if (p.z * n.z < 0.) {
        vec3 at = mix(p, n, p.z / (p.z - n.z)), dir = normalize(n - p);
        vec3 oa, ob;
        float a = gas(at, dir, holeA, velA, massA, 0., oa), b = gas(at, dir, holeB, velB, massB, 2.1, ob);
        if (pass.y < 2.0) a = 0.;
        if (pass.x < 2.0) b = 0.;
        if (k == 0 && a + b > first.a) first = vec4(a > b ? oa : ob, a + b);
        g.r += a;
        g.g += b;
      }
      p = n;
      if (dot(p, v) > 0. && dot(p, p) > far * far) break;
    }
    close = min(pass.x, pass.y);
    if (lost) {
      float other = max(pass.x, pass.y);
      if (other < 2.0 || (other < 4.5 && g.r + g.g > .10 * float(k + 1))) close = other;
      else shut = 1.;
    }
    g.b += shut;
    nearest = min(nearest, close);
    mine += pass.x < pass.y ? 1. : 0.;
    if (!lost) {
      vec3 e = normalize(v), c = vec3(dot(e, right), dot(e, up), dot(e, ahead));
      // where this line of sight lands on a flat sheet far behind the holes
      vec2 q = c.z > .02 ? c.xy / c.z : c.xy * 50.;
      if (k == 0) {
        onSheet = c.z > .02 ? 1. : 0.;
        // the graph paper stands closer than the stars; moved: by how many squares the light has been bent aside here
        vec3 land = p + e * (behind - dot(p, ahead)) / max(c.z, .02);
        vec2 on = vec2(dot(land, right), dot(land, up)) / (length(eye) + behind);
        moved = length(on - s / lens) * squares;
        // the stars are carried along by the paper they are seen against, half as far; beside a hole, where
        // the light is bent so much that the waves would only tangle the lines, both keep still
        vec2 push = ripple(on) * smoothstep(4., 7., close);
        ruled = (on + push) * squares;
        sheet = q + push * .5;
      }
    }
  }
  // where there is no gas, the nearer hole decides
  float n = float(samples);
  g.rgb /= n;
  hueOut = vec4((g.r + .004 * mine / n) / (g.r + g.g + .004), 0., 0., 1.);
  // lattice squares per pixel
  vec2 c = sheet * cells, cx = dFdx(c), cy = dFdy(c), f = vec2(length(vec2(cx.x, cy.x)), length(vec2(cx.y, cy.y))) + 1e-6;
  mat2 J = mat2(cx, cy);
  float open = lens * unit / cells, turned = determinant(J) * open * open, area = max(abs(determinant(J)), 1e-9), squeeze = sqrt(area) * open, star = 40.;
  mat2 back = inverse(J + mat2(1e-7, 0., 0., 1e-7));
  // zero on a line of the graph paper; per: squares per pixel
  vec2 rx = dFdx(ruled), ry = dFdy(ruled), per = vec2(length(vec2(rx.x, ry.x)), length(vec2(rx.y, ry.y))) + 1e-6, line = sin(PI * ruled) / (PI * per);
  // lines too close together to draw are left out, and bent ones are drawn a little stronger
  vec2 strong = (1. - smoothstep(.24, .48, per)) * mix(.5, 1., smoothstep(1., 7., moved));
  // two sheets of stars, few large and many small
  for (int layer = 0; layer < 2; layer++) {
    float cell = layer == 0 ? .25 : .080;
    vec2 u = c / cell + float(layer) * 17.3, id = floor(u), at = (u - id - vec2(hash12(id + 3.1), hash12(id + 7.7)) * .7 - .15) * cell;
    float big = hash12(id + 11.9);
    if (hash12(id + 23.5) < (layer == 0 ? .50 : .34) * (.25 + 1.5 * noise(id * cell * 1.3 + 5.))) star = min(star, mix(length(back * at), length(at) / sqrt(area), .35) - (layer == 0 ? mix(1.7, 3.5, big * big * big) : mix(1.40, 1.90, big * big)) * pow(unit / 540., .7) / pow(max(squeeze, .6), .7) + 2. * smoothstep(1.4, 3., squeeze));
  }
  if (onSheet < .5 || g.b > .5) {
    line = vec2(99.);
    strong = vec2(0.);
    star = 40.;
  }
  gasOut = vec4(g.r + g.g, strong.y, g.b, min(nearest, 99.));
  orbitOut = vec4(first.rgb, first.a > 0. ? clamp(first.a / max(g.r + g.g, 1e-4), 0., 1.) : 0.);
  skyOut = vec4(line, star, strong.x);
}
