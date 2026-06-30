import { useReducer, useEffect, useState } from 'react'
import Header    from './components/Header'
import Wall      from './components/Wall'
import CardModal from './components/CardModal'
import Composer  from './components/Composer'
import Splash    from './components/Splash'

/* ── Pastel palettes — light & dark variants ────────────────── */
export const PALETTES = {

  light: [
    { bg:'#f0eaff', text:'#28104a', nameC:'#7030c0', accent:'#8848d8', accentLo:'rgba(136,72,216,0.14)'  },
    { bg:'#fde8f0', text:'#40102a', nameC:'#c03870', accent:'#d85090', accentLo:'rgba(216,80,144,0.14)'  },
    { bg:'#e8f8f0', text:'#0a2818', nameC:'#288858', accent:'#38a870', accentLo:'rgba(56,168,112,0.14)'  },
    { bg:'#fdf8e8', text:'#2a1e04', nameC:'#a87820', accent:'#c09030', accentLo:'rgba(192,144,48,0.14)'  },
    { bg:'#e8f0fc', text:'#0c1c3a', nameC:'#2858a8', accent:'#3870c8', accentLo:'rgba(56,112,200,0.14)'  },
    { bg:'#f4e8fc', text:'#280840', nameC:'#7830b8', accent:'#9050d0', accentLo:'rgba(144,80,208,0.14)'  },
    { bg:'#e8fcf8', text:'#042820', nameC:'#188878', accent:'#28a890', accentLo:'rgba(40,168,144,0.14)'  },
    { bg:'#fcf4e8', text:'#301408', nameC:'#b05828', accent:'#c87038', accentLo:'rgba(200,112,56,0.14)'  },
  ],

  dark: [
    { bg:'#1e1440', text:'#d8c8ff', nameC:'#b090f0', accent:'#9070e0', accentLo:'rgba(144,112,224,0.18)' },
    { bg:'#301428', text:'#ffcce0', nameC:'#f090b8', accent:'#d068a0', accentLo:'rgba(208,104,160,0.18)' },
    { bg:'#102818', text:'#b0f0cc', nameC:'#50d090', accent:'#30b870', accentLo:'rgba(48,184,112,0.18)'  },
    { bg:'#281e08', text:'#ffe8a8', nameC:'#e0b040', accent:'#c89020', accentLo:'rgba(200,144,32,0.18)'  },
    { bg:'#101c30', text:'#b0ccf8', nameC:'#60a0f0', accent:'#4080d8', accentLo:'rgba(64,128,216,0.18)'  },
    { bg:'#200c38', text:'#e0b8ff', nameC:'#c078f0', accent:'#a050d8', accentLo:'rgba(160,80,216,0.18)'  },
    { bg:'#082818', text:'#98f0dc', nameC:'#30d0a8', accent:'#18b890', accentLo:'rgba(24,184,144,0.18)'  },
    { bg:'#281408', text:'#ffd0a8', nameC:'#f09050', accent:'#d07030', accentLo:'rgba(208,112,48,0.18)'  },
  ],
}

export const SWATCH_ACCENTS = ['#8848d8','#d85090','#38a870','#c09030','#3870c8','#9050d0','#28a890','#c87038']
export const EMOJIS         = ['🔥','💀','❤️','👀']

export const CARD_W  = 192
export const CARD_H  = { sm:112, md:152, lg:198 }
export const FONT_SZ = { sm:14,  md:17,  lg:21  }
export const MODAL_FS= { sm:20,  md:25,  lg:32  }
const GAP = 18

/* ── Length-aware sizing helpers ────────────────────────────── */
// Auto-pick card footprint from message length so nothing feels cramped.
export function sizeForLength(len) {
  if (len <= 55)  return 'sm'
  if (len <= 130) return 'md'
  return 'lg'
}
// Card body font shrinks gracefully as the message grows.
export function cardFontSize(text) {
  const len = text.length
  if (len <= 35)  return 18
  if (len <= 80)  return 16
  if (len <= 140) return 14
  return 13
}
// Modal font: big & bold for short notes, comfortable for long ones.
export function modalFontSize(text) {
  const len = text.length
  if (len <= 35)  return 31
  if (len <= 90)  return 26
  if (len <= 170) return 22
  if (len <= 320) return 19
  return 17
}

// Total reactions on a message.
export function totalRxns(rxns) {
  return Object.values(rxns || {}).reduce((s, v) => s + v, 0)
}

// The loudest voice — most-reacted message (null if nobody has reactions yet).
export function topMessage(messages) {
  let best = null, bestN = 0
  for (const m of messages) {
    const n = totalRxns(m.rxns)
    if (n > bestN) { bestN = n; best = m }
  }
  return best
}

/* ── Seed data ──────────────────────────────────────────────── */
const SEEDS = [
  { name:'riya',      text:'yahan sab sach bolte hain',               sz:'md', ts:Date.now()-8e5, rxns:{'🔥':4,'❤️':2} },
  { name:'anonymous', text:'koi hai?',                                sz:'sm', ts:Date.now()-5e5, rxns:{'👀':7}          },
  { name:'vikram',    text:'yeh wall kabhi nahi mitegi. kabhi nahi.', sz:'lg', ts:Date.now()-2e5, rxns:{'💀':3,'🔥':5}   },
  { name:'zehra',     text:'bol do jo dil mein hai',                  sz:'md', ts:Date.now()-4e4, rxns:{'❤️':1}          },
  { name:'unknown',   text:'main tha. main hoon. main rahunga.',      sz:'sm', ts:Date.now()-9e4, rxns:{}                },
  { name:'arjun',     text:'sach bolne ki jagah sirf yahi hai bhai',  sz:'md', ts:Date.now()-2e4, rxns:{'🔥':2}          },
  { name:'anonymous', text:'never stop speaking',                     sz:'lg', ts:Date.now()-1e4, rxns:{'❤️':3,'🔥':1}   },
  { name:'priya',     text:'wall pe likha woh rehta hai',             sz:'sm', ts:Date.now()-5e3, rxns:{}                },
]

