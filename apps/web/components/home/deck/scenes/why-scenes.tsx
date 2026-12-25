'use client'

/** Large drawings of the three Why cards. */
import { curvePoint } from './curve-point'
import { Bar, INK, LILAC, type PlayScene, Scene, Shadow, SOFT, VIOLET } from './scene'

const playLicense: PlayScene = ({ gsap, q }) => [
  gsap
    .timeline({ repeat: -1, repeatDelay: 0.7 })
    .fromTo(
      q('[data-packet]'),
      { x: -112, y: -146, scale: 0.6, opacity: 0, transformOrigin: '50% 50%' },
      { x: -96, y: -160, scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(1.8)' },
    )
    .to(q('[data-packet]'), { x: 0, duration: 0.8, ease: 'power2.inOut' }, 0.75)
    .to(q('[data-packet]'), { y: 0, duration: 0.8, ease: 'power3.in' }, 0.75)
    .to(
      q('[data-slot]'),
      { scale: 1.06, transformOrigin: '50% 50%', duration: 0.16, yoyo: true, repeat: 1 },
      1.52,
    )
    .to(q('[data-packet]'), { opacity: 0, scale: 0.8, duration: 0.3 }, 2.7),
]

function LicenseScene() {
  return (
    <Scene height={350} play={playLicense}>
      <defs>
        <linearGradient id="deck-packet" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={LILAC} />
          <stop offset="1" stopColor={VIOLET} />
        </linearGradient>
      </defs>
      <rect x={26} y={8} width={232} height={182} rx={24} fill="white" opacity={0.1} />
      <Bar x={50} y={38} width={86} fill={SOFT} />
      <Bar x={74} y={70} width={144} fill="white" opacity={0.45} />
      <Bar x={74} y={102} width={100} fill={LILAC} />
      <Bar x={50} y={134} width={62} fill="white" opacity={0.3} />
      <g data-slot="">
        <rect x={152} y={204} width={180} height={138} rx={24} fill="white" opacity={0.05} />
        <rect
          x={153}
          y={205}
          width={178}
          height={136}
          rx={23}
          fill="none"
          stroke={SOFT}
          strokeWidth={2}
          strokeDasharray="8 7"
        />
      </g>
      <g data-packet="">
        <rect x={203} y={234} width={78} height={78} rx={22} fill="url(#deck-packet)" />
        <path
          d="M229 262L218 273L229 284M255 262L266 273L255 284M246 256L238 290"
          fill="none"
          stroke="white"
          strokeWidth={4}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </Scene>
  )
}

const playCurve: PlayScene = ({ gsap, q }) => {
  const at = { t: 0 }
  const ride = q('[data-ride]')
  const apply = () => {
    const { x, y } = curvePoint(at.t)
    gsap.set(ride, { x, y, rotation: -10 + at.t * 28 })
  }
  apply()
  return [
    gsap.to(at, {
      t: 1,
      duration: 1.7,
      ease: 'power2.inOut',
      yoyo: true,
      repeat: -1,
      repeatDelay: 0.35,
      onUpdate: apply,
    }),
  ]
}

function CurveScene() {
  const start = curvePoint(0.62)
  return (
    <Scene height={350} play={playCurve}>
      <path
        d="M40 20V320H336M40 220H336M40 120H336M139 20V320M238 20V320"
        fill="none"
        stroke="white"
        strokeOpacity={0.18}
        strokeWidth={1.5}
      />
      <path
        d="M40 320H196M318 44H152"
        fill="none"
        stroke="white"
        strokeOpacity={0.55}
        strokeWidth={2}
      />
      <circle cx={196} cy={320} r={8} fill="white" />
      <circle cx={152} cy={44} r={8} fill="white" />
      <path
        d="M40 320C196 320 152 44 318 44"
        fill="none"
        stroke="white"
        strokeWidth={7}
        strokeLinecap="round"
      />
      <g data-ride="" transform={`translate(${start.x} ${start.y})`}>
        <Shadow x={-34} y={-34} width={68} height={68} radius={19} />
        <rect x={-34} y={-34} width={68} height={68} rx={19} fill="white" />
      </g>
    </Scene>
  )
}

const playThemes: PlayScene = ({ gsap, q }) => [
  gsap.fromTo(
    q('[data-wipe]'),
    { attr: { width: 70 } },
    { attr: { width: 236 }, duration: 2.4, yoyo: true, repeat: -1, ease: 'sine.inOut' },
  ),
  gsap
    .timeline({ repeat: -1, repeatDelay: 1 })
    .to(q('[data-lang]'), { x: 76, duration: 0.45, ease: 'back.out(1.6)' }, 0.8)
    .to(q('[data-vi]'), { fill: 'white', duration: 0.25 }, 0.85)
    .to(q('[data-en]'), { fill: INK, duration: 0.25 }, 0.85)
    .to(q('[data-lang]'), { x: 0, duration: 0.45, ease: 'back.out(1.6)' }, 2.4)
    .to(q('[data-vi]'), { fill: INK, duration: 0.25 }, 2.45)
    .to(q('[data-en]'), { fill: 'white', duration: 0.25 }, 2.45),
]

/* the same little page in both themes; the dark one is cut off at the moving edge */
function Page({ dark }: { dark: boolean }) {
  const ink = dark ? 'white' : INK
  return (
    <>
      <rect x={26} y={14} width={306} height={234} rx={28} fill={dark ? INK : 'white'} />
      <rect x={54} y={42} width={60} height={60} rx={18} fill={dark ? SOFT : VIOLET} />
      <Bar x={132} y={52} width={126} fill={ink} />
      <Bar x={132} y={78} width={82} fill={ink} opacity={0.3} />
      <Bar x={54} y={132} width={250} fill={ink} opacity={0.3} />
      <Bar x={54} y={160} width={190} fill={ink} opacity={0.3} />
    </>
  )
}

function ThemeScene() {
  return (
    <Scene height={350} play={playThemes}>
      <defs>
        <clipPath id="deck-wipe">
          <rect data-wipe="" x={26} y={0} width={153} height={350} />
        </clipPath>
      </defs>
      <Shadow x={26} y={14} width={306} height={234} radius={28} />
      <Page dark={false} />
      <g clipPath="url(#deck-wipe)">
        <Page dark />
      </g>
      <rect x={95} y={210} width={168} height={76} rx={38} fill={VIOLET} />
      <rect data-lang="" x={102} y={217} width={78} height={62} rx={31} fill="white" />
      <g fontSize={21} fontWeight={700} textAnchor="middle">
        <text data-vi="" x={141} y={255} fill={INK}>
          VI
        </text>
        <text data-en="" x={217} y={255} fill="white">
          EN
        </text>
      </g>
    </Scene>
  )
}

export function WhyScene({ index }: { index: number }) {
  if (index === 0) return <LicenseScene />
  return index === 1 ? <CurveScene /> : <ThemeScene />
}
