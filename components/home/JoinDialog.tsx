"use client";

import { useEffect, useRef, useState } from "react";

export function JoinDialog({ initiallyOpen = false }: { initiallyOpen?: boolean }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (initiallyOpen && dialogRef.current && !dialogRef.current.open) {
      dialogRef.current.showModal();
      setOpen(true);
    }
  }, [initiallyOpen]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onClose = () => setOpen(false);
    dialog.addEventListener("close", onClose);
    return () => dialog.removeEventListener("close", onClose);
  }, []);

  return (
    <dialog className="join-choice" id="join-choice" aria-labelledby="join-choice-title" ref={dialogRef}>
      <h2 id="join-choice-title">Join Our Squad</h2>
      <div className="join-choice-actions">
        <a className="btn-primary" href="#membership" onClick={() => dialogRef.current?.close()}>
          Membership
        </a>
        <a className="btn-outline" href="#contact" onClick={() => dialogRef.current?.close()}>
          Contact
        </a>
      </div>
      <button
        className="join-choice-close"
        type="button"
        aria-label="Close"
        onClick={() => dialogRef.current?.close()}
      >
        ×
      </button>
      {open ? null : null}
    </dialog>
  );
}
