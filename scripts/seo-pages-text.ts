/**
 * The texts of four pages for search (scripts/prerender.ts): «Дрейдл» (`/dreidel/`), the Siddur (`/siddur/`),
 * «Тания — урок в день» (`/tanya/`) and «Мишне Тора — глава в день» (`/rambam/`), in Russian, English and German —
 * the languages of the static pages (owner, 02.12.2026: «обязательно сделать страницы для поиска»).
 * Only what the app really does; `{…}` — filled in by the page (dates, numbers).
 */
type L = 'ru' | 'en' | 'de';
type T = Record<L, string>;
type FAQ = Record<L, [string, string][]>;

export interface SeoText {
  title: T;
  lead: T;
  crumb: T;
  start: T;
  sections: { h: T; p: T }[];
  faq: FAQ;
}

export const DREIDEL: SeoText & { letters: Record<'nun' | 'gimel' | 'hei' | 'shin', T>; datesH: T; dates: T } = {
  title: {
    ru: 'Дрейдл онлайн — играть в ханукальный волчок с друзьями',
    en: 'Dreidel online — play the Hanukkah dreidel with friends',
    de: 'Dreidel online — das Chanukka-Spiel mit Freunden',
  },
  lead: {
    ru: 'Ханукальный волчок прямо в браузере: позовите друзей ссылкой в WhatsApp, сыграйте на одном телефоне по кругу или с компьютером. Без установки, бесплатно, на пяти языках.',
    en: 'The Hanukkah dreidel right in your browser: invite friends with a WhatsApp link, pass one phone around, or play the computer. Nothing to install, free, in five languages.',
    de: 'Der Chanukka-Kreisel direkt im Browser: Lade Freunde mit einem WhatsApp-Link ein, spielt reihum an einem Handy oder gegen den Computer. Ohne Installation, kostenlos, in fünf Sprachen.',
  },
  crumb: { ru: 'Дрейдл', en: 'Dreidel', de: 'Dreidel' },
  start: { ru: 'Играть в дрейдл', en: 'Play the dreidel', de: 'Dreidel spielen' },
  sections: [
    {
      h: { ru: 'Три способа сыграть', en: 'Three ways to play', de: 'Drei Arten zu spielen' },
      p: {
        ru: 'С друзьями издалека: ведущий создаёт комнату и отправляет ссылку или QR-код — каждый крутит волчок на своём телефоне, а результат видят все. На одном телефоне: впишите имена, и телефон передают по кругу. С компьютером: вы и до трёх компьютерных игроков — работает даже без интернета.',
        en: 'With friends far away: the host creates a room and sends a link or a QR code — everyone spins on their own phone and all see the result. On one phone: type in the names and pass the phone around. Against the computer: you and up to three computer players — it works even offline.',
        de: 'Mit Freunden aus der Ferne: Wer leitet, erstellt einen Raum und schickt einen Link oder QR-Code — jeder dreht auf seinem Handy, alle sehen das Ergebnis. An einem Handy: Namen eintragen und das Handy reihum weitergeben. Gegen den Computer: du und bis zu drei Computerspieler — es geht sogar ohne Internet.',
      },
    },
    {
      h: { ru: 'Правила игры', en: 'The rules', de: 'Die Regeln' },
      p: {
        ru: 'У каждого 10 монет, по одной кладут в банк. Потом по очереди крутят волчок: что выпало, то и делаете. Когда очередь возвращается к первому и когда банк пуст, все снова кладут по монете. У кого монет не осталось — выбывает. Партия — 5 кругов; побеждает тот, у кого больше монет. Число монет и кругов ведущий может изменить.',
        en: 'Everyone has 10 coins and puts one into the pot. Then you spin in turn and do what the letter says. When the turn comes back to the first player, and when the pot is empty, everyone puts in a coin again. A player with no coins left is out. A game is 5 rounds; whoever has the most coins wins. The host can change the number of coins and rounds.',
        de: 'Jeder hat 10 Münzen und legt eine in den Topf. Dann dreht ihr reihum und tut, was der Buchstabe sagt. Wenn die Runde wieder beim Ersten ist und wenn der Topf leer ist, legen alle wieder eine Münze hinein. Wer keine Münzen mehr hat, scheidet aus. Ein Spiel dauert 5 Runden; es gewinnt, wer die meisten Münzen hat. Münzen und Runden kann die Spielleitung ändern.',
      },
    },
    {
      h: { ru: 'Почему играют в дрейдл', en: 'Why we play dreidel', de: 'Warum man Dreidel spielt' },
      p: {
        ru: 'Буквы на гранях — נ ג ה ש — первые буквы слов «Нес гадоль ґая шам»: «Великое чудо было там». В Земле Израиля пишут פ — «по»: «великое чудо было здесь». Волчок напоминает о чуде Хануки, а игра собирает вместе детей и взрослых.',
        en: 'The letters on the sides — נ ג ה ש — stand for “Nes gadol hayah sham”: “A great miracle happened there”. In the Land of Israel the last letter is פ — “po”: “a great miracle happened here”. The dreidel recalls the miracle of Hanukkah, and the game brings children and adults together.',
        de: 'Die Buchstaben auf den Seiten — נ ג ה ש — stehen für „Nes gadol haja scham“: „Ein großes Wunder geschah dort“. Im Land Israel steht dort פ — „po“: „ein großes Wunder geschah hier“. Der Kreisel erinnert an das Wunder von Chanukka, und das Spiel bringt Kinder und Erwachsene zusammen.',
      },
    },
  ],
  letters: {
    nun: { ru: 'נ (нун) — ничего не происходит', en: 'נ (nun) — nothing happens', de: 'נ (Nun) — nichts passiert' },
    gimel: { ru: 'ג (гимель) — забираете весь банк', en: 'ג (gimel) — you take the whole pot', de: 'ג (Gimel) — du nimmst den ganzen Topf' },
    hei: { ru: 'ה (ґей) — забираете половину банка', en: 'ה (hei) — you take half the pot', de: 'ה (He) — du nimmst den halben Topf' },
    shin: { ru: 'ש (шин) или פ (пэй) — кладёте монету в банк', en: 'ש (shin) or פ (pei) — you put a coin into the pot', de: 'ש (Schin) oder פ (Pe) — du legst eine Münze in den Topf' },
  },
  datesH: { ru: 'Ханука {year}', en: 'Hanukkah {year}', de: 'Chanukka {year}' },
  dates: {
    ru: 'Первую свечу зажигают вечером {first}; последний, восьмой день Хануки — {last}.',
    en: 'The first candle is lit on the evening of {first}; the eighth and last day of Hanukkah is {last}.',
    de: 'Die erste Kerze wird am Abend des {first} gezündet; der achte und letzte Tag von Chanukka ist der {last}.',
  },
  faq: {
    ru: [
      ['Нужно ли устанавливать приложение?', 'Нет. Дрейдл открывается в браузере телефона или компьютера — и во встроенном браузере WhatsApp, если открыть ссылку-приглашение.'],
      ['Можно ли играть без интернета?', 'Да: игра с компьютером и игра на одном телефоне работают без сети, если сайт уже открывали. Для игры с друзьями издалека нужен интернет.'],
      ['Сколько человек может играть?', 'В комнате с друзьями — до 30 игроков, на одном телефоне — от 2 до 8, против компьютера — вы и до трёх компьютерных игроков.'],
      ['Это бесплатно?', 'Да, полностью. Монеты в игре виртуальные; у кого есть аккаунт Нифлаот, тому выигрыш засчитывается в игровые монеты Pelecoin.'],
    ],
    en: [
      ['Do I need to install an app?', 'No. The dreidel opens in the browser of a phone or computer — also in WhatsApp’s built-in browser when you open an invitation link.'],
      ['Can I play offline?', 'Yes: the game against the computer and the game on one phone work without a connection once the site has been opened. Playing with friends far away needs the internet.'],
      ['How many people can play?', 'Up to 30 players in a room with friends, 2 to 8 on one phone, and you plus up to three computer players against the computer.'],
      ['Is it free?', 'Yes, completely. The coins in the game are virtual; with a Niflaot account your winnings are added to your Pelecoin game coins.'],
    ],
    de: [
      ['Muss ich eine App installieren?', 'Nein. Der Dreidel öffnet sich im Browser von Handy oder Computer — auch im eingebauten Browser von WhatsApp, wenn du einen Einladungslink öffnest.'],
      ['Kann ich offline spielen?', 'Ja: Das Spiel gegen den Computer und das Spiel an einem Handy laufen ohne Netz, wenn die Seite schon einmal geöffnet war. Mit Freunden aus der Ferne braucht man Internet.'],
      ['Wie viele können mitspielen?', 'Bis zu 30 Spieler in einem Raum mit Freunden, 2 bis 8 an einem Handy, und gegen den Computer du und bis zu drei Computerspieler.'],
      ['Ist es kostenlos?', 'Ja, ganz. Die Münzen im Spiel sind virtuell; mit einem Niflaot-Konto wird dein Gewinn deinen Pelecoin-Spielmünzen gutgeschrieben.'],
    ],
  },
};

