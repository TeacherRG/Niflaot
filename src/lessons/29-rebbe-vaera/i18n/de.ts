import type { LessonText } from '../../types';

const de: LessonText = {
  title: 'Ein Stab, keine Schlange',
  hero: {
    heading:
      'Vor Pharao wurde Aharons Stab zu einer Schlange — und die Stäbe der ägyptischen Weisen auch. Aber dann sagt die Tora: „Und Aharons <i>Stab</i> verschlang.“ Wer hat denn nun verschlungen — eine Schlange oder ein Stück Holz? Und warum ist das so wichtig?',
    author: 'nach einer Rede des Lubawitscher Rebben · Likkutej Sichot, Bd. 26, Waera 2',
    intro:
      'Mosche und Aharon stehen vor Pharao. Er verlangt ein Wunder — und er sieht es. Raschi erklärt es in einer einzigen Zeile. Dass es „ein Wunder in einem Wunder“ war, sagt er nicht. Finde zusammen mit dem Rebben heraus, warum er schweigt. Und erfahre, was ein Stab ohne Zorn uns lehrt: wie man mit einem Menschen spricht, der einen Fehler macht.',
  },
  summary:
    'Aharon warf seinen Stab hin, und er wurde zu einer Schlange. Die Weisen Ägyptens taten dasselbe. Dann „verschlang Aharons Stab ihre Stäbe“. Raschi: „Nachdem er wieder ein Stab geworden war, verschlang er sie alle.“ Die Gemara nennt das „ein Wunder in einem Wunder“. Raschi sagt das nicht, obwohl er beim Hagel genau so schreibt. Der Rebbe erklärt: Die Plagen waren Schläge, und an ihren vielen Wundern erkannte man, von wem sie kommen. Das Zeichen mit dem Stab hatte einen anderen Zweck. Es sollte zeigen: Der, der Mosche geschickt hat, hat Macht und herrscht. Eine Schlange, die Schlangen verschlingt, zeigt das nicht so klar — so sind Schlangen eben. Ein Stab ist das Zeichen eines Herrschers. Darum musste der Stab verschlingen. Und das lehrt auch uns etwas. Man bringt einen Menschen mit Liebe der Tora näher. Und wenn man einmal streng sprechen muss, dann darf das nur „Aharons Stab“: einer, der liebt — und ohne einen Tropfen von dem Zorn, den eine Schlange hat.',
  glossary: {},
  riddles: [
    {
      title: 'Wer hat verschlungen?',
      cond: `<p>Aharon wirft seinen Stab vor Pharao hin, und der Stab wird zu einer Schlange. Die Weisen Ägyptens werfen ihre Stäbe hin, und auch sie werden zu Schlangen.<sup data-src="ex-7-10"></sup> Und dann geschieht etwas, was niemand erwartet hat:</p><p class="verse" dir="rtl" lang="he">ויבלע מטה אהרן את מטתם</p><p>„Und Aharons Stab verschlang ihre Stäbe.“<sup data-src="ex-7-12"></sup> Aber gerade eben war der Stab doch eine Schlange! Wer hat also verschlungen — die Schlange oder der Stab?</p>`,
      steps: [
        {
          q: 'Was wird Pharao von Mosche und Aharon verlangen?',
          hint: 'Er wird einen Beweis wollen.',
          opts: ['„ein Wunder“', '„Gold“', '„Wasser“', '„Pferde“'],
        },
        {
          q: 'Wozu wurde Aharons Stab?',
          hint: 'Das Tier kriecht auf dem Bauch.',
          opts: ['„zu einer Schlange“', '„zu einem Löwen“', '„zu einem Frosch“', '„zu einem Adler“'],
        },
        {
          q: 'Wer hat nach den Worten des Verses die Stäbe der Weisen verschlungen?',
          hint: 'Lies den Vers Wort für Wort.',
          opts: ['„Aharons Stab“', '„Aharons Schlange“', '„die Weisen Ägyptens“', '„der Nil“'],
        },
        {
          q: 'Was geschah nach Raschi, bevor der Stab verschlang?',
          hint: 'Raschi beginnt mit dem Wort „nachdem…“.',
          opts: ['„er wurde wieder ein Stab“', '„er wurde sehr groß“', '„er lief vor Pharao weg“', '„er schlief ein“'],
        },
        {
          q: 'Woher weiß Raschi das? In der Tora steht nicht, dass die Schlange wieder ein Stab wurde.',
          hint: 'Welches Wort steht im Vers — und welches nicht?',
          opts: ['„da steht ‚Stab‘ und nicht ‚Schlange‘“', '„es gab gar keine Schlangen“', '„die Schlange hatte keinen Hunger“', '„Pharao hat es gesagt“'],
        },
      ],
      reveal: {
        h: 'Ein Stück Holz, das verschlingt',
        p: 'Man könnte denken: Die Schlange hat verschlungen, und „Stab“ heißt sie nur, weil sie vorher einer war. Raschi sagt: Nein, versteh den Vers so, wie er dasteht. „Nachdem er wieder ein Stab geworden war, verschlang er sie alle.“<sup data-src="rashi-ex-7-12"></sup> Eine Schlange verschlingt eine Schlange — das kommt vor. Aber ein Holzstab, der verschlingt? So etwas gibt es in der Natur nicht.',
      },
      lessons: [
        {
          h: 'Was bei Pharao geschah',
          b: `<p>Der Allmächtige sagte es Mosche und Aharon voraus: Pharao wird sagen „Gebt ein Wunder“, und dann soll Aharon seinen Stab nehmen und hinwerfen.<sup data-src="ex-7-9"></sup> So war es auch: Der Stab wurde zu einer Schlange. Pharao rief seine Weisen, und sie taten dasselbe.<sup data-src="ex-7-10"></sup></p><p>Es sah nach einem Unentschieden aus. Aber die Tora beendet die Geschichte mit den Worten: „Und Aharons Stab verschlang ihre Stäbe.“<sup data-src="ex-7-12"></sup></p>`,
        },
        {
          h: 'Eine Zeile von Raschi',
          b: `<p>Die Tora erzählt nicht, dass Aharons Schlange wieder ein Stab wurde. Darum könnte man meinen: Die <b>Schlange</b> hat verschlungen. Und „Stäbe“ heißen sie alle nur, weil sie vorher Stäbe waren — seiner und die der Ägypter.</p><p>So versteht Raschi es nicht. Da steht „Stab“, also ist ein Stab gemeint: „Nachdem er wieder ein Stab geworden war, verschlang er sie alle.“<sup data-src="rashi-ex-7-12"></sup> Hätte die Schlange verschlungen, dann hätte die Tora gesagt: „Und Aharons <i>Schlange</i> verschlang.“</p><p><b>Erklärung.</b> Merken wir uns zwei Fragen. Wenn das ein so erstaunliches Wunder ist — warum sagt Raschi nicht, dass es erstaunlich ist? Und warum war es dem Allmächtigen wichtig, dass gerade der Stab verschlingt?</p>`,
        },
      ],
      reflection: 'Lese oder höre ich manchmal nur „ungefähr“ — und verpasse das eine Wort, auf das es ankommt?',
      takeaways: [
        'Aharon warf seinen Stab hin, und er wurde zu einer Schlange. Die Weisen Ägyptens taten dasselbe.',
        'Im Vers steht: „Der <b>Stab</b> verschlang“ — nicht „die Schlange“.',
        'Raschi: Zuerst wurde er wieder ein Stab, und erst dann verschlang er sie alle.',
      ],
      puzzle: {
        q: 'Setze zusammen, was geschah.',
        pieces: ['„Gebt ein Wunder“', 'Der Stab wurde zu einer Schlange', 'Die Weisen taten dasselbe', 'Die Schlange wurde wieder ein Stab', 'Der Stab verschlang sie alle'],
        meaning: 'Das letzte Wort hatte nicht die Schlange, sondern der Stab.',
      },
    },
    {
      title: 'Warum schweigt Raschi?',
      cond: `<p>Die siebte Plage ist der Hagel. Und was für ein Hagel!</p><p class="verse" dir="rtl" lang="he">ואש מתלקחת בתוך הברד</p><p>„Und Feuer loderte mitten im Hagel.“<sup data-src="ex-9-24"></sup> Raschi ruft: „Ein Wunder in einem Wunder!“<sup data-src="rashi-ex-9-24"></sup> Mit denselben Worten spricht die Gemara über Aharons Stab: „ein Wunder in einem Wunder“.<sup data-src="shabbat-97a-7"></sup> Aber Raschi zur Tora <b>schweigt</b> darüber. Warum sagt er es beim Hagel und nicht beim Stab?</p>`,
      steps: [
        {
          q: 'Was brannte im Hagel?',
          hint: 'Hagel ist Wasser. Womit verträgt sich Wasser sonst nicht?',
          opts: ['„Feuer“', '„Sand“', '„Frösche“', '„Sterne“'],
        },
        {
          q: 'Wie nennt Raschi so einen Hagel?',
          hint: 'Feuer und Wasser „machten Frieden“, um den Willen ihres Schöpfers zu tun.',
          opts: ['„ein Wunder in einem Wunder“', '„der Lauf der Welt“', '„ein Traum“', '„Zauberei“'],
        },
        {
          q: 'Am brennenden Dornbusch wurde auch Mosches Stab zu einer Schlange. Wie wurde sie wieder ein Stab?',
          hint: 'Der Allmächtige sagte: „Strecke deine Hand aus und fasse…“',
          opts: ['„Mosche fasste sie am Schwanz“', '„Mosche rief Aharon“', '„Mosche warf sie ins Wasser“', '„Mosche wartete bis zum Morgen“'],
        },
        {
          q: 'Und wie wurde Aharons Schlange vor Pharao wieder ein Stab?',
          hint: 'Die Tora erzählt nicht, dass jemand dafür etwas getan hat.',
          opts: ['„von selbst, als das Zeichen vorbei war“', '„Aharon fasste sie am Schwanz“', '„die Weisen verwandelten sie zurück“', '„Pharao befahl es“'],
        },
        {
          q: 'Welches andere Wunder in Ägypten endete von selbst, ohne ein neues Wunder?',
          hint: 'Das Wunder machte das Wasser jeden Augenblick anders. Als das Wunder aufhörte, war auch das vorbei.',
          opts: ['„das Blut wurde wieder Wasser“', '„Mosches Hand wurde gesund“', '„der Dornbusch brannte“', '„das Manna fiel“'],
        },
      ],
      reveal: {
        h: 'Das Wunder war vorbei — und alles kehrte zurück',
        p: 'Vielleicht ist das erste Wunder, dass die Schlange wieder ein Stab wurde, und das zweite, dass der Stab verschlang? Der Rebbe antwortet: Nach dem einfachen Sinn des Verses war die Rückkehr kein eigenes Wunder. Am Dornbusch musste Mosche die Schlange am Schwanz fassen.<sup data-src="ex-4-3"></sup> Hier steht davon kein Wort. Das Zeichen war also gezeigt, man brauchte es nicht mehr — und die Schlange wurde <b>von selbst</b> wieder, was sie war. Aber wir sind noch nicht fertig: Für „ein Wunder in einem Wunder“ gibt es noch andere Erklärungen.',
      },
      lessons: [
        {
          h: 'Raschi zählt gern Wunder',
          b: `<p>Vielleicht zählt Raschi einfach keine Wunder, weil er nur den einfachen Sinn erklärt? Nein! Beim Hagel schreibt er „ein Wunder in einem Wunder“<sup data-src="rashi-ex-9-24"></sup> und bei den Geschwüren „da sind also viele Wunder“.<sup data-src="rashi-ex-9-8-4"></sup> Und man versteht, warum. Der Allmächtige sagte: „Ich werde Meine Zeichen und Meine Wunder im Land Ägypten vermehren.“<sup data-src="ex-7-3"></sup> Darum zeigt Raschi, wie viele es waren.</p><p>Dann erst recht beim Stab! Die Plagen waren vor allem eine Strafe. Der Stab aber war nur ein Zeichen, ein Wunder um des Wunders willen. Warum schweigt Raschi hier über das, was die Gemara sagt?<sup data-src="shabbat-97a-7"></sup></p>`,
        },
        {
          h: 'Zwei Arten von Wundern',
          b: `<p>Eine Erklärung für „ein Wunder in einem Wunder“ ist diese: Die Schlange wurde wieder ein Stab — ein Wunder. Und der Stab verschlang — noch ein Wunder. Aber der Rebbe zeigt: Nach dem einfachen Sinn ist das erste gar kein eigenes Wunder.</p><p>Es gibt zwei Arten von Wundern. Manchmal wird ein Ding wirklich etwas anderes. Dann braucht man ein <b>neues</b> Wunder, um es zurückzuholen. So war es mit Mosches Hand: Sie wurde weiß wie Schnee, und es brauchte noch ein Wunder, damit sie gesund wurde.<sup data-src="ex-4-6"></sup></p><p>Und manchmal hält das Wunder ein Ding jeden Augenblick anders, aber innen bleibt es, was es ist. So wurde das Wasser im Nil zu Blut.<sup data-src="ex-7-17"></sup> Wenn man das Wunder nicht mehr braucht, wird das Wasser <b>von selbst</b> wieder Wasser. Sagt die Tora nicht, dass ein neues Wunder das alte aufhob, dann war es einfach vorbei. So auch beim Stab: Er wurde von selbst wieder, was er war.</p>`,
        },
        {
          h: 'Und die anderen Erklärungen?',
          b: `<p>Der Maharscha, ein Erklärer der Gemara, bringt noch zwei. <b>Die erste:</b> Es ist schon ein Wunder, dass einer sie alle verschlang, auch als Schlange. Ja, eine Schlange kann eine Schlange verschlingen. Aber eine — alle auf einmal? <b>Die zweite:</b> Der Stab verschlang so viele Stäbe und wurde nicht dicker! Davon spricht der Midrasch: Man hätte aus ihnen zehn Garben machen können, und jeder, der ihn sah, sagte: „Das ist Aharons Stab.“<sup data-src="shemot-rabbah-9-7"></sup></p><p>Das sieht man auch in der Tora selbst. Später soll Mosche „den Stab, der zu einer Schlange wurde“ nehmen — genau denselben.<sup data-src="ex-7-15"></sup> Wäre er riesig geworden, hätte die Tora es wenigstens angedeutet.</p><p>Wunder gibt es hier also genug. Raschi hätte wenigstens „zwei Wunder“ oder „ein großes Wunder“ schreiben können. Und die Frage bleibt: <b>Warum schweigt er?</b></p>`,
        },
      ],
      reflection: 'Was in meinem Tag wird jeden Augenblick gehalten — und ich finde es ganz normal?',
      takeaways: [
        'Beim Hagel schreibt Raschi „ein Wunder in einem Wunder“, bei den Geschwüren „viele Wunder“ — und beim Stab schweigt er.',
        'Manche Wunder muss ein neues Wunder aufheben (Mosches Hand), andere enden von selbst (das Blut im Nil).',
        'Aharons Schlange wurde von selbst wieder ein Stab: Das Zeichen war vorbei.',
        'Der Stab verschlang alle Stäbe und wurde nicht dicker — und doch schreibt Raschi nichts davon.',
      ],
      puzzle: {
        q: 'Setze den Gedankengang zusammen.',
        pieces: ['Beim Hagel: „ein Wunder in einem Wunder“', 'Beim Stab schweigt Raschi', 'Er wurde von selbst wieder ein Stab', 'Aber er verschlang alle und wurde nicht dicker', 'Wunder gibt es — warum schweigt er?'],
        meaning: 'Raschi schweigt nicht, weil es wenige Wunder waren. Also geht es hier nicht vor allem um die Wunder.',
      },
    },
    {
      title: 'Was man Aharon nicht sagte',
      cond: `<p>Gehen wir zum Anfang zurück. Das sollte Mosche zu Aharon sagen:</p><p class="verse" dir="rtl" lang="he">קח את מטך והשלך לפני פרעה יהי לתנין</p><p>„Nimm deinen Stab und wirf ihn vor Pharao hin — er wird zu einer Schlange.“<sup data-src="ex-7-9"></sup> Und das war alles! Kein Wort davon, dass der Stab die anderen <b>verschlingen</b> wird. Der Allmächtige kann es nicht vergessen haben, und Er wusste auch, was die Weisen Ägyptens tun werden. Warum hat Er es also nicht gesagt?</p>`,
      steps: [
        {
          q: 'Was sollte Aharon mit dem Stab tun?',
          hint: '„Nimm deinen Stab und…“',
          opts: ['„ihn hinwerfen“', '„ihn verschlingen“', '„ihn zerbrechen“', '„ihn verstecken“'],
        },
        {
          q: 'Wovon sagt dieser Befehl nichts?',
          hint: 'Wie endete die Geschichte?',
          opts: ['„dass der Stab verschlingen wird“', '„vom Stab“', '„von Pharao“', '„von der Schlange“'],
        },
        {
          q: 'Wozu war dieses Wunder nach Raschi da?',
          hint: 'Raschi: „Ein Zeichen, um zu zeigen…“',
          opts: ['„um die Macht des Sendenden zu zeigen“', '„um Pharao zu unterhalten“', '„um Ägypten zu bestrafen“', '„um Zauberei zu lehren“'],
        },
        {
          q: 'Wovon spricht ein Stab in der Hand eines Herrschers?',
          hint: 'Mit einem Stab herrscht und führt man.',
          opts: ['„von Macht und Herrschaft“', '„von Müdigkeit“', '„von Reichtum“', '„vom Alter“'],
        },
        {
          q: 'Warum schreibt Raschi hier also nicht „ein Wunder in einem Wunder“?',
          hint: 'Wozu war das Zeichen da — zum Staunen oder um zu zeigen, wer hier herrscht?',
          opts: ['„es geht um die Herrschaft, nicht um die Zahl der Wunder“', '„das Wunder war klein“', '„es ist kein Wunder“', '„die Gemara hat das nie gesagt“'],
        },
      ],
      reveal: {
        h: 'Nicht „wie erstaunlich“, sondern „wer hier herrscht“',
        p: 'Raschi erklärt das Wort „Wunder“: „Ein Zeichen, um zu zeigen: Der, der euch schickt, hat Macht.“<sup data-src="rashi-ex-7-9"></sup> Dazu war der Stab da! Er sollte nicht zum Staunen bringen und nicht strafen. Er sollte Pharao schon vor den Plagen zeigen: Der Allmächtige herrscht über Ägypten. Das Verschlingen ist also keine Zugabe, sondern der <b>Kern</b> des Zeichens. Dass der Stab zur Schlange wurde, war nur die Vorbereitung. Und Raschi sagt genau das, worauf es ankommt: Der Stab, das Zeichen der Herrschaft, verschlang — und er verschlang sie <b>alle</b>.',
      },
      lessons: [
        {
          h: 'Wozu das Zeichen da war',
          b: `<p>Man könnte antworten: Der Stab musste verschlingen, weil die Weisen Ägyptens dasselbe taten. Aber der Allmächtige wusste das vorher, und doch wurde Aharon nichts gesagt.<sup data-src="ex-7-9"></sup></p><p>Die Antwort steht bei Raschi: „Ein Zeichen, um zu zeigen: Der, der euch schickt, hat <b>Macht</b>.“<sup data-src="rashi-ex-7-9"></sup> Die Erklärer sagen dazu: „Kraft und Herrschaft“. Gewiss, auch die Plagen zeigen Macht: „Und die Ägypter werden wissen, dass Ich der Ewige bin, wenn Ich Meine Hand über Ägypten ausstrecke.“<sup data-src="ex-7-5"></sup> Aber der Allmächtige wollte, dass man Seine Herrschaft schon <b>vor</b> den Plagen sieht — für sich allein, ohne jede Strafe.</p><p>Dass Aharons Stab die anderen verschlang, ist also keine Antwort an die Weisen und kein Zusatz. Es ist genau das Wunder, von dem es heißt: „Gebt ein Wunder.“</p>`,
        },
        {
          h: 'Warum gerade der Stab',
          b: `<p>Jetzt verstehen wir, warum die Schlange erst wieder ein Stab werden musste. Hätte eine <b>Schlange</b> verschlungen — ja, eine alle, das ist ein Wunder. Aber Schlangen verschlingen einander, das ist ihre Natur. So sagt es auch der Midrasch: „Eine Schlange verschlingt eine Schlange.“<sup data-src="shemot-rabbah-9-7"></sup> Man sieht dabei nicht so klar, wer herrscht.</p><p>Ein Stab aber ist das Holz, das ein Herrscher in der Hand hält. Wenn ein <b>Stab</b> verschlingt, sieht man nur eines: Die Macht gehört dem, der ihn geschickt hat.<sup data-src="ex-7-12"></sup></p>`,
        },
        {
          h: 'Warum Raschi schweigt — und warum er „alle“ sagt',
          b: `<p>Die Plagen sind Schläge. Damit man sieht, von wem sie kommen, gab es in ihnen viele Wunder. Raschi zählt sie: „ein Wunder in einem Wunder“.<sup data-src="rashi-ex-9-24"></sup> Das Zeichen mit dem Stab sollte aber nicht zeigen, wie viele Wunder der Allmächtige tun kann, sondern dass Er <b>herrscht</b>. Dafür genügt eine Zeile: „Nachdem er wieder ein Stab geworden war, verschlang er sie alle.“<sup data-src="rashi-ex-7-12"></sup></p><p>Damit löst sich noch ein Rätsel. Im Vers steht „ihre Stäbe“, aber Raschi schreibt „sie <b>alle</b>“. Die Erklärer sind sich nicht einig: Wurden auch die ägyptischen Schlangen wieder zu Stäben, oder wurden sie als Schlangen verschlungen? Raschi lässt das mit Absicht offen, denn es ist nicht wichtig. Wichtig ist: Von der Kraft der ägyptischen Weisen blieb <b>nichts</b> übrig.</p>`,
        },
      ],
      reflection: 'Wenn ich will, dass man mir zuhört — will ich dann beeindrucken, oder sage ich, was wirklich wichtig ist?',
      takeaways: [
        'Aharon erfuhr nicht, dass der Stab die anderen verschlingen wird — und das ist kein Zufall.',
        'Raschi: Ein Wunder ist ein Zeichen, dass der Sendende Macht hat und herrscht.',
        'Der Stab musste verschlingen: Er ist das Zeichen der Herrschaft. Schlangen verschlingen einander sowieso.',
        'Raschi zählt hier keine Wunder, denn es kommt nicht auf ihre Zahl an, sondern darauf, wer herrscht.',
      ],
      puzzle: {
        q: 'Setze die Antwort des Rebben zusammen.',
        pieces: ['Das Zeichen zeigt, wer herrscht', 'Ein Stab ist das Zeichen der Herrschaft', 'Darum wurde die Schlange wieder ein Stab', 'Der Stab verschlang sie alle', 'Die Zahl der Wunder ist hier nicht wichtig'],
        meaning: 'Raschi sagt genau so viel, wie nötig ist: Der Stab verschlang — und er verschlang sie alle.',
      },
    },
    {
      title: 'Aharons Stab heute',
      cond: `<p>Der Auszug aus Ägypten ist nicht nur Vergangenheit. Der Prophet spricht von der künftigen Erlösung:</p><p class="verse" dir="rtl" lang="he">כימי צאתך מארץ מצרים אראנו נפלאות</p><p>„Wie in den Tagen, als du aus dem Land Ägypten zogst, werde Ich ihm Wunder zeigen.“<sup data-src="micah-7-15"></sup> Und unsere Weisen lehren: „In jeder Generation soll ein Mensch sich so sehen, als wäre er selbst aus Ägypten gezogen.“<sup data-src="pesachim-116b-3"></sup> Was lehrt uns also der Stab, der die anderen Stäbe verschlang?</p>`,
      steps: [
        {
          q: 'Wie viele Plagen kamen über Ägypten?',
          hint: 'Man zählt sie in der Pessach-Nacht auf.',
          opts: ['„zehn“', '„sieben“', '„drei“', '„vierzig“'],
        },
        {
          q: 'Was war das Zeichen mit dem Stab, das vor den Plagen kam?',
          hint: 'Die Plagen brachen Ägypten Stufe um Stufe. Der Stab aber verschlang alle auf einmal.',
          opts: ['„die Vorbereitung auf alle Plagen“', '„die letzte Plage“', '„eine Belohnung für Pharao“', '„das Ende des Exils“'],
        },
        {
          q: 'Wessen Stab war das — was für ein Mensch war Aharon?',
          hint: '„Sei von den Schülern Aharons…“',
          opts: ['„er liebte den Frieden“', '„er war ein Krieger“', '„er war ein reicher Kaufmann“', '„er war ein Jäger“'],
        },
        {
          q: 'Der Stab verschlang, nicht die Schlange. Was ist an einem Stab anders als an einer Schlange?',
          hint: 'Eine Schlange macht Angst und beißt. Und ein Stück Holz?',
          opts: ['„in ihm ist kein Zorn“', '„er ist länger“', '„er ist aus Gold“', '„er ist schneller“'],
        },
        {
          q: 'Der Midrasch erzählt, was mit dem Stab geschah, der so viele Stäbe verschlang. Was war das?',
          hint: 'Jeder, der ihn sah, sagte: „Das ist Aharons Stab.“',
          opts: ['„er wurde nicht dicker“', '„er brach entzwei“', '„er wurde zu Gold“', '„er verschwand“'],
        },
      ],
      reveal: {
        h: 'Fest — aber ohne Schlange im Inneren',
        p: 'Man bringt einen Menschen mit Liebe der Tora näher, wie Aharon.<sup data-src="avot-1-12"></sup> Aber manchmal ist jemand so weit weg, dass er sanfte Worte nicht hört. Dann muss man etwas Festes sagen. Die Tora lehrt, <b>wer</b> das darf und <b>wie</b>. Wer — „<b>Aharons</b> Stab“: einer, der voll Liebe ist. Wie — als „<b>Stab</b>“ und nicht als Schlange: ohne Zorn, ohne stechen zu wollen, ohne zu denken „schaut mich an“. Und danach wurde der Stab „nicht dicker“:<sup data-src="shemot-rabbah-9-7"></sup> Er nahm nichts für sich.',
      },
      lessons: [
        {
          h: 'Zuerst das Ganze, dann die Teile',
          b: `<p>Die Chassidut erklärt: Die Plagen mussten den Stolz Ägyptens brechen. Es gibt eine Kraft, die man „Klipa“ nennt, „Schale“. Sie fühlt sich so, als wäre sie aus sich selbst da und brauchte niemanden. Die Wunder zeigten: Das stimmt nicht. Jeden Augenblick bekommt sie ihr Leben vom Allmächtigen.</p><p>Dieser Stolz hat zehn Stufen, darum gab es zehn Plagen: Jede brach eine Stufe. Aber zuerst musste das <b>Ganze</b> gebrochen werden. Das tat der Stab: Er „verschlang ihre Stäbe“.<sup data-src="ex-7-12"></sup> Was verschlungen ist, gibt es für sich allein nicht mehr. Danach konnten die Plagen die Arbeit beenden, Stufe um Stufe.</p>`,
        },
        {
          h: 'Regel eins: Aharon',
          b: `<p>Die Tora ist ewig, und der Auszug aus Ägypten geschieht in jedem Leben.<sup data-src="pesachim-116b-3"></sup> Wenn du einem anderen Juden helfen willst, der Tora näherzukommen, dann beginne mit Liebe: „Die rechte Hand bringt näher.“ So war Aharon: „Er liebt den Frieden und strebt nach Frieden, er liebt die Menschen und bringt sie der Tora näher.“<sup data-src="avot-1-12"></sup></p><p>Der Alte Rebbe schreibt in der Tanja: Auch die, die der Tora fern sind, soll man „mit starken Banden der Liebe“ heranziehen.<sup data-src="tanya-32-5"></sup> Und wenn man die Taten eines Menschen nicht lieben kann, soll man Erbarmen mit ihm im Herzen wecken: „Und das Erbarmen hebt den Hass auf und weckt die Liebe.“<sup data-src="tanya-32-6"></sup></p><p>Aber manchmal ist das Gute in einem Menschen sehr tief versteckt. Dann muss man streng sprechen, damit sein Trotz „verschlungen“ wird. Der Rebbe warnt: Das darf nur „<b>Aharons</b> Stab“. Nur wer ganz Güte und Liebe ist, darf so handeln. Dann ist klar, dass auch seine Strenge aus Liebe kommt und nicht aus einem schlechten Charakter.</p>`,
        },
        {
          h: 'Regel zwei: ein Stab, keine Schlange',
          b: `<p>Es genügt nicht, dass der <b>Grund</b> die Liebe ist. Auch das strenge Wort selbst muss ein „Stab“ sein und keine „Schlange“. Eine Schlange macht von Natur aus Angst und schadet. Ein Stab ist einfach Holz: Er ist nicht zornig und will nichts für sich. So muss es auch hier sein: kein Zorn, kein Ärger, nicht einmal das Gefühl „Ich habe ihn gebessert“. Darum wurde der Stab „nicht dicker“.<sup data-src="shemot-rabbah-9-7"></sup></p><p>Dann ist es auch für den gut, der „verschlungen“ wurde. Er wird selbst ein Teil von „Aharons Stab“: ein Schüler Aharons, der den Frieden liebt und die Menschen der Tora näherbringt.<sup data-src="avot-1-12"></sup></p>`,
        },
        {
          h: 'Und das bringt die Erlösung näher',
          b: `<p>Warum sind wir noch im Exil? Der Zweite Tempel wurde wegen grundlosem Hass zerstört.<sup data-src="yoma-9b-8"></sup> Also nimmt grundlose <b>Liebe</b> die Ursache des Exils weg.</p><p>So beendet der Rebbe die Rede: Und sofort kommt die Erlösung, und „wie in den Tagen, als du aus dem Land Ägypten zogst, werde Ich ihm Wunder zeigen“.<sup data-src="micah-7-15"></sup></p><p><b>Erklärung.</b> Die Rede erlaubt nicht jedem, streng mit anderen zu sein. Im Gegenteil: Sie stellt solche Bedingungen, dass man immer bei sich selbst anfangen muss.</p>`,
        },
      ],
      reflection: 'Als ich zuletzt jemanden verbessert habe — sprach da „Aharons Stab“ oder ein bisschen die „Schlange“?',
      takeaways: [
        'Jede Plage brach eine Stufe von Ägyptens Stolz, und der Stab „verschlang“ schon vorher das Ganze.',
        'Man bringt einen Menschen mit Liebe der Tora näher — wie Aharon.',
        'Ein strenges Wort darf nur sagen, wer liebt — und ohne einen Tropfen Zorn: ein „Stab“, keine „Schlange“.',
        'Der Stab verschlang so viel und wurde nicht dicker: Er nahm nichts für sich.',
        'Die Liebe zum anderen bringt die Erlösung näher.',
      ],
      puzzle: {
        q: 'Setze die Lehre der Rede zusammen.',
        pieces: ['Zuerst die Liebe, wie bei Aharon', 'Manchmal braucht es ein festes Wort', 'Aber ein „Stab“, keine „Schlange“', 'Ohne Zorn und ohne „ich“', 'Und das bringt die Erlösung näher'],
        meaning: 'Kraft ohne Zorn und Festigkeit ohne Stolz — das ist Aharons Stab.',
      },
    },
  ],
  final: {
    title: 'Das Rätsel ist gelöst',
    allSolved:
      'Alle vier Rätsel sind gelöst. Nicht die Schlange hat verschlungen, sondern der Stab, das Zeichen der Herrschaft. Das Wunder sollte zeigen, wer herrscht, und nicht, wie viele Wunder es geben kann. Darum zählt Raschi sie hier nicht. Und uns hat Aharons Stab eine Regel gelassen: Bring Menschen mit Liebe näher. Und wenn du etwas Festes sagen musst, dann ohne Zorn und nicht für dich selbst.',
  },
  puzzle: {
    q: 'Setze den Weg der Rede zusammen.',
    pieces: ['„Aharons Stab verschlang“', 'Raschi sagt nicht „ein Wunder in einem Wunder“', 'Das Zeichen zeigt, wer herrscht', 'Darum ein Stab, keine Schlange', 'Fest sprechen — nur mit Liebe'],
    meaning: 'Von einem Wort im Vers — „Stab“ — bis dahin, wie wir miteinander sprechen.',
  },
  audience: 'Ab 12 Jahren: der Wochenabschnitt Waera, der Stab und die Schlangen, die zehn Plagen, Raschi. Für Jüngere — zusammen mit Erwachsenen.',
  practice:
    'Bevor du diese Woche jemanden verbesserst, halte an und frage dich: Bin ich gerade ein „Stab“ oder eine „Schlange“? Wenn Zorn in dir ist, warte, bis er vorbei ist. Und beginne mit einem guten Wort oder mit Hilfe, wie Aharon.',
  highlight: '„Nachdem er wieder ein Stab geworden war, verschlang er sie alle“ — Raschi zu Schemot 7,12.',
  share: ({ score, max, time, grid, allSolved, site }) => `✨ Vor Pharao wurde Aharons Stab zu einer Schlange. Aber die anderen verschlang nicht die Schlange, sondern… der Stab! Warum ist das so wichtig?

Ich ermittle mit dem Lubawitscher Rebben — „Niflaot des Rebben“, Wochenabschnitt Waera. ${allSolved ? 'Alle vier Rätsel sind gelöst:' : 'Mein Weg bisher:'}

✦ ${score} von ${max} Punkten · ⏱ ${time}
${grid}

Vier Rätsel: ein Stab, der verschlingt, Raschis Schweigen, ein Befehl ohne das letzte Wort und ein Stab ohne Zorn.
Spiel mit 👉 ${site}`,
  source:
    'Die Ermittlung folgt einer Rede des Lubawitscher Rebben (Likkutej Sichot, Bd. 26, Waera 2; Reden am Schabbat Waera 5742 und 5745) in der hebräischen Übersetzung; nacherzählt vom Projekt.',
};

export default de;
