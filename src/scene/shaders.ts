/** GLSL shared by the scene's materials. */

export const NOISE = /* glsl */ `
float hash31(vec3 p) {
  p = fract(p * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.x + p.y) * p.z);
}
float noise3(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash31(i), hash31(i + vec3(1, 0, 0)), f.x),
        mix(hash31(i + vec3(0, 1, 0)), hash31(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(hash31(i + vec3(0, 0, 1)), hash31(i + vec3(1, 0, 1)), f.x),
        mix(hash31(i + vec3(0, 1, 1)), hash31(i + vec3(1, 1, 1)), f.x), f.y),
    f.z);
}
float fbm(vec3 p) {
  float s = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    s += a * noise3(p);
    p = p * 2.03 + vec3(17.1, 9.2, 3.7);
    a *= 0.5;
  }
  return s;
}
`;

// ---- genres ----------------------------------------------------------------

/** One camera-facing square per genre. Its size and position come from the stage. */
export const NODE_VERT = /* glsl */ `
uniform highp sampler2D uNodes;
uniform float uPxPerUnit; // px per world unit, one unit in front of the camera
uniform float uReach;
attribute float aId;
attribute vec3 aColor;
attribute vec3 aGlow;
varying vec2 vP;
varying vec3 vColor;
varying vec3 vGlow;
varying vec4 vState;
varying float vPx;
varying float vId;

void main() {
  int id = int(aId + 0.5);
  vec4 a = texelFetch(uNodes, ivec2(id, 0), 0);
  vState = texelFetch(uNodes, ivec2(id, 1), 0);
  vP = position.xy * uReach; // measured in body radii
  vColor = aColor;
  vGlow = aGlow;
  vId = aId;
  vec4 mv = viewMatrix * vec4(a.xyz, 1.0);
  vPx = a.w * uPxPerUnit / max(0.01, -mv.z);
  mv.xy += vP * a.w;
  gl_Position = vState.x < 0.004 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * mv;
}
`;

