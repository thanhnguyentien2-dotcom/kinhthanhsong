import { isLocale, type Locale } from '#lib/content/locale.ts';
import { COMPANION_DEFAULT, parseCompanion } from '#lib/features/companion/moments.ts';

/**
 * Tùy chọn của người đọc, lưu cục bộ. Áp dụng bằng thuộc tính trên <html> để CSS tự đổi;
 * app.html có một đoạn script nhỏ đọc cùng khóa này trước khi vẽ trang, tránh nháy màu.
 */
export type ThemePref = 'system' | 'light' | 'dark';
export type ReadingFont = 'serif' | 'sans';
export type { Locale };
/** 'auto' = theo ngôn ngữ giao diện; 'vi1925', 'kjv' = bản có sẵn; 'yv:<id>' = bản dịch YouVersion. */
export type TranslationPref = string;

const KEY = 'settings';
export const READING_SIZES = 5;
const DEFAULT_SIZE = 1;

type Stored = { theme?: ThemePref; size?: number; font?: ReadingFont; locale?: Locale; translation?: string; companion?: boolean };

export class Settings {
	theme = $state<ThemePref>('system');
	readingSize = $state(DEFAULT_SIZE);
	readingFont = $state<ReadingFont>('serif');
	locale = $state<Locale>('vi');
	translation = $state<TranslationPref>('auto');
	/** Nhân vật đồng hành bên lề chữ; tắt mặc định. */
	companion = $state(COMPANION_DEFAULT);

	/** Đọc lại sau khi hydrate, để HTML prerender (tiếng Việt, giao diện mặc định) khớp. */
	init() {
		try {
			const s: Stored = JSON.parse(localStorage.getItem(KEY) ?? '{}');
			if (s.theme === 'light' || s.theme === 'dark' || s.theme === 'system') this.theme = s.theme;
			if (Number.isInteger(s.size) && s.size! >= 0 && s.size! < READING_SIZES) this.readingSize = s.size!;
			if (s.font === 'sans' || s.font === 'serif') this.readingFont = s.font;
			if (isLocale(s.locale)) this.locale = s.locale;
			else if (navigator.language && !navigator.language.startsWith('vi')) this.locale = 'en';
			if (typeof s.translation === 'string' && /^(auto|[a-z0-9]+|yv:\d+)$/.test(s.translation)) this.translation = s.translation;
			this.companion = parseCompanion(s.companion);
		} catch {}
		document.documentElement.lang = this.locale;
	}

	setTheme(t: ThemePref) {
		this.theme = t;
		this.#commit();
	}
	setReadingSize(n: number) {
		this.readingSize = Math.min(Math.max(Math.round(n), 0), READING_SIZES - 1);
		this.#commit();
	}
	setReadingFont(f: ReadingFont) {
		this.readingFont = f;
		this.#commit();
	}
	setLocale(l: Locale) {
		this.locale = l;
		this.#commit();
	}
	setTranslation(tr: TranslationPref) {
		this.translation = tr;
		this.#commit();
	}

	setCompanion(on: boolean) {
		this.companion = on;
		this.#commit();
	}

	#commit() {
		const s = { theme: this.theme, size: this.readingSize, font: this.readingFont, locale: this.locale, translation: this.translation, companion: this.companion };
		apply(s);
		try {
			localStorage.setItem(KEY, JSON.stringify(s));
		} catch {}
	}
}

function apply(s: Required<Stored>) {
	const root = document.documentElement;
	if (s.theme === 'system') delete root.dataset.theme;
	else root.dataset.theme = s.theme;
	root.dataset.readingSize = String(s.size);
	root.dataset.readingFont = s.font;
	root.lang = s.locale;
}

/** Một bản dùng chung cho cả ứng dụng. */
export const settings = new Settings();
