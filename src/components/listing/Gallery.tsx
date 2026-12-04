import { useState } from 'react';
import { ChevronLeft, ChevronRight, Grid2x2, ImageOff } from 'lucide-react';
import type { ListingPhoto } from '@/api/types';
import { Modal } from '@/components/ui/Modal';

/** 03 дэлгэцийн зургийн сүлжээ: 1 том + 4 жижиг, «Бүх зураг (N)». */
export function Gallery({ photos, title }: { photos: ListingPhoto[]; title: string }) {
  const [open, setOpen] = useState<number | null>(null);

  if (!photos.length) {
    return (
      <div className="flex h-[280px] flex-col items-center justify-center gap-2 rounded-lg bg-surface-2 text-subtle sm:h-[440px]">
        <ImageOff size={36} />
        <span className="text-sm">Зураг оруулаагүй</span>
      </div>
    );
  }

  const [first, ...rest] = photos;
  const small = rest.slice(0, 4);

  return (
    <>
      <div className="relative grid h-[280px] grid-cols-1 gap-2 overflow-hidden rounded-lg sm:h-[440px] md:grid-cols-2">
        <button type="button" onClick={() => setOpen(0)} className="h-full overflow-hidden">
          <img src={first.url} alt={title} className="h-full w-full object-cover transition-opacity hover:opacity-95" />
        </button>
        {small.length > 0 && (
          <div className={`hidden gap-2 md:grid ${small.length > 1 ? 'grid-cols-2' : 'grid-cols-1'} ${small.length > 2 ? 'grid-rows-2' : 'grid-rows-1'}`}>
            {small.map((p, i) => (
              <button key={p.id} type="button" onClick={() => setOpen(i + 1)} className="h-full overflow-hidden">
                <img src={p.url} alt="" loading="lazy" className="h-full w-full object-cover transition-opacity hover:opacity-95" />
              </button>
            ))}
          </div>
        )}
        <button
          type="button"
          onClick={() => setOpen(0)}
          className="absolute bottom-4 right-4 flex items-center gap-2 rounded-md bg-surface px-3 py-2 text-[13px] font-semibold text-text shadow-card hover:bg-surface-2"
        >
          <Grid2x2 size={16} />
          Бүх зураг ({photos.length})
        </button>
      </div>
      <Lightbox photos={photos} index={open} onIndex={setOpen} title={title} />
    </>
  );
}

function Lightbox({ photos, index, onIndex, title }: { photos: ListingPhoto[]; index: number | null; onIndex: (i: number | null) => void; title: string }) {
  if (index === null) return null;
  const go = (d: number) => onIndex((index + d + photos.length) % photos.length);
  return (
    <Modal open onClose={() => onIndex(null)} title={`${title} — ${index + 1}/${photos.length}`} width={1100}>
      <div
        className="relative"
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') go(1);
          if (e.key === 'ArrowLeft') go(-1);
        }}
      >
        <img src={photos[index].url} alt="" className="max-h-[70vh] w-full rounded-md bg-surface-2 object-contain" />
        {photos.length > 1 && (
          <>
            <button type="button" onClick={() => go(-1)} aria-label="Өмнөх" className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-surface p-2 shadow-popover">
              <ChevronLeft size={20} />
            </button>
            <button type="button" onClick={() => go(1)} aria-label="Дараах" className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-surface p-2 shadow-popover">
              <ChevronRight size={20} />
            </button>
          </>
        )}
      </div>
      <div className="mt-4 flex gap-2 overflow-x-auto">
        {photos.map((p, i) => (
          <button key={p.id} type="button" onClick={() => onIndex(i)} className={`h-16 w-24 shrink-0 overflow-hidden rounded-sm ${i === index ? 'ring-2 ring-primary' : 'opacity-70 hover:opacity-100'}`}>
            <img src={p.url} alt="" className="h-full w-full object-cover" />
          </button>
        ))}
      </div>
    </Modal>
  );
}
