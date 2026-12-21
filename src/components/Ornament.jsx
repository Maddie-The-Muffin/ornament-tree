// One bauble: a colored circle with the user's drawing on top and a little cap.
// Used on the tree (small) and in the enlarged view (big): size comes from CSS.
export default function Ornament({ ornament, className = '' }) {
  return (
    <div className={`ornament ${className}`} style={{ '--ornament-color': ornament.color }}>
      <span className="ornament-cap" aria-hidden="true" />
      <span className="ornament-ball">
        {ornament.image && <img src={ornament.image} alt="" draggable="false" />}
      </span>
    </div>
  )
}