export const NODE_FRAG = /* glsl */ `
uniform vec3 uLooks; // how much of galaxy, sequencer, timeline is showing
uniform float uTime;
uniform float uReach;
uniform highp sampler2D uPattern;
varying vec2 vP;
varying vec3 vColor;
varying vec3 vGlow;
varying vec4 vState; // opacity, beat flash, step, emphasis
varying float vPx;
varying float vId;
${NOISE}

// Colour that adds light to what is behind it goes out with alpha 0. Colour that
// covers what is behind it goes out with alpha 1.

/** Galaxy: a star with a moving surface, a corona and lens spikes. */
vec4 star(vec2 p, float flash, float strong) {
  float d = length(p);
  float detail = smoothstep(7.0, 20.0, vPx);
  vec3 col = vec3(0.0);

  float aa = 1.2 / max(vPx, 1.0);
  float body = 1.0 - smoothstep(1.0 - aa, 1.0 + aa, d);
  if (body > 0.0) {
    vec3 n = vec3(p, sqrt(max(0.0, 1.0 - d * d)));
    float t = uTime * 0.05;
    vec3 q = n * 2.1 + vec3(vId * 7.1, t, -t * 0.7);
    float heat = fbm(q + 1.4 * fbm(q * 1.7 + t));
    vec3 surface = mix(vColor * 0.75, vGlow, smoothstep(0.3, 0.62, heat));
    surface = mix(surface, vec3(1.0), smoothstep(0.58, 0.82, heat) * 0.85);
    float rim = pow(max(1.0 - n.z, 0.0), 2.2);
    surface = surface * (0.95 + flash * 0.55) + vGlow * rim * 0.9;
    vec3 hot = mix(vGlow, vec3(1.0), 0.75) * (1.5 + flash * 0.6);
    col += mix(hot, surface, detail) * body;
  }

  // corona, with soft rays that drift around the star
  vec2 dir = p / max(d, 0.0001);
  float rays = 0.62 + 0.62 * noise3(vec3(dir * 2.6, uTime * 0.16 + vId * 3.0));
  float out1 = max(d - 0.85, 0.0);
  float corona = exp(-out1 * mix(1.5, 2.1, detail)) * rays * (0.6 + flash * 0.55);
  float halo = 0.05 / (0.25 + out1 * out1);
  col += vColor * (corona + halo) * smoothstep(0.7, 1.05, d + (1.0 - detail));

  // lens spikes
  vec2 s = abs(p);
  float spike = exp(-s.x * 11.0) * exp(-s.y * 0.95) + exp(-s.y * 11.0) * exp(-s.x * 0.95);
  col += mix(vGlow, vec3(1.0), 0.4) * spike * (0.28 + 0.3 * flash + 0.35 * strong);

  // a thin ring around the open genre that expands on each beat
  float ringAt = 1.45 + (1.0 - flash) * 0.5;
  float ring = 1.0 - smoothstep(0.0, 0.05 + aa, abs(d - ringAt));
  col += vGlow * ring * strong * flash * 0.9;

  col *= 1.0 - smoothstep(uReach * 0.55, uReach * 0.98, d);
  return vec4(col, 0.0);
}

float cell(float x, float halfW, float y, float r0, float r1, float aa) {
  float mid = (r0 + r1) * 0.5;
  float halfH = (r1 - r0) * 0.5;
  vec2 q = abs(vec2(x, y - mid)) - vec2(halfW, halfH) + 0.022;
  float sd = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 0.022;
  return 1.0 - smoothstep(-aa, aa, sd);
}

/** Sequencer: rings of 16 steps showing the genre's real pattern, with a playhead. */
vec4 disc(vec2 p, float flash, float strong) {
  float d = length(p);
  float aa = 0.75 / max(vPx, 1.0);
  float cover = 1.0 - smoothstep(1.0 - aa, 1.0 + aa, d);
  vec3 col = vec3(0.010, 0.011, 0.015);

  float turn = fract(atan(p.x, p.y + 0.00001) / 6.2831853); // 0 at the top, clockwise
  float idx = floor(turn * 16.0);
  float across = (fract(turn * 16.0) - 0.5) / 16.0 * 6.2831853 * d;

  float stepNow = mod(vState.z, 16.0);
  float bar = floor(vState.z / 16.0);
  float age = mod(stepNow - idx, 16.0); // steps since the playhead was here

  for (int k = 0; k < 4; k++) {
    float r0 = 0.30 + float(k) * 0.165;
    float r1 = r0 + 0.125;
    if (d < r0 - 0.02 || d > r1 + 0.02) continue;
    float halfW = 3.14159265 / 16.0 * (r0 + r1) * 0.5 - 0.014;
    float m = cell(across, halfW, d, r0, r1, aa);
    float hit = texelFetch(uPattern, ivec2(int(bar * 16.0 + idx), int(vId + 0.5) * 4 + k), 0).r;
    vec3 tint = k == 0 ? mix(vGlow, vec3(1.0), 0.75) : k == 1 ? vGlow : k == 2 ? mix(vColor, vGlow, 0.35) : vColor;
    vec3 off = vec3(0.034, 0.037, 0.048);
    float glow = exp(-age * 0.75);
    vec3 on = tint * (0.26 + 0.34 * hit + glow * 1.35);
    vec3 c = mix(off + off * exp(-age * 1.6) * 1.6, on, smoothstep(0.05, 0.4, hit));
    col = mix(col, c, m);
  }

  float hub = 1.0 - smoothstep(0.17 - aa, 0.17 + aa, d);
  col = mix(col, mix(vColor, vGlow, flash) * (0.65 + flash * 1.1), hub);
  float edge = 1.0 - smoothstep(0.0, aa * 1.6 + 0.004, abs(d - 0.985));
  col += vColor * edge * (0.35 + strong * 1.2);

  // soft colour around the disc, so neighbours in a family read as one patch
  float out1 = max(d - 1.0, 0.0);
  float spill = exp(-out1 * 3.4) * (0.085 + 0.05 * flash + strong * 0.16) * (1.0 - cover);
  spill *= 1.0 - smoothstep(1.3, 2.3, d);
  return vec4(col * cover + vColor * spill, cover);
}

/** Timeline: a cut gem. */
vec4 gem(vec2 p, float flash, float strong) {
  vec2 q = abs(p);
  float d = q.x + q.y * 0.86;
  float aa = 1.1 / max(vPx, 1.0);
  float body = 1.0 - smoothstep(1.0 - aa, 1.0 + aa, d);
  // four facets, each catching the light differently
  float light = p.y > 0.0 ? (p.x > 0.0 ? 0.62 : 1.0) : (p.x > 0.0 ? 0.24 : 0.4);
  vec3 face = mix(vColor, vGlow, light * 0.6) * (0.35 + light * 0.9 + flash * 0.7);
  float seam = min(abs(p.x), abs(p.y));
  face += vGlow * (1.0 - smoothstep(0.0, 0.05 + aa, seam)) * 0.35;
  face += vec3(1.0) * (1.0 - smoothstep(0.0, 0.09 + aa, abs(d - 0.95))) * 0.7;
  float r = length(p);
  float halo = exp(-max(r - 0.8, 0.0) * 1.7) * (0.42 + flash * 0.5 + strong * 0.3);
  halo *= 1.0 - smoothstep(uReach * 0.5, uReach * 0.95, r);
  float ring = 1.0 - smoothstep(0.0, 0.05 + aa, abs(d - 1.4 - (1.0 - flash) * 0.5));
  vec3 light2 = vColor * halo * (1.0 - body) + vGlow * ring * strong * flash;
  return vec4(face * body + light2, body);
}

void main() {
  float flash = vState.y;
  float strong = vState.w;
  vec4 sum = vec4(0.0);
  if (uLooks.x > 0.003) sum += star(vP, flash, strong) * uLooks.x;
  if (uLooks.y > 0.003) sum += disc(vP, flash, strong) * uLooks.y;
  if (uLooks.z > 0.003) sum += gem(vP, flash, strong) * uLooks.z;
  gl_FragColor = sum * vState.x;
}
`;

