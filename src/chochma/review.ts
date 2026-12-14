/**
 * «Хохма плиа»: решения проверяющего (раввина) о вопросах курса — без зависимостей, его берут и генераторы заданий
 * (src/core/chochma.ts: исключённое в задания не идёт), и реестр (scripts/chochma-content.ts → docs/CHOCHMA-CONTENT.md).
 */
/** не проверено · на проверке · одобрено · требует исправления · исключено */
export type ReviewStatus = 'none' | 'pending' | 'approved' | 'fix' | 'excluded';
export const STATUSES: ReviewStatus[] = ['none', 'pending', 'approved', 'fix', 'excluded'];

/** id (`rel:<связь>:<термин>`, `cat:<группа>`, `diag:<блок>:<вид>`) → статус и комментарий проверяющего; пусто — всё «не проверено» */
export const REVIEW: Record<string, { s: ReviewStatus; note?: string }> = {};
export const statusOf = (id: string): ReviewStatus => REVIEW[id]?.s ?? 'none';
export const excluded = (id: string) => statusOf(id) === 'excluded';
