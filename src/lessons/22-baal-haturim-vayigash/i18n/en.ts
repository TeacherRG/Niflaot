import type { LessonText } from '../../types';

const en: LessonText = {
  title: 'Baal HaTurim: Vayigash',
  hero: {
    heading: 'Baal HaTurim: <i>four riddles about Yehudah, Yosef and the wagons for Yaakov</i>',
    author: 'after the commentary of the Baal HaTurim, Rabbi Yaakov ben Asher',
    intro:
      'Yehudah steps up to the ruler of Egypt to save Binyamin. Yosef reveals himself to his brothers and sends wagons for his father, and Yaakov goes down to Egypt with the whole family. The Baal HaTurim found hidden letters and numbers in the portion of Vayigash. Find them yourself: which word is hidden in “and Yehudah approached,” which letters are missing in the Torah — and what Yaakov saw in the wagons.',
  },
  summary:
    'Vayigash through the eyes of the Baal HaTurim: the last letters of “and Yehudah approached him” spell “equal”: just as you are a king, so am I a king; “child of old age” without a ו — Binyamin received all that his father had learnt from Shem and Ever; “to them: do not quarrel” = 723 = “this is: do not discuss halachah”; “and they told” without a י — the ten brothers first released their ban; “and he saw the wagons” = 1132 = “he saw the law of the beheaded heifer”; the seven troubles of the tzaddik; the ה in “bring up” — five generations until Moshe; “in the best of the land” = 359 = “Goshen.”',
  glossary: {
    'ויגש': '“and he approached” — the name of the portion',
    'ויגש אליו יהודה': '“and Yehudah approached him”',
    'שוה': '“equal”',
    'גם אני מלך': '“I too am a king”',
    'אני ירא ממך': '“I am afraid of you”',
    'אני הבכור': '“I am the firstborn”',
    'אני הקטן': '“I am the youngest”',
    'זקנים': '“old age” — as written in the Torah (it can also be read “elders”)',
    'זקונים': '“old age” — the full spelling, with the letter ו',
    'וילד זקנים קטן': '“and a young child of his old age”',
    'שם ועבר': 'Shem and Ever — Noach’s son and Shem’s great-grandson, Yaakov’s teachers',
    'לבן ובתואל': 'Lavan and Betuel — Rivkah’s brother and father',
    'עשו ואליפז': 'Esav and his son Eliphaz',
    'פרעה ושריו': '“Pharaoh and his noblemen”',
    'והורדתם את שיבתי ברעה שאלה': '“and you will bring down my gray head in sorrow to the grave”',
    'ונפשו קשורה בנפשו': '“and his soul is bound up with his soul”',
    'פן תורש אתה וביתך': '“lest you and your household become poor”',
    'אליהם': '“to them” — the full spelling, with the letter י',
    'אלהם': '“to them” — as written in the Torah, without י',
    'אל': '“do not”',
    'תרגזו': '“quarrel, be agitated”',
    'אלהם אל תרגזו': '“to them: do not quarrel”',
    'ויאמר אלהם אל תרגזו בדרך': '“and he said to them: do not quarrel on the way”',
    'זהו אל תדברו בהלכה': '“this is: do not discuss halachah”',
    'אל תריבו בדרך': '“do not argue on the way”',
    'לכו לשלום': '“go in peace”',
    'אל תפחדו': '“do not be afraid”',
    'ויגידו': '“and they told” — the full spelling, with the letter י',
    'ויגדו': '“and they told” — as written in the Torah, without י',
    'ויגדו לו לאמר עוד יוסף חי': '“and they told him: Yosef is still alive”',
    'וירא': '“and he saw”',
    'את': 'a little word that comes before the object',
    'העגלות': '“the wagons”',
    'וירא את העגלות': '“and he saw the wagons”',
    'ראה בהלכת עגלה ערופה': '“he saw [a hint of] the law of the beheaded heifer”',
    'עוד יוסף חי': '“Yosef is still alive”',
    'ותחי רוח יעקב': '“and the spirit of Yaakov revived”',
    'כתנת פסים': 'Yosef’s “coat of many colors”',
    'לישראל במראת הלילה': '“to Israel in the visions of the night”',
    'ואנכי אעלך גם עלה': '“and I will bring you up, and surely bring you up”',
    'גם עלה': '“and surely bring up” — עלה is written with a ה at the end',
    'במיטב': '“in the best”',
    'הארץ': '“of the land”',
    'במיטב הארץ': '“in the best of the land”',
    'גושן': 'Goshen — the region of Egypt where Yaakov’s sons settled',
    'פיתום': 'Pitom — a city later built in Egypt',
    'כנען': 'Canaan — the Land of Israel',
    'חברון': 'Chevron — the city where Yaakov lived',
    'הא לכם זרע': '“here is seed for you”',
  },
  translit: {
    'אלהם': 'alehem',
    'אל': 'al',
    'תרגזו': 'tirgezu',
    'וירא': 'vayar',
    'את': 'et',
    'העגלות': 'ha’agalot',
    'במיטב': 'bemeitav',
    'הארץ': 'ha’aretz',
  },
  riddles: [
    {
      title: 'Equal to a king',
      cond: `<p>The Baal HaTurim — Rabbi Yaakov ben Asher (c. 1269–1343), author of the law code “Arba’ah Turim.” On every verse of the Torah he left short hints: gematria, first and last letters of words. The ruler’s silver goblet was found in Binyamin’s sack, and the ruler — it is Yosef, but the brothers have not recognized him — wants to keep Binyamin as a slave. Then Yehudah steps forward:</p><p class="verse" dir="rtl" lang="he">ויגש אליו יהודה ויאמר בי אדני</p><p>“And Yehudah approached him and said: please, my lord…”<sup data-src="gen-44-18"></sup> He tells the ruler about their father:</p><p class="verse" dir="rtl" lang="he">יש לנו אב זקן וילד זקנים קטן</p><p>“We have an old father and a young child of his old age.”<sup data-src="gen-44-20"></sup> The word “old age” can be written in full — <span class="he">זקונים</span>. But in the Torah it is written short.</p>`,
      steps: [
        {
          q: 'Take the last letters of the words <span class="he">ויגש אליו יהודה</span> — “and Yehudah approached him.” You may rearrange the letters. Which word do you get?',
          hint: 'A three-letter word that means “equal.”',
        },
        {
          q: 'What did Yehudah tell the ruler of Egypt with this word?',
          opts: ['“I too am a king”', '“I am afraid of you”', '“I am the firstborn”', '“I am the youngest”'],
        },
        {
          q: 'The verse has <span class="he">זקנים</span>, and in full it is <span class="he">זקונים</span>. Which letter is missing in the Torah? Tap it.',
          hint: 'Compare the words letter by letter from the right.',
        },
        {
          q: 'Without this letter the word reads “zekenim” — “elders.” From which “elders” did Yaakov learn — and hand all their teaching down to his youngest son?',
          opts: ['from Shem and Ever', 'from Lavan and Betuel', 'from Esav and Eliphaz', 'from Pharaoh and his noblemen'],
        },
      ],
      reveal: {
        h: 'I too am a king',
        p: 'The last letters of “vayigash elav Yehudah” spell “shaveh,” “equal”: Yehudah told Yosef, “I am equal to you — just as you are a king, so am I a king.” And “zekunim” is written in the Torah without a ו — so it reads “zekenim,” “elders”: Yaakov handed down to Binyamin everything he had learnt from Shem and Ever.',
      },
      lessons: [
        {
          h: 'King facing king',
          b: `<p>The last letters of <span class="he">ויגש אליו יהודה</span>: ש, ו, ה — <span class="he">שוה</span>.<sup data-src="bht-44-18-2"></sup> The verse the Midrash brings is “for behold, the kings assembled” (Psalms 48:5): the kings of Israel will come from Yehudah, and Yosef is the ruler of Egypt.</p><p class="expl"><b>Explanation.</b> Yehudah begins very respectfully: “please, my lord.” But inside he knows that he stands up for his brother not as a beggar but as an equal. You can speak gently — and still stand firm for what is right.</p>`,
        },
        {
          h: 'Son of the elders',
          b: `<p>The full word is <span class="he">זקונים</span>; the verse has <span class="he">זקנים</span>, without a <span class="he">ו</span>.<sup data-src="bht-44-20-2"></sup> Shem is Noach’s son, and Ever is his great-grandson; tradition says Yaakov studied in their house of study. In the same comment the Baal HaTurim compares the word “and he is left” — “and he alone is left of his mother” — with another place where it stands: “and Yaakov was left alone” (Genesis 32:25), before he wrestled with the angel.</p><p class="expl"><b>Explanation.</b> Binyamin is not only the beloved youngest son — he is the student to whom his father gave all he had received from his teachers. That is why Yehudah is ready to stand up for him to the end — even to prepare for war.</p>`,
        },
      ],
      reflection: 'Yehudah spoke to the ruler gently, but as an equal. Where do I need to say the truth calmly — without backing down?',
      takeaways: [
        'The last letters of ויגש אליו יהודה — שוה: “just as you are a king, so am I a king.”',
        'זקנים without a ו — “elders”: Yaakov handed Binyamin the teaching of Shem and Ever.',
        '“And he is left” — like “and Yaakov was left alone”: Yehudah prepared for war.',
      ],
    },
    {
      title: 'Do not quarrel on the way',
      cond: `<p>Yosef has revealed himself to his brothers: “I am Yosef, your brother.” He sends them home for their father and, as they leave, says:</p><p class="verse" dir="rtl" lang="he">וישלח את אחיו וילכו ויאמר אלהם אל תרגזו בדרך</p><p>“And he sent his brothers away, and they went, and he said to them: do not quarrel on the way.”<sup data-src="gen-45-24"></sup> The word “to them” is usually written in full — <span class="he">אליהם</span>. But in this verse it is written short. The Baal HaTurim counts Yosef’s words as they are written in the Torah.</p>`,
      steps: [
        {
          q: 'In full it is <span class="he">אליהם</span>; the verse has <span class="he">אלהם</span>. Which letter is missing in the Torah? Tap it.',
          hint: 'Compare the words letter by letter from the right.',
        },
        {
          q: 'What do the words <span class="he">אלהם אל תרגזו</span> — “to them: do not quarrel” — add up to, as they are written in the Torah?',
          hint: 'אלהם = 1 + 30 + 5 + 40; אל = 1 + 30; תרגזו = 400 + 200 + 3 + 7 + 6.',
        },
        {
          q: 'Which words equal this number — and say what the brothers should not argue about on the way?',
          opts: ['“this is: do not discuss halachah”', '“do not argue on the way”', '“go in peace”', '“do not be afraid”'],
        },
      ],
      reveal: {
        h: 'No halachah on the way',
        p: 'In the Torah “to them” is written without a י, and then “alehem al tirgezu,” “to them: do not quarrel,” = 723 = “zehu al tedabru bahalachah,” “this is: do not discuss halachah.” And before that the Baal HaTurim explains: do not use the fact that your brother is the ruler of the land to wrong anyone — do not even walk across a sown field on the way.',
      },
      lessons: [
        {
          h: 'The ruler’s brothers',
          b: `<p>The word <span class="he">תרגזו</span> comes from the root “agitation, anger.” The Baal HaTurim reads it two ways: “do not anger others” — and “do not argue among yourselves.”<sup data-src="bht-45-24-1"></sup></p><p class="expl"><b>Explanation.</b> Someone who has risen high — who has become “the ruler’s brother” — can easily start to think that everything is allowed to him. Yosef teaches: the higher you stand, the more careful you must be with someone else’s field and someone else’s feelings.</p>`,
        },
        {
          h: 'The gematria: not about halachah',
          b: `<p><span class="he">אלהם</span> = 1 + 30 + 5 + 40 = 76, <span class="he">אל</span> = 1 + 30 = 31, <span class="he">תרגזו</span> = 400 + 200 + 3 + 7 + 6 = 616; <span class="he">אלהם אל תרגזו</span> = 76 + 31 + 616 = 723 = <span class="he">זהו אל תדברו בהלכה</span>.<sup data-src="bht-45-24-2"></sup></p><p>In the edition we read from, this comment begins with <span class="he">אליהם</span>, with a <span class="he">י</span>. But the Torah and the Baal HaTurim’s next comment on the same verse have <span class="he">אלהם</span>, and only so does the sum come to 723. We have corrected the misprint.</p><p class="expl"><b>Explanation.</b> Arguing about halachah is a good thing — but not on the road: on a journey people are in a hurry, and an argument easily turns into a quarrel. There is a time to learn and argue — and a time simply to walk together.</p>`,
        },
      ],
      reflection: 'Yosef asked his brothers not to quarrel on the way. Whom do I often argue with “on the go” — and what would be better discussed calmly, at another time?',
      takeaways: [
        'אלהם — in the Torah without a י.',
        'אלהם אל תרגזו = 723 = זהו אל תדברו בהלכה: on the road — no halachic debates.',
        'The ruler’s brothers must not wrong anyone — not even walk across a sown field.',
      ],
    },
    {
      title: 'The wagons are a sign',
      cond: `<p>The brothers came back to Yaakov:</p><p class="verse" dir="rtl" lang="he">ויגדו לו לאמר עוד יוסף חי</p><p>“And they told him: Yosef is still alive!” But Yaakov did not believe them.<sup data-src="gen-45-26"></sup> The word “and they told” is usually written in full — <span class="he">ויגידו</span>; here it is written short. Long ago, after selling Yosef, the ten brothers agreed to keep silent and put a cherem on it — a ban under oath.</p><p>Yaakov believed only when he “saw the wagons” that Yosef had sent. The word “wagons” appears in the portion in four verses: “take wagons for yourselves from the land of Egypt” (45:19), “and Yosef gave them wagons” (45:21), “and he saw the wagons” (45:27), “in the wagons that Pharaoh had sent” (46:5).</p>`,
      steps: [
        {
          q: 'In full it is <span class="he">ויגידו</span>; the verse has <span class="he">ויגדו</span>. Which letter is missing in the Torah? Tap it.',
          hint: 'Compare the words letter by letter from the right.',
        },
        {
          q: 'What is this letter worth? That many brothers put the ban in place — and that many had to release it.',
          hint: 'It is the letter י.',
        },
        {
          q: 'How many times is the word “wagons” written in the portion of Vayigash?',
          hint: 'Count the verses quoted above.',
        },
        {
          q: 'What do the words <span class="he">וירא את העגלות</span> — “and he saw the wagons” — add up to?',
          hint: 'וירא = 6 + 10 + 200 + 1; את = 1 + 400; העגלות = 5 + 70 + 3 + 30 + 6 + 400.',
        },
        {
          q: 'Which words equal this number — and say what Yaakov understood when he saw the wagons?',
          opts: ['“he saw [a hint of] the law of the beheaded heifer”', '“Yosef is still alive”', '“and the spirit of Yaakov revived”', '“the coat of many colors”'],
        },
      ],
      reveal: {
        h: 'The last lesson they shared',
        p: '“Vayagidu” in the Torah has no י, and י = 10: the brothers did not tell their father the truth until all ten had released the ban. “Wagons” (agalot) appears four times in the portion, and “heifer” (eglah) four times in the law of the beheaded heifer: Yosef parted from his father while they were learning that law. “Vayar et ha’agalot” = 1132 = “ra’ah behilchat eglah arufah” — “he saw the law of the beheaded heifer.”',
      },
      lessons: [
        {
          h: 'Ten kept silent',
          b: `<p><span class="he">ויגידו</span> → <span class="he">ויגדו</span>: the letter <span class="he">י</span> is missing, and <span class="he">י</span> = 10 — the ten brothers who sold Yosef (Binyamin was not with them then).<sup data-src="bht-45-26"></sup></p><p class="expl"><b>Explanation.</b> For twenty-two years the brothers kept silent. To tell their father the truth, they first had to release the ban all together: a truth hidden together is revealed together.</p>`,
        },
        {
          h: 'Wagons and a heifer',
          b: `<p>The law of the beheaded heifer: if a murdered person is found on the road, the elders of the nearest town “take a heifer,” “bring the heifer down” to a valley, “break the neck of the heifer” there, and “wash their hands over the heifer” — four times (Deuteronomy 21:3–6).<sup data-src="deut-21-3"></sup></p><p><span class="he">וירא</span> = 6 + 10 + 200 + 1 = 217, <span class="he">את</span> = 1 + 400 = 401, <span class="he">העגלות</span> = 5 + 70 + 3 + 30 + 6 + 400 = 514; <span class="he">וירא את העגלות</span> = 217 + 401 + 514 = 1132 = <span class="he">ראה בהלכת עגלה ערופה</span>.<sup data-src="bht-45-27"></sup></p><p class="expl"><b>Explanation.</b> The law of the beheaded heifer teaches that a town is responsible for the traveler it sends on his way. The brothers’ words might have been untrue, but the lesson that father and son learned together could not be faked: by it Yaakov understood that Yosef was alive and remembered what he had been taught.</p>`,
        },
      ],
      reflection: 'Yaakov recognized his son by a lesson they had learned together. What am I learning today with the people I love — and what will they remember about me?',
      takeaways: [
        'ויגדו without a י (= 10): the ten brothers first released the ban.',
        '“Wagons” — 4 times in the portion; “heifer” — 4 times in the law of the beheaded heifer.',
        'וירא את העגלות = 1132 = ראה בהלכת עגלה ערופה.',
      ],
    },
    {
      title: 'Going down to Egypt',
      cond: `<p>Yaakov sets out for Egypt. In Be’er Sheva the Almighty speaks to him:</p><p class="verse" dir="rtl" lang="he">ויאמר אלקים לישראל במראת הלילה ויאמר יעקב יעקב</p><p>“And G-d spoke to Israel in the visions of the night and said: Yaakov, Yaakov!” And then:</p><p class="verse" dir="rtl" lang="he">ואנכי אעלך גם עלה</p><p>“I will go down with you to Egypt, and I will bring you up, and surely bring you up.”<sup data-src="gen-46-2"></sup> Here the Baal HaTurim recalls the verse “for a tzaddik falls seven times and rises” and the troubles Yaakov went through: Esav, Lavan, the angel, Dinah, Yosef, Shimon, Binyamin. And in the words <span class="he">גם עלה</span> he notices the last letter — <span class="he">ה</span>.</p><p>Yosef brought his brothers to Pharaoh, and Pharaoh said to him:</p><p class="verse" dir="rtl" lang="he">ארץ מצרים לפניך הוא במיטב הארץ הושב את אביך ואת אחיך</p><p>“The land of Egypt is before you: settle your father and your brothers in the best of the land.”<sup data-src="gen-47-6"></sup></p>`,
      steps: [
        {
          q: 'How many troubles that Yaakov was saved from did the Baal HaTurim name — as many times as “the tzaddik falls and rises”?',
          hint: 'Count: Esav, Lavan, the angel…',
        },
        {
          q: 'What is the letter <span class="he">ה</span> at the end of the word <span class="he">עלה</span> worth? After that many generations Yaakov’s children will come up out of Egypt.',
          hint: 'ה is the fifth letter of the alphabet.',
        },
        {
          q: 'What do the words <span class="he">במיטב הארץ</span> — “in the best of the land” — add up to?',
          hint: 'במיטב = 2 + 40 + 10 + 9 + 2; הארץ = 5 + 1 + 200 + 90.',
        },
        {
          q: 'Which place equals this number — where Yaakov’s sons settled?',
          opts: ['Goshen', 'Pitom', 'Canaan', 'Chevron'],
        },
      ],
      reveal: {
        h: 'The best of the land — Goshen',
        p: 'Yaakov’s seven troubles — Esav, Lavan, the angel, Dinah, Yosef, Shimon, Binyamin: “a tzaddik falls seven times and rises.” “Gam aloh” is written with a ה — a hint of five generations: Yaakov, Levi, Kehat, Amram, Moshe; Moshe will lead the people out of Egypt. And “bemeitav ha’aretz,” “in the best of the land,” = 359 = “Goshen.”',
      },
      lessons: [
        {
          h: 'Seven times he rises',
          b: `<p>“For a tzaddik falls seven times and rises, but the wicked stumble in evil” (Proverbs 24:16).<sup data-src="prov-24-16"></sup> Esav wanted to kill him, Lavan cheated him for twenty years, he wrestled with the angel all night, Dinah was taken in Shechem, Yosef was sold, Shimon was held under guard in Egypt, Binyamin was taken to Egypt — seven.<sup data-src="bht-46-2"></sup></p><p class="expl"><b>Explanation.</b> The Almighty calls him by the name Israel — the one who struggled and prevailed (Genesis 32:29). A tzaddik is not someone who never falls, but someone who gets up every time. Yaakov goes down to Egypt unbroken.</p>`,
        },
        {
          h: 'Five generations',
          b: `<p><span class="he">ה</span> = 5: Yaakov, Levi, Kehat, Amram, Moshe — and Moshe will lead the people out of Egypt.<sup data-src="bht-46-4"></sup> In the same verse the Baal HaTurim also explains its end: “and Yosef will put his hand on your eyes.”</p><p class="expl"><b>Explanation.</b> The promise “I will bring you up” came true not at once but after five generations. Yet as he went down, Yaakov already knew that the going up would come. With that knowledge a hard time is easier to bear.</p>`,
        },
        {
          h: 'The best of the land',
          b: `<p><span class="he">במיטב</span> = 2 + 40 + 10 + 9 + 2 = 63, <span class="he">הארץ</span> = 5 + 1 + 200 + 90 = 296; <span class="he">במיטב הארץ</span> = 63 + 296 = 359 = <span class="he">גושן</span>.<sup data-src="bht-47-6-1"></sup> In the same verse Pharaoh also says it plainly: “let them live in the land of Goshen.”</p><p class="expl"><b>Explanation.</b> Pharaoh says “in the best of the land,” and the gematria names the place — Goshen. There Yaakov’s sons lived apart from the Egyptians (Genesis 46:34) and kept their own way. The “best” place for a family is a place where it can stay itself.</p>`,
        },
      ],
      reflection: 'A tzaddik falls and rises. After which of my failures is it time to get up — and what will be the first step?',
      takeaways: [
        'Yaakov’s seven troubles — “a tzaddik falls seven times and rises.”',
        'עלה with a ה: after five generations — Moshe — the going up from Egypt.',
        'במיטב הארץ = 359 = גושן.',
      ],
    },
  ],
  memo: {
    intro:
      'Twelve comments of the Baal HaTurim on the portion of Vayigash — twelve pairs of cards. Each picture tells of one comment, and its pair is the Torah words it speaks about.',
    items: [
      {
        title: 'I too am a king',
        caption: 'Two crowns side by side',
        verse: '“and Yehudah approached him”',
        quote: '“And Yehudah approached him” — the last letters spell “equal”: just as you are a king, so am I a king.',
        explain: 'The last letters of the words ויגש אליו יהודה are ש, ו, ה: together שוה, “equal.” Yehudah came to the ruler of Egypt not as a slave but as a future king of Israel.',
        moral: 'Speak politely — and stand firm.',
      },
      {
        title: 'Son of the elders',
        caption: 'An elder teaching a boy from a scroll',
        verse: '“and a young child of his old age”',
        quote: '“Child of old age” — written without a ו: the father handed down to him all he had learnt from the elders, Shem and Ever.',
        explain: 'The word “old age” is written short in the Torah — זקנים — and can be read “elders.” Yaakov studied with Shem and Ever and handed all their teaching down to his youngest son, Binyamin.',
        moral: 'Learning is passed on from generation to generation.',
      },
      {
        title: 'The cow and the calf',
        caption: 'A cow following her calf',
        verse: '“and you will bring down my gray head in sorrow to the grave”',
        quote: 'A parable of a cow that does not want to go in: they brought in her calf — and she went in.',
        explain: 'Yaakov did not want to go down to Egypt. But when he heard that Yosef was there, he went at once — just as a cow follows her calf.',
        moral: 'Love leads us where we would not go alone.',
      },
      {
        title: 'Soul to soul',
        caption: 'A father holding his son’s hand',
        verse: '“and his soul is bound up with his soul”',
        quote: '“Bound” — like “foolishness is bound up in the heart of a youth”: his soul must be bound to his father’s, so that his father may educate him.',
        explain: 'Yehudah says: Binyamin is still a youth. Even if he took the goblet, it was out of foolishness. That is why he needs to be near his father: his father will raise him.',
        moral: 'Children grow up close to their parents.',
      },
      {
        title: 'Don’t sleep through learning',
        caption: 'A boy asleep over an open book',
        verse: '“lest you and your household become poor”',
        quote: '“Lest you become poor” — like “do not love sleep, lest you become poor”: lest you become poor in Torah.',
        explain: 'Yosef invited his father to Egypt, because during the famine in Canaan it was impossible to learn. And whoever sleeps in the house of study, his Torah turns to rags.',
        moral: 'Guard your time for learning.',
      },
      {
        title: 'No arguing on the road',
        caption: 'Brothers walking along a road together',
        verse: '“and he said to them: do not quarrel on the way”',
        quote: '“To them: do not quarrel” — in gematria “this is: do not discuss halachah.”',
        explain: 'אלהם אל תרגזו = 76 + 31 + 616 = 723, and זהו אל תדברו בהלכה = 723. Yosef asked his brothers not to argue on the way — not even about learning.',
        moral: 'There is a time to argue — and a time to walk together.',
      },
      {
        title: 'Ten kept silent',
        caption: 'Ten brothers at their father’s tent',
        verse: '“and they told him: Yosef is still alive”',
        quote: '“And they told him” — without a י: they did not tell him until they released the ban the ten of them had made.',
        explain: 'The word ויגדו is written without the letter י, and י = 10. Ten brothers swore to keep silent about Yosef — and first they all released that oath together.',
        moral: 'A truth hidden together is revealed together.',
      },
      {
        title: 'The wagons',
        caption: 'Wagons arriving for old Yaakov',
        verse: '“and he saw the wagons”',
        quote: '“And he saw the wagons” — in gematria “he saw the law of the beheaded heifer.”',
        explain: 'וירא את העגלות = 217 + 401 + 514 = 1132, and ראה בהלכת עגלה ערופה = 1132. The last lesson Yaakov learned with Yosef was about the beheaded heifer; by it he understood that his son was alive.',
        moral: 'A lesson learned together binds forever.',
      },
      {
        title: 'Seven times he rises',
        caption: 'A traveler getting up after a fall',
        verse: '“to Israel in the visions of the night”',
        quote: '“A tzaddik falls seven times and rises” — seven troubles came upon Yaakov, and he was saved from all of them.',
        explain: 'Esav, Lavan, the angel, Dinah, Yosef, Shimon, Binyamin — seven troubles. And every time Yaakov got up again.',
        moral: 'If you fall — get up.',
      },
      {
        title: 'Five generations',
        caption: 'A staircase of five steps',
        verse: '“and I will bring you up, and surely bring you up”',
        quote: '“Surely bring up” — written with a ה: after five generations — Yaakov, Levi, Kehat, Amram, Moshe.',
        explain: 'The letter ה equals five. The Almighty promised Yaakov to bring his descendants up out of Egypt — and Moshe, the fifth from Yaakov, did it.',
        moral: 'A promise comes true, even if not at once.',
      },
      {
        title: 'Goshen',
        caption: 'Shepherds and flocks in a green meadow',
        verse: '“in the best of the land”',
        quote: '“In the best of the land” — in gematria “Goshen.”',
        explain: 'במיטב הארץ = 63 + 296 = 359, and גושן = 359. The best part of Egypt is Goshen; there Yaakov’s sons settled with their flocks.',
        moral: 'The best place is where you can stay yourself.',
      },
      {
        title: 'Here is seed for you',
        caption: 'A sack of grain and five ears of wheat',
        verse: '“here is seed for you”',
        quote: '“Here” — three times in Tanakh, and each time five things stand next to it.',
        explain: 'Yosef gave the Egyptians seed — and they gave a fifth of the harvest to Pharaoh. The word הא, “here,” also appears in Yechezkel and in Daniel, and there too — five things each time.',
        moral: 'Even a small word holds a lesson.',
      },
    ],
  },
  daily: {
    intro:
      'The portion of Vayigash day by day: two comments of the Baal HaTurim — from Sunday to Friday. The verse, the Baal HaTurim’s words in Hebrew with a translation, and an explanation — about five minutes.',
    items: [
      {
        h: 'Equal',
        b: '<p>The last letters of <span class="he">ויגש אליו יהודה</span> spell <span class="he">שוה</span>, “equal”: “just as you are a king, so am I a king.” The Midrash reads here “for behold, the kings assembled” (Psalms 48:5).</p><p class="expl"><b>Explanation.</b> You can speak gently — and still stand up for the truth as an equal.</p>',
      },
      {
        h: 'Son of the elders',
        b: '<p><span class="he">זקנים</span> without a <span class="he">ו</span> — “elders”: Yaakov handed down to Binyamin all he had learnt from Shem and Ever. “And he is left” — like “and Yaakov was left alone” (Genesis 32:25): Yehudah prepared for war.</p><p class="expl"><b>Explanation.</b> For a student who received the teaching of his fathers, one stands up to the end.</p>',
      },
      {
        h: 'The cow and the calf',
        b: '<p>“And you will bring down” — once more in the Torah: “and bring my father down here” (Genesis 45:13). A cow does not want to go — they lead her calf, and she follows. So Yaakov: he heard that Yosef was in Egypt — and went down at once.</p><p class="expl"><b>Explanation.</b> Love for one’s children leads a person where he would not go on his own.</p>',
      },
      {
        h: 'Soul to soul',
        b: '<p>“Bound” — once more in Tanakh: “foolishness is bound up in the heart of a youth” (Proverbs 22:15). Binyamin is a youth; so his soul must be bound to his father’s soul, so that his father may educate him.</p><p class="expl"><b>Explanation.</b> A child needs someone close who raises him — and that is not a punishment but love.</p>',
      },
      {
        h: 'Don’t sleep through learning',
        b: '<p>“Lest you become poor” — and “do not love sleep, lest you become poor” (Proverbs 20:13). Whoever sleeps in the house of study, his Torah becomes rags (Proverbs 23:21). Yosef called his father to Egypt so that the famine would not stop him from learning.</p><p class="expl"><b>Explanation.</b> Time for learning is wealth that is easy to sleep away.</p>',
      },
      {
        h: 'No arguing on the road',
        b: '<p><span class="he">אלהם אל תרגזו</span> = 76 + 31 + 616 = 723 = <span class="he">זהו אל תדברו בהלכה</span>.</p><p>And also: do not use the fact that your brother is the ruler to wrong anyone — do not even walk across a sown field.</p><p class="expl"><b>Explanation.</b> The higher a person stands, the more careful he must be with others.</p>',
      },
      {
        h: 'Ten kept silent',
        b: '<p><span class="he">ויגדו</span> — without a <span class="he">י</span>, and <span class="he">י</span> = 10: the brothers did not tell their father until they released the ban the ten of them had made.</p><p class="expl"><b>Explanation.</b> A truth hidden together is revealed together.</p>',
      },
      {
        h: 'The wagons',
        b: '<p>“Wagons” — four times in the portion; “heifer” — four times in the law of the beheaded heifer (Deuteronomy 21:3–6). <span class="he">וירא את העגלות</span> = 217 + 401 + 514 = 1132 = <span class="he">ראה בהלכת עגלה ערופה</span>.</p><p class="expl"><b>Explanation.</b> Yaakov recognized his son by the last lesson they had learned together.</p>',
      },
      {
        h: 'Seven times he rises',
        b: '<p>Seven tagin — crowns over the letters of these words — hint at “a tzaddik falls seven times and rises” (Proverbs 24:16): Esav, Lavan, the angel, Dinah, Yosef, Shimon, Binyamin.</p><p class="expl"><b>Explanation.</b> A tzaddik is not someone who never falls, but someone who gets up.</p>',
      },
      {
        h: 'Five generations',
        b: '<p><span class="he">עלה</span> is written with a <span class="he">ה</span>, and <span class="he">ה</span> = 5: Yaakov, Levi, Kehat, Amram, Moshe. And also: “Yosef will put his hand on your eyes” — Yosef will outlive his father.</p><p class="expl"><b>Explanation.</b> A promise comes true, even if not at once.</p>',
      },
      {
        h: 'Goshen',
        b: '<p><span class="he">במיטב הארץ</span> = 63 + 296 = 359 = <span class="he">גושן</span>.</p><p>In the same verse Pharaoh also says it plainly: “let them live in the land of Goshen.”</p><p class="expl"><b>Explanation.</b> The best place for a family is where it can stay itself.</p>',
      },
      {
        h: 'Here is seed for you',
        b: '<p>The word <span class="he">הא</span>, “here,” appears three times in Tanakh, and each time five things stand next to it: a fifth of the harvest for Pharaoh; in Yechezkel — old man, young man, maiden, little children and women (Ezekiel 16:43, 9:6); in Daniel — iron, gold, silver, clay and copper (Daniel 2:43–45).</p><p class="expl"><b>Explanation.</b> There are no extra words in the Torah: even a short “here” carries a lesson.</p>',
      },
    ],
  },
  final: {
    title: 'And he saw the wagons',
    allSolved:
      'All four riddles are solved. Yehudah approached the ruler as an equal: “just as you are a king, so am I a king” — and Binyamin was the student to whom his father handed down the teaching of Shem and Ever. Yosef asked his brothers not to quarrel on the way — “do not discuss halachah.” The ten brothers first released their ban, and Yaakov believed when he saw the wagons — they held a hint of the last lesson he had shared with Yosef. And finally: a tzaddik falls seven times and rises, after five generations Moshe will lead the people out, and the best of the land is Goshen.',
  },
  audience: 'Last letters, “missing letters,” gematria of two or three words and counting; the story of Yosef and his brothers.',
  practice:
    'This week, learn one short law or verse of the Torah with someone in your family — together, out loud. Let it be your shared lesson, like Yaakov and Yosef’s.',
  highlight: '“Vayar et ha’agalot” — “and he saw the wagons” — equals “he saw the law of the beheaded heifer”: by a lesson they had shared, Yaakov understood that Yosef was alive.',
  share: ({ score, max, time, grid, allSolved, site }) => `🐂 How did Yaakov know that Yosef was alive? The answer is in the gematria of “and he saw the wagons.”

I’m playing a gematria game based on the Baal HaTurim’s commentary on Parshat Vayigash. ${allSolved ? 'All four riddles solved:' : 'My path so far:'}

✦ ${score} of ${max} points · ⏱ ${time}
${grid}

Four riddles: which word is hidden in “and Yehudah approached,” what not to argue about on the road, what Yaakov saw in the wagons — and what seven troubles, the letter ה and the land of Goshen mean. Can you do better?
Play 👉 ${site}`,
  source:
    'After the commentary of the Baal HaTurim (Rabbi Yaakov ben Asher, 14th century) on Parshat Vayigash (Genesis 44:18–47:27), short version (“Kitzur Baal HaTurim”). Hebrew text — Sefaria; translation — the Niflaot project.',
};

export default en;
