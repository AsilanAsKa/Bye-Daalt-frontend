# Дэлгэц → route → backend endpoint

Backend: https://github.com/Tumee2045/team10_backend (NestJS + Prisma + PostgreSQL). Бүх зам `/api`-аар эхэлнэ. 🔓 гэсэн нь token шаардахгүй.

| Прототипийн дэлгэц | Route | Endpoint-ууд | Тэмдэглэл |
|---|---|---|---|
| 00 Нүүр хуудас (landing) | `/` | 🔓 `GET /listings?sort=newest&limit=4` (шинэ зарууд), 🔓 `GET /districts` | Hero хайлтын карт «Хайх» дарахад `/search?…` руу шилжинэ. Дүүргийн дундаж ₮/м²: 🔓 `GET /stats/districts?listingType=RENT\|SALE&propertyType=` (бүх дүүрэг, зар байхгүй бол `activeListings: 0`, үнэ `null`; 5 мин cache). |
| 01 Хайлтын үр дүн (жагсаалт + газрын зураг) | `/search` | 🔓 `GET /districts`, 🔓 `GET /amenities` (нэг удаа татаж cache хийнэ); 🔓 `GET /listings?listingType&propertyType&districtIds&minPrice&maxPrice&rooms&amenityIds&minArea&maxArea&q&sort&page&limit`; `PUT/DELETE /favorites/:listingId` (♥); `POST /saved-searches` `{ name, filters }` | Зүүн талд жагсаалт, баруун талд газрын зураг (`GET /listings/map`, bounds). Шүүлтүүрийг URL query-д хадгал. `sort`: `newest`, `price_asc`, `price_desc`, `popular`. `rooms` нь хамгийн бага өрөөний тоо. Нэгж үнэ: item бүрийн `pricePerSqm` (бүхэл ₮). «Харьцуулах» сонголт нь frontend-ийн store-д хадгалагдана (доор). |
| 02 Газрын зураг | `/map` | 🔓 `GET /listings/map?minLat&maxLat&minLng&maxLng` + хайлтын шүүлтүүрүүд | Хамгийн ихдээ 500 pin, хуудаслалтгүй. Газрын зураг хөдлөхөө больсноос ~300 мс дараа дахин татна. Popup-д зарын товч мэдээлэл (pin бүр `areaM2`, `pricePerSqm`-тэй). «Энэ бүсэд хайх» = одоогийн bounds-оор дахин дуудах. |
| 03 Зарын дэлгэрэнгүй | `/listings/:id` | 🔓 `GET /listings/:id` (`photos`, `amenities`, `district`, `owner`, `isOwner`, `isFavorite`, `pricePerSqm`, `districtAvgPricePerSqm`, `diffFromDistrictAvgPct`); 🔓 `GET /users/:ownerId` (дундаж үнэлгээ); 🔓 `GET /users/:ownerId/reviews`; `POST /conversations` `{ listingId }` | Үзсэн тоог backend өөрөө нэмдэг. `isOwner` бол засах, төлөв солих, устгах товчийг харуул. Утасны дугаар `owner.phone`-д бий. |
| 04 Түрээсийн хүсэлт (модал) | `/listings/:id` дээрх модал | `POST /rental-requests` `{ listingId, startDate: "YYYY-MM-DD", months, note? }` | Зөвхөн `ACTIVE` төлөвтэй RENT зар, өөрийн биш зарт. `months ≥ minMonths`, эхлэх огноо өнгөрсөн байж болохгүй. Эхний төлбөр = `monthlyRent + deposit` (frontend тооцно). 409 ирвэл «Та энэ зарт хүсэлт илгээсэн байна». |
| 05 Зар харьцуулах | `/compare` | 🔓 `GET /listings/compare?ids=1,2,3` (token илгээвэл `isFavorite`) | 2–4 давхардаагүй id, ижил `listingType` (өөр бол 400). Item бүр дэлгэрэнгүйн талбарууд + `pricePerSqm`, `diffFromAvgPct`; `summary.avgPricePerSqm`, `summary.best { pricePerSqm, price, area }` (зарын id). Сонголтын жагсаалт frontend-ийн store-д (доор). |
| 06 Хадгалсан зар, хайлт | `/saved` | `GET /favorites` (хуудаслалттай), `DELETE /favorites/:listingId`; `GET /saved-searches`, `DELETE /saved-searches/:id` | Хадгалсан хайлтыг «нээх» нь түүний `filters`-ийг `/?…` query болгоод нүүр `/search?…` руу шилжих. |
| 07 Нэвтрэх | `/login` | 🔓 `POST /auth/login` `{ email, password }` → `{ accessToken, user }` | Нууц үг сэргээх endpoint байхгүй → холбоосыг идэвхгүй болго. |
| 08 Бүртгэл үүсгэх | `/register` | 🔓 `POST /auth/register` `{ email, password, fullName, phone? }` | Овог, нэр гэсэн тусдаа талбаргүй, нэг `fullName` талбар. Нууц үг 8–72 тэмдэгт, утас 8–15 цифр. Хэрэглэгчийн төрөл сонгохгүй: нэг хэрэглэгч түрээслэгч ч, эзэмшигч ч байж болно. |
| 09 Шинэ зар нийтлэх / засах | `/listings/new`, `/listings/:id/edit` | `POST /listings` (+ `publish: true` эсвэл ноорог); `POST /listings/:id/photos` (multipart `files`, эхнийх нь нүүр зураг); `DELETE /listings/:id/photos/:photoId`; `PATCH /listings/:id` | Шаардлагатай талбарууд: `listingType`, `propertyType`, `title`, `districtId`, `areaM2`, `latitude`, `longitude`, мөн RENT бол `monthlyRent`, SALE бол `salePrice`. Засах үед `listingType`-ийг өөрчлөх боломжгүй. Зураг: JPEG/PNG/WebP, ≤5 MB, ≤20 ширхэг. Байршлыг газрын зураг дээр сонгоно. |
| 10 Ирсэн хүсэлт, миний зарууд | `/dashboard` | `GET /rental-requests/received?status=`, `POST /rental-requests/:id/approve`, `POST /rental-requests/:id/reject` `{ reason? }`; `GET /listings/mine?status=`, `PATCH /listings/:id/status`, `DELETE /listings/:id`; `GET /users/me/stats` | Тоолуурын картууд: `GET /users/me/stats` (`listings`, `totalViews`, `received`, `sent` төлөв бүрээр, `rating`). Зөвшөөрсний дараа хоёр жагсаалт болон stats-ийг дахин татна. |
| 14 Илгээсэн хүсэлт + үнэлгээ (модал) | `/dashboard?tab=sent` | `GET /rental-requests/sent`, `POST /rental-requests/:id/cancel`; `POST /reviews` `{ rentalRequestId, rating, comment? }`, `PATCH /reviews/:id` | Үнэлгээг зөвхөн `APPROVED` төлөвтэй хүсэлтийн дараа нэг удаа үлдээнэ. Түрээслэгч, эзэмшигч хоёр бие биенээ үнэлнэ. |
| 11 Мессеж | `/chat`, `/chat/:id` | `GET /conversations`, `GET /conversations/:id?before=`, `POST /conversations/:id/messages` `{ body }`, `POST /conversations/:id/read`; socket `message:new`, `conversation:read` | Чатыг нээхэд уншсан төлөв автоматаар солигдохгүй. Цонх харагдаж байх үед `/read`-ийг дууд. |
| 12 Мэдэгдэл + хонх | `/notifications`, header | `GET /notifications/unread-count`, `GET /notifications?unreadOnly=true`, `POST /notifications/:id/read`, `POST /notifications/read-all`; socket `notification:new` | `data.requestId` бол хүсэлт рүү, `data.conversationId` бол чат руу холбоно. |
| 13 Профайл | `/profile` | `GET/PATCH /users/me`, `PATCH /users/me/password`, `POST /users/me/avatar` (multipart `file`) | |

