/* Shooting stars for the auth page on a phone: rare, thin and long, so they read
   as a passing streak of light rather than a decoration. */

export type Meteor = {
  x: number
  y: number
  vx: number
  vy: number
  tail: number
  life: number
  age: number
}

/* They fall toward the bottom left, 32 degrees below the horizontal. */
const FALL = (32 * Math.PI) / 180
export const MAX_METEORS = 2

/* A shooting star that enters near the top right. `rand` returns 0 to 1. */
export function spawnMeteor(width: number, height: number, rand: () => number): Meteor {
  'worklet'
  const speed = 620 + rand() * 260
  return {
    x: width * (0.55 + rand() * 0.6),
    y: height * (-0.08 + rand() * 0.3),
    vx: -Math.cos(FALL) * speed,
    vy: Math.sin(FALL) * speed,
    tail: 200 + rand() * 120,
    life: 0.9 + rand() * 0.5,
    age: 0,
  }
}

/* The meteor after `dt` seconds, or null once it has burnt out. */
export function advanceMeteor(meteor: Meteor, dt: number): Meteor | null {
  'worklet'
  const age = meteor.age + dt
  if (age >= meteor.life) return null
  return { ...meteor, x: meteor.x + meteor.vx * dt, y: meteor.y + meteor.vy * dt, age }
}

/* Lights up over the first fifth of its life, then fades out. */
export function meteorAlpha(meteor: Meteor): number {
  'worklet'
  const t = meteor.age / meteor.life
  return t < 0.2 ? t / 0.2 : 1 - (t - 0.2) / 0.8
}

/* Seconds to wait before the next one: a few seconds, never a shower. */
export function nextMeteorDelay(rand: () => number): number {
  'worklet'
  return 3.5 + rand() * 4.5
}
