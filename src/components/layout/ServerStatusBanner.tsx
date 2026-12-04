import { useEffect } from 'react';
import { RefreshCw, ServerCrash } from 'lucide-react';
import { useServerStatus, wakeServer } from '@/lib/serverStatus';
import { Spinner } from '@/components/ui/Spinner';

/**
 * Backend унтсан үед «Сервер асаж байна…» гэсэн мэдээлэл харуулна.
 * Энэ нь алдаа биш, зүгээр хүлээлгэ.
 */
export function ServerStatusBanner() {
  const status = useServerStatus();

  useEffect(() => {
    void wakeServer();
  }, []);

  if (status === 'waking') {
    return (
      <div className="pointer-events-none fixed inset-x-0 top-3 z-[90] flex justify-center px-4">
        <div
          role="status"
          className="pointer-events-auto flex items-center gap-3 rounded-full bg-navy px-4 py-2.5 text-sm text-surface shadow-popover"
        >
          <Spinner size={16} className="text-surface" label="Сервер асаж байна" />
          <span>
            <span className="font-semibold">Сервер асаж байна…</span>
            <span className="hidden text-subtle sm:inline"> Эхний ачаалалт 1 минут орчим үргэлжилж магадгүй.</span>
          </span>
        </div>
      </div>
    );
  }

  if (status === 'down') {
    return (
      <div className="pointer-events-none fixed inset-x-0 top-3 z-[90] flex justify-center px-4">
        <div
          role="alert"
          className="pointer-events-auto flex items-center gap-3 rounded-full border border-danger-50 bg-surface py-2 pl-4 pr-2 text-sm text-text shadow-popover"
        >
          <ServerCrash size={16} className="text-danger" />
          <span>Сервертэй холбогдож чадсангүй.</span>
          <button
            type="button"
            onClick={() => void wakeServer()}
            className="flex items-center gap-1.5 rounded-full bg-primary-50 px-3 py-1.5 font-semibold text-primary hover:bg-primary-100"
          >
            <RefreshCw size={14} />
            Дахин оролдох
          </button>
        </div>
      </div>
    );
  }

  return null;
}
