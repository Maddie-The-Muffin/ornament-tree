import { useRef, useState } from 'react'
import Modal from './Modal';

export const CANVAS_SIZE = 128 // the drawing's real resolution, in pixels

const ORNAMENT_COLORS = [
  { name: 'Red', value: '#c0392b' },
  { name: 'Yellow', value: '#d4a017' },
  { name: 'Blue', value: '#2e86c1' },
  { name: 'Purple', value: '#8e44ad' },
  { name: 'Green', value: '#16a085' },
  { name: 'Orange', value: '#e67e22' },
  { name: 'White', value: '#ecf0f1' },
  { name: 'Dark Gray', value: '#2c3e50' },
];
const MAX_UNDO_SIZE = 100;
const PEN_SIZES = [2, 4, 6];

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
  const undoSteps = useRef([]);
  const [ornamentColor, setOrnamentColor] = useState(ORNAMENT_COLORS[0].value)
  const [penColor, setPenColor] = useState('#ffffff')
  const [penSize, setPenSize] = useState(PEN_SIZES[0]);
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
  const curPointer = useRef(-1);
  const prevPoint = useRef(null);

  function addUndoStep() {
    const ctx = getCtx();
    if (undoSteps.current.length >= MAX_UNDO_SIZE)
      undoSteps.current.shift(); // remove the oldest undo
    undoSteps.current.push(ctx.getImageData(0, 0, CANVAS_SIZE, CANVAS_SIZE));
  }
  

  function handlePointerDown(event) {
    if (isDrawing.current) // ignore additional pointer down events if already drawing
      return;

    if (event.button !== 0) // ignore right clicks
      return;

    const ctx = getCtx();

    event.currentTarget.setPointerCapture(event.pointerId);
    isDrawing.current = true;
    curPointer.current = event.pointerId;
    
    addUndoStep();

    // set context settings;
    ctx.lineCap = "round";
    ctx.strokeStyle = penColor;
    ctx.lineWidth = penSize;
    ctx.globalCompositeOperation = tool === "eraser" ? "destination-out" : "source-over";

    // start drawing
    const start = getCanvasPoint(canvasRef.current, event);
    prevPoint.current = start;
    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.lineTo(start.x, start.y);
    ctx.stroke(); // allows for single taps to render as dots
  }

  function handlePointerMove(event) {
    if (!isDrawing.current)
      return;

    if (event.pointerId !== curPointer.current) // ignore moves from other pointers
      return;

    const ctx = getCtx();
    
      ctx.beginPath();
      ctx.moveTo(prevPoint.current.x, prevPoint.current.y);
      const cur = getCanvasPoint(canvasRef.current, event);
      ctx.lineTo(cur.x, cur.y);
      ctx.stroke(); 
      prevPoint.current = cur;
  }

  function handlePointerUp(event) {
    if (event.pointerId !== curPointer.current) // ignore moves from other pointers
      return;

    isDrawing.current = false;
    curPointer.current = -1;
  }

  function handleUndo() {
    const ctx = getCtx();

    if (undoSteps.current === null || undoSteps.current.length === 0)
      return;

    ctx.putImageData(undoSteps.current.pop(), 0, 0);
  }

  function handleClear() {
    const ctx = getCtx();

    addUndoStep();
    
    ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
  }

  function isTransparent() {
    const ctx = getCtx();
      let transparent = true;
      const imageData = ctx.getImageData(0, 0, CANVAS_SIZE, CANVAS_SIZE);
      // check every 4th value in imageData.data, as it corresponds to the alpha
      for(let i = 3; i < imageData.data.length; i += 4) {
        if (imageData.data[i] !== 0) {
          transparent = false;
          break;
        }
      }

      return transparent;
  }

  async function handleSubmit() {
    setSubmitting(true)
    setError(null)
    try {
      

      if (isTransparent())
        throw new Error("Oops! You can't submit a blank ornament!");

      // The drawing is exported as a transparent PNG; the ornament color is stored separately.
      const image = canvasRef.current.toDataURL('image/png')
      await onSubmit({ color: ornamentColor, image })
    } catch (err) {
      setError(err.message)
      setSubmitting(false)
    }
  }

  function handleClose() {
    // on close is a function that takes a bool to check if the canvaas is transparent or not
    // to decide whether to show the "are you sure you wanna exit" modal
    onClose(isTransparent());
  }

  return (
      <Modal className="editor-card" onClose={handleClose} aria-labelledby="editor-title">
        <button className="close-button" onClick={handleClose} aria-label="Close">×</button>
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
            role="img"
            aria-label="Ornament drawing canvas"
          />
        </div>

        <fieldset className="editor-row">
          <legend>Ornament color</legend>
          {/* c = { name: 'string', value: '#rgbhex' } */}
          {ORNAMENT_COLORS.map((c) => (
            <button
              key={c.name}
              className={`swatch ${c.value === ornamentColor ? 'is-selected' : ''}`}
              style={{ background: c.value }}
              onClick={() => setOrnamentColor(c.value)}
              aria-label={`Ornament color ${c.name}`}
              aria-pressed={c.value === ornamentColor}
            />
          ))}
        </fieldset>

        <fieldset className="editor-row">
          <legend>Tools</legend>
          <button className={`tool ${tool === 'pen' ? 'is-selected' : ''}`} onClick={() => setTool('pen')} aria-pressed={tool ==='pen'}>
            ✏️ Pen
          </button>
          <label className="pen-color" title="Pen color">
            <input type="color" value={penColor} onChange={(e) => setPenColor(e.target.value)} />
          </label>
          <button className={`tool ${tool === 'eraser' ? 'is-selected' : ''}`} onClick={() => setTool('eraser')} aria-pressed={tool === 'eraser'}>
            🧽 Eraser
          </button>
        </fieldset>

        <fieldset className='editor-row'>
          <legend>Pen size</legend>
          {/* add circles to size buttons to show the radius of the pen stroke */}
          {PEN_SIZES.map(size => 
            (<button className={`tool ${penSize === size ? 'is-selected' : ''}`} onClick={() => setPenSize(size)} key={size} aria-label={`Size: ${size}`} aria-pressed={penSize === size}>
              <svg
                viewBox={`0 0 ${PEN_SIZES[PEN_SIZES.length - 1] * 2} ${PEN_SIZES[PEN_SIZES.length - 1] * 2}`}
                xmlns="http://www.w3.org/2000/svg"
                fill={ penSize !== size ? 'var(--card-text)' : 'white' }
                preserveAspectRatio='xMidYMin meet'>
                  <ellipse cx={PEN_SIZES[PEN_SIZES.length - 1]} cy={PEN_SIZES[PEN_SIZES.length - 1]} ry={size} rx={size} />
              </svg>
            </button>
          ))}
        </fieldset>

        <fieldset className='editor-row'>
          <legend>Canvas tools</legend>
          <button className="tool" onClick={handleUndo}>↶ Undo</button>
          <button className="tool" onClick={handleClear}>Clear</button>
        </fieldset>

        {error && <p className="error" role="alert">{error}</p>}

        <button className="primary" onClick={handleSubmit} disabled={submitting}>
          {submitting ? 'Hanging it up…' : 'Submit'}
        </button>
        <p className="fine-print">Once submitted, ornaments can't be edited or retrieved.</p>
      </Modal>
  )
}
