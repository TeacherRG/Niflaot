/**
 * «Установка мезузы» (`#/mezuzah`, раздел меню «Ґалаха»): тексты страницы на ru/en/de — одинаковой формы.
 * Источники — материалы владельца: «Законы о мезузе и тфилин» (сборник по обычаям Хабада, Telegraph) и его перевод
 * 60 вопросов и ответов Института Галахи. Не галахическое постановление — в сложных случаях спросить раввина.
 * Сложные случаи — пересказ владельцем разборов форума «פורום לנושאי סת״ם» (hebrewstam.blogspot.com), со ссылкой.
 * HTML — только p, ul, ol, li, b, i, span class="he"; проверяет `scripts/check-mezuzah.ts`.
 */
export interface MezuzahSection {
  /** якорь раздела: #mz-<id> */
  id: string;
  /** заголовок */
  h: string;
  /** то же на иврите (мелко рядом), если есть */
  he?: string;
  /** HTML */
  body: string;
}

export interface MezuzahText {
  lead: string;
  note: string;
  /** пошагово — короткие шаги; [заголовок, HTML, id раздела с подробностями | ''] */
  steps: [string, string, string][];
  sections: MezuzahSection[];
  /** благословение: перевод и транслит (иврит — общий, MZ_BLESSING) */
  blessing: { h: string; how: string; tr: string; translit: string; after: string };
  qaH: string;
  qaLead: string;
  /** вопросы и ответы по темам: [тема, [[номер, вопрос, ответ HTML], …]] */
  qa: [string, [number, string, string][]][];
  /** сложные случаи — разборы с форума «פורום לנושאי סת״ם»: заголовок, вступление, [id, заголовок, HTML] */
  cases: { h: string; lead: string; items: [string, string, string][] };
  sources: string;
}

/** Благословение на мезузу — с огласовками, Имена как в уроках (ה׳, אֱלֹקֵינוּ). */
export const MZ_BLESSING = 'בָּרוּךְ אַתָּה ה׳ אֱלֹקֵינוּ מֶלֶךְ הָעוֹלָם, אֲשֶׁר קִדְּשָׁנוּ בְּמִצְוֹתָיו וְצִוָּנוּ לִקְבֹּעַ מְזוּזָה.';
/** Дварим 6:9. */
export const MZ_VERSE = 'וּכְתַבְתָּם עַל מְזֻזוֹת בֵּיתֶךָ וּבִשְׁעָרֶיךָ';
