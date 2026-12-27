import React, { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

export type CritterKind = 'cod' | 'crab' | 'moose'

type CritterParticle = {
  id: number
  kind: CritterKind
  x: number
  y: number
  vx: number
  vy: number
  size: number
  rotation: number
  angularVel: number
  flipX: 1 | -1
  arcFlight: boolean
  wobblePhase: number
  wobbleFreq: number
  spawnDelaySec: number
  ageSec: number
  lifeSec: number
  drag: number
  gravity: number
}

type SparkParticle = {
  id: number
  x: number
  y: number
  vx: number
  vy: number
  size: number
  color: string
  isBubble: boolean
  rotation: number
  angularVel: number
  spawnDelaySec: number
  ageSec: number
  lifeSec: number
  drag: number
  gravity: number
}

type Shockwave = {
  id: number
  x: number
  y: number
  ageSec: number
  lifeSec: number
}

const JELLYBEAN_SPARK_COLORS = [
  '#e11d48', // NL crimson / clapboard rose
  '#f59e0b', // NL golden arrow amber
  '#0d9488', // Boreal sea teal
  '#1d4ed8', // Outport royal blue
  '#38bdf8', // Iceberg sky blue
  '#fef3c7', // Sea-foam cream
]

/**
 * Shared SVG gradient definitions rendered once inside the overlay
 * so multiple cod, snow crab, and moose instances share crisp fills
 * without duplicate DOM IDs.
 */
export const NlCelebrationSvgDefs = () => (
  <svg
    aria-hidden="true"
    className="pointer-events-none absolute h-0 w-0 overflow-hidden"
  >
    <defs>
      {/* Atlantic Cod gradients */}
      <linearGradient id="nl-cod-body" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#1b4d4a" />
        <stop offset="38%" stopColor="#4f7c5e" />
        <stop offset="68%" stopColor="#a7b99e" />
        <stop offset="100%" stopColor="#f8fafc" />
      </linearGradient>
      <linearGradient id="nl-cod-fin" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#1f4e4b" />
        <stop offset="100%" stopColor="#5c8369" />
      </linearGradient>

      {/* Newfoundland Snow Crab gradients */}
      <radialGradient id="nl-crab-shell" cx="50%" cy="38%" r="60%">
        <stop offset="0%" stopColor="#fb923c" />
        <stop offset="52%" stopColor="#ef4444" />
        <stop offset="100%" stopColor="#b91c1c" />
      </radialGradient>
      <linearGradient id="nl-crab-leg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#f97316" />
        <stop offset="70%" stopColor="#dc2626" />
        <stop offset="100%" stopColor="#fde68a" />
      </linearGradient>

      {/* Newfoundland Bull Moose gradients */}
      <linearGradient id="nl-moose-coat" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#7c4a27" />
        <stop offset="60%" stopColor="#563017" />
        <stop offset="100%" stopColor="#381d0b" />
      </linearGradient>
      <linearGradient id="nl-moose-muzzle" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#6b3e20" />
        <stop offset="100%" stopColor="#9a643a" />
      </linearGradient>
      <linearGradient id="nl-moose-antler" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#fef3c7" />
        <stop offset="55%" stopColor="#f59e0b" />
        <stop offset="100%" stopColor="#b45309" />
      </linearGradient>
    </defs>
  </svg>
)

/**
 * Atlantic Cod (Gadus morhua) facing right (+X):
 * Three dorsal fins, two anal fins, pale curved lateral line, speckles, and chin barbel.
 */
export const CodFishIcon = ({
  className = 'h-full w-full',
}: {
  className?: string
}) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 128 68"
    className={className}
    aria-hidden="true"
  >
    {/* Homocercal tail fin */}
    <path
      d="M 28 28 L 7 13 Q 13 34 7 55 L 28 40 Z"
      fill="url(#nl-cod-fin)"
      stroke="#0f293a"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <path
      d="M 25 30 L 11 20 M 25 34 L 13 34 M 25 38 L 11 48"
      stroke="#cbd5e1"
      strokeWidth="1.2"
      strokeLinecap="round"
      opacity="0.7"
    />

    {/* Three signature Atlantic cod dorsal fins */}
    <path
      d="M 31 27 Q 39 14 48 25 Z"
      fill="url(#nl-cod-fin)"
      stroke="#0f293a"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path
      d="M 51 24 Q 63 9 75 21 Z"
      fill="url(#nl-cod-fin)"
      stroke="#0f293a"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path
      d="M 78 21 Q 87 6 97 22 Z"
      fill="url(#nl-cod-fin)"
      stroke="#0f293a"
      strokeWidth="2"
      strokeLinejoin="round"
    />

    {/* Two anal fins + throat pelvic fin */}
    <path
      d="M 32 41 Q 40 53 48 43 Z"
      fill="url(#nl-cod-fin)"
      stroke="#0f293a"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path
      d="M 52 44 Q 63 56 74 46 Z"
      fill="url(#nl-cod-fin)"
      stroke="#0f293a"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path
      d="M 90 46 Q 86 57 79 54 Q 82 48 85 45 Z"
      fill="#94a89a"
      stroke="#0f293a"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />

    {/* Chin barbel whisker */}
    <path
      d="M 113 40 Q 116 48 110 53"
      fill="none"
      stroke="#0f293a"
      strokeWidth="3.6"
      strokeLinecap="round"
    />
    <path
      d="M 113 40 Q 116 48 110 53"
      fill="none"
      stroke="#fef3c7"
      strokeWidth="1.8"
      strokeLinecap="round"
    />

    {/* Torpedo cod body */}
    <path
      d="M 121 32 C 115 23 102 18 86 19 C 68 20 46 24 27 28 L 27 40 C 46 44 68 48 88 47 C 102 46 113 43 118 39 L 111 35 L 121 32 Z"
      fill="url(#nl-cod-body)"
      stroke="#0f293a"
      strokeWidth="2.4"
      strokeLinejoin="round"
    />

    {/* Olive-bronze cod speckles */}
    <g fill="#365338" opacity="0.65">
      <circle cx="91" cy="24" r="1.7" />
      <circle cx="83" cy="26" r="1.5" />
      <circle cx="75" cy="23" r="1.8" />
      <circle cx="67" cy="26" r="1.6" />
      <circle cx="58" cy="27" r="1.5" />
      <circle cx="49" cy="29" r="1.4" />
      <circle cx="39" cy="31" r="1.3" />
      <circle cx="72" cy="30" r="1.3" />
      <circle cx="62" cy="31" r="1.4" />
    </g>

    {/* Characteristic pale curved lateral line */}
    <path
      d="M 28 34 L 54 34 Q 75 26 96 27"
      fill="none"
      stroke="#fef9c3"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeDasharray="5 2.5"
      opacity="0.92"
    />

    {/* Gill cover & pectoral fin */}
    <path
      d="M 97 23 Q 91 34 97 44"
      fill="none"
      stroke="#0f293a"
      strokeWidth="2.1"
      strokeLinecap="round"
    />
    <path
      d="M 92 36 Q 78 38 80 46 Q 88 45 94 40 Z"
      fill="#6b8e78"
      stroke="#0f293a"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />

    {/* Eye */}
    <circle
      cx="107"
      cy="28"
      r="4.3"
      fill="#fde68a"
      stroke="#0f293a"
      strokeWidth="1.6"
    />
    <circle cx="108" cy="28" r="2.3" fill="#0f172a" />
    <circle cx="109" cy="26.8" r="0.9" fill="#ffffff" />
  </svg>
)

