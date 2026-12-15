# Light Template

Mẫu website tĩnh cho các trang phân tích tài chính, viết bằng **Astro 7**. Mẫu gồm đầy đủ schema
nội dung, MDX, biểu đồ SVG dựng lúc build, tìm kiếm Pagefind, RSS, sitemap, chú thích, công thức
KaTeX, giao diện sáng/tối, bản in và font tự lưu trữ. Không có framework client, CMS hay backend.

Đây là kho **template**: nhấn **Use this template** trên GitHub hoặc chạy
`git clone git@github.com:manhdv/light-template.git <tên-site-của-bạn>`.

Bản demo dùng **Công ty CP Mẫu (DEMO)**, một doanh nghiệp hư cấu. Bài mẫu luôn hiện trong
`npm run dev`; trong bản production, bài mẫu chỉ xuất hiện khi `PUBLIC_SHOW_SAMPLES=true`. Không
dùng số liệu trong bài mẫu cho bất kỳ quyết định đầu tư nào.

## Bắt đầu

```bash
npm ci
npm run dev               # http://localhost:4321
npm run check
```

Dựng bản production:

```bash
npm run build             # ẩn bài mẫu
PUBLIC_SHOW_SAMPLES=true npm run build   # giữ bài mẫu để xem trước bản demo
npm run preview
```

`npm run build` chạy `astro build`, Pagefind và kiểm tra ngân sách hiệu năng. Exit code khác 0 là
thất bại; không bỏ qua hoặc sửa ngân sách để build qua.

## Đổi template thành site của bạn

1. Sửa `src/site.meta.mjs`: tên, tagline, mô tả, URL, locale, tác giả, email liên hệ và ảnh OG.
   `astro.config.mjs`, `robots.txt`, RSS, canonical và script tạo ảnh OG đều đọc từ tệp này.
2. Chạy `npm run og` để tạo lại `public/og-default.png`; thay `public/favicon.svg` nếu muốn.
3. Rà soát danh mục trong `src/site.config.ts` và `src/content.config.ts`. Nếu đổi slug danh mục,
   cập nhật cả `scripts/new-post.mjs` và `scripts/check-post.mjs`.
4. Thay nội dung các trang giới thiệu, liên hệ, phương pháp và pháp lý trong `src/pages/` bằng
   nội dung của bạn. Các trang pháp lý chỉ là mẫu, không phải tư vấn pháp lý.
5. Thêm bài viết mới bằng `npm run new-post`, hoặc xóa bài mẫu và dữ liệu `/src/data/mau-phan-tich-cong-ty/`.
6. Khai báo biến môi trường cần dùng (xem bên dưới) rồi triển khai thư mục `dist/`.

URL và mã publisher trong `public/ads.txt`, cùng cấu hình trong `public/_headers`,
`public/_redirects` và `wrangler.toml`, là cấu hình triển khai; kiểm tra lại trước khi đưa site
lên production.

## Lệnh

| Lệnh | Việc nó làm |
| --- | --- |
| `npm run dev` | Astro dev server; style guide tại `/_styleguide/` |
| `npm run build` | Dựng tĩnh, chỉ mục Pagefind, kiểm tra ngân sách |
| `npm run preview` | Xem bản đã dựng (Pagefind hoạt động) |
| `npm run check` | `astro check` (TypeScript và chẩn đoán Astro) |
| `npm run check:budget` | Kiểm tra ngân sách HTML/CSS/JS/font trên `dist/` |
| `npm run check:post -- <slug>` | Kiểm tra tĩnh một bài viết |
| `npm run verify:post -- <slug>` | Kiểm tra bài mới ở trạng thái bắt buộc là nháp |
| `npm run new-post -- "Tiêu đề" --category <danh-mục>` | Tạo bài nháp kèm frontmatter hợp lệ |
| `npm run og` | Tạo lại ảnh Open Graph mặc định từ `src/site.meta.mjs` |

## Biến môi trường

Tất cả đều là biến build-time và công khai. Không đặt bí mật trong `PUBLIC_*`. Sao chép
`.env.example` thành `.env` khi làm việc cục bộ.

| Biến | Mục đích |
| --- | --- |
| `PUBLIC_NEWSLETTER_ACTION` | Endpoint HTTPS nhận POST (trường `email`) của biểu mẫu bản tin |
| `PUBLIC_SHOW_SAMPLES` | `true` đưa bài mẫu hư cấu vào bản production |
| `PUBLIC_ADS_DISABLED` | Mặc định `true`: không render quảng cáo. Đặt `false` khi đã có AdSense |
| `PUBLIC_ADSENSE_CLIENT` | Mã nhà xuất bản AdSense (`ca-pub-…`) |
| `PUBLIC_AD_SLOT_IN_ARTICLE_1` | Mã quảng cáo trong bài 1 |
| `PUBLIC_AD_SLOT_IN_ARTICLE_2` | Mã quảng cáo trong bài 2 |
| `PUBLIC_AD_SLOT_SIDEBAR` | Mã quảng cáo cột bên |
| `PUBLIC_GSC_VERIFICATION` | Mã xác minh Google Search Console |
| `PUBLIC_STYLEGUIDE` | `true` dựng `/_styleguide/` trong production (noindex) |

**Quảng cáo tắt mặc định.** Bản build không có `PUBLIC_ADS_DISABLED` (hoặc đặt `true`) không
render markup quảng cáo. Chỉ bật khi đã có client và slot:

