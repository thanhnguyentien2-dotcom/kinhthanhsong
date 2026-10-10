import { settings } from './settings.svelte.ts';
import { vi, type MessageKey } from './locales/vi.ts';
import { en } from './locales/en.ts';
import type { Locale } from '#lib/content/locale.ts';
import type { CanonText } from '#lib/content/schema.ts';

/**
 * Chữ của giao diện theo ngôn ngữ đang chọn. Chuỗi giao diện ở app/locales/<mã>.ts;
 * tên sách và nhóm sách là nội dung, lấy từ content/locales/<mã>/canon.json.
 * Nội dung của từng sách (sự kiện, địa danh…) được dịch qua content/localize.ts.
 */
export type { MessageKey };
const MESSAGES: Record<Locale, Record<MessageKey, string>> = { vi, en };

/** Chuỗi giao diện; {tên} được thay bằng giá trị trong vars. */
export function t(key: MessageKey, vars?: Record<string, string | number>): string {
	const s = MESSAGES[settings.locale][key];
	return vars ? s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m)) : s;
}

const canonFiles = import.meta.glob<CanonText>('../../../content/locales/*/canon.json', { eager: true, import: 'default' });
const CANON: Partial<Record<Locale, CanonText>> = Object.fromEntries(
	Object.entries(canonFiles).map(([path, data]) => [path.split('/').at(-2), data])
);

/** Tên sách theo ngôn ngữ đang chọn; `base` là tên gốc (dùng khi chưa có bản dịch). */
export const bookName = (id: string, base: string) => CANON[settings.locale]?.books[id] ?? base;
export const groupName = (id: string, base: string) => CANON[settings.locale]?.groups[id] ?? base;
