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
  /** подписи страницы: плитки, этапы, схемы */
  ui: MezuzahUi;
}

/** Плитка «главного вопроса»: вопрос и короткий ответ; id — раздел, 'blessing', 'qa' или 'cases'. */
export interface MezuzahUi {
  tilesH: string;
  /** четыре этапа: до установки, установка, проверка и переезд, вопросы и сложные случаи */
  stages: [string, string, string, string];
  tiles: Record<string, [string, string]>;
  short: string;
  related: string;
  top: string;
  stepsLead: string;
  /** онлайн-проверка мезуз по фото (услуга проекта; инструкция — по статье владельца «Инструкции по работе с мезузами», Telegraph) */
  online: {
    h: string;
    /** плашка вверху страницы и её кнопка */
    banner: string;
    bannerBtn: string;
    /** «Первые 2 мезузы — бесплатно» */
    free: string;
    mail: string;
    bot: string;
    /** просьба оставить номер телефона в боте */
    phone: string;
    whyH: string;
    why: string[];
    warn: string;
    howH: string;
    howLead: string;
    /** шаги: [заголовок, HTML] */
    steps: [string, string][];
    after: string;
  };
  /** подписи двух схем: вид снаружи (высота) и вид сверху (сторона) */
  fig: {
    front: string;
    third: string;
    tefach: string;
    right: string;
    tilt: string;
    plan: string;
    inner: string;
    outer: string;
    enter: string;
    hinge: string;
  };
}

/** Благословение на мезузу — с огласовками, Имена как в уроках (ה׳, אֱלֹקֵינוּ). */
export const MZ_BLESSING = 'בָּרוּךְ אַתָּה ה׳ אֱלֹקֵינוּ מֶלֶךְ הָעוֹלָם, אֲשֶׁר קִדְּשָׁנוּ בְּמִצְוֹתָיו וְצִוָּנוּ לִקְבֹּעַ מְזוּזָה.';
/** Дварим 6:9. */
export const MZ_VERSE = 'וּכְתַבְתָּם עַל מְזֻזוֹת בֵּיתֶךָ וּבִשְׁעָרֶיךָ';
