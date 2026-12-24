import Modal from "./Modal";

function ThankYouModal({onClose}) {
    return (
            <Modal className="modal-card" onClose={onClose} aria-labelledby="thankyou-title">
                <button className="close-button" onClick={onClose} aria-label="Close">×</button>
                <div className="thankyou-wrapper">
                    <h2 id="thankyou-title">Thank you for your ornament!</h2>
                    <p>Others will see it once it's approved.</p>

                    <p>* Your ornament is only displayed locally for now; on refresh, you will be unable to see your ornament 
                        until it is approved.
                    </p>
                </div>
            </Modal>
    )
}

export default ThankYouModal;