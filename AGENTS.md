# AGENTS.md — viết bài cho Light Template

> Đây là hợp đồng dành cho các tác nhân AI tạo bài cho kho mã này. Đọc hết trước khi viết.
> Nếu yêu cầu mâu thuẫn với tệp này, dừng lại và hỏi; không tự đoán.

Trang là một ấn phẩm tĩnh viết bằng Astro về định giá cổ phiếu Việt Nam. Bài viết được render với
metadata, điều hướng, chú thích, chỉ mục tìm kiếm và phần miễn trừ trách nhiệm tự động. Việc của
tác nhân là tạo **một bài MDX chính xác, có nguồn**, không phải thiết kế lại trang.

Đọc trước:

- [README.md](README.md) — build, môi trường, triển khai
- [src/content.config.ts](src/content.config.ts) — schema có thẩm quyền
- [src/site.config.ts](src/site.config.ts) — danh mục và metadata
- [src/lib/posts.ts](src/lib/posts.ts) — hiển thị bài nháp/mẫu
- [src/content/posts/mau-phan-tich-cong-ty.mdx](src/content/posts/mau-phan-tich-cong-ty.mdx) — ví dụ đầy đủ
- [templates/](templates/) — khung bài có thể sao chép

---

## 1. Những điều không thương lượng

1. **Không bịa số liệu tài chính cho doanh nghiệp thật.** Mọi con số gắn với doanh nghiệp thật phải
   truy được đến báo cáo tài chính, công bố thông tin hoặc bộ dữ liệu có tên, kèm ngày và nguồn.
2. **Không khuyến nghị đầu tư, không xếp hạng, không giá mục tiêu, không hứa hẹn hiệu suất.** Định
   giá là một vùng từ giả định rõ ràng, không phải “mua”, “bán”, “nắm giữ” hay dự báo giá.
3. **Chỉ tiếng Việt.** Trang dùng `lang="vi"` và văn phong tiếng Việt chuẩn. Giữ thuật ngữ chuyên
   ngành nhất quán; lần đầu dùng từ viết tắt thì giải thích.
4. **Tác giả ẩn danh.** Không bịa người, tiểu sử, chứng chỉ hay lịch sử cá nhân. Tác giả là tên
   trang, lấy từ `src/site.meta.mjs`.
5. **Mỗi lần một bài.** Không refactor trang, thêm dependency, đổi layout, component, route, style
   hoặc cấu hình trừ khi yêu cầu nói rõ.
6. **Không công bố phân tích doanh nghiệp khi thiếu `dataAsOf`.** Schema bắt buộc; người đọc cần
   biết ngày cuối của dữ liệu.
7. **Bài chưa xong để `draft: true`.** Bài nháp ẩn ở mọi nơi, kể cả `npm run dev`. Chỉ đặt
   `draft: false` khi bài hoàn chỉnh và đã kiểm tra.
8. **Không bí mật.** Không thêm API key, mật khẩu, token hay dữ liệu riêng tư. Mọi cấu hình là biến
   `PUBLIC_*` lúc build.
9. **Không push.** Chỉ commit khi được yêu cầu; chỉ push khi chủ sở hữu yêu cầu rõ ràng.

Nếu thiếu nguồn, dừng và báo. Một bài ngắn, trung thực, có nguồn tốt hơn một bài dài với số liệu bịa.

---

## 2. Sản phẩm bàn giao

Một tác vụ thông thường tạo đúng một bài:

```
src/content/posts/<slug>.mdx
```

Tệp hỗ trợ chỉ khi thật sự dùng:

```
src/data/<slug>/*.json          dữ liệu biểu đồ/bảng của bài
src/assets/<slug>-*.png|jpg|svg hình hoặc bìa
public/data/<slug>-*.csv        tệp tải về
```

Không sửa `src/pages/`, `src/layouts/`, `src/components/`, `src/styles/`, `astro.config.mjs`,
`package.json` hay `src/content.config.ts` cho một tác vụ viết bài. Không sửa bài khác.

