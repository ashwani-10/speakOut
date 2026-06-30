import { useEffect, useState } from 'react'

export default function Splash({ onDone }) {
  const [exiting, setExiting] = useState(false)

  useEffect(() => {
    const t1 = setTimeout(() => setExiting(true), 2600)
    const t2 = setTimeout(onDone, 3100)
    return () => { clearTimeout(t1); clearTimeout(t2) }
  }, [onDone])

  return (
    <div className={`splash${exiting ? ' splash-exit' : ''}`}>
      <div className="splash-inner">

        {/*
          SO logo: "S" slides in → head appears → sound waves pop
          viewBox 0 0 102 60 (matches the nav logomark)
        */}
        <svg className="splash-svg" viewBox="0 0 102 60" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* "S" — fades + slides in first */}
          <path className="sp-s"
            d="M30 16 C30 10 21 9 16 13 C11 16 13 23 21 25 C29 27 31 34 25 38 C20 42 10 40 9 33"
            stroke="#a020f0" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"/>

          {/* speaking head profile */}
          <path className="sp-head"
            d="M46 52 L46 31 C46 18 57 11 68 13 C78 15 82 22 78 27 L82 30 L77 33 L80 37 L73 38 C66 40 62 45 62 52 Z"
            fill="#a020f0"/>

          {/* sound waves — pop in one by one */}
          <path className="sp-dot sp-d1" d="M83 32 Q87 37 83 42" stroke="#a020f0" strokeWidth="2.6" strokeLinecap="round"/>
          <path className="sp-dot sp-d2" d="M86 29 Q92 37 86 45" stroke="#a020f0" strokeWidth="2.6" strokeLinecap="round"/>
          <path className="sp-dot sp-d3" d="M89 26 Q96 37 89 48" stroke="#a020f0" strokeWidth="2.6" strokeLinecap="round"/>
        </svg>

        <p className="splash-sub">bol do jo dil mein hai</p>

      </div>
    </div>
  )
}
