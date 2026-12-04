# Frontend kit — Үл хөдлөх зарын систем

Figma MCP-гүйгээр дизайнаа Claude Code руу оруулж, frontend-ээ бүтээх багц.

## Хавтасны бүтэц

```
frontend/                         ← таны frontend төслийн хавтас (VS Code-оор нээнэ)
├── CLAUDE_CODE_PROMPT.md         ← Claude Code-д өгөх prompt
├── README.md                     ← энэ файл
└── docs/
    ├── screen_endpoint_map.md    ← дэлгэц ↔ route ↔ backend endpoint
    └── design/
        ├── README.md             ← spec JSON-ийг яаж унших
        ├── png/                  ← ★ ЭНД Figma-аас export хийсэн PNG-ээ хийнэ
        └── spec/                 ← бэлэн JSON (хөдөлгөх шаардлагагүй)
            ├── index.json
            ├── tokens.json
            ├── components.json
            └── screens/00-landing.json … 14-review-modal.json
```

## Алхам

### 1. Хавтсаа бэлдэх
Zip-ийг задлаад `frontend-kit` хавтсын нэрийг `frontend` болгож болно. Энэ хавтас өөрөө таны frontend төсөл болно. Backend-ийн хавтсаас **тусдаа** байлгана.

### 2. Figma-аас PNG export хийх
1. Figma дээр **Screens** хуудсыг нээнэ.
2. 15 дэлгэцийн frame-ийг бүгдийг нь сонгоно (Ctrl/⌘ + A).
3. Баруун талын самбарын доод хэсэгт **Export** → `+` → **2x**, **PNG** гэж тохируулаад **Export 15 layers** дарна.
4. Гарсан файлуудыг (zip бол задлаад) `docs/design/png/` хавтас руу хуулна.

Файлын нэр frame-ийн нэрээр гарна (`00 Нүүр хуудас (landing).png` гэх мэт). Нэрийг өөрчлөх шаардлагагүй, Claude Code эхний 2 оронтой дугаараар нь олно.

Figma дээр дизайнаа засвал тухайн дэлгэцийн PNG-ийг дахин export хийж дарж бичнэ.

### 3. Claude Code-оо асаах
1. `frontend` хавтсаа VS Code-оор нээнэ.
2. Terminal дээр `claude` гэж Claude Code-оо асаана.
3. Эхний мессежээр: **«CLAUDE_CODE_PROMPT.md-ийг уншаад 1-р алхамаас эхэл»** гэж бичнэ.
4. Claude Code алхам бүрийн дараа зогсож асууна. Шалгаад «үргэлжлүүл» гэж хариулна.
5. 3-р алхам дээр дэлгэцүүдийг нэг нэгээр нь хийлгэнэ: **«01 дэлгэцийг хий»**, дараа нь «03 дэлгэцийг хий» гэх мэт.

### 4. Ажиллуулах
`npm run dev` → http://localhost:5173. Backend: `https://team10-backend-wdhj.onrender.com/api`. Backend унтсан байвал эхний хүсэлт ~1 минут болно.

## PNG ба JSON яагаад хоёулаа хэрэгтэй вэ
- **PNG** — Claude Code дэлгэц ямар харагдахыг нүдээр хардаг.
- **JSON** — өнгө, хэмжээ, зай, фонтыг яг тоогоор нь өгдөг. Тиймээс зургаас тааж бичихгүй.
- Хоёр зөрвөл байрлал, агуулгыг PNG-ээр, тоон утгыг JSON-оор авна.