Khi xong, báo cáo:

- tệp đã tạo hoặc sửa;
- tiêu đề, danh mục, slug, `dataAsOf`, `draft`/`sample`;
- mọi nguồn đã dùng (URL, loại báo cáo, ngày công bố);
- hình/bảng đã tạo, kèm số thứ tự;
- lệnh kiểm tra và kết quả;
- câu hỏi mở hoặc nguồn còn thiếu.

Không commit hoặc push trừ khi được yêu cầu rõ.

---

## 3. Chọn loại bài

| Danh mục | Dùng cho | Bắt buộc thêm |
| --- | --- | --- |
| `phan-tich-co-phieu` | Định giá một doanh nghiệp niêm yết Việt Nam | `dataAsOf`; nên có `ticker` và `exchange`; vùng định giá; nguồn |
| `phuong-phap-dinh-gia` | DCF, DDM, thu nhập thặng dư, bội số, WACC, giá trị cuối kỳ | Phép tính có số; công thức; giới hạn |
| `doc-bao-cao-tai-chinh` | Một dòng của báo cáo tài chính, thuyết minh, lựa chọn kế toán | Tham chiếu báo cáo; ảnh hưởng trước/sau |
| `cong-cu-ma-nguon` | Mô hình, script, tập dữ liệu, thay thế bảng tính | Mã chạy được; tệp tải về; cách tái lập |

Độ dài gợi ý: 1.200–2.500 từ cho phân tích doanh nghiệp, 900–1.800 cho phương pháp, 800–1.500 cho
ghi chú báo cáo tài chính hoặc công cụ. Độ dài không phải mục tiêu; lập luận đầy đủ mới là.

### Tiêu đề, mô tả, slug

- **Tiêu đề:** câu, cụ thể, ≤ 90 ký tự. Nêu doanh nghiệp và câu hỏi, hoặc phương pháp và điểm cốt
  lõi. Không giật tít, không viết hoa toàn bộ.
- **Mô tả:** 80–170 ký tự, một hoặc hai câu. Nêu bài viết trình bày gì và người đọc kiểm tra được gì.
  Đây là meta description và tóm tắt RSS; phải đứng độc lập.
- **Slug:** kebab-case, không dấu, mô tả nội dung, không ngày, không chữ hoa. Tên tệp là URL:
  `src/content/posts/<slug>.mdx` → `/posts/<slug>/`.
- **Bài mẫu:** tiền tố `sample-` không bắt buộc, nhưng phải đặt `sample: true` và dùng doanh nghiệp
  hư cấu. Bài mẫu bị ẩn trong production trừ khi `PUBLIC_SHOW_SAMPLES=true`.

### Thẻ

3–6 thẻ, kebab-case không dấu. Trộn ngành (`ngan-hang`), mã (`vnm`), kỹ thuật (`dcf`, `wacc`) và
trình độ (`co-ban`) khi hữu ích. Thẻ có ít hơn ba bài tự động `noindex`; đó không phải lỗi.

---

## 4. Frontmatter

Schema trong [src/content.config.ts](src/content.config.ts) là nguồn có thẩm quyền. Không thêm
trường mới.

```yaml
---
title: "Tiêu đề câu, tối đa 90 ký tự"
description: "Một hoặc hai câu, 80–170 ký tự, cụ thể và độc lập."
pubDate: 2026-12-12
updatedDate: 2026-12-14        # tùy chọn; chỉ sau thay đổi đáng kể
category: phan-tich-co-phieu    # đúng một trong bốn danh mục
tags: [ngan-hang, dcf, vcb]
ticker: VCB                    # tùy chọn, nên có với bài doanh nghiệp
exchange: HOSE                 # tùy chọn: HOSE, HNX hoặc UPCoM
dataAsOf: 2026-09-30           # bắt buộc với phan-tich-co-phieu
cover: ../../assets/example.png # tùy chọn; đường dẫn tương đối từ bài
coverAlt: "Mô tả ảnh bìa"      # bắt buộc khi có cover
keyFigures:                    # 3–5 chỉ số; layout tự render
  - label: Doanh thu 2025
    value: 3.460 tỷ
    delta: "+10,9%"
math: false                    # true nếu bài dùng $...$ hoặc $$...$$
draft: false
sample: false
---
```

