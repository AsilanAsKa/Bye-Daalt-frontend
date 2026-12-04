import { Link } from 'react-router-dom';
import { SearchX } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 px-4 py-24 text-center">
      <span className="flex rounded-lg bg-surface-2 p-3 text-muted">
        <SearchX size={24} />
      </span>
      <h1 className="text-2xl font-bold tracking-display text-text">Хуудас олдсонгүй</h1>
      <p className="text-sm text-muted">Таны хайсан хуудас байхгүй эсвэл зөөгдсөн байна.</p>
      <Link to="/" className="mt-2 text-sm font-semibold text-primary hover:text-primary-hover">
        Нүүр хуудас руу буцах
      </Link>
    </div>
  );
}
