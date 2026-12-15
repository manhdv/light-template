# Triển khai lên Cloudflare

Site là tệp tĩnh. `wrangler.toml` và `public/_headers` đã cấu hình cho Cloudflare Workers Static
Assets; có thể dùng Cloudflare Pages nếu muốn.

## Chuẩn bị

1. Đặt `SITE_META.url` trong `src/site.meta.mjs` bằng tên miền production.
2. Chạy `npm run og` nếu tên hoặc tagline thay đổi.
3. Chạy `npm run check` và `npm run build` ở máy cục bộ.
4. Đặt tên project trong `wrangler.toml` nếu không muốn dùng `light-template`.

## Workers Static Assets

`wrangler.toml` đã trỏ vào `./dist`:

```toml
name = "light-template"
compatibility_date = "2026-12-08"

[assets]
directory = "./dist"
not_found_handling = "404-page"
```

Trong Cloudflare Workers Builds, đặt:

| Trường | Giá trị |
| --- | --- |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |
| Node version | 24 |

Deploy thủ công:

```bash
npx wrangler login
npm run build
npx wrangler deploy
```

## Cloudflare Pages

1. Tạo Pages project từ kho mã của bạn.
2. Build command `npm run build`, output `dist`.
3. Gắn tên miền và giữ `SITE_META.url` khớp canonical.
4. Deploy thủ công nếu cần:

```bash
npx wrangler pages deploy dist --project-name light-template
```

## Biến môi trường

Đặt trong Cloudflare → Workers & Pages → project → Settings → Variables. Tất cả là biến build-time
và công khai; không đặt bí mật trong `PUBLIC_*`. Xem bảng trong [README.md](README.md) để biết
danh sách đầy đủ.

## Kiểm tra sau deploy

```bash
BASE=https://example.com
curl -sI "$BASE/" | head -5
curl -s "$BASE/robots.txt"
curl -s "$BASE/rss.xml" | head -20
curl -s "$BASE/sitemap-index.xml" | head -20
```

Kiểm tra thêm:

- `/posts/<slug>/` trả 200 và canonical đúng.
- `/search/` tải được chỉ mục Pagefind sau build.
- Ảnh OG mở được.
- `sitemap-index.xml` liệt kê bài đã công bố.
- Không có `noindex` ngoài `/search/`, trang thẻ ít hơn ba bài, 404 và trang pháp lý.

## Cache

`public/_headers` đặt cache dài cho `/_astro/*`, `/fonts/*`, `/katex/*` và cache ngắn cho HTML.
Không cần cấu hình thêm trên Cloudflare.