// ---- lines -----------------------------------------------------------------

/** Builds a line of fixed pixel width along a curve between two points. */
const RIBBON = /* glsl */ `
uniform vec2 uRes;
vec4 ribbon(vec3 p, vec3 ahead, float side, float px) {
  mat4 vp = projectionMatrix * viewMatrix;
  vec4 a = vp * vec4(p, 1.0);
  vec4 b = vp * vec4(ahead, 1.0);
  vec2 dir = (b.xy / b.w - a.xy / a.w) * uRes;
  dir = length(dir) < 1e-5 ? vec2(1.0, 0.0) : normalize(dir);
  a.xy += vec2(-dir.y, dir.x) * side * px / uRes * a.w;
  return a;
}
`;

export const LINK_VERT = /* glsl */ `
uniform highp sampler2D uNodes;
uniform highp sampler2D uLinks;
attribute float aLink;
attribute vec2 aEnds;
attribute vec3 aFromColor;
attribute vec3 aToColor;
varying float vT;
varying float vSide;
varying vec3 vCol;
varying vec4 vInfo;
varying float vAlpha;
varying float vLen;
${RIBBON}
void main() {
  int li = int(aLink + 0.5);
  vec4 c = texelFetch(uLinks, ivec2(li, 0), 0);
  vInfo = texelFetch(uLinks, ivec2(li, 1), 0);
  vec4 a = texelFetch(uNodes, ivec2(int(aEnds.x + 0.5), 0), 0);
  vec4 b = texelFetch(uNodes, ivec2(int(aEnds.y + 0.5), 0), 0);
  float t = position.x;
  vSide = position.y;
  float u = min(t, 0.999);
  vec3 p = mix(mix(a.xyz, c.xyz, u), mix(c.xyz, b.xyz, u), u);
  float v = u + 0.001;
  vec3 q = mix(mix(a.xyz, c.xyz, v), mix(c.xyz, b.xyz, v), v);
  vT = t;
  vAlpha = c.w;
  vCol = mix(aFromColor, aToColor, t);
  vec4 pa = projectionMatrix * viewMatrix * vec4(a.xyz, 1.0);
  vec4 pb = projectionMatrix * viewMatrix * vec4(b.xyz, 1.0);
  vLen = length((pa.xy / pa.w - pb.xy / pb.w) * uRes * 0.5);
  gl_Position = c.w < 0.004 ? vec4(2.0, 2.0, 2.0, 1.0) : ribbon(p, q, vSide, vInfo.x + 5.0);
}
`;

