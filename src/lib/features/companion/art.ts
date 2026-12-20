/** Hình vẽ của nhân vật đồng hành: SVG nhỏ, nét màu nước (nhiều lớp mờ chồng nhau), màu theo chữ của trang. */
const open = (vb: string, cls = '') => `<svg viewBox="${vb}" class="${cls}" aria-hidden="true" focusable="false">`;

/** Chú sẻ đậu: thân, đầu, cánh gập. Lớp .wing xoay khi bay, .head cúi xuống khi nghỉ. */
export const SPARROW =
	open('0 0 24 24', 'sparrow') +
	`<path d="M4.5 14.5 1.5 18.5 7 17.5Z" fill="currentColor" opacity=".55"/>` +
	`<ellipse cx="12" cy="14.2" rx="7.2" ry="4.9" fill="currentColor" opacity=".6"/>` +
	`<ellipse cx="11.4" cy="14.8" rx="6" ry="3.8" fill="var(--rubric)" opacity=".28"/>` +
	`<g class="head"><circle cx="18" cy="9.6" r="3.6" fill="currentColor" opacity=".72"/><path d="M21.2 9l2.8 1.1-2.8 1.1Z" fill="var(--rubric)" opacity=".9"/><circle cx="18.9" cy="8.9" r=".75" fill="var(--surface)"/></g>` +
	`<path class="wing" d="M7.6 12.4Q13 8.2 16.3 14 12 17.2 7.6 12.4Z" fill="currentColor" opacity=".85"/>` +
	`<path d="M10.5 19v2.4M13.5 19v2.4" stroke="currentColor" stroke-width=".9" opacity=".7"/></svg>`;

/** Chim đang bay (cho khoảnh khắc): hai cánh giương lên. */
export const flyer = (dove = false) =>
	open('0 0 28 24', dove ? 'flyer dove' : 'flyer') +
	`<path d="M5 15Q8 6 14 3 13 10 15 15Z" fill="currentColor" opacity=".55"/>` +
	`<path d="M14 15Q15 7 22 5 20.5 11 21 15Z" fill="currentColor" opacity=".7"/>` +
	`<ellipse cx="13.5" cy="16" rx="7" ry="3.6" fill="currentColor" opacity=".8"/>` +
	`<circle cx="21.2" cy="14.2" r="2.6" fill="currentColor" opacity=".85"/><path d="M23.4 14.2l2.6.8-2.6.8Z" fill="var(--rubric)"/></svg>`;

/** Hoa huệ nhỏ làm họa tiết cuối đoạn. */
export const LILY =
	open('0 0 24 24', 'lily') +
	`<path d="M12 21V13" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>` +
	`<path d="M12 3.5Q7.5 8.5 12 14.5 16.5 8.5 12 3.5Z" fill="currentColor" opacity=".7"/>` +
	`<path d="M12 14.5Q4 12.5 4.5 5.5 10.5 8 12 14.5Z" fill="currentColor" opacity=".5"/>` +
	`<path d="M12 14.5Q20 12.5 19.5 5.5 13.5 8 12 14.5Z" fill="currentColor" opacity=".5"/></svg>`;

/** Người chăn vác chiên trên vai. */
export const SHEPHERD =
	open('0 0 34 34', 'shepherd') +
	`<path d="M26 4v27M26 4Q31 3 30.5 8" stroke="currentColor" stroke-width="1.3" fill="none" stroke-linecap="round" opacity=".8"/>` +
	`<path d="M10 14l9 0 3 17H7Z" fill="currentColor" opacity=".6"/>` +
	`<circle cx="14.5" cy="9" r="3.2" fill="currentColor" opacity=".75"/>` +
	`<ellipse cx="14.5" cy="12.6" rx="9" ry="3.6" fill="var(--surface)" stroke="currentColor" stroke-width="1" opacity=".95"/>` +
	`<circle cx="6.2" cy="11.4" r="2.1" fill="currentColor" opacity=".7"/></svg>`;

/** Con sóng cuộn: một nét cọ lượn. */
export const WAVE =
	open('0 0 120 26', 'wave') +
	`<path d="M0 18Q10 5 20 18T40 18 60 18 80 18 100 18 120 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" opacity=".6" pathLength="1" stroke-dasharray="1"/>` +
	`<path d="M0 22Q10 11 20 22T40 22 60 22 80 22 100 22 120 22" fill="none" stroke="var(--rubric)" stroke-width="1.2" stroke-linecap="round" opacity=".35"/></svg>`;
