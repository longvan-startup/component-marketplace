'use client'

import { splitBalanceParts, splitSubtitleParts } from './vault-logic'

interface VaultHeaderProps {
  subtitle: string
  renderedBalance: string
  hidden: boolean
  hideLabel: string
  showLabel: string
  onToggleHidden: () => void
}

/** Account metadata row, privacy mask toggle, and tabular balance figure. */
export function VaultHeader({
  subtitle,
  renderedBalance,
  hidden,
  hideLabel,
  showLabel,
  onToggleHidden,
}: VaultHeaderProps) {
  const subtitleParts = splitSubtitleParts(subtitle)
  const balanceParts = splitBalanceParts(renderedBalance)

  return (
    <div className="bvc-header">
      <div className="bvc-header-top">
        <p className="bvc-subtitle">
          <span>{subtitleParts.lead}</span>
          {subtitleParts.detail ? (
            <>
              <span className="bvc-subtitle-sep" aria-hidden="true">
                /
              </span>
              <span className="bvc-subtitle-detail">{subtitleParts.detail}</span>
            </>
          ) : null}
        </p>

        <button
          type="button"
          aria-pressed={hidden}
          onClick={onToggleHidden}
          className="bvc-privacy-btn"
        >
          <svg
            viewBox="0 0 20 20"
            width="14"
            height="14"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M2.5 10s3-5 7.5-5 7.5 5 7.5 5-3 5-7.5 5-7.5-5-7.5-5Z" />
            <circle cx="10" cy="10" r="2.2" />
            {hidden ? <path d="M4 16L16 4" /> : null}
          </svg>
          <span>{hidden ? showLabel : hideLabel}</span>
        </button>
      </div>

      <p className="bvc-balance">
        <span>{balanceParts.amount}</span>
        {balanceParts.unit ? (
          <>
            {' '}
            <span className="bvc-balance-unit">{balanceParts.unit}</span>
          </>
        ) : null}
      </p>
    </div>
  )
}
