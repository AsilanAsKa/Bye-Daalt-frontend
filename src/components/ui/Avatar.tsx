interface AvatarProps {
  name: string;
  url?: string | null;
  size?: number;
  className?: string;
}

/** Зураггүй бол нэрийн эхний үсэг (primary-100 дэвсгэр). */
export function Avatar({ name, url, size = 32, className = '' }: AvatarProps) {
  const style = { width: size, height: size };
  if (url) {
    return <img src={url} alt="" style={style} className={`shrink-0 rounded-full object-cover ${className}`} />;
  }
  return (
    <span
      style={{ ...style, fontSize: Math.round(size * 0.4) }}
      className={`flex shrink-0 items-center justify-center rounded-full bg-primary-100 font-semibold text-primary ${className}`}
      aria-hidden
    >
      {initial(name)}
    </span>
  );
}

/** «Д. Сарангэрэл» → «С» (овгийн үсгийг алгасна). */
function initial(name: string) {
  const parts = name.trim().split(/\s+/);
  const last = parts[parts.length - 1] ?? '';
  return (last || name).charAt(0).toUpperCase();
}
