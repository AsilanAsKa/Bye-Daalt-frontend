import { Link, useRouteError } from 'react-router-dom';
import { TriangleAlert } from 'lucide-react';

/** Router доторх барьж аваагүй алдаа (render алдаа, lazy chunk татаж чадаагүй гэх мэт). */
export default function RouteErrorPage() {
  const error = useRouteError();
  if (import.meta.env.DEV) console.error(error);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-bg px-4 text-center">
      <span className="flex rounded-lg bg-danger-50 p-3 text-danger">
        <TriangleAlert size={24} />
      </span>
      <h1 className="text-2xl font-bold tracking-display text-text">Алдаа гарлаа</h1>
      <p className="text-sm text-muted">Хуудсыг дахин ачаалж үзнэ үү.</p>
      <div className="mt-2 flex gap-2">
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="rounded-md bg-primary px-[18px] py-3 text-sm font-semibold text-surface hover:bg-primary-hover"
        >
          Дахин ачаалах
        </button>
        <Link
          to="/"
          className="rounded-md border border-border-strong bg-surface px-[18px] py-3 text-sm font-semibold text-text hover:bg-surface-2"
        >
          Нүүр хуудас
        </Link>
      </div>
    </div>
  );
}
