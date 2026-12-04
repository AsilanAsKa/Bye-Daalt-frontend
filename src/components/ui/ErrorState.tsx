import { RefreshCw, TriangleAlert } from 'lucide-react';
import { errorMessage } from '@/lib/errors';
import { Button } from './Button';

/** Query алдаа: монгол мессеж + «Дахин оролдох». */
export function ErrorState({ error, onRetry, className = '' }: { error: unknown; onRetry?: () => void; className?: string }) {
  return (
    <div className={`flex flex-col items-center justify-center gap-3 px-6 py-14 text-center ${className}`}>
      <span className="flex rounded-lg bg-danger-50 p-3 text-danger">
        <TriangleAlert size={24} />
      </span>
      <p className="max-w-md text-sm text-text-2">{errorMessage(error)}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" icon={RefreshCw} onClick={onRetry}>
          Дахин оролдох
        </Button>
      )}
    </div>
  );
}