```bash
PUBLIC_ADS_DISABLED=false \
PUBLIC_ADSENSE_CLIENT=ca-pub-XXXXXXXXXXXXXXXX \
PUBLIC_AD_SLOT_SIDEBAR=1234567890 \
npm run build
```

Khi bật, `BaseLayout` render `adsbygoogle.js` và meta `google-adsense-account` trực tiếp trong
`<head>` để AdSense xác minh trang từ HTML ban đầu; không chuyển hai thẻ này sang lazy-load bằng
JavaScript. `src/scripts/ads.ts` chỉ đẩy các slot đang hiển thị vào hàng đợi của AdSense.

## Cấu trúc dự án

```
src/
  pages/                 route: trang chủ, kho bài, bài viết, danh mục, thẻ, tìm kiếm,
                         trang tĩnh, RSS và robots.txt
  layouts/               BaseLayout, PostLayout, PageLayout
  components/            masthead, report index, key figures, statement table, callout,
                         footnote, TOC, figure, valuation summary, ad slot, newsletter, search
  components/chart/      LineChart, BarChart, WaterfallChart, RangeChart, ChartFrame
  content/posts/         bài viết .md và .mdx
  content.config.ts      content collection và schema Zod
  data/<post-slug>/      tệp dữ liệu biểu đồ của bài
  lib/                   hiển thị/sắp xếp bài, định dạng, chart, footnote
  scripts/               tìm kiếm phía client và bộ nạp quảng cáo
  styles/                token, base, prose, report, font
  site.meta.mjs          chỉ danh tính site (dùng chung với build script)
  site.config.ts         danh mục, điều hướng và metadata dẫn xuất
public/                  font, KaTeX, ảnh OG, favicon, ads.txt, header/redirect
scripts/                 tạo bài, kiểm tra bài, tạo OG, kiểm tra ngân sách
templates/               khung bài theo bốn danh mục
docker/nginx.conf        cấu hình nginx
Dockerfile               build nhiều tầng → nginx với gzip + brotli
```

## Danh mục

| Slug | Nhãn | Dùng cho |
| --- | --- | --- |
| `phan-tich-co-phieu` | Phân tích cổ phiếu | Định giá một doanh nghiệp niêm yết; bắt buộc `dataAsOf` |
| `phuong-phap-dinh-gia` | Phương pháp định giá | DCF, DDM, thu nhập thặng dư, WACC, giá trị cuối kỳ |
| `doc-bao-cao-tai-chinh` | Đọc báo cáo tài chính | Báo cáo tài chính, thuyết minh, điều chỉnh kế toán |
| `cong-cu-ma-nguon` | Công cụ & mã nguồn | Mô hình, script, tập dữ liệu, bảng tính thay thế |

Các slug này được dùng trong URL (`/category/<slug>/`) và trong frontmatter. Đổi slug cần cập nhật
schema, cấu hình và các script nhập bài.

## Viết bài và thêm nội dung

Đọc [AGENTS.md](AGENTS.md) trước khi viết hoặc giao việc viết cho tác nhân AI. Các điểm chính:

- Mọi số liệu của doanh nghiệp thật phải truy được đến báo cáo tài chính, công bố thông tin hoặc
  nguồn dữ liệu có tên và ngày.
- Không đưa ra khuyến nghị mua/bán, xếp hạng hay giá mục tiêu.
- Viết bằng tiếng Việt; dùng VNĐ và ngày dạng `12/12/2026` trong phần hiển thị.
- Bài chưa xong để `draft: true`. Bài minh họa hư cấu dùng `sample: true`.
- Không sửa layout, component, route hoặc cấu hình khi chỉ được yêu cầu viết bài.

Có thể tạo bài bằng:

```bash
npm run new-post -- "Tiêu đề làm việc" --category phuong-phap-dinh-gia --tags dcf,wacc
```

hoặc sao chép khung trong [`templates/`](templates/). Bài mẫu đầy đủ nằm ở
[`src/content/posts/mau-phan-tich-cong-ty.mdx`](src/content/posts/mau-phan-tich-cong-ty.mdx).

## Kiểm tra

```bash
npm run check
npm run check:post -- <slug>
PUBLIC_SHOW_SAMPLES=true npm run build   # khi kiểm tra bài mẫu
npm run build                            # bài thường
npm run preview
```

Sau build, kiểm tra `/posts/<slug>/`, `/rss.xml`, `/sitemap-index.xml`, tìm kiếm Pagefind và giao
diện ở 360px, 768px, 1280px, cả sáng/tối và bản in.

## Triển khai

Site là tệp tĩnh trong `dist/`. Có thể đưa lên Cloudflare Workers Static Assets, Cloudflare Pages,
GitHub Pages, Netlify hoặc bất kỳ máy chủ tĩnh nào. Xem [deploy-cloudflare.md](deploy-cloudflare.md)
cho cấu hình Cloudflare và [Dockerfile](Dockerfile) cho cách chạy bằng nginx.

Trước khi deploy, đặt đúng `SITE_META.url` trong `src/site.meta.mjs`, sau đó dựng lại. URL này
quyết định canonical, sitemap, RSS, ảnh OG và `robots.txt`.

## Giấy phép

Mã nguồn và nội dung mẫu theo giấy phép MIT; xem [LICENSE](LICENSE). Các thư viện và font bên thứ
ba giữ giấy phép riêng trong `node_modules/` và `licenses/`.
