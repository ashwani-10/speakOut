export default function Header({ onlineCt, voiceCt, variant, onVariantChange, onPostClick, sort, onSortChange }) {
  return (
    <header className="header">

      {/* SO logomark — S + speaking-head profile + sound waves */}
      <div className="header-logo">
        <svg className="nav-logo-icon" width="64" height="38" viewBox="0 0 102 60" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* S */}
          <path d="M30 16 C30 10 21 9 16 13 C11 16 13 23 21 25 C29 27 31 34 25 38 C20 42 10 40 9 33"
            stroke="#a020f0" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"/>
          {/* speaking head profile, facing right */}
          <path d="M46 52 L46 31 C46 18 57 11 68 13 C78 15 82 22 78 27 L82 30 L77 33 L80 37 L73 38 C66 40 62 45 62 52 Z"
            fill="#a020f0"/>
          {/* sound waves from the mouth */}
          <path d="M83 32 Q87 37 83 42" stroke="#a020f0" strokeWidth="2.6" strokeLinecap="round"/>
          <path d="M86 29 Q92 37 86 45" stroke="#a020f0" strokeWidth="2.6" strokeLinecap="round"/>
          <path d="M89 26 Q96 37 89 48" stroke="#a020f0" strokeWidth="2.6" strokeLinecap="round"/>
        </svg>
      </div>

      <div className="header-right">
        <div className="live-badge">
          <span className="live-dot" />
          <span>{onlineCt} online</span>
        </div>

        <span className="header-voices">
          {voiceCt} {voiceCt === 1 ? 'voice' : 'voices'}
        </span>

        {/* Sort toggle */}
        <div className="sort-toggle" role="group" aria-label="Sort order">
          <button
            className={`sort-btn${sort === 'new' ? ' active' : ''}`}
            onClick={() => onSortChange('new')}
          >New</button>
          <button
            className={`sort-btn${sort === 'hot' ? ' active' : ''}`}
            onClick={() => onSortChange('hot')}
          >Hot 🔥</button>
        </div>

        <button
          className={`theme-switch${variant === 'dark' ? ' is-dark' : ''}`}
          onClick={() => onVariantChange(variant === 'light' ? 'dark' : 'light')}
          aria-label="Toggle theme"
        >
          <span className="ts-knob">{variant === 'light' ? '☀' : '☽'}</span>
        </button>

        <button className="nav-post-btn" onClick={onPostClick}>+ Post</button>
      </div>

    </header>
  )
}
