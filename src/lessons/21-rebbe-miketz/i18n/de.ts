import type { LessonText } from '../../types';

const de: LessonText = {
  title: 'Eine Frage an Raschi: „nur das Gebet fehlt“',
  hero: {
    heading:
      'Jaakow schickt seine Söhne nach Ägypten, und Raschi erklärt seine Worte: „<i>Jetzt fehlt euch nichts mehr außer dem Gebet</i>.“ Ist das Gebet nicht die Hauptsache?',
    author: 'nach einer Rede des Lubawitscher Rebben · Likkutej Sichot, Bd. 25, Mikez 2',
    intro:
      'Der Abschnitt Mikez wird fast immer in den Tagen von Chanukka gelesen. Jaakow lässt seine Söhne zum Herrscher von Ägypten ziehen und sagt ihnen, sie sollen ein Geschenk, doppeltes Geld und Binjamin mitnehmen — und fügt dann Worte hinzu, die Raschi so erklärt, als wäre das Gebet nur noch das Letzte, was übrig bleibt. Ermittle zusammen mit dem Rebben: Warum heißt das Gebet „das, was noch fehlt“? Warum spricht Jaakow nicht in der Sprache des Gebets, sondern in der Sprache des Segens? Und warum betet er selbst und nicht die Söhne?',
  },
  summary:
    'Jaakow sagt den Söhnen, sie sollen ein Geschenk, doppeltes Geld und Binjamin mitnehmen, und schließt: „Und G-tt, der Allmächtige, gebe euch Erbarmen vor dem Mann.“ Raschi erklärt: „Jetzt fehlt euch nichts mehr außer dem Gebet — ich bete für euch.“ Aber das Gebet ist die Hauptsache und nicht das, was „übrig bleibt“; und warum steht es in der Sprache des Segens? Der Rebbe antwortet: Dem Vater schilderten die Söhne das Geschehene nicht als Unglück, sondern als etwas ganz Natürliches (von ihrer Schuld konnten sie ihm nichts sagen). Jaakow sagt ihnen: „Wenn es so ist — tut das Natürliche; aber auch nach eurer Sicht fehlt euch noch das Gebet.“ Er betet selbst: Ihr Gebet wäre ohne das Gefühl der Not nicht das Gebet, das „zuerst angenommen wird“. Die Lehre fürs Leben: in jeder Lage beten — auch wenn es scheint, dass nichts fehlt; dann zeigt sich auch im Natürlichen ein Wunder.',
  glossary: {},
  riddles: [
    {
      title: 'Eine Frage an Raschi',
      cond: `<p>Jaakow willigt endlich ein, seine Söhne zusammen mit Binjamin nach Ägypten zu schicken. Er sagt ihnen, sie sollen ein Geschenk, doppeltes Geld und ihren Bruder mitnehmen, und schließt mit den Worten:</p><p class="verse" dir="rtl" lang="he">וא-ל ש-די יתן לכם רחמים לפני האיש ושלח לכם את אחיכם אחר ואת בנימין ואני כאשר שכלתי שכלתי</p><p>„Und G-tt, der Allmächtige, gebe euch Erbarmen vor dem Mann, dass er euch euren anderen Bruder und Binjamin freilässt. Und ich — wenn ich Kinder verlieren muss, dann verliere ich sie.“<sup data-src="gen-43-12"></sup></p><p>Raschi erklärt den Anfang dieses Verses so, dass sich jedem Leser eine Frage stellt.<sup data-src="rashi-43-14"></sup> Welche?</p>`,
      steps: [
        {
          q: 'Wer sagt: „Und G-tt, der Allmächtige, gebe euch Erbarmen“?',
          hint: 'Diese Worte fallen, als die Söhne nach Ägypten aufbrechen.',
          opts: ['„Jaakow zu seinen Söhnen“', '„Josef zu seinen Brüdern“', '„Jehuda zu Jaakow“', '„Reuwen zu Jaakow“'],
        },
        {
          q: 'Was sollen die Söhne außer Binjamin mitnehmen?',
          hint: 'Ein Geschenk für den Herrscher — und Geld für das Getreide.',
          opts: ['„ein Geschenk und doppeltes Geld“', '„Schafe und Rinder“', '„Brot und Wasser“', '„nur Gold“'],
        },
        {
          q: 'Was fehlt den Söhnen nach Raschi als Einziges noch?',
          hint: 'Jaakow sagt: „Ich bete für euch.“',
          opts: ['„das Gebet“', '„das Geschenk“', '„das Geld“', '„Binjamin“'],
        },
        {
          q: 'Was erscheint an Raschis „es fehlt nichts außer dem Gebet“ merkwürdig?',
          hint: 'Was ist im Leben eines Menschen die Hauptsache und was nur ein Zusatz?',
          opts: ['„Das Gebet ist die Hauptsache, nicht das, was übrig bleibt“', '„Das Geschenk reicht“', '„Binjamin muss nicht mitgehen“', '„Beten ist verboten“'],
        },
        {
          q: 'Welcher Kommentator erklärt Raschi anders als „nur noch beten“?',
          hint: 'Rabbi Schlomo Luria, der Maharschal.',
          opts: ['„der Maharschal“', '„Onkelos“', '„der Rambam“', '„der Sohar“'],
        },
        {
          q: 'Welches Wort Raschis spricht gegen diese Erklärung?',
          hint: 'Es bedeutet „von jetzt an“, „nach allem Gesagten“.',
          opts: ['„meata — jetzt“', '„tefila — Gebet“', '„klum — nichts“', '„alejchem — für euch“'],
        },
      ],
      reveal: {
        h: 'Jetzt — nur das Gebet?',
        p: 'Raschi erklärt die Worte „Und G-tt, der Allmächtige, gebe euch Erbarmen“: „Jetzt fehlt euch nichts mehr außer dem Gebet — ich bete für euch.“<sup data-src="rashi-43-14"></sup> Man könnte es so verstehen: Jaakow hat den Söhnen schon alles gesagt, was zu tun ist, und nur das Gebet bleibt. Aber es entstehen zwei Fragen. Erstens: Das Gebet ist die Hauptsache und kein Zusatz zum Übrigen. Zweitens: Warum spricht Jaakow in der Sprache des Segens und nicht des Gebets? Der Maharschal erklärt Raschi anders — doch seine Erklärung passt nicht zum Wort „jetzt“. Die Antwort des Rebben steht in den nächsten Rätseln.',
      },
      lessons: [
        {
          h: 'Was Jaakow auftrug',
          b: `<p>Als Jaakow einwilligte, Binjamin ziehen zu lassen, sagte er den Söhnen, sie sollen „von den besten Früchten des Landes“ dem Mann als Geschenk mitnehmen — ein wenig Balsam, Honig, Gewürze, Harz, Pistazien und Mandeln. Sie sollen doppeltes Geld nehmen, das in ihren Säcken gefundene Geld zurückbringen und ihren Bruder mitnehmen.<sup data-src="gen-43-11"></sup></p><p>So sorgte Jaakow für alles, was „auf natürlichem Weg“ getan werden kann, um den Herrscher Ägyptens günstig zu stimmen. Erst danach sagt er: „Und G-tt, der Allmächtige, gebe euch Erbarmen vor dem Mann.“</p>`,
        },
        {
          h: 'Raschis Worte',
          b: `<p>Raschi hält bei den Worten „Und G-tt, der Allmächtige“ inne. Er erklärt: „Jetzt fehlt euch nichts mehr außer dem Gebet — ich bete für euch.“ Erst danach erklärt er den Namen selbst: „der Allmächtige“ — Der genug Erbarmen hat und genug Macht, es zu schenken.<sup data-src="rashi-43-14"></sup></p><p>Raschis Hauptgedanke also: „Jetzt“ — nach allen Vorbereitungen — bleibt nur das Gebet, und Jaakow betet für seine Söhne.</p>`,
        },
        {
          h: 'Was hier schwer zu verstehen ist',
          b: `<p>Erstens: Das Gebet ist kein „Rest“, es ist die Hauptsache. Das sehen wir bei Jaakow selbst: Vor der Begegnung mit Esaw betet er zuerst — „Rette mich aus der Hand meines Bruders“ — und schickt erst danach ein Geschenk.<sup data-src="gen-32-12"></sup> Wie kann Raschi sagen „außer dem Gebet“, als sei es die letzte Kleinigkeit, an die man denkt, wenn alles andere getan ist?</p><p>Zweitens: „Und G-tt, der Allmächtige, gebe euch Erbarmen“ — so segnet man, so betet man nicht. Im Gebet wendet sich der Mensch an G-tt: „Rette mich.“ Hier aber wendet sich Jaakow an seine Söhne. Warum nennt Raschi seine Worte dann ein Gebet? Darum geht es im nächsten Rätsel.</p>`,
        },
        {
          h: 'Der Maharschal — und warum seine Erklärung nicht passt',
          b: `<p>Der Maharschal versteht Raschi anders. Jaakow sagt gleichsam: Alles, was auf natürlichem Weg zu tun ist, um den Herrscher Ägyptens zu besänftigen, ist mit dem Geschenk getan. Und wenn das nicht reicht, liegt der Grund nicht im freien Willen des Herrschers, sondern in der g-ttlichen Vorsehung, und deshalb ist nur Gebet nötig. Dann heißt „es fehlt nichts außer dem Gebet“ das Gegenteil: nicht, dass nur noch das Gebet bleibt, sondern dass überhaupt nichts anderes nötig ist.</p><p>Doch diese Erklärung passt nicht zu Raschis Wortlaut: Hätte er das gemeint, hätte er nicht „<i>jetzt</i>“ geschrieben. Das Wort „jetzt“ verbindet seine Worte klar mit dem, was Jaakow schon gesagt hat: Nach all dem bleibt nur das Gebet — so erklären es die meisten Kommentatoren.<sup data-src="rashi-43-14"></sup></p>`,
        },
      ],
      reflection: 'Was tue ich „richtig“ und denke ans Gebet erst ganz am Ende?',
      takeaways: [
        'Jaakow sagt den Söhnen, sie sollen ein Geschenk, doppeltes Geld und Binjamin mitnehmen — und fügt hinzu: „Und G-tt, der Allmächtige, gebe euch Erbarmen.“',
        'Raschi: „Jetzt fehlt euch nichts mehr außer dem Gebet — ich bete für euch.“',
        'Die Frage: Das Gebet ist die Hauptsache, kein „Rest“; und warum steht es in der Sprache des Segens?',
        'Der Maharschal versteht Raschi so, dass überhaupt nichts außer dem Gebet nötig ist — aber das Wort „jetzt“ passt dazu nicht.',
      ],
      puzzle: {
        q: 'Bring den Gang der Frage in Ordnung.',
        pieces: ['Jaakow: Nehmt ein Geschenk mit', '„Und G-tt, der Allmächtige, gebe…“', 'Raschi: Nur das Gebet bleibt', 'Aber ist das Gebet nicht die Hauptsache?', 'Der Maharschal — passt nicht'],
        meaning: 'Jaakow tut zuerst alles Natürliche und spricht dann vom Gebet; Raschi nennt es „außer“ — dabei ist es die Hauptsache, und das gilt es zu verstehen.',
      },
    },
    {
      title: 'Gebet oder Segen?',
      cond: `<p>Die Tora kennt zwei „Sprachen“, in denen man G-tt um Hilfe bittet: die Sprache des Gebets und die Sprache des Segens. Sie unterscheiden sich in den Worten und darin, wann man sie spricht. Raschi nennt Jaakows Worte ein Gebet. Aber hör, wie sie klingen:</p><p class="verse" dir="rtl" lang="he">וא-ל ש-די יתן לכם רחמים</p><p>„Und G-tt, der Allmächtige, gebe euch Erbarmen.“<sup data-src="gen-43-12"></sup> Betet man so — oder segnet man so?</p>`,
      steps: [
        {
          q: 'In welcher Lage betet ein Mensch nach der Tora?',
          hint: 'Wenn ihm Gefahr droht oder etwas dringend fehlt.',
          opts: ['„in der Not“', '„in der Freude“', '„im Überfluss“', '„in der Ruhe“'],
        },
        {
          q: 'Mit welchen Worten betete Jaakow, als Esaw ihm mit vierhundert Mann entgegenzog?',
          hint: 'Das ist der Anfang des Gebets im Abschnitt Wajischlach.',
          opts: ['„Rette mich aus der Hand meines Bruders“', '„Und der Ewige segnete ihn“', '„Und ich werde dich segnen“', '„Und G-tt gebe dir“'],
        },
        {
          q: 'Weshalb beteten Jizchak und Riwka?',
          hint: 'Viele Jahre lang hatten sie keine Kinder.',
          opts: ['„weil Riwka unfruchtbar war“', '„wegen einer Hungersnot“', '„wegen eines Krieges“', '„wegen einer Krankheit“'],
        },
        {
          q: 'Was ist ein Segen — im Unterschied zum Gebet?',
          hint: 'Jizchak „säte in jenem Land und erntete hundertfach“.',
          opts: ['„ein Mehr an Gutem zu einer guten Lage“', '„Rettung aus Gefahr“', '„eine Bitte nur an G-tt“', '„eine Strafe“'],
        },
        {
          q: 'Zu wem sagte Jizchak: „Und G-tt, der Allmächtige, segne dich“?',
          hint: 'Er schickte seinen Sohn in Lawans Haus.',
          opts: ['„zu Jaakow“', '„zu Esaw“', '„zu Awraham“', '„zu Lawan“'],
        },
        {
          q: 'In welcher Sprache spricht Jaakow also zu seinen Söhnen?',
          hint: 'Dieselben Anfangsworte wie in Jizchaks Segen.',
          opts: ['„in der Sprache des Segens“', '„in der Sprache des Gebets“', '„in der Sprache der Prophetie“', '„in der Sprache eines Testaments“'],
        },
      ],
      reveal: {
        h: 'Dieselben Worte wie in einem Segen',
        p: 'Wenn die Tora von einer Bitte an G-tt in der Not erzählt — Jaakow vor Esaw oder Jizchak und Riwka, die keine Kinder hatten —, ist es ein Gebet. Wenn sie von einem Mehr zum Guten erzählt — bei Awraham, Jizchak, Jaakow —, ist es ein Segen. Jaakow aber spricht, als er die Söhne der Gefahr entgegenschickt, wie ein Segnender — mit denselben Worten, mit denen Jizchak ihn selbst gesegnet hat: „Und G-tt, der Allmächtige…“ Und Raschi sagt, es sei ein Gebet: „Ich bete für euch.“ Der Rebbe erklärt: Im Vers stehen nicht die Worte des Gebets selbst, sondern das, was Jaakow seinen Söhnen darüber sagte. Aber warum sagte er es in der Sprache des Segens? Die Antwort steht im nächsten Rätsel.',
      },
      lessons: [
        {
          h: 'Die Sprache des Gebets — Not',
          b: `<p>Gebet in der Tora ist, wenn ein Mensch in Not ist. Jaakow erfährt, dass Esaw mit vierhundert Mann kommt — und betet: „Rette mich aus der Hand meines Bruders.“<sup data-src="gen-32-12"></sup> Jizchak und Riwka sind viele Jahre kinderlos — und Jizchak betet für seine Frau.<sup data-src="gen-25-21"></sup></p><p>Das Gebet ist eine Hinwendung zu G-tt, und nur zu Ihm: Der Mensch bittet für sich oder für den, der Hilfe braucht.</p>`,
        },
        {
          h: 'Die Sprache des Segens — ein Mehr',
          b: `<p>Ein Segen ist etwas ganz anderes: Er fügt dem Guten hinzu. Zu Awraham heißt es: „Und ich werde dich segnen.“<sup data-src="gen-12-2"></sup> Jizchak „säte in jenem Land und erntete in jenem Jahr hundertfach, und der Ewige segnete ihn“ — der Segen zeigte sich im Überfluss.<sup data-src="gen-26-12"></sup></p><p>Ein Segen wird zu dem gesprochen, der gesegnet wird: „Und er gebe dir…“ — ein Mensch wendet sich an einen anderen, nicht an G-tt.</p>`,
        },
        {
          h: 'Dieselben Worte wie bei Jizchak',
          b: `<p>Es gibt noch ein Merkmal. Als Jizchak Jaakow in Lawans Haus schickte, segnete er ihn: „Und G-tt, der Allmächtige, segne dich“ — <span class="he">וא-ל ש-די יברך אתך</span>.<sup data-src="gen-28-3"></sup> Jaakows Worte an seine Söhne beginnen genauso — <span class="he">וא-ל ש-די יתן לכם רחמים</span> — und richten sich wie ein Segen an einen Menschen, nicht an G-tt.</p><p>Jaakows Worte klingen also wie ein Segen. Aber die Lage ist doch kein frohes Mehr, sondern Not!</p>`,
        },
        {
          h: 'Aber hier — Not',
          b: `<p>Jaakow ist in Not. Als die Söhne ohne Schimon aus Ägypten zurückkamen, sagte er: „Ihr habt mich der Kinder beraubt: Josef ist nicht mehr, Schimon ist nicht mehr, und nun wollt ihr Binjamin nehmen.“<sup data-src="gen-42-36"></sup> Und als Reuwen anbot, Binjamin in seine Obhut zu nehmen, antwortete Jaakow: „Mein Sohn soll nicht mit euch hinabziehen… wenn ihm auf dem Weg ein Unglück zustößt…“<sup data-src="gen-42-38"></sup></p><p>Wenn es so ist, wäre es natürlicher zu beten — wie vor der Begegnung mit Esaw. Doch Jaakow spricht zu seinen Söhnen in der Sprache des Segens, und erst Raschi fügt hinzu: „Ich bete für euch.“ Der Rebbe erklärt: Im Vers stehen nicht die Worte des Gebets, sondern das, was Jaakow seinen Söhnen darüber sagte. Aber warum sagte er es gerade so?</p>`,
        },
      ],
      reflection: 'Wann bitte ich um Hilfe, und wann wünsche ich einem anderen Gutes? Ist das dasselbe?',
      takeaways: [
        'Gebet — in Not und Bedürftigkeit (Jaakow vor Esaw, Jizchak und Riwka).',
        'Segen — ein Mehr zum Guten (Awraham, Jizchak); er richtet sich an einen Menschen: „Und G-tt, der Allmächtige, segne dich.“',
        'Jaakow spricht zu seinen Söhnen in der Sprache des Segens — obwohl die Lage schwer ist.',
        'Raschi: „Ich bete für euch.“ Der Rebbe: Im Vers stehen nicht die Worte des Gebets, sondern das, was Jaakow seinen Söhnen darüber sagte.',
      ],
      puzzle: {
        q: 'Bring den Gang der Frage in Ordnung.',
        pieces: ['Gebet — in der Not', 'Segen — ein Mehr zum Guten', '„Und G-tt, der Allmächtige…“ — wie bei Jizchak', 'Aber Jaakows Lage ist Not', 'Im Vers — nicht die Worte des Gebets'],
        meaning: 'Jaakow spricht wie ein Segnender, obwohl er in Not ist: Im Vers stehen nicht die Worte seines Gebets, sondern das, was er seinen Söhnen darüber sagte.',
      },
    },
    {
      title: 'Was die Brüder sahen — und was Jaakow sah',
      cond: `<p>Noch in Ägypten, als der Herrscher verlangte, den jüngsten Bruder zu bringen, sagten die Brüder zueinander:</p><p class="verse" dir="rtl" lang="he">אבל אשמים אנחנו על אחינו</p><p>„Wahrhaftig, wir sind schuldig an unserem Bruder… darum ist diese Not über uns gekommen.“<sup data-src="gen-42-21"></sup></p><p>Und als auf dem Heimweg in einem Sack das Geld gefunden wurde, sagten sie voller Angst: „Was hat G-tt uns da getan?“<sup data-src="gen-42-28"></sup> Sie selbst sahen hier also Not und Strafe. Und doch spricht Jaakow mit ihnen, als gäbe es keine Not. Warum?</p>`,
      steps: [
        {
          q: 'Was sagten die Brüder zueinander, als sie die Not sahen?',
          hint: 'Sie erinnerten sich an Josef.',
          opts: ['„Wahrhaftig, wir sind schuldig“', '„Wir sind ehrliche Leute“', '„Wir sind Kundschafter“', '„Wir sind unschuldig“'],
        },
        {
          q: 'Wie stellten die Brüder es dem Vater dar?',
          hint: 'Jaakow konnten sie vom Verkauf Josefs nicht erzählen.',
          opts: ['„als natürliches Ereignis“', '„als Strafe für den Verkauf Josefs“', '„als Wunder“', '„als Prophezeiung“'],
        },
        {
          q: 'Was sagt Jaakow den Söhnen zu tun — da sie so sprechen?',
          hint: '„Wenn es so ist, dann tut Folgendes…“',
          opts: ['„den Herrscher mit einem Geschenk besänftigen, wie es in der Welt üblich ist“', '„fasten“', '„fliehen“', '„schweigen“'],
        },
        {
          q: 'Was ist nach Jaakow auch nach allen natürlichen Schritten noch nötig?',
          hint: 'Das ist das „nur das Gebet“.',
          opts: ['„am Ende ist trotzdem Gebet nötig“', '„mehr Geld“', '„der Herrscher zürnt“', '„Binjamin ist klein“'],
        },
        {
          q: 'Warum sagt Jaakow das in der Sprache des Segens und nicht des Gebets?',
          hint: 'Er spricht zu ihnen so, wie sie die Sache sehen.',
          opts: ['„nach ihren Worten ist das keine Not“', '„Jaakow betete nicht“', '„Beten ist verboten“', '„Gebet ist nicht nötig“'],
        },
        {
          q: 'Warum betet Jaakow selbst, statt die Söhne beten zu lassen?',
          hint: 'Raschi: „Das Gebet des Kranken ist besser als das Gebet anderer für ihn.“',
          opts: ['„sie spüren keine Not“', '„sie können nicht beten“', '„sie sind unterwegs“', '„Beten unterwegs ist verboten“'],
        },
      ],
      reveal: {
        h: 'Die Brüder — „natürlich“, Jaakow — Gebet',
        p: 'Unter sich sagten die Brüder: „Wahrhaftig, wir sind schuldig… darum ist diese Not über uns gekommen.“<sup data-src="gen-42-21"></sup> Dem Vater aber erzählten sie nur von dem harten Herrscher:<sup data-src="gen-42-29"></sup> Dass sie darin die Strafe für den Verkauf Josefs sahen, konnten sie Jaakow nicht offenbaren. Da sagt Jaakow: „Wenn es so ist, dann tut Folgendes: Nehmt ein Geschenk mit.“<sup data-src="gen-43-11"></sup> Und er fügt hinzu: Auch nach eurer Sicht — wenn alles auf natürlichem Weg geordnet ist — fehlt euch noch das Gebet: Auch nach allen Vorbereitungen muss man sich an G-tt wenden. Darum spricht er in der Sprache des Segens: Nach ihren Worten ist es keine Not. Und er betet selbst: Ihr Gebet wäre ohne das Gefühl der Not nicht das Gebet, das „besser ist als das Gebet anderer“; die Not spürt hier er.',
      },
      lessons: [
        {
          h: 'Was die Brüder zueinander sagten',
          b: `<p>In Ägypten begriffen die Brüder: Was mit ihnen geschieht, ist eine Strafe. Sie sagen zueinander: „Wahrhaftig, wir sind schuldig an unserem Bruder: Wir sahen seine Angst, als er uns anflehte, und hörten nicht — darum ist diese Not über uns gekommen.“<sup data-src="gen-42-21"></sup> Und als auf dem Heimweg in einem Sack das Geld gefunden wurde, „sank ihnen das Herz, und sie zitterten und sagten einer zum andern: Was hat G-tt uns da getan?“<sup data-src="gen-42-28"></sup></p><p>Sie sahen darin also gerade Not — die Strafe für den Verkauf Josefs.</p>`,
        },
        {
          h: 'Was sie dem Vater erzählten',
          b: `<p>Mit dem Vater aber sprachen sie anders. Als sie zurückkamen, „erzählten sie ihm alles, was ihnen widerfahren war“: Der Herr des Landes habe hart mit ihnen geredet, sie für Kundschafter gehalten, einen Bruder bei sich behalten und verlangt, den jüngsten zu bringen.<sup data-src="gen-42-29"></sup> Von ihrer Schuld — kein Wort.</p><p>Der Rebbe erklärt: Dass sie darin die Strafe für den Verkauf Josefs sahen, konnten sie Jaakow nicht offenbaren. So hörte der Vater von ihnen nichts von Not und Strafe, sondern von etwas, das auch im natürlichen Lauf der Dinge geschehen kann.</p>`,
        },
        {
          h: 'Wenn es so ist — tut das Natürliche',
          b: `<p>Jaakow sagt zu seinen Söhnen: „Wenn es so ist, dann tut Folgendes: Nehmt von den besten Früchten des Landes und bringt dem Mann ein Geschenk.“<sup data-src="gen-43-11"></sup> Das heißt: Da ihr es selbst als gewöhnliche Sache darstellt — handelt auf gewöhnlichem Weg, besänftigt den Herrscher mit einem Geschenk, wie es üblich ist.</p><p>Und Jaakow fährt fort: „Und G-tt, der Allmächtige, gebe euch Erbarmen“ — „jetzt fehlt euch nichts mehr außer dem Gebet“.<sup data-src="rashi-43-14"></sup> Der Sinn: Auch nach euren Worten, dass euch „nichts fehlt“ — nachdem ihr alles auf natürlichem Weg geordnet habt, ist wirklich nichts weiter zu tun „außer“ einem — dem Gebet. Denn auch in einer solchen Lage, wo alles nach den Gesetzen der Natur geordnet ist, muss man am Ende zum Gebet kommen. Zumal Jaakow Unheil befürchtete. „Darum“, sagt er, „bete ich für euch.“</p>`,
        },
        {
          h: 'Warum Jaakow betet und nicht die Söhne',
          b: `<p>Es bleibt die Frage: Warum sagte Jaakow seinen Söhnen nicht: „Jetzt betet“? An anderer Stelle schreibt Raschi: „Das Gebet des Kranken ist besser als das Gebet anderer für ihn, und es wird zuerst angenommen.“ Das steht dort, wo „G-tt die Stimme des Knaben hörte“ — Jischmaels;<sup data-src="gen-21-17"></sup><sup data-src="rashi-21-17"></sup> und es ist klar, dass das nicht nur für den Kranken gilt, sondern für jeden, der Rettung braucht: Sein eigenes Gebet ist besser als das Gebet anderer für ihn.</p><p>Die Söhne aber spüren nach ihren eigenen Worten keine Not: Für sie ist es eine gewöhnliche Sache. Ihr Gebet hätte diesen Vorzug also nicht. Darum sagt Jaakow: „Ich bete für euch“ — er ist es, der die Not spürt.</p>`,
        },
      ],
      reflection: 'Wenn es mir schwerfällt, bete ich, weil ich die Not spüre — oder weil „man das so macht“?',
      takeaways: [
        'Die Brüder unter sich: „Wir sind schuldig“ — sie sahen darin eine Strafe.',
        'Dem Vater schilderten sie es als natürliches Ereignis — vom Verkauf Josefs konnten sie nicht sprechen.',
        'Jaakow: „Wenn es so ist — tut das Natürliche; aber auch nach eurer Sicht fehlt nur das Gebet.“',
        'Die Sprache des Segens — weil es nach ihren Worten keine Not ist; Jaakow betet selbst: Ihr Gebet wäre ohne das Gefühl der Not nicht „besser als das Gebet anderer“.',
      ],
      puzzle: {
        q: 'Bring den Gedankengang in Ordnung: von den Brüdern zu Jaakow.',
        pieces: ['Brüder: „Wir sind schuldig“', 'Dem Vater — „ein natürliches Ereignis“', '„Wenn es so ist — tut das Natürliche“', 'Danach — nur das Gebet', 'Jaakow betet selbst'],
        meaning: 'Die Brüder sehen keinen Anlass zum Gebet; Jaakow spricht mit ihnen in ihren Worten und betet an ihrer Stelle.',
      },
    },
    {
      title: 'Väter, Söhne und Chanukka',
      cond: `<p>Als Jaakow seine Söhne schickte, Getreide zu kaufen, sagte er: „Zieht dorthin hinab.“<sup data-src="gen-42-2"></sup> Raschi bemerkt: Er sagte nicht „geht“, sondern „zieht hinab“ — und in diesem Wort liegt ein Hinweis auf die Jahre der ägyptischen Knechtschaft.<sup data-src="rashi-42-2"></sup></p><p>Der Rebbe sieht darin einen Schlüssel zur ganzen Geschichte: Jaakow und seine Söhne sehen dieselben Ereignisse verschieden. Worin liegt der Unterschied? Und was hat Chanukka damit zu tun — Mikez wird ja fast immer in seinen Tagen gelesen?</p>`,
      steps: [
        {
          q: 'Auf wie viele Jahre Knechtschaft in Ägypten weist das Wort „zieht hinab“ — redu — hin?',
          hint: 'Zähl seine Buchstaben zusammen: Resch — 200, Dalet — 4, Waw — 6.',
          opts: ['„210 Jahre“', '„400 Jahre“', '„30 Jahre“', '„70 Jahre“'],
        },
        {
          q: 'Was bedeutet „die Taten der Väter sind ein Zeichen für die Söhne“?',
          hint: 'Von den Erzvätern heißt es: Sie sind G-ttes „Wagen“.',
          opts: ['„was den Vätern geschieht, ist ein Zeichen für die Zukunft der Kinder“', '„eine Privatgeschichte“', '„ein Traum“', '„ein Zufall“'],
        },
        {
          q: 'Wie sahen die Söhne, die Stämme, das Geschehen — anders als Jaakow, der das Ganze sah?',
          hint: 'Sie sagten: „Wahrhaftig, wir sind schuldig.“',
          opts: ['„als Einzelfall — als Strafe“', '„als allgemeines Exil“', '„als Wunder“', '„als Segen“'],
        },
        {
          q: 'Wie sah die Rettung zu Chanukka von außen aus?',
          hint: 'Der Rambam schreibt: „Da siegten die Söhne der Hasmonäer…“',
          opts: ['„wie ein Krieg nach den Gesetzen der Natur“', '„wie ein offenes Wunder“', '„wie Engel“', '„wie ein sich teilendes Meer“'],
        },
        {
          q: 'Was war sie in Wahrheit?',
          hint: 'Denk an das Gebet „Al HaNissim“.',
          opts: ['„ein Wunder: die Starken in den Händen der Schwachen“', '„ein Zufall“', '„nur Natur“', '„Menschenkraft“'],
        },
        {
          q: 'Welche Lehre ergibt sich für jeden Menschen?',
          hint: 'Auch wenn es scheint, dass nichts fehlt.',
          opts: ['„in jeder Lage beten“', '„aufhören zu handeln“', '„sich auf die Natur verlassen“', '„nicht beten, wenn es gut geht“'],
        },
      ],
      reveal: {
        h: 'Gebet — in jeder Lage',
        p: 'Jaakow ist ein Erzvater, und von den Erzvätern heißt es: „Sie sind der Wagen.“ Er sieht im Geschehen das Ganze: den Beginn des Weges ins Exil — „zieht hinab“, redu, 210 Jahre. Die Söhne sehen das Einzelne: ihre Schuld und ihre Strafe. Aber die Tora ist ewig, und „die Taten der Väter sind ein Zeichen für die Söhne“. Chanukka lehrt dasselbe: Eine Rettung, die von außen wie ein gewöhnlicher Sieg im Krieg aussah, war ein Wunder — „die Starken in den Händen der Schwachen“. Darum muss jeder — auch wenn alles „natürlich“ läuft und es scheint, dass nichts fehlt — beten; dann sieht er das Wunder auch im Natürlichen.',
      },
      lessons: [
        {
          h: 'Jaakow sieht mehr',
          b: `<p>Jaakow sagt zu seinen Söhnen: „Zieht dorthin hinab.“<sup data-src="gen-42-2"></sup> Raschi erklärt: Er sagte nicht „geht“, sondern „zieht hinab“ — redu; das ist ein Hinweis auf die zweihundertzehn Jahre, die die Kinder Israels Ägypten dienstbar waren: 210 ist der Zahlenwert des Wortes <span class="he">רדו</span> (Resch — 200, Dalet — 4, Waw — 6).<sup data-src="rashi-42-2"></sup></p><p>Der Rebbe erklärt: Jaakow sah im Geschehen das Ganze — den Beginn des Weges ganz Israels ins ägyptische Exil. Die Söhne sahen das Einzelne: das Unglück, das über sie selbst gekommen war — die Strafe für den Verkauf Josefs.</p>`,
        },
        {
          h: 'Die Väter — ein „Wagen“',
          b: `<p>Von den Erzvätern sagen die Weisen: „Die Väter — sie sind der Wagen.“ So spricht die Tora von ihnen selbst: „Und G-tt stieg von ihm auf“, „Und siehe, der Ewige stand über ihm“.<sup data-src="bereshit-rabbah-82-6"></sup> Und in dem, was ihnen geschieht, sehen die Väter, was alle ihre Nachkommen betrifft: „Die Taten der Väter sind ein Zeichen für die Söhne.“</p><p>Die Stämme dagegen sind „Söhne“. Im Geschehenen sahen sie, was sie selbst betraf. Jaakow, der Vater, sah das Ganze; sie sahen das Einzelne.</p>`,
        },
        {
          h: 'Chanukka: hinter dem Krieg — ein Wunder',
          b: `<p>Das hängt auch mit Chanukka zusammen: Mikez wird fast immer in seinen Tagen gelesen. Die Rettung von Chanukka kam durch einen Krieg. Der Rambam schreibt: „Da siegten die Söhne der Hasmonäer… sie erschlugen sie und befreiten Israel aus ihrer Hand.“<sup data-src="rambam-chanukah-3-1"></sup> Von außen sieht das wie ein gewöhnlicher Sieg aus.</p><p>Im Gebet „Al HaNissim“ aber sagen wir: „Du hast die Starken in die Hände der Schwachen gegeben, die Vielen in die Hände der Wenigen.“ Nach den Gesetzen der Natur geschieht so etwas nicht: Es ist ein Wunder. Außen — ein Krieg, innen — ein Wunder. So ist es auch im Leben des Menschen: Hinter dem, was natürlich aussieht, ist ein Wunder verborgen.</p>`,
        },
        {
          h: 'Gebet in jeder Lage',
          b: `<p>Daraus folgt eine Lehre für jeden. Die Tora ist ewig, und „die Taten der Väter sind ein Zeichen für die Söhne“. Der Midrasch liest Jaakows Worte genau so — als Worte über alle Exile Israels: „vor dem Mann“ — vor dem Heiligen, gelobt sei Er; „euren Bruder“ — das sind die zehn Stämme; „den anderen und Binjamin“ — die Stämme Jehuda und Binjamin.<sup data-src="bereshit-rabbah-92-3"></sup></p><p>Was immer ein Mensch tut, er soll auf natürlichem Weg handeln, denn es heißt: „und der Ewige, dein G-tt, wird dich segnen in allem, was du tust“.<sup data-src="deut-15-18"></sup> Er muss aber wissen: Das Natürliche ist nur ein Gewand, und neben der Mühe ist das Gebet nötig. Und nicht als Zusatz — als Hauptsache. Und selbst wenn es einem Menschen scheint, dass ihm „nichts fehlt“ — eines fehlt ihm doch: das Gebet.</p>`,
        },
        {
          h: 'Wunder — wie in den Tagen des Auszugs aus Ägypten',
          b: `<p>Dann wird der Mensch sehen, dass auch seine natürlichen Angelegenheiten Wunder sind, in die Natur gekleidet. Von solchen Wundern sagen die Weisen: „Er allein tut Wunder“ — selbst der, dem das Wunder geschieht, erkennt sein Wunder nicht.<sup data-src="niddah-31a"></sup></p><p>Und so bis zu den Wundern und großen Zeichen, die mit dem Kommen des Moschiach geschehen werden: „Wie in den Tagen deines Auszugs aus dem Land Ägypten will ich ihm Wunder zeigen.“<sup data-src="micah-7-15"></sup> Bald, in unseren Tagen.</p>`,
        },
      ],
      reflection: 'Was in meinem Leben sieht nach „bloßer Natur“ aus? Wie würde ich darum beten, wenn ich darin ein Wunder sähe?',
      takeaways: [
        'Jaakow sieht das Ganze — den Weg ins Exil (redu — 210 Jahre); die Söhne sehen das Einzelne — ihre Schuld.',
        '„Die Väter — sie sind der Wagen“; „die Taten der Väter sind ein Zeichen für die Söhne“.',
        'Chanukka: Die Rettung sah wie ein gewöhnlicher Krieg aus, war aber ein Wunder — „die Starken in den Händen der Schwachen“.',
        'In jeder Lage beten, auch wenn es scheint, dass nichts fehlt: Auch im Natürlichen ist ein Wunder verborgen.',
      ],
      puzzle: {
        q: 'Bring den Weg der Lektion in Ordnung.',
        pieces: ['Jaakow sieht das Ganze', 'Die Söhne sehen das Einzelne', 'Chanukka: hinter dem Krieg — ein Wunder', 'Gebet in jeder Lage', 'Wunder wie beim Auszug aus Ägypten'],
        meaning: 'Von der Frage an Raschi zum Leben: Auch im Natürlichen ist Gebet nötig — und dann sieht man darin das Wunder.',
      },
    },
  ],
  final: {
    title: 'Die Untersuchung ist gelöst',
    allSolved:
      'Alle vier Rätsel sind gelöst. Jaakow sagt: „Jetzt fehlt euch nichts mehr außer dem Gebet“ — weil die Söhne das Geschehene nicht als Not schilderten, sondern als eine gewöhnliche Sache; doch auch im Gewöhnlichen ist Gebet nötig. Er spricht in der Sprache des Segens, betet aber selbst. Chanukka lehrt: Hinter dem, was natürlich aussieht, ist ein Wunder verborgen.',
  },
  puzzle: {
    q: 'Bring den Weg der Rede in Ordnung.',
    pieces: ['Eine Frage an Raschi', 'Gebet oder Segen', 'Was die Brüder sahen', 'Chanukka: hinter dem Krieg — ein Wunder', 'Gebet in jeder Lage'],
    meaning: 'Von den seltsamen Worten „außer dem Gebet“ zur Lehre: in jeder Lage beten — und du wirst ein Wunder sehen.',
  },
  audience: 'Ab 12 Jahren: der Abschnitt Mikez, Chanukka, Gebet und Segen, Raschis Worte. Jüngere — zusammen mit einem Erwachsenen.',
  practice:
    'In dieser Woche, in den Tagen von Chanukka: Such dir etwas aus, das du „ganz natürlich“ tust und wobei dir, wie du meinst, nichts fehlt — und bete darum. Und wenn du die Chanukka-Lichter anzündest, denk daran: Hinter einem Sieg, der gewöhnlich aussah, stand ein Wunder.',
  highlight: '„Und G-tt, der Allmächtige, gebe euch Erbarmen“ (Bereschit 43:14): „jetzt fehlt euch nichts mehr außer dem Gebet“.',
  share: ({ score, max, time, grid, allSolved, site }) => `✨ Jaakow schickt seine Söhne nach Ägypten, und Raschi erklärt: „Jetzt fehlt euch nichts mehr außer dem Gebet.“ Aber ist das Gebet nicht die Hauptsache?

Ich gehe dem mit dem Lubawitscher Rebben nach — „Niflaot des Rebben“, Abschnitt Mikez. ${allSolved ? 'Alle vier Rätsel gelöst:' : 'Mein Weg bisher:'}

✦ ${score} von ${max} Punkten · ⏱ ${time}
${grid}

Vier Rätsel: eine Frage an Raschi, Gebet oder Segen, was die Brüder sahen und Chanukka.
Spiel mit 👉 ${site}`,
  source:
    'Die Untersuchung folgt einer Rede des Lubawitscher Rebben (Likkutej Sichot, Bd. 25, Mikez 2), in hebräischer Übersetzung; Nacherzählung des Projekts.',
};

export default de;
