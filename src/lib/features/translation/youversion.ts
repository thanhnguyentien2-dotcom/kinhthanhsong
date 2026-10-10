/**
 * Đọc văn bản Kinh Thánh từ YouVersion Platform API (https://developers.youversion.com).
 * Chỉ giữ trong bộ nhớ của phiên đang mở, không lưu xuống máy: điều khoản về lưu trữ do từng
 * nhà xuất bản quy định. Mỗi bản dịch phải hiện dòng bản quyền (`copyright`) đi kèm.
 */
const BASE = 'https://api.youversion.com/v1';

export type RemoteBible = {
	id: number;
	abbr: string;
	title: string;
	lang: string;
	copyright: string;
	info: string;
	publisherUrl: string;
	books: string[];
};

/** Mã sách OSIS (dùng trong content/) → mã USFM (dùng trong API). */
export const USFM: Record<string, string> = {
	Gen: 'GEN', Exod: 'EXO', Lev: 'LEV', Num: 'NUM', Deut: 'DEU', Josh: 'JOS', Judg: 'JDG', Ruth: 'RUT',
	'1Sam': '1SA', '2Sam': '2SA', '1Kgs': '1KI', '2Kgs': '2KI', '1Chr': '1CH', '2Chr': '2CH', Ezra: 'EZR',
	Neh: 'NEH', Esth: 'EST', Job: 'JOB', Ps: 'PSA', Prov: 'PRO', Eccl: 'ECC', Song: 'SNG', Isa: 'ISA',
	Jer: 'JER', Lam: 'LAM', Ezek: 'EZK', Dan: 'DAN', Hos: 'HOS', Joel: 'JOL', Amos: 'AMO', Obad: 'OBA',
	Jonah: 'JON', Mic: 'MIC', Nah: 'NAM', Hab: 'HAB', Zeph: 'ZEP', Hag: 'HAG', Zech: 'ZEC', Mal: 'MAL',
	Matt: 'MAT', Mark: 'MRK', Luke: 'LUK', John: 'JHN', Acts: 'ACT', Rom: 'ROM', '1Cor': '1CO', '2Cor': '2CO',
	Gal: 'GAL', Eph: 'EPH', Phil: 'PHP', Col: 'COL', '1Thess': '1TH', '2Thess': '2TH', '1Tim': '1TI',
	'2Tim': '2TI', Titus: 'TIT', Phlm: 'PHM', Heb: 'HEB', Jas: 'JAS', '1Pet': '1PE', '2Pet': '2PE',
	'1John': '1JN', '2John': '2JN', '3John': '3JN', Jude: 'JUD', Rev: 'REV'
};

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const decode = (s: string) =>
	s.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, e: string) =>
		e[0] === '#' ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : +e.slice(1)) : (ENTITIES[e.toLowerCase()] ?? m)
	);

/**
 * Tách HTML một chương thành mảng câu (phần tử 0 = câu 1). Mốc câu là `<span class="yv-v" v="n">`;
 * số câu hiển thị (`yv-vlbl`), tiêu đề và chú thích bị bỏ. Câu thiếu trong bản dịch thành chuỗi rỗng.
 */
export function parseChapterHtml(html: string): string[] {
	const clean = html
		.replace(/<span class="yv-vlbl">[\s\S]*?<\/span>/g, '')
		.replace(/<div class="(?:s\d?|ms\d?|mr|r|d|sp)"[^>]*>[\s\S]*?<\/div>/g, ' ')
		.replace(/<span class="(?:yv-n|note|f|x)[^"]*"[^>]*>[\s\S]*?<\/span>/g, '');
	const parts = clean.split(/<span class="yv-v" v="(\d+)"[^>]*><\/span>/);
	const verses: string[] = [];
	for (let i = 1; i < parts.length; i += 2) {
		const n = +parts[i];
		// Thẻ khối (đoạn, xuống dòng) thành dấu cách; thẻ trong dòng (vd <span class="nd">Lord</span>.) bỏ hẳn để không chèn cách trước dấu câu.
		const body = decode(parts[i + 1].replace(/<\/?(?:div|p|br)\b[^>]*>/g, ' ').replace(/<[^>]+>/g, ''))
			.replace(/\s+/g, ' ')
			.trim();
		verses[n - 1] = verses[n - 1] ? `${verses[n - 1]} ${body}` : body;
	}
	return Array.from(verses, (v) => v ?? '');
}

/** Lỗi từ API. Với 429 (quá nhiều yêu cầu), retryAt là thời điểm (ms) được gọi lại. */
export class YouVersionError extends Error {
	readonly status: number;
	readonly retryAt?: number;
	constructor(status: number, retryAt?: number) {
		super(`YouVersion ${status}`);
		this.status = status;
		this.retryAt = retryAt;
	}
}

export class YouVersion {
	/** Đang bị giới hạn lượt gọi: không gửi thêm yêu cầu nào trước thời điểm này. */
	#blockedUntil = 0;
	#key: string;
	constructor(key: string) {
		this.#key = key;
	}

	async #get<T>(path: string, signal?: AbortSignal): Promise<T | null> {
		if (Date.now() < this.#blockedUntil) throw new YouVersionError(429, this.#blockedUntil);
		const res = await fetch(`${BASE}${path}`, { headers: { 'X-YVP-App-Key': this.#key }, signal });
		if (res.status === 204) return null;
		if (res.status === 429) {
			const wait = Number(res.headers.get('retry-after'));
			this.#blockedUntil = Date.now() + (Number.isFinite(wait) && wait > 0 ? wait : 60) * 1000;
			throw new YouVersionError(429, this.#blockedUntil);
		}
		if (!res.ok) throw new YouVersionError(res.status);
		return res.json();
	}

	/**
	 * Các bản dịch tài khoản được dùng, theo ngôn ngữ (vd ['vi', 'en']). API chỉ xét ngôn ngữ đầu tiên
	 * trong language_ranges, nên hỏi từng ngôn ngữ một rồi gộp lại.
	 */
	async bibles(langs: string[]): Promise<RemoteBible[]> {
		const lists = await Promise.all(langs.map((l) => this.#biblesIn(l)));
		return lists.flat();
	}

	async #biblesIn(lang: string): Promise<RemoteBible[]> {
		const out: RemoteBible[] = [];
		let token = '';
		do {
			// page_size tối đa 99.
			const page = await this.#get<{ data: Record<string, unknown>[]; next_page_token?: string | null }>(
				`/bibles?language_ranges%5B%5D=${encodeURIComponent(lang)}&page_size=50${token ? `&page_token=${encodeURIComponent(token)}` : ''}`
			);
			for (const b of page?.data ?? []) {
				out.push({
					id: b.id as number,
					abbr: String(b.localized_abbreviation ?? b.abbreviation ?? b.id),
					title: String(b.localized_title ?? b.title ?? ''),
					lang: String(b.language_tag ?? lang),
					copyright: String(b.copyright ?? ''),
					info: String(b.info ?? ''),
					publisherUrl: String(b.publisher_url ?? ''),
					books: (b.books as string[]) ?? []
				});
			}
			token = page?.next_page_token ?? '';
		} while (token);
		return out;
	}

	async chapter(bible: number, book: string, c: number, signal?: AbortSignal): Promise<string[]> {
		const p = await this.#get<{ content: string }>(
			`/bibles/${bible}/passages/${USFM[book]}.${c}?format=html&include_headings=false&include_notes=false`,
			signal
		);
		return p ? parseChapterHtml(p.content) : [];
	}
}