/**
 * Newfoundland Snow Crab / Queen Crab (Chionoecetes opilio):
 * Four pairs of long jointed walking legs, two raised pincer claws, and bright vermilion shell.
 */
export const SnowCrabIcon = ({
  className = 'h-full w-full',
}: {
  className?: string
}) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 120 96"
    className={className}
    aria-hidden="true"
  >
    {/* 4 pairs of long jointed snow-crab walking legs (outer dark outline + bright coral fill) */}
    <g
      fill="none"
      stroke="#7f1d1d"
      strokeWidth="6.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* Left legs */}
      <polyline points="44,40 19,25 4,41" />
      <polyline points="42,47 13,41 3,62" />
      <polyline points="43,54 17,57 9,79" />
      <polyline points="48,60 28,70 22,89" />
      {/* Right legs */}
      <polyline points="76,40 101,25 116,41" />
      <polyline points="78,47 107,41 117,62" />
      <polyline points="77,54 103,57 111,79" />
      <polyline points="72,60 92,70 98,89" />
    </g>
    <g
      fill="none"
      stroke="url(#nl-crab-leg)"
      strokeWidth="3.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* Left legs */}
      <polyline points="44,40 19,25 4,41" />
      <polyline points="42,47 13,41 3,62" />
      <polyline points="43,54 17,57 9,79" />
      <polyline points="48,60 28,70 22,89" />
      {/* Right legs */}
      <polyline points="76,40 101,25 116,41" />
      <polyline points="78,47 107,41 117,62" />
      <polyline points="77,54 103,57 111,79" />
      <polyline points="72,60 92,70 98,89" />
    </g>

    {/* Pale joint knuckles on the long walking legs */}
    <g fill="#fef3c7">
      <circle cx="19" cy="25" r="1.7" />
      <circle cx="13" cy="41" r="1.7" />
      <circle cx="17" cy="57" r="1.7" />
      <circle cx="28" cy="70" r="1.6" />
      <circle cx="101" cy="25" r="1.7" />
      <circle cx="107" cy="41" r="1.7" />
      <circle cx="103" cy="57" r="1.7" />
      <circle cx="92" cy="70" r="1.6" />
    </g>

    {/* Forward chelipeds (claws) */}
    <g
      fill="none"
      stroke="#7f1d1d"
      strokeWidth="6.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="49,33 34,19 40,11" />
      <polyline points="71,33 86,19 80,11" />
    </g>
    <g
      fill="none"
      stroke="#f97316"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="49,33 34,19 40,11" />
      <polyline points="71,33 86,19 80,11" />
    </g>

    {/* Left open pincer claw */}
    <path
      d="M 37 13 C 35 6 44 2 51 6 L 44 11 L 50 14 C 45 18 39 17 37 13 Z"
      fill="#ef4444"
      stroke="#7f1d1d"
      strokeWidth="2.1"
      strokeLinejoin="round"
    />
    {/* Right open pincer claw */}
    <path
      d="M 83 13 C 85 6 76 2 69 6 L 76 11 L 70 14 C 75 18 81 17 83 13 Z"
      fill="#ef4444"
      stroke="#7f1d1d"
      strokeWidth="2.1"
      strokeLinejoin="round"
    />

    {/* Rounded-triangular snow crab carapace */}
    <path
      d="M 56 25 L 58 21 L 60 25 L 62 21 L 64 25 C 76 26 83 37 81 51 C 79 62 70 68 60 68 C 50 68 41 62 39 51 C 37 37 44 26 56 25 Z"
      fill="url(#nl-crab-shell)"
      stroke="#7f1d1d"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />

    {/* Carapace grooves & bumpy tubercles */}
    <path
      d="M 49 40 Q 60 47 71 40 M 52 54 Q 60 49 68 54"
      fill="none"
      stroke="#991b1b"
      strokeWidth="1.8"
      strokeLinecap="round"
      opacity="0.7"
    />
    <g fill="#fed7aa" opacity="0.8">
      <circle cx="52" cy="34" r="1.4" />
      <circle cx="68" cy="34" r="1.4" />
      <circle cx="60" cy="36" r="1.5" />
      <circle cx="47" cy="48" r="1.3" />
      <circle cx="73" cy="48" r="1.3" />
      <circle cx="60" cy="60" r="1.4" />
    </g>

    {/* Stalked eyes */}
    <circle
      cx="52"
      cy="25"
      r="3.1"
      fill="#0f172a"
      stroke="#fef3c7"
      strokeWidth="1.1"
    />
    <circle cx="52.8" cy="24.2" r="0.9" fill="#ffffff" />
    <circle
      cx="68"
      cy="25"
      r="3.1"
      fill="#0f172a"
      stroke="#fef3c7"
      strokeWidth="1.1"
    />
    <circle cx="68.8" cy="24.2" r="0.9" fill="#ffffff" />
  </svg>
)

