/** Hình vẽ của nhân vật đồng hành: SVG nhỏ, nét màu nước (nhiều lớp mờ chồng nhau). Màu lấy từ currentColor, nên đúng cả nền sáng lẫn nền tối. */
const open = (vb: string, cls = '') => `<svg viewBox="${vb}" class="${cls}" aria-hidden="true" focusable="false">`;

/** Chú sẻ đậu: thân, đầu, cánh gập. Lớp .wing xoay khi bay, .head cúi xuống khi nghỉ. */
export const SPARROW =
	open('0 0 24 24', 'sparrow') +
	`<path d="M4.5 14.5 1.5 18.5 7 17.5Z" fill="currentColor" opacity=".7"/>` +
	`<ellipse cx="12" cy="14.2" rx="7.2" ry="4.9" fill="currentColor" opacity=".72"/>` +
	`<ellipse cx="11.4" cy="14.8" rx="6" ry="3.8" fill="var(--rubric)" opacity=".3"/>` +
	`<g class="head"><circle cx="18" cy="9.6" r="3.6" fill="currentColor" opacity=".84"/><path d="M21.2 9l2.8 1.1-2.8 1.1Z" fill="var(--rubric)"/><circle cx="18.9" cy="8.9" r=".8" fill="var(--surface-2)"/></g>` +
	`<path class="wing" d="M7.6 12.4Q13 8.2 16.3 14 12 17.2 7.6 12.4Z" fill="currentColor" opacity=".95"/>` +
	`<path d="M10.5 19v2.4M13.5 19v2.4" stroke="currentColor" stroke-width=".9" opacity=".8"/></svg>`;

/** Sẻ đang bay: hai cánh giương lên, đuôi xòe nhỏ. */
export const FLYER =
	open('0 0 28 24', 'flyer') +
	`<path d="M5 15Q8 6 14 3 13 10 15 15Z" fill="currentColor" opacity=".6"/>` +
	`<path d="M14 15Q15 7 22 5 20.5 11 21 15Z" fill="currentColor" opacity=".78"/>` +
	`<path d="M6.5 16 1.5 18.5 7.5 19Z" fill="currentColor" opacity=".7"/>` +
	`<ellipse cx="13.5" cy="16" rx="7" ry="3.6" fill="currentColor" opacity=".88"/>` +
	`<circle cx="21.2" cy="14.2" r="2.6" fill="currentColor" opacity=".92"/><path d="M23.4 14.2l2.6.8-2.6.8Z" fill="var(--rubric)"/></svg>`;

/** Chim bồ câu: thân thon sáng, hai cánh rộng cong lên, đuôi xòe quạt dài, mỏ ngậm cành ô-liu. */
export const DOVE =
	open('0 0 34 26', 'flyer dove') +
	`<path d="M13 15Q8 3 1.5 2.5 3 11 9 16Z" fill="currentColor" fill-opacity=".28" stroke="currentColor" stroke-width=".8" stroke-opacity=".8"/>` +
	`<path d="M16 15Q14 2 22 1 21.5 9 21 15Z" fill="currentColor" fill-opacity=".38" stroke="currentColor" stroke-width=".8" stroke-opacity=".8"/>` +
	`<path d="M9 17 1 20.5 4 23 10.5 20.5 8 24.5 13 21Z" fill="currentColor" fill-opacity=".3" stroke="currentColor" stroke-width=".7" stroke-opacity=".7"/>` +
	`<ellipse cx="17" cy="17" rx="8" ry="3.4" fill="currentColor" fill-opacity=".34" stroke="currentColor" stroke-width=".8" stroke-opacity=".8"/>` +
	`<circle cx="25.5" cy="14.8" r="2.4" fill="currentColor" fill-opacity=".4" stroke="currentColor" stroke-width=".8" stroke-opacity=".8"/>` +
	`<path d="M27.7 14.8 31 15.4" stroke="var(--rubric)" stroke-width="1.2" stroke-linecap="round"/>` +
	`<path d="M29.5 15.6Q32 17 33 19" stroke="currentColor" stroke-width=".8" fill="none" opacity=".8"/><ellipse cx="32.2" cy="17.2" rx="1.4" ry=".7" fill="currentColor" opacity=".7"/></svg>`;

/** Hoa huệ nhỏ làm họa tiết cuối đoạn: ba cánh, nhụy son đỏ, một chiếc lá ở cuống. */
export const LILY =
	open('0 0 24 24', 'lily') +
	`<path d="M12 22V13" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>` +
	`<path d="M12 19.5Q17.5 19 19.5 14.5 14.5 14.5 12 19.5Z" fill="currentColor" opacity=".55"/>` +
	`<path d="M12 3.5Q7.5 8.5 12 14.5 16.5 8.5 12 3.5Z" fill="currentColor" opacity=".8"/>` +
	`<path d="M12 14.5Q4 12.5 4.5 5.5 10.5 8 12 14.5Z" fill="currentColor" opacity=".55"/>` +
	`<path d="M12 14.5Q20 12.5 19.5 5.5 13.5 8 12 14.5Z" fill="currentColor" opacity=".55"/>` +
	`<circle cx="12" cy="10.5" r="1.6" fill="var(--rubric)"/></svg>`;

/** Người chăn vác chiên: chiên có tai, đầu và bốn chân thò xuống hai bên vai. */
export const SHEPHERD =
	open('0 0 34 34', 'shepherd') +
	`<path d="M28 4v28M28 4Q33 3 32.5 8" stroke="currentColor" stroke-width="1.3" fill="none" stroke-linecap="round" opacity=".85"/>` +
	`<path d="M10 15l10 0 3 17H7Z" fill="currentColor" opacity=".68"/>` +
	`<circle cx="15" cy="9.5" r="3.2" fill="currentColor" opacity=".85"/>` +
	// Chiên: thân len tròn, đầu ở bên trái, hai tai, chân buông.
	`<path d="M9.5 13.5v5M12.5 14v5M19 14v5M22 13.5v5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" opacity=".9"/>` +
	`<ellipse cx="16" cy="12.6" rx="9" ry="3.8" fill="currentColor" fill-opacity=".3" stroke="currentColor" stroke-width="1"/>` +
	`<circle cx="6.4" cy="11.3" r="2.3" fill="currentColor" opacity=".92"/><path d="M5 9.2 3.3 7.6M6.6 9 6 6.8" stroke="currentColor" stroke-width="1.1" stroke-linecap="round"/></svg>`;

/** Con sóng cuộn: một nét cọ lượn. */
export const WAVE =
	open('0 0 120 26', 'wave') +
	`<path d="M0 18Q10 5 20 18T40 18 60 18 80 18 100 18 120 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" opacity=".75" pathLength="1" stroke-dasharray="1"/>` +
	`<path d="M0 22Q10 11 20 22T40 22 60 22 80 22 100 22 120 22" fill="none" stroke="var(--rubric)" stroke-width="1.2" stroke-linecap="round" opacity=".45"/></svg>`;
