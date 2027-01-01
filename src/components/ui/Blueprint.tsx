import { useId } from 'react'
import { ParticleField } from './ParticleField'

type Surface = 'tour' | 'light' | 'machine' | 'band' | 'newsletter' | 'panel' | 'inset'
export function Blueprint({ surface }: { surface: Surface }) {
  return (
    <div className={'cw-blueprint cw-blueprint--' + surface} aria-hidden="true">
      {surface !== 'band' && <BearingDrawing />}
      {surface === 'tour' && (
        <svg
          viewBox="-200 -200 400 400"
          className="cw-guide"
          stroke="currentColor"
          fill="none"
        >
          <circle r="158" />
          <circle r="180" />
          <circle r="165" strokeDasharray="2 10" strokeWidth="9" />
          <circle r="120" strokeDasharray="8 4" />
          <path
            d="M-200 0h400M0-200v400M-126-126l252 252M126-126l-252 252"
            strokeDasharray="10 4"
          />
        </svg>
      )}
      <ParticleField
        light={surface === 'light'}
        large={surface === 'tour' || surface === 'machine'}
      />
    </div>
  )
}
function BearingDrawing() {
  const roller = useId()
  return (
    <svg
      className="cw-bearing"
      aria-hidden="true"
      viewBox="-180 -180 360 360"
      stroke="currentColor"
      fill="none"
    >
      <defs>
        <g id={roller}>
          <circle cy="-103" r="19" strokeWidth="1.5" />
          <circle cy="-103" r="23" />
          <path d="M0-150v115M-5-145l5-5 5 5M-5-45l5 5 5-5" strokeDasharray="3 2" />
        </g>
      </defs>
      {[42, 49, 69, 78, 84, 122, 128, 148, 155].map((r) => (
        <circle key={r} r={r} />
      ))}
      <circle r="162" strokeWidth="8" strokeDasharray="1 4" />
      <circle r="103" strokeDasharray="7 4" />
      <path
        d="M-180 0h360M0-180v360M-130-130l260 260M-130 130l260-260"
        strokeDasharray="9 4"
      />
      {Array.from({ length: 12 }, (_, i) => (
        <use key={i} href={'#' + roller} transform={'rotate(' + i * 30 + ')'} />
      ))}
    </svg>
  )
}