Quy tắc:

- Ngày trong frontmatter là ISO `YYYY-MM-DD`. Trong văn bản hiển thị dạng `12/12/2026`.
- `pubDate` là ngày công bố; không đặt ngày tương lai trừ khi được yêu cầu.
- `dataAsOf` là **ngày cuối của dữ liệu**, không phải ngày công bố.
- `cover` được giải tương đối từ tệp bài. `coverAlt` bắt buộc và phải mô tả ảnh, không lặp tiêu đề.
- `keyFigures` là chuỗi vì có đơn vị (`3.460 tỷ`, `12,5%`, `29.719 VNĐ`). Delta số phải bắt đầu
  bằng `+` hoặc `-`; component thêm mũi tên và màu. Delta không phải số sẽ hiển thị trung tính.
- `math: true` nạp CSS KaTeX cho riêng bài đó.
- `sample: true` chỉ dành cho minh họa hư cấu. Layout tự thêm cảnh báo; không lặp lại.

---

## 5. Nghiên cứu và dữ liệu

### Nguồn

Ưu tiên nguồn gốc:

- báo cáo tài chính năm đã kiểm toán, báo cáo bán niên đã soát xét, báo cáo thường niên;
- công bố thông tin của doanh nghiệp trên HOSE, HNX hoặc UPCoM;
- văn bản của Ủy ban Chứng khoán Nhà nước, Ngân hàng Nhà nước, Bộ Tài chính;
- website quan hệ nhà đầu tư của doanh nghiệp, ghi rõ ngày truy cập;
- nhà cung cấp dữ liệu thị trường có tên, kèm ngày truy xuất.

Với mỗi con số quan trọng, người đọc phải truy được đến chú thích hoặc ghi chú bảng:

```mdx
Doanh thu tăng 10,9% trong năm 2025.<Footnote id="1">Công ty CP Mẫu, báo cáo
tài chính hợp nhất năm 2025 (hư cấu), thuyết minh số 4. Tỷ lệ là tính toán của
tác giả từ số liệu công bố.</Footnote>
```

Quy tắc:

- Không bịa URL, số hiệu công bố, ngày công bố hay trích dẫn.
- Không trích dẫn tài liệu chưa đọc. Nếu nguồn không truy cập được, nói rõ và bỏ khẳng định.
- Ghi rõ ước tính và cách ước tính.
- Không trộn số liệu VAS và IFRS mà không ghi nhãn.
- Giữ nguyên VNĐ; nếu buộc phải quy đổi, nêu tỷ giá và ngày.
- Không đặt số liệu bịa cạnh tên doanh nghiệp thật, kể cả khi ghi “chỉ minh họa”.
- Giá cổ phiếu và dữ liệu thị trường phải có ngày và nguồn.
- Không trình bày một điểm như sự thật. Nêu vùng và đầu vào.

### Ví dụ thật và giả định

- **Phân tích doanh nghiệp thật:** mọi số liệu có nguồn; `sample: false`; bắt buộc `dataAsOf`.
- **Minh họa hư cấu:** chỉ dùng doanh nghiệp hư cấu; `sample: true`; cảnh báo tự động.
- **Số học giả định trong bài phương pháp/công cụ:** được phép nếu mọi con số được ghi rõ là giả
  định (ví dụ `<Callout kind="note" label="Ví dụ giả định">`) và không gắn với mã thật. Nếu cả bài là
  một ví dụ hư cấu, nên dùng `sample: true`.
