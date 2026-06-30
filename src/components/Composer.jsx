import { useState, useRef, useEffect } from 'react'
import { SWATCH_ACCENTS } from '../App'

export default function Composer({ isOpen, onClose, onPost }) {
  const [name,   setName]   = useState('')
  const [text,   setText]   = useState('')
  const [palIdx, setPalIdx] = useState(null)
  const [toast,  setToast]  = useState(false)
  const toastTimer  = useRef(null)
  const textareaRef = useRef(null)

  const MAX_LEN = 600

  function autoGrow(el) {
    if (!el) return
    el.style.height = 'auto'
    el.style.height = Math.min(el.scrollHeight, 240) + 'px'
  }

  function CharRing({ used, max }) {
    const r = 9, circ = 2 * Math.PI * r
    const filled = circ * Math.min(used / max, 1)
    const warn = used > max - 45
    const color = warn ? '#d85090' : '#8848d8'
    return (
      <svg width="26" height="26" viewBox="0 0 26 26" className="char-ring" aria-label={`${max - used} characters remaining`}>
        <circle cx="13" cy="13" r={r} fill="none" stroke="rgba(136,72,216,0.12)" strokeWidth="2.5"/>
        <circle cx="13" cy="13" r={r} fill="none" stroke={color} strokeWidth="2.5"
          strokeDasharray={`${filled} ${circ}`} strokeLinecap="round"
          style={{ transform:'rotate(-90deg)', transformOrigin:'13px 13px', transition:'stroke-dasharray 0.12s, stroke 0.2s' }}
        />
        {warn && (
          <text x="13" y="16.5" textAnchor="middle" fontSize="7" fontWeight="700" fill={color}>
            {max - used}
          </text>
        )}
      </svg>
    )
  }

  useEffect(() => () => clearTimeout(toastTimer.current), [])

  useEffect(() => {
    if (!isOpen) return
    const h = e => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', h)
    setTimeout(() => { textareaRef.current?.focus(); autoGrow(textareaRef.current) }, 60)
    return () => window.removeEventListener('keydown', h)
  }, [isOpen, onClose])

  function handlePost() {
    const trimmed = text.trim()
    if (!trimmed) return
    onPost(name.trim() || 'anonymous', trimmed, palIdx)
    setText('')
    if (textareaRef.current) textareaRef.current.style.height = 'auto'
    onClose()
    clearTimeout(toastTimer.current)
    setToast(true)
    toastTimer.current = setTimeout(() => setToast(false), 2200)
  }

  return (
    <>
      <div className={`toast${toast ? ' show' : ''}`}>
        ✦ your voice has been added to the wall
      </div>

      {isOpen && (
        <div className="composer-overlay" onClick={onClose}>
          <div className="composer-modal" onClick={e => e.stopPropagation()}>

            <div className="cm-titlebar">
              <span className="cm-title">Post to the wall</span>
              <button className="cm-close" onClick={onClose} aria-label="Close">×</button>
            </div>

            <div className="cm-body">
              <div className="cm-row">
                <input
                  className="c-input c-name"
                  placeholder="anonymous"
                  maxLength={20}
                  value={name}
                  onChange={e => setName(e.target.value)}
                  autoComplete="off"
                  spellCheck={false}
                />
                <div className="color-picker" title="Pick card colour">
                  {SWATCH_ACCENTS.map((color, i) => (
                    <span
                      key={i}
                      className={`color-swatch${palIdx === i ? ' selected' : ''}`}
                      style={{ background: color }}
                      onClick={() => setPalIdx(palIdx === i ? null : i)}
                    />
                  ))}
                </div>
              </div>

              <textarea
                ref={textareaRef}
                className="c-textarea"
                placeholder="likho kuch bhi... yeh hamesha yahaan rahega."
                maxLength={MAX_LEN}
                rows={2}
                value={text}
                onChange={e => {
                  let v = e.target.value
                  // near the cap, don't strand a half-typed word — trim back to the last space
                  if (v.length >= MAX_LEN - 1 && !/\s$/.test(v)) {
                    const lastSpace = v.lastIndexOf(' ')
                    if (lastSpace > MAX_LEN - 25) v = v.slice(0, lastSpace)
                  }
                  setText(v)
                  autoGrow(e.target)
                }}
                onKeyDown={e => {
                  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handlePost() }
                }}
              />
            </div>

            <div className="cm-footer">
              <CharRing used={text.length} max={MAX_LEN} />
              <div className="cm-footer-right">
                <span className="c-hint"><span className="kbd">Enter</span> to post</span>
                <button className="post-btn cm-post-btn" onClick={handlePost}>
                  <span>✦</span> Post
                </button>
              </div>
            </div>

          </div>
        </div>
      )}
    </>
  )
}
