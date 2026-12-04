# Design spec — унших заавар

Энэ JSON-ууд Figma plugin-ий дизайнаас шууд гарсан. Дэлгэц бүр нэг модтой (`root`), node бүр доорх хэлбэртэй.

## Node-ийн төрлүүд

| `type` | Утга | React-д |
|---|---|---|
| `frame` | Хайрцаг. `layout` байвал flex | `<div className="flex …">` |
| `text` | Текст: `text`, `font.size`, `font.weight`, `color`, `lineHeight`, `letterSpacing`, `align` | `<p>`, `<h1>`, `<span>` |
| `image` | Зураг: `photo` (түлхүүр), `url` (Unsplash, зөвхөн mock-д) | `<img className="object-cover">` |
| `component` | `components.json`-ий component-ийн instance. `texts` нь текстийн override, `icons` нь харагдах icon-ууд, `photo` нь зургийн override, `hidden` нь нуугдсан хэсгүүд | `<Button>`, `<Badge>`, `<ListingCard>`… |
| `map` | Газрын зураг: `pins` (`x`, `y` нь 0–1 харьцаа), `districtLabels`, `homePin`, `zoomControls`, `overlays` | react-leaflet |
| `rect` / `circle` | Энгийн дүрс (зурвас, цэг, progress bar) | `<div>` |
| `spacer` | Зай дүүргэгч | `flex-1` |
| `{ icon, size, color }` | Icon (lucide нэрээр) | `<Search size={18} className="text-muted" />` |

## Талбарууд

- `layout`:
  - `dir` нь `row` эсвэл `col` (flex-direction);
  - `gap` нь px;
  - `pad` нь `[top, right, bottom, left]` px;
  - `justify` нь гол тэнхлэг (`center`, `max` → end, `space_between`);
  - `align` нь хөндлөн тэнхлэг (`center`, `max` → end);
  - `wrap`, `rowGap`.
- `size.w` / `size.h`:
  - `"fill"` → эцэг хайрцгаа дүүргэнэ (`flex-1` эсвэл `w-full`);
  - `"hug"` → агуулгынхаа хэмжээтэй;
  - тоо → тогтмол px.
- `bg`, `color`, `border.color`:
  - **token-ий нэр** (`tokens.json → colors`), жишээ нь `"primary"`, `"text-2"`;
  - эсвэл `{ token, opacity }`;
  - эсвэл `{ gradient: [...] }`;
  - эсвэл `{ photo }` (дэвсгэр зураг).
- `border.sides` — зөвхөн заасан талууд (`["bottom"]` → `border-b`). `dashed: true` → тасархай.
- `radius` — px (`999` → `rounded-full`). `shadow` — CSS box-shadow утга.
- `abs: {x, y}` — эцэг хайрцаг дотор absolute байрлал (badge, хөвөгч товч, модал).
- `overflow: "hidden"` — зураг, хүснэгтийн булангийн тайралт.

## Анхаарах

- JSON дахь бүх текст, үнэ, нэр бол **жишээ өгөгдөл**. Бодит утга API-аас ирнэ (`docs/screen_endpoint_map.md`).
- Модал дэлгэцүүд (04, 14) нь доод хуудас + `overlay` + `modal` гэсэн бүтэцтэй. Код дээр зөвхөн модалыг component болгоно.
- `header` component-ийн `activeNav` нь идэвхтэй цэс. `variant: transparent` нь нүүр хуудасны hero дээрх тунгалаг хувилбар.
- 1440 px өргөнд зориулсан. Responsive хувилбарыг Claude Code өөрөө шийднэ.
