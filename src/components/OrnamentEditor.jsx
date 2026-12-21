import { useRef, useState } from 'react'

export const CANVAS_SIZE = 128 // the drawing's real resolution, in pixels

const ORNAMENT_COLORS = ['#c0392b', '#d4a017', '#2e86c1', '#8e44ad', '#16a085', '#e67e22', '#ecf0f1', '#2c3e50']

/**
 * Converts a pointer event's screen position into canvas pixel coordinates.
 * The canvas is 128x128 internally but displayed much larger by CSS, so we must scale.
 * (Without this, your strokes land in the wrong place. A classic canvas trap.)
 */
function getCanvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect()
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.height,
  }
}

export default function OrnamentEditor({ onSubmit, onClose }) {
  const canvasRef = useRef(null)
  const snapshot = useRef([]);
  const [ornamentColor, setOrnamentColor] = useState(ORNAMENT_COLORS[0])
  const [penColor, setPenColor] = useState('#ffffff')
  const [tool, setTool] = useState('pen') // 'pen' | 'eraser'
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  const getCtx = () => canvasRef.current.getContext('2d');

  // ------------------------------------------------------------------
  // 🎨 YOUR PART: the drawing logic. Everything below the TODOs is wired
  // up to the canvas and buttons already; it just doesn't do anything yet.
  //
  // Useful pieces:
  //   const ctx = canvasRef.current.getContext('2d')
  //   getCanvasPoint(canvasRef.current, event) -> { x, y } in canvas pixels
  //   ctx.beginPath(), ctx.moveTo(x, y), ctx.lineTo(x, y), ctx.stroke()
  //   ctx.lineWidth, ctx.lineCap = 'round', ctx.strokeStyle = penColor
  //   Eraser: ctx.globalCompositeOperation = 'destination-out'
  //           (and 'source-over' for the pen). This makes erased pixels
  //           transparent, so the ornament color shows through.
  //   Undo:   ctx.getImageData(0, 0, CANVAS_SIZE, CANVAS_SIZE) to snapshot,
  //           ctx.putImageData(snapshot, 0, 0) to restore.
  //
  // Hints:
  //   - Track "is the pointer down?" in a useRef, not useState: it changes on
  //     every move event and nothing needs to re-render because of it.
  //   - Call event.currentTarget.setPointerCapture(event.pointerId) in
  //     pointerdown so the stroke continues if the finger leaves the canvas.
  //   - Take an undo snapshot at the START of each stroke (in pointerdown).
  //   - A single tap with no movement should still leave a dot.
  // ------------------------------------------------------------------

  const isDrawing = useRef(false);
  

  function handlePointerDown(event) {
    // TODO: save an undo snapshot, start a new path at the pointer position
    const ctx = getCtx();

    console.log("hewllo!");
    event.currentTarget.setPointerCapture(event.pointerId);
    isDrawing.current = true;
    snapshot.current.push(ctx.getImageData(0, 0, CANVAS_SIZE, CANVAS_SIZE));

    // set context settings;
    ctx.lineCap = "round";
    ctx.strokeStyle = penColor;
    ctx.lineWidth = 4;
    ctx.globalCompositeOperation = tool === "eraser" ? "destination-out" : "source-over";

    // start drawing
    const start = getCanvasPoint(canvasRef.current, event);
    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.lineTo(start.x, start.y);
    ctx.stroke();
  }

  function handlePointerMove(event) {
    const ctx = getCtx();

    // TODO: if drawing, draw a line to the new pointer position
    const cur = getCanvasPoint(canvasRef.current, event);
    
    if (isDrawing.current) {
      console.log("draw draw draw");
      ctx.lineTo(cur.x, cur.y);
      ctx.moveTo(cur.x, cur.y);
      
      ctx.stroke();
    }
  }

  function handlePointerUp(event) {
    // TODO: stop drawing
    isDrawing.current = false;
  }

  function handleUndo() {
    const ctx = getCtx();

    if (snapshot.current === null || snapshot.current.length === 0)
      return;

    ctx.putImageData(snapshot.current.pop(), 0, 0);
  }

  async function handleSubmit() {
    setSubmitting(true)
    setError(null)
    try {
      // The drawing is exported as a transparent PNG; the ornament color is stored separately.
      const image = canvasRef.current.toDataURL('image/png')
      await onSubmit({ color: ornamentColor, image })
    } catch (err) {
      setError(err.message)
      setSubmitting(false)
    }
  }

  return (
    <div className="overlay">
      <div className="card editor-card" role="dialog" aria-modal="true" aria-labelledby="editor-title">
        <button className="close-button" onClick={onClose} aria-label="Close">×</button>
        <h2 id="editor-title">Design your ornament</h2>

        <div className="editor-canvas-wrap" style={{ '--ornament-color': ornamentColor }}>
          <canvas
            ref={canvasRef}
            width={CANVAS_SIZE}
            height={CANVAS_SIZE}
            className="editor-canvas"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
          />
        </div>

        <fieldset className="editor-row">
          <legend>Ornament</legend>
          {ORNAMENT_COLORS.map((c) => (
            <button
              key={c}
              className={`swatch ${c === ornamentColor ? 'is-selected' : ''}`}
              style={{ background: c }}
              onClick={() => setOrnamentColor(c)}
              aria-label={`Ornament color ${c}`}
            />
          ))}
        </fieldset>

        <fieldset className="editor-row">
          <legend>Tools</legend>
          <button className={`tool ${tool === 'pen' ? 'is-selected' : ''}`} onClick={() => setTool('pen')}>
            ✏️ Pen
          </button>
          <label className="pen-color" title="Pen color">
            <input type="color" value={penColor} onChange={(e) => setPenColor(e.target.value)} />
          </label>
          <button className={`tool ${tool === 'eraser' ? 'is-selected' : ''}`} onClick={() => setTool('eraser')}>
            🧽 Eraser
          </button>
          <button className="tool" onClick={handleUndo}>↶ Undo</button>
        </fieldset>

        {error && <p className="error">{error}</p>}

        <button className="primary" onClick={handleSubmit} disabled={submitting}>
          {submitting ? 'Hanging it up…' : 'Submit'}
        </button>
        <p className="fine-print">Once submitted, ornaments can't be edited or retrieved.</p>
      </div>
    </div>
  )
}
