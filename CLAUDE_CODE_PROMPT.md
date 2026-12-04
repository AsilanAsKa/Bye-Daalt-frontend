Энэ хавтсанд манай дипломын төслийн **frontend**-ийг бүтээнэ. Систем: «Үл хөдлөх хөрөнгө худалдах, түрээслэх зарын харьцуулалтын веб систем». Дизайн нь `docs/design/` хавтсанд (PNG зураг + JSON spec), backend нь бэлэн бөгөөд хост дээр ажиллаж байна. Чиний ажил: дизайны дэлгэцүүдийг React код болгож, бэлэн backend-тэй холбох. **Figma MCP ашиглахгүй** — дизайны бүх мэдээлэл файлд байгаа.

## Үнэний эх сурвалж (энэ дарааллаар)
1. **Backend-ийн `FRONTEND.md`** — https://github.com/Tumee2045/team10_backend/blob/main/FRONTEND.md
   Энэ репог хажуу хавтсанд clone хийгээд уншиж болно, гэхдээ **backend-ийн кодод хүрэхгүй**. Endpoint, хариуны хэлбэр, auth, төлөвийн дүрэм, WebSocket бүгд тэнд бий.
2. **Swagger** — https://team10-backend-wdhj.onrender.com/api/docs, JSON нь `/api/docs-json`. Талбарын нэр, төрөл энд яг байгаа.
3. **`docs/screen_endpoint_map.md`** — дэлгэц бүр аль endpoint-ийг ашиглах, backend-д байхгүй зүйлийг frontend дээр яаж хийх.
4. **Дизайн** — `docs/design/`:
   - `docs/design/png/` — дэлгэц бүрийн зураг (Figma-аас PNG 2x export). Файлын нэр дугаараар эхэлнэ: `00 …png`, `01 …png` … `14 …png`. **Харагдах байдлын үнэний эх сурвалж.**
   - `docs/design/spec/tokens.json` — өнгө, фонт, radius, сүүдэр, icon-ы нэрс, зургийн URL. **Тоон утгын үнэний эх сурвалж.**
   - `docs/design/spec/components.json` — дахин ашиглагдах component-ууд (button, badge, input, header, listing-card…).
   - `docs/design/spec/screens/NN-*.json` — дэлгэц бүрийн бүтэц: layout (row/col, gap, padding), хэмжээ (`fill` / `hug` / px), өнгө (token нэрээр), текст, icon, зураг.
   - `docs/design/spec/index.json` — дэлгэц ↔ JSON ↔ PNG жагсаалт.
   - PNG ба JSON зөрвөл: байрлал, агуулгыг **PNG**-ээр, өнгө, хэмжээ, фонтыг **JSON**-оор авна (дизайныг Figma дээр зассан бол PNG нь шинэ).
   - Spec-ийн бичлэгийн тайлбар `docs/design/README.md`-д.

Backend-д байхгүй endpoint, талбар бүү зохио. Хэрэгтэй зүйл дутвал frontend дээр түр шийдээд, жагсаалтад «backend-ээс хүсэх» гэж тэмдэглэ.

## Технологи
- Vite + React 18 + TypeScript, React Router, Tailwind CSS.
- Өгөгдөл татах: TanStack Query.
- Газрын зураг: Leaflet + react-leaflet (OpenStreetMap tile).
- Бодит цагийн холболт: socket.io-client.
- `.env`:
  ```
  VITE_API_URL=https://team10-backend-wdhj.onrender.com/api
  VITE_WS_URL=https://team10-backend-wdhj.onrender.com
  ```
- Dev server порт **5173** (backend-ийн CORS зөвхөн үүнийг зөвшөөрдөг).

## Ажлын дараалал
Алхам бүрийн төгсгөлд `npm run build` болон `npm run lint` алдаагүй байх ёстой. Тэгээд юу хийснээ товч хэлж, миний зөвшөөрлийг аваад дараагийн алхам руу ор.

### 1. Суурь
- Төсөл үүсгэ: router, layout, header (лого, хайлт, мэдэгдлийн хонх, нэвтрэх / профайл), toast, loading state.
- Cold start-ыг тооц: backend унтсан бол эхний хүсэлт ~1 минут болно. Энэ үед «Сервер асаж байна…» гэсэн loading харуул, алдаа гэж бүү үз.

### 2. API давхарга
- `src/api/client.ts` — `FRONTEND.md`-ийн 3-р хэсгийн `api<T>()`, `ApiError`-ийг хуул.
- `src/api/types.ts` — Swagger JSON-оос `openapi-typescript`-ээр төрөл үүсгэ, эсвэл гараар бич.
- `src/api/*.ts` — модуль бүрт нэг файл (auth, listings, favorites, savedSearches, rentalRequests, conversations, reviews, notifications, users, lookups).
- `src/auth/AuthContext.tsx`:
  - token `localStorage`-д хадгална;
  - апп эхлэхэд `GET /users/me` дуудна;
  - 401 ирвэл `/login` руу шилжүүлнэ;
  - token шаардлагатай хуудсуудыг `ProtectedRoute`-ээр хамгаална.
- `src/lib/labels.ts` — enum-уудын монгол нэр. Жишээ: `APARTMENT` → «Орон сууц», `GER` → «Гэр», `RENT` → «Түрээс», `PENDING` → «Хүлээгдэж буй». API руу үргэлж англи утгыг илгээнэ.
- `src/lib/errors.ts` — `error` кодоор монгол мессеж гаргана. `VALIDATION_ERROR` ирвэл `errors[]`-ийг талбар бүрийн доор харуулна.
- `src/lib/format.ts` — үнийг `1 500 000₮` хэлбэрээр, огноог `YYYY-MM-DD` хэлбэрээр гаргана. Нэгж талбайн үнэ:
  ```
  pricePerSqm = (RENT ? monthlyRent : salePrice) / areaM2
  ```

