import { useRef, useLayoutEffect } from 'react'

function Modal({ onClose, closeOnBackdrop = false, className = '', children,
  ...props }) {
    const dialogRef = useRef(null);

    useLayoutEffect(() => {
      const dialog = dialogRef.current;
      dialog.showModal();
      return () => dialog.close();
    }, []);

    // handleKeyDown handles repeated escape presses
    function handleKeyDown(e) {
        if (e.key === "Escape") {
            handleCancel(e);
        }
    }

    function handleCancel(e) {
        e.preventDefault();
        onClose();
    }

    function handleClick(e) {
        if (closeOnBackdrop && e.target === e.currentTarget) {
            onClose();
        }
    }

    return (
      <dialog ref={dialogRef} className="overlay" {...props} onKeyDown={handleKeyDown} onCancel={handleCancel} onClick={handleClick}>
        <div className={`card ${className}`}>{children}</div>
      </dialog>
    )
}

export default Modal;