import type { LessonText } from '../../types';

const de: LessonText = {
  title: 'Eine Frage an Raschi: „nur das Gebet fehlt“',
  hero: {
    heading:
      'Jaakow schickt seine Söhne nach Ägypten, und Raschi erklärt seine Worte: „<i>Jetzt fehlt euch nichts mehr außer dem Gebet</i>.“ Ist das Gebet nicht die Hauptsache?',
    author: 'nach einer Rede des Lubawitscher Rebben · Likkutej Sichot, Bd. 25, Mikez 2',
    intro:
      'Der Abschnitt Mikez wird immer in den Tagen von Chanukka gelesen. Jaakow lässt seine Söhne zum Herrscher von Ägypten ziehen und sagt ihnen, sie sollen ein Geschenk, doppeltes Geld und Binjamin mitnehmen — und fügt dann Worte hinzu, die Raschi so erklärt, als wäre das Gebet nur noch das Letzte, was übrig bleibt. Geh dem mit dem Rebben nach: Warum heißt das Gebet „das, was noch fehlt“? Warum spricht Jaakow nicht in der Sprache des Gebets, sondern in der Sprache des Segens? Und warum betet er selbst und nicht die Söhne?',
  },
  summary:
    'Jaakow sagt den Söhnen, sie sollen ein Geschenk, doppeltes Geld und Binjamin mitnehmen, und schließt: „Und G-tt, der Allmächtige, gebe euch Erbarmen vor dem Mann.“ Raschi erklärt: „Jetzt fehlt euch nichts mehr außer dem Gebet — ich bete für euch.“ Aber das Gebet ist die Hauptsache und nicht das, was „übrig bleibt“; und warum steht es in der Sprache des Segens? Der Rebbe antwortet: Die Söhne sahen darin kein Unglück, sondern etwas ganz Natürliches (den wahren Grund konnten sie dem Vater nicht sagen). Jaakow sagt ihnen: „Wenn es so ist — tut das Natürliche; aber auch nach eurer Sicht fehlt nur das Gebet.“ Er betet selbst, weil ihr Gebet ohne das Gefühl der Not nicht „schön“ wäre. Die Lehre fürs Leben: in jeder Lage beten — auch wenn „nichts fehlt“; dann erweist sich das Natürliche als ein in der Natur verborgenes Wunder.',
  glossary: {},
  riddles: [
    {
      title: 'Eine Frage an Raschi',
      cond: `<p>Jaakow willigt endlich ein, seine Söhne zusammen mit Binjamin nach Ägypten zu schicken. Er sagt ihnen, sie sollen ein Geschenk, doppeltes Geld und ihren Bruder mitnehmen, und schließt mit den Worten:</p><p class="verse" dir="rtl" lang="he">וא-ל ש-די יתן לכם רחמים לפני האיש ושלח לכם את אחיכם אחר ואת בנימין ואני כאשר שכלתי שכלתי</p><p>„Und G-tt, der Allmächtige (El Scha-ddai), gebe euch Erbarmen vor dem Mann, dass er euch euren anderen Bruder und Binjamin freilässt. Und ich — wenn ich Kinder verlieren muss, dann verliere ich sie.“<sup data-src="gen-43-12"></sup></p><p>Raschi erklärt den Anfang dieses Verses so, dass sich jedem Leser eine Frage stellt.<sup data-src="rashi-43-14"></sup> Welche?</p>`,
      steps: [
        {
          q: 'Wer sagt: „Und G-tt, der Allmächtige, gebe euch Erbarmen“?',
          hint: 'Diese Worte fallen, als die Söhne nach Ägypten aufbrechen.',
          opts: ['„Jaakow zu seinen Söhnen“', '„Josef zu seinen Brüdern“', '„Jehuda zu Jaakow“', '„Ruben zu Jaakow“'],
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
          b: `<p>Raschi hält bei den Worten „Und G-tt, der Allmächtige“ inne. Er erklärt: „Jetzt fehlt euch nichts mehr außer dem Gebet — ich bete für euch.“ Erst danach erklärt er weiter, was „Allmächtiger“ bedeutet — G-tt, der genug Macht hat, Erbarmen zu schenken.<sup data-src="rashi-43-14"></sup></p><p>Raschis Hauptgedanke also: „Jetzt“ — nach allen Vorbereitungen — bleibt nur das Gebet, und Jaakow betet für seine Söhne.</p>`,
        },
        {
          h: 'Was hier schwer zu verstehen ist',
          b: `<p>Erstens: Das Gebet ist kein „Rest“. Es ist die Hauptsache. Schon von Jaakow selbst sehen wir: Vor der Begegnung mit Esaw betet er zuerst — „Rette mich aus der Hand meines Bruders“ — und erst danach tut er auch das Natürliche und bereitet ein Geschenk vor.<sup data-src="gen-32-12"></sup> Wie kann man sagen „außer dem Gebet“, als sei es die letzte Kleinigkeit?</p><p>Zweitens: Warum spricht Jaakow so, als wäre das Gebet nur ein Zusatz, etwas Nebensächliches, das kommt, nachdem für alle Hauptsachen (das Geschenk und das Übrige) schon gesorgt ist?</p>`,
        },
        {
          h: 'Der Maharschal — und warum seine Erklärung nicht passt',
          b: `<p>Der Maharschal versteht Raschi anders. Jaakow sagt gleichsam: Alles, was auf natürlichem Weg zu tun ist, um den Herrscher Ägyptens zu besänftigen, ist mit dem Geschenk getan. Und wenn das nicht reicht, liegt der Grund nicht im Zorn des Herrschers, sondern in der göttlichen Vorsehung, und deshalb ist nur Gebet nötig. Dann heißt „es fehlt nichts außer dem Gebet“ das Gegenteil: nicht, dass nur noch das Gebet bleibt, sondern dass überhaupt nichts anderes nötig ist.</p><p>Doch diese Erklärung passt nicht zu Raschis Wortlaut: Hätte er das gemeint, hätte er nicht „<i>jetzt</i>“ geschrieben. Das Wort „jetzt“ verbindet seine Worte klar mit dem, was Jaakow schon gesagt hat: Nach all dem bleibt nur das Gebet — so erklären es die meisten Kommentatoren.<sup data-src="rashi-43-14"></sup></p>`,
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
      cond: `<p>In der Tora begegnen uns zwei „Sprachen“, wenn man bittet, dass der Ewige hilft: die Sprache des Gebets und die Sprache des Segens. Sie unterscheiden sich nicht nur in den Worten, sondern auch darin, wann man sie spricht. Warum also spricht Jaakow, als er seine Söhne losschickt, wie jemand, der segnet?</p><p class="verse" dir="rtl" lang="he">וא-ל ש-די יתן לכם רחמים</p><p>„Und G-tt, der Allmächtige, gebe euch Erbarmen.“</p>`,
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
          q: 'Welcher Name klingt in Jizchaks Segen an Jaakow: „…wird dich segnen“?',
          hint: 'Im Gebet steht öfter „der Ewige“ oder „G-tt“.',
          opts: ['„El Scha-ddai“', '„Elokim“', '„Adni“', '„Zewaot“'],
        },
        {
          q: 'In welcher Sprache spricht Jaakow also zu seinen Söhnen?',
          hint: 'Derselbe Name wie in Jizchaks Segen.',
          opts: ['„in der Sprache des Segens“', '„in der Sprache des Gebets“', '„in der Sprache der Prophetie“', '„in der Sprache eines Testaments“'],
        },
      ],
      reveal: {
        h: 'Derselbe Vers — in der Sprache des Segens',
        p: 'Wenn die Tora von einer Bitte an G-tt in der Not erzählt — etwa Jaakow vor Esaw oder Jizchak und Riwka in der Kinderlosigkeit —, ist es ein Gebet. Wenn sie von einem Mehr zum Guten erzählt — Awraham, Jizchak, Jaakow —, ist es ein Segen. Jaakow aber spricht, als er die Söhne in echte Gefahr schickt, wie ein Segnender: „El Scha-ddai wird euch geben.“ Raschi erklärt: Jaakows Gebet selbst ist im Vers nicht aufgeschrieben; aufgeschrieben ist nur sein Inhalt. Warum — das nächste Rätsel.',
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
          h: 'Namen im Gebet und im Segen',
          b: `<p>Noch ein Unterschied. Im Gebet sagt man meist „der Ewige“ oder „G-tt“. Im Segen finden wir „El Scha-ddai“: Jizchak sagt zu Jaakow: „Und G-tt, der Allmächtige (El Scha-ddai), wird dich segnen.“<sup data-src="gen-28-3"></sup></p><p>Jaakows Worte an die Söhne — „Und G-tt, der Allmächtige, gebe euch Erbarmen“ — klingen also wie ein Segen. Aber die Lage ist doch kein frohes Mehr, sondern Not!</p>`,
        },
        {
          h: 'Aber hier — Not',
          b: `<p>Jaakow ist in Not. Als die Söhne ohne Schimon aus Ägypten zurückkamen, sagte er: „Ihr habt mich der Kinder beraubt: Josef ist nicht mehr, Schimon ist nicht mehr, und nun wollt ihr Binjamin nehmen.“<sup data-src="gen-42-36"></sup> Und als Ruben anbot, Binjamin mitzunehmen, antwortete Jaakow: „Mein Sohn soll nicht mit euch hinabziehen… wenn ihm auf dem Weg ein Unglück zustößt…“<sup data-src="gen-42-38"></sup></p><p>Wenn es so ist, wäre das Natürlichste zu sagen: „Betet!“ oder „Ich bete.“ Warum stehen Jaakows Worte in der Sprache des Segens? Raschi antwortet: „Ich bete für euch“ — das ist der Inhalt, nicht die Worte, die Jaakow sprach.</p>`,
        },
      ],
      reflection: 'Wann bitte ich um Hilfe, und wann wünsche ich einem anderen Gutes? Ist das dasselbe?',
      takeaways: [
        'Gebet — in Not und Bedürftigkeit (Jaakow vor Esaw, Jizchak und Riwka).',
        'Segen — ein Mehr zum Guten (Awraham, Jizchak); „El Scha-ddai“ klingt im Segen.',
        'Jaakow spricht zu seinen Söhnen in der Sprache des Segens — obwohl die Lage schwer ist.',
        'Raschi: „Ich bete für euch“ — der Inhalt des Gesagten, nicht seine Worte.',
      ],
      puzzle: {
        q: 'Bring den Gang der Frage in Ordnung.',
        pieces: ['Gebet — in der Not', 'Segen — ein Mehr zum Guten', '„El Scha-ddai“ — Sprache des Segens', 'Aber Jaakows Lage ist Not', 'Raschi: „Ich bete“ — der Inhalt'],
        meaning: 'Jaakow spricht wie ein Segnender, obwohl er in Not ist; Raschi erklärt, dass es die Wiedergabe seines Gebets ist.',
      },
    },
    {
      title: 'Was die Brüder sahen — und was Jaakow sah',
      cond: `<p>Als die Brüder aus Ägypten zurückkehrten, sagten sie zueinander:</p><p class="verse" dir="rtl" lang="he">אבל אשמים אנחנו על אחינו</p><p>„Wahrhaftig, wir sind schuldig an unserem Bruder…“ — „darum ist diese Not über uns gekommen“.<sup data-src="gen-42-21"></sup></p><p>Und als in einem Sack das Geld gefunden wurde, zitterten sie: „Was hat G-tt uns da getan?“<sup data-src="gen-42-28"></sup> Sie selbst sahen darin also Not und Strafe. Und doch spricht Jaakow mit ihnen, als gäbe es keine Not. Warum?</p>`,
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
          hint: 'Raschi: „Das Gebet des Kranken ist besser als das Gebet für ihn.“',
          opts: ['„sie spüren keine Not“', '„sie können nicht beten“', '„sie sind unterwegs“', '„Beten unterwegs ist verboten“'],
        },
      ],
      reveal: {
        h: 'Die Brüder — „natürlich“, Jaakow — Gebet',
        p: 'Unter sich sagten die Brüder: „Wahrhaftig, wir sind schuldig… darum ist diese Not über uns gekommen.“<sup data-src="gen-42-21"></sup> Doch dem Vater konnten sie nicht offenbaren, dass es die Strafe für den Verkauf Josefs ist — und stellten alles als natürliches Ereignis dar. Da sagt Jaakow: „Wenn es so ist, dann tut Folgendes: Nehmt ein Geschenk mit.“<sup data-src="gen-43-11"></sup> Und fügt hinzu: Auch nach eurer Sicht — wenn ihr alles auf natürlichem Weg geordnet habt — fehlt nur das Gebet, denn auch danach muss man sich an G-tt wenden. Darum ist die Sprache seiner Worte ein Segen: Für sie ist es keine Not. Und er selbst betet, weil ein Gebet ohne Gefühl der Not nicht „schön“ wäre.',
      },
      lessons: [
        {
          h: 'Was die Brüder zueinander sagten',
          b: `<p>In Ägypten begriffen die Brüder: Was mit ihnen geschieht, ist eine Strafe. Sie sagen zueinander: „Wahrhaftig, wir sind schuldig an unserem Bruder: Wir sahen seine Angst, als er uns anflehte, und hörten nicht — darum ist diese Not über uns gekommen.“<sup data-src="gen-42-21"></sup> Und als auf dem Heimweg in einem Sack das Geld gefunden wurde, „sank ihnen das Herz, und sie zitterten und sagten einer zum andern: Was hat G-tt uns da getan?“<sup data-src="gen-42-28"></sup></p><p>Sie sahen darin also gerade Not — die Strafe für den Verkauf Josefs.</p>`,
        },
        {
          h: 'Was sie dem Vater erzählten',
          b: `<p>Mit dem Vater aber sprachen sie anders. Natürlich konnten sie Jaakow nicht offenbaren, dass es die Strafe für den Verkauf Josefs war. So schilderten sie ihm die Lage nicht als Not und Strafe, sondern als etwas, das auch im natürlichen Lauf geschehen kann: Der Herrscher Ägyptens hatte hart mit ihnen geredet und sie verdächtigt.</p>`,
        },
        {
          h: 'Wenn es so ist — tut das Natürliche',
          b: `<p>Jaakow sagt zu seinen Söhnen: „Wenn es so ist, dann tut Folgendes: Nehmt von den besten Früchten des Landes und bringt dem Mann ein Geschenk.“<sup data-src="gen-43-11"></sup> Das heißt: Da ihr es selbst als gewöhnliche Sache darstellt — handelt auf gewöhnlichem Weg, besänftigt den Herrscher mit einem Geschenk, wie es üblich ist.</p><p>Und Jaakow fährt fort: „Und G-tt, der Allmächtige, gebe euch Erbarmen“ — „jetzt fehlt euch nichts mehr außer dem Gebet“.<sup data-src="rashi-43-14"></sup> Der Sinn: Auch nach euren Worten, dass euch „nichts fehlt“ — nachdem ihr alles auf natürlichem Weg geordnet habt, ist wirklich nichts weiter zu tun „außer“ einem — dem Gebet. Denn auch in einer solchen Lage, wo alles nach den Gesetzen der Natur geordnet ist, muss man am Ende zum Gebet kommen. Zumal Jaakow Unheil befürchtete. „Darum“, sagt er, „bete ich für euch.“</p>`,
        },
        {
          h: 'Warum Jaakow betet und nicht die Söhne',
          b: `<p>Es bleibt die Frage: Warum sagte Jaakow ihnen nicht: „Jetzt müsst ihr beten“? An anderer Stelle erklärt Raschi: „Das Gebet des Kranken ist besser als das Gebet anderer für ihn.“ Er schreibt es dort, wo „G-tt die Stimme des Knaben hörte“, Jischmaels; und es ist klar, dass nicht nur vom Kranken die Rede ist, sondern von jedem, der Rettung braucht: Sein eigenes Gebet ist „schöner“ und wird eher angenommen als das Gebet anderer für ihn.<sup data-src="gen-21-17"></sup><sup data-src="rashi-21-17"></sup></p><p>Die Söhne aber spüren nach ihren eigenen Worten keine Not: Für sie ist es eine gewöhnliche Sache. Ihr Gebet wäre also nicht „schön“. Darum sagt Jaakow: „Ich bete für euch“ — er spürt die Not.</p>`,
        },
      ],
      reflection: 'Wenn es mir schwerfällt, bete ich, weil ich die Not spüre — oder weil „man das so macht“?',
      takeaways: [
        'Die Brüder unter sich: „Wir sind schuldig“ — sie sahen darin eine Strafe.',
        'Dem Vater schilderten sie es als natürliches Ereignis — vom Verkauf Josefs konnten sie nicht sprechen.',
        'Jaakow: „Wenn es so ist — tut das Natürliche; aber auch nach eurer Sicht fehlt nur das Gebet.“',
        'Ein Segen, weil es für sie keine Not ist; Jaakow betet selbst — ihr Gebet ohne Gefühl der Not wäre nicht „schön“.',
      ],
      puzzle: {
        q: 'Bring den Gedankengang in Ordnung: von den Brüdern zu Jaakow.',
        pieces: ['Brüder: „Wir sind schuldig“', 'Dem Vater — „ein natürliches Ereignis“', '„Wenn es so ist — tut das Natürliche“', 'Danach — nur das Gebet', 'Jaakow betet selbst'],
        meaning: 'Die Brüder sehen keinen Anlass zum Gebet; Jaakow spricht mit ihnen in ihren Worten und betet an ihrer Stelle.',
      },
    },
    {
      title: 'Väter, Söhne und Chanukka',
      cond: `<p>Jaakow sagt zu seinen Söhnen: „Zieht hinab und kauft uns von dort Getreide.“<sup data-src="gen-42-2"></sup> Raschi sieht im Wort „zieht hinab“ einen Hinweis auf die 210 Jahre ägyptischer Knechtschaft. Doch wenn Jaakow einen Hinweis auf die Zukunft sah — warum sahen die Brüder in dem Geschehen nur ihre eigene Schuld? Und was hat dieser Unterschied mit Chanukka zu tun — Mikez wird ja immer in seinen Tagen gelesen?</p>`,
      steps: [
        {
          q: 'Auf wie viele Jahre Knechtschaft in Ägypten weist das Wort „zieht hinab“ (redu) hin?',
          hint: 'Der Zahlenwert des Wortes ist 210.',
          opts: ['„210 Jahre“', '„400 Jahre“', '„30 Jahre“', '„70 Jahre“'],
        },
        {
          q: 'Was bedeutet „die Taten der Väter sind ein Zeichen für die Söhne“?',
          hint: 'Die Erzväter sind G-ttes „Wagen“.',
          opts: ['„was den Vätern geschieht, ist ein Zeichen für die Zukunft der Kinder“', '„eine Privatgeschichte“', '„ein Traum“', '„ein Zufall“'],
        },
        {
          q: 'Wie sahen die Söhne, die Stämme, das Geschehen — anders als Jaakow, der das Ganze sah?',
          hint: 'Sie sagten: „Wahrhaftig, wir sind schuldig.“',
          opts: ['„als Einzelfall — als Strafe“', '„als allgemeines Exil“', '„als Wunder“', '„als Segen“'],
        },
        {
          q: 'Wie sah die Rettung zu Chanukka von außen aus?',
          hint: 'Der Rambam beschreibt den Sieg der Hasmonäer.',
          opts: ['„wie ein Krieg nach den Gesetzen der Natur“', '„wie ein offenes Wunder“', '„wie Engel“', '„wie ein sich teilendes Meer“'],
        },
        {
          q: 'Was war sie in Wahrheit?',
          hint: '„Die Starken in den Händen der Schwachen.“',
          opts: ['„offene Wunder, über der Natur“', '„ein Zufall“', '„nur Natur“', '„Menschenkraft“'],
        },
        {
          q: 'Welche Lehre ergibt sich für jeden Menschen?',
          hint: 'Auch wenn es scheint, dass „nichts fehlt“.',
          opts: ['„in jeder Lage beten“', '„aufhören zu handeln“', '„sich auf die Natur verlassen“', '„nicht beten, wenn es gut geht“'],
        },
      ],
      reveal: {
        h: 'Gebet — in jeder Lage',
        p: 'Jaakow ist ein Erzvater, G-ttes „Wagen“, und sieht im Geschehen das Ganze: das Exil, einen Hinweis auf 210 Jahre („zieht hinab“ — redu). Die Söhne sind „Söhne“ und sehen darin nur das Einzelne: ihre Schuld. Aber die Tora ist ewig, und „die Taten der Väter sind ein Zeichen für die Söhne“: Chanukka hat uns gelehrt, dass eine Rettung, die von außen wie ein natürlicher Sieg im Krieg aussah, in Wahrheit ein offenes Wunder war. Darum muss jeder Mensch, auch wenn alles „natürlich“ ist und „nichts fehlt“, beten — und wird dann sehen, dass das Natürliche ein in der Natur verborgenes Wunder ist.',
      },
      lessons: [
        {
          h: 'Jaakow sieht mehr',
          b: `<p>Jaakow sagt zu seinen Söhnen: „Zieht dorthin hinab“ — und Raschi erklärt: Im Wort „redu“ (zieht hinab) liegt ein Hinweis auf die 210 Jahre, die die Ägypter die Kinder Israels knechten würden.<sup data-src="gen-42-2"></sup> Jaakow sagte es ihnen nicht offen, sah aber im Geschehen den Zusammenhang mit dem künftigen Exil.</p><p>Die Söhne sahen nur das Einzelne: Unglück, das über sie selbst gekommen war, für jeden die Strafe für den Verkauf Josefs.</p>`,
        },
        {
          h: 'Die Väter — ein „Wagen“',
          b: `<p>Die Erzväter sind die drei Väter Israels. Sie sind G-ttes „Wagen“, und in allem, was ihnen geschieht, sehen sie, was ihre Söhne betrifft: „Die Taten der Väter sind ein Zeichen für die Söhne.“</p><p>Die Stämme dagegen sind „Söhne“; sie sahen den allgemeinen Sinn nicht. In der Sprache der Chassidut sind sie der „untere Wagen“, verbunden mit den Welten und ihren Grenzen, Jaakow aber ist der „obere Wagen“, der in jeder Sache sieht, wie sie über den Grenzen der Natur steht. Darum sahen sie das Einzelne und er das Ganze.</p>`,
        },
        {
          h: 'Chanukka: ein von der Natur verborgenes Wunder',
          b: `<p>Das hängt auch mit Chanukka zusammen (Mikez wird immer in seinen Tagen gelesen). Die Rettung von Chanukka kam durch einen Krieg: Der Rambam beschreibt, wie die Hasmonäer die Griechen besiegten und Israel retteten. Von außen sieht das wie ein natürlicher Sieg aus.</p><p>In Wahrheit aber waren es offene Wunder, über der Natur: „die Starken in den Händen der Schwachen“. Außen — Natur, innen — ein Wunder. So auch in unserem Vers: Was natürlich scheint, ist ein von der Natur verborgenes Wunder.</p>`,
        },
        {
          h: 'Gebet in jeder Lage',
          b: `<p>Daraus folgt eine Lehre für jeden Menschen. Die Tora ist ewig, und „die Taten der Väter sind ein Zeichen für die Söhne“; schon der Midrasch erklärt diesen Vers als Erzählung von den Exilen Israels.</p><p>Was immer ein Mensch tut, auch wenn es natürlich scheint, soll er auf natürlichem Weg handeln, denn „der Ewige, dein G-tt, wird dich segnen in allem, was du tust“.<sup data-src="deut-15-18"></sup> Er muss aber wissen: Das Natürliche ist nur ein Gewand, und neben der Mühe ist das Gebet nötig. Und nicht als Zusatz — als Hauptsache. Und selbst wenn er meint, dass ihm „nichts fehlt“, ist auch das ein Mangel, für den er beten muss.</p>`,
        },
        {
          h: 'Wunder — wie in den Tagen des Auszugs aus Ägypten',
          b: `<p>So wird der Mensch sehen, dass seine natürlichen Angelegenheiten Wunder sind, in die Natur gekleidet: Er wird verstehen, dass „Er allein Wunder tut“ und dass „der, dem das Wunder geschieht, es nicht erkennt“. Das sind Wunder, die mit G-tt selbst verbunden sind, über der Natur.</p><p>Und so bis zu den Wundern und großen Zeichen, die mit dem Kommen des Moschiach geschehen werden: „Wie in den Tagen deines Auszugs aus dem Land Ägypten, will ich ihm Wunder zeigen.“<sup data-src="micah-7-15"></sup> Bald, in unseren Tagen.</p>`,
        },
      ],
      reflection: 'Was in meinem Leben sieht nach „bloßer Natur“ aus? Wie würde ich darum beten, wenn ich darin ein Wunder sähe?',
      takeaways: [
        'Jaakow sieht das Ganze — das Exil (redu — 210 Jahre); die Söhne sehen das Einzelne — ihre Schuld.',
        '„Die Taten der Väter sind ein Zeichen für die Söhne“: Die Väter sind ein „Wagen“.',
        'Chanukka: Die Rettung sah von außen nach Krieg aus, war aber in Wahrheit offene Wunder.',
        'In jeder Lage beten, auch wenn „nichts fehlt“: Das Natürliche ist ein von der Natur verborgenes Wunder.',
      ],
      puzzle: {
        q: 'Bring den Weg der Lektion in Ordnung.',
        pieces: ['Jaakow sieht das Ganze', 'Die Söhne sehen das Einzelne', 'Chanukka: Wunder in der Natur', 'Gebet in jeder Lage', 'Wunder wie beim Auszug aus Ägypten'],
        meaning: 'Von der Frage an Raschi zum Leben: Auch im Natürlichen ist Gebet nötig, und dann sieht man das Wunder.',
      },
    },
  ],
  final: {
    title: 'Die Untersuchung ist gelöst',
    allSolved:
      'Alle vier Rätsel sind gelöst. Jaakow sagt: „Jetzt fehlt euch nichts mehr außer dem Gebet“ — weil die Söhne keine Not sahen, sondern eine gewöhnliche Sache; und selbst im Gewöhnlichen ist Gebet nötig. Er spricht in der Sprache des Segens, betet aber selbst. Chanukka lehrt: Das Natürliche ist ein von der Natur verborgenes Wunder.',
  },
  puzzle: {
    q: 'Bring den Weg der Rede in Ordnung.',
    pieces: ['Eine Frage an Raschi', 'Gebet oder Segen', 'Was die Brüder sahen', 'Chanukka: Wunder in der Natur', 'Gebet in jeder Lage'],
    meaning: 'Von den seltsamen Worten „außer dem Gebet“ zu den Lehren: in jeder Lage beten — und du wirst ein Wunder sehen.',
  },
  audience: 'Ab 12 Jahren: der Abschnitt Mikez, Chanukka, Gebet und Segen, Raschis Worte. Jüngere — zusammen mit einem Erwachsenen.',
  practice:
    'In dieser Woche, in den Tagen von Chanukka: Such dir etwas aus, das du „ganz natürlich“ tust und wofür du meinst, alles zu haben — und sprich ein Gebet darüber. Und wenn du die Chanukka-Lichter anzündest, denk daran: Hinter einem natürlichen Sieg — ein offenes Wunder.',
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