export const LINK_FRAG = /* glsl */ `
uniform float uTime;
varying float vT;
varying float vSide;
varying vec3 vCol;
varying vec4 vInfo; // width px, flow, style
varying float vAlpha;
varying float vLen;
void main() {
  float reach = vInfo.x + 5.0;
  float px = abs(vSide) * reach;
  float line = 1.0 - smoothstep(vInfo.x * 0.5 - 0.5, vInfo.x * 0.5 + 0.7, px);
  float glow = exp(-px * 0.55) * 0.3;

  // solid = grew out of, dashed = influenced, dotted = similar sound
  float along = vT * vLen;
  float on = 1.0;
  if (vInfo.z > 1.5) on = smoothstep(0.62, 0.8, abs(fract(along / 7.5) - 0.5) * 2.0);
  else if (vInfo.z > 0.5) on = smoothstep(0.24, 0.32, abs(fract(along / 17.0) - 0.5) * 2.0);

  // light travels from the older genre to the newer one
  float speed = 150.0 / max(vLen, 60.0);
  float gapT = max(0.34, 120.0 / max(vLen, 60.0));
  float f = fract((vT - uTime * speed * 0.55) / gapT);
  float pulse = pow(f, 7.0) * vInfo.y;

  float ends = smoothstep(0.0, 0.05, vT) * smoothstep(1.0, 0.95, vT);
  vec3 col = vCol * (line * on * 0.85 + glow * mix(1.0, on, 0.5));
  col += mix(vCol, vec3(1.0), 0.7) * pulse * (line * 1.6 + glow * 2.2);
  gl_FragColor = vec4(col * ends * vAlpha, 0.0);
}
`;

/** Timeline: a beam of light from each genre straight down to its year on the floor. */
export const BEAM_VERT = /* glsl */ `
uniform highp sampler2D uNodes;
uniform mat4 uToFloor; // drops a point onto the floor
attribute float aId;
attribute vec3 aColor;
varying float vT;
varying float vSide;
varying vec3 vCol;
varying float vAlpha;
${RIBBON}
void main() {
  int id = int(aId + 0.5);
  vec4 a = texelFetch(uNodes, ivec2(id, 0), 0);
  vec3 foot = (uToFloor * vec4(a.xyz, 1.0)).xyz;
  vT = position.x;
  vSide = position.y;
  vCol = aColor;
  vAlpha = texelFetch(uNodes, ivec2(id, 1), 0).x;
  vec3 p = mix(foot, a.xyz, vT);
  gl_Position = ribbon(p, p + (a.xyz - foot) * 0.01, vSide, 5.0);
}
`;
export const BEAM_FRAG = /* glsl */ `
uniform float uMix;
varying float vT;
varying float vSide;
varying vec3 vCol;
varying float vAlpha;
void main() {
  float px = abs(vSide) * 5.0;
  float line = 1.0 - smoothstep(0.2, 1.1, px);
  float glow = exp(-px * 0.9) * 0.35;
  // Edge smoothing can read vT slightly below 0, and pow() of a negative is invalid.
  float fade = 0.16 + 0.84 * pow(max(vT, 0.0), 1.6);
  float foot = exp(-vT * 26.0) * exp(-px * 0.5) * 1.4;
  gl_FragColor = vec4(vCol * ((line * 0.55 + glow) * fade + foot) * vAlpha * uMix, 0.0);
}
`;

// ---- surroundings ----------------------------------------------------------