## Backend-д байхгүй тул frontend дээр хийх зүйлс

### Харьцуулалт (05)
- **Сонголтын жагсаалт:** сонгосон зарын id-нуудыг Zustand эсвэл Context store-д хадгалж, `localStorage`-д давхар хадгална. Хамгийн ихдээ 4 зар.
  - 5 дахь зарыг нэмэх үед «Дээд тал нь 4 зар» гэж мэдэгдэнэ.
  - Өөр төрлийн (RENT / SALE) зар нэмэх үед «Ижил төрлийн зар сонгоно уу» гэж мэдэгдэнэ.
- **Хуудас:** `GET /listings/compare?ids=…` нэг дуудлагаар `pricePerSqm`, дунджаас зөрүү (%), дундаж нэгж үнэ, хамгийн ашигтай утгын id-г (`summary.best`) өгнө. Frontend дээр:
  - бусад мөрийн (жишээ нь өрөө, давхар) хамгийн ашигтай утгыг тодруулна;
  - «Зөвхөн ялгааг харуулах» сонголттой байна.
- Харьцуулалт хийхийн тулд 2–4 зар сонгосон байх ёстой.

### Бусад
- **Нэгж талбайн үнэ:** backend `pricePerSqm`-ийг өгдөг болсон, frontend тооцохгүй.
- **Зарын ID:** зар нийтлэх үед backend-ээс буцаж ирсэн `id`-г ашиглаж зургийг дараа нь upload хийнэ (2 алхамтай).

## Дипломын загвартай зөрүүтэй зүйлс (frontend-д нөлөөлөх)
| Сэдэв | Дипломын диаграмм | Backend |
|---|---|---|
| Технологи | ASP.NET Core, EF Core, SQL Server | NestJS, Prisma, PostgreSQL, Cloudinary, socket.io |
| Хэрэглэгч | Customer / Owner тусдаа анги; овог, нэр тусдаа | Нэг `User` (role USER/ADMIN), `fullName` |
| Байршил | Тусдаа `locations` хүснэгт | Зарын мөрөнд (`districtId`, `khoroo`, `address`, `latitude`, `longitude`) |
| Үнэ | `price` | `monthlyRent` (+`deposit`, `minMonths`) эсвэл `salePrice` |
| Зарын төлөв | Draft / Active / Inactive | + `RENTED`, `SOLD` |
| Хүсэлтийн төлөв | Pending / Approved / Rejected | + `CANCELLED` (түрээслэгч цуцална) |
| Харьцуулалт | `comparisons`, `comparison_items` хүснэгт | Хүснэгтгүй; `GET /listings/compare` (stateless), сонголт frontend дээр |
| Үнэлгээ | Хэрэглэгч эзэмшигчийг хэзээ ч үнэлнэ | Зөвхөн APPROVED хүсэлтийн дараа, хоёр тал бие биенээ |
| Мессеж уншсан төлөв | `messages.is_read` | `conversations.*_last_read_at` |
| Зөвшөөрсний дараах зарын төлөв | INACTIVE | RENTED |
