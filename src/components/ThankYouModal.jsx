function ThankYouModal({onClose}) {
    return (
        <div className="overlay">
            <div className="card modal-card" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
                <button className="close-button" onClick={onClose} aria-label="Close">×</button>
                <div className="thankyou-wrapper">
                    <h2>Thank you for your ornament!</h2>
                    <p>Others will see it once it's approved.</p>

                    <p>* Your ornament is only displayed locally for now; on refresh, you will be unable to see your ornament 
                        until it is approved.
                    </p>
                </div>
            </div>
        </div>
    )
}

export default ThankYouModal;