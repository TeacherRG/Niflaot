/**
 * «Игровой баланс» (владелец, 31.12.2026: «сохранять и плюсовать игровой баланс для каждого зарегистрированного
 * пользователя»): очки игр с друзьями и одному на время («Цепочка», «Правда или ложь», «Посчитай, кто быстрей», «Memo с друзьями», «Кто быстрее», «Викторина»)
 * складываются в аккаунте — навсегда, на всех устройствах. Это не Pelecoin: монеты — за учёбу, баланс — очки игр.
 * Правила — здесь (ими живёт и сервер, assistant/src/accounts.ts: `/account/games/score`), сеть — gameBalance.ts.
 */
export const SCORE_GAMES = ['chain', 'duel', 'count', 'memo', 'race', 'quiz'] as const;
export type ScoreGame = (typeof SCORE_GAMES)[number];
/** больше за одну игру не набрать: цепочка — 12 звеньев × 100 и до 100 за скорость; утверждение и слово — до 200, вопрос викторины — тоже (их до 20) */
export const SCORE_MAX: Record<ScoreGame, number> = { chain: 1500, duel: 2000, count: 1600, memo: 2400, race: 250, quiz: 4000 };
/** игр в день (UTC) с одного аккаунта, которые идут в баланс */
export const SCORE_DAY = 100;
export const validScoreGame = (x: unknown): x is ScoreGame => SCORE_GAMES.includes(x as ScoreGame);
/** номер игры: комната, какая это игра в ней и день — одна игра записывается один раз */
export const validScoreRef = (x: unknown): x is string => typeof x === 'string' && /^[A-Za-z0-9-]{4,48}$/.test(x);
export const validScore = (game: ScoreGame, points: unknown): points is number => Number.isInteger(points) && (points as number) > 0 && (points as number) <= SCORE_MAX[game];

/**
 * Перевод в Pelecoin (владелец, 31.12.2026: «пусть отдельно, но чтобы пользователь мог сам перевести»): только по кнопке
 * игрока, целыми монетами. Дневной предел нужен: копилка цдаки платит настоящие деньги, а очки присылает экран игрока.
 */
export const POINTS_PER_COIN = 500;
/** монет в день (UTC) с одного аккаунта */
export const CONVERT_DAY = 20;
/** сколько монет можно перевести сейчас: хватает очков и не больше остатка на сегодня */
export const convertible = (total: number, usedToday: number) => Math.max(0, Math.min(Math.floor(total / POINTS_PER_COIN), CONVERT_DAY - usedToday));
export const validConvertId = (x: unknown): x is string => typeof x === 'string' && /^[a-z0-9]{8,24}$/.test(x);
