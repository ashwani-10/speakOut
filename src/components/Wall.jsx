import { useRef, useState, useCallback, useEffect } from 'react'
import Card from './Card'
import { CARD_W, CARD_H, PALETTES } from '../App'

const GAP = 18

function totalRxns(rxns) {
  return Object.values(rxns || {}).reduce((s, v) => s + v, 0)
}

export default function Wall({ messages, variant, onCardClick, sort }) {
  const wrapRef  = useRef(null)
  const dragRef  = useRef({ on:false, sx:0, sy:0, px:0, py:0 })
  const pinchRef = useRef(null)
  const scaleRef = useRef(1)
  const panRef   = useRef({ x:22, y:76 })

  const [pan,      setPan]      = useState({ x:22, y:76 })
  const [scale,    setScale]    = useState(1)
  const [newIds,   setNewIds]   = useState(new Set())
  const [pulseId,  setPulseId]  = useState(null)
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 700)

  /* Surprise me — fly/scroll to a random card and pulse it */
  const surprise = useCallback(() => {
    if (!messages.length) return
    const m = messages[Math.floor(Math.random() * messages.length)]
    setPulseId(m.id)
    setTimeout(() => setPulseId(null), 1300)
    if (window.innerWidth < 700) {
      wrapRef.current?.querySelector(`[data-cardid="${m.id}"]`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    } else {
      const rect = wrapRef.current?.getBoundingClientRect()
      if (rect) {
        const s = scaleRef.current
        setPan({ x: rect.width/2 - (m.x + CARD_W/2)*s, y: rect.height/2 - (m.y + 60)*s })
      }
    }
  }, [messages])

  useEffect(() => {
    const h = () => setIsMobile(window.innerWidth < 700)
    window.addEventListener('resize', h)
    return () => window.removeEventListener('resize', h)
  }, [])

  useEffect(() => { scaleRef.current = scale }, [scale])
  useEffect(() => { panRef.current   = pan   }, [pan])

  /* fly to new card on desktop */
  const prevLen = useRef(messages.length)
  useEffect(() => {
    if (messages.length > prevLen.current) {
      const latest = messages[messages.length - 1]
      setNewIds(s => new Set([...s, latest.id]))
      setTimeout(() => setNewIds(s => { const n=new Set(s); n.delete(latest.id); return n }), 500)
      if (!isMobile) {
        const rect = wrapRef.current?.getBoundingClientRect()
        if (rect) {
          const s = scaleRef.current
          setPan({ x: rect.width/2-(latest.x+CARD_W/2)*s, y: rect.height/3-(latest.y+60)*s })
        }
      }
    }
    prevLen.current = messages.length
  }, [messages, isMobile])

  const doZoom = useCallback((delta, cx, cy) => {
    const s  = scaleRef.current, p = panRef.current
    const ns = Math.max(0.15, Math.min(4, s + delta))
    setPan({ x: cx-(cx-p.x)*(ns/s), y: cy-(cy-p.y)*(ns/s) })
    setScale(ns)
  }, [])

  /* mouse pan — desktop only */
  const onMouseDown = useCallback(e => {
    if (isMobile) return
    if (e.target.closest('.card')) return
    dragRef.current = { on:true, sx:e.clientX, sy:e.clientY, px:panRef.current.x, py:panRef.current.y }
    wrapRef.current.classList.add('grabbing')
    e.preventDefault()
  }, [isMobile])

  useEffect(() => {
    if (isMobile) return
    const onMove = e => {
      if (!dragRef.current.on) return
      const { sx, sy, px, py } = dragRef.current
      setPan({ x: px+(e.clientX-sx), y: py+(e.clientY-sy) })
    }
    const onUp = () => { dragRef.current.on=false; wrapRef.current?.classList.remove('grabbing') }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup',   onUp)
    return () => { window.removeEventListener('mousemove',onMove); window.removeEventListener('mouseup',onUp) }
  }, [isMobile])

  /* scroll zoom — desktop only */
  useEffect(() => {
    if (isMobile) return
    const el = wrapRef.current
    const onWheel = e => {
      e.preventDefault()
      const rect = el.getBoundingClientRect()
      doZoom(-e.deltaY*0.0011, e.clientX-rect.left, e.clientY-rect.top)
    }
    el.addEventListener('wheel', onWheel, { passive:false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [doZoom, isMobile])

  /* touch — desktop canvas pinch/pan only */
  useEffect(() => {
    if (isMobile) return
    const el = wrapRef.current
    const onTS = e => {
      if (e.touches.length===1 && !e.target.closest('.card'))
        dragRef.current = { on:true, sx:e.touches[0].clientX, sy:e.touches[0].clientY, px:panRef.current.x, py:panRef.current.y }
      pinchRef.current = null
    }
    const onTM = e => {
      e.preventDefault()
      if (e.touches.length===1 && dragRef.current.on) {
        const { sx, sy, px, py } = dragRef.current
        setPan({ x: px+(e.touches[0].clientX-sx), y: py+(e.touches[0].clientY-sy) })
      } else if (e.touches.length===2) {
        const dist = Math.hypot(e.touches[0].clientX-e.touches[1].clientX, e.touches[0].clientY-e.touches[1].clientY)
        if (pinchRef.current != null) {
          const rect = el.getBoundingClientRect()
          doZoom((dist-pinchRef.current)*0.003,
            (e.touches[0].clientX+e.touches[1].clientX)/2-rect.left,
            (e.touches[0].clientY+e.touches[1].clientY)/2-rect.top)
        }
        pinchRef.current = dist
      }
    }
    const onTE = () => { dragRef.current.on=false; pinchRef.current=null }
    el.addEventListener('touchstart', onTS, { passive:true })
    el.addEventListener('touchmove',  onTM, { passive:false })
    el.addEventListener('touchend',   onTE, { passive:true })
    return () => {
      el.removeEventListener('touchstart',onTS)
      el.removeEventListener('touchmove',onTM)
      el.removeEventListener('touchend',onTE)
    }
  }, [doZoom, isMobile])

  /* ── Mobile view ── */
  if (isMobile) {
    const sorted = sort === 'hot'
      ? [...messages].sort((a, b) => totalRxns(b.rxns) - totalRxns(a.rxns))
      : [...messages].sort((a, b) => b.ts - a.ts)

    return (
      <div className="mobile-list" ref={wrapRef}>
        {sorted.map(msg => (
          <Card
            key={msg.id}
            msg={msg}
            variant={variant}
            isNew={newIds.has(msg.id)}
            isPulse={pulseId === msg.id}
            onClick={() => onCardClick(msg.id)}
          />
        ))}
        <button className="surprise-fab" onClick={surprise} aria-label="Surprise me — jump to a random voice">🎲</button>
      </div>
    )
  }

  /* ── Desktop canvas view ── */
  const maxH   = Math.max(...messages.map(m => m.y+(CARD_H[m.sz]||CARD_H.md)+GAP), 400)
  const maxCol = Math.max(...messages.map(m => Math.round((m.x-GAP)/(CARD_W+GAP))), 3)
  const totalW = GAP+(maxCol+1)*(CARD_W+GAP)
  const mmW=118, mmH=72, sx=mmW/totalW, sy=mmH/maxH
  const rect = wrapRef.current?.getBoundingClientRect()
  const vpW  = rect ? rect.width/scale  : 600
  const vpH  = rect ? rect.height/scale : 400
  const vpX  = -pan.x/scale
  const vpY  = -pan.y/scale

  const palList = PALETTES[variant] || PALETTES.light

  return (
    <div className="wall-wrap" ref={wrapRef} onMouseDown={onMouseDown}>
      <div
        className="wall-inner"
        style={{ transform:`translate(${pan.x}px,${pan.y}px) scale(${scale})` }}
      >
        {messages.map(msg => (
          <Card
            key={msg.id}
            msg={msg}
            variant={variant}
            isNew={newIds.has(msg.id)}
            isPulse={pulseId === msg.id}
            onClick={() => onCardClick(msg.id)}
          />
        ))}
      </div>

      <div className="zoom-panel">
        {[{l:'+',d:0.22},{l:'−',d:-0.22}].map(({l,d}) => (
          <button key={l} className="zoom-btn" onClick={() => {
            const r = wrapRef.current?.getBoundingClientRect()
            if (r) doZoom(d, r.width/2, r.height/2)
          }}>{l}</button>
        ))}
        <button className="zoom-btn" style={{fontSize:13}} onClick={() => { setPan({x:22,y:76}); setScale(1) }}>⌂</button>
        <button className="zoom-btn surprise-zoom" style={{fontSize:15}} onClick={surprise} title="Surprise me">🎲</button>
      </div>

      <div className="minimap">
        <div className="minimap-label">map</div>
        {messages.slice(-120).map(m => (
          <div key={m.id} className="mm-dot" style={{
            left:       Math.round(m.x*sx+5),
            top:        Math.round(m.y*sy+7),
            background: palList[m.palIdx ?? 0]?.accent ?? '#8848d8',
          }} />
        ))}
        <div className="mm-viewport" style={{
          left:   Math.max(0, Math.round(vpX*sx+5)),
          top:    Math.max(0, Math.round(vpY*sy+7)),
          width:  Math.min(mmW, Math.round(vpW*sx)),
          height: Math.min(mmH, Math.round(vpH*sy)),
        }} />
      </div>
    </div>
  )
}