export const SIDDUR: SeoText & { prayersH: T; prayer: Record<'shacharit' | 'hallel' | 'rabbeinu-tam' | 'musaf' | 'chanukah' | 'mincha' | 'maariv' | 'havdalah' | 'kiddush-levana' | 'bedtime' | 'tefilat-haderech' | 'birkat-hamazon' | 'geula' | 'beginners' | 'kids', T> } = {
  title: {
    ru: 'Сидур онлайн с транслитом и переводом — нусах Хабад',
    en: 'Siddur online with transliteration and translation — Chabad',
    de: 'Siddur online mit Umschrift und Übersetzung — Chabad',
  },
  lead: {
    ru: 'Шахарит, Минха, Маарив и Биркат ґа-мазон по сидуру «Теилат Ашем»: иврит с огласовками, транслит (ашкеназский или сефардский), пословный перевод, голос чтеца и подсветка слов. Вставки дня — по еврейскому календарю.',
    en: 'Shacharit, Mincha, Maariv and Birkat Hamazon from the Siddur “Tehillat Hashem”: vowelled Hebrew, transliteration (Ashkenazi or Sephardi), a reader’s voice with the words highlighted. The day’s additions follow the Jewish calendar.',
    de: 'Schacharit, Mincha, Maariw und Birkat ha-Mason nach dem Siddur „Tehillat Haschem“: Hebräisch mit Vokalzeichen, Umschrift (aschkenasisch oder sefardisch), Wort-für-Wort-Übersetzung, die Stimme eines Vorbeters mit Hervorhebung der Wörter. Die Einschübe des Tages nach dem jüdischen Kalender.',
  },
  crumb: { ru: 'Сидур', en: 'Siddur', de: 'Siddur' },
  start: { ru: 'Открыть сидур — молитва по времени', en: 'Open the siddur — the prayer for now', de: 'Siddur öffnen — das Gebet für jetzt' },
  sections: [
    {
      h: { ru: 'Для тех, кто только начинает', en: 'For those just starting', de: 'Für den Anfang' },
      p: {
        ru: 'Каждое слово можно читать транслитом — крупно, с ивритом под ним, слева направо или справа налево. Слова подсвечиваются за голосом чтеца, скорость — от 0,5× до 3,5×. Раздел «Для начинающих» — благословения на Тору и тфилин, «Шма Исраэль», короткая Амида и «Брих рахамана».',
        en: 'Every word can be read in transliteration — large, with the Hebrew under it, left to right or right to left. The words light up with the reader’s voice, at 0.5× to 3.5×. The “For beginners” section has the blessings on the Torah and tefillin, Shema Yisrael, a short Amidah and Brich Rachamana.',
        de: 'Jedes Wort lässt sich in Umschrift lesen — groß, mit dem Hebräischen darunter, von links nach rechts oder von rechts nach links. Die Wörter leuchten mit der Stimme des Vorbeters auf, 0,5× bis 3,5×. Der Teil „Für den Anfang“ enthält die Segenssprüche über die Tora und die Tefillin, Schma Jisrael, eine kurze Amida und Brich Rachamana.',
      },
    },
    {
      h: { ru: 'Сегодняшние вставки — сами', en: 'Today’s additions — by themselves', de: 'Die Einschübe von heute — von selbst' },
      p: {
        ru: 'Сидур знает календарь: «Мориид ґа-таль» или «Машив ґа-руах», «Яале ве-яво» в Рош ходеш, «Аль ґа-нисим» в Хануку и Пурим, Таханун и «Авину малкену» — только в свои дни. Лишнее не показывается; все вставки можно открыть в настройках. Части, которые говорят только в миньяне, свёрнуты.',
        en: 'The Siddur knows the calendar: Morid Hatal or Mashiv Haruach, Yaaleh Veyavo on Rosh Chodesh, Al Hanissim on Hanukkah and Purim, Tachanun and Avinu Malkeinu only on their days. What does not apply is hidden; all additions can be shown in the settings. The parts said only with a minyan are folded.',
        de: 'Der Siddur kennt den Kalender: Morid ha-Tal oder Maschiw ha-Ruach, Jaale we-Jawo an Rosch Chodesch, Al ha-Nissim an Chanukka und Purim, Tachanun und Awinu Malkenu nur an ihren Tagen. Was nicht gilt, wird nicht gezeigt; alle Einschübe lassen sich in den Einstellungen öffnen. Was nur im Minjan gesagt wird, ist zugeklappt.',
      },
    },
    {
      h: { ru: 'Пословный перевод', en: 'Word-by-word translation', de: 'Wort-für-Wort-Übersetzung' },
      p: {
        ru: 'Под каждым словом — его перевод на немецкий или украинский: видно, что значит каждое слово молитвы, а не только смысл фразы.',
        en: 'Under each word there is its translation into German or Ukrainian, so you see what every word of the prayer means, not only the sense of the phrase.',
        de: 'Unter jedem Wort steht seine Übersetzung ins Deutsche oder Ukrainische: So siehst du, was jedes Wort des Gebets bedeutet, nicht nur den Sinn des Satzes.',
      },
    },
  ],
  prayersH: { ru: 'Молитвы и их разделы', en: 'The prayers and their sections', de: 'Die Gebete und ihre Teile' },
  prayer: {
    shacharit: { ru: 'Шахарит — утренняя молитва', en: 'Shacharit — the morning prayer', de: 'Schacharit — das Morgengebet' },
    mincha: { ru: 'Минха — дневная молитва', en: 'Mincha — the afternoon prayer', de: 'Mincha — das Nachmittagsgebet' },
    maariv: { ru: 'Маарив — вечерняя молитва', en: 'Maariv — the evening prayer', de: 'Maariw — das Abendgebet' },
    hallel: { ru: 'Галель — Теґилим 113–118 в праздники и Рош ходеш', en: 'Hallel — Tehillim 113–118 on festivals and Rosh Chodesh', de: 'Hallel — Tehillim 113–118 an Feiertagen und Rosch Chodesch' },
    'rabbeinu-tam': { ru: 'Тфилин Рабейну Там — после Шахарита', en: 'Rabbeinu Tam tefillin — after Shacharit', de: 'Tefillin nach Rabbenu Tam — nach Schacharit' },
    musaf: { ru: 'Мусаф Рош ходеш — после Шахарита', en: 'Musaf of Rosh Chodesh — after Shacharit', de: 'Mussaf für Rosch Chodesch — nach Schacharit' },
    chanukah: { ru: 'Зажигание ханукальных свечей — благословения и «Ґа-нерот галалу»', en: 'Lighting the Chanukah candles — the blessings and Haneirot Halalu', de: 'Anzünden der Chanukka-Lichter — die Segenssprüche und «Ha-Nerot Halalu»' },
    'kiddush-levana': { ru: 'Кидуш Левана — благословение на новую луну', en: 'Kiddush Levanah — the blessing over the new moon', de: 'Kiddusch Lewana — der Segen über den neuen Mond' },
    'tefilat-haderech': { ru: 'Тфилат ґа-дерех — молитва в дорогу', en: "Tefilat HaDerech — the Traveler's Prayer", de: 'Tefilat ha-Derech — das Reisegebet' },
    havdalah: { ru: 'Авдала и «Ве-йитен леха» — на исходе Шабата', en: 'Havdalah and Veyiten Lecha — at the end of Shabbat', de: 'Hawdala und «We-jiten lecha» — am Ausgang des Schabbats' },
    geula: { ru: 'Благословения при раскрытии Машиаха', en: 'Blessings upon the revelation of Moshiach', de: 'Segenssprüche bei der Offenbarung des Moschiach' },
    bedtime: { ru: 'Криат Шма аль ґа-мита — Шма перед сном', en: 'Kriat Shema al Hamitah — the bedtime Shema', de: 'Kriat Schma al ha-Mita — das Schma vor dem Schlafen' },
    'birkat-hamazon': { ru: 'Биркат ґа-мазон — благословение после еды', en: 'Birkat Hamazon — the blessing after meals', de: 'Birkat ha-Mason — der Segen nach dem Essen' },
    beginners: { ru: 'Для начинающих', en: 'For beginners', de: 'Für den Anfang' },
    kids: { ru: 'Для детей и 12 псуким Ребе', en: 'For children and the Rebbe’s 12 Pesukim', de: 'Für Kinder und die 12 Pesukim des Rebben' },
  },
  faq: {
    ru: [
      ['По какому нусаху этот сидур?', 'По нусаху Хабад, сидур «Теилат Ашем» (текст — из открытой выгрузки Sefaria).'],
      ['Можно ли читать без знания иврита?', 'Да: включите транслит в «Настройках чтения» — ашкеназское или сефардское произношение, по-русски, по-английски, по-немецки или по-украински.'],
      ['Есть ли звук?', 'Да: голос чтеца — записи thetalkingsiddur.com, с разрешения автора; слова подсвечиваются за голосом.'],
      ['Нужно ли регистрироваться?', 'Нет, сидур открыт всем без входа и бесплатно.'],
    ],
    en: [
      ['Which nusach is this Siddur?', 'Nusach Chabad, the Siddur “Tehillat Hashem” (the text — from Sefaria’s open export).'],
      ['Can I read it without knowing Hebrew?', 'Yes: turn on transliteration in “Reading settings” — Ashkenazi or Sephardi pronunciation, in English, Russian, German or Ukrainian.'],
      ['Is there audio?', 'Yes: a reader’s voice — recordings from thetalkingsiddur.com, with the author’s permission; the words light up with the voice.'],
      ['Do I need to sign up?', 'No, the Siddur is open to everyone without signing in, and free.'],
    ],
    de: [
      ['Nach welchem Nussach ist dieser Siddur?', 'Nach Nussach Chabad, der Siddur „Tehillat Haschem“ (der Text — aus dem offenen Export von Sefaria).'],
      ['Kann ich ohne Hebräischkenntnisse lesen?', 'Ja: Schalte in den „Leseeinstellungen“ die Umschrift ein — aschkenasische oder sefardische Aussprache, auf Deutsch, Englisch, Russisch oder Ukrainisch.'],
      ['Gibt es Ton?', 'Ja: die Stimme eines Vorbeters — Aufnahmen von thetalkingsiddur.com, mit Erlaubnis des Autors; die Wörter leuchten mit der Stimme auf.'],
      ['Muss ich mich anmelden?', 'Nein, der Siddur ist für alle ohne Anmeldung offen und kostenlos.'],
    ],
  },
};

