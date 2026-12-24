/**
 * Sand ripples drawn with dots, the web's sand-ripple.ts as a shader: bright
 * curved crests travel up and to the right, and grains bunch up on them. Every
 * grain stays inside its own 13px cell, so a pixel only looks at one grain.
 */
export const SAND_SHADER = `
uniform float time;
uniform float3 color;
uniform float opacity;
const float CELL = 13.0;
const float TAU = 6.2831853;
half4 main(float2 p) {
  float2 grain = floor(p / CELL) * CELL + CELL / 2.0;
  float2 flow = float2(0.7660444, -0.6427876);
  float2 normal = float2(-flow.y, flow.x);
  float bent = dot(grain, flow) + 16.0 * sin(dot(grain, normal) / 260.0 * TAU);
  float phase = (bent - time * 24.0) / 78.0 * TAU;
  float crest = pow((1.0 + sin(phase)) / 2.0, 3.0);
  float show = floor((0.07 + 0.73 * crest) * 11.0 + 0.5) / 11.0;
  float radius = 1.3 * (0.8 + 0.5 * crest);
  float away = distance(p, grain + flow * 2.2 * cos(phase));
  float a = show * opacity * (1.0 - smoothstep(radius - 0.5, radius + 0.5, away));
  return half4(half3(color * a), half(a));
}`
