/** Rolling three-digit mechanical odometer readout for TactileVernierRuler. */
import { odometerDigits } from './vernier-physics'

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const
const ODO_SLOTS = ['hundreds', 'tens', 'ones'] as const

export function VernierOdometer({
  value,
  unit,
  dark = false,
}: {
  value: number
  unit: string
  dark?: boolean
}) {
  const digits = odometerDigits(value)
  return (
    <div className="flex items-baseline gap-2">
      <div
        className={`inline-flex font-mono text-[46px] font-bold leading-none tracking-tight ${
          dark ? 'text-[#f4f4f6]' : 'text-[#141413]'
        }`}
      >
        {digits.map((digit, idx) => (
          <span
            key={ODO_SLOTS[idx]}
            className="inline-block h-12 overflow-hidden"
            style={{ opacity: idx === 0 && value < 100 ? 0.18 : 1 }}
          >
            <span
              className="flex flex-col transition-transform duration-200 ease-out"
              style={{ transform: `translateY(${-digit * 48}px)` }}
            >
              {DIGITS.map((d) => (
                <span key={d} className="block h-12 text-center leading-[48px]">
                  {d}
                </span>
              ))}
            </span>
          </span>
        ))}
      </div>
      <span
        className={`font-mono text-[13px] font-semibold ${
          dark ? 'text-[#8c91a3]' : 'text-[#71706a]'
        }`}
      >
        {unit}
      </span>
    </div>
  )
}
