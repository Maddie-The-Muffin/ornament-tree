import Modal from "./Modal";

function CloseModal({ onConfirm, onGoBack }) {

    return (
            <Modal className="modal-card" onClose={onGoBack} aria-label="Editor close confirmation">
                <p>Are you sure you want to close the ornament editor?</p>
                <p>Unsaved changes will be lost!</p>
                <div className="close-wrapper">
                    <button className="primary" onClick={onGoBack}>No, go back</button>
                    <button className="primary" onClick={onConfirm}>Yes, I'm sure</button>
                </div>
            </Modal>
    )
}

export default CloseModal;