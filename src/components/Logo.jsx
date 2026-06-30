import { useState } from 'react'

/*
  Logo loader.
  - Primary: uses /logo.png (drop your exact image into public/logo.png).
  - Fallback: an inline vector recreation (transparent, themes + animates),
    shown automatically if the image file isn't present.
*/
export default function Logo({ className }) {
  const [failed, setFailed] = useState(false)

  if (failed) {
    return (
      <svg className={className} viewBox="0 0 108 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* S */}
        <path d="M32 18 C32 11 22 10 16 14 C11 17 13 25 22 27 C31 29 33 37 26 41 C21 44 10 43 9 35"
          stroke="#a020f0" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round"/>
        {/* speaking-head outline, facing right */}
        <path d="M48 55 C45 55 44 52 44 48 L44 31 C44 18 55 10 68 12 C79 14 84 21 80 27 L85 31 L80 34 L82 37 L75 38 L79 42 L73 43 L75 47 C74 51 66 53 58 53 C53 53 49 53 48 55 Z"
          stroke="#a020f0" strokeWidth="3.6" strokeLinejoin="round" fill="none"/>
        {/* sound waves from the mouth */}
        <path d="M88 33 Q92 38 88 43" stroke="#a020f0" strokeWidth="2.8" strokeLinecap="round"/>
        <path d="M92 30 Q98 38 92 46" stroke="#a020f0" strokeWidth="2.8" strokeLinecap="round"/>
        <path d="M96 27 Q103 38 96 49" stroke="#a020f0" strokeWidth="2.8" strokeLinecap="round"/>
      </svg>
    )
  }

  return (
    <img
      src="/logo.png"
      alt="SpeakOut"
      className={className}
      draggable={false}
      onError={() => setFailed(true)}
    />
  )
}