/* ── Layout ─────────────────────────────────────────────────── */
// A capped, viewport-aware column count so the wall is masonry that
// grows DOWNWARD (shortest-column-first) rather than an endless row.
function getCols() {
  if (typeof window === 'undefined') return 4
  return Math.max(3, Math.min(6, Math.floor(window.innerWidth / 240)))
}

function placeCard(colH, sz, cols=getCols()) {
  const h = [...colH]
  while (h.length < cols) h.push(GAP)
  let min=Infinity, col=0
  h.forEach((v,i) => { if(v<min){min=v;col=i} })
  const x=GAP+col*(CARD_W+GAP), y=min
  h[col] += (CARD_H[sz]||CARD_H.md)+GAP
  return { x, y, colH:h }
}

/* ── Init ───────────────────────────────────────────────────── */
function initState() {
  let colH=[]
  const cols = getCols()
  const messages = SEEDS.map((s,i) => {
    const placed = placeCard(colH, s.sz, cols)
    colH = placed.colH
    return { id:`seed_${i}`, name:s.name, text:s.text, sz:s.sz,
             ts:s.ts, rxns:{...s.rxns}, x:placed.x, y:placed.y, palIdx:i%8 }
  })
  return { messages, colH, reacted:{} }
}

/* ── Reducer ────────────────────────────────────────────────── */
function reducer(state, action) {
  switch (action.type) {

    case 'POST': {
      const { name, text, palIdx } = action
      const sz = sizeForLength(text.length)   // auto-fit footprint to length
      const { x, y, colH } = placeCard(state.colH, sz, getCols())
      const msg = {
        id: `msg_${Date.now()}${Math.random().toString(36).slice(2,5)}`,
        name, text, sz, ts:Date.now(), rxns:{},
        x, y, palIdx: palIdx ?? (state.messages.length%8),
      }
      return { ...state, messages:[...state.messages, msg], colH }
    }

    case 'REACT': {
      const { msgId, emoji } = action
      const key = msgId+emoji
      const was = !!state.reacted[key]
      return {
        ...state,
        reacted: { ...state.reacted, [key]:!was },
        messages: state.messages.map(m => {
          if (m.id!==msgId) return m
          return { ...m, rxns:{ ...m.rxns, [emoji]:Math.max(0,(m.rxns[emoji]||0)+(was?-1:1)) } }
        }),
      }
    }

    default: return state
  }
}

/* ── App ────────────────────────────────────────────────────── */
export default function App() {
  const [state, dispatch] = useReducer(reducer, undefined, initState)
  const [expandedId,   setExpandedId]   = useState(null)
  const [variant,      setVariant]      = useState('light')
  const [onlineCt,     setOnlineCt]     = useState(3)
  const [splashDone,   setSplashDone]   = useState(false)
  const [composerOpen, setComposerOpen] = useState(false)
  const [sort,         setSort]         = useState('new')

  const expandedMsg = state.messages.find(m => m.id===expandedId) ?? null
  const featured    = topMessage(state.messages)

  /* open shared card from URL param */
  useEffect(() => {
    const cardId = new URLSearchParams(window.location.search).get('card')
    if (cardId) setExpandedId(cardId)
  }, [])

  useEffect(() => {
    const id = setInterval(() => setOnlineCt(n => Math.max(1,n+(Math.random()<0.5?1:-1))), 4200)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    const h = e => { if(e.key==='Escape') closeModal() }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [])

  function closeModal() {
    setExpandedId(null)
    window.history.replaceState(null, '', window.location.pathname)
  }

  return (
    <>
    {!splashDone && <Splash onDone={() => setSplashDone(true)} />}
    <div className="app" data-variant={variant}>
      <Header
        onlineCt={onlineCt}
        voiceCt={state.messages.length}
        variant={variant}
        onVariantChange={setVariant}
        onPostClick={() => setComposerOpen(true)}
        sort={sort}
        onSortChange={setSort}
      />
      {featured && expandedId === null && (
        <button
          className="featured-pill"
          onClick={() => setExpandedId(featured.id)}
          title="Open the loudest voice"
        >
          <span className="featured-badge">★ loudest voice</span>
          <span className="featured-text">“{featured.text}”</span>
          <span className="featured-by">— {featured.name}</span>
        </button>
      )}
      <Wall
        messages={state.messages}
        variant={variant}
        onCardClick={setExpandedId}
        sort={sort}
      />
      {expandedMsg && (
        <CardModal
          msg={expandedMsg}
          variant={variant}
          reacted={state.reacted}
          onReact={(msgId,emoji) => dispatch({ type:'REACT', msgId, emoji })}
          onClose={closeModal}
        />
      )}
      <Composer
        isOpen={composerOpen}
        onClose={() => setComposerOpen(false)}
        onPost={(name,text,palIdx) => dispatch({ type:'POST', name, text, palIdx })}
      />
    </div>
    </>
  )
}
