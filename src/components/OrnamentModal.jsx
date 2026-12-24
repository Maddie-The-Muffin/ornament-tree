import Ornament from './Ornament.jsx'
import Modal from './Modal.jsx'

// The enlarged view shown when you click an ornament on the tree.
export default function OrnamentModal({ ornament, onClose }) {
  return (
    <Modal onClose={onClose} closeOnBackdrop className='modal-card' aria-label="Ornament">
        <button className="close-button" onClick={onClose} aria-label="Close">×</button>
        <Ornament ornament={ornament} className="ornament-large" />
    </Modal>
  )
}
