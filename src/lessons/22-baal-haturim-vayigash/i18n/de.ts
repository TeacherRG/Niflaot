import type { LessonText } from '../../types';

const de: LessonText = {
  title: 'Baal HaTurim: Wajigasch',
  hero: {
    heading: 'Baal HaTurim: <i>vier Rätsel darüber, wie Jaakows Familie wieder ganz wurde</i>',
    author: 'nach dem Kommentar des Baal HaTurim, Rabbi Jaakow ben Ascher',
    intro:
      'Jehuda tritt vor den Herrscher Ägyptens, um Binjamin zu retten. Josef gibt sich seinen Brüdern zu erkennen, schickt Wagen für seinen Vater — und Jaakow zieht nach Ägypten hinab. Der Baal HaTurim hat im Abschnitt Wajigasch versteckte Zahlen und Buchstaben gefunden. Rechne selbst: Wie trat Jehuda vor Josef, worüber soll man unterwegs nicht sprechen, welches Zeichen schickte Josef seinem Vater — und wo wohnte die Familie in Ägypten?',
  },
  summary:
    'Der Abschnitt Wajigasch mit den Augen des Baal HaTurim: „da trat Jehuda zu ihm hin“ = 396, mit dem Kolel 397 = „das ist, um mit Josef zu kämpfen“, und die letzten Buchstaben ergeben „schawe“ — „ich bin dir gleich“; „zu ihnen: streitet nicht“ = 723 = „das heißt: sprecht nicht über Halacha“; „und sie erzählten ihm“ ohne י — erst als sie den Bann der zehn aufgehoben hatten; „Wagen“ — viermal, und „und er sah die Wagen“ = 1132 = „sieh — im Gesetz von der egla arufa“; „im Besten des Landes“ = 359 = „Goschen“; „gam alo“ mit ה — nach fünf Generationen; sieben Krönchen auf dem ש — Jaakows sieben Nöte.',
  glossary: {
    'ויגש': '„da trat er hin“',
    'אליו': '„zu ihm“',
    'יהודה': 'Jehuda',
    'ויגש אליו יהודה': '„da trat Jehuda zu ihm hin“',
    'זהו להלחם עם יוסף': '„das ist, um mit Josef zu kämpfen“',
    'זהו לדבר עם יוסף': '„das ist, um mit Josef zu reden“',
    'בא לפייס את יוסף': '„er kam, um Josef zu besänftigen“',
    'בא לבקש את בנימין': '„er kam, um für Binjamin zu bitten“',
    'שוה': '„schawe“ — „gleich“',
    'וילד זקנים קטן': '„und ein kleines Kind seines Alters“',
    'והורדתם את שיבתי': '„und ihr bringt mein graues Haar hinab“',
    'פן תורש אתה וביתך': '„damit du und dein Haus nicht verarmen“',
    'אלהם': '„zu ihnen“',
    'אל': '„nicht“',
    'תרגזו': '„streitet, regt euch auf“',
    'אלהם אל תרגזו': '„zu ihnen: streitet nicht“',
    'ויאמר אלהם אל תרגזו בדרך': '„und er sagte zu ihnen: streitet nicht unterwegs“',
    'זהו אל תדברו בהלכה': '„das heißt: sprecht nicht über Halacha“',
    'אל תריבו זה עם זה': '„streitet nicht miteinander“',
    'אל תאחרו בדרך': '„trödelt nicht unterwegs“',
    'שובו מהרה': '„kommt schnell zurück“',
    'ויגידו': '„und sie erzählten“ (das volle Wort)',
    'ויגדו': '„und sie erzählten“ (ohne den Buchstaben י)',
    'ויגדו לו לאמר עוד יוסף חי': '„und sie erzählten ihm: Josef lebt noch“',
    'י': 'der Buchstabe Jud, 10',
    'וירא': '„und er sah“',
    'את': 'ein Wort vor dem Objekt',
    'העגלות': '„die Wagen“ („haagalot“)',
    'וירא את העגלות': '„und er sah die Wagen“',
    'וירא את העגלות אשר שלח יוסף': '„und er sah die Wagen, die Josef geschickt hatte“',
    'ראה בהלכת עגלה ערופה': '„sieh — im Gesetz von der egla arufa“',
    'ראה כי יוסף חי': '„sieh: Josef lebt“',
    'ראה בגדי יוסף': '„sieh — Josefs Kleider“',
    'זכור את אביך': '„denk an deinen Vater“',
    'לישראל במראת הלילה': '„zu Israel in den Gesichten der Nacht“',
    'ואנכי אעלך גם עלה': '„und Ich bringe dich hinauf, ja hinauf“',
    'גם עלה': '„gam alo“ — „ja hinauf“ (mit ה geschrieben)',
    'ה': 'der Buchstabe He, 5',
    'ובני דן חשים': '„und die Söhne Dans — Chuschim“',
    'במיטב': '„im Besten“',
    'הארץ': '„des Landes“',
    'במיטב הארץ': '„im Besten des Landes“',
    'במיטב הארץ הושב את אביך': '„im Besten des Landes lass deinen Vater wohnen“',
    'גושן': 'Goschen — die Gegend in Ägypten, wo Jaakows Familie wohnte',
    'מצרים': 'Mizrajim — Ägypten',
    'רעמסס': 'Ramses — eine Stadt und Gegend in Ägypten',
    'כנען': 'Kenaan — das Land Israel, bevor das Volk kam',
    'ויעמדהו לפני פרעה': '„und er stellte ihn vor Pharao“',
  },
  translit: {
    'ויגש': 'wajigasch',
    'אליו': 'elaw',
    'יהודה': 'Jehuda',
    'אלהם': 'alehem',
    'אל': 'al',
    'תרגזו': 'tirgesu',
    'וירא': 'wajar',
    'את': 'et',
    'העגלות': 'haagalot',
    'במיטב': 'bemeitaw',
    'הארץ': 'haarez',
  },
  riddles: [
    {
      title: 'Jehuda tritt hin',
      cond: `<p>Der Baal HaTurim — Rabbi Jaakow ben Ascher (ca. 1269–1343), Verfasser des Gesetzbuchs „Arbaa Turim“. Zu jedem Vers der Tora hat er kurze Hinweise hinterlassen: Gematria, erste und letzte Buchstaben von Wörtern. Der silberne Becher wurde in Binjamins Sack gefunden, und der Herrscher Ägyptens will ihn als Sklaven behalten. Da:</p><p class="verse" dir="rtl" lang="he">ויגש אליו יהודה ויאמר בי אדני</p><p>„Da trat Jehuda zu ihm hin und sagte: Bitte, mein Herr…“<sup data-src="gen-44-18"></sup> Jehuda hatte seinem Vater für Binjamin gebürgt — und ist zu allem bereit.</p><p>Der Baal HaTurim schreibt: Diese Wörter sind „in Gematria“ — „das ist, um mit Josef zu kämpfen“. Aber die Zahlen stimmen nicht mit der einfachen Gematria, sondern <b>mit dem Kolel</b>: Man zählt 1 für den ganzen Ausdruck dazu.</p>`,
      steps: [
        {
          q: 'Wie viel ergeben die Wörter <span class="he">ויגש אליו יהודה</span> — „da trat Jehuda zu ihm hin“?',
          hint: 'ויגש = 6 + 10 + 3 + 300; אליו = 1 + 30 + 10 + 6; יהודה = 10 + 5 + 6 + 4 + 5.',
        },
        {
          q: 'Und mit dem Kolel — wenn du 1 für den ganzen Ausdruck dazuzählst?',
          hint: '396 + 1.',
        },
        {
          q: 'Welche Wörter ergeben diese Zahl — und sagen, warum Jehuda hintrat?',
          opts: ['„das ist, um mit Josef zu kämpfen“', '„das ist, um mit Josef zu reden“', '„er kam, um Josef zu besänftigen“', '„er kam, um für Binjamin zu bitten“'],
        },
        {
          q: 'Bilde ein Wort aus den <b>letzten</b> Buchstaben der Wörter <span class="he">ויגש אליו יהודה</span>. Was sagte Jehuda zum Herrscher?',
          hint: 'Der letzte Buchstabe jedes Wortes: ש, ו, ה.',
        },
      ],
      reveal: {
        h: 'Ich bin dir gleich',
        p: '„Wajigasch elaw Jehuda“ = 396, mit dem Kolel 397 = „sehu lehilachem im Josef“, „das ist, um mit Josef zu kämpfen“: Jehuda war sogar zum Kampf bereit, um seinen Bruder zu retten. Und die letzten Buchstaben ergeben „schawe“, „gleich“: „So wie du ein König bist, so bin auch ich ein König.“',
      },
      lessons: [
        {
          h: 'Bereit zu kämpfen',
          b: `<p><span class="he">ויגש</span> = 319, <span class="he">אליו</span> = 47, <span class="he">יהודה</span> = 30; zusammen 396. <span class="he">זהו להלחם עם יוסף</span> = 397.<sup data-src="bht-44-18-1"></sup></p><p class="expl"><b>Erklärung.</b> Nach der Gematria-Regel <b>„mit dem Kolel“</b>: 396 + 1 = 397. Jehuda trat nicht hin, um zu betteln, sondern um für seinen Bruder einzustehen — wie einer, der in den Kampf zieht.</p>`,
        },
        {
          h: 'König vor König',
          b: `<p>Die letzten Buchstaben der Wörter <span class="he">ויגש אליו יהודה</span>: ש, ו, ה — <span class="he">שוה</span>, „schawe“, „gleich“.<sup data-src="bht-44-18-2"></sup> Von Jehuda stammen die Könige Israels — David und sein Haus; Josef ist der Herrscher Ägyptens. Der Midrasch liest diese Begegnung im Vers „denn siehe, die Könige versammelten sich“ (Tehillim 48,5).</p><p class="expl"><b>Erklärung.</b> Jehuda macht sich vor dem Herrscher nicht klein. Er spricht mit ihm auf Augenhöhe — weil er für seinen Bruder verantwortlich ist.</p>`,
        },
        {
          h: 'Das Kind seines Alters',
          b: `<p>Jehuda erzählt Josef von Binjamin — „einem kleinen Kind seines Alters“ — und wie der Vater seinen Sohn nicht gehen lassen wollte: „und ihr bringt mein graues Haar mit Kummer ins Grab“ (Bereschit 44,29).<sup data-src="bht-44-20-2"></sup><sup data-src="bht-44-29"></sup></p><p class="expl"><b>Erklärung.</b> Das Gleichnis des Baal HaTurim: Eine Kuh will nicht gehen — aber wenn ihr Kalb vorne ist, geht sie von selbst. So wollte auch Jaakow nicht nach Ägypten hinabziehen, doch als er hörte, dass Josef dort war, ging er sofort. Die Liebe zum Kind ist stärker als die Angst.</p>`,
        },
      ],
      reflection: 'Jehuda bürgte für seinen Bruder — und trat für ihn ein wie für sich selbst. Für wen bin ich verantwortlich — und bin ich bereit, für ihn einzustehen, wenn es schwer wird?',
      takeaways: [
        'ויגש אליו יהודה = 396, mit dem Kolel 397 = זהו להלחם עם יוסף: Jehuda war bereit, für seinen Bruder zu kämpfen.',
        'Die letzten Buchstaben von ויגש אליו יהודה — שוה: „ich bin dir gleich“.',
        'Die Kuh folgt ihrem Kalb: Jaakow zog wegen Josef nach Ägypten hinab.',
      ],
    },
    {
      title: 'Streitet nicht unterwegs',
      cond: `<p>Josef hat sich seinen Brüdern zu erkennen gegeben: „Ich bin Josef!“ Er schickt sie, den Vater zu holen — und zum Abschied sagt er:</p><p class="verse" dir="rtl" lang="he">ויאמר אלהם אל תרגזו בדרך</p><p>„Und er sagte zu ihnen: Streitet nicht unterwegs.“<sup data-src="gen-45-24"></sup> Raschi bringt mehrere Erklärungen: Vertieft euch unterwegs nicht in Streitfragen der Halacha — damit ihr den Weg nicht verliert; oder — die Brüder sollen nicht darüber streiten, wer an seinem Verkauf schuld war.<sup data-src="rashi-45-24"></sup></p><p>Die Brüder kamen zu Jaakow zurück:</p><p class="verse" dir="rtl" lang="he">ויגדו לו לאמר עוד יוסף חי</p><p>„Und sie erzählten ihm: Josef lebt noch!“<sup data-src="gen-45-26"></sup> Das volle Wort ist <span class="he">ויגידו</span>, aber die Tora schreibt es kürzer.</p>`,
      steps: [
        {
          q: 'Wie viel ergeben die Wörter <span class="he">אלהם אל תרגזו</span> — „zu ihnen: streitet nicht“?',
          hint: 'אלהם = 1 + 30 + 5 + 40; אל = 1 + 30; תרגזו = 400 + 200 + 3 + 7 + 6.',
        },
        {
          q: 'Welche Wörter ergeben diese Zahl — und erklären, worüber man unterwegs nicht sprechen soll?',
          opts: ['„das heißt: sprecht nicht über Halacha“', '„streitet nicht miteinander“', '„trödelt nicht unterwegs“', '„kommt schnell zurück“'],
        },
        {
          q: 'Welcher Buchstabe fehlt im Wort <span class="he">ויגדו</span> in der Tora? Tippe ihn im vollen Wort <span class="he">ויגידו</span> an.',
          hint: 'Vergleiche Buchstabe für Buchstabe: ו־י־ג־…',
        },
        {
          q: 'Wie viel ist dieser Buchstabe wert? So viele Brüder verhängten einen Bann: niemandem vom Verkauf Josefs zu erzählen.',
          hint: 'Es ist der Buchstabe Jud.',
        },
      ],
      reveal: {
        h: 'Zuerst — den Bann aufheben',
        p: '„Alehem al tirgesu“ = 723 = „sehu al tedaberu bahalacha“, „das heißt: sprecht nicht über Halacha“. Und in „wajagidu“ fehlt ein י, 10: Die Brüder erzählten dem Vater nichts von Josef, bis sie den Bann aufgehoben hatten, den sie zu zehnt verhängt hatten.',
      },
      lessons: [
        {
          h: 'Worüber man unterwegs nicht spricht',
          b: `<p><span class="he">אלהם</span> = 76, <span class="he">אל</span> = 31, <span class="he">תרגזו</span> = 616; zusammen 723 = <span class="he">זהו אל תדברו בהלכה</span>.<sup data-src="bht-45-24-1"></sup><sup data-src="bht-45-24-2"></sup><sup data-src="rashi-45-24"></sup></p><p>In der Tora ist das Wort kurz geschrieben — <span class="he">אלהם</span>, und damit stimmen die Zahlen (in der Ausgabe des Kommentars steht <span class="he">אליהם</span>; wir haben es nach der Tora berichtigt). Eine andere Erklärung des Baal HaTurim: Sagt nicht „unser Bruder ist groß im Land“ und tut unterwegs niemandem Unrecht — geht nicht über ein besätes Feld.</p><p class="expl"><b>Erklärung.</b> Über Halacha zu streiten ist gut, aber unterwegs lenkt es vom Weg ab. Und die Macht des Bruders ist kein Grund, anderen Unrecht zu tun.</p>`,
        },
        {
          h: 'Zehn hoben den Bann auf',
          b: `<p>Das volle Wort ist <span class="he">ויגידו</span>, in der Tora — <span class="he">ויגדו</span>: kein <span class="he">י</span> = 10.<sup data-src="bht-45-26"></sup> Zehn Brüder verkauften Josef und verpflichteten sich gemeinsam zum Schweigen.</p><p class="expl"><b>Erklärung.</b> Was zehn gemeinsam beschlossen hatten, konnten nur alle zusammen aufheben. Zuerst — das Alte in Ordnung bringen, und erst dann — die gute Nachricht.</p>`,
        },
        {
          h: 'Nicht arm an Tora werden',
          b: `<p>Josef ruft seinen Vater: „Ich werde dich versorgen… damit du nicht verarmst“ (Bereschit 45,11). Dieselben Wörter stehen in Mischle: „Liebe nicht den Schlaf, damit du nicht verarmst“ (Mischle 20,13).<sup data-src="bht-45-11"></sup></p><p class="expl"><b>Erklärung.</b> Der Baal HaTurim liest: „damit du nicht arm an Tora wirst“. In der Hungersnot könnte Jaakow nicht lernen — darum ist es besser, nach Ägypten hinabzuziehen. Man sorgt für Brot, damit Zeit für die Tora bleibt.</p>`,
        },
      ],
      reflection: 'Die Brüder hoben zuerst den Bann auf — und erst dann erzählten sie dem Vater die gute Nachricht. Gibt es etwas Altes, das ich in Ordnung bringen muss, bevor ich weitergehe?',
      takeaways: [
        'אלהם אל תרגזו = 723 = זהו אל תדברו בהלכה: unterwegs — kein Streit über Halacha.',
        'ויגדו ohne י (10): Sie erzählten es dem Vater erst, als sie den Bann der zehn aufgehoben hatten.',
        '„Damit du nicht verarmst“ — an Tora: In der Hungersnot könnte Jaakow nicht lernen.',
      ],
    },
    {
      title: 'Wagen — ein Zeichen für den Vater',
      cond: `<p>Jaakow glaubte seinen Söhnen nicht, dass Josef lebt. Doch dann:</p><p class="verse" dir="rtl" lang="he">וירא את העגלות אשר שלח יוסף לשאת אתו ותחי רוח יעקב אביהם</p><p>„Und er sah die Wagen, die Josef geschickt hatte, um ihn zu tragen — und der Geist Jaakows, ihres Vaters, lebte auf.“<sup data-src="gen-45-26"></sup></p><p>Warum gerade Wagen? Raschi erklärt: Josef schickte ein Zeichen — das, was er mit seinem Vater gelernt hatte, als sie sich trennten: das Gesetz von der <b>„egla arufa“</b>, dem Kalb, das man bringt, wenn auf dem Feld ein Erschlagener gefunden wird und der Täter unbekannt ist (Dewarim 21). „Egla“ — „Kalb“, „agala“ — „Wagen“: dieselben Buchstaben.<sup data-src="rashi-45-27"></sup></p><p>Das Wort „Wagen“ kommt im Abschnitt noch öfter vor: <span class="he">עגלות לטפכם</span> (45,19), <span class="he">ויתן להם יוסף עגלות</span> (45,21)<sup data-src="gen-45-19"></sup>, <span class="he">וירא את העגלות</span> (45,27) und <span class="he">בעגלות אשר שלח פרעה</span> (46,5).<sup data-src="gen-46-5"></sup></p>`,
      steps: [
        {
          q: 'Wie oft steht das Wort „Wagen“ — <span class="he">עגלות</span> — im Abschnitt?',
          hint: 'Zähle die Verse 45,19, 45,21, 45,27, 46,5.',
        },
        {
          q: 'Wie viel ergeben die Wörter <span class="he">וירא את העגלות</span> — „und er sah die Wagen“?',
          hint: 'וירא = 6 + 10 + 200 + 1; את = 1 + 400; העגלות = 5 + 70 + 3 + 30 + 6 + 400.',
        },
        {
          q: 'Welche Wörter ergeben diese Zahl — und sagen, was Jaakow verstand?',
          opts: ['„sieh — im Gesetz von der egla arufa“', '„sieh: Josef lebt“', '„sieh — Josefs Kleider“', '„denk an deinen Vater“'],
        },
      ],
      reveal: {
        h: 'Ein Zeichen aus der Vergangenheit',
        p: '„Wagen“ — viermal, so wie „egla arufa“ viermal im Abschnitt Schoftim steht. Und „wajar et haagalot“ = 1132 = „re behilchat egla arufa“, „sieh — im Gesetz von der egla arufa“: Jaakow sah die Wagen und verstand — dieses Zeichen konnte nur Josef geben.',
      },
      lessons: [
        {
          h: 'Vier und vier',
          b: `<p>Viermal „agalot“ — Wagen — in unserem Abschnitt, und viermal „egla arufa“ im Abschnitt Schoftim: Josef trennte sich von seinem Vater, als sie dieses Gesetz lernten.<sup data-src="bht-45-27"></sup><sup data-src="rashi-45-27"></sup></p><p class="expl"><b>Erklärung.</b> Als Jaakow Josef zu seinen Brüdern schickte, begleitete er ihn ein Stück — und das Gesetz von der egla arufa handelt genau davon, dass die Ältesten einer Stadt für einen Reisenden verantwortlich sind, den sie nicht begleitet haben (Dewarim 21,7). Die letzte Lehre seines Vaters blieb zweiundzwanzig Jahre lang bei Josef.</p>`,
        },
        {
          h: 'Wagen = das Gesetz vom Kalb',
          b: `<p><span class="he">וירא</span> = 217, <span class="he">את</span> = 401, <span class="he">העגלות</span> = 514; zusammen 1132 = <span class="he">ראה בהלכת עגלה ערופה</span>.<sup data-src="bht-45-27"></sup></p><p class="expl"><b>Erklärung.</b> Jaakow glaubte nicht den Worten — aber er glaubte einem Zeichen aus der Tora, die sie gemeinsam gelernt hatten. Und da „lebte der Geist Jaakows auf“: Josef war derselbe Sohn geblieben, der sich an die Lehren seines Vaters erinnert — sogar in Ägypten.</p>`,
        },
      ],
      reflection: 'Josef erinnerte sich zweiundzwanzig Jahre lang an die letzte Lehre seines Vaters. Welche Lehre oder welches Wort meiner Eltern und Lehrer will ich immer im Gedächtnis behalten?',
      takeaways: [
        'עגלות — viermal im Abschnitt, so wie „egla arufa“ viermal im Abschnitt Schoftim.',
        'וירא את העגלות = 1132 = ראה בהלכת עגלה ערופה: das Zeichen — eine Lehre, die Vater und Sohn gelernt hatten.',
      ],
    },
    {
      title: 'Goschen und fünf Generationen',
      cond: `<p>In der Nacht, auf dem Weg nach Ägypten, spricht G-tt zu Jaakow:</p><p class="verse" dir="rtl" lang="he">אנכי ארד עמך מצרימה ואנכי אעלך גם עלה</p><p>„Ich ziehe mit dir hinab nach Ägypten, und Ich bringe dich hinauf, ja hinauf.“<sup data-src="gen-46-2"></sup> Das Wort <span class="he">עלה</span> ist hier mit einem <span class="he">ה</span> am Ende geschrieben.</p><p>Der Baal HaTurim sieht auch im ersten Vers dieses Gesichts einen Hinweis — „zu Israel in den Gesichten der Nacht“: Auf den Buchstaben <span class="he">ש</span> im Wort <span class="he">לישראל</span> schreibt man sieben Krönchen, Tagin — „denn siebenmal fällt der Gerechte und steht wieder auf“ (Mischle 24,16). Sieben Nöte kamen über Jaakow: Esaw, Lawan, der Engel, Dina, Josef, Schimon, Binjamin.</p><p>Und Pharao sagt zu Josef:</p><p class="verse" dir="rtl" lang="he">במיטב הארץ הושב את אביך ואת אחיך</p><p>„Im Besten des Landes lass deinen Vater und deine Brüder wohnen.“<sup data-src="gen-47-6"></sup></p>`,
      steps: [
        {
          q: 'Wie viel ergeben die Wörter <span class="he">במיטב הארץ</span> — „im Besten des Landes“?',
          hint: 'במיטב = 2 + 40 + 10 + 9 + 2; הארץ = 5 + 1 + 200 + 90.',
        },
        {
          q: 'Welcher Ort ergibt diese Zahl — wo wohnte Jaakows Familie?',
          opts: ['Goschen', 'Mizrajim — Ägypten', 'Ramses', 'Kenaan'],
        },
        {
          q: 'Wie viel ist der Buchstabe <span class="he">ה</span> im Wort <span class="he">עלה</span> wert? Nach so vielen Generationen wird G-tt die Familie aus Ägypten „hinaufbringen“.',
          hint: 'Es ist der Buchstabe He.',
        },
        {
          q: 'Wie viele Nöte kamen über Jaakow — so viele Krönchen trägt der Buchstabe ש?',
          hint: 'Zähle: Esaw, Lawan, der Engel…',
        },
      ],
      reveal: {
        h: 'Ich bringe dich hinauf — nach fünf Generationen',
        p: '„Bemeitaw haarez“ = 359 = „Goschen“: Das Beste Ägyptens ist Goschen. „Gam alo“ ist mit ה geschrieben, 5: G-tt wird die Familie nach fünf Generationen hinaufbringen — Jaakow, Levi, Kehat, Amram, Mosche. Und die sieben Krönchen auf dem ש — sieben Nöte, aus denen Jaakow gerettet wurde: „Siebenmal fällt der Gerechte und steht wieder auf.“',
      },
      lessons: [
        {
          h: 'Der beste Ort — Goschen',
          b: `<p><span class="he">במיטב</span> = 63, <span class="he">הארץ</span> = 296; zusammen 359 = <span class="he">גושן</span>.<sup data-src="bht-47-6-1"></sup> Und genau das sagt die Tora weiter: „sie sollen im Land Goschen wohnen“.</p><p class="expl"><b>Erklärung.</b> In Goschen lebte die Familie für sich, zwischen den Weiden — und bewahrte ihren Weg in einem fremden Land.</p>`,
        },
        {
          h: 'Fünf Generationen',
          b: `<p><span class="he">גם עלה</span> — mit <span class="he">ה</span> = 5: Jaakow, Levi, Kehat, Amram, Mosche.<sup data-src="bht-46-4-1"></sup> Der fünfte wird Mosche sein — er führt das Volk aus Ägypten.</p><p class="expl"><b>Erklärung.</b> Noch bevor das Exil in Ägypten begann, erfuhr Jaakow, dass es enden wird. G-tt zieht mit dem Volk hinab — und verspricht, es hinaufzubringen.</p>`,
        },
        {
          h: 'Siebenmal fällt er und steht auf',
          b: `<p>Sieben Krönchen auf dem <span class="he">ש</span> im Wort <span class="he">לישראל</span> — sieben Nöte: Esaw, Lawan, der Engel, Dina, Josef, Schimon, Binjamin.<sup data-src="bht-46-2"></sup></p><p class="expl"><b>Erklärung.</b> Und gerade jetzt, auf dem Weg zu Josef, nennt G-tt ihn „Israel“: einen Menschen, der durch alle Nöte ging und wieder aufstand.</p>`,
        },
        {
          h: 'Einer — und viele',
          b: `<p>„Und die Söhne Dans — Chuschim“: Dan hatte einen Sohn, und aus ihm kamen viele — wie ein Schilfrohr, unten ein Halm und oben viele.<sup data-src="bht-46-23"></sup> Und Jaakow wurde „unvollständig“ vor Pharao gestellt — <span class="he">ויעמדהו</span> fehlt ein Buchstabe: Er war alt, und man stützte ihn.<sup data-src="bht-47-7"></sup></p><p class="expl"><b>Erklärung.</b> Jaakows Familie kam klein nach Ägypten — siebzig Seelen —, aber aus ihr wird ein ganzes Volk. Und Jaakow selbst steht mit der Hilfe seiner Söhne vor Pharao: Eine Familie stützt ihre Alten.</p>`,
        },
      ],
      reflection: 'Jaakow ging durch sieben Nöte — und stand jedes Mal wieder auf. Welche Schwierigkeit habe ich schon überwunden — und was hat mir geholfen aufzustehen?',
      takeaways: [
        'במיטב הארץ = 359 = גושן: das Beste Ägyptens ist Goschen.',
        'גם עלה mit ה (5): nach fünf Generationen — Mosche führt das Volk hinaus.',
        'Sieben Krönchen auf dem ש — Jaakows sieben Nöte: „Siebenmal fällt der Gerechte und steht wieder auf.“',
      ],
    },
  ],
  memo: {
    intro:
      'Zwölf Kommentare des Baal HaTurim zum Abschnitt Wajigasch — zwölf Kartenpaare. Jedes Bild erzählt von einem Kommentar, und sein Paar sind die Worte der Tora, über die er spricht.',
    items: [
      {
        title: 'Ich bin dir gleich',
        caption: 'Zwei Kronen nebeneinander',
        verse: '„da trat Jehuda zu ihm hin“',
        quote: '„Da trat Jehuda zu ihm hin“ — die letzten Buchstaben: „gleich“.',
        explain: 'Die letzten Buchstaben der Wörter ויגש אליו יהודה — ש, ו, ה — ergeben שוה, „gleich“. Jehuda sagte zu Josef: So wie du ein König bist, so bin auch ich ein König.',
        moral: 'Wenn du für einen Bruder eintrittst, sprich mutig.',
      },
      {
        title: 'Die Lehre der Alten',
        caption: 'Eine Schriftrolle',
        verse: '„und ein kleines Kind seines Alters“',
        quote: '„Kind seines Alters“ — er gab ihm alles weiter, was er von Schem und Ewer gelernt hatte.',
        explain: 'Das Wort „Alter“ ist ohne einen Buchstaben geschrieben. Der Baal HaTurim erklärt: Jaakow gab Binjamin alles weiter, was er selbst von den Alten gelernt hatte — von Schem und Ewer.',
        moral: 'Die Lehre geht von Generation zu Generation.',
      },
      {
        title: 'Kuh und Kalb',
        caption: 'Eine Kuh folgt ihrem Kalb',
        verse: '„und ihr bringt mein graues Haar hinab“',
        quote: '„Und ihr bringt hinab“ — die Kuh geht dorthin, wohin man ihr Kalb gebracht hat.',
        explain: 'Eine Kuh will nicht gehen — aber wenn ihr Kalb vorne ist, geht sie von selbst. So auch Jaakow: Er wollte nicht nach Ägypten, doch als er hörte, dass Josef dort war, ging er sofort.',
        moral: 'Liebe ist stärker als Angst.',
      },
      {
        title: 'Nicht arm an Tora',
        caption: 'Ein offenes Buch und Brot',
        verse: '„damit du und dein Haus nicht verarmen“',
        quote: '„Damit du nicht verarmst“ — an Tora: In der Hungersnot kann man nicht lernen.',
        explain: 'Diese Wörter stehen auch in Mischle: „Liebe nicht den Schlaf, damit du nicht verarmst.“ Josef sagte zu seinem Vater: Komm hierher, damit du nicht arm an Tora wirst — in der Hungersnot kannst du nicht lernen.',
        moral: 'Brot ist dafür da, dass Zeit zum Lernen bleibt.',
      },
      {
        title: 'Kein Streit unterwegs',
        caption: 'Ein Weg in die Ferne',
        verse: '„und er sagte zu ihnen: streitet nicht unterwegs“',
        quote: '„Zu ihnen: streitet nicht“ — in Gematria „das heißt: sprecht nicht über Halacha“.',
        explain: 'אלהם אל תרגזו = 76 + 31 + 616 = 723, und זהו אל תדברו בהלכה = 723. Unterwegs denk an den Weg — ein Streit über Halacha kann dich vom Weg abbringen.',
        moral: 'Alles hat seine Zeit und seinen Ort.',
      },
      {
        title: 'Zehn hoben den Bann auf',
        caption: 'Zehn Männer stehen in einer Reihe',
        verse: '„und sie erzählten ihm: Josef lebt noch“',
        quote: '„Und sie erzählten“ — ohne י: erst als sie den Bann der zehn aufgehoben hatten.',
        explain: 'Im Wort ויגדו fehlt der Buchstabe י — und י = 10. Zehn Brüder verpflichteten sich gemeinsam, über den Verkauf Josefs zu schweigen — und erzählten es dem Vater erst, als alle zusammen den Bann aufhoben.',
        moral: 'Erst das Alte in Ordnung bringen — dann freuen.',
      },
      {
        title: 'Wagen',
        caption: 'Ein Wagen auf dem Weg',
        verse: '„und er sah die Wagen, die Josef geschickt hatte“',
        quote: '„Und er sah die Wagen“ — in Gematria „sieh — im Gesetz von der egla arufa“.',
        explain: 'וירא את העגלות = 217 + 401 + 514 = 1132, und ראה בהלכת עגלה ערופה = 1132. Josef erinnerte seinen Vater daran, was sie beim Abschied gemeinsam gelernt hatten — und Jaakow verstand: Er ist es wirklich.',
        moral: 'Die Lehre des Vaters bleibt ein Leben lang.',
      },
      {
        title: 'Sieben Krönchen',
        caption: 'Eine Krone mit sieben Zacken',
        verse: '„zu Israel in den Gesichten der Nacht“',
        quote: 'Sieben Krönchen auf dem ש — „siebenmal fällt der Gerechte und steht wieder auf“.',
        explain: 'Auf dem Buchstaben ש im Wort לישראל stehen sieben Krönchen: Jaakows sieben Nöte — Esaw, Lawan, der Engel, Dina, Josef, Schimon, Binjamin. Aus allen wurde er gerettet.',
        moral: 'Wenn du fällst — steh auf.',
      },
      {
        title: 'Ich bringe dich hinauf',
        caption: 'Eine Leiter mit fünf Sprossen',
        verse: '„und Ich bringe dich hinauf, ja hinauf“',
        quote: '„Gam alo“ — mit ה: nach fünf Generationen.',
        explain: 'Das Wort עלה ist mit ה geschrieben, und ה = 5: Jaakow, Levi, Kehat, Amram, Mosche. Der fünfte — Mosche — führt das Volk aus Ägypten.',
        note: 'Fünf — so viele Generationen bis zum Auszug.',
        moral: 'Schon am Anfang eines schweren Weges gibt es das Versprechen seines Endes.',
      },
      {
        title: 'Das Schilfrohr',
        caption: 'Ein Schilfrohr, oben verzweigt',
        verse: '„und die Söhne Dans — Chuschim“',
        quote: '„Chuschim“ — wie ein Schilfrohr: aus einem Sohn viele.',
        explain: 'Dan hatte einen Sohn, und aus ihm wurde ein ganzer Stamm — wie ein Schilfrohr: unten ein Halm, oben viele.',
        moral: 'Aus Kleinem wächst Großes.',
      },
      {
        title: 'Goschen',
        caption: 'Eine Weide am Fluss',
        verse: '„im Besten des Landes lass deinen Vater wohnen“',
        quote: '„Im Besten des Landes“ — in Gematria „Goschen“.',
        explain: 'במיטב הארץ = 63 + 296 = 359, und גושן = 359. Das Beste Ägyptens für Jaakows Familie ist Goschen.',
        moral: 'Der beste Ort ist dort, wo man nach der Tora leben kann.',
      },
      {
        title: 'Gestützt',
        caption: 'Söhne stützen einen alten Mann',
        verse: '„und er stellte ihn vor Pharao“',
        quote: '„Und er stellte ihn“ — unvollständig: Jaakow wurde gestützt.',
        explain: 'Das Wort ויעמדהו ist ohne einen Buchstaben geschrieben. Jaakow war alt, und damit er vor Pharao stehen konnte, stützten ihn seine Söhne.',
        moral: 'Stütze die Älteren.',
      },
    ],
  },
  daily: {
    intro:
      'Der Abschnitt Wajigasch für jeden Tag: zwei Kommentare des Baal HaTurim am Tag — von Sonntag bis Freitag. Der Vers, die Worte des Baal HaTurim auf Hebräisch mit Übersetzung und eine Erklärung — etwa fünf Minuten.',
    items: [
      {
        h: 'Als Gleicher hingetreten',
        b: '<p><b>Kommentar 1 · Gematria</b></p><p><span class="he">ויגש אליו יהודה</span> = 396<br>„und Jehuda trat zu ihm hin“</p><p><span class="he">זהו להלחם עם יוסף</span> = 397<br>„das heißt — um mit Josef zu kämpfen“</p><p>Der Unterschied von eins ist der Kolel: 396 + 1 = 397.</p><p class="expl"><b>Erklärung.</b> Jehuda trat hin, bereit, für seinen Bruder zu kämpfen.</p><p><b>Kommentar 2 · letzte Buchstaben</b></p><p>Die letzten Buchstaben der Wörter <span class="he">ויגש אליו יהודה</span> ergeben das Wort <span class="he">שוה</span> — „gleich“: „So wie du ein König bist, so bin auch ich ein König.“</p><p class="expl"><b>Erklärung.</b> Wer für seinen Bruder verantwortlich ist, spricht mit dem Herrscher wie ein Gleicher.</p>',
      },
      {
        h: 'Das Kind seines Alters',
        b: '<p><b>„Alter“</b></p><p>„Alter“ ist ohne einen Buchstaben geschrieben: Jaakow gab Binjamin alles weiter, was er von Schem und Ewer gelernt hatte.</p><p class="expl"><b>Erklärung.</b> Die Lehre der Väter geht an die Kinder.</p><p><b>„Und er blieb übrig“</b></p><p>„Und er blieb übrig“ — wie „und Jaakow blieb allein“ (Bereschit 32,25): Dort war ein Kampf — und hier ist Jehuda bereit zu kämpfen.</p><p class="expl"><b>Erklärung.</b> Für das, was die Väter weitergegeben haben, lohnt es sich zu kämpfen.</p>',
      },
      {
        h: 'Kuh und Kalb',
        b: '<p>„Und ihr bringt hinab“ — und auch „und bringt meinen Vater hierher hinab“ (Bereschit 45,13). Eine Kuh will nicht gehen, aber sie folgt ihrem Kalb.</p><p class="expl"><b>Erklärung.</b> Jaakow wollte nicht nach Ägypten — aber er ging, als er hörte, dass Josef dort war.</p>',
      },
      {
        h: 'Nicht arm an Tora',
        b: '<p>„Damit du nicht verarmst“ — und „liebe nicht den Schlaf, damit du nicht verarmst“ (Mischle 20,13). Wer im Lehrhaus schläft, dessen Tora wird zu Lumpen (Mischle 23,21).</p><p class="expl"><b>Erklärung.</b> Josef ruft seinen Vater nach Ägypten, damit er in der Hungersnot Zeit zum Lernen hat.</p>',
      },
      {
        h: 'Streitet nicht unterwegs',
        b: '<p><b>Kommentar 1 · unterwegs</b></p><p>Tut unterwegs niemandem Unrecht, geht nicht über ein besätes Feld.</p><p class="expl"><b>Erklärung.</b> Die Macht des Bruders ist kein Grund, anderen Unrecht zu tun.</p><p><b>Kommentar 2 · Gematria</b></p><p><span class="he">אלהם אל תרגזו</span> = 723<br>„streitet nicht unterwegs“</p><p><span class="he">זהו אל תדברו בהלכה</span> = 723<br>„das heißt — streitet nicht über die Halacha“</p><p class="expl"><b>Erklärung.</b> Unterwegs streitet man nicht über die Halacha — damit man sich nicht verirrt.</p>',
      },
      {
        h: 'Zehn hoben den Bann auf',
        b: '<p><span class="he">ויגדו</span> ohne <span class="he">י</span> = 10: Die Brüder erzählten dem Vater nicht, dass Josef lebt, bis sie den Bann der zehn aufgehoben hatten.</p><p class="expl"><b>Erklärung.</b> Zuerst — das Alte in Ordnung bringen, dann — die gute Nachricht.</p>',
      },
      {
        h: 'Wagen',
        b: '<p>„Wagen“ — viermal im Abschnitt, wie „egla arufa“ im Abschnitt Schoftim. <span class="he">וירא את העגלות</span> = 1132 = <span class="he">ראה בהלכת עגלה ערופה</span>.</p><p class="expl"><b>Erklärung.</b> Ein Zeichen aus der Tora, die sie gemeinsam gelernt hatten, ließ Jaakows Geist aufleben.</p>',
      },
      {
        h: 'Sieben Krönchen',
        b: '<p>Sieben Krönchen auf dem <span class="he">ש</span> von <span class="he">לישראל</span>: „Siebenmal fällt der Gerechte und steht wieder auf“ (Mischle 24,16) — Esaw, Lawan, der Engel, Dina, Josef, Schimon, Binjamin.</p><p class="expl"><b>Erklärung.</b> Jaakow ging durch sieben Nöte — und stand auf.</p>',
      },
      {
        h: 'Nach fünf Generationen',
        b: '<p><span class="he">גם עלה</span> ist mit <span class="he">ה</span> = 5 geschrieben: Jaakow, Levi, Kehat, Amram, Mosche.</p><p class="expl"><b>Erklärung.</b> Noch vor dem Exil erfuhr Jaakow, dass seine Nachkommen aus Ägypten geführt werden.</p>',
      },
      {
        h: 'Wie ein Schilfrohr',
        b: '<p>„Chuschim“ — und „wir aber ziehen gerüstet [chuschim]“ (Bamidbar 32,17). Dans Söhne sind wie ein Schilfrohr: unten ein Halm, oben viele. Und Kämpfer halten einander fest, damit der Feind sie nicht trennt.</p><p class="expl"><b>Erklärung.</b> Aus einem Menschen wächst ein ganzer Stamm — wenn alle zusammenhalten.</p>',
      },
      {
        h: 'Goschen',
        b: '<p><span class="he">במיטב הארץ</span> = 63 + 296 = 359 = <span class="he">גושן</span>.</p><p class="expl"><b>Erklärung.</b> Das Beste Ägyptens wurde das Zuhause von Jaakows Familie.</p>',
      },
      {
        h: 'Gestützt',
        b: '<p><span class="he">ויעמדהו</span> — ohne einen Buchstaben, so wie „und er stellte ihn vor Elasar, den Kohen“ (Bamidbar 27,22): Jaakow wurde gestützt, weil er alt war, und Jehoschua, weil er sich schämte, in Mosches Gegenwart Anführer zu werden.</p><p class="expl"><b>Erklärung.</b> Wer mit Stütze steht, steht fester.</p>',
      },
    ],
  },
  final: {
    title: 'Die Familie wieder zusammen',
    allSolved:
      'Alle vier Rätsel sind gelöst. Jehuda trat als Gleicher vor Josef, bereit, für seinen Bruder zu kämpfen. Josef sagte seinen Brüdern, sie sollen unterwegs nicht streiten — und sie erzählten dem Vater erst von ihm, als sie den Bann der zehn aufgehoben hatten. Die Wagen erinnerten Jaakow an das Gesetz von der egla arufa, das er mit seinem Sohn gelernt hatte — und sein Geist lebte auf. Die Familie wohnte in Goschen, dem Besten Ägyptens, mit einem Versprechen: Nach fünf Generationen wird G-tt sie hinaufbringen.',
  },
  audience: 'Gematria mehrerer Wörter, der Kolel, letzte Buchstaben von Wörtern, ein „fehlender Buchstabe“ und Zählen; Josefs Begegnung mit seinen Brüdern und mit Jaakow.',
  practice:
    'Versöhne dich diese Woche mit jemandem, mit dem du lange nicht gesprochen hast — oder hilf zwei Menschen, sich zu versöhnen. Fang klein an: mit einem guten Wort.',
  highlight: '„Wajar et haagalot“ — „und er sah die Wagen“ — ist gleich „sieh — im Gesetz von der egla arufa“: ein Zeichen aus der Tora, die Vater und Sohn gelernt hatten.',
  share: ({ score, max, time, grid, allSolved, site }) => `🛒 Welches Zeichen schickte Josef seinem Vater? Die Antwort steckt in der Gematria von „und er sah die Wagen“.

Ich spiele ein Gematria-Spiel zum Kommentar des Baal HaTurim zum Abschnitt Wajigasch. ${allSolved ? 'Alle vier Rätsel gelöst:' : 'Mein Weg bisher:'}

✦ ${score} von ${max} Punkten · ⏱ ${time}
${grid}

Vier Rätsel: Wie trat Jehuda vor Josef, worüber spricht man unterwegs nicht, was bedeuten die Wagen — und wo wohnte Jaakows Familie? Schaffst du es besser?
Spiel mit 👉 ${site}`,
  source:
    'Nach dem Kommentar des Baal HaTurim (Rabbi Jaakow ben Ascher, 14. Jh.) zum Abschnitt Wajigasch (Bereschit 44,18–47,27), Kurzfassung („Kizur Baal HaTurim“). Hebräischer Text — Sefaria; Übersetzung — Projekt Niflaot.',
};

export default de;
