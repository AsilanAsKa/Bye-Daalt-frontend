import { Spinner } from './Spinner';

interface PageLoaderProps {
  text?: string;
}

/** Хуудас бүхэлдээ ачаалж байх үеийн төлөв. */
export function PageLoader({ text = 'Ачаалж байна…' }: PageLoaderProps) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 py-16">
      <Spinner size={28} />
      <p className="text-sm text-muted">{text}</p>
    </div>
  );
}
