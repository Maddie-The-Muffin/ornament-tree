import Ornament from './Ornament.jsx'

// Where each of the 10 ornaments hangs, in the SVG's coordinates (viewBox 0 0 100 120).
// Tweak these to taste.
const SLOTS = [
  { x: 50, y: 30 },
  { x: 40, y: 46 },
  { x: 60, y: 48 },
  { x: 32, y: 61 },
  { x: 50, y: 59 },
  { x: 68, y: 62 },
  { x: 22, y: 84 },
  { x: 40, y: 80 },
  { x: 60, y: 84 },
  { x: 78, y: 81 },
]

export default function Tree({ ornaments, onSelect }) {
  return (
    <div className="tree">
      <svg className="tree-art" viewBox="0 0 100 120" aria-hidden="true">
        {/* draw the christmas tree from bottom tier first to the star on top */}
        <polygon className="tree-tier" points="50,44 92,92 8,92" />
        <polygon className="tree-tier" points="50,26 80,64 20,64" />
        <polygon className="tree-tier" points="50,12 70,40 30,40" />
        <polygon className="tree-star" points="50,2 53,9 60,9 54.5,13.5 56.5,20.5 50,16.5 43.5,20.5 45.5,13.5 40,9 47,9" />
        <rect className="tree-trunk" x="43" y="92" width="14" height="14" />
      </svg>

      {ornaments.map((ornament, i) => {
        const { x, y } = SLOTS[i]
        // Convert SVG units to % of the container (which has the same 100:120 shape)
        const style = { left: `${x}%`, top: `${(y / 120) * 100}%` }
        // Plain baubles have no drawing to enlarge, so they aren't clickable.
        return ornament.image ? (
          <button
            key={ornament.id}
            className="tree-slot"
            style={style}
            onClick={() => onSelect(ornament)}
            aria-label={`View ornament ${i + 1} of ${ornaments.length}`}
          >
            <Ornament ornament={ornament} className={ornament.isMine ? 'is-mine' : ''} />
          </button>
        ) : (
          <div key={ornament.id} className="tree-slot" style={style}>
            <Ornament ornament={ornament} />
          </div>
        )
      })}
    </div>
  )
}
