/**
 * Lazy search. Pagefind is never requested until the dialog is opened (or the
 * search page input is focused / a query is present). The module is shared by
 * the header dialog and the /search/ page.
 */

interface PagefindResultData {
  url: string;
  excerpt: string;
  meta: Record<string, string>;
  filters: Record<string, string[]>;
}

interface PagefindResult {
  data: () => Promise<PagefindResultData>;
}

interface PagefindModule {
  options?: (options: Record<string, unknown>) => Promise<void>;
  search: (
    query: string,
    options?: { filters?: Record<string, string> },
  ) => Promise<{ results: PagefindResult[] }>;
  filters: () => Promise<Record<string, Record<string, number>>>;
}

let pagefindPromise: Promise<PagefindModule | null> | null = null;
const PAGEFIND_URL = '/pagefind/pagefind.js';

async function loadPagefind(): Promise<PagefindModule | null> {
  if (!pagefindPromise) {
    pagefindPromise = import(/* @vite-ignore */ PAGEFIND_URL)
      .then(async (module) => {
        const pagefind = module as unknown as PagefindModule;
        if (pagefind.options) {
          try {
            await pagefind.options({ excerptLength: 28 });
          } catch {
            // Older Pagefind builds may not expose options(); search still works.
          }
        }
        return pagefind;
      })
      .catch(() => null);
  }
  return pagefindPromise;
}

function el<T extends Element>(root: ParentNode, selector: string): T | null {
  return root.querySelector<T>(selector);
}

class SearchController {
  private input: HTMLInputElement | null;
  private select: HTMLSelectElement | null;
  private status: HTMLElement | null;
  private results: HTMLUListElement | null;
  private devNote: HTMLElement | null;
  private timer: number | undefined;
  private sequence = 0;

  constructor(root: ParentNode) {
    this.input = el<HTMLInputElement>(root, '[data-search-input]');
    this.select = el<HTMLSelectElement>(root, '[data-search-category]');
    this.status = el<HTMLElement>(root, '[data-search-status]');
    this.results = el<HTMLUListElement>(root, '[data-search-results]');
    this.devNote = el<HTMLElement>(root, '[data-search-dev-note]');

    if (!this.input || !this.results) return;

    const form = el<HTMLFormElement>(root, '[data-search-form]');
    form?.addEventListener('submit', (event) => {
      event.preventDefault();
      void this.run();
    });

    this.input.addEventListener('input', () => {
      window.clearTimeout(this.timer);
      this.timer = window.setTimeout(() => void this.run(), 160);
    });

    this.input.addEventListener('focus', () => {
      void this.ensure();
    });

    this.select?.addEventListener('change', () => void this.run());
  }

  private async ensure(): Promise<PagefindModule | null> {
    if (this.devNote) this.devNote.hidden = true;
    const pagefind = await loadPagefind();
    if (!pagefind) {
      if (this.devNote) this.devNote.hidden = false;
      if (this.status) {
        this.status.textContent =
          'Tìm kiếm không khả dụng ở đây. Hãy dựng bản production và chạy preview để kiểm tra.';
      }
    }
    return pagefind;
  }

  async run(): Promise<void> {
    if (!this.input || !this.results || !this.status) return;
    const query = this.input.value.trim();
    this.sequence += 1;
    const ticket = this.sequence;

    if (!query) {
      this.results.replaceChildren();
      this.status.textContent = 'Nhập một từ để tìm trong kho bài viết.';
      return;
    }

    this.status.textContent = 'Đang tìm…';
    const pagefind = await this.ensure();
    if (!pagefind) {
      this.results.replaceChildren();
      return;
    }

    const filters: Record<string, string> = {};
    if (this.select?.value) filters.category = this.select.value;

    let response: { results: PagefindResult[] };
    try {
      response = await pagefind.search(query, { filters });
    } catch {
      if (this.status) this.status.textContent = 'Tìm kiếm thất bại. Hãy thử truy vấn khác.';
      return;
    }

    if (ticket !== this.sequence) return;

    const entries = await Promise.all(
      response.results.slice(0, 12).map((result) => result.data()),
    );
    if (ticket !== this.sequence) return;

    this.results.replaceChildren(
      ...entries.map((entry) => this.renderResult(entry)),
    );

    this.status.textContent =
      entries.length === 0
        ? `Không có kết quả cho “${query}”.`
        : `${entries.length}${response.results.length > entries.length ? '+' : ''} kết quả cho “${query}”.`;

    if (window.location.pathname === '/search/') {
      const url = new URL(window.location.href);
      url.searchParams.set('q', query);
      if (this.select?.value) url.searchParams.set('category', this.select.value);
      else url.searchParams.delete('category');
      history.replaceState(null, '', url);
    }
  }

