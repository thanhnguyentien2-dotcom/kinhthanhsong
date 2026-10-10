/**
 * Ngôn ngữ của nội dung và giao diện. Nội dung gốc soạn bằng ngôn ngữ BASE trong content/;
 * mỗi ngôn ngữ khác là một bộ bản dịch trong content/locales/<mã>/ (xem LocaleOverlay trong schema).
 * Thêm ngôn ngữ: thêm mã vào LOCALES, tạo content/locales/<mã>/ và app/locales/<mã>.ts.
 */
export const LOCALES = ['vi', 'en'] as const;
export type Locale = (typeof LOCALES)[number];
export const BASE_LOCALE: Locale = 'vi';

export const LOCALE_NAMES: Record<Locale, string> = { vi: 'Tiếng Việt', en: 'English' };

export const isLocale = (s: unknown): s is Locale => typeof s === 'string' && (LOCALES as readonly string[]).includes(s);
