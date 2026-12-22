/** Palettes and GLSL fragment/vertex shaders for FluidInkRibbon. */
export type InkPaletteId = 'cobalt' | 'indigo' | 'teal'

export const INK_PALETTES: Record<
  InkPaletteId,
  {
    deep: [number, number, number]
    mid: [number, number, number]
    hi: [number, number, number]
    css: [string, string, string]
  }
> = {
  cobalt: {
    deep: [0.02, 0.04, 0.18],
    mid: [0.1, 0.2, 0.78],
    hi: [0.36, 0.46, 1.0],
    css: ['#05081e', '#1a33c9', '#5b72ff'],
  },
  indigo: {
    deep: [0.04, 0.02, 0.14],
    mid: [0.27, 0.14, 0.72],
    hi: [0.62, 0.44, 0.98],
    css: ['#09041c', '#4523b8', '#9e70fa'],
  },
  teal: {
    deep: [0.01, 0.07, 0.11],
    mid: [0.05, 0.44, 0.56],
    hi: [0.25, 0.8, 0.88],
    css: ['#03111c', '#0d708f', '#40cce0'],
  },
}

export const INK_VERT_SRC = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`

export const INK_FRAG_SRC = `
precision highp float;
varying vec2 v_uv;
uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_mouse;
uniform float u_impulse;
uniform float u_swirl;
uniform vec3 u_deep;
uniform vec3 u_mid;
uniform vec3 u_hi;
uniform float u_light;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = rot * p * 1.92;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 aspect = vec2(u_res.x / max(1.0, u_res.y), 1.0);
  vec2 p = (v_uv - 0.5) * aspect * 1.65;
  vec2 m = (u_mouse - 0.5) * aspect * 1.65;
  float md = length(p - m);
  float pull = exp(-md * md * 2.2) * u_impulse;
  vec2 dir = normalize(p - m + vec2(0.0001));
  p += vec2(-dir.y, dir.x) * pull * 0.42 - dir * pull * 0.14;

  float t = u_time * 0.65;
  vec2 q = vec2(
    fbm(p * 0.72 + vec2(t * 0.22, -t * 0.14)),
    fbm(p * 0.72 + vec2(-t * 0.16 + 2.4, t * 0.19))
  );
  vec2 w = p + (q - 0.5) * u_swirl * 1.15;

  float wave1 = sin(w.x * 2.25 - w.y * 1.65 + t * 0.55);
  float wave2 = sin(w.x * 1.35 + w.y * 2.15 - t * 0.42 + q.x * 2.6);
  float bandA = smoothstep(-0.25, 0.85, wave1 * 0.5 + 0.5);
  float bandB = smoothstep(-0.1, 0.92, (wave1 * 0.62 + wave2 * 0.38) * 0.5 + 0.5);
  float silk = pow(max(0.0, bandA * bandB), 1.45);
  float crown = pow(smoothstep(0.45, 0.98, bandB), 2.6) * smoothstep(0.25, 0.85, q.y);
  float trough = smoothstep(0.15, 0.9, abs(wave1 - 0.15));

  vec3 darkCol = vec3(0.012, 0.014, 0.035);
  darkCol = mix(darkCol, u_deep, smoothstep(0.05, 0.85, bandA) * 0.9);
  darkCol = mix(darkCol, u_mid, silk * trough * 0.95);
  darkCol += u_hi * crown * 0.58;
  darkCol *= 1.0 - smoothstep(0.65, 1.55, length(p * vec2(0.65, 0.88))) * 0.52;

  vec3 lightCol = vec3(0.955, 0.962, 0.99);
  lightCol = mix(lightCol, mix(u_hi, vec3(0.82, 0.86, 0.98), 0.35), smoothstep(0.08, 0.85, bandA) * 0.55);
  lightCol = mix(lightCol, u_mid, silk * trough * 0.85);
  lightCol = mix(lightCol, u_deep * 1.4, crown * 0.32);

  gl_FragColor = vec4(mix(darkCol, lightCol, u_light), 1.0);
}
`