export const TANYA: SeoText & { daysH: T } = {
  title: {
    ru: 'Тания на сегодня — урок в день с текстом и слайдами',
    en: 'Today’s Tanya — the daily lesson with text and slides',
    de: 'Tanja für heute — die tägliche Lektion mit Text und Folien',
  },
  lead: {
    ru: 'Ежедневный урок Тании, как в Хитасе: год начинается 19 кислева, для обычного и високосного года — своё деление. Текст Алтер Ребе на иврите с огласовками и поясняющие слайды.',
    en: 'The daily Tanya lesson, as in Chitas: the year starts on 19 Kislev, with its own division for a regular and a leap year. The Alter Rebbe’s text in vowelled Hebrew with explanatory slides.',
    de: 'Die tägliche Tanja-Lektion wie im Chitas: Das Jahr beginnt am 19. Kislew, ein gewöhnliches und ein Schaltjahr sind eigens eingeteilt. Der Text des Alten Rebben auf Hebräisch mit Vokalzeichen und erklärende Folien.',
  },
  crumb: { ru: 'Тания', en: 'Tanya', de: 'Tanja' },
  start: { ru: 'Урок на сегодня', en: 'Today’s lesson', de: 'Die Lektion von heute' },
  sections: [
    {
      h: { ru: 'Как устроен урок', en: 'How a lesson works', de: 'Wie eine Lektion aufgebaut ist' },
      p: {
        ru: 'Справа — текст дня по абзацам, слева — слайды, которые объясняют его по-русски. Листаете слайд — подсвечиваются его абзацы; нажимаете на абзац — открывается его слайд. Телефон боком или «На весь экран» — слайд и текст рядом.',
        en: 'On one side — the day’s text by paragraphs, on the other — slides that explain it in Russian. Turn a slide and its paragraphs light up; tap a paragraph and its slide opens. Turn the phone sideways or use “Full screen” to see the slide and the text side by side.',
        de: 'Auf der einen Seite der Text des Tages in Absätzen, auf der anderen Folien, die ihn auf Russisch erklären. Blätterst du eine Folie um, leuchten ihre Absätze auf; tippst du auf einen Absatz, öffnet sich seine Folie. Handy quer oder „Vollbild“ — Folie und Text nebeneinander.',
      },
    },
    {
      h: { ru: 'Что такое Тания', en: 'What the Tanya is', de: 'Was die Tanja ist' },
      p: {
        ru: '«Ликутей амарим — Тания» — основная книга хасидута Хабад, её написал рабби Шнеур-Залман из Ляд, Алтер Ребе. Её учат каждый день вместе с Хумашем и Теґилим — это и есть Хитас.',
        en: '“Likkutei Amarim — Tanya” is the fundamental book of Chabad Chassidut, written by Rabbi Schneur Zalman of Liadi, the Alter Rebbe. It is learned every day together with Chumash and Tehillim — that is Chitas.',
        de: '„Likkutej Amarim — Tanja“ ist das Grundbuch der Chabad-Chassidut, geschrieben von Rabbi Schneur Salman von Ljadi, dem Alten Rebben. Man lernt es jeden Tag zusammen mit Chumasch und Tehillim — das ist Chitas.',
      },
    },
  ],
  daysH: { ru: 'Уроки ближайших дней', en: 'The lessons of the coming days', de: 'Die Lektionen der nächsten Tage' },
  faq: {
    ru: [
      ['Откуда текст Тании?', 'Огласованный текст издательства «Кеґот» (Kehot Publication Society, лицензия CC BY-NC), из открытой выгрузки Sefaria.'],
      ['Какое деление по дням?', 'Как в книжках Хитаса: год начинается 19 кислева; в обычном и високосном году деление своё, сайт выбирает его сам по еврейскому календарю.'],
      ['Можно ли пользоваться слайдами?', 'Да: слайды к Тании — общественное достояние (CC0); цитаты текста на них остаются под лицензией «Кеґот».'],
    ],
    en: [
      ['Where is the text of the Tanya from?', 'The vowelled text of Kehot Publication Society (licence CC BY-NC), from Sefaria’s open export.'],
      ['How is it divided into days?', 'As in the Chitas booklets: the year starts on 19 Kislev; a regular and a leap year have their own division, and the site picks it by the Jewish calendar.'],
      ['May I use the slides?', 'Yes: the slides on the Tanya are in the public domain (CC0); the quotations of the text on them stay under the Kehot licence.'],
    ],
    de: [
      ['Woher stammt der Text der Tanja?', 'Der vokalisierte Text von Kehot Publication Society (Lizenz CC BY-NC), aus dem offenen Export von Sefaria.'],
      ['Wie ist sie auf die Tage verteilt?', 'Wie in den Chitas-Heften: Das Jahr beginnt am 19. Kislew; ein gewöhnliches und ein Schaltjahr haben ihre eigene Einteilung, die Seite wählt sie nach dem jüdischen Kalender.'],
      ['Darf ich die Folien verwenden?', 'Ja: Die Folien zur Tanja sind gemeinfrei (CC0); die Zitate des Textes darauf bleiben unter der Lizenz von Kehot.'],
    ],
  },
};