- Không dùng mã chứng khoán thật với dữ liệu bịa.

### “Không phải lời khuyên đầu tư” trong thực tế

- Không khuyến nghị mua/bán/nắm giữ, không xếp hạng, không giá mục tiêu như dự báo.
- Không dùng “cổ phiếu sẽ”, “chắc chắn”, “không thể lỗ”, “10 lần”.
- Không tư vấn cá nhân hóa (“nếu bạn 40 tuổi, hãy mua…”).
- Vùng giá trị hợp lý được phép, nhưng phải nói rõ đó là điều các giả định hàm ý, không phải điều
  thị trường sẽ làm.
- Bài phân tích doanh nghiệp tự động có miễn trừ trách nhiệm ngắn; không xóa hoặc mâu thuẫn.

---

## 6. Cấu trúc và giọng văn

1. **Mở bài (2–3 đoạn).** Định giá/giải thích gì, vì sao quan trọng, người đọc kiểm tra được gì.
2. **Doanh nghiệp / khoản mục / phương pháp.** Ngữ cảnh tối thiểu để theo được con số.
3. **Con số.** Bảng, biểu đồ, nguồn. Nêu đơn vị và kỳ.
4. **Mô hình hoặc điều chỉnh.** Đầu vào, giả định, công thức rõ ràng.
5. **Vùng kết quả.** Dùng `ValuationSummary` hoặc bảng; không xếp hạng.
6. **Điều gì làm thay đổi câu trả lời.** Độ nhạy, phản chứng, rủi ro.
7. **Giới hạn và nguồn.** Chú thích, cảnh báo dữ liệu, điều bài viết không làm.

Giọng:

- Trung tính, chính xác, như báo cáo. Đoạn ngắn (2–4 câu).
- Ưu tiên danh từ và động từ cụ thể. Không cường điệu, không sáo rỗng, không “trong bài này”.
- Không emoji. Trang chỉ dùng ▲/▼ và mũi tên do component thêm.
- Không viết “với tư cách AI”, không nhắc đến tác nhân, không bịa tác giả.
- Dùng “mô hình”, “báo cáo tài chính”, “định giá”, không kể chuyện cá nhân.
- Giải thích từ viết tắt lần đầu (DCF, WACC, NOPAT, FCFF, EBIT).

Kiểu chữ và con số:

- Tiếng Việt chuẩn, câu văn rõ, tiêu đề dạng câu.
- `3.460 tỷ đồng` trong văn bản; `tỷ đồng` ở dòng đơn vị bảng.
- Phần trăm một chữ số thập phân khi nguồn hỗ trợ; điểm phần trăm cho thay đổi biên/lãi suất.
- Giá trị âm trong bảng nhập dạng số âm; component hiển thị trong ngoặc.
- Dùng gạch ngang en (`–`) cho khoảng (`26.500–32.900`, `2023–2026`), không dùng hyphen.
- `Năm 2025` trong văn bản; `2025` trong bảng.
- Không tự thêm “Hình 1.” hay “Bảng 1.”; component làm việc đó.

---

## 7. Component và layout tự động

`PostLayout` tự render:

- kicker danh mục/ngày/mã, tiêu đề, mô tả, ảnh bìa, key figures, metadata;
- cảnh báo dữ liệu mẫu khi `sample: true`;
- TOC từ h2/h3;
- chú thích ở cột bên trên desktop và sau bài trên mobile;
- biểu mẫu bản tin, thẻ, liên kết bài trước/sau;
- miễn trừ trách nhiệm cho bài phân tích doanh nghiệp;
- slot quảng cáo cột bên trên desktop;
- JSON-LD, canonical, OG và metadata Pagefind.

Không lặp lại bất kỳ phần nào ở trên.

### KeyFigures

Không import hay render `<KeyFigures>` thủ công. Điền `keyFigures` trong frontmatter. Dùng 3–5 mục,
nhãn ngắn, đơn vị rõ, delta có dấu.

