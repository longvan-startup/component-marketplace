/**
 * Crisp minimal stroke weather and telemetry icons for PixelWeatherDiorama.
 */
import type { PixelWeatherKind } from './weather-canvas'

export function WeatherIcon({ kind, className }: { kind: PixelWeatherKind; className?: string }) {
  if (kind === 'sunny') {
    return (
      <svg
        viewBox="0 0 16 16"
        width="14"
        height="14"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className={className}
      >
        <circle cx="8" cy="8" r="2.8" />
        <path d="M8 1.8v1.5M8 12.7v1.5M1.8 8h1.5M12.7 8h1.5M3.6 3.6l1.1 1.1M11.3 11.3l1.1 1.1M12.4 3.6l-1.1 1.1M4.7 11.3l-1.1 1.1" />
      </svg>
    )
  }
  if (kind === 'rain') {
    return (
      <svg
        viewBox="0 0 16 16"
        width="14"
        height="14"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className={className}
      >
        <path d="M4.2 9.5h7.8a2.3 2.3 0 0 0 .3-4.58A3.6 3.6 0 0 0 5.4 4.1 2.7 2.7 0 0 0 4.2 9.5Z" />
        <path d="M5.5 11.8l-.8 2M8.4 11.8l-.8 2M11.3 11.8l-.8 2" />
      </svg>
    )
  }
  if (kind === 'night') {
    return (
      <svg
        viewBox="0 0 16 16"
        width="14"
        height="14"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className={className}
      >
        <path d="M12.8 9.8A5.2 5.2 0 0 1 6.2 3.2a5.2 5.2 0 1 0 6.6 6.6Z" />
        <path d="M11.5 2.5v2M10.5 3.5h2" />
      </svg>
    )
  }
  return (
    <svg
      viewBox="0 0 16 16"
      width="14"
      height="14"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M8 2v12M2.8 5l10.4 6M13.2 5 2.8 11" />
      <path d="M6.4 3.2 8 4.4l1.6-1.2M6.4 12.8 8 11.6l1.6 1.2" />
    </svg>
  )
}
