import type { LessonText } from '../../types';

const en: LessonText = {
  title: 'What Is His Name?',
  hero: {
    heading:
      'Moshe is going to his people with good news — and he already knows what they will ask: “<i>What is His name?</i>” Didn’t the Jewish people know the name of the G-d of their fathers? And why does the answer about the name end with a word that is missing a letter?',
    author: 'based on a talk of the Lubavitcher Rebbe · Likkutei Sichot, vol. 26, Shemot 3',
    intro:
      'At the burning bush, G-d sends Moshe to take the Jewish people out of Egypt. Moshe asks what he should tell them, and he hears two answers, one after the other. In the second one Rashi notices a missing letter and says: “Conceal it.” Investigate together with the Rebbe what the people were really asking, why there are two answers — and where G-d’s mercy was when things were so hard.',
  },
  summary:
    'Moshe says to G-d: the people will ask, “What is His name?” The first answer is “I will be what I will be”; the second is “the L-rd, the G-d of your fathers… this is My name forever, and this is My remembrance from generation to generation.” Rashi explains: the word לעלם is written without a vav — “conceal it”; the Name is not read the way it is written. The Rebbe asks: what does a rule of reading have to do with it, if Moshe asked what to tell the people? And he answers: “What is His name?” is not the question of people who don’t know; it is a cry. What kind of “name”, what way of running the world is this, if He allowed such an exile? To this G-d says: “I will be with them in this trouble” — He did not turn away; He Himself, as it were, is in their trouble. And why is there trouble at all? Because mercy — the four-letter Name — is concealed in exile. But it is there, and the Jewish people reveal it when they mention the Name. In the future Redemption there will be nothing to conceal: the Name will be read as it is written.',
  glossary: {},
  riddles: [
    {
      title: 'A Word Missing a Letter',
      cond: `<p>At the burning bush, G-d tells Moshe what to say to the children of Israel: “The L-rd, the G-d of your fathers, has sent me to you” — and He adds:</p><p class="verse" dir="rtl" lang="he">זה שמי לעלם וזה זכרי לדר דר</p><p>“This is My name forever, and this is My remembrance from generation to generation.”<sup data-src="ex-3-15"></sup> Rashi stops at the word “forever”: “The vav is missing — to say: conceal it.”<sup data-src="rashi-ex-3-15"></sup> What is being concealed here — and why does Rashi speak about a missing letter at all?</p>`,
      steps: [
        {
          q: 'Which letter is missing in the word לעלם?',
          hint: '“Forever” is usually written לעולם.',
          opts: ['“vav”', '“yud”', '“lamed”', '“alef”'],
        },
        {
          q: 'How does Rashi read this word without the letter?',
          hint: 'The same letters as in the word he’elem — concealment.',
          opts: ['“conceal it”', '“announce it”', '“forget it”', '“erase it”'],
        },
        {
          q: 'What exactly does “conceal” mean?',
          hint: 'The verse goes on: “and this is My remembrance” — so the Name is mentioned after all.',
          opts: ['“not read as it is written”', '“not mentioned at all”', '“not written down”', '“said only at night”'],
        },
        {
          q: 'When does Rashi explain that a word is missing a letter?',
          hint: 'Rashi explains the simple meaning; a missing letter by itself does not trouble him.',
          opts: ['“when the verse raises a question”', '“always”', '“never”', '“only in Tehillim”'],
        },
        {
          q: 'Whose words does Rashi bring as proof?',
          hint: '“L-rd, Your name is forever; L-rd, Your remembrance is from generation to generation.”',
          opts: ['“David’s”', '“Shlomo’s”', '“Yosef’s”', '“Aharon’s”'],
        },
      ],
      reveal: {
        h: 'Four Questions on Rashi',
        p: 'G-d’s Name is written with one set of letters and read in another way — even a five-year-old who learns Chumash knows this. This is how Rashi understands the verse: “Conceal it, so that it is not read as it is written,”<sup data-src="rashi-ex-3-15"></sup> “and this is My remembrance — He taught him how it is read.”<sup data-src="rashi-ex-3-15-2"></sup> But the Rebbe asks: why here? Moshe wanted to know what to answer the people, not how to read the Name. So there must be a difficulty in the verse itself, and Rashi solves it with this word.',
      },
      lessons: [
        {
          h: 'What Rashi Says',
          b: `<p>G-d says to Moshe: “So say to the children of Israel: The L-rd, the G-d of your fathers… has sent me to you; this is My name forever, and this is My remembrance from generation to generation.”<sup data-src="ex-3-15"></sup> Rashi explains: “forever” (לעלם) is written without a vav, like the word “concealment”: “Conceal it, so that it is not read as it is written.”<sup data-src="rashi-ex-3-15"></sup></p><p>And so that we should not think the Name may not be said at all, the verse goes on: “and this is My remembrance.” Rashi: “He taught him how it is read. And so David says: ‘L-rd, Your name is forever; L-rd, Your remembrance is from generation to generation.’”<sup data-src="rashi-ex-3-15-2"></sup><sup data-src="ps-135-13"></sup> The Gemara says it in G-d’s own words: “Not as I am written am I read.”<sup data-src="pesachim-50a-21"></sup></p>`,
        },
        {
          h: 'What Is Hard to Understand',
          b: `<p>The Rebbe asks four questions. <b>First:</b> Rashi usually does not explain why a word has a letter missing or a letter too many. He does so only when the verse is hard to understand in any case. What is hard to understand here?</p><p><b>Second:</b> the words “this is My name” continue the answer to Moshe’s question, “What shall I say to them?” How did a rule about reading the Name get in here?</p><p><b>Third:</b> this Name was already heard many times by Avraham, Yitzchak and Yaakov. If we had to be taught how to read it, why not where it first appears?</p><p><b>Fourth:</b> why does Rashi stress that it is <b>David</b> who says so?</p><p><b>Explanation.</b> All four answers will turn out to be one: the verse speaks not only about how to read the Name, but also about what the people felt in exile.<sup data-src="ex-3-15"></sup></p>`,
        },
      ],
      reflection: 'Is there something good in my life that I did not notice right away — because it was hidden?',
      takeaways: [
        '“This is My name forever”: the word לעלם is written without a vav — “conceal it”.',
        'To conceal is not to forget: the Name is mentioned, but it is not read as it is written.',
        'Rashi speaks about a missing letter only when the verse itself needs an explanation.',
      ],
      puzzle: {
        q: 'Put the question together.',
        pieces: ['“This is My name forever”', 'The vav is missing', 'Rashi: “Conceal it”', 'But Moshe asked something else', 'So the verse has a difficulty'],
        meaning: 'The missing letter is not a detail of spelling: behind it stands the answer to Moshe’s question.',
      },
    },
    {
      title: 'Didn’t They Know?',
      cond: `<p>Moshe says: I will come to the children of Israel and tell them, “The G-d of your fathers has sent me to you” —</p><p class="verse" dir="rtl" lang="he">ואמרו לי מה שמו מה אמר אלהם</p><p>“and they will say to me: ‘What is His name?’ What shall I say to them?”<sup data-src="ex-3-13"></sup> But the Jewish people did know about the G-d of their fathers! And they knew He had promised redemption. So what will they be asking?</p>`,
      steps: [
        {
          q: 'From whom did the Jewish people know about G-d and His Name?',
          hint: 'Moshe tells them: “the G-d of your…”.',
          opts: ['“from the Patriarchs”', '“from Pharaoh”', '“from Yitro”', '“from the wise men of Egypt”'],
        },
        {
          q: 'Which words reminded the people that the redemption would come?',
          hint: 'Yosef said them before he passed away, and made his brothers swear.',
          opts: ['“and you shall bring up my bones”', '“go from your land”', '“throw him into the river”', '“take off your shoes”'],
        },
        {
          q: 'What do G-d’s different names in the Torah tell us?',
          hint: 'The Midrash says: “I am called according to My deeds.”',
          opts: ['“how He runs the world”', '“what the letters look like”', '“where the Mishkan stands”', '“how many days’ journey”'],
        },
        {
          q: 'Which attribute does Rashi see in the name that opens the Torah: “In the beginning G-d created”?',
          hint: 'At first He thought to create the world with this attribute alone, but the world could not have lasted.',
          opts: ['“the attribute of judgment”', '“the attribute of mercy”', '“the attribute of joy”', '“the attribute of humility”'],
        },
        {
          q: 'The people will ask with which “name” the redemption will come. Why is this explanation not enough?',
          hint: 'Imagine you are a slave and someone tells you: “Tomorrow you’ll be free!”',
          opts: ['“the main thing is to get out quickly”', '“Moshe already answered”', '“the names are all the same”', '“the people did not believe”'],
        },
      ],
      reveal: {
        h: 'A “Name” Is How He Runs the World',
        p: 'The Jewish people knew G-d’s Name: the Patriarchs passed it on to their children. They also knew about the redemption: Yosef made them swear — “G-d will surely remember you, and you shall bring up my bones from here.”<sup data-src="gen-50-25"></sup> The commentators explain: G-d has many names, and each one tells <b>how</b> He runs the world — with judgment or with mercy.<sup data-src="rashi-1-1-3"></sup> The people will ask with which “name” the redemption will come. But the Rebbe does not stop here: a slave does not care by which attribute he is freed, as long as it is soon! So there must be something more in the words “What is His name?”',
      },
      lessons: [
        {
          h: 'Two Answers in a Row',
          b: `<p>To Moshe’s question<sup data-src="ex-3-13"></sup> G-d answers: “I will be what I will be… So say to the children of Israel: ‘I will be’ has sent me to you.”<sup data-src="ex-3-14"></sup> And right after that: “And G-d said <b>further</b> to Moshe: So say to the children of Israel: The L-rd, the G-d of your fathers… has sent me to you; this is My name forever.”<sup data-src="ex-3-15"></sup></p><p>This is the difficulty Rashi is solving. Why is the first answer not enough? And doesn’t the second one contradict it: first “I will be” sent me, and now “the L-rd, the G-d of your fathers”? The Rebbe answers: there is one answer — the first. The second is there so that the people will <b>understand and accept</b> the first one better. But what does it add? To find out, we must understand the question itself.</p>`,
        },
        {
          h: 'What the People Will Ask',
          b: `<p>Could it be that the people did not know G-d’s Name? Moshe himself will tell them, “the G-d of <b>your fathers</b>” — so they know about Him; and the Patriarchs also passed on His Name, which they mentioned in their prayers. They knew about the redemption too: Yosef made them swear, “G-d will surely remember you, and you shall bring up my bones from here,”<sup data-src="gen-50-25"></sup> and this oath was handed down from father to son.</p><p>The commentators explain: a “name” is the way G-d runs the world. “I am called according to My deeds,” says the Midrash. The people will ask with which “name” the redemption will come — with hidden miracles, as for the Patriarchs, or with open ones? This fits the simple meaning too: at the very beginning of the Torah, Rashi explains that one name means the attribute of judgment and another means the attribute of mercy.<sup data-src="rashi-1-1-3"></sup></p><p>And yet, says the Rebbe, this is not enough. Why should the people care <b>by which attribute</b> they will be freed? What matters is that the slavery should end as soon as possible. And what is there to doubt: if this is a redemption, of course it comes from mercy.</p>`,
        },
      ],
      reflection: 'When I ask “why?” — do I always want an answer, or does it sometimes simply hurt?',
      takeaways: [
        'The Jewish people knew both G-d’s Name and the promise of redemption — from the Patriarchs and from Yosef.',
        'Each of G-d’s names tells how He runs the world: with judgment or with mercy.',
        'The second answer (“and G-d said further”) does not argue with the first; it helps the people accept it.',
        'The question “with which name will the redemption come?” does not explain everything: a slave cares about one thing — getting out.',
      ],
      puzzle: {
        q: 'Put the Rebbe’s reasoning together.',
        pieces: ['“What is His name?”', 'They knew it from the Patriarchs', 'A “name” — how He runs the world', 'But a slave wants to get out soon', 'So it is not just a question'],
        meaning: 'The simple answers do not fit — because “What is His name?” is not asked by people who don’t know.',
      },
    },
    {
      title: 'Not a Question but a Cry',
      cond: `<p>Rashi tells what happened in Egypt: Pharaoh “would slaughter Jewish children and bathe in their blood.”<sup data-src="rashi-ex-2-23-2"></sup> And now Moshe has to come and say: the G-d of your fathers has seen your trouble. And to the question “What is His name?” he is told to answer:</p><p class="verse" dir="rtl" lang="he">אהיה אשר אהיה</p><p>“I will be what I will be.”<sup data-src="ex-3-14"></sup> What did the people really mean — and how do these words answer them?</p>`,
      steps: [
        {
          q: 'What did Pharaoh command about the boys?',
          hint: 'That is why baby Moshe was hidden in a basket.',
          opts: ['“throw him into the river”', '“let My people go”', '“go and serve”', '“be fruitful and multiply”'],
        },
        {
          q: 'What will the people really be saying with the words “What is His name?”',
          hint: 'If He is merciful and saw all this — why only now?',
          opts: ['“How did He let this happen?”', '“How is the name written?”', '“When do we leave?”', '“Who chose Moshe?”'],
        },
        {
          q: 'How does Rashi explain the words “I will be what I will be”?',
          hint: 'Rashi adds two words: “with them”.',
          opts: ['“I will be with them in trouble”', '“I will be far from them”', '“I will be with Pharaoh”', '“I will be with them later”'],
        },
        {
          q: 'What do the prophet’s words mean: “In all their trouble, He is troubled”?',
          hint: 'He does not look on from the side.',
          opts: ['“their trouble is His trouble”', '“there is little room”', '“He forgot”', '“He pities Egypt”'],
        },
        {
          q: 'According to Rashi, “I will be what I will be” is…',
          hint: 'Other commentators see a name here. Rashi does not.',
          opts: ['“a promise”', '“a new name”', '“a question”', '“a command”'],
        },
      ],
      reveal: {
        h: '“I Will Be With Them in This Trouble”',
        p: '“What is His name?” is a cry: what kind of “name”, what way of running the world is this, if the G-d of our fathers allowed such a thing? Thousands of children perished — and only now “I have heard their cry”?<sup data-src="ex-3-7"></sup> And Moshe adds: “What shall I say to them?” — it hurts him too. So the answer is not a name but a promise: “I will be with them in this trouble.”<sup data-src="rashi-ex-3-14"></sup> Do not think He turned away: He was with you all this time, and “in all their trouble, He is troubled.”<sup data-src="isaiah-63-9"></sup>',
      },
      lessons: [
        {
          h: 'What the People Cried Out',
          b: `<p>The Rebbe explains: the words “What is His name?”<sup data-src="ex-3-13"></sup> do not come from not knowing. They are an <b>objection</b> — and pain.</p><p>In Egypt there was not only hard labor that went on for many years. There was a decree: “Every son that is born you shall throw into the river,”<sup data-src="ex-1-22"></sup> and worse still, Pharaoh “would slaughter Jewish children and bathe in their blood.”<sup data-src="rashi-ex-2-23-2"></sup> And if the G-d of the fathers now has mercy on the sons — “I have surely seen the affliction of My people… and I have heard their cry,”<sup data-src="ex-3-7"></sup> “and I have come down to save them”<sup data-src="ex-3-8"></sup> — then how did He allow it <b>in the first place</b>, and for so many years?</p><p>“What kind of name is this?” the people will ask. What way of running the world is this? And Moshe says about himself: “<b>What shall I say to them?</b>” It is his cry too.</p>`,
        },
        {
          h: 'Why Rashi Does Not Say “a Name”',
          b: `<p>Many commentators explain that “I will be what I will be” is itself a name of G-d; after all, the question was about a name! Rashi explains differently: “I will be with them in <b>this</b> trouble, as I will be with them when they are enslaved by other kingdoms.”<sup data-src="rashi-ex-3-14"></sup> So says the Gemara as well.<sup data-src="berakhot-9b-6"></sup></p><p>Now we understand why. A cry is not answered with a name. The people needed to hear something else: G-d did not “close His eyes” to their trouble. On the contrary, He is <b>together</b> with the Jewish people — not only near them, in the same place, but, as it were, in their very trouble: “In all their trouble, He is troubled.”<sup data-src="isaiah-63-9"></sup> When things are hard for the Jewish people, they are hard, as it were, for Him too.</p><p><b>Explanation.</b> The Torah does not scold the people for such a question and does not tell them to be silent. Moshe brings it to G-d — and receives an answer.</p>`,
        },
      ],
      reflection: 'When someone near me is having a hard time — do I hurry to explain everything, or can I simply be with them?',
      takeaways: [
        '“What is His name?” is a cry: how did the G-d of our fathers allow such an exile?',
        'Moshe himself says: “What shall I say to them?”',
        'Rashi: “I will be what I will be” is not a name but a promise — “I will be with them in this trouble.”',
        '“In all their trouble, He is troubled”: He does not look on from the side.',
      ],
      puzzle: {
        q: 'Put together the answer to the cry.',
        pieces: ['Boys were thrown into the river', '“What is His name?” — how did He allow it?', '“What shall I say to them?”', '“I will be with them in trouble”', '“He is troubled” together with them'],
        meaning: 'Pain is answered not with a name but with closeness: I am with you — in the trouble itself.',
      },
    },
    {
      title: 'Concealed — Yet Mentioned',
      cond: `<p>The people will hear: “I am with you in trouble.” But a question remains: if He is with us, and it is hard, as it were, for Him too — why doesn’t the trouble end? This is why it says “and G-d said <b>further</b>”: “This is My name forever.” And Rashi reminds us of David’s words:</p><p class="verse" dir="rtl" lang="he">ה׳ שמך לעולם ה׳ זכרך לדר ודר</p><p>“L-rd, Your name is forever; L-rd, Your remembrance is from generation to generation.”<sup data-src="ps-135-13"></sup> How does a missing letter answer the people — and what does David have to do with it?</p>`,
      steps: [
        {
          q: 'Which attribute does the four-letter Name — “the L-rd, the G-d of your fathers” — stand for?',
          hint: 'The name at the beginning of the Torah means judgment. This one is another attribute.',
          opts: ['“mercy”', '“judgment”', '“victory”', '“glory”'],
        },
        {
          q: 'Then why is it so hard in exile?',
          hint: 'Remember how Rashi reads the word without the vav.',
          opts: ['“the mercy is concealed”', '“there is no mercy”', '“the mercy has run out”', '“it is only for the Patriarchs”'],
        },
        {
          q: 'What use is mercy if it is concealed? What do the words “and this is My remembrance” answer?',
          hint: 'Who says the Name in prayer?',
          opts: ['“the Jewish people mention and reveal it”', '“it may not be mentioned”', '“only Moshe remembers”', '“it is a reminder for Pharaoh”'],
        },
        {
          q: 'Why does Rashi say, “And so David says”?',
          hint: 'What kind of time was it for the Jewish people?',
          opts: ['“there was no exile then”', '“he lived in Egypt”', '“he was a shepherd”', '“he played the harp”'],
        },
        {
          q: 'When will the Name be read everywhere as it is written?',
          hint: '“And the glory of the L-rd shall be revealed, and all flesh shall see.”',
          opts: ['“in the complete Redemption”', '“every Shabbat”', '“in the time of exile”', '“never”'],
        },
      ],
      reveal: {
        h: 'Mercy That Is Concealed',
        p: '“The L-rd, the G-d of your fathers” is the Name of mercy, and it is with the Jewish people in exile too. There is trouble not because there is no mercy but because it is <b>concealed</b>: “conceal it.”<sup data-src="rashi-ex-3-15"></sup> Yet even concealed it is not silent: “and this is My remembrance” — the Jewish people say the Name and so reveal the mercy.<sup data-src="rashi-ex-3-15-2"></sup> And in the future there will be nothing to conceal: “the glory of the L-rd shall be revealed,”<sup data-src="isaiah-40-5"></sup> and the Name will be read as it is written.<sup data-src="pesachim-50a-19"></sup>',
      },
      lessons: [
        {
          h: 'The Answer of the Missing Letter',
          b: `<p>Now we understand what the second answer adds. “The L-rd, the G-d of your fathers, has sent me to you”<sup data-src="ex-3-15"></sup> — this is the Name that means <b>mercy</b>.<sup data-src="rashi-1-1-3"></sup> It is with the Jewish people in their trouble as well. Then why does the slavery go on? Not because there is no mercy in the time of exile, but because it is <b>in concealment</b>. This is what the word without a vav says: “conceal it.”<sup data-src="rashi-ex-3-15"></sup></p><p>But if it is concealed, what good is it? To this the verse answers: “and this is My <b>remembrance</b> from generation to generation.” The Name is written one way and read another<sup data-src="pesachim-50a-21"></sup> — but it is <b>this</b> Name that is read. When the Jewish people mention the Name, the concealed mercy is said out loud — and it is revealed, though through other letters.</p><p>This is why Rashi brings David’s words: “L-rd, Your <b>name</b>… L-rd, Your <b>remembrance</b>.”<sup data-src="ps-135-13"></sup> The same four-letter Name stands next to both “name” and “remembrance”: both what is written and what is said are mercy.<sup data-src="rashi-ex-3-15-2"></sup></p>`,
        },
        {
          h: 'What Does David Have to Do With It?',
          b: `<p>We could make a mistake: if the Name is “concealed” because of exile, then when there is no exile it is read as it is written! Rashi warns us: “And so <b>David</b> says.”<sup data-src="rashi-ex-3-15-2"></sup> In David’s days there was no exile — and the rule was the same: written one way, read another.</p><p>Later Rashi himself explains: the Name as it is written may be said “only in the place where the Shechinah comes — and that is the Holy Temple.”<sup data-src="rashi-ex-20-21-5"></sup></p>`,
        },
        {
          h: 'When There Will Be Nothing to Conceal',
          b: `<p>But in the future, when “the glory of the L-rd shall be revealed, and all flesh shall see together that the mouth of the L-rd has spoken,”<sup data-src="isaiah-40-5"></sup> the Name will be read as it is written — <b>everywhere</b>. The Gemara says: “In this world it is written one way and read another; but in the World to Come it will all be one.”<sup data-src="pesachim-50a-19"></sup></p><p>With this the Rebbe concludes: in the true and complete Redemption through Moshiach, speedily in our days.</p><p><b>Explanation.</b> Then we will see what was always true: the mercy never went away — it was concealed.</p>`,
        },
      ],
      reflection: 'What good thing in my life can I “say out loud” today — so that it stops being hidden?',
      takeaways: [
        'The four-letter Name is mercy; in exile it does not disappear but is concealed: “conceal it”.',
        '“And this is My remembrance”: by saying the Name, the Jewish people reveal the concealed mercy.',
        'David did not live in exile, yet even then the Name was not read as it is written — except in the Holy Temple.',
        'In the complete Redemption the Name will be read as it is written — everywhere.',
      ],
      puzzle: {
        q: 'Put the whole answer together.',
        pieces: ['The Name of mercy is with them', 'But it is concealed', 'The Jewish people mention it', 'The concealed is revealed', 'In the Redemption — “as written”'],
        meaning: 'From concealment to remembrance, and from remembrance to full revelation.',
      },
    },
  ],
  final: {
    title: 'The Investigation Is Solved',
    allSolved:
      'All four riddles are solved. “What is His name?” is a cry: how did the G-d of our fathers allow this? The first answer: “I will be with them in this trouble.” The second explains why there is trouble at all: the mercy is concealed — this is what the word without a vav says. But the Jewish people mention the Name and so reveal it, and in the Redemption there will be nothing to conceal.',
  },
  puzzle: {
    q: 'Put together the path of the talk.',
    pieces: ['A word without a vav', '“What is His name?”', '“I will be with them in trouble”', 'Mercy: concealed but mentioned', '“The glory of the L-rd shall be revealed”'],
    meaning: 'A missing letter answers the hardest question: the mercy was with us even when it could not be seen.',
  },
  audience: 'Ages 12 and up: the portion of Shemot, the burning bush, Rashi, the names of G-d. Younger children — together with adults: the talk speaks about hard things in the Egyptian slavery.',
  practice:
    'This week, if someone near you is having a hard time, don’t hurry to explain why — first be with them: call, sit down beside them, help. And once a day, when you say a blessing, say it slowly: you are saying out loud what is concealed.',
  highlight: '“I will be with them in this trouble” — Rashi on Exodus 3:14.',
  share: ({ score, max, time, grid, allSolved, site }) => `✨ Moshe knows in advance what he will be asked: “What is His name?” But the people knew the Name of the G-d of their fathers! So what were they really asking?

I’m investigating together with the Lubavitcher Rebbe — “Niflaot of the Rebbe”, the portion of Shemot. ${allSolved ? 'All four riddles are solved:' : 'My path so far:'}

✦ ${score} of ${max} points · ⏱ ${time}
${grid}

Four riddles: a word missing a letter, a question that is not a question, the answer to a cry, and mercy that is concealed.
Play 👉 ${site}`,
  source:
    'The investigation is based on a talk of the Lubavitcher Rebbe (Likkutei Sichot, vol. 26, Shemot 3; the talk of Shabbat Shemot 5743), from its Hebrew translation; retold by the project.',
};

export default en;
