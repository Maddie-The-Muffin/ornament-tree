function CloseModal({ onConfirm, onGoBack }) {

    return (
        <div className="overlay">
            <div className="card modal-card" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
                <p>Are you sure you want to close the ornament editor?</p>
                <p>Unsaved changes will be lost!</p>
                <div className="close-wrapper">
                    <button className="primary" onClick={onConfirm}>Yes, I'm sure</button>
                    <button className="primary" onClick={onGoBack}>No, go back</button>
                </div>
            </div>
        </div>
    )
}

export default CloseModal;