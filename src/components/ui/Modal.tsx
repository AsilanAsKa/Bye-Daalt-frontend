import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  children: ReactNode;
  /** px. Анхдагч 560 (04 дэлгэцийн модал). */
  width?: number;
  /** Илгээж байх үед хаахыг хориглоно. */
  dismissable?: boolean;
}

/** 04, 14 дэлгэцийн модал: overlay + 24px radius, shadow-modal, баруун дээд буланд хаах товч. */
export function Modal({ open, onClose, title, children, width = 560, dismissable = true }: ModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const prevFocus = document.activeElement as HTMLElement | null;
    // Эхний оролтын талбар руу, эсвэл панел руу focus.
    const first = panelRef.current?.querySelector<HTMLElement>('input, textarea, select, button:not([data-close])');
    (first ?? panelRef.current)?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && dismissable) onCloseRef.current();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKey);
      prevFocus?.focus?.();
    };
  }, [open, dismissable]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto bg-overlay/70 px-4 py-10 sm:items-center">
      <div className="fixed inset-0" aria-hidden onClick={() => dismissable && onClose()} />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        tabIndex={-1}
        style={{ maxWidth: width }}
        className="relative w-full rounded-2xl bg-surface p-6 shadow-modal focus:outline-none sm:p-8"
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <h2 className="text-[22px] font-bold leading-tight tracking-snug text-text">{title}</h2>
          <button
            type="button"
            data-close
            onClick={onClose}
            disabled={!dismissable}
            aria-label="Хаах"
            className="flex shrink-0 rounded-full bg-surface-2 p-2 text-text-2 hover:bg-border disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}
