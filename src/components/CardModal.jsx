import { useEffect, useRef, useState } from 'react'
import { EMOJIS, modalFontSize, PALETTES } from '../App'

function relTime(ts) {
  const diff = Date.now() - ts
  const m = 60000, h = 3600000, d = 86400000
  let rel
  if (diff < m)      rel = 'just now'
  else if (diff < h) rel = `${Math.floor(diff / m)}m ago`
  else if (diff < d) rel = `${Math.floor(diff / h)}h ago`
  else               rel = `${Math.floor(diff / d)}d ago`
  const date = new Date(ts).toLocaleDateString([], { day: 'numeric', month: 'short' })
  return rel === 'just now' ? `just now · ${date}` : `${rel} · ${date}`
}

export default function CardModal({ msg, variant, reacted, onReact, onClose }) {
  const { id, name, text, sz, ts, rxns, palIdx } = msg
  const pal = PALETTES[variant]?.[palIdx ?? 0] ?? PALETTES.light[0]
  const overlayRef = useRef(null)
  const [bouncing, setBouncing] = useState(null)
  const [copied,   setCopied]   = useState(false)

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  function handleReact(emoji) {
    onReact(id, emoji)
    setBouncing(emoji)
    setTimeout(() => setBouncing(null), 500)
  }

  function handleShare() {
    const url = `${location.origin}${location.pathname}?card=${id}`
    navigator.clipboard?.writeText(url).catch(() => {})
    window.history.replaceState(null, '', `?card=${id}`)
    setCopied(true)
    setTimeout(() => setCopied(false), 2200)
  }

  return (
    <div
      className="modal-overlay"
      ref={overlayRef}
      onClick={e => { if (e.target === overlayRef.current) onClose() }}
      role="dialog"
      aria-modal="true"
    >
      <div className="modal-card" style={{ background: pal.bg }}>
        <div className="modal-top-bar" style={{ background: pal.accent }} />

        <div className="modal-body">
          <div className="modal-header">
            <div className="modal-avatar" style={{ background: pal.accentLo, color: pal.accent }}>
              {name.charAt(0).toUpperCase()}
            </div>
            <div className="modal-meta">
              <div className="modal-name" style={{ color: pal.nameC }}>{name}</div>
              <div className="modal-time">{relTime(ts)}</div>
            </div>

            {/* Share button */}
            <button
              className={`modal-share-btn${copied ? ' copied' : ''}`}
              onClick={handleShare}
              title="Copy link to this card"
            >
              {copied ? (
                <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                  <path d="M2 7l3 3 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              ) : (
                <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                  <circle cx="10" cy="2.5" r="1.5" stroke="currentColor" strokeWidth="1.5"/>
                  <circle cx="10" cy="10.5" r="1.5" stroke="currentColor" strokeWidth="1.5"/>
                  <circle cx="3"  cy="6.5"  r="1.5" stroke="currentColor" strokeWidth="1.5"/>
                  <line x1="8.7" y1="3.2" x2="4.3" y2="5.8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                  <line x1="8.7" y1="9.8" x2="4.3" y2="7.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              )}
              {copied ? 'Copied!' : 'Share'}
            </button>

            <button className="modal-close" onClick={onClose} aria-label="Close">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            </button>
          </div>

          <div className={`modal-message-wrap${text.length > 360 ? ' is-long' : ''}`}>
            {text.length > 90 && (
              <span className="modal-quote" style={{ color: pal.accent }} aria-hidden="true">“</span>
            )}
            <p className="modal-message" style={{ fontSize: modalFontSize(text), color: pal.text }}>
              {text}
            </p>
          </div>
        </div>

        <div className="modal-reactions-wrap">
          <div className="modal-divider" />
          <div className="modal-reactions">
            {EMOJIS.map(emoji => {
              const cnt    = rxns[emoji] || 0
              const active = !!reacted[id + emoji]
              return (
                <button
                  key={emoji}
                  className={`rxn-pill${active ? ' active' : ''}${bouncing === emoji ? ' bouncing' : ''}`}
                  style={active ? { '--rxn-accent': pal.accent, '--rxn-accent-lo': pal.accentLo } : {}}
                  onClick={() => handleReact(emoji)}
                  aria-pressed={active}
                  aria-label={`${emoji} — ${cnt}`}
                >
                  <span className="rxn-emoji">{emoji}</span>
                  <span className="rxn-count">{cnt > 0 ? cnt : ''}</span>
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