/**
 * Newfoundland Bull Moose facing right (+X) in a joyful mid-air bound:
 * Palmate golden antlers, overhanging Roman muzzle, throat dewlap "bell", and humped shoulders.
 */
export const MooseIcon = ({
  className = 'h-full w-full',
}: {
  className?: string
}) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 128 112"
    className={className}
    aria-hidden="true"
  >
    {/* Far-side antler palm */}
    <path
      d="M 92 27 C 96 19 104 16 108 10 C 103 11 100 15 98 14 C 98 9 100 5 97 4 C 94 7 93 12 91 12 C 90 7 89 4 86 5 C 85 10 86 16 88 24 Z"
      fill="#d97706"
      stroke="#78350f"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />

    {/* Far-side legs (darker brown for depth) */}
    <path
      d="M 34 62 L 17 77 L 7 87"
      fill="none"
      stroke="#2b1608"
      strokeWidth="6.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M 79 63 L 96 75 L 91 89"
      fill="none"
      stroke="#2b1608"
      strokeWidth="6.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />

    {/* Stubby moose tail */}
    <path
      d="M 25 48 Q 17 44 19 39 Q 24 41 27 45"
      fill="#4a2812"
      stroke="#241206"
      strokeWidth="2"
      strokeLinejoin="round"
    />

    {/* Humped moose body & chest */}
    <path
      d="M 25 50 C 24 42 36 42 49 41 C 59 40 65 32 75 34 C 84 36 90 44 89 55 C 88 65 78 69 65 69 C 51 69 39 67 31 63 C 26 60 25 55 25 50 Z"
      fill="url(#nl-moose-coat)"
      stroke="#241206"
      strokeWidth="2.4"
      strokeLinejoin="round"
    />

    {/* Near-side bounding hind leg & front leg */}
    <path
      d="M 37 60 L 23 79 L 11 96"
      fill="none"
      stroke="#241206"
      strokeWidth="8.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M 37 60 L 23 79 L 11 96"
      fill="none"
      stroke="#6b3e20"
      strokeWidth="4.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="10.5" cy="96.5" r="3" fill="#1c1917" />

    <path
      d="M 78 60 L 98 70 L 113 84"
      fill="none"
      stroke="#241206"
      strokeWidth="8.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M 78 60 L 98 70 L 113 84"
      fill="none"
      stroke="#6b3e20"
      strokeWidth="4.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="113.5" cy="84.5" r="3" fill="#1c1917" />

    {/* Signature moose throat dewlap ("bell") */}
    <path
      d="M 88 50 Q 86 64 91 66 Q 96 64 94 50 Z"
      fill="#4a2812"
      stroke="#241206"
      strokeWidth="2.1"
      strokeLinejoin="round"
    />

    {/* Ear (behind antler base) */}
    <path
      d="M 85 31 C 77 25 73 28 77 35 C 80 37 84 36 86 34 Z"
      fill="#6b3e20"
      stroke="#241206"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path
      d="M 83 32 C 79 29 77 30 79 33"
      fill="none"
      stroke="#d6a374"
      strokeWidth="1.5"
      strokeLinecap="round"
    />

    {/* Neck & overhanging Roman-nose moose head */}
    <path
      d="M 76 37 C 83 32 90 29 97 30 C 105 31 116 34 121 40 C 125 45 122 52 115 53 C 109 54 104 51 99 50 C 93 52 86 52 81 49 Z"
      fill="url(#nl-moose-muzzle)"
      stroke="#241206"
      strokeWidth="2.4"
      strokeLinejoin="round"
    />

    {/* Nostril, grin & bright eye */}
    <ellipse
      cx="116"
      cy="42"
      rx="2.3"
      ry="1.6"
      transform="rotate(-18 116 42)"
      fill="#241206"
    />
    <path
      d="M 107 49 Q 114 51 119 48"
      fill="none"
      stroke="#241206"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <circle
      cx="98"
      cy="36"
      r="3.4"
      fill="#0f172a"
      stroke="#fef3c7"
      strokeWidth="1.1"
    />
    <circle cx="99" cy="35" r="1.1" fill="#ffffff" />

    {/* Grand near-side palmate antler rack */}
    <path
      d="M 91 29 C 89 24 96 21 102 18 C 97 17 93 19 90 19 C 92 13 94 8 91 6 C 88 8 86 14 84 15 C 83 9 83 4 79 4 C 77 7 77 13 75 15 C 72 10 70 5 67 7 C 66 11 68 16 66 18 C 62 15 58 13 57 16 C 58 21 65 25 74 26 C 81 27 86 28 91 29 Z"
      fill="url(#nl-moose-antler)"
      stroke="#78350f"
      strokeWidth="2.1"
      strokeLinejoin="round"
    />
  </svg>
)