### 3. Дизайн → component (дэлгэц тус бүрээр)
- **Эхлээд нэг удаа:**
  - `tokens.json`-оос `tailwind.config` үүсгэ: `colors` (token нэрээр нь: `primary`, `navy`, `text-2`, `surface-2`…), `fontFamily: Inter`, `borderRadius`, `boxShadow` (`card`, `raised`, `popover`, `modal`). Hex утгыг кодонд шууд бүү бич.
  - Inter фонтыг холбо (Google Fonts эсвэл `@fontsource/inter`). Icon: `lucide-react` (нэрс `tokens.json → icons.names`-тэй ижил).
  - `components.json`-оос суурь component-ууд: `Button` (variant: primary/secondary/soft/ghost/danger/dark/white, size: md/sm, icon), `Badge` (tone: blue/green/gray/amber/red/violet), `Input`/`Select`/`Textarea` (label, error), `Checkbox`, `Header`, `ListingCard`. Дээр нь: `Chip`, `Segmented`, `Tabs`, `Avatar`, `Stars`, `PricePin`, `Modal`, `Pagination`, `EmptyState`.
- **Дараа нь дэлгэц бүрээр** (`index.json`-ийн дарааллаар), би «NN дэлгэцийг хий» гэж хэлнэ:
  1. `docs/design/png/NN *.png` зургийг нээж хар.
  2. `docs/design/spec/screens/NN-*.json`-ийг унш. JSON том бол хэсэгчлэн уншиж болно.
  3. JSON-ийн бүтцийг шууд хуулахгүй: утгатай React component-ууд болгож задал, давтагдсан хэсгийг `.map()` болго. `layout.dir: row/col` → flex, `gap`/`pad` → Tailwind spacing, `size.w: fill` → `flex-1`/`w-full`, `hug` → auto, `abs` → `absolute`.
  4. `type: "map"` → react-leaflet газрын зураг, `pins` нь жишээ өгөгдөл. `type: "image"` → `<img>` (`url`-ийг зөвхөн mock-д, бодит өгөгдөлд зарын `photos`).
  5. JSON дахь текст, тоо бол **жишээ өгөгдөл** — эхлээд `src/mocks/`-д mock болгож статик хувилбар гарга, 4-р алхамд API-аар соль.
  6. PNG-тэй харьцуулж шалга (1440 px өргөнд). Хариу үйлдэлтэй (responsive) байлга: ≥1280 бол дизайн шиг, түүнээс бага бол багана цөөрүүлж, газрын зургийг таб болгож болно.

### 4. Дэлгэц бүрийг API-тай холбох
`screen_endpoint_map.md`-ийн хүснэгтийг дагаж, дараах дарааллаар холбо:
1. Нэвтрэх, бүртгүүлэх
2. Нүүр / хайлт
3. Зарын дэлгэрэнгүй
4. Газрын зураг
5. Хадгалсан зар, хайлт
6. Харьцуулах
7. Зар нийтлэх, засах
8. Эзэмшигчийн самбар
9. Түрээсийн хүсэлт
10. Чат
11. Мэдэгдэл
12. Профайл

Анхаарах дүрмүүд:
- **Эрхийн шалгалт:** backend бүх эрхийг өөрөө шалгадаг. Frontend зөвхөн `isOwner`, төлөвийн дүрмээр аль товчийг харуулахаа шийднэ.
- **Зарын төлөв:** зөвхөн `FRONTEND.md`-ийн хүснэгтэд зөвшөөрөгдсөн шилжилтийн товчийг харуул. Жишээ нь `ACTIVE` төлөвтэй зар дээр «Нуух» товч, RENT зар дээр «Түрээслэгдсэн» товч.
- **Хүсэлт зөвшөөрөх:** зөвшөөрсний дараа хүсэлтүүд болон зарын жагсаалтыг дахин татаж шинэчил (бусад хүсэлт автоматаар татгалзагдана).
- **409 хариу:** `message`-ийг монголоор тайлбарлаж харуулаад өгөгдлийг дахин татна. Жишээ нь «Та энэ зарт хүсэлт илгээсэн байна».
- **Устгах:** бүх устгах үйлдлийн өмнө баталгаажуулах цонх харуул.

### 5. Бодит цагийн холболт
- Нэвтэрсний дараа socket.io-д холбогдож `message:new`, `conversation:read`, `notification:new` үйл явдлуудыг сонс (`FRONTEND.md` 6-р хэсэг).
- Мессежийг `id`-аар нь давхардлаас шүү.
- Гарахад socket-ийг салга.

### 6. Шалгах
- Хост дээрх backend-тэй үндсэн урсгалуудыг гараар туршина. Хоёр хэрэглэгч бүртгэж туршина уу: нэг нь эзэмшигч, нөгөө нь түрээслэгч.
  1. Бүртгүүлэх → зар нийтлэх (зурагтай) → өөр хэрэглэгчээр хайх, шүүх → газрын зураг → хадгалах → 2–4 зар харьцуулах.
  2. Түрээсийн хүсэлт илгээх → эзэмшигч зөвшөөрөх / татгалзах → мэдэгдэл ирэх → үнэлгээ үлдээх.
  3. Чат: хоёр цонхонд бодит цагт ажиллаж байгааг шалга.
- Эцэст нь дараахыг жагсаа:
  - хийсэн дэлгэцүүд;
  - frontend дээр түр шийдсэн зүйлс;
  - backend-ээс хүсэх зүйлс.