### StatementTable

Dùng cho báo cáo tài chính. Giá trị là số thô, không phải chuỗi đã định dạng.

```mdx
import StatementTable from '../../components/StatementTable.astro';

<StatementTable
  n={1}
  title="Một số chỉ tiêu kết quả kinh doanh"
  unit="tỷ đồng"
  columns={['2025', '2024', '2023']}
  rows={[
    { label: 'Doanh thu', values: [3460, 3120, 2850] },
    { label: 'Lợi nhuận hoạt động', values: [433, 375, 342], kind: 'subtotal' },
    { label: 'Dòng tiền tự do', values: [270, 245, 220], kind: 'total' },
  ]}
/>
```

`kind` có thể là `'total'`, `'subtotal'` hoặc `'header'`. `decimals` mặc định 0. Component tự thêm
tiêu đề `Bảng N.`, dòng đơn vị, căn phải, ngoặc cho số âm và gạch ngang cho `null`.

### Callout

```mdx
import Callout from '../../components/Callout.astro';

<Callout kind="assumptions"><p>Kịch bản cơ sở: …</p></Callout>
```

`kind`: `assumptions`, `note`, `warning`. Dùng `assumptions` trước phần định giá, `note` cho phương
pháp hoặc ví dụ giả định, `warning` chỉ cho rủi ro thật hoặc cảnh báo dữ liệu.

### Footnote

```mdx
import Footnote from '../../components/Footnote.astro';

Chỉ tiêu đã điều chỉnh cho thuê tài sản.<Footnote id="1">Nguồn và cách tính ở đây.</Footnote>
```

ID duy nhất và tuần tự trong bài. Không viết mục “Ghi chú” thủ công; `FootnoteNotes` tự render.

### ValuationSummary

```mdx
import ValuationSummary from '../../components/ValuationSummary.astro';

<ValuationSummary
  low={26500}
  high={32900}
  currency="VNĐ"
  method="DCF, kịch bản cơ sở"
  asOf={new Date('2026-09-30T00:00:00Z')}
/>
```

Đây là vùng và phương pháp, không bao giờ là xếp hạng. Đặt giả định ngay trước đó. Không thêm “giá
mục tiêu” hay nhãn mua/bán.

### Figure

```mdx
import Figure from '../../components/Figure.astro';
import plant from '../../assets/example.png';

<Figure
  src={plant}
  alt="Sơ đồ quy trình, gồm đầu vào, lọc và dịch vụ."
  caption="Cách quy trình được tổ chức."
  source="Báo cáo thường niên, trang 12"
  n={1}
/>
```

`alt` bắt buộc khi có `src`; build sẽ báo lỗi nếu thiếu. Đánh số hình theo thứ tự đọc. Không thêm
“Hình 1.” vào caption. Dùng tài sản cục bộ có giấy phép; không hotlink ảnh.

### Biểu đồ

Biểu đồ là SVG dựng lúc build. Không thư viện chart nào gửi xuống trình duyệt. Import component và
truyền mảng/đối tượng; không viết SVG tay.

```mdx
import LineChart from '../../components/chart/LineChart.astro';
import data from '../../data/<slug>/financials.json';

<LineChart
  n={1}
  title="Doanh thu và lợi nhuận gộp, 2021–2025"
  description="Doanh thu tăng từ 610 lên 1.240 tỷ đồng; lợi nhuận gộp tăng từ 180 lên 403 tỷ đồng."
  caption="Doanh thu và lợi nhuận gộp, 2021–2025 (tỷ đồng)."
  labels={data.years}
  series={[
    { name: 'Doanh thu', values: data.revenue, color: 1 },
    { name: 'Lợi nhuận gộp', values: data.grossProfit, color: 2, dash: true },
  ]}
  unit="vnd"
  source="Báo cáo tài chính hợp nhất"
/>
```

