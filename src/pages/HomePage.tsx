import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';

/** Түр нүүр хуудас: тунгалаг header-ийг шалгах hero. 3-р алхамд 00 дэлгэцээр солигдоно. */
export default function HomePage() {
  return (
    <section className="flex min-h-[640px] flex-col items-center justify-center gap-6 bg-navy px-4 pb-16 pt-32 text-center">
      <h1 className="max-w-3xl text-4xl font-bold tracking-display text-surface sm:text-[56px] sm:leading-[1.1]">
        Дараагийн гэрээ нэгж үнээр нь харьцуулж олоорой
      </h1>
      <p className="max-w-2xl text-lg text-surface/80">
        Түрээсийн болон худалдах зарыг газрын зураг дээр харж, ₮/м²-ээр нь шууд жишээрэй.
      </p>
      <Link
        to="/search?listingType=RENT"
        className="flex items-center gap-2 rounded-md bg-primary px-[18px] py-3 text-sm font-semibold text-surface hover:bg-primary-hover"
      >
        <Search size={18} />
        Хайх
      </Link>
    </section>
  );
}