export const RAMBAM: SeoText & { daysH: T; booksH: T; chapters: T } = {
  title: {
    ru: 'Рамбам — глава в день: «Мишне Тора» с огласовками и слайдами',
    en: 'Rambam — a chapter a day: Mishneh Torah with vowels and slides',
    de: 'Rambam — ein Kapitel am Tag: Mischne Tora mit Vokalen und Folien',
  },
  lead: {
    ru: '«Мишне Тора» Рамбама по циклу «глава в день», как его учат во всём мире: текст на иврите с огласовками, слайды с объяснением каждой галахи, перевод слов по нажатию и английский перевод р. Элияґу Тугера.',
    en: 'The Rambam’s Mishneh Torah in the worldwide chapter-a-day cycle: vowelled Hebrew text, slides explaining each halachah, the meaning of a word at a tap, and Rabbi Eliyahu Touger’s English translation.',
    de: 'Die Mischne Tora des Rambam im weltweiten Zyklus „ein Kapitel am Tag“: hebräischer Text mit Vokalzeichen, Folien, die jede Halacha erklären, die Bedeutung eines Wortes per Tippen und die englische Übersetzung von Rabbi Elijahu Touger.',
  },
  crumb: { ru: 'Мишне Тора', en: 'Mishneh Torah', de: 'Mischne Tora' },
  start: { ru: 'Глава на сегодня', en: 'Today’s chapter', de: 'Das Kapitel von heute' },
  sections: [
    {
      h: { ru: 'Как устроена глава', en: 'How a chapter works', de: 'Wie ein Kapitel aufgebaut ist' },
      p: {
        ru: 'Справа — текст Рамбама по галахот, слева — слайды: таблицы, схемы и выводы, по слайду на одну-две галахи. Нажмите на слово — увидите, как оно читается, что значит в этой галахе и его основную форму; слово можно добавить в «Мои слова». Под каждой галахой можно открыть английский перевод.',
        en: 'On one side — the Rambam’s text by halachot, on the other — slides: tables, diagrams and conclusions, a slide for one or two halachot. Tap a word to see how it is read, what it means in this halachah and its basic form; you can add it to “My words”. Under each halachah you can open the English translation.',
        de: 'Auf der einen Seite der Text des Rambam nach Halachot, auf der anderen Folien: Tabellen, Schemata und Schlüsse, eine Folie für eine oder zwei Halachot. Tippe auf ein Wort und sieh, wie es gelesen wird, was es in dieser Halacha bedeutet und seine Grundform; du kannst es zu „Meine Wörter“ hinzufügen. Unter jeder Halacha lässt sich die englische Übersetzung öffnen.',
      },
    },
    {
      h: { ru: 'Цикл «глава в день»', en: 'The chapter-a-day cycle', de: 'Der Zyklus „ein Kapitel am Tag“' },
      p: {
        ru: 'В 1984 году Ребе призвал учить Рамбама каждый день; за цикл «глава в день» вся «Мишне Тора» — {chapters} глав — проходится примерно за три года. Сайт открывает главу этого дня; можно вернуться к прошедшим дням по полосе дат.',
        en: 'In 1984 the Rebbe called for learning the Rambam every day; in the chapter-a-day cycle the whole Mishneh Torah — {chapters} chapters — is completed in about three years. The site opens the chapter of the day; you can go back to past days along the date bar.',
        de: '1984 rief der Rebbe dazu auf, jeden Tag Rambam zu lernen; im Zyklus „ein Kapitel am Tag“ wird die ganze Mischne Tora — {chapters} Kapitel — in etwa drei Jahren beendet. Die Seite öffnet das Kapitel des Tages; über die Datumsleiste kommst du zu früheren Tagen zurück.',
      },
    },
  ],
  daysH: { ru: 'Главы ближайших дней', en: 'The chapters of the coming days', de: 'Die Kapitel der nächsten Tage' },
  booksH: { ru: '14 книг «Мишне Торы»', en: 'The 14 books of the Mishneh Torah', de: 'Die 14 Bücher der Mischne Tora' },
  chapters: { ru: 'глав', en: 'chapters', de: 'Kapitel' },
  faq: {
    ru: [
      ['Откуда текст «Мишне Торы»?', 'Иврит — издание «Torat Emet» (общественное достояние), английский — перевод р. Элияґу Тугера (Moznaim, CC BY-NC); оба — из открытой выгрузки Sefaria.'],
      ['На каком языке слайды?', 'Слайды и перевод слов — по-русски; английский перевод текста — под каждой галахой.'],
      ['Сколько времени занимает глава?', 'Обычно 10–20 минут: глава — от нескольких до двух-трёх десятков галахот.'],
    ],
    en: [
      ['Where is the text from?', 'The Hebrew — the “Torat Emet” edition (public domain), the English — Rabbi Eliyahu Touger’s translation (Moznaim, CC BY-NC); both from Sefaria’s open export.'],
      ['What language are the slides in?', 'The slides and the word meanings are in Russian; the English translation of the text is under each halachah.'],
      ['How long does a chapter take?', 'Usually 10–20 minutes: a chapter has from a few to two or three dozen halachot.'],
    ],
    de: [
      ['Woher stammt der Text?', 'Das Hebräische — die Ausgabe „Torat Emet“ (gemeinfrei), das Englische — die Übersetzung von Rabbi Elijahu Touger (Moznaim, CC BY-NC); beides aus dem offenen Export von Sefaria.'],
      ['In welcher Sprache sind die Folien?', 'Folien und Wortbedeutungen sind auf Russisch; die englische Übersetzung des Textes steht unter jeder Halacha.'],
      ['Wie lange dauert ein Kapitel?', 'Meist 10–20 Minuten: Ein Kapitel hat einige bis zwei, drei Dutzend Halachot.'],
    ],
  },
};

