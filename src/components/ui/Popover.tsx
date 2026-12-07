import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

interface PopoverProps {
  /** Товчлуурыг зурах функц: `open` төлөв, `toggle`. */
  trigger: (props: { open: boolean; toggle: () => void }) => ReactNode;
  children: (close: () => void) => ReactNode;
  align?: 'left' | 'right';
  className?: string;
}

const GAP = 8;
const MARGIN = 12;

/**
 * Энгийн dropdown панел: гадна дарахад, Esc дарахад хаагдана.
 * Панел нь `body` руу portal-аар гарна — эцэг элементийн `overflow` (шүүлтүүрийн хэвтээ гүйлгээ)
 * болон газрын зургийн z-index (Leaflet 400–1000) түүнийг таслахгүй, дарахгүй.
 */
export function Popover({ trigger, children, align = 'left', className = '' }: PopoverProps) {
  const [open, setOpen] = useState(false);
  const anchorRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // Товчны байрлалаас тооцно; дэлгэцийн ирмэгээс гарвал дотогш нь шахна.
  const place = useCallback(() => {
    const anchor = anchorRef.current?.getBoundingClientRect();
    const panel = panelRef.current;
    if (!anchor || !panel) return;
    const width = panel.offsetWidth;
    const vw = document.documentElement.clientWidth;
    let left = align === 'right' ? anchor.right - width : anchor.left;
    left = Math.max(MARGIN, Math.min(left, vw - width - MARGIN));
    // DOM-д шууд бичнэ (render дахин хийх шаардлагагүй).
    panel.style.top = `${anchor.bottom + GAP}px`;
    panel.style.left = `${left}px`;
    panel.style.visibility = 'visible';
  }, [align]);

  useLayoutEffect(() => {
    if (open) place();
  }, [open, place]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!anchorRef.current?.contains(t) && !panelRef.current?.contains(t)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    // Хуудас эсвэл шүүлтүүрийн мөр гүйлгэхэд, цонхны хэмжээ өөрчлөгдөхөд дагаж байрлана.
    window.addEventListener('scroll', place, true);
    window.addEventListener('resize', place);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', place, true);
      window.removeEventListener('resize', place);
    };
  }, [open, place]);

  return (
    <div ref={anchorRef} className="relative shrink-0">
      {trigger({ open, toggle: () => setOpen((o) => !o) })}
      {open &&
        createPortal(
          <div
            ref={panelRef}
            style={{ visibility: 'hidden' }}
            className={`fixed z-[1100] min-w-[220px] max-w-[calc(100vw-24px)] rounded-lg border border-border bg-surface p-2 shadow-popover ${className}`}
          >
            {children(() => setOpen(false))}
          </div>,
          document.body,
        )}
    </div>
  );
}
