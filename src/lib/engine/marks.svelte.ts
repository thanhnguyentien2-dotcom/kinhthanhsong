/** Câu người đọc tô màu, lưu cục bộ theo sách. Khóa có dạng "chương:câu". */
export class Marks {
	#key: string;
	map = $state<Record<string, true>>({});

	constructor(book: string) {
		this.#key = `marks:${book}`;
	}
	/** Gọi sau khi mount (cần localStorage). */
	init() {
		try {
			const raw = JSON.parse(localStorage.getItem(this.#key) ?? '{}');
			if (raw && typeof raw === 'object') this.map = Object.fromEntries(Object.keys(raw).filter((k) => /^\d+:\d+$/.test(k)).map((k) => [k, true]));
		} catch {}
	}
	has(c: number, v: number) {
		return `${c}:${v}` in this.map;
	}
	/** Tất cả các câu đã tô thì bỏ tô; chưa thì tô hết. */
	toggle(c: number, a: number, b: number) {
		const keys = Array.from({ length: b - a + 1 }, (_, i) => `${c}:${a + i}`);
		const all = keys.every((k) => k in this.map);
		const next = { ...this.map };
		for (const k of keys) {
			if (all) delete next[k];
			else next[k] = true;
		}
		this.map = next;
		try {
			localStorage.setItem(this.#key, JSON.stringify(next));
		} catch {}
		return !all;
	}
	allMarked(c: number, a: number, b: number) {
		for (let v = a; v <= b; v++) if (!this.has(c, v)) return false;
		return true;
	}
}