/**
 * «Установка мезузы» (`/mezuzah/`, owner, 13.12.2026: «страницу для поиска с превью»): the questions and answers, the steps
 * and the blessing come from the app's own texts (src/mezuzah/<lang>.ts); here — the title, the lead and the sections.
 */
export const MEZUZAH: Omit<SeoText, 'faq'> & { stepsH: T; blessingH: T; onlineH: T; online: T } = {
  title: {
    ru: 'Как правильно повесить мезузу — сторона, высота, благословение',
    en: 'How to affix a mezuzah — which side, how high, the blessing',
    de: 'Mesusa richtig anbringen — Seite, Höhe, Segensspruch',
  },
  lead: {
    ru: 'Где нужна мезуза, на какую сторону двери и на какую высоту её ставят, какое благословение говорят, как проверять и что делать при переезде — коротко и по порядку, по обычаю Хабада. И 60 вопросов и ответов.',
    en: 'Where a mezuzah is needed, on which side of the door and how high it goes, which blessing is said, how to check it and what to do when moving — short and step by step, by the custom of Chabad. Plus 60 questions answered.',
    de: 'Wo eine Mesusa nötig ist, auf welche Seite der Tür und in welche Höhe sie kommt, welcher Segensspruch gesagt wird, wie man sie prüft und was beim Umzug zu tun ist — kurz und der Reihe nach, nach dem Brauch von Chabad. Dazu 60 Fragen mit Antworten.',
  },
  crumb: { ru: 'Установка мезузы', en: 'Affixing a mezuzah', de: 'Mesusa anbringen' },
  start: { ru: 'Открыть всё о мезузе', en: 'Open the full guide', de: 'Die ganze Anleitung öffnen' },
  sections: [
    {
      h: { ru: 'Что на странице', en: 'What is on the page', de: 'Was auf der Seite steht' },
      p: {
        ru: '12 главных вопросов плитками — от «что такое мезуза» до переезда; памятка из 8 шагов; схемы: на какую сторону и на какой высоте; благословение на иврите с переводом и транслитом; 60 вопросов и ответов Института Галахи по темам, с поиском; 8 разборов сложных случаев — балкон, две двери, шатающийся косяк. Всё можно распечатать.',
        en: 'The 12 main questions as tiles — from “what is a mezuzah” to moving house; a checklist of 8 steps; drawings: which side and how high; the blessing in Hebrew with translation and transliteration; 60 questions answered by the Halachah Institute, by topic and with search; 8 difficult cases — a balcony, two doors, a loose doorpost. Everything can be printed.',
        de: 'Die 12 wichtigsten Fragen als Kacheln — von „Was ist eine Mesusa?“ bis zum Umzug; eine Anleitung in 8 Schritten; Skizzen: welche Seite und welche Höhe; der Segensspruch auf Hebräisch mit Übersetzung und Umschrift; 60 Fragen mit Antworten des Halacha-Instituts, nach Themen und mit Suche; 8 schwierige Fälle — Balkon, zwei Türen, wackelnder Türpfosten. Alles lässt sich ausdrucken.',
      },
    },
  ],
  stepsH: { ru: 'Пошагово', en: 'Step by step', de: 'Schritt für Schritt' },
  blessingH: { ru: 'Благословение', en: 'The blessing', de: 'Der Segensspruch' },
  onlineH: { ru: 'Проверка мезуз онлайн', en: 'Mezuzah check online', de: 'Mesusot online prüfen' },
  online: {
    ru: 'Пришлите фото мезузы — софер посмотрит её онлайн. Первые 2 мезузы — бесплатно. Фото не заменяет очной проверки, но помогает, если мезуза уже проверялась или софера рядом нет.',
    en: 'Send a photo of your mezuzah and a sofer will look at it online. The first 2 mezuzot are free. A photo does not replace a check in person, but it helps if the mezuzah was checked before or there is no sofer nearby.',
    de: 'Schick ein Foto deiner Mesusa, und ein Sofer schaut sie online an. Die ersten 2 Mesusot sind kostenlos. Ein Foto ersetzt keine Prüfung vor Ort, hilft aber, wenn die Mesusa schon geprüft wurde oder kein Sofer in der Nähe ist.',
  },
};

/* ───── the games (owner, 13.12.2026: «проверь, как SEO раздела игр») — a hub `/games/` and pages of the three daily games ───── */

/** one game on the hub: its name, one line, and where it opens (a page for search, or the app's route) */
export interface HubGame {
  id: string;
  he: string;
  name: T;
  line: T;
  /** a static page of its own (`/word-day/`), otherwise the app's route */
  page?: 'word-day' | 'groups' | 'zip' | 'dreidel' | 'daily';
  route: string;
}

