import { Construction } from 'lucide-react';

interface PagePlaceholderProps {
  title: string;
  /** docs/design/png дахь дэлгэцийн дугаар. */
  screen: string;
}

/** 3-р алхамд дизайны дагуу хийгдэх хүртэлх түр хуудас. */
export function PagePlaceholder({ title, screen }: PagePlaceholderProps) {
  return (
    <div className="mx-auto flex w-full max-w-frame flex-1 flex-col items-center justify-center gap-3 px-4 py-24 text-center sm:px-6 xl:px-page">
      <span className="flex rounded-lg bg-primary-50 p-3 text-primary">
        <Construction size={24} />
      </span>
      <h1 className="text-2xl font-bold tracking-display text-text">{title}</h1>
      <p className="text-sm text-muted">Дизайны {screen} дэлгэц — удахгүй.</p>
    </div>
  );
}
