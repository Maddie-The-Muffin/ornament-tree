function CloseModal({ onClose }) {

    return (
        <div className="overlay">
            <div className="card modal-card" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
                <button className="close-button" onClick={onClose} aria-label="Close">×</button>
            </div>
        </div>
    )
}

export default CloseModal;