export const GAMES: SeoText & { listH: T; list: HubGame[] } = {
  title: {
    ru: 'Еврейские игры онлайн: вордл на иврите, Четвёрки, Zip, дрейдл',
    en: 'Jewish word games online: Hebrew Wordle, Connections, Zip, dreidel',
    de: 'Jüdische Spiele online: Wordle auf Hebräisch, Vierer, Zip, Dreidel',
  },
  lead: {
    ru: 'Короткие игры на каждый день по словам Танаха и стихам Торы: угадать слово на иврите, разложить слова по группам, провести линию по стиху, выучить стих наизусть. Бесплатно, в браузере, без установки.',
    en: 'Short daily games with the words of Tanach and the verses of the Torah: guess a Hebrew word, sort words into groups, draw a path through a verse, learn a verse by heart. Free, in the browser, nothing to install.',
    de: 'Kurze tägliche Spiele mit den Wörtern des Tanach und den Versen der Tora: ein hebräisches Wort erraten, Wörter in Gruppen ordnen, eine Linie durch einen Vers ziehen, einen Vers auswendig lernen. Kostenlos, im Browser, ohne Installation.',
  },
  crumb: { ru: 'Игры', en: 'Games', de: 'Spiele' },
  start: { ru: 'Все игры', en: 'All games', de: 'Alle Spiele' },
  sections: [
    {
      h: { ru: 'Игры, которые учат', en: 'Games that teach', de: 'Spiele, die lehren' },
      p: {
        ru: 'Каждая игра — на настоящем материале: слова Пророков и Писаний, стихи Торы с комментарием Бааль ґа-Турима, гематрия. Каждый день — новая загадка, одна у всех; можно сравнить результат с друзьями, не раскрывая ответа.',
        en: 'Every game uses real texts: the words of the Prophets and Writings, the verses of the Torah with the commentary of the Baal HaTurim, gematria. Every day brings a new puzzle, the same for everyone; compare results with friends without giving away the answer.',
        de: 'Jedes Spiel arbeitet mit echten Texten: den Wörtern der Propheten und Schriften, den Versen der Tora mit dem Kommentar des Baal HaTurim, Gematria. Jeden Tag gibt es ein neues Rätsel, für alle dasselbe; vergleiche dein Ergebnis mit Freunden, ohne die Lösung zu verraten.',
      },
    },
    {
      h: { ru: 'Под ваш уровень', en: 'At your level', de: 'Passend zu dir' },
      p: {
        ru: 'Иврит знать не обязательно: подсказки, перевод и чтение слов — по желанию. Если игра идёт трудно, она сама предложит уровень полегче, а после лёгких побед — потруднее. Серия по каждой игре — дни подряд; Шабат её не прерывает.',
        en: 'You don’t need to know Hebrew: hints, translations and how a word reads are there if you want them. If a game gets hard, it offers an easier level, and after easy wins a harder one. Each game keeps its own streak of days in a row; Shabbat does not break it.',
        de: 'Hebräisch musst du nicht können: Hinweise, Übersetzung und Aussprache gibt es nach Wunsch. Wird ein Spiel schwer, bietet es eine leichtere Stufe an, nach leichten Siegen eine schwerere. Jedes Spiel hat seine eigene Serie von Tagen hintereinander; Schabbat unterbricht sie nicht.',
      },
    },
  ],
  listH: { ru: 'Все игры', en: 'All the games', de: 'Alle Spiele' },
  list: [
    { id: 'word-day', he: 'מִלַּת הַיּוֹם', page: 'word-day', route: 'word-day', name: { ru: 'Слово дня — вордл на иврите', en: 'Word of the Day — Hebrew Wordle', de: 'Wort des Tages — Wordle auf Hebräisch' }, line: { ru: 'Угадайте слово Танаха из 4 букв за 6 попыток.', en: 'Guess a four-letter word of Tanach in six tries.', de: 'Errate ein Wort des Tanach aus 4 Buchstaben in 6 Versuchen.' } },
    { id: 'groups', he: 'רְבִיעִיּוֹת', page: 'groups', route: 'groups', name: { ru: 'Четвёрки', en: 'Fours — Hebrew Connections', de: 'Vierer — Connections auf Hebräisch' }, line: { ru: '16 слов на 4 группы: по теме, по корню, по гематрии.', en: '16 words into 4 groups: by topic, by root, by gematria.', de: '16 Wörter in 4 Gruppen: nach Thema, Wurzel, Gematria.' } },
    { id: 'zip', he: 'פָּסוּק', page: 'zip', route: 'zip', name: { ru: 'Zip — стих Торы', en: 'Zip — a verse of the Torah', de: 'Zip — ein Vers der Tora' }, line: { ru: 'Одна линия через все клетки — по словам стиха.', en: 'One line through every cell — by the words of a verse.', de: 'Eine Linie durch alle Felder — nach den Wörtern eines Verses.' } },
    { id: 'ladder', he: 'סֻלָּם', route: 'ladder', name: { ru: 'Лестница слов', en: 'Word Ladder', de: 'Wortleiter' }, line: { ru: 'От слова к слову, меняя по одной букве.', en: 'From word to word, one letter at a time.', de: 'Von Wort zu Wort, je ein Buchstabe.' } },
    { id: 'patches', he: 'טְלָאִים', route: 'patches', name: { ru: 'Лоскуты гематрии', en: 'Gematria Patches', de: 'Gematria-Flicken' }, line: { ru: 'Разбейте поле на прямоугольники: буква — число клеток.', en: 'Split the board into rectangles: a letter is the number of cells.', de: 'Teile das Feld in Rechtecke: ein Buchstabe ist die Zahl der Felder.' } },
    { id: 'melt', he: 'פָּסוּק נָמֵס', route: 'melt', name: { ru: 'Тающий стих', en: 'Melting Verse', de: 'Schmelzender Vers' }, line: { ru: 'Слова тают — выучите стих наизусть.', en: 'The words melt away — learn the verse by heart.', de: 'Die Wörter schmelzen — lerne den Vers auswendig.' } },
    { id: 'chain', he: 'שַׁרְשֶׁרֶת', route: 'chain', name: { ru: 'Цепочка', en: 'Chain', de: 'Kette' }, line: { ru: 'Главы, книги, цари, месяцы — по порядку.', en: 'Portions, books, kings, months — in order.', de: 'Wochenabschnitte, Bücher, Könige, Monate — der Reihe nach.' } },
    { id: 'daily', he: 'גִּימַטְרִיָּה', page: 'daily', route: 'daily', name: { ru: 'Гематрия дня', en: 'Gematria of the Day', de: 'Gematria des Tages' }, line: { ru: 'Сосчитайте в уме сумму букв слова.', en: 'Add up the letters of a word in your head.', de: 'Rechne die Buchstaben eines Wortes im Kopf zusammen.' } },
    { id: 'dreidel', he: 'סְבִיבוֹן', page: 'dreidel', route: 'dreidel', name: { ru: 'Дрейдл', en: 'Dreidel', de: 'Dreidel' }, line: { ru: 'Ханукальный волчок с друзьями по ссылке.', en: 'The Hanukkah dreidel with friends by a link.', de: 'Der Chanukka-Kreisel mit Freunden per Link.' } },
  ],
  faq: {
    ru: [
      ['Это бесплатно?', 'Да, все игры бесплатны, без рекламы и подписки.'],
      ['Нужно знать иврит?', 'Нет. Буквы и перевод подсказываются; для «Слова дня» и «Четвёрок» достаточно узнавать буквы, а «Гематрия дня» учит их по ходу.'],
      ['Сколько времени занимает игра?', 'Обычно 3–10 минут. Ежедневные игры — одна загадка в день, у всех одна и та же.'],
      ['Работает на телефоне?', 'Да, в любом браузере. Сайт можно установить на телефон как приложение.'],
    ],
    en: [
      ['Is it free?', 'Yes, every game is free, with no ads and no subscription.'],
      ['Do I need to know Hebrew?', 'No. Letters and translations are there to help; for Word of the Day and Fours it is enough to recognise the letters, and Gematria of the Day teaches them as you play.'],
      ['How long does a game take?', 'Usually 3–10 minutes. The daily games have one puzzle a day, the same for everyone.'],
      ['Does it work on a phone?', 'Yes, in any browser. You can also install the site on your phone as an app.'],
    ],
    de: [
      ['Ist das kostenlos?', 'Ja, alle Spiele sind kostenlos, ohne Werbung und ohne Abo.'],
      ['Muss ich Hebräisch können?', 'Nein. Buchstaben und Übersetzung helfen dir; für das Wort des Tages und die Vierer reicht es, die Buchstaben zu erkennen, und die Gematria des Tages bringt sie dir beim Spielen bei.'],
      ['Wie lange dauert ein Spiel?', 'Meist 3–10 Minuten. Die täglichen Spiele haben ein Rätsel pro Tag, für alle dasselbe.'],
      ['Geht das auf dem Handy?', 'Ja, in jedem Browser. Du kannst die Seite auch als App auf dem Handy installieren.'],
    ],
  },
};

