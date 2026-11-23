import { settings, type Locale } from '#lib/app/settings.svelte.ts';
import { t } from '#lib/app/i18n.svelte.ts';
import { USFM, YouVersion, YouVersionError, type RemoteBible } from './youversion.ts';

/**
 * Bản dịch để đọc:
 *  - bản có sẵn trong ứng dụng (static/text/<id>/), không cần YouVersion: 1925 (tiếng Việt), KJV (tiếng Anh);
 *  - các bản YouVersion tài khoản được dùng (khóa VITE_YVP_APP_KEY lúc build; không có khóa thì bỏ qua).
 * Mỗi ngôn ngữ giao diện có một bản có sẵn mặc định, cũng là bản dùng thay khi bản trực tuyến tải lỗi.
 */
const KEY = (import.meta.env?.VITE_YVP_APP_KEY as string | undefined) || '';
const api = KEY ? new YouVersion(KEY) : null;

/** Bản đi kèm trang (prerender), luôn có. */
export const BUILT_IN = 'vi1925';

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

/** Bản có sẵn trong ứng dụng; nhập bằng `npm run import:text -- <id>`. */
const LOCAL: TranslationInfo[] = [
	builtIn,
	{ id: 'kjv', abbr: 'KJV', title: 'King James Version (1769)', lang: 'en', copyright: '', publisherUrl: '', online: false }
];
/** Bản có sẵn mặc định theo ngôn ngữ giao diện. */
const LOCAL_DEFAULT: Record<Locale, string> = { vi: BUILT_IN, en: 'kjv' };
const isLocal = (id: string) => LOCAL.some((t) => t.id === id);
export const localDefault = (locale: Locale) => LOCAL_DEFAULT[locale];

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
		return [...LOCAL, ...remote];
	}

	info(id: string): TranslationInfo | undefined {
		return LOCAL.find((t) => t.id === id) ?? this.list.find((t) => t.id === id);
	}
}
export const catalog = new Catalog();

/** Bản dịch thật sự dùng: 'auto' (hoặc bản không dùng được) đi theo ngôn ngữ giao diện. */
export function resolveTranslation(pref: string, locale: Locale): string {
	if (pref === 'auto' || (pref.startsWith('yv:') && !api) || (!pref.startsWith('yv:') && !isLocal(pref))) return LOCAL_DEFAULT[locale];
	return pref;
}

/** Văn bản của bản có sẵn, theo sách; giữ suốt phiên. */
const localTexts = new Map<string, Promise<string[][]>>();
export function seedLocalText(id: string, book: string, text: string[][]) {
	localTexts.set(`${id}:${book}`, Promise.resolve(text));
}
function loadLocal(id: string, book: string): Promise<string[][]> {
	const key = `${id}:${book}`;
	let p = localTexts.get(key);
	if (!p) {
		p = fetch(`/text/${id}/${book}.json`).then((r) => {
			if (!r.ok) throw new YouVersionError(r.status);
			return r.json() as Promise<string[][]>;
		});
		// Lỗi thì lần sau thử lại.
		p.catch(() => localTexts.delete(key));
		localTexts.set(key, p);
	}
	return p;
}

/** Chương đã tải, giữ suốt phiên (kể cả khi chuyển sách): khóa "<bible>:<sách>:<chương>". */
const chapters = new Map<string, string[]>();

export type TextError = { id: string; status: number; retryAt?: number };

/**
 * Văn bản một sách theo bản dịch đang chọn. Bản có sẵn tải một file tĩnh; bản trực tuyến tải theo chương
 * (3 yêu cầu cùng lúc), chương đang đọc trước. Lỗi thì dùng tạm bản có sẵn của ngôn ngữ đang chọn và
 * không tự tải lại: chỉ thử lại khi người đọc chọn lại.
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

	/** Đổi sang bản `id`; `first` = chỉ số chương đang đọc, tải trước (bản trực tuyến). */
	async use(id: string, first = 0): Promise<void> {
		this.#abort?.abort();
		this.error = null;
		const ctrl = (this.#abort = new AbortController());
		try {
			const text = id === BUILT_IN ? this.#base : isLocal(id) ? await this.#local(id) : await this.#remote(id, first, ctrl);
			if (ctrl.signal.aborted) return;
			this.text = text;
			this.shown = id;
			this.loading = null;
		} catch (e) {
			if (ctrl.signal.aborted) return;
			ctrl.abort();
			this.loading = null;
			this.error = { id, status: e instanceof YouVersionError ? e.status : 0, retryAt: e instanceof YouVersionError ? e.retryAt : undefined };
			// Dùng tạm bản có sẵn của ngôn ngữ đang chọn (vd KJV cho tiếng Anh); không được thì bản 1925.
			const fallback = localDefault(settings.locale);
			if (fallback !== id && fallback !== BUILT_IN) {
				try {
					this.text = await this.#local(fallback);
					this.shown = fallback;
					return;
				} catch {
				} finally {
					this.loading = null;
				}
			}
			this.text = this.#base;
			this.shown = BUILT_IN;
		}
	}

	async #local(id: string): Promise<string[][]> {
		this.loading = { id, done: 0, total: 1 };
		const text = await loadLocal(id, this.#book);
		return this.#base.map((ch, c) => text[c] ?? ch.map(() => ''));
	}

	async #remote(id: string, first: number, ctrl: AbortController): Promise<string[][]> {
		if (!api) throw new YouVersionError(0);
		const bible = +id.slice(3);
		const total = this.#base.length;
		const key = (c: number) => `${bible}:${this.#book}:${c}`;
		// Chương đang đọc trước, rồi các chương sau nó, rồi các chương trước.
		const order = Array.from({ length: total }, (_, i) => (first + i) % total).filter((c) => !chapters.has(key(c)));
		this.loading = { id, done: total - order.length, total };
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
		return Array.from({ length: total }, (_, c) => chapters.get(key(c))!);
	}

	destroy() {
		this.#abort?.abort();
	}
}