type Props = {
  burstCount: number
}

function randomBetween(min: number, max: number): number {
  return min + Math.random() * (max - min)
}

export const NlWinCelebration = ({ burstCount }: Props) => {
  const [renderTick, setRenderTick] = useState(0)
  const lastBurstRef = useRef(0)
  const nextIdRef = useRef(1)
  const crittersRef = useRef<CritterParticle[]>([])
  const sparksRef = useRef<SparkParticle[]>([])
  const shockwavesRef = useRef<Shockwave[]>([])
  const critterElsRef = useRef<Map<number, HTMLDivElement>>(new Map())
  const sparkElsRef = useRef<Map<number, HTMLDivElement>>(new Map())
  const shockwaveElsRef = useRef<Map<number, HTMLDivElement>>(new Map())
  const rafRef = useRef<number | null>(null)
  const lastTimeRef = useRef<number | null>(null)

  useEffect(() => {
    if (burstCount <= 0 || burstCount === lastBurstRef.current) {
      return
    }
    lastBurstRef.current = burstCount

    const vw = typeof window !== 'undefined' ? window.innerWidth || 800 : 800
    const vh = typeof window !== 'undefined' ? window.innerHeight || 700 : 700
    const reducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const scaleFactor = Math.min(Math.max(vw / 900, 0.68), 1.2)
    const centerX = vw * 0.5
    const centerY = vh * 0.42

    const newCritters: CritterParticle[] = []
    const newSparks: SparkParticle[] = []
    const kinds: CritterKind[] = ['cod', 'crab', 'moose']

    // Cap total simultaneous critters if user mashes replay repeatedly
    if (crittersRef.current.length > 130) {
      crittersRef.current = crittersRef.current.slice(-70)
    }
    if (sparksRef.current.length > 150) {
      sparksRef.current = sparksRef.current.slice(-70)
    }

    // Center shockwave ring
    shockwavesRef.current.push({
      id: nextIdRef.current++,
      x: centerX,
      y: centerY,
      ageSec: 0,
      lifeSec: 0.65,
    })

    // Wave 1: Big central Newfoundland explosion from the puzzle grid
    const centerCritterCount = reducedMotion ? 12 : 30
    for (let i = 0; i < centerCritterCount; i++) {
      const kind = kinds[i % kinds.length]
      // Distribute angles all around with strong upward fountain bias
      const baseAngle =
        i < centerCritterCount * 0.78
          ? randomBetween(-Math.PI * 0.94, -Math.PI * 0.06)
          : randomBetween(0, Math.PI)
      const speed =
        (reducedMotion ? randomBetween(240, 440) : randomBetween(560, 1280)) *
        scaleFactor
      const vx = Math.cos(baseAngle) * speed * randomBetween(0.85, 1.2)
      const vy =
        Math.sin(baseAngle) * speed -
        (reducedMotion ? 80 : randomBetween(140, 340))

      const baseSize =
        kind === 'moose'
          ? randomBetween(62, 92)
          : kind === 'cod'
          ? randomBetween(56, 86)
          : randomBetween(50, 78)

      const flipX: 1 | -1 = vx >= 0 ? 1 : -1
      const arcFlight =
        !reducedMotion &&
        kind !== 'crab' &&
        (kind === 'moose' ? Math.random() < 0.72 : Math.random() < 0.65)

      newCritters.push({
        id: nextIdRef.current++,
        kind,
        x: centerX + randomBetween(-36, 36),
        y: centerY + randomBetween(-28, 28),
        vx,
        vy,
        size: baseSize * scaleFactor,
        rotation:
          kind === 'crab'
            ? randomBetween(-35, 35)
            : arcFlight
            ? 0
            : randomBetween(-25, 25),
        angularVel: reducedMotion
          ? randomBetween(-35, 35)
          : kind === 'crab'
          ? randomBetween(-320, 320)
          : arcFlight
          ? 0
          : (vx >= 0 ? 1 : -1) * randomBetween(170, 340),
        flipX,
        arcFlight,
        wobblePhase: randomBetween(0, Math.PI * 2),
        wobbleFreq:
          kind === 'cod' ? randomBetween(13, 19) : randomBetween(8, 12),
        spawnDelaySec: randomBetween(0, 0.09),
        ageSec: 0,
        lifeSec: reducedMotion
          ? randomBetween(1.6, 2.1)
          : randomBetween(2.7, 3.6),
        drag: reducedMotion ? 2.4 : randomBetween(1.75, 2.35),
        gravity: reducedMotion ? 340 : randomBetween(640, 820),
      })
    }

    // Wave 2 (220ms later): Twin outport harbour cannons from lower-left & lower-right
    if (!reducedMotion) {
      const sideCritterCount = 14
      for (let i = 0; i < sideCritterCount; i++) {
        const fromLeft = i % 2 === 0
        const kind = kinds[(i + 1) % kinds.length]
        const launchX = fromLeft ? vw * 0.1 : vw * 0.9
        const launchY = vh * 0.84
        const angle = fromLeft
          ? randomBetween(-Math.PI * 0.44, -Math.PI * 0.22)
          : randomBetween(-Math.PI * 0.78, -Math.PI * 0.56)
        const speed = randomBetween(760, 1260) * scaleFactor
        const vx = Math.cos(angle) * speed
        const vy = Math.sin(angle) * speed - randomBetween(120, 240)
        const baseSize =
          kind === 'moose'
            ? randomBetween(64, 92)
            : kind === 'cod'
            ? randomBetween(58, 84)
            : randomBetween(52, 76)

        const flipX: 1 | -1 = vx >= 0 ? 1 : -1
        const arcFlight = kind !== 'crab' && Math.random() < 0.78

        newCritters.push({
          id: nextIdRef.current++,
          kind,
          x: launchX,
          y: launchY,
          vx,
          vy,
          size: baseSize * scaleFactor,
          rotation: 0,
          angularVel:
            kind === 'crab'
              ? randomBetween(-280, 280)
              : arcFlight
              ? 0
              : (fromLeft ? 1 : -1) * randomBetween(180, 310),
          flipX,
          arcFlight,
          wobblePhase: randomBetween(0, Math.PI * 2),
          wobbleFreq:
            kind === 'cod' ? randomBetween(14, 19) : randomBetween(8, 11),
          spawnDelaySec: randomBetween(0.18, 0.3),
          ageSec: 0,
          lifeSec: randomBetween(2.6, 3.4),
          drag: randomBetween(1.45, 1.95),
          gravity: randomBetween(660, 800),
        })
      }
    }

    // Sea-spray bubbles & Jellybean Row / NL Flag confetti sparks
    const sparkCount = reducedMotion ? 16 : 52
    for (let i = 0; i < sparkCount; i++) {
      const angle = randomBetween(-Math.PI * 1.05, Math.PI * 0.15)
      const speed =
        (reducedMotion ? randomBetween(200, 420) : randomBetween(420, 1380)) *
        scaleFactor
      const isBubble = i % 4 === 0
      newSparks.push({
        id: nextIdRef.current++,
        x: centerX + randomBetween(-24, 24),
        y: centerY + randomBetween(-24, 24),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - randomBetween(90, 260),
        size: isBubble ? randomBetween(9, 18) : randomBetween(8, 14),
        color: JELLYBEAN_SPARK_COLORS[i % JELLYBEAN_SPARK_COLORS.length],
        isBubble,
        rotation: randomBetween(0, 360),
        angularVel: randomBetween(-420, 420),
        spawnDelaySec: randomBetween(0, 0.12),
        ageSec: 0,
        lifeSec: reducedMotion
          ? randomBetween(1.3, 1.8)
          : randomBetween(1.9, 2.9),
        drag: randomBetween(2.1, 3.0),
        gravity: isBubble ? randomBetween(180, 340) : randomBetween(480, 680),
      })
    }

    crittersRef.current = [...crittersRef.current, ...newCritters]
    sparksRef.current = [...sparksRef.current, ...newSparks]
    setRenderTick((t) => t + 1)
  }, [burstCount])

  useEffect(() => {
    const hasParticles =
      crittersRef.current.length > 0 ||
      sparksRef.current.length > 0 ||
      shockwavesRef.current.length > 0

    if (!hasParticles) {
      return
    }

    if (rafRef.current !== null) {
      return
    }

    lastTimeRef.current = null

    const step = (now: number) => {
      const prev = lastTimeRef.current ?? now
      const dt = Math.min(Math.max((now - prev) / 1000, 0.001), 0.035)
      lastTimeRef.current = now

      const vh = typeof window !== 'undefined' ? window.innerHeight || 800 : 800

      let anyRemoved = false

      // Update shockwaves
      const aliveShockwaves: Shockwave[] = []
      for (const sw of shockwavesRef.current) {
        sw.ageSec += dt
        if (sw.ageSec >= sw.lifeSec) {
          anyRemoved = true
          continue
        }
        aliveShockwaves.push(sw)
        const el = shockwaveElsRef.current.get(sw.id)
        if (el) {
          const p = sw.ageSec / sw.lifeSec
          const radiusScale = 0.25 + (1 - Math.pow(1 - p, 3)) * 3.1
          const opacity = Math.max(0, (1 - p) * 0.75)
          el.style.opacity = opacity.toFixed(3)
          el.style.transform = `translate3d(${sw.x.toFixed(
            1
          )}px, ${sw.y.toFixed(
            1
          )}px, 0) translate(-50%, -50%) scale(${radiusScale.toFixed(3)})`
        }
      }
      shockwavesRef.current = aliveShockwaves

      // Update critters (Atlantic Cod, Snow Crab, Bull Moose)
      const aliveCritters: CritterParticle[] = []
      for (const c of crittersRef.current) {
        if (c.spawnDelaySec > 0) {
          c.spawnDelaySec -= dt
          aliveCritters.push(c)
          const el = critterElsRef.current.get(c.id)
          if (el) {
            el.style.opacity = '0'
          }
          continue
        }

        c.ageSec += dt
        if (c.ageSec >= c.lifeSec || c.y > vh + 140) {
          anyRemoved = true
          continue
        }

        const dragFactor = Math.exp(-c.drag * dt)
        c.vx *= dragFactor
        c.vy = c.vy * dragFactor + c.gravity * dt
        c.x += c.vx * dt
        c.y += c.vy * dt

        let angleDeg: number
        if (c.arcFlight) {
          // Pitch naturally along the flight trajectory + species wiggle/gallop
          const flightRad = Math.atan2(c.vy, Math.max(Math.abs(c.vx), 60))
          const flightDeg = (flightRad * 180) / Math.PI
          const wobble =
            Math.sin(c.ageSec * c.wobbleFreq + c.wobblePhase) *
            (c.kind === 'cod' ? 11 : 7)
          angleDeg =
            c.flipX * (flightDeg * (c.kind === 'moose' ? 0.52 : 0.72) + wobble)
        } else {
          c.rotation += c.angularVel * dt
          const wobble =
            c.kind === 'cod'
              ? Math.sin(c.ageSec * c.wobbleFreq + c.wobblePhase) * 9
              : 0
          angleDeg = c.rotation + wobble
        }

        // Punchy pop-in over first 110ms & smooth fade-out over final 520ms
        const popScale =
          c.ageSec < 0.11
            ? 0.25 + (c.ageSec / 0.11) * 0.85
            : c.ageSec < 0.2
            ? 1.1 - ((c.ageSec - 0.11) / 0.09) * 0.1
            : 1
        const pulse =
          c.kind === 'crab'
            ? 1 + 0.05 * Math.sin(c.ageSec * 16 + c.wobblePhase)
            : 1
        const scale = popScale * pulse

        const remaining = c.lifeSec - c.ageSec
        const opacity = remaining < 0.52 ? Math.max(0, remaining / 0.52) : 1

        const el = critterElsRef.current.get(c.id)
        if (el) {
          el.style.opacity = opacity.toFixed(3)
          el.style.transform = `translate3d(${c.x.toFixed(1)}px, ${c.y.toFixed(
            1
          )}px, 0) translate(-50%, -50%) rotate(${angleDeg.toFixed(
            1
          )}deg) scale(${(c.flipX * scale).toFixed(3)}, ${scale.toFixed(3)})`
        }

        aliveCritters.push(c)
      }
      crittersRef.current = aliveCritters

      // Update sparks & sea-spray bubbles
      const aliveSparks: SparkParticle[] = []
      for (const s of sparksRef.current) {
        if (s.spawnDelaySec > 0) {
          s.spawnDelaySec -= dt
          aliveSparks.push(s)
          const el = sparkElsRef.current.get(s.id)
          if (el) {
            el.style.opacity = '0'
          }
          continue
        }

        s.ageSec += dt
        if (s.ageSec >= s.lifeSec || s.y > vh + 80) {
          anyRemoved = true
          continue
        }

        const dragFactor = Math.exp(-s.drag * dt)
        s.vx *= dragFactor
        s.vy = s.vy * dragFactor + s.gravity * dt
        s.x += s.vx * dt
        s.y += s.vy * dt
        s.rotation += s.angularVel * dt

        const remaining = s.lifeSec - s.ageSec
        const opacity = remaining < 0.45 ? Math.max(0, remaining / 0.45) : 0.95

        const el = sparkElsRef.current.get(s.id)
        if (el) {
          el.style.opacity = opacity.toFixed(3)
          el.style.transform = `translate3d(${s.x.toFixed(1)}px, ${s.y.toFixed(
            1
          )}px, 0) translate(-50%, -50%) rotate(${s.rotation.toFixed(1)}deg)`
        }

        aliveSparks.push(s)
      }
      sparksRef.current = aliveSparks

      const stillActive =
        crittersRef.current.length > 0 ||
        sparksRef.current.length > 0 ||
        shockwavesRef.current.length > 0

      if (!stillActive) {
        rafRef.current = null
        lastTimeRef.current = null
        setRenderTick((t) => t + 1)
        return
      }

      if (anyRemoved && crittersRef.current.length === 0) {
        setRenderTick((t) => t + 1)
      }

      rafRef.current = window.requestAnimationFrame(step)
    }

    rafRef.current = window.requestAnimationFrame(step)
  }, [renderTick])

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current)
        rafRef.current = null
      }
    }
  }, [])

  const isActive =
    crittersRef.current.length > 0 ||
    sparksRef.current.length > 0 ||
    shockwavesRef.current.length > 0

  const overlay = isActive ? (
    <div
      data-testid="nl-win-celebration"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[70] select-none overflow-hidden"
    >
      {/* Center shockwave burst rings */}
      {shockwavesRef.current.map((sw) => (
        <div
          key={`sw-${sw.id}`}
          ref={(el) => {
            if (el) {
              shockwaveElsRef.current.set(sw.id, el)
            } else {
              shockwaveElsRef.current.delete(sw.id)
            }
          }}
          style={{
            width: 140,
            height: 140,
            opacity: 0,
            willChange: 'transform, opacity',
          }}
          className="absolute left-0 top-0 rounded-full border-4 border-amber-400/80 bg-gradient-to-r from-amber-300/20 via-sky-300/20 to-rose-400/20 shadow-[0_0_32px_rgba(245,158,11,0.45)]"
        />
      ))}

      {/* Jellybean Row confetti & North Atlantic sea-foam bubbles */}
      {sparksRef.current.map((s) => (
        <div
          key={`sp-${s.id}`}
          ref={(el) => {
            if (el) {
              sparkElsRef.current.set(s.id, el)
            } else {
              sparkElsRef.current.delete(s.id)
            }
          }}
          style={{
            width: s.size,
            height: s.isBubble ? s.size : s.size * 0.55,
            backgroundColor: s.isBubble ? 'rgba(224, 242, 254, 0.72)' : s.color,
            border: s.isBubble
              ? '1.5px solid rgba(56, 189, 248, 0.85)'
              : 'none',
            borderRadius: s.isBubble ? '9999px' : '3px',
            opacity: 0,
            willChange: 'transform, opacity',
          }}
          className="absolute left-0 top-0 shadow-sm"
        />
      ))}

      {/* Atlantic Cod, Snow Crabs, and Newfoundland Moose */}
      {crittersRef.current.map((c) => (
        <div
          key={`cr-${c.id}`}
          data-critter={c.kind}
          ref={(el) => {
            if (el) {
              critterElsRef.current.set(c.id, el)
            } else {
              critterElsRef.current.delete(c.id)
            }
          }}
          style={{
            width: c.size,
            height:
              c.kind === 'cod'
                ? c.size * 0.54
                : c.kind === 'crab'
                ? c.size * 0.8
                : c.size * 0.88,
            opacity: 0,
            willChange: 'transform, opacity',
            filter: 'drop-shadow(0 4px 8px rgba(15, 23, 42, 0.28))',
          }}
          className="absolute left-0 top-0"
        >
          {c.kind === 'cod' ? (
            <CodFishIcon />
          ) : c.kind === 'crab' ? (
            <SnowCrabIcon />
          ) : (
            <MooseIcon />
          )}
        </div>
      ))}
    </div>
  ) : null

  return (
    <>
      <NlCelebrationSvgDefs />
      {overlay && typeof document !== 'undefined'
        ? createPortal(overlay, document.body)
        : overlay}
    </>
  )
}