export const WORD_DAY: SeoText = {
  title: {
    ru: 'Вордл на иврите — «Слово дня»: угадайте слово Танаха',
    en: 'Hebrew Wordle — Word of the Day from Tanach',
    de: 'Wordle auf Hebräisch — das Wort des Tages aus dem Tanach',
  },
  lead: {
    ru: 'Каждый день — одно слово из 4 букв, одно у всех. Шесть попыток: зелёная клетка — буква на месте, золотая — есть в слове, серая — нет. После игры — огласовки, чтение, перевод и корень слова.',
    en: 'Every day one four-letter word, the same for everyone. Six tries: a green cell — the letter is in place, gold — it is in the word, grey — it is not. After the game: the vowels, how it reads, the translation and the root.',
    de: 'Jeden Tag ein Wort aus 4 Buchstaben, für alle dasselbe. Sechs Versuche: grün — der Buchstabe steht richtig, gold — er kommt im Wort vor, grau — nicht. Nach dem Spiel: Vokale, Aussprache, Übersetzung und Wurzel.',
  },
  crumb: { ru: 'Слово дня', en: 'Word of the Day', de: 'Wort des Tages' },
  start: { ru: 'Играть — слово дня', en: 'Play today’s word', de: 'Das Wort des Tages spielen' },
  sections: [
    {
      h: { ru: 'Какие слова', en: 'Which words', de: 'Welche Wörter' },
      p: {
        ru: 'Загаданное слово — из самых частых слов Пророков и Писаний: существительное, прилагательное или наречие, без имён собственных. Попыткой может быть любое слово из 4 букв, которое встречается в Танахе. Конечные буквы набираются как обычные.',
        en: 'The hidden word is one of the most frequent words of the Prophets and Writings: a noun, adjective or adverb, never a name. A guess can be any four-letter word that appears in Tanach. Final letters are typed like ordinary ones.',
        de: 'Das gesuchte Wort gehört zu den häufigsten Wörtern der Propheten und Schriften: ein Nomen, Adjektiv oder Adverb, nie ein Name. Raten kannst du jedes Wort aus 4 Buchstaben, das im Tanach vorkommt. Endbuchstaben tippst du wie normale.',
      },
    },
    {
      h: { ru: 'Подсказки и сложность', en: 'Hints and difficulty', de: 'Hinweise und Schwierigkeit' },
      p: {
        ru: 'Две подсказки — значение слова и первая буква. Кнопка 🔎 показывает слова, которые подходят под цвета. «Легко», «Обычно» или «Трудно» меняют время, перевод попыток и подсказки; если игра идёт тяжело, она сама предложит уровень полегче.',
        en: 'Two hints — the meaning and the first letter. The 🔎 button shows the words that fit the colours. Easy, Normal or Hard change the time, the translation of your tries and the help; if it gets hard, the game offers an easier level.',
        de: 'Zwei Hinweise — die Bedeutung und der erste Buchstabe. Der 🔎-Knopf zeigt Wörter, die zu den Farben passen. Leicht, Normal oder Schwer ändern Zeit, Übersetzung der Versuche und Hilfen; wird es schwer, bietet das Spiel eine leichtere Stufe an.',
      },
    },
  ],
  faq: {
    ru: [
      ['Чем это отличается от обычного Wordle?', 'Слово — на иврите и из Танаха, в нём 4 буквы, а после игры вы узнаёте, что оно значит и где встречается.'],
      ['Нужно знать иврит?', 'Достаточно узнавать буквы, а если выбрать «Не знаю букв» — под буквами клавиатуры будут их названия. На «Легко» подходящие слова показываются с переводом.'],
      ['Когда появляется новое слово?', 'В полночь по времени вашего устройства.'],
      ['Можно поделиться результатом?', 'Да — квадратиками, без ответа, как в Wordle.'],
    ],
    en: [
      ['How is it different from Wordle?', 'The word is Hebrew and from Tanach, it has four letters, and after the game you learn what it means and where it appears.'],
      ['Do I need to know Hebrew?', 'Recognising the letters is enough, and if you choose “I don’t know the letters”, the keyboard shows their names. On Easy the words that fit come with a translation.'],
      ['When is there a new word?', 'At midnight on your device.'],
      ['Can I share my result?', 'Yes — as coloured squares without the answer, like Wordle.'],
    ],
    de: [
      ['Was ist anders als bei Wordle?', 'Das Wort ist hebräisch und stammt aus dem Tanach, es hat 4 Buchstaben, und nach dem Spiel erfährst du, was es bedeutet und wo es vorkommt.'],
      ['Muss ich Hebräisch können?', 'Die Buchstaben zu erkennen reicht, und wenn du „Ich kenne die Buchstaben nicht“ wählst, stehen ihre Namen auf der Tastatur. Auf Leicht kommen passende Wörter mit Übersetzung.'],
      ['Wann gibt es ein neues Wort?', 'Um Mitternacht auf deinem Gerät.'],
      ['Kann ich mein Ergebnis teilen?', 'Ja — als farbige Quadrate ohne Lösung, wie bei Wordle.'],
    ],
  },
};

