import { useEffect } from 'react'
import Ornament from './Ornament.jsx'

// The enlarged view shown when you click an ornament on the tree.
export default function OrnamentModal({ ornament, onClose }) {
  // Close on Escape
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="overlay" onClick={onClose}>
      {/* stopPropagation so clicks inside the card don't close it */}
      <div className="card modal-card" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <button className="close-button" onClick={onClose} aria-label="Close">×</button>
        <Ornament ornament={ornament} className="ornament-large" />
      </div>
    </div>
  )
}
