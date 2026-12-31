import type { LessonText } from '../../types';

const en: LessonText = {
  title: 'A Staff, Not a Serpent',
  hero: {
    heading:
      'Before Pharaoh, Aharon’s staff became a serpent — and so did the staffs of Egypt’s wise men. But then the Torah says: “and Aharon’s <i>staff</i> swallowed.” So who did the swallowing — a serpent or a piece of wood? And why does it matter so much?',
    author: 'based on a talk of the Lubavitcher Rebbe · Likkutei Sichot, vol. 26, Va’era 2',
    intro:
      'Moshe and Aharon stand before Pharaoh. He demands a wonder — and he sees one. Rashi explains it in a single line and says nothing about this being “a miracle within a miracle.” Investigate together with the Rebbe why Rashi is silent — and find out how a staff with no anger in it teaches us to speak to someone who is making a mistake.',
  },
  summary:
    'Aharon threw down his staff and it became a serpent; the wise men of Egypt did the same. Then “Aharon’s staff swallowed their staffs.” Rashi: “After it became a staff again, it swallowed them all.” The Gemara calls this “a miracle within a miracle,” but Rashi does not, although that is just what he writes about the hail. The Rebbe explains: the plagues were blows, and their many miracles showed who sent them. The sign of the staff had a different purpose — to show that the One who sent Moshe has power and rule. A serpent that swallows serpents would not show this clearly: that is what serpents do. A staff is the sign of a ruler, so it had to be the staff that swallowed. And this is a lesson for us. We bring a person closer to the Torah with love; and if we sometimes have to speak firmly, only “Aharon’s staff” can do it: someone who loves — and without a drop of the anger that a serpent has.',
  glossary: {},
  riddles: [
    {
      title: 'Who Swallowed?',
      cond: `<p>Aharon throws his staff down before Pharaoh, and the staff becomes a serpent. The wise men of Egypt throw down theirs, and they become serpents too.<sup data-src="ex-7-10"></sup> Then something happens that no one expected:</p><p class="verse" dir="rtl" lang="he">ויבלע מטה אהרן את מטתם</p><p>“And Aharon’s staff swallowed their staffs.”<sup data-src="ex-7-12"></sup> But a moment ago the staff was a serpent! So who swallowed — the serpent or the staff?</p>`,
      steps: [
        {
          q: 'What will Pharaoh demand from Moshe and Aharon?',
          hint: 'He will want proof.',
          opts: ['“a wonder”', '“gold”', '“water”', '“horses”'],
        },
        {
          q: 'What did Aharon’s staff turn into?',
          hint: 'Rashi explains this word: “a snake.”',
          opts: ['“a serpent”', '“a lion”', '“a frog”', '“an eagle”'],
        },
        {
          q: 'According to the verse, who swallowed the wise men’s staffs?',
          hint: 'Read the verse word by word.',
          opts: ['“Aharon’s staff”', '“Aharon’s serpent”', '“the wise men of Egypt”', '“the Nile”'],
        },
        {
          q: 'According to Rashi, what happened before the staff swallowed?',
          hint: 'Rashi begins with the word “after…”',
          opts: ['“it became a staff again”', '“it grew very big”', '“it ran away from Pharaoh”', '“it fell asleep”'],
        },
        {
          q: 'How does Rashi know? The Torah doesn’t say that the serpent became a staff again.',
          hint: 'Which word is in the verse — and which one is not?',
          opts: ['“it says ‘staff,’ not ‘serpent’”', '“there were no serpents at all”', '“the serpent wasn’t hungry”', '“Pharaoh said so”'],
        },
      ],
      reveal: {
        h: 'A piece of wood that swallows',
        p: 'You might think: the serpent swallowed them, and it is called a “staff” only because it used to be one. Rashi says no — take the verse exactly as it is written: “After it became a staff again, it swallowed them all.”<sup data-src="rashi-ex-7-12"></sup> A serpent swallowing a serpent — that happens. But a wooden stick that swallows? There is no such thing in nature.',
      },
      lessons: [
        {
          h: 'What happened in Pharaoh’s palace',
          b: `<p>G-d told Moshe and Aharon in advance: Pharaoh will say, “Give a wonder” — and then Aharon should take his staff and throw it down.<sup data-src="ex-7-9"></sup> And so it was: the staff became a serpent. Pharaoh called his wise men, and they did the same.<sup data-src="ex-7-10"></sup></p><p>It might have looked like a tie. But the Torah ends the story with the words: “and Aharon’s staff swallowed their staffs.”<sup data-src="ex-7-12"></sup></p>`,
        },
        {
          h: 'One line of Rashi',
          b: `<p>The Torah doesn’t tell us that Aharon’s serpent became a staff again. So we might decide that the <b>serpent</b> did the swallowing, and that all of them are called “staffs” only because that is what they had been: his and the Egyptians’.</p><p>Rashi doesn’t read it that way. It says “staff,” so it means a staff: “After it became a staff again, it swallowed them all.”<sup data-src="rashi-ex-7-12"></sup> If the serpent had done it, the Torah would have said, “and Aharon’s <i>serpent</i> swallowed.”</p><p><b>Explanation.</b> Let’s remember two questions that grow from here. If this is such an amazing miracle, why doesn’t Rashi say that it is amazing? And why was it important to G-d that it should be the staff that swallowed?</p>`,
        },
      ],
      reflection: 'Do I sometimes read or listen “more or less” — and miss the one word that matters?',
      takeaways: [
        'Aharon threw down his staff and it became a serpent; the wise men of Egypt did the same.',
        'The verse says “the <b>staff</b> swallowed,” not “the serpent.”',
        'Rashi: first it became a staff again — and only then did it swallow them all.',
      ],
      puzzle: {
        q: 'Put together what happened.',
        pieces: ['“Give a wonder”', 'The staff became a serpent', 'The wise men did the same', 'The serpent became a staff again', 'The staff swallowed them all'],
        meaning: 'The last word belonged not to the serpent but to the staff.',
      },
    },
    {
      title: 'Why Is Rashi Silent?',
      cond: `<p>The seventh plague is hail. And what hail!</p><p class="verse" dir="rtl" lang="he">ואש מתלקחת בתוך הברד</p><p>“And fire flashing amid the hail.”<sup data-src="ex-9-24"></sup> Rashi exclaims: “A miracle within a miracle!”<sup data-src="rashi-ex-9-24"></sup> The Gemara says the very same words about Aharon’s staff: “a miracle within a miracle.”<sup data-src="shabbat-97a-7"></sup> But Rashi on the Torah is <b>silent</b> about it. Why did he say it about the hail and not about the staff?</p>`,
      steps: [
        {
          q: 'What burned inside the hail?',
          hint: 'Hail is water. What does water usually not get along with?',
          opts: ['“fire”', '“sand”', '“frogs”', '“stars”'],
        },
        {
          q: 'What does Rashi call such hail?',
          hint: 'Fire and water “made peace” to do the will of their Maker.',
          opts: ['“a miracle within a miracle”', '“the way of the world”', '“a dream”', '“magic”'],
        },
        {
          q: 'At the burning bush, Moshe’s staff also became a serpent. How did it become a staff again?',
          hint: 'G-d said: “Stretch out your hand and take hold…”',
          opts: ['“Moshe took it by the tail”', '“Moshe called Aharon”', '“Moshe threw it into the water”', '“Moshe waited until morning”'],
        },
        {
          q: 'And how did Aharon’s serpent become a staff again before Pharaoh?',
          hint: 'The Torah doesn’t say that anyone did anything to make it happen.',
          opts: ['“by itself, when the sign was over”', '“Aharon took it by the tail”', '“the wise men changed it back”', '“Pharaoh ordered it”'],
        },
        {
          q: 'Which other miracle in Egypt ended by itself, without a new miracle?',
          hint: 'The miracle kept the water different at every moment; when the miracle stopped, so did the change.',
          opts: ['“the blood became water again”', '“Moshe’s hand was healed”', '“the bush was burning”', '“the manna fell”'],
        },
      ],
      reveal: {
        h: 'The miracle ended — and everything went back',
        p: 'Perhaps the first miracle is that the serpent became a staff again, and the second is that the staff swallowed? The Rebbe answers: in the plain meaning of the verse, going back was not a separate miracle. At the bush Moshe had to take the serpent by the tail.<sup data-src="ex-4-3"></sup> Here not a word is said about anything like that. So the sign had been shown, it was no longer needed — and the serpent <b>by itself</b> went back to what it was. But the investigation isn’t over: “a miracle within a miracle” has other explanations too.',
      },
      lessons: [
        {
          h: 'Rashi likes to count miracles',
          b: `<p>Maybe Rashi simply doesn’t count miracles, since he explains only the plain meaning? No! About the hail he writes “a miracle within a miracle,”<sup data-src="rashi-ex-9-24"></sup> and about the boils, “so there are many miracles here.”<sup data-src="rashi-ex-9-8-4"></sup> It is easy to see why. G-d said, “I will multiply My signs and My wonders in the land of Egypt”<sup data-src="ex-7-3"></sup> — so Rashi shows how many there were.</p><p>Then all the more so with the staff! The plagues were first of all a punishment. But the staff was purely a sign, a wonder for the sake of a wonder. Why is Rashi silent here about what the Gemara said?<sup data-src="shabbat-97a-7"></sup></p>`,
        },
        {
          h: 'Two kinds of miracles',
          b: `<p>One explanation of “a miracle within a miracle” is this: the serpent became a staff again — a miracle; and the staff swallowed — another miracle. But the Rebbe shows that in the plain meaning, the first one is not a separate miracle at all.</p><p>There are two kinds of miracles. Sometimes a thing really turns into something else, and to bring it back you need a <b>new</b> miracle. So it was with Moshe’s hand: it became white as snow, and another miracle was needed to heal it.<sup data-src="ex-4-6"></sup></p><p>And sometimes the miracle keeps a thing different at every moment, while inside it remains itself. So it was when the water of the Nile became blood.<sup data-src="ex-7-17"></sup> When the miracle is no longer needed, the water <b>by itself</b> becomes water again. If the Torah doesn’t say that a miracle was undone by a new miracle, then it simply ended. So too the staff: by itself it went back to what it was.</p>`,
        },
        {
          h: 'And the other explanations?',
          b: `<p>The Maharsha, a commentator on the Gemara, brings two more. <b>The first:</b> it is already a miracle that one swallowed them all, even if it was a serpent. Yes, a serpent can swallow a serpent. But one — all of them at once? <b>The second:</b> the staff swallowed so many sticks and did not grow thicker! The Midrash speaks of this: they were enough to make ten sheaves, and whoever saw it said, “This is Aharon’s staff.”<sup data-src="shemot-rabbah-9-7"></sup></p><p>We can see this in the Torah itself: later G-d tells Moshe to take “the staff that turned into a serpent” — the very same one.<sup data-src="ex-7-15"></sup> If it had become huge, the Torah would at least have hinted at it.</p><p>So there are plenty of miracles here. Rashi could have written at least “two miracles” or “a great miracle.” And the question remains: <b>why is he silent?</b></p>`,
        },
      ],
      reflection: 'What in my day is being kept going at every moment — while I think of it as ordinary?',
      takeaways: [
        'About the hail Rashi writes “a miracle within a miracle,” about the boils “many miracles” — and about the staff he is silent.',
        'Some miracles must be undone by a new miracle (Moshe’s hand), and some end by themselves (the blood in the Nile).',
        'Aharon’s serpent became a staff again by itself: the sign was over.',
        'The staff swallowed all the staffs and did not grow thicker — and still Rashi doesn’t write about it.',
      ],
      puzzle: {
        q: 'Put the reasoning together.',
        pieces: ['On the hail: “a miracle within a miracle”', 'On the staff Rashi is silent', 'It became a staff by itself', 'But it swallowed all and grew no thicker', 'There are miracles — so why silent?'],
        meaning: 'Rashi is not silent because there were few miracles. So the main thing here is not the miracles.',
      },
    },
    {
      title: 'What Aharon Wasn’t Told',
      cond: `<p>Let’s go back to the beginning. This is what G-d told Moshe to say to Aharon:</p><p class="verse" dir="rtl" lang="he">קח את מטך והשלך לפני פרעה יהי לתנין</p><p>“Take your staff and throw it down before Pharaoh — it will become a serpent.”<sup data-src="ex-7-9"></sup> And that’s all! Not a word about the staff <b>swallowing</b> the others. G-d could not have forgotten, and He also knew what the wise men of Egypt would do. So why didn’t He say it?</p>`,
      steps: [
        {
          q: 'What was Aharon supposed to do with the staff?',
          hint: '“Take your staff and…”',
          opts: ['“throw it down”', '“swallow it”', '“break it”', '“hide it”'],
        },
        {
          q: 'What does this command say nothing about?',
          hint: 'How did the story end?',
          opts: ['“that the staff will swallow”', '“the staff”', '“Pharaoh”', '“the serpent”'],
        },
        {
          q: 'According to Rashi, what was this wonder for?',
          hint: 'Rashi: “A sign, to show…”',
          opts: ['“to show the power of the One who sent them”', '“to entertain Pharaoh”', '“to punish Egypt”', '“to teach magic”'],
        },
        {
          q: 'What does a staff in a ruler’s hand speak of?',
          hint: 'With a staff one rules and leads.',
          opts: ['“power and rule”', '“tiredness”', '“wealth”', '“old age”'],
        },
        {
          q: 'So why doesn’t Rashi write “a miracle within a miracle” here?',
          hint: 'What was this sign for — to amaze, or to show who rules here?',
          opts: ['“the main thing is rule, not the number of miracles”', '“the miracle was small”', '“it isn’t a miracle”', '“the Gemara never said so”'],
        },
      ],
      reveal: {
        h: 'Not “how amazing” but “who rules here”',
        p: 'Rashi explains the word “wonder”: “a sign, to show that there is power in the One who sends you.”<sup data-src="rashi-ex-7-9"></sup> That is what the staff was for! Not to amaze and not to punish, but to show Pharaoh, even before the plagues, that G-d rules over Egypt. So “it swallowed” is not an extra; it is the <b>heart</b> of the sign, and “it became a serpent” was only the preparation. And Rashi says exactly what matters: it was the staff, the sign of rule, that swallowed — and it swallowed them <b>all</b>.',
      },
      lessons: [
        {
          h: 'What the sign was for',
          b: `<p>We could answer that the swallowing was needed because the wise men of Egypt did the same thing. But G-d knew that in advance — and still nothing was said to Aharon.<sup data-src="ex-7-9"></sup></p><p>The answer is in Rashi’s words: “a sign, to show that there is <b>power</b> in the One who sends you.”<sup data-src="rashi-ex-7-9"></sup> The commentators explain this word of Rashi: “ability and rule.” True, the plagues will also show power: “and the Egyptians shall know that I am the L-rd, when I stretch out My hand over Egypt.”<sup data-src="ex-7-5"></sup> But G-d wanted His rule to be seen <b>before</b> the plagues — by itself, with no punishment at all.</p><p>So the fact that Aharon’s staff swallowed the others is not a reply to the wise men and not an addition. It is the very wonder of which it was said, “Give a wonder.”</p>`,
        },
        {
          h: 'Why it had to be the staff',
          b: `<p>Now we understand why the serpent first had to become a staff again. If a <b>serpent</b> had swallowed them — yes, one swallowing all, that is a miracle. But it is in the nature of serpents to swallow each other; so the Midrash says too: “a serpent swallows a serpent.”<sup data-src="shemot-rabbah-9-7"></sup> The rule of the One who sent it would not be seen so clearly.</p><p>But a staff is the stick a ruler holds. When a <b>staff</b> swallows, only one thing is seen: the power belongs to the One who sent it.<sup data-src="ex-7-12"></sup></p>`,
        },
        {
          h: 'Why Rashi is silent — and why he says “all”',
          b: `<p>The plagues are blows. To show from whom they came, there were many miracles in them, and Rashi counts them: “a miracle within a miracle.”<sup data-src="rashi-ex-9-24"></sup> But the sign of the staff was meant to show not how many miracles G-d can do, but that He <b>rules</b>. For this one line is enough: “After it became a staff again, it swallowed them all.”<sup data-src="rashi-ex-7-12"></sup></p><p>One more riddle is solved. The verse says “their staffs,” but Rashi writes “them <b>all</b>.” The commentators disagree: did the Egyptian serpents also become staffs again, or were they swallowed as serpents? Rashi leaves it open on purpose, because it doesn’t matter. What matters is that <b>nothing</b> was left of the power of Egypt’s wise men.</p>`,
        },
      ],
      reflection: 'When I want people to listen to me, do I try to amaze them — or do I say what really matters?',
      takeaways: [
        'Aharon was not told that the staff would swallow the others — and that is no accident.',
        'Rashi: a wonder is a sign that the One who sends has power and rule.',
        'It had to be the staff that swallowed: it is the sign of rule, while serpents swallow each other anyway.',
        'Rashi doesn’t count the miracles here, because what matters is not their number but who rules.',
      ],
      puzzle: {
        q: 'Put the Rebbe’s answer together.',
        pieces: ['The sign shows the rule of the One who sent it', 'A staff is the sign of rule', 'So the serpent became a staff again', 'The staff swallowed them all', 'The number of miracles doesn’t matter here'],
        meaning: 'Rashi said just what was needed: the staff swallowed — and it swallowed them all.',
      },
    },
    {
      title: 'Aharon’s Staff Today',
      cond: `<p>Leaving Egypt is not only the past. The prophet speaks of the future Redemption:</p><p class="verse" dir="rtl" lang="he">כימי צאתך מארץ מצרים אראנו נפלאות</p><p>“As in the days when you left the land of Egypt, I will show him wonders.”<sup data-src="micah-7-15"></sup> And our Sages teach: “In every generation a person must see himself as if he himself had left Egypt.”<sup data-src="pesachim-116b-3"></sup> So what do we learn from the staff that swallowed the other staffs?</p>`,
      steps: [
        {
          q: 'How many plagues came upon Egypt?',
          hint: 'We count them on the night of Passover.',
          opts: ['“ten”', '“seven”', '“three”', '“forty”'],
        },
        {
          q: 'What was the sign of the staff, which came before the plagues?',
          hint: 'The plagues broke Egypt level by level. But the staff swallowed all at once.',
          opts: ['“the preparation for all the plagues”', '“the last plague”', '“a reward for Pharaoh”', '“the end of the exile”'],
        },
        {
          q: 'Whose staff was it — what kind of person was Aharon?',
          hint: '“Be of the disciples of Aharon…”',
          opts: ['“one who loves peace”', '“a warrior”', '“a rich merchant”', '“a hunter”'],
        },
        {
          q: 'It was a staff that swallowed, not a serpent. How is a staff different from a serpent?',
          hint: 'A serpent frightens and bites. And a piece of wood?',
          opts: ['“there is no anger in it”', '“it is longer”', '“it is made of gold”', '“it is faster”'],
        },
        {
          q: 'The Midrash tells what happened to the staff after it had swallowed so many others. What was it?',
          hint: 'Whoever saw it said, “This is Aharon’s staff.”',
          opts: ['“it did not grow thicker”', '“it broke in two”', '“it turned to gold”', '“it disappeared”'],
        },
      ],
      reveal: {
        h: 'Firm — but with no serpent inside',
        p: 'We bring a person closer to the Torah with love, like Aharon.<sup data-src="avot-1-12"></sup> But sometimes a person is so far away that he doesn’t hear soft words, and something firm must be said. The Torah teaches <b>who</b> can do this and <b>how</b>. Who — “<b>Aharon’s</b> staff”: someone who is full of love. How — “a <b>staff</b>,” not a serpent: without anger, without wanting to sting, without thinking “look at me.” And afterward the staff “did not grow thicker”:<sup data-src="shemot-rabbah-9-7"></sup> it took nothing for itself.',
      },
      lessons: [
        {
          h: 'First the whole, then the parts',
          b: `<p>Chassidut explains: the plagues were needed to break the pride of Egypt. There is a force, called “kelipah,” a “shell,” that feels as if it exists on its own and needs no one. The miracles showed that this isn’t true: at every moment its life comes from G-d.</p><p>This pride has ten levels, and that is why there were ten plagues: each one broke one level. But first the <b>whole</b> had to be broken. That is what the staff did: it “swallowed their staffs.”<sup data-src="ex-7-12"></sup> What has been swallowed no longer exists on its own. After that the plagues could finish the work, level by level.</p>`,
        },
        {
          h: 'Rule one: Aharon',
          b: `<p>The Torah is eternal, and leaving Egypt happens in every life.<sup data-src="pesachim-116b-3"></sup> If you want to help another Jew come closer to the Torah, you must begin with love: “the right hand draws near.” Such was Aharon: “loving peace and pursuing peace, loving people and bringing them close to the Torah.”<sup data-src="avot-1-12"></sup></p><p>The Alter Rebbe writes in the Tanya: even those who are far from the Torah must be drawn “with strong cords of love.”<sup data-src="tanya-32-5"></sup> And even for someone whose deeds we cannot love, we must awaken compassion in our heart, “and compassion cancels hatred and awakens love.”<sup data-src="tanya-32-6"></sup></p><p>But sometimes the good in a person is hidden very deep, and we have to speak strictly, so that his stubbornness is “swallowed.” The Rebbe warns: this is only for “<b>Aharon’s</b> staff.” Only someone who is all kindness and love may do it. Then it is clear that his strictness also comes from love and not from a bad temper.</p>`,
        },
        {
          h: 'Rule two: a staff, not a serpent',
          b: `<p>It isn’t enough that the <b>reason</b> is love. The strict word itself must be a “staff” and not a “serpent.” A serpent by nature frightens and harms. A staff is just a piece of wood: it isn’t angry, and it wants nothing for itself. So it must be here too: no anger, no annoyance, not even the feeling “I am the one who set him right.” That is why the staff “did not grow thicker.”<sup data-src="shemot-rabbah-9-7"></sup></p><p>Then it is good also for the one who was “swallowed”: he himself becomes part of “Aharon’s staff” — a disciple of Aharon who loves peace and brings people close to the Torah.<sup data-src="avot-1-12"></sup></p>`,
        },
        {
          h: 'And this brings the Redemption closer',
          b: `<p>Why are we still in exile? The Second Temple was destroyed because of baseless hatred.<sup data-src="yoma-9b-8"></sup> So baseless <b>love</b> takes away the cause of the exile.</p><p>This is how the Rebbe ends the talk: and at once the Redemption will come, and “as in the days when you left the land of Egypt, I will show him wonders.”<sup data-src="micah-7-15"></sup></p><p><b>Explanation.</b> The talk doesn’t allow everyone to speak strictly to others. On the contrary: it sets such conditions that we always have to begin with ourselves.</p>`,
        },
      ],
      reflection: 'The last time I corrected someone — was it “Aharon’s staff” speaking, or a little bit of the “serpent”?',
      takeaways: [
        'Each plague broke one level of Egypt’s pride, and the staff, before them all, “swallowed” the whole of it.',
        'We bring a person closer to the Torah with love — like Aharon.',
        'Only someone who loves may say a strict word — and without a drop of anger: “a staff,” not “a serpent.”',
        'The staff swallowed so much and did not grow thicker: it took nothing for itself.',
        'Love for another person brings the Redemption closer.',
      ],
      puzzle: {
        q: 'Put the lesson of the talk together.',
        pieces: ['First — love, like Aharon’s', 'Sometimes a firm word is needed', 'But “a staff,” not “a serpent”', 'Without anger and without “I”', 'And it brings the Redemption closer'],
        meaning: 'Strength without anger and firmness without pride — that is Aharon’s staff.',
      },
    },
  ],
  final: {
    title: 'The Investigation Is Solved',
    allSolved:
      'All four riddles are solved. It was not a serpent that swallowed but a staff, the sign of rule: the wonder was meant to show who rules, not how many miracles there can be. That is why Rashi doesn’t count them here. And Aharon’s staff left us a rule: bring people close with love, and if something firm must be said, say it without anger and not for your own sake.',
  },
  puzzle: {
    q: 'Put the path of the talk together.',
    pieces: ['“Aharon’s staff swallowed”', 'Rashi doesn’t say “a miracle within a miracle”', 'The sign shows the rule of the One who sent it', 'So — a staff, not a serpent', 'Speak firmly only with love'],
    meaning: 'From one word in the verse — “staff” — to the way we speak to each other.',
  },
  audience: 'From age 12: the portion Va’era, the staff and the serpents, the ten plagues, Rashi. For younger children — together with adults.',
  practice:
    'This week, before you correct someone, stop and ask yourself: am I a “staff” or a “serpent” right now? If there is anger inside, wait until it passes. And begin with a kind word or with help, like Aharon.',
  highlight: '“After it became a staff again, it swallowed them all” — Rashi on Exodus 7:12.',
  share: ({ score, max, time, grid, allSolved, site }) => `✨ Before Pharaoh, Aharon’s staff became a serpent. But it wasn’t the serpent that swallowed the others — it was… the staff! Why does it matter so much?

I’m investigating with the Lubavitcher Rebbe — “Niflaot of the Rebbe,” the portion Va’era. ${allSolved ? 'All four riddles are solved:' : 'My path so far:'}

✦ ${score} of ${max} points · ⏱ ${time}
${grid}

Four riddles: a stick that swallows, Rashi’s silence, a command without its last word, and a staff without anger.
Play 👉 ${site}`,
  source:
    'The investigation is based on a talk of the Lubavitcher Rebbe (Likkutei Sichot, vol. 26, Va’era 2; talks of Shabbat Va’era 5742 and 5745), in the Hebrew translation; retold by the project.',
};

export default en;