export const GROUPS_SEO: SeoText = {
  title: {
    ru: '«Четвёрки» — головоломка со словами Танаха: 16 слов, 4 группы',
    en: 'Fours — a Hebrew Connections puzzle with the words of Tanach',
    de: 'Vierer — ein Connections-Rätsel mit Wörtern des Tanach',
  },
  lead: {
    ru: 'Шестнадцать слов на иврите нужно разложить на четыре группы по четыре: две — по теме, одна — по общему корню, одна — по равной гематрии. Четыре ошибки — и игра окончена. Одна головоломка в день, у всех одна.',
    en: 'Sort sixteen Hebrew words into four groups of four: two by topic, one by a shared root, one by equal gematria. Four mistakes end the game. One puzzle a day, the same for everyone.',
    de: 'Ordne sechzehn hebräische Wörter in vier Gruppen zu je vier: zwei nach Thema, eine nach gemeinsamer Wurzel, eine nach gleicher Gematria. Vier Fehler beenden das Spiel. Ein Rätsel pro Tag, für alle dasselbe.',
  },
  crumb: { ru: 'Четвёрки', en: 'Fours', de: 'Vierer' },
  start: { ru: 'Играть в «Четвёрки»', en: 'Play Fours', de: 'Vierer spielen' },
  sections: [
    {
      h: { ru: 'Как играть', en: 'How to play', de: 'So wird gespielt' },
      p: {
        ru: 'Выберите четыре слова, которые, по-вашему, составляют группу, и нажмите «Проверить». Верно — группа открывается с названием. «Почти! Три из четырёх» значит, что одно слово лишнее. Каждое слово подходит ровно к одной группе.',
        en: 'Pick four words you think belong together and press Check. If you are right, the group opens with its name. “Almost! Three of four” means one word is wrong. Each word fits exactly one group.',
        de: 'Wähle vier Wörter, die deiner Meinung nach zusammengehören, und drücke „Prüfen“. Stimmt es, öffnet sich die Gruppe mit ihrem Namen. „Fast! Drei von vier“ heißt: ein Wort passt nicht. Jedes Wort passt zu genau einer Gruppe.',
      },
    },
    {
      h: { ru: 'Чему учит', en: 'What it teaches', de: 'Was man lernt' },
      p: {
        ru: 'После игры — все группы с переводом, у гематрии — сумма букв, а каждое слово ведёт в словарь Танаха. Перевод под словами можно включить во время игры.',
        en: 'After the game you see all the groups with translations, the letter sums of the gematria group, and every word links to the Tanach dictionary. Translations under the words can be switched on while you play.',
        de: 'Nach dem Spiel siehst du alle Gruppen mit Übersetzung, bei der Gematria die Summe der Buchstaben, und jedes Wort führt ins Tanach-Wörterbuch. Die Übersetzung unter den Wörtern kannst du beim Spielen einschalten.',
      },
    },
  ],
  faq: {
    ru: [
      ['Это как Connections?', 'Да, по той же идее, но слова — из Танаха, а группы бывают и по корню, и по гематрии.'],
      ['Нужно знать иврит?', 'Помогает, но не обязательно: на «Легко» перевод виден под каждым словом.'],
      ['Сколько ошибок можно сделать?', 'Четыре.'],
    ],
    en: [
      ['Is it like Connections?', 'Yes, the same idea, but the words are from Tanach and groups can also be by root or by gematria.'],
      ['Do I need to know Hebrew?', 'It helps but is not required: on Easy the translation is shown under every word.'],
      ['How many mistakes may I make?', 'Four.'],
    ],
    de: [
      ['Ist das wie Connections?', 'Ja, dieselbe Idee, aber die Wörter stammen aus dem Tanach, und Gruppen gibt es auch nach Wurzel oder Gematria.'],
      ['Muss ich Hebräisch können?', 'Es hilft, ist aber nicht nötig: Auf Leicht steht die Übersetzung unter jedem Wort.'],
      ['Wie viele Fehler darf ich machen?', 'Vier.'],
    ],
  },
};

export const ZIP_SEO: SeoText = {
  title: {
    ru: 'Zip — головоломка по стиху Торы: одна линия через все клетки',
    en: 'Zip — a Torah verse puzzle: one line through every cell',
    de: 'Zip — ein Rätsel zu einem Tora-Vers: eine Linie durch alle Felder',
  },
  lead: {
    ru: 'Кружки с числами — слова стиха по порядку. Проведите одну линию от 1 до последнего числа так, чтобы она прошла через все клетки поля. Собрали — стих складывается на иврите с переводом и словами Бааль ґа-Турима.',
    en: 'The numbered circles are the words of a verse in order. Draw one line from 1 to the last number so that it passes through every cell. Solve it and the verse assembles in Hebrew, with a translation and the words of the Baal HaTurim.',
    de: 'Die Kreise mit Zahlen sind die Wörter eines Verses der Reihe nach. Ziehe eine Linie von 1 bis zur letzten Zahl, die durch alle Felder geht. Gelöst — der Vers setzt sich auf Hebräisch zusammen, mit Übersetzung und den Worten des Baal HaTurim.',
  },
  crumb: { ru: 'Zip', en: 'Zip', de: 'Zip' },
  start: { ru: 'Играть в Zip', en: 'Play Zip', de: 'Zip spielen' },
  sections: [
    {
      h: { ru: 'Уровни', en: 'Levels', de: 'Stufen' },
      p: {
        ru: 'Десять уровней — от поля 4×4 до 9×9. Без подсказок уровень растёт, с тремя подсказками — опускается; если поле дважды бросили, игра предложит уровень полегче. «Подсказка» ведёт линию до места, где она верна, и ещё на шаг.',
        en: 'Ten levels, from a 4×4 board to 9×9. Without hints the level rises, with three hints it drops; if you leave a board twice, the game offers an easier level. A hint draws the line up to where it is right, and one step more.',
        de: 'Zehn Stufen, vom Feld 4×4 bis 9×9. Ohne Hinweise steigt die Stufe, mit drei Hinweisen sinkt sie; brichst du zweimal ab, bietet das Spiel eine leichtere Stufe an. Ein Hinweis führt die Linie bis dahin, wo sie stimmt, und einen Schritt weiter.',
      },
    },
    {
      h: { ru: 'Стихи', en: 'The verses', de: 'Die Verse' },
      p: {
        ru: 'Только стихи Торы, к которым есть комментарий Бааль ґа-Турима из уроков сайта; стих недельной главы — первым. Каждый заход — другой стих.',
        en: 'Only verses of the Torah with a commentary of the Baal HaTurim from the site’s lessons; the verse of the weekly portion comes first. Every visit brings another verse.',
        de: 'Nur Verse der Tora mit einem Kommentar des Baal HaTurim aus den Lektionen der Seite; der Vers des Wochenabschnitts zuerst. Jeder Besuch bringt einen anderen Vers.',
      },
    },
  ],
  faq: {
    ru: [
      ['Нужно знать иврит?', 'Нет: играют по числам, а стих потом показывается с переводом.'],
      ['Можно ли пройти линией по клетке дважды?', 'Нет, каждая клетка — ровно один раз, и в последнее число линия входит последним шагом.'],
      ['Сколько это занимает?', 'Обычно 1–5 минут.'],
    ],
    en: [
      ['Do I need to know Hebrew?', 'No: you play by the numbers, and the verse is then shown with a translation.'],
      ['May the line cross a cell twice?', 'No, each cell exactly once, and the line enters the last number only as its last step.'],
      ['How long does it take?', 'Usually 1–5 minutes.'],
    ],
    de: [
      ['Muss ich Hebräisch können?', 'Nein: Gespielt wird nach Zahlen, der Vers erscheint danach mit Übersetzung.'],
      ['Darf die Linie ein Feld zweimal kreuzen?', 'Nein, jedes Feld genau einmal, und in die letzte Zahl geht die Linie erst mit dem letzten Schritt.'],
      ['Wie lange dauert es?', 'Meist 1–5 Minuten.'],
    ],
  },
};
