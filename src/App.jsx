import { Analytics } from '@vercel/analytics/react'

import { useCallback, useEffect, useState } from 'react'
import Tree from './components/Tree.jsx'
import OrnamentModal from './components/OrnamentModal.jsx'
import OrnamentEditor from './components/OrnamentEditor.jsx'
import { fetchRandomOrnaments, submitOrnament, isDemoMode } from './lib/ornaments.js'
import './App.css'
import CloseModal from './components/CloseModal.jsx'
import ThankYouModal from './components/ThankYouModal.jsx'
import PrivacyModal from './components/PrivacyModal.jsx'
import Snow from './components/Snow.jsx'
import Footer from './components/Footer.jsx';
import OrnamentButton from './components/OrnamentButton.jsx'

import pencilIcon from "./assets/pencil-svgrepo-com.svg";
import refreshIcon from "./assets/refresh-svgrepo-com.svg";

const SNOW_KEY = 'snow-enabled'

// Use the visitor's saved choice; otherwise snow is on unless their device asks for reduced motion.
function getInitialSnow() {
  try {
    const saved = localStorage.getItem(SNOW_KEY)
    if (saved !== null) return saved === 'true'
  } catch {
    // Storage can be blocked by browser settings; fall through to the default.
  }
  return !window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export default function App() {
  const [ornaments, setOrnaments] = useState(null) // null = still loading
  const [selected, setSelected] = useState(null) // ornament shown in the enlarged view
  const [editorOpen, setEditorOpen] = useState(false)
  const [closeCheckOpen, setCloseCheckOpen] = useState(false); // the "are you sure you want to exit the editor" modal
  const [thankYouOpen, setThankYouOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [snowEnabled, setSnowEnabled] = useState(getInitialSnow)

  const handleOrnamentRequest = (res) => {
    if (res.success)
      setOrnaments(res.ornaments);
    else 
      setOrnaments((current) => current === null ? res.ornaments : current);
  }

  useEffect(() => {
    fetchRandomOrnaments().then(handleOrnamentRequest)
  }, [])
  

  // Stop the page behind a panel from scrolling (especially annoying on phones).
  const panelOpen = editorOpen || selected !== null || privacyOpen
  useEffect(() => {
    document.body.style.overflow = panelOpen ? 'hidden' : ''
  }, [panelOpen])

  async function handleSubmit({ color, image }) {
    await submitOrnament({ color, image }) // throws on failure; the editor shows the error

    // Display-only: swap the new ornament onto the tree. Prefer replacing a plain bauble.
    setOrnaments((current) => {
      const plainIndexes = current.flatMap((o, i) => (o.image ? [] : [i]))
      const pool = plainIndexes.length ? plainIndexes : current.map((_, i) => i)
      const index = pool[Math.floor(Math.random() * pool.length)]
      const next = [...current]
      next[index] = { id: `mine-${Date.now()}`, color, image, isMine: true }
      return next
    })
    setCloseCheckOpen(false);
    setEditorOpen(false);
    setThankYouOpen(true);
  }

  function toggleSnow() {
    const next = !snowEnabled
    setSnowEnabled(next)
    try {
      localStorage.setItem(SNOW_KEY, String(next))
    } catch {
      // Not saved, but the toggle still works for this visit.
    }
  }

  const closeModal = useCallback(() => setSelected(null), [])
  const closePrivacy = useCallback(() => setPrivacyOpen(false), [])

  const handleEditorClose = (isTransparent) => {
    if (isTransparent) {
      setEditorOpen(false);
    }
    else {
      setCloseCheckOpen(true);
    }
  }

  const closeCloseDialog = () => {
    setCloseCheckOpen(false);
    setEditorOpen(false);
  }

  const returnToEditor = () => {
    setCloseCheckOpen(false);
  }

  

  return (
    <>
      <main className="page">
        {snowEnabled && <Snow />}
        <button
          type="button"
          className="snow-toggle"
          aria-label="Snowfall"
          aria-pressed={snowEnabled}
          title={snowEnabled ? 'Turn snow off' : 'Turn snow on'}
          onClick={toggleSnow}
        >
          <span aria-hidden="true">{'\u2744\uFE0E'}</span>
        </button>
        <header>
          <h1>Christmas Communitree</h1>
          <p>Every ornament was drawn by someone visiting this page.</p>
          <p>Add your own by pressing "Design an ornament" below!</p>
        </header>

        {ornaments ? <Tree ornaments={ornaments} onSelect={setSelected} /> : <p className="loading">Fetching ornaments…</p>}
        <div className='actions'>
          <button className='ornament-button' disabled={!ornaments} onClick={() => setEditorOpen(true)}>
            <OrnamentButton accentText='Design an ornament' iconPath={pencilIcon}/>
          </button>
          <button className='ornament-button' disabled={!ornaments} onClick={() => fetchRandomOrnaments().then(handleOrnamentRequest)}>
            <OrnamentButton accentText='See more ornaments' iconPath={refreshIcon} />
          </button>
          {/* 
          <button className="primary" onClick={() => setEditorOpen(true)}>
            Make your own ornament
          </button>
          <button className="primary" onClick={() => fetchRandomOrnaments().then(setOrnaments)}>
            See more ornaments
          </button>*/}
        </div>

        {isDemoMode && <p className="fine-print">Demo mode: Supabase isn't configured, so nothing is saved.</p>}

        { closeCheckOpen && <CloseModal onConfirm={closeCloseDialog} onGoBack={returnToEditor} />}
        {editorOpen && <OrnamentEditor onSubmit={handleSubmit} onClose={handleEditorClose} />}
        {selected && <OrnamentModal ornament={selected} onClose={closeModal} />}
        { thankYouOpen && <ThankYouModal onClose={() => setThankYouOpen(false)} /> }
        {privacyOpen && <PrivacyModal onClose={closePrivacy} />}

        
      </main>
      <Footer onOpenPrivacy={() => setPrivacyOpen(true)} />
      <Analytics />
    </>
  )
}
