import { useEffect, useRef } from "react";
import ui from "../css/ui.module.css";
import Button from "./Button";

// A small "are you sure?" sheet for actions that can't be undone easily.
export default function ConfirmDialog({
    title,
    text,
    confirmText = "Confirm",
    cancelText = "Go Back",
    danger,
    busy,
    onConfirm,
    onCancel,
}) {
    const cancelRef = useRef(null);

    useEffect(() => {
        cancelRef.current?.focus();
        const onKey = (e) => e.key === "Escape" && onCancel();
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, [onCancel]);

    return (
        <div className={ui["backdrop"]} onMouseDown={(e) => e.target === e.currentTarget && onCancel()}>
            <div className={ui["dialog"]} role="alertdialog" aria-modal="true" aria-labelledby="dialog-title">
                <p id="dialog-title" className={ui["dialog-title"]}>{title}</p>
                {text && <p className={ui["dialog-text"]}>{text}</p>}
                <Button text={confirmText} variant={danger ? "danger-solid" : "primary"} onClick={onConfirm} loading={busy} />
                <Button text={cancelText} variant="secondary" onClick={onCancel} ref={cancelRef} />
            </div>
        </div>
    );
}
