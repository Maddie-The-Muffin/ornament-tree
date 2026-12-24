export default function OrnamentButton({accentText = "", iconPath}) {
  return (
    <>
    <span className="ornament-button-wrapper">
      <svg
        viewBox="0 0 100 90"
        xmlns="http://www.w3.org/2000/svg"
        fill="var(--gold)"
        stroke="var(--gold)"
        preserveAspectRatio="xMidYMin meet"
      >
        <rect x="40" y="0" width="20" height="10" />
        <ellipse cx="50" cy="45" rx="40" ry="40" />

      </svg>
      {iconPath && <img className="button-icon" src={iconPath} alt="" />}
    </span>
    <p>{accentText}</p>
    </>
  )
}