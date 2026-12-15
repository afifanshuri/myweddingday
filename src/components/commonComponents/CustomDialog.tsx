"use client";
import { useEffect, useId, useRef } from "react";
import { FiX } from "react-icons/fi";
import { useT } from "@/i18n";
import MainButton from "@/components/commonComponents/MainButton";


type CustomDialogProps = {
  open: boolean;
  /** Cancel, the close icon, Escape and a click outside all call this (not while busy). */
  onClose: () => void;
  onConfirm?: () => void | Promise<void>;
  busy?: boolean;
  title: string;
  /** Button text; defaults to Cancel and Confirm. */
  cancelLabel?: string;
  confirmLabel?: string;
  children: React.ReactNode;
};

export default function CustomDialog({
  open,
  onClose,
  onConfirm,
  title,
  children,
  cancelLabel,
  confirmLabel,
  busy = false,
}: CustomDialogProps) {
  const t = useT();
  const titleId = useId();
  const cancelButton = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  // Read by the Escape handler without re-running the effect (which would move focus again).
  const closeRef = useRef({ onClose, busy });
  useEffect(() => { closeRef.current = { onClose, busy }; });

  // Native modal: the browser keeps focus inside and makes the page behind inert (WCAG 2.1.2, 2.4.11).
  // Escape fires "cancel" (handled below); the page behind doesn't scroll; focus goes to Cancel and back after.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog) return;
    const previous = document.activeElement as HTMLElement | null;
    dialog.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    cancelButton.current?.focus();
    return () => {
      dialog.close();
      document.body.style.overflow = overflow;
      previous?.focus();
    };
  }, [open]);

  if (!open) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-busy={busy}
      className="m-auto max-h-[calc(100%-2rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-xl bg-white p-0 shadow-xl backdrop:bg-black/50"
      onCancel={(e) => { e.preventDefault(); if (!closeRef.current.busy) closeRef.current.onClose(); }}
      // A click on the dialog element itself (not its content) is a click on the backdrop.
      onClick={(e) => { if (e.target === e.currentTarget && !busy) onClose(); }}
    >
      <div className="p-5 sm:p-6">
        <div className="mb-4 flex items-start justify-between gap-3">
          <h2 id={titleId} className="text-xl font-semibold">{title}</h2>
          <MainButton variant="ghost" size="icon" disabled={busy} onClick={onClose}
            aria-label={t.common.close} title={t.common.close} className="-mr-2 -mt-1 shrink-0">
            <FiX aria-hidden="true" />
          </MainButton>
        </div>

        <div>{children}</div>

        {/* Same order at every size, so what's seen matches Tab and screen-reader order (WCAG 2.4.3, 1.3.2).
            Phones: full-width buttons, the main one last, at the bottom near the thumb. */}
        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-end">
          <MainButton variant="secondary"
            ref={cancelButton}
            type="button"
            className="w-full sm:w-auto"
            disabled={busy}
            onClick={onClose}
          >
            {cancelLabel ?? t.common.cancel}
          </MainButton>

          <MainButton
            type="button"
            className="w-full sm:w-auto"
            disabled={busy}
            onClick={() => {
              if (onConfirm) onConfirm();
              else onClose();
            }}
          >
            {busy ? t.common.saving : confirmLabel ?? t.common.confirm}
          </MainButton>
        </div>
      </div>
    </dialog>
  );
}
