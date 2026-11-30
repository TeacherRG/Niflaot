import type { LessonText } from '../../types';

const en: LessonText = {
  title: 'Baal HaTurim: Miketz',
  hero: {
    heading: 'Baal HaTurim: <i>three riddles about Yosef the ruler</i>',
    author: 'based on the commentary of the Baal HaTurim, Rabbi Yaakov ben Asher',
    intro:
      'Yosef came out of prison, interpreted Pharaoh’s dreams and became the ruler of Egypt. Famine came — and the brothers who sold him come to him for bread and bow down to the ground. The Baal HaTurim found hidden words and numbers in Parshat Miketz. Count for yourself: what Yosef’s new name means, what came true when the brothers bowed down, and whom Yehudah hinted at.',
  },
  summary:
    'Parshat Miketz through the eyes of the Baal HaTurim: “Tzafnat paneach” is an acronym: “seer, redeemer, prophet, support, interpreter, humble, prophet, visionary”; “to you” = 90 = “circumcision”: Yosef told the Egyptians to be circumcised; “and they bowed down to him” = 772 = “here the dream came true”; “and he made himself a stranger” = 686 = “through the man — Gavriel”; “nachnu,” not “anachnu”: one brother is missing; “were not” = 52 = “Kalev”; “bevo” = 11 — until the eleven brothers come.',
  glossary: {
    'מקץ': '“at the end” — the name of the parshah',
    'צפנת פענח': '“Tzafnat paneach” — the name Pharaoh gave Yosef',
    'צפנתפענח': '“Tzafnat paneach” — Yosef’s name, the letters in a row',
    'צפנת': 'the first word of the name “Tzafnat paneach”',
    'פענח': 'the second word of the name “Tzafnat paneach”',
    'ויקרא פרעה שם יוסף צפנת פענח': '“and Pharaoh called Yosef: Tzafnat paneach”',
    'צופה פודה נביא תומך פותר עניו נביא חוזה': '“seer, redeemer, prophet, support, interpreter, humble, prophet, visionary”',
    'צדיק פטפט נפש תאוה פוטיפר ענה נפשו חנם': '“a righteous man who crushed the desire of the soul; Potiphar tormented his soul for nothing”',
    'שבע שנים שבע פרות': '“seven years, seven cows”',
    'ראובן שמעון לוי יהודה': 'Reuven, Shimon, Levi, Yehudah — sons of Yaakov',
    'שר המשקים שר האופים': '“the chief butler, the chief baker”',
    'לכם': '“to you”',
    'לכם תעשו': '“to you — do”',
    'אשר יאמר לכם תעשו': '“what he says to you, do”',
    'המילה': '“circumcision” (brit milah)',
    'השבת': '“Shabbat”',
    'התורה': '“the Torah”',
    'הלחם': '“bread”',
    'וישתחוו': '“and they bowed down”',
    'לו': '“to him”',
    'וישתחוו לו': '“and they bowed down to him”',
    'ויבאו אחי יוסף וישתחוו לו אפים ארצה': '“and Yosef’s brothers came and bowed down to him with their faces to the ground”',
    'בכאן נתקיים החלום': '“here the dream came true”',
    'שבע שנות רעב': '“seven years of famine”',
    'אחי יוסף': '“Yosef’s brothers”',
    'ארץ מצרים': '“the land of Egypt”',
    'ויתנכר': '“and he made himself a stranger”',
    'ויכרם ויתנכר אליהם': '“and he recognized them, and made himself a stranger to them”',
    'על ידי האיש גבריאל': '“through the man — Gavriel”',
    'המלאך מיכאל': '“the angel Michael”',
    'שר המשקים': '“the chief butler”',
    'פוטיפר': 'Potiphar — the Egyptian in whose house Yosef was',
    'נחנו': '“we” (the short form)',
    'אנחנו': '“we” (the usual form)',
    'לא': '“not”',
    'היו': '“were”',
    'לא היו': '“were not”',
    'לא היו עבדיך מרגלים': '“your servants were not spies”',
    'כלב': 'Kalev — one of the twelve spies, a descendant of Yehudah',
    'יהושע': 'Yehoshua — one of the twelve spies, Moshe’s student',
    'משה': 'Moshe',
    'אהרן': 'Aharon',
    'בבוא': '“when (he) comes”',
    'כי אם בבוא אחיכם הקטן הנה': '“unless your youngest brother comes here”',
    'יא': '11',
    'יב': '12',
    'י': '10',
    'ז': '7',
    'שבע פרות': '“seven cows”',
    'שבע שבלים עלות בקנה אחד': '“seven ears of grain came up on one stalk”',
    'ועל פיך ישק כל עמי': '“and by your word all my people shall be fed”',
    'וליוסף ילד שני בנים בטרם תבוא שנת הרעב': '“and to Yosef were born two sons before the year of famine came”',
    'ויאסף אתם אל משמר שלשת ימים': '“and he put them in custody for three days”',
    'מעט צרי ומעט דבש נכאת ולט בטנים ושקדים': '“a little balm and a little honey, spices and lotus, pistachios and almonds”',
  },
  translit: {
    'צפנת': 'Tzafnat',
    'פענח': 'paneach',
    'לכם': 'lachem',
    'וישתחוו': 'vayishtachavu',
    'ויתנכר': 'vayitnaker',
    'נחנו': 'nachnu',
    'לא היו': 'lo hayu',
    'בבוא': 'bevo',
  },
  riddles: [
    {
      title: 'Yosef’s new name',
      cond: `<p>The Baal HaTurim is Rabbi Yaakov ben Asher (c. 1269–1343), the author of the code of law “Arba’ah Turim.” On every verse of the Torah he left short hints: gematria, first and last letters of words. Yosef interpreted Pharaoh’s dreams, and Pharaoh set him over the whole land:</p><p class="verse" dir="rtl" lang="he">ויקרא פרעה שם יוסף צפנת פענח</p><p>“And Pharaoh called Yosef: Tzafnat paneach.”<sup data-src="gen-41-45"></sup> The seven years of famine came, and the Egyptians cried out to Pharaoh for bread. And he answered them:</p><p class="verse" dir="rtl" lang="he">לכו אל יוסף אשר יאמר לכם תעשו</p><p>“Go to Yosef: what he says to you, do.”<sup data-src="gen-41-55"></sup></p><p>The Baal HaTurim reads the name <span class="he">צפנת פענח</span> as an <b>acronym</b> (notarikon): each letter begins a separate word.</p>`,
      steps: [
        {
          q: 'Which phrase is the acronym of the name <span class="he">צפנת פענח</span>?',
          hint: 'Compare the first letters of the words of each phrase with the letters צ־פ־נ־ת־פ־ע־נ־ח: all eight, in order.',
          opts: [
            '“Seer, redeemer, prophet, support, interpreter, humble, prophet, visionary”',
            '“Seven years, seven cows”',
            'Reuven, Shimon, Levi, Yehudah',
            '“The chief butler, the chief baker”',
          ],
        },
        {
          q: 'What does the word <span class="he">לכם</span> — “to you” — equal?',
          hint: 'ל = 30, כ = 20, ם = 40.',
        },
        {
          q: 'Which word equals this number — and tells what Yosef told the Egyptians to do?',
          opts: ['“circumcision”', '“Shabbat”', '“the Torah”', '“bread”'],
        },
      ],
      reveal: {
        h: 'The name and the command',
        p: '“Tzafnat paneach” is an acronym: “seer, redeemer, prophet, support, interpreter, humble, prophet, visionary” — everything Yosef became for Egypt. And “lachem,” “to you,” = 90 = “hamilah,” “circumcision”: when the Egyptians came for bread, Yosef told them to be circumcised first — and Pharaoh said: “what he says to you, do.”',
      },
      lessons: [
        {
          h: 'Eight letters — eight words',
          b: `<p>The eight letters of <span class="he">צפנת פענח</span> — eight words: <span class="he">צופה פודה נביא תומך פותר עניו נביא חוזה</span>.<sup data-src="bht-41-45"></sup></p><p>The Baal HaTurim brings two readings. In the first — the story of Yosef in Egypt: a righteous man stood firm before Potiphar’s wife, and Potiphar threw him into prison for nothing. In the second — who Yosef became: one who sees ahead, saves from famine and interprets dreams.</p><p class="expl"><b>Explanation.</b> Pharaoh gave Yosef an Egyptian name, but in its letters the Baal HaTurim hears the holy tongue. Even in a foreign land, under a foreign name, Yosef remained a righteous man — and a humble one.</p>`,
        },
        {
          h: '“What he says to you — do”',
          b: `<p><span class="he">לכם</span> = 30 + 20 + 40 = 90; <span class="he">המילה</span> = 5 + 40 + 10 + 30 + 5 = 90.<sup data-src="bht-41-55"></sup></p><p class="expl"><b>Explanation.</b> The Egyptians came for bread, and Yosef gave them a mitzvah as well. A ruler who feeds people thinks not only about their bodies.</p>`,
        },
      ],
      reflection: 'Yosef stayed himself even under a foreign name. Where is it hard for me to stay myself — and what helps me?',
      takeaways: [
        'The acronym צפנת פענח: “seer, redeemer, prophet, support, interpreter, humble, prophet, visionary.”',
        'לכם = 90 = המילה: Yosef told the Egyptians to be circumcised.',
      ],
    },
    {
      title: 'The dream came true',
      cond: `<p>The famine came to the land of Canaan too. Yaakov sent ten sons to Egypt for bread. And Yosef was selling bread to all the people:</p><p class="verse" dir="rtl" lang="he">ויבאו אחי יוסף וישתחוו לו אפים ארצה</p><p>“And Yosef’s brothers came and bowed down to him with their faces to the ground.”</p><p class="verse" dir="rtl" lang="he">וירא יוסף את אחיו ויכרם ויתנכר אליהם</p><p>“And Yosef saw his brothers, and recognized them, and made himself a stranger to them.”<sup data-src="gen-42-6"></sup></p><p>Many years earlier Yosef had dreamt that his brothers’ sheaves bowed down to his sheaf (Genesis 37:7).</p>`,
      steps: [
        {
          q: 'What do the words <span class="he">וישתחוו לו</span> — “and they bowed down to him” — equal?',
          hint: 'וישתחוו = 6 + 10 + 300 + 400 + 8 + 6 + 6; לו = 30 + 6.',
        },
        {
          q: 'Which words equal this number — and tell what happened at that moment?',
          opts: ['“here the dream came true”', '“seven years of famine”', '“Yosef’s brothers”', '“the land of Egypt”'],
        },
        {
          q: 'What does the word <span class="he">ויתנכר</span> — “and he made himself a stranger” — equal?',
          hint: 'ו = 6, י = 10, ת = 400, נ = 50, כ = 20, ר = 200.',
        },
        {
          q: 'Which words equal this number — and tell why Yosef made himself a stranger?',
          opts: ['“through the man — Gavriel”', '“the angel Michael”', '“the chief butler”', 'Potiphar'],
        },
      ],
      reveal: {
        h: 'Twenty-two years later',
        p: '“Vayishtachavu lo,” “and they bowed down to him,” = 772 = “bechan nitkayem hachalom,” “here the dream came true.” And “vayitnaker,” “and he made himself a stranger,” = 686 = “al yedei ha’ish Gavriel,” “through the man — Gavriel”: Yosef wanted to receive his brothers warmly, but the angel who had once shown him the way to his brothers reminded him — and Yosef made himself a stranger to them.',
      },
      lessons: [
        {
          h: 'The dream came true',
          b: `<p><span class="he">וישתחוו</span> = 6 + 10 + 300 + 400 + 8 + 6 + 6 = 736, <span class="he">לו</span> = 30 + 6 = 36; <span class="he">וישתחוו לו</span> = 736 + 36 = 772 = <span class="he">בכאן נתקיים החלום</span>.<sup data-src="bht-42-6"></sup></p><p class="expl"><b>Explanation.</b> The brothers laughed at Yosef’s dreams and sold him so that the dreams would not come true. But the dream came true precisely because they sold him: that is how Yosef ended up in Egypt. A person cannot cancel what the Almighty has planned.</p>`,
        },
        {
          h: 'The angel reminded him',
          b: `<p><span class="he">ויתנכר</span> = 6 + 10 + 400 + 50 + 20 + 200 = 686 = <span class="he">על ידי האיש גבריאל</span>.<sup data-src="bht-42-7-1"></sup><sup data-src="bht-42-7-2"></sup></p><p>The “man” who found Yosef in the field when he was looking for his brothers (Genesis 37:15) was, according to Rashi, the angel Gavriel.</p><p class="expl"><b>Explanation.</b> Yosef wanted to forgive at once. But the angel reminded him that the brothers had to set right what they had done themselves. Yosef pretended to be a stranger not out of revenge — he gave his brothers the chance to repent.</p>`,
        },
      ],
      reflection: 'Yosef could have revealed himself at once — but he gave his brothers time to set things right. When should I not hurry to forgive, but let the other person understand by himself what he has done?',
      takeaways: [
        'וישתחוו לו = 772 = בכאן נתקיים החלום: the brothers’ bowing is the dream coming true.',
        'ויתנכר = 686 = על ידי האיש גבריאל: Yosef made himself a stranger because the angel reminded him.',
      ],
    },
    {
      title: 'We are not spies',
      cond: `<p>Yosef told his brothers: “You are spies!” They answered:</p><p class="verse" dir="rtl" lang="he">כלנו בני איש אחד נחנו כנים אנחנו לא היו עבדיך מרגלים</p><p>“We are all sons of one man, we are honest; your servants were not spies.”<sup data-src="gen-42-11"></sup> Here “we” is said twice — first in the short form, <span class="he">נחנו</span>, then in the usual one, <span class="he">אנחנו</span>. And Yosef set a condition:</p><p class="verse" dir="rtl" lang="he">אם תצאו מזה כי אם בבוא אחיכם הקטן הנה</p><p>“You shall not leave here unless your youngest brother comes here.”<sup data-src="gen-42-15"></sup></p><p>Many years later Moshe will send twelve spies to the Land of Israel, and only two of them will not speak badly of it — Yehoshua and Kalev (Numbers 14:6).</p>`,
      steps: [
        {
          q: 'What do the words <span class="he">לא היו</span> — “were not” — equal?',
          hint: 'לא = 30 + 1; היו = 5 + 10 + 6.',
        },
        {
          q: 'Which name equals this number — the name of a spy who will later descend from Yehudah?',
          opts: ['Kalev', 'Yehoshua', 'Moshe', 'Aharon'],
        },
        {
          q: 'What does the word <span class="he">בבוא</span> — “when (he) comes” — equal?',
          hint: 'ב = 2, ב = 2, ו = 6, א = 1.',
        },
        {
          q: 'Which number is hidden in this word — how many brothers must come for the brothers to leave Egypt?',
          opts: ['eleven', 'twelve', 'ten', 'seven'],
        },
      ],
      reveal: {
        h: 'One is missing',
        p: 'The brothers said “nachnu,” not “anachnu” — without the letter א, “one”: a hint that one brother is missing. To “you are spies” Yehudah answered: “lo hayu,” “were not,” = 52 = “Kalev” — from me will come Kalev, who will not be part of the spies’ counsel. And “bevo,” “when (he) comes,” = 11: you will not leave until all eleven brothers are here.',
      },
      lessons: [
        {
          h: '“Nachnu” — one letter short',
          b: `<p>Usually “we” is <span class="he">אנחנו</span>, but here it is first said <span class="he">נחנו</span>, without the first letter <span class="he">א</span>. The letter <span class="he">א</span> equals 1.<sup data-src="bht-42-11-1"></sup></p><p class="expl"><b>Explanation.</b> The brothers themselves do not know they are standing before Yosef — but their words already say: one of us is not here. The lost brother is not forgotten: his absence is heard even in the way they say “we.”</p>`,
        },
        {
          h: 'Kalev',
          b: `<p><span class="he">לא היו</span> = 31 + 21 = 52; <span class="he">כלב</span> = 20 + 30 + 2 = 52.<sup data-src="bht-42-11-3"></sup><sup data-src="bht-42-11-4"></sup></p><p>Yosef, saying “you are spies,” hinted: “but not I — for Yehoshua, who will come from me, will not be part of the spies’ counsel.” Yehoshua is from the tribe of Ephraim, Yosef’s son. And Yehudah answered: “and from me will come Kalev.”</p><p class="expl"><b>Explanation.</b> Yosef and Yehudah argue, but both speak about the future: from each of them will come a man who will speak well of the Land of Israel. Even in an argument one can look ahead.</p>`,
        },
        {
          h: 'Eleven brothers',
          b: `<p><span class="he">בבוא</span> = 2 + 2 + 6 + 1 = 11 = <span class="he">יא</span>.<sup data-src="bht-42-15"></sup></p><p>Ten brothers came to Egypt. The eleventh — Binyamin, the youngest — stayed at home with their father. The twelfth is Yosef himself.</p><p class="expl"><b>Explanation.</b> Yosef wants the brothers to be together again — all eleven. A family cannot leave here while someone is missing from it.</p>`,
        },
      ],
      reflection: 'The brothers said “we” — and in that “we” the lost brother could be heard. Who is missing from my “we” — and how can I remember him?',
      takeaways: [
        'נחנו instead of אנחנו — without א: one brother is missing.',
        'לא היו = 52 = כלב: from Yehudah will come Kalev, who will not be part of the spies’ counsel.',
        'בבוא = 11: you will not leave until the eleven brothers are here.',
      ],
    },
  ],
  memo: {
    intro:
      'Twelve comments of the Baal HaTurim on Parshat Miketz. One card has a picture, the other has words of the Torah. Find the pairs: which picture goes with which verse?',
    items: [
      {
        title: 'Seven cows',
        caption: 'Seven cows by a river — seven nations',
        verse: '“seven cows”',
        quote: '“Seven cows” — corresponding to the seven nations of the land of Canaan, who will be fed by Egypt.',
        explain:
          'Pharaoh dreamt of seven cows. The Baal HaTurim explains: seven — for the seven nations of Egypt and for the seven nations of the land of Canaan, who will come to Egypt for bread.',
        moral: 'The plenty of one land feeds its neighbors too.',
      },
      {
        title: 'On one stalk',
        caption: 'Seven ears of grain on one stalk',
        verse: '“seven ears of grain came up on one stalk”',
        quote: 'Plenty is a light to the world: that is why he saw the good ears on one stalk.',
        explain:
          'The words “on one stalk” appear in the Torah also about the menorah — the lamp of the Temple. The good ears grew on one stalk, like the lamps of the menorah: plenty is a light to the world.',
        moral: 'When people are fed and together, the world is bright.',
      },
      {
        title: 'Right words',
        caption: 'A signet ring and a gold chain',
        verse: '“and by your word all my people shall be fed”',
        quote: 'Because he answered with right words, he merited: “by your word all my people shall be fed.”',
        explain:
          'The word ישק appears in the Torah here and in Mishlei: “he who gives a right answer kisses the lips.” Yosef answered Pharaoh with the truth — and became the ruler of all Egypt.',
        moral: 'A truthful word lifts a person up.',
      },
      {
        title: 'Tzafnat paneach',
        caption: 'A scroll with a new name',
        verse: '“and Pharaoh called Yosef: Tzafnat paneach”',
        quote: '“Tzafnat paneach” is an acronym: “seer, redeemer, prophet, support, interpreter, humble, prophet, visionary.”',
        explain:
          'The eight letters of צפנת פענח — eight words: צופה פודה נביא תומך פותר עניו נביא חוזה. The name from Pharaoh tells who Yosef became for Egypt.',
        moral: 'Even under a foreign name one can stay oneself.',
      },
      {
        title: 'Together with the community',
        caption: 'Two babies in a cradle',
        verse: '“and to Yosef were born two sons before the year of famine came”',
        quote: 'One who shares the community’s trouble merits to see the community’s comfort.',
        explain:
          'Yosef’s sons were born before the famine. When others were suffering, Yosef did not live as if there were no trouble — he shared it with everyone. That is why Moshe will bless his land.',
        moral: 'Someone else’s trouble is my trouble too.',
      },
      {
        title: 'Circumcision',
        caption: 'A sack of grain and a knife',
        verse: '“what he says to you, do”',
        quote: '“To you — do” — in gematria “circumcision, do”: he told them to be circumcised.',
        explain:
          'The word לכם (“to you”) = 90, and המילה (“circumcision”) = 90. The Egyptians came to Yosef for bread — and he told them to be circumcised first.',
        moral: 'To feed a person is to care for both body and soul.',
      },
      {
        title: 'The dream came true',
        caption: 'Sheaves bowing to a sheaf',
        verse: '“and Yosef’s brothers came and bowed down to him with their faces to the ground”',
        quote: '“And they bowed down to him” — in gematria “here the dream came true.”',
        explain:
          'The words וישתחוו לו (“and they bowed down to him”) = 772, and בכאן נתקיים החלום (“here the dream came true”) = 772. The dream of the sheaves came true twenty-two years later.',
        moral: 'What the Almighty has planned comes true.',
      },
      {
        title: 'The angel reminded him',
        caption: 'A man showing the way in a field',
        verse: '“and he recognized them, and made himself a stranger to them”',
        quote: '“And he made himself a stranger” — in gematria “through the man — Gavriel.”',
        explain:
          'The word ויתנכר (“and he made himself a stranger”) = 686, and על ידי האיש גבריאל = 686. Yosef wanted to receive his brothers warmly, but the angel Gavriel reminded him — and he pretended to be a stranger.',
        moral: 'Sometimes, to help, one must not hurry.',
      },
      {
        title: 'Kalev',
        caption: 'A cluster of grapes on a pole',
        verse: '“your servants were not spies”',
        quote: '“Were not” — in gematria “Kalev.”',
        explain:
          'The words לא היו (“were not”) = 52, and כלב = 52. Yehudah answered Yosef: from me will come Kalev — a spy who will not speak badly of the Land of Israel.',
        moral: 'A good word about the Land of Israel is an inheritance for our children.',
      },
      {
        title: 'Eleven brothers',
        caption: 'Eleven stars',
        verse: '“unless your youngest brother comes here”',
        quote: '“When he comes” equals 11: you will not leave here until the eleven brothers come.',
        explain:
          'The word בבוא (“when he comes”) = 2 + 2 + 6 + 1 = 11. Yosef wanted all eleven brothers to stand before him — with the youngest, Binyamin.',
        moral: 'A family is when everyone is together.',
      },
      {
        title: 'Three days',
        caption: 'A dungeon and three notches',
        verse: '“and he put them in custody for three days”',
        quote: 'Three days — corresponding to three deeds: they took off his coat, threw him into the pit and sold him.',
        explain:
          'The brothers did three things to Yosef: they took off his coat, threw him into the pit and sold him. And they sat in custody for three days — a day for each deed.',
        moral: 'For every deed — its own measure.',
      },
      {
        title: 'Six gifts',
        caption: 'A basket: honey, nuts, almonds',
        verse: '“a little balm and a little honey, spices and lotus, pistachios and almonds”',
        quote: 'They brought him six kinds as a gift — corresponding to the six sons of the matriarchs, each one a kind.',
        explain:
          'Yaakov sent the ruler of Egypt a gift: balm, honey, spices, lotus, pistachios and almonds — six kinds, each from one of the six sons.',
        moral: 'A gift from everyone is a sign that we are together.',
      },
    ],
  },
  final: {
    title: 'The dream that came true',
    allSolved:
      'All three riddles are solved. Pharaoh called Yosef “Tzafnat paneach” — and the eight letters of this name hide who Yosef became for Egypt; and he told the Egyptians who came for bread to be circumcised. The brothers bowed down to him — and “here the dream came true”; but the angel Gavriel reminded Yosef, and he made himself a stranger to them. The brothers said “nachnu” — one is missing; Yehudah hinted at Kalev, and Yosef told them to bring the youngest — so that there would again be eleven brothers.',
  },
  audience: 'Gematria of one or two words, addition, acronyms; the story of Yosef the ruler and his brothers.',
  practice:
    'This week is Chanukah. Think of someone who is missing from your “we”: a friend you quarreled with, a relative you haven’t called in a long time — and invite them to light the Chanukah candles with you, or at least give them a call.',
  highlight: '“And they bowed down to him” equals “here the dream came true”: the dream of the sheaves came true twenty-two years later.',
  share: ({ score, max, time, grid, allSolved, site }) => `🌾 Yosef’s dream of the sheaves came true twenty-two years later. Where is this hidden in the Torah? In the gematria of the words “and they bowed down to him.”

I’m playing a gematria game on the commentary of the Baal HaTurim on Parshat Miketz. ${allSolved ? 'All three riddles solved:' : 'My path so far:'}

✦ ${score} of ${max} points · ⏱ ${time}
${grid}

Three riddles: what Yosef’s new name means, what came true when the brothers bowed down, and whom Yehudah hinted at. Can you do better?
Play 👉 ${site}`,
  source:
    'Based on the commentary of the Baal HaTurim (Rabbi Yaakov ben Asher, 14th c.) on Parshat Miketz (Genesis 41:1–44:17), the short version (Kitzur Baal HaTurim). Hebrew text — Sefaria; translation — the Niflaot project.',
};

export default en;
