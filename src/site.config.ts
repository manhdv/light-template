import { SITE_META } from './site.meta.mjs';

export const SITE = {
  ...SITE_META,
  newsletterAction: import.meta.env.PUBLIC_NEWSLETTER_ACTION ?? '',
} as const;

export const CATEGORIES = [
  'phan-tich-co-phieu',
  'phuong-phap-dinh-gia',
  'doc-bao-cao-tai-chinh',
  'cong-cu-ma-nguon',
] as const;

export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_META: Record<
  Category,
  { label: string; short: string; blurb: string; description: string }
> = {
  'phan-tich-co-phieu': {
    label: 'Phân tích cổ phiếu',
    short: 'Cổ phiếu',
    blurb: 'Từ báo cáo tài chính đến vùng giá trị',
    description:
      'Phân tích định giá từng doanh nghiệp niêm yết trên HOSE, HNX và UPCoM, với mô hình, giả định và nguồn dữ liệu được ghi rõ trên trang.',
  },
  'phuong-phap-dinh-gia': {
    label: 'Phương pháp định giá',
    short: 'Định giá',
    blurb: 'DCF, DDM và giới hạn của từng cách',
    description:
      'Chiết khấu dòng tiền, chiết khấu cổ tức, thu nhập thặng dư và những đánh đổi giữa chúng — giải thích bằng con số cụ thể, không chỉ công thức.',
  },
  'doc-bao-cao-tai-chinh': {
    label: 'Đọc báo cáo tài chính',
    short: 'BCTC',
    blurb: 'Thuyết minh làm thay đổi con số',
    description:
      'Cách đọc báo cáo tài chính và thuyết minh của doanh nghiệp Việt Nam: ghi nhận doanh thu, vốn hóa chi phí, thuê tài sản, các khoản dự phòng và điều chỉnh ảnh hưởng đến định giá.',
  },
  'cong-cu-ma-nguon': {
    label: 'Công cụ & mã nguồn',
    short: 'Công cụ',
    blurb: 'Mô hình nhỏ, kiểm chứng được',
    description:
      'Mô hình, tập dữ liệu và đoạn mã nhỏ giúp việc định giá có thể tái lập. Tải về được, kiểm tra được và không cần một bảng tính bí ẩn.',
  },
};

export const FOOTER_NAV = [
  { href: '/about/', label: 'Giới thiệu' },
  { href: '/methodology/', label: 'Phương pháp' },
  { href: '/contact/', label: 'Liên hệ' },
  { href: '/privacy/', label: 'Quyền riêng tư' },
  { href: '/disclaimer/', label: 'Miễn trừ trách nhiệm' },
  { href: '/terms/', label: 'Điều khoản' },
  { href: '/rss.xml', label: 'RSS' },
] as const;

export const SAMPLE_LABEL = 'Dữ liệu minh họa — công ty hư cấu';