export const SKY_VERT = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = position;
  vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.0);
  gl_Position = p.xyww;
}
`;

/** Drawn once into a cube map: gas clouds tinted by whichever family is that way. */
export const NEBULA_FRAG = /* glsl */ `
uniform vec3 uDirs[8];
uniform vec3 uTints[8];
varying vec3 vDir;
${NOISE}
void main() {
  vec3 d = normalize(vDir);
  vec3 q = d * 1.7;
  float w1 = fbm(q * 1.3 + 4.0);
  float w2 = fbm(q * 1.6 + vec3(9.0, 2.0, w1 * 2.2));
  float cloud = fbm(q * 1.5 + 2.1 * vec3(w1, w2, w1 - w2));
  float fine = fbm(q * 5.2 + 3.0 * w2);
  float dust = smoothstep(0.38, 0.66, fbm(q * 2.4 + vec3(w2 * 2.6, 7.0, w1)));

  vec3 tint = vec3(0.02, 0.035, 0.085);
  float sum = 0.3;
  for (int i = 0; i < 8; i++) {
    float len = length(uDirs[i]);
    float w = len < 0.01 ? 0.16 : pow(max(dot(d, uDirs[i] / max(len, 0.01)), 0.0), 6.0);
    tint += uTints[i] * w;
    sum += w;
  }
  tint /= sum;
  // Averaging colours makes them grey, so push them apart again.
  tint = max(mix(vec3(dot(tint, vec3(0.3, 0.5, 0.2))), tint, 1.75), 0.0);

  float density = smoothstep(0.42, 0.8, cloud) * (0.45 + 0.8 * fine);
  vec3 col = vec3(0.0016, 0.0022, 0.0062);
  col += tint * density * 0.34;
  col += mix(tint, vec3(0.7, 0.8, 1.0), 0.35) * pow(max(cloud - 0.5, 0.0) * 2.0, 3.0) * 0.5 * fine;
  col *= 1.0 - dust * 0.72;
  gl_FragColor = vec4(col, 1.0);
}
`;

export const SKY_FRAG = /* glsl */ `
uniform samplerCube uSky;
uniform float uMix;
uniform float uDim;
varying vec3 vDir;
void main() {
  vec3 c = textureCube(uSky, normalize(vDir)).rgb * uDim;
  // A little noise hides the bands that slow dark gradients show on screens.
  float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
  gl_FragColor = vec4(c + (n - 0.5) * 0.0022, uMix);
}
`;

export const POINTS_VERT = /* glsl */ `
uniform float uSize;
uniform float uTime;
uniform float uTwinkle;
attribute float aSize;
attribute float aPhase;
attribute vec3 aColor;
varying vec3 vCol;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  float px = aSize * uSize / -mv.z;
  // Below one pixel, dim the point instead of shrinking it, so it doesn't flicker.
  float dim = min(1.0, px * px);
  vCol = aColor * dim * (1.0 - uTwinkle * (0.5 + 0.5 * sin(uTime * (0.6 + aPhase) + aPhase * 40.0)));
  gl_PointSize = clamp(px * 2.4, 2.4, 40.0);
  gl_Position = projectionMatrix * mv;
}
`;
export const POINTS_FRAG = /* glsl */ `
uniform float uMix;
varying vec3 vCol;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float a = exp(-d * d * 4.5) * (1.0 - smoothstep(0.8, 1.0, d));
  gl_FragColor = vec4(vCol * a * uMix, 0.0);
}
`;

/** Sequencer: a faint dotted grid behind the wall, lit softly from the middle. */
export const WALL_VERT = /* glsl */ `
varying vec2 vXY;
void main() {
  vXY = position.xy;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;
export const WALL_FRAG = /* glsl */ `
uniform float uMix;
uniform float uTime;
varying vec2 vXY;
void main() {
  vec2 g = abs(fract(vXY / 6.0) - 0.5) * 6.0;
  float d = length(3.0 - g);
  float aa = fwidth(vXY.x);
  float dots = 1.0 - smoothstep(0.13, 0.13 + aa * 1.2, d);
  float light = exp(-dot(vXY, vXY) / 21000.0);
  // a slow band of light sweeps across, like a scanner
  float off = (vXY.x + vXY.y * 0.35 - (fract(uTime * 0.045) - 0.5) * 460.0) / 26.0;
  float sweep = exp(-off * off);
  vec3 col = vec3(0.0075, 0.0085, 0.012) * light;
  col += vec3(0.06, 0.068, 0.09) * dots * light * (0.55 + sweep * 1.8);
  gl_FragColor = vec4(col * uMix, 0.0);
}
`;

/** Timeline: the floor, with a brighter line every five years. */
export const FLOOR_FRAG = /* glsl */ `
uniform float uMix;
uniform float uTime;
uniform float uYears[7];
varying vec2 vXY;
float rule(float v, float w) {
  float aa = fwidth(v) * 1.2;
  return 1.0 - smoothstep(w, w + aa, abs(v));
}
void main() {
  float fade = exp(-pow(length(vXY / vec2(150.0, 92.0)), 4.0));
  vec2 g = (fract(vXY / 8.0 + 0.5) - 0.5) * 8.0;
  vec2 aa = fwidth(vXY) * 1.2;
  float fine = max(1.0 - smoothstep(0.02, 0.02 + aa.x, abs(g.x)), 1.0 - smoothstep(0.02, 0.02 + aa.y, abs(g.y)));
  fine *= 1.0 - smoothstep(0.6, 2.2, max(aa.x, aa.y));
  float years = 0.0;
  for (int i = 0; i < 7; i++) years = max(years, rule(vXY.x - uYears[i], 0.1));
  // time moves left to right across the floor
  float at = (fract(uTime * 0.05) * 1.5 - 0.75) * 260.0;
  float off = (vXY.x - at) / 13.0;
  float wave = exp(-off * off);
  vec3 base = mix(vec3(0.05, 0.03, 0.16), vec3(0.0, 0.07, 0.13), smoothstep(-110.0, 110.0, vXY.x));
  vec3 col = base * 0.16;
  col += vec3(0.10, 0.11, 0.30) * fine * (0.35 + wave * 1.6);
  col += vec3(0.35, 0.42, 0.95) * years * (0.5 + wave * 1.6);
  gl_FragColor = vec4(col * fade * uMix, 0.0);
}
`;
