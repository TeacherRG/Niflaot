import type { LessonText } from '../../types';

const en: LessonText = {
  title: 'Baal HaTurim: Miketz',
  hero: {
    heading: 'Baal HaTurim: <i>four riddles about Pharaoh’s dreams and Yosef’s brothers</i>',
    author: 'after the commentary of the Baal HaTurim, Rabbi Yaakov ben Asher',
    intro:
      'Yosef leaves prison, interprets Pharaoh’s dreams and becomes the ruler of Egypt. Famine comes, and the brothers who sold him come to him for bread — and bow down. The Baal HaTurim found hidden numbers and letters in the portion of Miketz. Work them out yourself: how many years Yosef waited, what his new name means, when his dream came true — and which letter is missing from the brothers’ words.',
  },
  summary:
    'Miketz through the eyes of the Baal HaTurim: “at the end” — ten years and two more, as with Avraham; seven cows — the seven descendants of Mitzrayim; the name “Tzafnat Paneach” is an acronym: “a tzaddik who cast off desire,” and “seer, redeemer, prophet…”; “and they bowed down to him” = 772 = “here the dream came true”; “he made himself a stranger” = 686 = “through the man — Gavriel”; “nachnu” without א — “one of us is missing”; “were not” = 52 = “Kalev”; “bevo” = 11 — eleven brothers; three days in custody for three deeds; six kinds of gift for the six sons of the matriarchs.',
  glossary: {
    'מקץ': '“at the end” — the name of the portion',
    'ויהי מקץ שנתים ימים': '“and it came to pass at the end of two years”',
    'ויהי מקץ שנתים ימים ופרעה חלם': '“and it came to pass at the end of two years that Pharaoh dreamed…”',
    'והנה מן היאר עלת שבע פרות': '“and behold, out of the river came up seven cows”',
    'שבע שבלים עלות בקנה אחד': '“seven ears of grain came up on one stalk”',
    'ויפקד פקדים על הארץ': '“and let him appoint officers over the land”',
    'ועל פיך ישק כל עמי': '“and by your word shall all my people be sustained”',
    'צפנתפענח': 'Tzafnat Paneach — Yosef’s name, letters in a row',
    'צפנת פענח': 'Tzafnat Paneach — the name Pharaoh gave Yosef',
    'ויקרא פרעה שם יוסף צפנת פענח': '“and Pharaoh called Yosef’s name Tzafnat Paneach”',
    'צדיק פטפט נפש תאוה פוטיפר ענה נפשו חנם': '“a tzaddik who cast off the desire of the soul — Potiphar tormented his soul for nothing”',
    'צדיק פותר נביא חכם': '“a tzaddik, interpreter, prophet, sage”',
    'שליט מושל חכם נבון': '“governor, ruler, wise, understanding”',
    'יוסף הצדיק בן יעקב': '“Yosef the tzaddik, son of Yaakov”',
    'צופה פודה נביא תומך פותר עניו נביא חוזה': '“seer, redeemer, prophet, support, interpreter, humble, prophet, visionary”',
    'צופה נביא חוזה פותר': '“seer, prophet, visionary, interpreter”',
    'משביר לכל עם הארץ': '“the one who sold grain to all the people of the land”',
    'אב לפרעה ואדון לכל ביתו': '“a father to Pharaoh and lord of all his house”',
    'וליוסף ילד שני בנים': '“and to Yosef were born two sons”',
    'וישתחוו': '“and they bowed down”',
    'לו': '“to him”',
    'וישתחוו לו': '“and they bowed down to him”',
    'וישתחוו לו אפים ארצה': '“and they bowed down to him with their faces to the ground”',
    'בכאן נתקיים החלום': '“here the dream came true”',
    'ויחלם יוסף חלום': '“and Yosef dreamed a dream”',
    'והנה אלמתי': '“and behold, my sheaf”',
    'ויזכר יוסף את החלמות': '“and Yosef remembered the dreams”',
    'ויתנכר': '“and he made himself a stranger”',
    'ויכרם ויתנכר אליהם': '“and he recognized them, and made himself a stranger to them”',
    'על ידי האיש גבריאל': '“through the man — Gavriel”',
    'שהיה שר במצרים': '“because he was a nobleman in Egypt”',
    'כדי לנסותם': '“in order to test them”',
    'בחכמתו': '“in his wisdom”',
    'אנחנו': '“we” (the full word)',
    'נחנו': '“we” (without the letter א)',
    'לא': '“not”',
    'היו': '“were”',
    'לא היו': '“were not”',
    'לא היו עבדיך מרגלים': '“your servants were not spies”',
    'כלב': 'Kalev — a descendant of Yehudah, one of the two faithful scouts',
    'יהושע': 'Yehoshua — a descendant of Yosef, the second faithful scout',
    'משה': 'Moshe',
    'אהרן': 'Aharon',
    'בבוא': '“when … comes” (“bevo”)',
    'כי אם בבוא אחיכם הקטן הנה': '“unless your youngest brother comes here”',
    'מעט צרי ומעט דבש': '“a little balm and a little honey”',
  },
  translit: {
    'וישתחוו': 'vayishtachavu',
    'לו': 'lo',
    'ויתנכר': 'vayitnaker',
    'לא': 'lo',
    'היו': 'hayu',
    'בבוא': 'bevo',
  },
  riddles: [
    {
      title: 'Twelve years and a new name',
      cond: `<p>The Baal HaTurim — Rabbi Yaakov ben Asher (c. 1269–1343), author of the law code “Arba’ah Turim.” On every verse of the Torah he left short hints: gematria, first and last letters of words. Yosef is still in prison. The portion begins:</p><p class="verse" dir="rtl" lang="he">ויהי מקץ שנתים ימים ופרעה חלם</p><p>“And it came to pass at the end of two years that Pharaoh dreamed…”<sup data-src="gen-41-1"></sup> The word <span class="he">מקץ</span>, “at the end,” also appears in the story of Avraham: “at the end of ten years” (Genesis 16:3).</p><p>Pharaoh dreams of seven fine cows. The Baal HaTurim recalls the descendants of Mitzrayim, father of the Egyptians: Mitzrayim, Ludim, Anamim, Lehavim, Naftuchim, Patrusim, Kasluchim (Genesis 10:13–14).</p><p>Yosef interpreted the dream, and Pharaoh gave him a new name:</p><p class="verse" dir="rtl" lang="he">ויקרא פרעה שם יוסף צפנת פענח</p><p>“And Pharaoh called Yosef’s name Tzafnat Paneach.”<sup data-src="gen-41-45"></sup> The Baal HaTurim reads this name as an <b>acronym</b> (notarikon): each letter begins a separate word.</p>`,
      steps: [
        {
          q: 'The Baal HaTurim compares: just as with Avraham “at the end” means ten years, so here. So “at the end of two years” is ten years and two more. How many years in all did Yosef wait in prison?',
          hint: '10 + 2.',
        },
        {
          q: 'How many descendants of Mitzrayim did the Baal HaTurim name — as many as the cows Pharaoh saw?',
          hint: 'Count the names: Mitzrayim, Ludim, Anamim…',
        },
        {
          q: 'Which phrase is the acronym of the name <span class="he">צפנת פענח</span>? It tells what Yosef was like in Potiphar’s house.',
          hint: 'Compare the first letters of each phrase’s words with the letters צ־פ־נ־ת־פ־ע־נ־ח: all eight, in order.',
          opts: [
            '“a tzaddik who cast off the desire of the soul — Potiphar tormented his soul for nothing”',
            '“a tzaddik, interpreter, prophet, sage”',
            '“governor, ruler, wise, understanding”',
            '“Yosef the tzaddik, son of Yaakov”',
          ],
        },
        {
          q: 'The Baal HaTurim has a second acronym of <span class="he">צפנת פענח</span> — about what Yosef became for Egypt. Which one?',
          hint: 'Again eight words, and their first letters are צ־פ־נ־ת־פ־ע־נ־ח.',
          opts: [
            '“seer, redeemer, prophet, support, interpreter, humble, prophet, visionary”',
            '“seer, prophet, visionary, interpreter”',
            '“the one who sold grain to all the people of the land”',
            '“a father to Pharaoh and lord of all his house”',
          ],
        },
      ],
      reveal: {
        h: 'Twelve years — and a name that tells a story',
        p: '“Mikketz” — as with Avraham: ten years and two more, twelve years in prison in all. Seven cows — the seven descendants of Mitzrayim. And the name “Tzafnat Paneach” is an acronym: “a tzaddik who cast off the desire of the soul — Potiphar tormented his soul for nothing,” and also: “seer, redeemer, prophet, support, interpreter, humble, prophet, visionary.”',
      },
      lessons: [
        {
          h: 'At the end of ten years',
          b: `<p>Avraham lived in Canaan for ten years, and only then did Sarah give him Hagar as a wife: “at the end of ten years” (Genesis 16:3). Here it is the same ten, and two more years: 10 + 2 = 12.<sup data-src="bht-41-1-1"></sup></p><p class="expl"><b>Explanation.</b> Yosef spent twelve years in prison — and did not lose hope. And when the “ketz,” the end, came, everything happened in one day: “and they rushed him out of the dungeon” (Genesis 41:14).</p>`,
        },
        {
          h: 'Seven cows — seven descendants',
          b: `<p>“Egypt is a fair heifer,” says the prophet Jeremiah (Jeremiah 46:20). And in the Torah’s list of nations: “And Mitzrayim begot Ludim, Anamim, Lehavim and Naftuchim, Patrusim and Kasluchim” (Genesis 10:13–14) — together with Mitzrayim himself, seven.<sup data-src="bht-41-2"></sup></p><p class="expl"><b>Explanation.</b> Pharaoh’s dream is not only about Egypt: neighboring nations also lived on Egyptian bread. Yosef understood that this dream was about saving many.</p>`,
        },
        {
          h: 'A name that holds the whole story',
          b: `<p>The eight letters of <span class="he">צפנת פענח</span> are eight words: <span class="he">צדיק פטפט נפש תאוה פוטיפר ענה נפשו חנם</span>. And another eight: <span class="he">צופה פודה נביא תומך פותר עניו נביא חוזה</span>.<sup data-src="bht-41-45"></sup></p><p class="expl"><b>Explanation.</b> The first reading is Yosef’s past: he stood firm before Potiphar’s wife and went to prison for it. The second is his future: he sees ahead, saves from famine and feeds whole countries. One name joins both parts of his life: whoever stands firm in a test rises.</p>`,
        },
      ],
      reflection: 'Yosef waited twelve years — and never stopped being a tzaddik. What am I waiting for now — and how can I stay myself while I wait?',
      takeaways: [
        'מקץ — as with Avraham: 10 + 2 = 12 years Yosef waited in prison.',
        'Seven cows — the seven descendants of Mitzrayim (Genesis 10:13–14).',
        'The acronym צפנת פענח: “a tzaddik who cast off desire…” — and “seer, redeemer, prophet…”.',
      ],
    },
    {
      title: 'The dream came true',
      cond: `<p>There is famine in Canaan, and ten of Yosef’s brothers go down to Egypt for grain. The one selling grain is Yosef himself — the ruler of the land:</p><p class="verse" dir="rtl" lang="he">ויבאו אחי יוסף וישתחוו לו אפים ארצה</p><p>“And Yosef’s brothers came and bowed down to him with their faces to the ground.”<sup data-src="gen-42-6"></sup> Long ago Yosef dreamed that his brothers’ sheaves bowed down to his sheaf (Genesis 37:7). And then:</p><p class="verse" dir="rtl" lang="he">וירא יוסף את אחיו ויכרם ויתנכר אליהם</p><p>“And Yosef saw his brothers, and recognized them, and made himself a stranger to them.”</p>`,
      steps: [
        {
          q: 'What do the words <span class="he">וישתחוו לו</span> — “and they bowed down to him” — add up to?',
          hint: 'וישתחוו = 6 + 10 + 300 + 400 + 8 + 6 + 6; לו = 30 + 6.',
        },
        {
          q: 'Which words equal this number — and say what happened at that moment?',
          opts: ['“here the dream came true”', '“and Yosef dreamed a dream”', '“and behold, my sheaf”', '“and Yosef remembered the dreams”'],
        },
        {
          q: 'What does the word <span class="he">ויתנכר</span> — “and he made himself a stranger” — add up to?',
          hint: 'ו = 6, י = 10, ת = 400, נ = 50, כ = 20, ר = 200.',
        },
        {
          q: 'Which words equal this number — and say who kept Yosef from revealing himself to his brothers?',
          opts: ['“through the man — Gavriel”', '“because he was a nobleman in Egypt”', '“in order to test them”', '“in his wisdom”'],
        },
      ],
      reveal: {
        h: 'Here the dream came true',
        p: '“Vayishtachavu lo,” “and they bowed down to him,” = 772 = “bechan nitkayem hachalom,” “here the dream came true.” And “vayitnaker,” “he made himself a stranger,” = 686 = “al yedei ha’ish Gavriel,” “through the man — Gavriel”: Yosef wanted to receive his brothers warmly, but the angel who had once found him in the field reminded him — and he made himself a stranger.',
      },
      lessons: [
        {
          h: 'The sheaves bowed down',
          b: `<p><span class="he">וישתחוו</span> = 6 + 10 + 300 + 400 + 8 + 6 + 6 = 736, <span class="he">לו</span> = 30 + 6 = 36; <span class="he">וישתחוו לו</span> = 736 + 36 = 772 = <span class="he">בכאן נתקיים החלום</span>.<sup data-src="bht-42-6"></sup></p><p>Twenty-two years earlier Yosef told his brothers: “and behold, your sheaves gathered around and bowed down to my sheaf” (Genesis 37:7). The brothers laughed — and now they themselves bow to him, without knowing who he is.</p><p class="expl"><b>Explanation.</b> The dream came true not when Yosef wanted it to, but when its time came. What is promised comes true — even if the road there is long.</p>`,
        },
        {
          h: 'The angel reminded him',
          b: `<p><span class="he">ויתנכר</span> = 6 + 10 + 400 + 50 + 20 + 200 = 686 = <span class="he">על ידי האיש גבריאל</span>.<sup data-src="bht-42-7-2"></sup></p><p>The “man” who found Yosef when he lost his way to his brothers (Genesis 37:15) is the angel Gavriel. The Baal HaTurim also explains why first it says “and he recognized them,” and later “and Yosef recognized his brothers” (Genesis 42:8) in the singular.<sup data-src="bht-42-7-1"></sup></p><p class="expl"><b>Explanation.</b> Yosef wanted to forgive at once. But the brothers needed to understand for themselves what they had done — so he had to be a “stranger” for a while. Sometimes kindness is not giving everything at once, but letting another person grow.</p>`,
        },
      ],
      reflection: 'Yosef wanted to forgive his brothers right away — but waited for them to change by themselves. Who do I need to give time to now, instead of rushing them?',
      takeaways: [
        'וישתחוו לו = 772 = בכאן נתקיים החלום: here the dream of the sheaves came true.',
        'ויתנכר = 686 = על ידי האיש גבריאל: the angel kept Yosef from revealing himself too early.',
      ],
    },
    {
      title: 'One is missing',
      cond: `<p>Yosef tells his brothers: “You are spies!” And they answer:</p><p class="verse" dir="rtl" lang="he">כלנו בני איש אחד נחנו כנים אנחנו לא היו עבדיך מרגלים</p><p>“We are all sons of one man, we are honest; your servants were not spies.”<sup data-src="gen-42-11"></sup></p><p>In one verse the word “we” is written twice — and differently: <span class="he">נחנו</span> and <span class="he">אנחנו</span>. The Baal HaTurim sees a hint in this. And in the words <span class="he">לא היו</span>, “were not,” he hears Yehudah’s answer: many years later, twelve scouts will go to see the Land of Israel, and only two of them will stay faithful.</p>`,
      steps: [
        {
          q: 'Which letter is missing from the word <span class="he">נחנו</span>, compared with the full <span class="he">אנחנו</span>? Tap it.',
          hint: 'Compare the words letter by letter from the right.',
        },
        {
          q: 'What do the words <span class="he">לא היו</span> — “were not” — add up to?',
          hint: 'לא = 30 + 1; היו = 5 + 10 + 6.',
        },
        {
          q: 'Whose name equals this number — the faithful scout from the tribe of Yehudah?',
          opts: ['Kalev', 'Yehoshua', 'Moshe', 'Aharon'],
        },
      ],
      reveal: {
        h: 'One is missing',
        p: 'The brothers said “nachnu” without the letter א — a hint: “one of us is missing,” for Yosef is not with them. And “lo hayu,” “were not,” = 52 = “Kalev”: Yosef hinted that the faithful scout Yehoshua would descend from him, and Yehudah answered — from me too will come Kalev, who was not with the spies either.',
      },
      lessons: [
        {
          h: '“We” without one letter',
          b: `<p><span class="he">אנחנו</span> → <span class="he">נחנו</span>: the first letter, <span class="he">א</span>, is missing. In the same verse the brothers say the full <span class="he">אנחנו</span> — so the short word here is no accident.<sup data-src="bht-42-11-1"></sup></p><p class="expl"><b>Explanation.</b> The brothers did not know they were telling the truth: the missing brother is standing right in front of them. The letter א is the first, “one”: a family missing one brother is not whole.</p>`,
        },
        {
          h: 'Yehoshua and Kalev',
          b: `<p><span class="he">לא</span> = 30 + 1 = 31, <span class="he">היו</span> = 5 + 10 + 6 = 21; <span class="he">לא היו</span> = 31 + 21 = 52 = <span class="he">כלב</span>.<sup data-src="bht-42-11-3"></sup><sup data-src="bht-42-11-4"></sup></p><p>Of the twelve scouts Moshe sent to the Land of Israel, only two did not speak badly of it: Yehoshua of the tribe of Ephraim, Yosef’s grandson, and Kalev of the tribe of Yehudah (Numbers 13–14).</p><p class="expl"><b>Explanation.</b> Yosef and Yehudah are the two leading brothers, and from each will come a faithful man. Hidden in the argument about “spies” is an answer about the future: from this family will come those who stay loyal to the Land of Israel.</p>`,
        },
      ],
      reflection: 'In the brothers’ family “one was missing.” Who is missing at my table or among my friends — and can I invite them?',
      takeaways: [
        'נחנו without א: “one of us is missing.”',
        'לא היו = 52 = כלב: from Yehudah — Kalev, from Yosef — Yehoshua, the two faithful scouts.',
      ],
    },
    {
      title: 'Eleven, three and six',
      cond: `<p>Yosef sets his brothers a condition:</p><p class="verse" dir="rtl" lang="he">אם תצאו מזה כי אם בבוא אחיכם הקטן הנה</p><p>“You shall not leave here unless your youngest brother comes here.” And he put them in custody for three days.<sup data-src="gen-42-15"></sup> With three deeds the brothers had once hurt Yosef: “they stripped Yosef of his coat,” “they threw him into the pit,” and “they sold Yosef” (Genesis 37:23–28).</p><p>Later the brothers go to Egypt again — with Binyamin, and Yaakov sends a gift:</p><p class="verse" dir="rtl" lang="he">מעט צרי ומעט דבש נכאת ולט בטנים ושקדים</p><p>“A little balm and a little honey, spices and myrrh, pistachios and almonds.”<sup data-src="gen-43-11"></sup></p>`,
      steps: [
        {
          q: 'What does the word <span class="he">בבוא</span> — “when … comes” — add up to? That many brothers must come to Yosef.',
          hint: 'ב = 2, ב = 2, ו = 6, א = 1.',
        },
        {
          q: 'As many days as the brothers were in custody, so many deeds they had done to Yosef. How many?',
          hint: 'Stripped his coat, threw him into the pit, sold him.',
        },
        {
          q: 'How many kinds of gift did Yaakov send? Count them in the verse.',
          hint: 'Balm, honey, spices, myrrh…',
        },
      ],
      reveal: {
        h: 'Everything by count',
        p: '“Bevo” = 11: you will not leave until eleven brothers come — with Binyamin. Three days in custody for three deeds: stripping his coat, throwing him into the pit, selling him. And six kinds of gift for the six sons of the matriarchs: each brought one.',
      },
      lessons: [
        {
          h: 'Eleven brothers',
          b: `<p><span class="he">בבוא</span> = 2 + 2 + 6 + 1 = 11.<sup data-src="bht-42-15"></sup> Yosef has eleven brothers; ten came — Binyamin is missing.</p><p class="expl"><b>Explanation.</b> Yosef wants the family to be whole again. He is not just testing the brothers — he is gathering them all together.</p>`,
        },
        {
          h: 'Three days for three deeds',
          b: `<p>Three deeds — three words of the Torah: <span class="he">ויפשיטו</span> “they stripped,” <span class="he">וישלכו</span> “they threw,” <span class="he">וימכרו</span> “they sold” (Genesis 37:23–28).<sup data-src="bht-42-17"></sup></p><p class="expl"><b>Explanation.</b> Three days in custody gave the brothers time to think. And indeed, on the third day they say to one another: “Truly, we are guilty concerning our brother” (Genesis 42:21).</p>`,
        },
        {
          h: 'Six gifts',
          b: `<p>Balm, honey, spices, myrrh, pistachios, almonds — six kinds.<sup data-src="bht-43-11"></sup></p><p class="expl"><b>Explanation.</b> Each brother has his own share in the gift. When everyone gives their part, making peace becomes the work of the whole family.</p>`,
        },
      ],
      reflection: 'Three days gave the brothers time to understand their mistake. Is there something I should calmly think over before I meet again someone I have hurt?',
      takeaways: [
        'בבוא = 11: Yosef waits for all eleven brothers.',
        'Three days in custody for three deeds: stripped his coat, threw him, sold him.',
        'Six kinds of gift — one from each of the six sons of the matriarchs.',
      ],
    },
  ],
  memo: {
    intro:
      'Twelve comments of the Baal HaTurim on Miketz — twelve pairs of cards. Each picture tells about one comment, and its partner is the Torah words the comment is about.',
    items: [
      {
        title: 'Twelve years',
        caption: 'A prison window and the sun',
        verse: '“and it came to pass at the end of two years”',
        quote: '“At the end” — at the end of ten years and two more.',
        explain: 'Of Avraham it says “at the end of ten years.” As there it is ten, so here: Yosef spent ten years in prison and two more — twelve in all.',
        moral: 'Even a long wait comes to an end.',
      },
      {
        title: 'Seven cows',
        caption: 'Cows by the river',
        verse: '“and behold, out of the river came up seven cows”',
        quote: '“Seven cows” — the seven descendants of Mitzrayim.',
        explain: 'The prophet calls Egypt “a fair heifer.” Why seven cows? Mitzrayim, Ludim, Anamim, Lehavim, Naftuchim, Patrusim, Kasluchim — seven of them. And the seven nations of Canaan will be fed from Egypt.',
        moral: 'Many are fed from one bread.',
      },
      {
        title: 'One stalk',
        caption: 'Ears of grain on one stalk',
        verse: '“seven ears of grain came up on one stalk”',
        quote: '“On one stalk” — as with the Menorah: plenty is light for the world.',
        explain: 'The Torah says “on one stalk” also about the Menorah in the Temple. Plenty is light for the world, so the good ears grew together, on one stalk, like the lamps of the Menorah.',
        moral: 'Good shines when it is together.',
      },
      {
        title: 'Gathering grain',
        caption: 'A granary full of grain',
        verse: '“and let him appoint officers over the land”',
        quote: '“And let him appoint” — Yosef gathered grain and grew rich.',
        explain: 'The word “and let him appoint” is also in the Book of Esther. Achashverosh appointed people to gather wives for him — and became poor. Yosef appointed people to gather grain — and filled the treasury.',
        moral: 'What you spend your strength on matters.',
      },
      {
        title: 'Right words',
        caption: 'Yosef speaks, Pharaoh listens',
        verse: '“and by your word shall all my people be sustained”',
        quote: '“Shall be sustained” — “he kisses the lips who gives right answers.”',
        explain: 'The word “yishak” is also in Proverbs: “he kisses the lips who gives right answers.” Yosef told Pharaoh the truth — and so the whole kingdom came to live “by his word.”',
        moral: 'An honest word raises a person up.',
      },
      {
        title: 'Tzafnat Paneach',
        caption: 'A scroll with a new name',
        verse: '“and Pharaoh called Yosef’s name Tzafnat Paneach”',
        quote: '“Tzafnat Paneach” — an acronym: seer, redeemer, prophet…',
        explain: 'The eight letters of the name צפנת פענח are the first letters of eight words: seer, redeemer, prophet, support, interpreter, humble, prophet, visionary. All of it is about Yosef.',
        moral: 'A name tells who you are.',
      },
      {
        title: 'Together in hard times',
        caption: 'A father holds two little ones',
        verse: '“and to Yosef were born two sons”',
        quote: '“And to Yosef” — whoever shares the community’s distress will see its comfort.',
        explain: 'Yosef’s sons were born “before the years of famine came”: during the famine he did not rejoice alone. The Sages say: whoever shares the people’s distress will see its comfort too.',
        moral: 'Don’t rejoice alone when others are struggling.',
      },
      {
        title: 'The dream came true',
        caption: 'Sheaves bow to one sheaf',
        verse: '“and they bowed down to him with their faces to the ground”',
        quote: '“And they bowed down to him” — in gematria “here the dream came true.”',
        explain: 'וישתחוו לו = 736 + 36 = 772, and בכאן נתקיים החלום (“here the dream came true”) = 772. The brothers bowed down to Yosef — like the sheaves in his dream.',
        moral: 'What is promised comes true in its time.',
      },
      {
        title: 'The angel reminded him',
        caption: 'The brothers bow; Yosef knows them',
        verse: '“and he recognized them, and made himself a stranger to them”',
        quote: '“And he made himself a stranger” — in gematria “through the man — Gavriel.”',
        explain: 'The word ויתנכר = 686, and על ידי האיש גבריאל = 686. Yosef wanted to embrace his brothers, but the angel Gavriel reminded him that the time had not yet come.',
        moral: 'Sometimes a good deed has to wait.',
      },
      {
        title: 'Kalev',
        caption: 'A cluster of grapes',
        verse: '“your servants were not spies”',
        quote: '“Were not” — in gematria “Kalev.”',
        explain: 'לא היו = 31 + 21 = 52, and כלב (“Kalev”) = 52. From Yehudah will come Kalev — one of the two faithful scouts who brought a huge cluster of grapes from the Land of Israel.',
        moral: 'Stay faithful even when others don’t.',
      },
      {
        title: 'Eleven brothers',
        caption: 'Stars over a town',
        verse: '“unless your youngest brother comes here”',
        quote: '“When … comes” equals eleven: until eleven brothers come.',
        explain: 'The word בבוא = 2 + 2 + 6 + 1 = 11. Yosef told his brothers: you will not leave here until all eleven come — including the youngest, Binyamin.',
        note: 'Eleven — the number of Yosef’s brothers.',
        moral: 'A family is whole only when everyone is together.',
      },
      {
        title: 'Six gifts',
        caption: 'A basket with honey and almonds',
        verse: '“a little balm and a little honey”',
        quote: '“A little balm…” — six kinds, one from each son of the matriarchs.',
        explain: 'Balm, honey, spices, myrrh, pistachios, almonds — six kinds of gift. There were as many as the sons of the matriarchs: each brought his own part.',
        moral: 'Peace is built by everyone together.',
      },
    ],
  },
  daily: {
    intro:
      'Miketz day by day: two comments of the Baal HaTurim each day — from Sunday to Friday. The verse, the Baal HaTurim’s words in Hebrew with a translation, and an explanation — about five minutes.',
    items: [
      {
        h: 'At the end',
        b: '<p>As with Avraham, “at the end of ten years” (Genesis 16:3), so here: 10 + 2 = 12 years Yosef waited in prison.</p><p class="expl"><b>Explanation.</b> When the time comes, redemption comes at once: in one day Yosef went from prisoner to ruler.</p>',
      },
      {
        h: 'Seven cows',
        b: '<p>The descendants of Mitzrayim are seven: Mitzrayim, Ludim, Anamim, Lehavim, Naftuchim, Patrusim, Kasluchim (Genesis 10:13–14). “Egypt is a fair heifer” (Jeremiah 46:20).</p><p class="expl"><b>Explanation.</b> Pharaoh’s dream is about bread that neighboring nations will live on too.</p>',
      },
      {
        h: 'On one stalk',
        b: '<p>“On one stalk” is also said of the Menorah in the Temple (Exodus 25:31–33). The good ears grew together, the withered ones each on its own.</p><p class="expl"><b>Explanation.</b> Plenty and good are “light for the world”: they shine when they grow together.</p>',
      },
      {
        h: 'Whom to appoint',
        b: '<p>“And let the king appoint officers” (Esther 2:3): Achashverosh gathered wives — and became poor; “and he laid a tax” (Esther 10:1). But Yosef gathered grain — and collected all the money (Genesis 47:14).</p><p class="expl"><b>Explanation.</b> The same strength can be spent on a whim — or on saving many.</p>',
      },
      {
        h: 'Right words',
        b: '<p>“He kisses the lips who gives right answers” (Proverbs 24:26). Yosef told Pharaoh the truth — and all of Egypt came to be fed “by his word.”</p><p class="expl"><b>Explanation.</b> An honest word raises a person higher than any cunning.</p>',
      },
      {
        h: 'Tzafnat Paneach',
        b: '<p><span class="he">צפנת פענח</span> — an acronym: each letter of the name begins a word.</p><p><b>First reading</b></p><p>“A tzaddik who cast off the desire of the soul — Potiphar tormented his soul for nothing.”</p><p><b>Second reading</b></p><p>“Seer, redeemer, prophet, support, interpreter, humble, prophet, visionary.”</p><p class="expl"><b>Explanation.</b> One name holds both Yosef’s test and his reward.</p>',
      },
      {
        h: 'Together in hard times',
        b: '<p>Yosef’s sons were born “before the year of famine came.” The Sages teach: in a famine one does not rejoice apart from everyone (Taanit 11a); whoever shares the community’s distress will see its comfort.</p><p class="expl"><b>Explanation.</b> “Blessed of the L-rd is his land” (Deuteronomy 33:13) — blessing comes to the one who thinks of others.</p>',
      },
      {
        h: 'Here the dream came true',
        b: '<p><span class="he">וישתחוו לו</span> = 736 + 36 = 772<br>“and they bowed down to him”</p><p><span class="he">בכאן נתקיים החלום</span> = 772<br>“here the dream came true”</p><p>The brothers’ sheaves bowed down to Yosef’s sheaf (Genesis 37:7) — and now, twenty-two years later, it came true.</p><p class="expl"><b>Explanation.</b> What is promised comes true — in its time.</p>',
      },
      {
        h: 'He recognized — and became a stranger',
        b: '<p><b>Comment 1 · “he recognized them”</b></p><p>Yosef wanted to receive his brothers warmly. But the angel who once found him wandering in the field (Genesis 37:15) came and reminded him — and at once Yosef “made himself a stranger to them.” That is why afterwards “he recognized” is in the singular.</p><p class="expl"><b>Explanation.</b> Yosef wanted to forgive at once, but the brothers had to grow by themselves.</p><p><b>Comment 2 · gematria</b></p><p><span class="he">ויתנכר</span> = 686<br>“and he made himself a stranger”</p><p><span class="he">על ידי האיש גבריאל</span> = 686<br>“through the man — Gavriel”</p><p class="expl"><b>Explanation.</b> The “man” who found Yosef in the field was the angel Gavriel.</p>',
      },
      {
        h: 'Nachnu and Kalev',
        b: '<p><b>Comment 1 · the short “we”</b></p><p>The brothers did not say the full “anachnu,” but the short form:</p><p><span class="he">נחנו</span><br>“we” — without the first letter</p><p>It is a hint: “one of us is missing.”</p><p class="expl"><b>Explanation.</b> The missing brother is standing right in front of them.</p><p><b>Comment 2 · “you are spies”</b></p><p>Yosef said “you are spies,” meaning “and not I”: from him will come Yehoshua, who was not part of the spies’ plot. Yehudah, the chief speaker, answered “your servants were not spies”: from me, too, will come Kalev, who was not part of their plot either (Numbers 14:6).</p><p class="expl"><b>Explanation.</b> Even in an argument the brothers spoke of what unites them.</p><p><b>Comment 3 · gematria</b></p><p><span class="he">לא היו</span> = 31 + 21 = 52<br>“were not”</p><p><span class="he">כלב</span> = 52<br>“Kalev”</p><p class="expl"><b>Explanation.</b> Kalev’s name is hidden in the very words of Yehudah’s answer.</p>',
      },
      {
        h: 'Eleven',
        b: '<p><span class="he">בבוא</span> = 2 + 2 + 6 + 1 = 11<br>“when … comes”</p><p>You will not leave here until eleven brothers come. Ten came; Binyamin was missing.</p><p class="expl"><b>Explanation.</b> Yosef was not just testing his brothers — he was gathering the whole family.</p>',
      },
      {
        h: 'Six kinds',
        b: '<p>Balm, honey, spices, myrrh, pistachios, almonds — six kinds, for the six sons of the matriarchs.</p><p class="expl"><b>Explanation.</b> Everyone has a share in the gift: making peace is the work of the whole family.</p>',
      },
    ],
  },
  final: {
    title: 'Here the dream came true',
    allSolved:
      'All four riddles are solved. Yosef waited in prison twelve years — ten and two more, as with Avraham; his new name “Tzafnat Paneach” tells of both his test and his reward. The brothers bowed down to him — “here the dream came true,” and the angel kept him from revealing himself too early. “Nachnu” without one letter — one brother is missing; “were not” = Kalev. And finally: “bevo” = 11 — Yosef waits for all the brothers, three days in custody for three deeds, six gifts — one from each.',
  },
  audience: 'Gematria of one or two words, addition, acronyms, a “missing letter” and counting; the story of Yosef and his brothers.',
  practice:
    'This week, do one good deed “by count” — for each person in your family: one kind word, one helping hand, one small gift. So that no one is left out.',
  highlight: '“Vayishtachavu lo” — “and they bowed down to him” — equals “here the dream came true”: after twenty-two years Yosef’s dream came true.',
  share: ({ score, max, time, grid, allSolved, site }) => `🌾 When did Yosef’s dream come true? The answer is in the gematria of “and they bowed down to him.”

I’m playing a gematria game on the Baal HaTurim’s commentary on Miketz. ${allSolved ? 'All four riddles solved:' : 'My path so far:'}

✦ ${score} of ${max} points · ⏱ ${time}
${grid}

Four riddles: how many years Yosef waited and what “Tzafnat Paneach” means, when the dream came true, which letter is missing from the brothers’ words — and what eleven, three and six stand for. Can you do better?
Play 👉 ${site}`,
  source:
    'After the commentary of the Baal HaTurim (Rabbi Yaakov ben Asher, 14th c.) on Miketz (Genesis 41:1–44:17), short edition (“Kitzur Baal HaTurim”). Hebrew text — Sefaria; translation — the Niflaot project.',
};

export default en;
