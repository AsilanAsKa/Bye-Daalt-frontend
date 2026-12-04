import { useCallback, useRef, useState, type ReactNode } from 'react';
import { TriangleAlert } from 'lucide-react';
import { Modal } from './Modal';
import { Button } from './Button';
import { ConfirmContext, type ConfirmOptions } from './confirm-context';

/** Бүх устгах үйлдлийн өмнөх баталгаажуулах цонх. */
export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [options, setOptions] = useState<ConfirmOptions | null>(null);
  const resolver = useRef<((v: boolean) => void) | null>(null);

  const confirm = useCallback((opts: ConfirmOptions) => {
    setOptions(opts);
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve;
    });
  }, []);

  const close = (value: boolean) => {
    resolver.current?.(value);
    resolver.current = null;
    setOptions(null);
  };

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <Modal open={!!options} onClose={() => close(false)} title={options?.title ?? ''} width={440}>
        {options && (
          <div className="flex flex-col gap-6">
            {options.message && (
              <div className="flex gap-3">
                {options.danger && (
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-danger-50 text-danger">
                    <TriangleAlert size={18} />
                  </span>
                )}
                <p className="text-sm leading-relaxed text-text-2">{options.message}</p>
              </div>
            )}
            <div className="flex gap-2.5">
              <Button variant="secondary" fullWidth className="flex-1" onClick={() => close(false)}>
                {options.cancelLabel ?? 'Болих'}
              </Button>
              <Button
                variant={options.danger ? 'danger' : 'primary'}
                fullWidth
                className={`flex-1 ${options.danger ? '!bg-danger !text-surface hover:!opacity-90' : ''}`}
                onClick={() => close(true)}
              >
                {options.confirmLabel ?? 'Тийм'}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </ConfirmContext.Provider>
  );
}
