import { settings, type Locale } from '#lib/app/settings.svelte.ts';
import { t } from '#lib/app/i18n.svelte.ts';
import { USFM, YouVersion, YouVersionError, type RemoteBible } from './youversion.ts';

/**
 * Bản dịch để đọc: bản 1925 có sẵn trong ứng dụng (offline) và các bản YouVersion tài khoản được dùng.
 * Khóa API lấy từ VITE_YVP_APP_KEY lúc build; không có khóa thì chỉ có bản 1925.
 */
const KEY = (import.meta.env?.VITE_YVP_APP_KEY as string | undefined) || '';
const api = KEY ? new YouVersion(KEY) : null;

export const BUILT_IN = 'vi1925';
/** Bản tiếng Anh mặc định khi giao diện tiếng Anh: Berean Standard Bible (phạm vi công cộng). */
const DEFAULT_EN = 'yv:3034';

export type TranslationInfo = {
	id: string;
	abbr: string;
	title: string;
	lang: string;
	copyright: string;
	publisherUrl: string;
	online: boolean;
};

export const builtIn: TranslationInfo = {
	id: BUILT_IN,
	abbr: 'TT1925',
	// Tên hiển thị đổi theo ngôn ngữ giao diện.
	get title() {
		return t('builtInTitle');
	},
	lang: 'vi',
	copyright: '',
	publisherUrl: '',
	online: false
};

class Catalog {
	readonly enabled = !!api;
	list = $state<TranslationInfo[]>([]);
	status = $state<'idle' | 'loading' | 'ready' | 'error'>('idle');
	#books = new Map<string, string[]>();

	/** Tải danh sách một lần, khi người đọc mở bộ chọn bản dịch hoặc cần bản trực tuyến. */
	async load() {
		if (!api || this.status === 'loading' || this.status === 'ready') return;
		this.status = 'loading';
		try {
			const bibles: RemoteBible[] = await api.bibles(['vi', 'en']);
			for (const b of bibles) this.#books.set(`yv:${b.id}`, b.books);
			this.list = bibles.map((b) => ({
				id: `yv:${b.id}`,
				abbr: b.abbr,
				title: b.title,
				lang: b.lang.split('-')[0],
				copyright: b.copyright,
				publisherUrl: b.publisherUrl,
				online: true
			}));
			this.status = 'ready';
		} catch {
			this.status = 'error';
		}
	}

	/** Các bản có sách này, bản có sẵn trước, rồi tiếng Việt, rồi tiếng Anh. */
	forBook(book: string): TranslationInfo[] {
		const code = USFM[book];
		const remote = this.list
			.filter((t) => this.#books.get(t.id)?.includes(code))
			.sort((a, b) => (a.lang === b.lang ? a.abbr.localeCompare(b.abbr) : a.lang === 'vi' ? -1 : 1));
		return [builtIn, ...remote];
	}

	info(id: string): TranslationInfo | undefined {
		return id === BUILT_IN ? builtIn : this.list.find((t) => t.id === id);
	}
}
export const catalog = new Catalog();

/** Bản dịch thật sự dùng: 'auto' đi theo ngôn ngữ giao diện. */
export function resolveTranslation(pref: string, locale: Locale): string {
	if (pref !== 'auto') return pref.startsWith('yv:') && !api ? BUILT_IN : pref;
	return locale === 'en' && api ? DEFAULT_EN : BUILT_IN;
}

/** Chương đã tải, giữ suốt phiên (kể cả khi chuyển sách): khóa "<bible>:<sách>:<chương>". */
const chapters = new Map<string, string[]>();

export type TextError = { id: string; status: number; retryAt?: number };

/**
 * Văn bản một sách theo bản dịch đang chọn. Bản trực tuyến tải theo chương (3 yêu cầu cùng lúc),
 * chương đang đọc trước. Lỗi thì quay về bản 1925 và không tự tải lại: chỉ thử lại khi người đọc chọn lại.
 */
export class BookText {
	text = $state.raw<string[][]>([]);
	/** Bản đang hiển thị (có thể khác bản muốn chọn nếu đang tải hoặc tải lỗi). */
	shown = $state(BUILT_IN);
	loading = $state<{ id: string; done: number; total: number } | null>(null);
	error = $state<TextError | null>(null);

	#base: string[][];
	#book: string;
	#abort: AbortController | null = null;

	constructor(book: string, base: string[][]) {
		this.#book = book;
		this.#base = base;
		this.text = base;
	}

	get wanted() {
		return resolveTranslation(settings.translation, settings.locale);
	}

	/** Đổi sang bản `id`; `first` = chỉ số chương đang đọc, tải trước. */
	async use(id: string, first = 0): Promise<void> {
		this.#abort?.abort();
		this.error = null;
		if (!api || !id.startsWith('yv:')) {
			this.loading = null;
			this.text = this.#base;
			this.shown = BUILT_IN;
			return;
		}
		const ctrl = (this.#abort = new AbortController());
		const bible = +id.slice(3);
		const total = this.#base.length;
		const key = (c: number) => `${bible}:${this.#book}:${c}`;
		// Chương đang đọc trước, rồi các chương sau nó, rồi các chương trước.
		const order = Array.from({ length: total }, (_, i) => (first + i) % total).filter((c) => !chapters.has(key(c)));
		this.loading = { id, done: total - order.length, total };
		try {
			let next = 0;
			const worker = async () => {
				while (next < order.length) {
					const c = order[next++];
					const verses = await api.chapter(bible, this.#book, c + 1, ctrl.signal);
					chapters.set(key(c), verses.length ? verses : this.#base[c].map(() => ''));
					if (!ctrl.signal.aborted) this.loading = { id, done: this.loading!.done + 1, total };
				}
			};
			await Promise.all(Array.from({ length: Math.min(3, order.length) }, worker));
			if (ctrl.signal.aborted) return;
			this.text = Array.from({ length: total }, (_, c) => chapters.get(key(c))!);
			this.shown = id;
			this.loading = null;
		} catch (e) {
			if (ctrl.signal.aborted) return;
			ctrl.abort();
			this.loading = null;
			this.error = { id, status: e instanceof YouVersionError ? e.status : 0, retryAt: e instanceof YouVersionError ? e.retryAt : undefined };
			this.text = this.#base;
			this.shown = BUILT_IN;
		}
	}

	destroy() {
		this.#abort?.abort();
	}
}