  private renderResult(entry: PagefindResultData): HTMLLIElement {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = entry.url;

    const title = document.createElement('span');
    title.className = 'search-results__title';
    title.textContent = entry.meta.title ?? entry.url;
    link.append(title);

    const metaParts = [
      this.categoryLabel(entry.filters.category?.[0]),
      this.displayDate(entry.meta.date),
      entry.meta.ticker,
    ].filter((part): part is string => Boolean(part && part.trim()));
    if (metaParts.length > 0) {
      const meta = document.createElement('span');
      meta.className = 'search-results__meta';
      meta.textContent = metaParts.join(' · ');
      link.append(meta);
    }

    const excerpt = document.createElement('span');
    excerpt.className = 'search-results__excerpt';
    // Pagefind marks matches with <mark>; strip every other tag.
    excerpt.innerHTML = entry.excerpt.replace(/<(?!\/?mark\b)[^>]*>/gi, '');
    link.append(excerpt);

    item.append(link);
    return item;
  }

  private categoryLabel(value: string | undefined): string {
    if (!value || !this.select) return '';
    const option = Array.from(this.select.options).find((item) => item.value === value);
    return option?.textContent ?? value;
  }

  private displayDate(value: string | undefined): string {
    if (!value) return '';
    const date = /^\d{4}-\d{2}-\d{2}$/.test(value)
      ? new Date(`${value}T00:00:00Z`)
      : new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return new Intl.DateTimeFormat('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(date);
  }
}

function setupDialog(): void {
  const dialog = document.querySelector<HTMLDialogElement>('.search-dialog');
  if (!dialog) return;
  const controller = new SearchController(dialog);
  const input = dialog.querySelector<HTMLInputElement>('[data-search-input]');
  let lastFocused: HTMLElement | null = null;

  const open = () => {
    lastFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
    window.setTimeout(() => input?.focus(), 20);
  };

  const close = () => {
    if (dialog.open && typeof dialog.close === 'function') dialog.close();
    else dialog.removeAttribute('open');
  };

  document.querySelectorAll('[data-search-open]').forEach((trigger) => {
    trigger.addEventListener('click', open);
  });

  dialog.querySelectorAll('[data-search-close]').forEach((button) => {
    button.addEventListener('click', close);
  });

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) close();
  });

  dialog.addEventListener('close', () => {
    lastFocused?.focus();
  });

  document.addEventListener('keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      open();
    }
  });

  // Prevent a live search on every keystroke before the dialog is opened.
  dialog.addEventListener('search', () => void controller.run());
}

function setupSearchPage(): void {
  const page = document.querySelector<HTMLElement>('[data-search-page]');
  if (!page) return;
  const controller = new SearchController(page);
  const params = new URLSearchParams(window.location.search);
  const query = params.get('q');
  const input = page.querySelector<HTMLInputElement>('[data-search-input]');
  const select = page.querySelector<HTMLSelectElement>('[data-search-category]');
  if (select && params.get('category')) {
    select.value = params.get('category') ?? '';
  }
  if (query && input) {
    input.value = query;
    void controller.run();
  }
}

setupDialog();
setupSearchPage();
