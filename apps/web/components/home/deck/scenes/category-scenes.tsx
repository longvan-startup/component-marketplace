'use client'

/** Large drawings of the three category cards. */
import type { CatalogCategory } from '@marketplace/shared'
import { Bar, DEEP, INK, LILAC, MID, type PlayScene, Scene, Shadow, SOFT, VIOLET } from './scene'

const CUBES = [
  { x: 22, y: 330, size: 46, turn: -34, opacity: 0.16 },
  { x: 62, y: 248, size: 62, turn: -22, opacity: 0.28 },
  { x: 118, y: 156, size: 80, turn: -10, opacity: 0.45 },
  { x: 196, y: 34, size: 132, turn: 8, opacity: 1 },
]

/* a jump runs up the row, from the smallest block to the largest */
const playTrail: PlayScene = ({ gsap, qa }) => [
  gsap
    .timeline({ repeat: -1, repeatDelay: 0.7 })
    .to(qa('[data-cube]'), {
      y: (index) => -12 - index * 6,
      rotation: -8,
      transformOrigin: '50% 50%',
      duration: 0.36,
      ease: 'power2.out',
      stagger: 0.12,
    })
    .to(
      qa('[data-cube]'),
      { y: 0, rotation: 0, duration: 0.6, ease: 'back.out(2.2)', stagger: 0.12 },
      0.3,
    ),
]

function TrailScene() {
  return (
    <Scene height={400} play={playTrail}>
      {CUBES.map(({ x, y, size, turn, opacity }) => (
        <g key={x} transform={`rotate(${turn} ${x + size / 2} ${y + size / 2})`}>
          <g data-cube="">
            {opacity === 1 ? (
              <Shadow x={x} y={y} width={size} height={size} radius={size * 0.28} />
            ) : null}
            <rect
              x={x}
              y={y}
              width={size}
              height={size}
              rx={size * 0.28}
              fill="white"
              opacity={opacity}
            />
          </g>
        </g>
      ))}
    </Scene>
  )
}

const playPanel: PlayScene = ({ gsap, q }) => [
  gsap.to(q('[data-panel]'), {
    rotation: 2.5,
    transformOrigin: '50% 50%',
    duration: 3.2,
    yoyo: true,
    repeat: -1,
    ease: 'sine.inOut',
  }),
  gsap
    .timeline({ repeat: -1, repeatDelay: 0.8 })
    .to(q('[data-knob]'), { x: -60, duration: 0.42, ease: 'back.out(1.6)' }, 0.5)
    .to(q('[data-track]'), { opacity: 0.35, duration: 0.3 }, 0.5)
    .to(q('[data-knob]'), { x: 0, duration: 0.42, ease: 'back.out(1.6)' }, 1.7)
    .to(q('[data-track]'), { opacity: 1, duration: 0.3 }, 1.7)
    .to(
      q('[data-press]'),
      { scale: 0.94, transformOrigin: '50% 50%', duration: 0.14, ease: 'power2.in' },
      2.3,
    )
    .to(q('[data-press]'), { scale: 1, duration: 0.4, ease: 'back.out(2.4)' }, 2.44),
]

function PanelScene() {
  return (
    <Scene height={400} play={playPanel}>
      <rect
        x={74}
        y={6}
        width={330}
        height={344}
        rx={30}
        fill={MID}
        transform="rotate(7 239 178)"
      />
      <g transform="rotate(-5 203 218)">
        <g data-panel="">
          <Shadow x={38} y={46} width={330} height={344} radius={30} />
          <rect x={38} y={46} width={330} height={344} rx={30} fill="white" />
          <circle cx={98} cy={110} r={32} fill={LILAC} />
          <Bar x={148} y={90} width={122} fill={INK} />
          <Bar x={148} y={116} width={78} fill={INK} opacity={0.2} />
          <rect x={66} y={172} width={132} height={72} rx={36} fill={INK} opacity={0.2} />
          <rect data-track="" x={66} y={172} width={132} height={72} rx={36} fill={VIOLET} />
          <circle data-knob="" cx={162} cy={208} r={28} fill="white" />
          <g data-press="">
            <rect x={66} y={278} width={252} height={70} rx={35} fill={INK} />
            <Bar x={152} y={306} width={80} fill="white" />
          </g>
        </g>
      </g>
    </Scene>
  )
}

const FADER_TOP = 10
const FADER_HEIGHT = 380
const HANDLE = 58
/* the handle stays on the track */
const RUN = FADER_HEIGHT - HANDLE
const FADERS = [
  { x: 28, stops: [0.62, 0.3, 0.8] },
  { x: 109, stops: [0.24, 0.66, 0.42] },
  { x: 190, stops: [0.84, 0.5, 0.68] },
  { x: 271, stops: [0.46, 0.9, 0.2] },
]

const playFaders: PlayScene = ({ gsap, qa }) =>
  qa<SVGGElement>('[data-fader]').map((fader, index) => {
    const [rest = 0, ...stops] = FADERS[index % FADERS.length]?.stops ?? []
    const timeline = gsap.timeline({ repeat: -1, delay: (index % FADERS.length) * 0.22 })
    for (const stop of [...stops, rest]) {
      timeline.to(fader, { y: -stop * RUN, duration: 1.1, ease: 'power3.inOut' }, '+=0.25')
    }
    return timeline
  })

function FaderScene() {
  return (
    <Scene height={400} play={playFaders}>
      <defs>
        <linearGradient id="deck-fader" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={SOFT} />
          <stop offset="1" stopColor={DEEP} />
        </linearGradient>
        {FADERS.map(({ x }) => (
          <clipPath key={x} id={`deck-fader-${x}`}>
            <rect x={x + 22} y={FADER_TOP} width={14} height={FADER_HEIGHT} rx={7} />
          </clipPath>
        ))}
      </defs>
      {FADERS.map(({ x, stops: [rest = 0] }, index) => (
        <g key={x}>
          <rect
            x={x + 22}
            y={FADER_TOP}
            width={14}
            height={FADER_HEIGHT}
            rx={7}
            fill="white"
            opacity={0.12}
          />
          {/* the fill hangs under the handle and the clip hides the rest of it */}
          <g clipPath={`url(#deck-fader-${x})`}>
            <g data-fader={`fill-${index}`} transform={`translate(0 ${-rest * RUN})`}>
              <rect
                x={x + 22}
                y={FADER_TOP + RUN + HANDLE / 2}
                width={14}
                height={FADER_HEIGHT}
                fill="url(#deck-fader)"
              />
            </g>
          </g>
        </g>
      ))}
      {FADERS.map(({ x, stops: [rest = 0] }, index) => (
        <g key={x} data-fader={`handle-${index}`} transform={`translate(0 ${-rest * RUN})`}>
          <rect
            x={x}
            y={FADER_TOP + RUN}
            width={HANDLE}
            height={HANDLE}
            rx={17}
            fill={index === 2 ? 'white' : LILAC}
          />
        </g>
      ))}
    </Scene>
  )
}

export function CategoryScene({ category }: { category: CatalogCategory }) {
  if (category === 'animation') return <TrailScene />
  return category === 'react-component' ? <PanelScene /> : <FaderScene />
}