Quy tắc:

- `n` là số thứ tự hình; giữ tuần tự giữa ảnh và biểu đồ.
- `description` dành cho trình đọc màn hình: mô tả hướng, độ lớn và giá trị chính. Không phải caption.
- `caption` hiển thị; không thêm “Hình N.”.
- `series` là nhãn legend; `color` 1–5; `dash` phân biệt đường.
- `labels.length` phải bằng `values.length` của mọi series, nếu không build báo lỗi.
- `unit` là `number`, `vnd` hoặc `percent`; nêu đơn vị thật trong caption (ví dụ “tỷ đồng” dù
  `unit="vnd"`).
- Ưu tiên dữ liệu trong `src/data/<slug>/*.json`; import trong MDX hoặc dùng `loadData()`.
- Mọi biểu đồ có bảng dữ liệu gấp gọn; không thêm bảng trùng.

| Component | Dùng | Props chính |
| --- | --- | --- |
| `LineChart` | Chuỗi thời gian, nhiều series | `labels`, `series[{name, values, color?, dash?}]` |
| `BarChart` | Cột nhóm hoặc xếp chồng | `labels`, `series`, `stacked` |
| `WaterfallChart` | Cầu nối từ tổng này sang tổng khác | `items[{label, value, kind?}]` |
| `RangeChart` | So sánh vùng (football field) | `items[{label, low, high, marker?}]` |

`WaterfallChart`: `kind: 'total'` bắt đầu từ 0; các mục khác là delta. `RangeChart`: `marker` tùy
chọn (ví dụ kịch bản cơ sở); không hàm ý khuyến nghị.

### Math

Đặt `math: true` nếu bài dùng math. Viết inline `$...$` và display `$$...$$` trên dòng riêng.

```mdx
$$
V_0 = \sum_{t=1}^{n} \frac{FCFF_t}{(1+r)^t} + \frac{TV_n}{(1+r)^n}
$$
```

Chỉ dùng lệnh KaTeX được hỗ trợ. Không dùng `\label`/`\ref`. Kiểm tra công thức ở 360px; build thành
công không bảo đảm công thức đọc được.

### Code và tệp tải về

