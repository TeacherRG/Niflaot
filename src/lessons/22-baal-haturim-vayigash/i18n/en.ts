import type { LessonText } from '../../types';

const en: LessonText = {
  title: 'Baal HaTurim: Vayigash',
  hero: {
    heading: 'Baal HaTurim: <i>four riddles about Yehudah, Yosef and the wagons</i>',
    author: 'after the commentary of the Baal HaTurim, Rabbi Yaakov ben Asher',
    intro:
      'Yehudah steps forward to save Binyamin. Yosef reveals himself to his brothers and sends wagons for his father. Yaakov goes down to Egypt, and the family settles in the land of Goshen. The Baal HaTurim found hidden letters and numbers in Parshat Vayigash. Count them yourself: what Yehudah said with the last letters of his words, what sign Yosef sent his father, what not to argue about on the way — and which letter is missing for Yaakov and Yehoshua.',
  },
  summary:
    'Parshat Vayigash through the eyes of the Baal HaTurim: “then Yehudah approached him” — the last letters: “shaveh,” “equal”; “ve’al yichar” — twice in Tanakh; “veyeled” — as with Lemech; “vayagidu” without a י — the ban of the ten brothers; “wagons” — four times, like “heifer” in the law of the eglah arufah; “and he saw the wagons” = 1132 = “he saw a hint to the law of the eglah arufah”; “do not quarrel” = 723 = “do not speak of halachah”; seven crowns on the ש — Yaakov’s seven troubles; “gam aloh” with a ה — after five generations; “in the best of the land” = 359 = “Goshen”; “vaya’amidehu” without a י — Yaakov and Yehoshua; “heh” — three times, and each time five.',
  glossary: {
    'ויגש': '“and he approached”',
    'אליו': '“to him”',
    'יהודה': 'Yehudah — a son of Yaakov',
    'ויגש אליו יהודה': '“then Yehudah approached him”',
    'שוה': '“shaveh” — “equal”',
    'ואל יחר': '“and let (your anger) not burn”',
    'ואל יחר אפך בעבדך': '“and let not your anger burn against your servant”',
    'ואל יחר בעיניכם כי מכרתם אתי הנה': '“and let it not be grievous in your eyes that you sold me here” (Genesis 45:5)',
    'ויחר אף יעקב ברחל': '“and Yaakov’s anger burned against Rachel” (Genesis 30:2)',
    'ויחר לקין מאד': '“and Kayin was very angry” (Genesis 4:5)',
    'ויחר ליעקב וירב בלבן': '“and Yaakov was angry and quarreled with Lavan” (Genesis 31:36)',
    'וילד': '“and a child”',
    'והורדתם את שיבתי': '“and you will bring down my gray hairs (to the grave)”',
    'פן תורש אתה וביתך': '“lest you and your household become poor”',
    'ויגידו': '“and they told” (full spelling, with a י)',
    'ויגדו': '“and they told” (as in the Torah, without a י)',
    'ויגדו לו לאמר עוד יוסף חי': '“and they told him: Yosef is still alive”',
    'י': 'the letter yud, the number 10',
    'וירא': '“and he saw”',
    'את': 'a particle before the object (not translated)',
    'העגלות': '“the wagons”',
    'וירא את העגלות': '“and he saw the wagons”',
    'עגלה ערופה': '“eglah arufah” — the heifer whose neck is broken (Deuteronomy 21:1–9)',
    'ראה בהלכת עגלה ערופה': '“he saw a hint to the law of the eglah arufah”',
    'עוד יוסף חי': '“Yosef is still alive”',
    'ותחי רוח יעקב': '“and the spirit of Yaakov revived”',
    'שלח יוסף': '“Yosef sent”',
    'אלהם': '“to them” (as in the Torah, without a י)',
    'אל': '“do not”',
    'תרגזו': '“quarrel, be agitated”',
    'אלהם אל תרגזו': '“to them: do not quarrel”',
    'ויאמר אלהם אל תרגזו בדרך': '“and he said to them: do not quarrel on the way”',
    'זהו אל תדברו בהלכה': '“this is: do not speak of halachah”',
    'אל תריבו בדרך': '“do not argue on the way”',
    'לכו לשלום': '“go in peace”',
    'שובו מהרה': '“come back quickly”',
    'לישראל': '“to Yisrael”',
    'לישראל במראת הלילה': '“to Yisrael in the visions of the night”',
    'ש': 'the letter shin',
    'ה': 'the letter hei, the number 5',
    'גם עלה': '“I will surely bring up”',
    'ואנכי אעלך גם עלה': '“and I will surely bring you up (from Egypt)”',
    'במיטב': '“in the best”',
    'הארץ': '“of the land”',
    'במיטב הארץ': '“in the best of the land”',
    'גושן': 'Goshen — the region of Egypt where Yaakov’s family settled (as the Baal HaTurim writes it, with a ו)',
    'גשן': 'Goshen — as written in the Torah, without a ו',
    'רעמסס': 'Ramses — a city in Egypt',
    'מצרים': 'Mitzrayim — Egypt',
    'כנען': 'Canaan — the Land of Israel before the people came',
    'ויעמידהו': '“and he stood him” (full spelling, with a י)',
    'ויעמדהו': '“and he stood him” (as in the Torah, without a י)',
    'ויעמדהו לפני פרעה': '“and he stood him before Pharaoh”',
    'הא': '“heh” — “here”',
    'הא לכם זרע': '“here is seed for you”',
  },
  translit: {
    'וירא': 'vayar',
    'את': 'et',
    'העגלות': 'ha’agalot',
    'אלהם': 'aleihem',
    'אל': 'al',
    'תרגזו': 'tirgezu',
    'במיטב': 'bemeitav',
    'הארץ': 'ha’aretz',
  },
  riddles: [
    {
      title: 'I am equal to you',
      cond: `<p>The Baal HaTurim is Rabbi Yaakov ben Asher (c. 1269–1343), author of the law code “Arba’ah Turim.” On every verse of the Torah he left short hints: gematria, first and last letters of words. At the end of the last parshah Yosef ordered that Binyamin stay in Egypt as a slave. Then Yehudah steps forward:</p><p class="verse" dir="rtl" lang="he">ויגש אליו יהודה ויאמר בי אדני ידבר נא עבדך דבר באזני אדני ואל יחר אפך בעבדך כי כמוך כפרעה</p><p>“Then Yehudah approached him and said: Please, my lord, let your servant speak a word in my lord’s ears, and let not your anger burn against your servant, for you are like Pharaoh.”<sup data-src="gen-44-18"></sup></p><p>The Baal HaTurim looks at the <b>last letters</b> of the first three words. And about the words <span class="he">ואל יחר</span>, “and let not burn,” he writes: they appear in Tanakh one more time — also in this parshah.</p>`,
      steps: [
        {
          q: 'Take the last letters of the words <span class="he">ויגש אליו יהודה</span> — you may change their order. What word do you get? It is what Yehudah was really telling Yosef.',
          hint: 'A three-letter word that means “equal.”',
        },
        {
          q: 'The Baal HaTurim writes: “ב׳ במסורה.” The letter <span class="he">ב</span> is a number. How many times do the words <span class="he">ואל יחר</span> appear in Tanakh?',
          hint: 'ב is the second letter of the alef-beit.',
        },
        {
          q: 'Where is the second <span class="he">ואל יחר</span> written? These are Yosef’s words to his brothers when he reveals himself.',
          hint: 'Look for the same words — “and let not…”',
          opts: [
            '“and let it not be grievous in your eyes that you sold me here”',
            '“and Yaakov’s anger burned against Rachel”',
            '“and Kayin was very angry”',
            '“and Yaakov was angry and quarreled with Lavan”',
          ],
        },
      ],
      reveal: {
        h: 'A king before a king',
        p: '“Vayigash elav Yehudah” — the last letters ש, ו, ה: “shaveh,” “equal”: Yehudah told Yosef — just as you are a king, so am I a king. “Ve’al yichar” — twice in Tanakh: here and in Yosef’s words “let it not be grievous in your eyes that you sold me,” when the brothers’ faces changed from shame. And “veyeled,” “and a child,” — as in Lemech’s words: Yaakov and Binyamin cannot live without each other.',
      },
      lessons: [
        {
          h: 'A king speaks to a king',
          b: `<p><span class="he">ויגש</span> — <span class="he">ש</span>, <span class="he">אליו</span> — <span class="he">ו</span>, <span class="he">יהודה</span> — <span class="he">ה</span>: together — <span class="he">שוה</span>.<sup data-src="bht-44-18-2"></sup></p><p class="expl"><b>Explanation.</b> Yehudah does not stand before the ruler of Egypt as a beggar: he had guaranteed Binyamin to his father — “I will be his surety” (Genesis 43:9). Being responsible for someone else gives a person the strength to speak even to a king.</p>`,
        },
        {
          h: 'The same words — from Yosef',
          b: `<p>The second place is Genesis 45:5: this is what Yosef will say to his brothers when he reveals himself.<sup data-src="gen-45-5"></sup><sup data-src="bht-44-18-4"></sup></p><p class="expl"><b>Explanation.</b> First Yehudah says these words to Yosef, and later Yosef says them to his brothers. A conversation that began in fear ends in forgiveness.</p>`,
        },
        {
          h: 'The child of old age',
          b: `<p>Yehudah tells him: “we have an old father and a child of his old age, a young one” (Genesis 44:20). The second place where <span class="he">וילד</span> is written is in Lemech’s words (Genesis 4:23).<sup data-src="gen-4-23"></sup><sup data-src="bht-44-20-1"></sup> A little later Yehudah himself says: “and his soul is bound up with his soul” (Genesis 44:30).</p><p class="expl"><b>Explanation.</b> Yehudah explains to Yosef not a law, but a heart: father and son live one life. To understand a person, you need to see who is dear to him.</p>`,
        },
      ],
      reflection: 'Yehudah stood up for his brother, though he could have kept silent. Whom am I ready to stand up for today — even if it is hard?',
      takeaways: [
        'ויגש אליו יהודה — the last letters: שוה, “equal”: “just as you are a king, so am I a king.”',
        'ואל יחר — twice in Tanakh: Yehudah’s words to Yosef and Yosef’s words to his brothers (Genesis 45:5).',
        'וילד — as with Lemech (Genesis 4:23): Yaakov and Binyamin cannot live without each other.',
      ],
    },
    {
      title: 'The wagons and the ten',
      cond: `<p>Yosef revealed himself to his brothers and sent them back for their father — with wagons. They returned to Canaan:</p><p class="verse" dir="rtl" lang="he">ויגדו לו לאמר עוד יוסף חי וכי הוא משל בכל ארץ מצרים ויפג לבו כי לא האמין להם</p><p>“And they told him: Yosef is still alive, and he rules over all the land of Egypt. But his heart went numb, for he did not believe them.”<sup data-src="gen-45-26"></sup> The word <span class="he">ויגדו</span>, “and they told,” can also be spelled more fully — <span class="he">ויגידו</span>.</p><p>And then:</p><p class="verse" dir="rtl" lang="he">וירא את העגלות אשר שלח יוסף לשאת אתו ותחי רוח יעקב אביהם</p><p>“And he saw the wagons that Yosef had sent to carry him — and the spirit of Yaakov their father revived.”</p><p>“Wagon” in Hebrew is <span class="he">עגלה</span>, the same as “heifer.” In Parshat Shoftim (Deuteronomy 21:1–9) there is the law of the <i>eglah arufah</i>: if a slain person is found in a field and no one knows who killed him, the elders of the nearest town bring a heifer and say: “our hands did not shed this blood.”</p>`,
      steps: [
        {
          q: 'Which letter is missing in <span class="he">ויגדו</span>, compared with the full <span class="he">ויגידו</span>? Tap it.',
          hint: 'Compare the words letter by letter.',
        },
        {
          q: 'What is the missing letter worth? That is how many brothers made a ban — a <i>cherem</i>: not to tell anyone that Yosef had been sold.',
          hint: 'י is the tenth letter of the alef-beit.',
        },
        {
          q: 'The Baal HaTurim counts: “wagons” is written in this section as many times as “heifer” in the law of the eglah arufah — in Deuteronomy 21:3, 21:4 (twice) and 21:6. How many?',
          hint: 'Once, twice and once more.',
        },
        {
          q: 'What do the words <span class="he">וירא את העגלות</span> — “and he saw the wagons” — add up to?',
          hint: 'וירא = 6 + 10 + 200 + 1; את = 1 + 400; העגלות = 5 + 70 + 3 + 30 + 6 + 400.',
        },
        {
          q: 'Which words have the same value — and tell what Yaakov really saw?',
          opts: ['“he saw a hint to the law of the eglah arufah”', '“Yosef is still alive”', '“and the spirit of Yaakov revived”', '“Yosef sent”'],
        },
      ],
      reveal: {
        h: 'A sign only a father would understand',
        p: '“Vayagidu” is written without a י: the ten brothers did not tell their father until they released the ban they had made as ten. “Wagons” — four times, like “heifer” in the law of the eglah arufah. And “vayar et ha’agalot,” “and he saw the wagons,” = 1132 = “ra’ah behilchat eglah arufah,” “he saw a hint to the law of the eglah arufah”: Yaakov had studied this law with Yosef on the day they parted — and he believed.',
      },
      lessons: [
        {
          h: 'The ban of the ten',
          b: `<p><span class="he">ויגידו</span> → <span class="he">ויגדו</span>: no <span class="he">י</span>, and <span class="he">י</span> = 10.<sup data-src="bht-45-26"></sup> The brothers who sold Yosef were ten — without Binyamin.</p><p class="expl"><b>Explanation.</b> A secret kept for twenty-two years could not be revealed until all ten agreed to lift it. Telling the truth about yourself is hard — but only after it did “the spirit of Yaakov revive.”</p>`,
        },
        {
          h: 'Four and four',
          b: `<p><span class="he">עגלות</span> in Parshat Vayigash — Genesis 45:19, 45:21, 45:27 and 46:5: four times. And “heifer” in the law of the eglah arufah — Deuteronomy 21:3, 21:4 (twice) and 21:6: also four.<sup data-src="bht-45-27-1"></sup></p><p>Rashi on this verse explains: Yosef gave his brothers a sign — what he had been studying when he parted from his father.<sup data-src="rashi-45-27"></sup></p><p class="expl"><b>Explanation.</b> Yaakov did not believe his sons’ words — but he believed a sign that only Yosef could give: only the two of them knew what they had studied the last time.</p>`,
        },
        {
          h: 'The spirit revived',
          b: `<p><span class="he">וירא</span> = 6 + 10 + 200 + 1 = 217, <span class="he">את</span> = 1 + 400 = 401, <span class="he">העגלות</span> = 5 + 70 + 3 + 30 + 6 + 400 = 514; <span class="he">וירא את העגלות</span> = 217 + 401 + 514 = 1132 = <span class="he">ראה בהלכת עגלה ערופה</span>.<sup data-src="bht-45-27-2"></sup></p><p class="expl"><b>Explanation.</b> Twenty-two years had passed, Yosef had become ruler of Egypt — and he still remembered the Torah he had learned with his father. That is why “the spirit of Yaakov revived”: his son had stayed the same.</p>`,
        },
      ],
      reflection: 'For twenty-two years Yosef remembered the lesson he had studied with his father. Which lesson, which words of my parents and teachers do I want to remember all my life?',
      takeaways: [
        'ויגדו without a י (= 10): the brothers told their father only when all ten lifted their ban.',
        'עגלות — four times, like “heifer” in the law of the eglah arufah.',
        'וירא את העגלות = 1132 = ראה בהלכת עגלה ערופה: the wagons reminded Yaakov of his last lesson with Yosef.',
      ],
    },
    {
      title: 'On the way — no arguing',
      cond: `<p>Yosef sends his brothers to their father and tells them as they leave:</p><p class="verse" dir="rtl" lang="he">וישלח את אחיו וילכו ויאמר אלהם אל תרגזו בדרך</p><p>“And he sent his brothers away, and they went, and he said to them: do not quarrel on the way.”<sup data-src="gen-45-24"></sup> Notice: in the Torah the word “to them” is written short — <span class="he">אלהם</span>, without a י.</p><p>Then Yaakov sets out, and the Almighty speaks to him at night:</p><p class="verse" dir="rtl" lang="he">ויאמר אלקים לישראל במראת הלילה</p><p>“And G-d said to Yisrael in the visions of the night…” — and promises: “I will go down with you to Egypt, and I will surely bring you up from there” — <span class="he">גם עלה</span>.<sup data-src="gen-46-2"></sup></p><p>In a Torah scroll, small crowns — <i>tagin</i> — are written over some letters. The Baal HaTurim writes: over the letter <span class="he">ש</span> in the word <span class="he">לישראל</span> there are seven crowns.</p>`,
      steps: [
        {
          q: 'What do the words <span class="he">אלהם אל תרגזו</span> — “to them: do not quarrel” — add up to, as they are written in the Torah?',
          hint: 'אלהם = 1 + 30 + 5 + 40; אל = 1 + 30; תרגזו = 400 + 200 + 3 + 7 + 6.',
        },
        {
          q: 'Which words have the same value — and tell what not to argue about on the way?',
          opts: ['“this is: do not speak of halachah”', '“do not argue on the way”', '“go in peace”', '“come back quickly”'],
        },
        {
          q: 'Seven crowns — seven troubles that Yaakov was saved from. The Baal HaTurim names them: Esav, Lavan, the angel, Dinah, Yosef, Shimon, Binyamin. Count: how many are there?',
          hint: 'Count the names.',
        },
        {
          q: 'The word <span class="he">עלה</span> in the promise <span class="he">גם עלה</span> ends with the letter <span class="he">ה</span>. What is it worth? After that many generations the Almighty will bring the people out of Egypt.',
          hint: 'ה is the fifth letter of the alef-beit.',
        },
      ],
      reveal: {
        h: 'The way there and back',
        p: '“Aleihem al tirgezu” = 723 = “zehu al tedaberu bahalachah,” “this is: do not speak of halachah.” Over the ש in “leYisrael” there are seven crowns: Yaakov’s seven troubles, and he was saved from all of them. And “gam aloh” with a ה = 5: after five generations — Yaakov, Levi, Kehat, Amram, Moshe — the Almighty will bring the people out of Egypt.',
      },
      lessons: [
        {
          h: 'Do not argue on the way',
          b: `<p><span class="he">אלהם</span> = 1 + 30 + 5 + 40 = 76, <span class="he">אל</span> = 1 + 30 = 31, <span class="he">תרגזו</span> = 400 + 200 + 3 + 7 + 6 = 616; <span class="he">אלהם אל תרגזו</span> = 76 + 31 + 616 = 723 = <span class="he">זהו אל תדברו בהלכה</span>.<sup data-src="bht-45-24-2"></sup> In the printed commentary the word is spelled more fully — <span class="he">אליהם</span>, but in the verse itself it is short: <span class="he">אלהם</span>, and that is how it is counted.</p><p>The Baal HaTurim also gives another explanation of these words — about how to behave on the way.<sup data-src="bht-45-24-1"></sup></p><p class="expl"><b>Explanation.</b> The brothers had made peace only a short time before. Yosef knows: an argument — even about Torah — easily becomes a quarrel on a hard journey. Sometimes peace matters more than proving you are right.</p>`,
        },
        {
          h: 'Seven times he falls — and rises',
          b: `<p>The verse the Baal HaTurim relies on, in full: “for a tzaddik falls seven times and rises” (Proverbs 24:16).<sup data-src="bht-46-2"></sup></p><p class="expl"><b>Explanation.</b> At night, before the journey to Egypt, the Almighty calls him “Yisrael.” Someone who has fallen and risen many times can go down into exile: he knows he will rise this time too.</p>`,
        },
        {
          h: 'Five generations',
          b: `<p><span class="he">גם עלה</span>: <span class="he">ה</span> = 5.<sup data-src="bht-46-4-1"></sup> Moshe will bring the people out of Egypt (Exodus 3:10) — and the promise “I will surely bring you up” will come true.</p><p class="expl"><b>Explanation.</b> Yaakov is only going down into exile, and the Almighty is already telling him when and through whom it will end. Even at the start of a hard road, its end can be seen.</p>`,
        },
      ],
      reflection: 'Yosef asked his brothers not to argue on the way. With whom would it be better for me today to give in than to prove I am right?',
      takeaways: [
        'אלהם אל תרגזו = 723 = זהו אל תדברו בהלכה: on the way — no arguing.',
        'Seven crowns over the ש in the word לישראל — Yaakov’s seven troubles: “a tzaddik falls seven times and rises.”',
        'גם עלה with a ה = 5: after five generations, in the time of Moshe, the people will leave Egypt.',
      ],
    },
    {
      title: 'Goshen, support and five',
      cond: `<p>Yaakov and his family have come to Egypt. Pharaoh says to Yosef:</p><p class="verse" dir="rtl" lang="he">ארץ מצרים לפניך הוא במיטב הארץ הושב את אביך ואת אחיך ישבו בארץ גשן</p><p>“The land of Egypt is before you: settle your father and your brothers in the best of the land — let them live in the land of Goshen.”<sup data-src="gen-47-6"></sup> Then Yosef brings his father to Pharaoh:</p><p class="verse" dir="rtl" lang="he">ויבא יוסף את יעקב אביו ויעמדהו לפני פרעה</p><p>“And Yosef brought Yaakov his father and stood him before Pharaoh.” The word <span class="he">ויעמדהו</span>, “and he stood him,” can also be spelled more fully — <span class="he">ויעמידהו</span>.</p><p>In the years of famine Yosef says to the Egyptians:</p><p class="verse" dir="rtl" lang="he">הא לכם זרע וזרעתם את האדמה</p><p>“Here is seed for you — sow the land,” and from the harvest — a fifth to Pharaoh.<sup data-src="gen-47-23"></sup> The short word <span class="he">הא</span>, “here,” appears in Tanakh two more times — in the prophets Ezekiel and Daniel. The Baal HaTurim connects it with Ezekiel’s words: “old man, young man and maiden, child and women” (Ezekiel 9:6).</p>`,
      steps: [
        {
          q: 'What do the words <span class="he">במיטב הארץ</span> — “in the best of the land” — add up to?',
          hint: 'במיטב = 2 + 40 + 10 + 9 + 2; הארץ = 5 + 1 + 200 + 90.',
        },
        {
          q: 'Which place name has the same value? The Baal HaTurim spells it fully, with the letter ו.',
          opts: ['Goshen', 'Ramses', 'Mitzrayim (Egypt)', 'Canaan'],
        },
        {
          q: 'Which letter is missing in <span class="he">ויעמדהו</span>, compared with the full <span class="he">ויעמידהו</span>? Tap it.',
          hint: 'Compare the words letter by letter.',
        },
        {
          q: 'How many people are listed in Ezekiel’s words: “old man, young man and maiden, child and women”? There are as many parts of the harvest in Yosef’s count: one of them goes to Pharaoh.',
          hint: 'Old man, young man…',
        },
      ],
      reveal: {
        h: 'The best place, support and five',
        p: '“Bemeitav ha’aretz,” “in the best of the land,” = 359 = “Goshen” (as the Baal HaTurim writes it, in full; in the Torah — גשן). “Vaya’amidehu” without a י — just like Yehoshua before Elazar: old Yaakov was supported so that he could stand, and Yehoshua was embarrassed to become leader in the presence of Moshe. And “heh,” “here,” — three times in Tanakh, and each time five is nearby: a fifth to Pharaoh, five people in Ezekiel, five materials in Daniel.',
      },
      lessons: [
        {
          h: 'The best part — Goshen',
          b: `<p><span class="he">במיטב</span> = 2 + 40 + 10 + 9 + 2 = 63, <span class="he">הארץ</span> = 5 + 1 + 200 + 90 = 296; <span class="he">במיטב הארץ</span> = 63 + 296 = 359 = <span class="he">גושן</span>.<sup data-src="bht-47-6-1"></sup> The Baal HaTurim spells the name in full, with a <span class="he">ו</span>; in the Torah it is <span class="he">גשן</span>, without a <span class="he">ו</span> (Genesis 47:6).</p><p class="expl"><b>Explanation.</b> Pharaoh did not just allow Yosef’s family to stay: he himself called Goshen “the best of the land.” There Yaakov’s family lived apart from the Egyptians (Genesis 46:34) — and kept who they were.</p>`,
        },
        {
          h: 'Standing with support',
          b: `<p><span class="he">ויעמידהו</span> → <span class="he">ויעמדהו</span>: no <span class="he">י</span>. The second place — about Yehoshua — is also written defectively: “and he stood him before Elazar the kohen” (Numbers 27:22).<sup data-src="bht-47-7"></sup></p><p class="expl"><b>Explanation.</b> Yaakov is old and tired, Yehoshua is young and shy; both need support to stand before a great task. There is no shame in standing with help from others: what matters is to stand.</p>`,
        },
        {
          h: 'A fifth',
          b: `<p>The verse continues: “and you shall give a fifth to Pharaoh” (Genesis 47:24). In Ezekiel — “old man, young man and maiden, child and women” (Ezekiel 9:6): five. In Daniel — iron, copper, clay, silver and gold (Daniel 2:45): five.<sup data-src="bht-47-23"></sup></p><p class="expl"><b>Explanation.</b> In the small word “here” the Baal HaTurim hears a whole count: each time, five is beside it. The Torah pays attention to every word — and teaches us to pay attention.</p>`,
        },
      ],
      reflection: 'Yaakov and Yehoshua needed support in order to stand. On whom can I lean — and for whom can I be a support today?',
      takeaways: [
        'במיטב הארץ = 359 = גושן (as the Baal HaTurim writes it; in the Torah — גשן).',
        'ויעמדהו without a י — for Yaakov and for Yehoshua: they were supported so that they could stand.',
        'הא — three times in Tanakh, and each time five is nearby: a fifth to Pharaoh, five people in Ezekiel, five in Daniel.',
      ],
    },
  ],
  memo: {
    intro:
      'Twelve comments of the Baal HaTurim on Parshat Vayigash — twelve pairs of cards. Each picture tells about one comment, and its pair is the Torah words it speaks about.',
    items: [
      {
        title: 'Equal',
        caption: 'Two identical crowns',
        verse: '“then Yehudah approached him”',
        quote: '“Then Yehudah approached him” — the last letters: “shaveh,” “equal”: just as you are a king, so am I a king.',
        explain: 'The last letters of the words ויגש אליו יהודה — ש, ו, ה — make שוה, “equal.” Yehudah speaks to the ruler of Egypt as a king to a king.',
        moral: 'Whoever takes responsibility for another is strong.',
      },
      {
        title: 'Faces changed',
        caption: 'A pot on the fire',
        verse: '“and let not your anger burn against your servant”',
        quote: '“And let not burn” — twice: “let it not be grievous in your eyes that you sold me.”',
        explain: 'These words appear in Tanakh once more — Yosef will say them to his brothers. Then their faces darkened from shame like the bottom of a pot. Here Yehudah asks Yosef: let your face not change, let me speak.',
        moral: 'A talk that begins in fear can end in forgiveness.',
      },
      {
        title: 'Cow and calf',
        caption: 'A cow follows her calf',
        verse: '“and you will bring down my gray hairs”',
        quote: 'A parable of a cow: they brought her calf in — and she goes in.',
        explain: 'A cow does not want to go where she is led — but if her calf is there, she goes by herself. So Yaakov did not want to go down to Egypt, but when he heard that Yosef was there, he went at once.',
        moral: 'Love is stronger than fear.',
      },
      {
        title: 'Not poor in Torah',
        caption: 'An open book',
        verse: '“lest you and your household become poor”',
        quote: '“Lest you become poor” — “do not love sleep, lest you become poor.”',
        explain: 'Yosef calls his father to Egypt: in Canaan there is famine, and no time to learn Torah. And whoever sleeps in the house of study, his Torah turns to rags, says the Baal HaTurim.',
        moral: 'Learning is wealth.',
      },
      {
        title: 'No arguing',
        caption: 'A winding road',
        verse: '“and he said to them: do not quarrel on the way”',
        quote: '“To them: do not quarrel” — in gematria “this is: do not speak of halachah.”',
        explain: 'אלהם אל תרגזו = 76 + 31 + 616 = 723, and זהו אל תדברו בהלכה = 723. Yosef asks his brothers: on the way, do not argue about laws.',
        moral: 'Peace on the way matters more than an argument.',
      },
      {
        title: 'The ban of ten',
        caption: 'Ten circles — ten brothers',
        verse: '“and they told him: Yosef is still alive”',
        quote: '“And they told him” — without a yud: not until they lifted the ban made by ten.',
        explain: 'The word ויגדו has no letter י, and י = 10. Ten brothers agreed not to tell anyone that Yosef was sold — and told their father only when all of them together lifted the ban.',
        moral: 'The truth sets free.',
      },
      {
        title: 'A sign to father',
        caption: 'A wagon on wheels',
        verse: '“and he saw the wagons”',
        quote: '“And he saw the wagons” — in gematria “he saw a hint to the law of the eglah arufah.”',
        explain: 'וירא את העגלות = 217 + 401 + 514 = 1132, and ראה בהלכת עגלה ערופה = 1132. Yosef and Yaakov had studied the law of the eglah arufah on the day they parted — and the wagons reminded Yaakov of that lesson.',
        moral: 'A father’s lesson is remembered for life.',
      },
      {
        title: 'Seven crowns',
        caption: 'Seven crowns over the letter ש',
        verse: '“to Yisrael in the visions of the night”',
        quote: 'Seven crowns — “for a tzaddik falls seven times and rises.”',
        explain: 'Over the letter ש in the word לישראל there are seven crowns: Yaakov’s seven troubles — Esav, Lavan, the angel, Dinah, Yosef, Shimon, Binyamin. And he was saved from all of them.',
        moral: 'If you fall — get up.',
      },
      {
        title: 'Five generations',
        caption: 'A staircase of five steps',
        verse: '“and I will surely bring you up”',
        quote: '“I will surely bring up” — with a ה: after five generations.',
        explain: 'The word עלה ends with the letter ה, and ה = 5: Yaakov, Levi, Kehat, Amram, Moshe. After five generations Moshe will bring the people out of Egypt.',
        moral: 'Every exile has an end.',
      },
      {
        title: 'The best land',
        caption: 'A meadow and a hill — Goshen',
        verse: '“in the best of the land”',
        quote: '“In the best of the land” — in gematria “Goshen.”',
        explain: 'במיטב הארץ = 63 + 296 = 359, and גושן (“Goshen,” as the Baal HaTurim writes it) = 359. In the Torah — גשן, without a ו. There Yaakov’s family settled.',
        moral: 'The best place is where the family is together.',
      },
      {
        title: 'Support',
        caption: 'A walking stick — a support',
        verse: '“and he stood him before Pharaoh”',
        quote: '“And he stood him” — defective: their standing was not complete.',
        explain: 'The word ויעמדהו has no י — and so too with Yehoshua before Elazar. Old Yaakov was supported so that he could stand, and shy Yehoshua — so that he would not be afraid.',
        moral: 'There is no shame in leaning on others.',
      },
      {
        title: 'A fifth',
        caption: 'An open hand — five fingers',
        verse: '“here is seed for you”',
        quote: '“Here” — three times in Tanakh, and each time five is nearby.',
        explain: 'The word הא, “here,” appears in Tanakh three times: with Yosef — a fifth of the harvest to Pharaoh, in Ezekiel — five people, in Daniel — five materials.',
        moral: 'In the Torah every word matters.',
      },
    ],
  },
  daily: {
    intro:
      'Parshat Vayigash for every day: two comments of the Baal HaTurim a day — from Sunday to Friday. The verse, the Baal HaTurim’s words in Hebrew with a translation, and an explanation — about five minutes.',
    items: [
      {
        h: 'Equal',
        b: '<p>The last letters of the words <span class="he">ויגש אליו יהודה</span> make <span class="he">שוה</span>, “equal”: “just as you are a king, so am I a king.” The Midrash reads the verse “for behold, the kings assembled” (Psalms 48:5) about the meeting of Yehudah and Yosef.</p><p class="expl"><b>Explanation.</b> Yehudah had guaranteed Binyamin — and so he stands before the ruler of Egypt as an equal.</p>',
      },
      {
        h: 'Twice “let not burn”',
        b: '<p><span class="he">ואל יחר</span> — here and in Yosef’s words: “let it not be grievous in your eyes that you sold me here” (Genesis 45:5). There the brothers’ faces changed from shame; here Yehudah asks: let your face not change.</p><p class="expl"><b>Explanation.</b> A conversation that began in fear ends in forgiveness.</p>',
      },
      {
        h: 'Cow and calf',
        b: '<p><span class="he">והורדתם</span> — here and in Yosef’s words: “and bring my father down here” (Genesis 45:13). A cow does not want to go, but she follows her calf: so Yaakov went to Egypt when he heard that Yosef was there.</p><p class="expl"><b>Explanation.</b> Love for one’s children is stronger than fear of the road.</p>',
      },
      {
        h: 'Not poor in Torah',
        b: '<p><span class="he">פן תורש</span> — here and in Proverbs: “do not love sleep, lest you become poor” (Proverbs 20:13); “and drowsiness clothes one in rags” (Proverbs 23:21). In the famine in Canaan Yaakov would have had no time to learn — so Yosef calls him to Egypt.</p><p class="expl"><b>Explanation.</b> Torah can be lost like money — if it is not looked after.</p>',
      },
      {
        h: 'Do not quarrel on the way',
        b: '<p><span class="he">אלהם אל תרגזו</span> = 76 + 31 + 616 = 723 = <span class="he">זהו אל תדברו בהלכה</span>.</p><p>And also: do not wrong anyone on the way, do not walk through a sown field.</p><p class="expl"><b>Explanation.</b> The brothers had just made peace: on the way, peace matters more than an argument.</p>',
      },
      {
        h: 'The ban of ten',
        b: '<p><span class="he">ויגדו</span> without a <span class="he">י</span>, and <span class="he">י</span> = 10: the brothers told their father only when all ten lifted the ban they had made together.</p><p class="expl"><b>Explanation.</b> Telling the truth about yourself is hard — but after it “the spirit of Yaakov revived.”</p>',
      },
      {
        h: 'The wagons — a sign',
        b: '<p><span class="he">וירא את העגלות</span> = 217 + 401 + 514 = 1132 = <span class="he">ראה בהלכת עגלה ערופה</span>.</p><p>“Wagons” appears four times in this section, like “heifer” in the law of the eglah arufah (Deuteronomy 21). Yaakov and Yosef had studied that law on the day they parted.</p><p class="expl"><b>Explanation.</b> Even as ruler of Egypt, Yosef remembered his father’s lesson.</p>',
      },
      {
        h: 'Seven crowns',
        b: '<p>Over the <span class="he">ש</span> in the word <span class="he">לישראל</span> there are seven crowns: “for a tzaddik falls seven times and rises” (Proverbs 24:16). Yaakov’s seven troubles: Esav, Lavan, the angel, Dinah, Yosef, Shimon, Binyamin.</p><p class="expl"><b>Explanation.</b> Someone who has fallen and risen many times can go even into exile.</p>',
      },
      {
        h: 'After five generations',
        b: '<p><span class="he">גם עלה</span> — with the letter <span class="he">ה</span>, and <span class="he">ה</span> = 5: Yaakov, Levi, Kehat, Amram, Moshe.</p><p class="expl"><b>Explanation.</b> At the very start of the exile the Almighty already says when it will end.</p>',
      },
      {
        h: 'The best of the land',
        b: '<p><span class="he">במיטב הארץ</span> = 63 + 296 = 359 = <span class="he">גושן</span>.</p><p>That is how the Baal HaTurim writes it — in full, with a <span class="he">ו</span>; in the Torah it is <span class="he">גשן</span>.</p><p class="expl"><b>Explanation.</b> Pharaoh himself called Goshen the best of the land — there Yaakov’s family lived together.</p>',
      },
      {
        h: 'Standing with support',
        b: '<p><span class="he">ויעמדהו</span> — without a <span class="he">י</span>, here and about Yehoshua: “and he stood him before Elazar the kohen” (Numbers 27:22). Old Yaakov was supported so that he could stand; shy Yehoshua — so that he would not be afraid.</p><p class="expl"><b>Explanation.</b> There is no shame in leaning on others — what matters is to stand.</p>',
      },
      {
        h: 'Here — and five',
        b: '<p><span class="he">הא</span> — three times in Tanakh: a fifth of the harvest to Pharaoh (Genesis 47:24), five people in Ezekiel (9:6), five materials in Daniel (2:45).</p><p class="expl"><b>Explanation.</b> The Torah pays attention to every word — and teaches us to pay attention.</p>',
      },
    ],
  },
  final: {
    title: 'Wagons that brought back life',
    allSolved:
      'All four riddles are solved. Yehudah approached Yosef as an “equal” — the last letters of his words make שוה; “ve’al yichar” — twice, and the second time Yosef will say these words. “Vayagidu” without a י — the ban of the ten brothers; “and he saw the wagons” = 1132 = “he saw a hint to the law of the eglah arufah.” “Do not quarrel” = 723 = “do not speak of halachah”; seven crowns — Yaakov’s seven troubles; “gam aloh” with a ה — after five generations. And finally: “in the best of the land” = 359 = “Goshen,” “vaya’amidehu” without a י — Yaakov and Yehoshua, and “heh” — three times, and each time five.',
  },
  audience: 'Gematria of a few words, addition, last letters of words, the “missing letter” and counting; the story of Yehudah, Yosef and Yaakov.',
  practice:
    'This week, recall and write down one lesson your parents or a teacher taught you — and tell it to someone in your family. Yosef learned like that with his father — and remembered it for twenty-two years.',
  highlight: '“Vayar et ha’agalot” — “and he saw the wagons” — equals “he saw a hint to the law of the eglah arufah”: Yosef reminded his father of their last lesson.',
  share: ({ score, max, time, grid, allSolved, site }) => `🛞 Why did Yaakov believe when he saw the wagons? The answer is in the gematria of the words “and he saw the wagons.”

I’m playing a gematria game based on the Baal HaTurim’s commentary on Parshat Vayigash. ${allSolved ? 'All four riddles solved:' : 'My path so far:'}

✦ ${score} of ${max} points · ⏱ ${time}
${grid}

Four riddles: what Yehudah said with the last letters of his words, what sign Yosef sent his father, what not to argue about on the way — and what Goshen, support and five mean. Can you do better?
Play 👉 ${site}`,
  source:
    'After the commentary of the Baal HaTurim (Rabbi Yaakov ben Asher, 14th century) on Parshat Vayigash (Genesis 44:18–47:27), the short version (“Kitzur Baal HaTurim”). Hebrew text — Sefaria; translation — the Niflaot project.',
};

export default en;
