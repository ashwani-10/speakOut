import { useRef, useState, useLayoutEffect } from 'react'
import { EMOJIS, cardFontSize, PALETTES } from '../App'

function fmt(ts) {
  return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

export default function Card({ msg, variant, onClick, isNew, isPulse }) {
  const { name, text, sz, ts, rxns, x, y, palIdx } = msg
  const pal = PALETTES[variant]?.[palIdx ?? 0] ?? PALETTES.light[0]

  const activeRxns = EMOJIS.filter(e => rxns[e] > 0)
  const rot = ((palIdx * 17 + name.charCodeAt(0) * 7 + sz.charCodeAt(0)) % 9 - 4) * 0.38

  const fs = cardFontSize(text)
  const clipRef = useRef(null)
  const textRef = useRef(null)
  const [clamped, setClamped] = useState(false)
  useLayoutEffect(() => {
    const clip = clipRef.current, p = textRef.current
    if (clip && p) setClamped(p.scrollHeight - clip.clientHeight > 4)
  }, [text, fs, variant])

  return (
    <div
      className={`card${isNew ? ' card-new' : ''}${isPulse ? ' card-pulse' : ''}`}
      data-cardid={msg.id}
      style={{ left: x, top: y, '--accent': pal.accent, '--card-rot': `${rot}deg` }}
      onClick={onClick}
      role="button"
      tabIndex={0}
      aria-label={`Message from ${name}: ${text}`}
      onKeyDown={e => e.key === 'Enter' && onClick()}
    >
      <div style={{ background: pal.bg, borderRadius: 15, overflow: 'hidden' }}>
        <div className="card-accent-bar" style={{ background: pal.accent }} />
        <div className="card-inner">
          <div className="card-header">
            <div
              className="card-avatar"
              style={{ background: pal.accentLo, color: pal.accent }}
            >
              {name.charAt(0).toUpperCase()}
            </div>
            <span className="card-name" style={{ color: pal.nameC }}>{name}</span>
            <span className="card-ts">{fmt(ts)}</span>
          </div>

          <div className={`card-text-wrap${clamped ? ' is-clamped' : ''}`}>
            <div className="card-text-clip" ref={clipRef} style={{ fontSize: fs }}>
              <p ref={textRef} className="card-text" style={{ color: pal.text }}>
                {text}
              </p>
            </div>
            {clamped && (
              <span className="card-readmore" style={{ color: pal.accent }}>
                read more →
              </span>
            )}
          </div>

          {activeRxns.length > 0 && (
            <div className="card-rxn-preview">
              {activeRxns.slice(0, 4).map(e => (
                <span key={e} className="card-rxn-chip">{e} {rxns[e]}</span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