- Dùng code fence có nhãn ngôn ngữ (` ```python `).
- Chạy thử code trước khi công bố. Nếu chỉ minh họa, nói rõ.
- Đặt CSV/JSON tải về trong `public/data/` và liên kết bằng đường dẫn tuyệt đối:
  `<p><a class="button" href="/data/example.csv" download>Tải CSV</a></p>`.
- Không đưa bí mật, endpoint riêng tư hay dữ liệu cá nhân vào code.
- Bài công cụ phải nêu cách chạy và ý nghĩa kết quả.

### Quảng cáo

Slot cột bên tự động. Slot trong bài do tác giả đặt, không inject bằng script:

```mdx
import AdSlot from '../../components/AdSlot.astro';

<AdSlot placement="in-article-1" />
```

- `placement="in-article-1"` đặt sau đoạn đầu tiên.
- `placement="in-article-2"` chỉ sau h2 giữa bài nếu bài dài hơn khoảng 1.200 từ. Không thêm slot thứ ba.
- Dùng `placement`, không dùng `slot` (thuộc tính reserved của Astro).
- Không thêm quảng cáo vào `/about/`, `/contact/`, `/search/`, trang pháp lý, 404, trang thẻ ít hơn
  ba bài hoặc trang noindex.
- Quảng cáo tắt mặc định; đặt `PUBLIC_ADS_DISABLED=false` mới bật. Khi tắt, component không render
  markup quảng cáo. Không thêm script AdSense thủ công. Khi bật, `BaseLayout` render loader
  `adsbygoogle.js` và meta `google-adsense-account` trong `<head>`; không chuyển loader sang
  lazy-load hoặc chèn bằng JavaScript vì AdSense cần thấy mã trong HTML ban đầu để xác minh trang.

### Không thêm

- mục lục thủ công;
- biểu mẫu bản tin thủ công;
- danh sách thẻ thủ công;
- thuộc tính Pagefind thủ công (`data-pagefind-*`);
- SEO/OG/canonical/JSON-LD thủ công;
- cảnh báo dữ liệu mẫu thứ hai;
- “Hình N.”/“Bảng N.” trong caption;
- React/Vue/Svelte, Tailwind, analytics hoặc dependency mới.

---

## 8. Quy trình viết

1. Đọc tệp này, schema và bài mẫu.
2. Viết một đoạn luận điểm và dàn ý h2/h3. Nếu luận điểm cần con số không có nguồn, dừng và nghiên cứu.
3. Thu thập nguồn. Ghi URL, loại báo cáo, ngày công bố, trang/mục và ngày truy cập.
4. Tạo bài:

   ```bash
   npm run new-post -- "Tiêu đề làm việc" --category phuong-phap-dinh-gia --tags dcf,wacc
   ```

   Hoặc tạo tệp thủ công. Khung dùng mô tả hợp lệ tạm và `draft: true`.
5. Thay frontmatter. Đặt `draft: false` khi bài hoàn chỉnh; `sample: true` chỉ cho minh họa hư cấu.
6. Viết thân bài. Thêm hình, bảng, biểu đồ và chú thích. Giữ số thứ tự tuần tự.
7. Kiểm tra từng con số với nguồn. Tính lại phần trăm và tổng.
8. Chạy kiểm tra; sửa lỗi đầu tiên trước khi chạy lại.
9. Xem trước ở 360px, 768px và 1280px, ở cả sáng/tối và bản in.
10. Báo cáo tệp, nguồn và kết quả.

---

## 9. Kiểm tra

Chạy từ thư mục gốc:

```bash
npm run check
npm run check:post -- <slug>
PUBLIC_SHOW_SAMPLES=true npm run build   # nếu là bài mẫu
npm run build                            # bài thường
```

`npm run build` chạy `astro build`, Pagefind và kiểm tra ngân sách hiệu năng. Exit code khác 0 là
thất bại; không bỏ qua hoặc sửa ngân sách.

Sau đó:

```bash
npm run preview
```

Danh sách kiểm tra:

- [ ] `/posts/<slug>/` render đúng tiêu đề, mô tả, ngày, danh mục, mã và `dataAsOf`.
- [ ] Trang không có meta `noindex`; chỉ trang thẻ ít hơn ba bài và `/search/` được noindex.
- [ ] `dist/posts/<slug>/index.html` tồn tại.
- [ ] URL bài viết theo `SITE_META.url` có trong `dist/sitemap-0.xml`.
- [ ] `/rss.xml` chứa bài (chỉ bài đã công bố).
- [ ] Bài xuất hiện trong tìm kiếm Pagefind sau build.
- [ ] TOC liệt kê mọi h2/h3 và liên kết hoạt động.
- [ ] Chú thích hiện ở cột bên ≥1100px và sau bài dưới ngưỡng đó; liên kết quay lại hoạt động.
- [ ] Số hình/bảng tuần tự và khớp với tham chiếu trong văn bản.
- [ ] Mọi ảnh có `alt` ý nghĩa; ảnh bìa có `coverAlt`.
- [ ] Bảng cuộn ngang trong khung riêng ở 360px; trang không cuộn ngang.
- [ ] Biểu đồ đọc được ở 360px và có bảng dữ liệu.
- [ ] Math render (nếu `math: true`) và không tràn.
- [ ] Giao diện tối đọc được và lựa chọn được ghi nhớ.
- [ ] Bản in ẩn header/footer/quảng cáo/tìm kiếm và không cắt hình.
- [ ] Không có `{{…}}`, TODO, lorem ipsum, “as an AI” hay tác giả bịa.
- [ ] Không có xếp hạng mua/bán, giá mục tiêu, hứa hẹn hiệu suất hay tư vấn cá nhân.
- [ ] Không có bí mật, dữ liệu riêng tư hay ảnh không có giấy phép.

Kiểm tra nhanh:

```bash
SLUG=your-slug
test -f "dist/posts/$SLUG/index.html" && echo "page ok"
grep -q "/posts/$SLUG/" dist/sitemap-0.xml && echo "sitemap ok"
grep -RniE "lorem|TODO|as an AI|chắc chắn|lợi nhuận cam kết" \
  "src/content/posts/$SLUG.mdx" || true
```

Nếu kiểm tra thất bại vì thiếu nguồn, không bịa số để build qua.

---

## 10. Định nghĩa hoàn thành

Bài xong khi:

- [ ] Tệp nằm trong `src/content/posts/` với slug kebab-case mô tả nội dung.
- [ ] Frontmatter hợp lệ; tiêu đề ≤90, mô tả 80–170, đúng một danh mục, thẻ kebab-case,
  `dataAsOf` cho phân tích doanh nghiệp.
- [ ] `draft` và `sample` được đặt có chủ đích.
- [ ] Mọi con số thực tế có nguồn hoặc được ghi rõ là ước tính/giả định.
- [ ] Định giá (nếu có) là một vùng kèm giả định, không phải xếp hạng.
- [ ] Hình/bảng tuần tự và mọi ảnh có alt.
- [ ] Chú thích tuần tự và chứa tham chiếu thật.
- [ ] `npm run check` qua.
- [ ] `npm run build` qua (với `PUBLIC_SHOW_SAMPLES=true` nếu là bài mẫu), gồm ngân sách.
- [ ] Bài render ở 360px, 768px và 1280px; sáng, tối và bản in.
- [ ] Tìm kiếm, sitemap và RSS có bài.
- [ ] Báo cáo cuối liệt kê tệp, nguồn, hình/bảng và kết quả kiểm tra.

---

## 11. Brief cho người viết

Điền và đưa cho tác nhân cùng tệp này:

```text
Viết một bài cho Light Template. Đọc AGENTS.md và làm đúng.
Không sửa mã trang, component, style, route hay dependency.

Tiêu đề làm việc:
Danh mục: phan-tich-co-phieu | phuong-phap-dinh-gia | doc-bao-cao-tai-chinh | cong-cu-ma-nguon
Slug (tùy chọn):
Doanh nghiệp / mã (nếu có):
Dữ liệu tính đến (YYYY-MM-DD):
Luận điểm / góc nhìn:
Nguồn bắt buộc (URL, báo cáo, ngày):
Hình ảnh bắt buộc (hình, biểu đồ, bảng):
Độc giả mục tiêu:
Độ dài mục tiêu:
Công bố ngay? (mặc định draft: true):
Ghi chú / ràng buộc:

Bàn giao: src/content/posts/<slug>.mdx, chỉ thêm data/assets nếu cần.
Khi xong, chạy kiểm tra và báo cáo tệp, nguồn, kết quả.
Nếu thiếu nguồn, dừng và hỏi; không bịa.
```

---

## 12. Tham chiếu

- Schema: [src/content.config.ts](src/content.config.ts)
- Danh mục: [src/site.config.ts](src/site.config.ts)
- Hiển thị: [src/lib/posts.ts](src/lib/posts.ts)
- Ví dụ đầy đủ: [src/content/posts/mau-phan-tich-cong-ty.mdx](src/content/posts/mau-phan-tich-cong-ty.mdx)
- Chart helper: [src/lib/chart.ts](src/lib/chart.ts)
- Data loader: [src/lib/data.ts](src/lib/data.ts)
- Build/ngân sách: [scripts/check-budget.mjs](scripts/check-budget.mjs)
- Runbook: [README.md](README.md)
- Khung bài: [templates/](templates/)
