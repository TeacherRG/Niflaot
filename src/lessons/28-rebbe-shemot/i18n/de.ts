import type { LessonText } from '../../types';

const de: LessonText = {
  title: 'Wie ist Sein Name?',
  hero: {
    heading:
      'Mosche geht mit einer guten Nachricht zu seinem Volk — und weiß schon, was man ihn fragen wird: „<i>Wie ist Sein Name?</i>“ Kannte Israel den Namen des G-ttes seiner Väter denn nicht? Und warum endet die Antwort über den Namen mit einem Wort, in dem ein Buchstabe fehlt?',
    author: 'nach einer Rede des Lubawitscher Rebben · Likkutej Sichot, Bd. 26, Schemot 3',
    intro:
      'Am brennenden Dornbusch schickt G-tt Mosche, Israel aus Ägypten zu führen. Mosche fragt, was er dem Volk antworten soll, und hört zwei Antworten, eine nach der anderen. In der zweiten bemerkt Raschi einen fehlenden Buchstaben und sagt: „Verbirg ihn.“ Finde zusammen mit dem Rebben heraus, was das Volk wirklich fragte, warum es zwei Antworten gibt — und wo die Barmherzigkeit war, als es so schwer war.',
  },
  summary:
    'Mosche sagt zu G-tt: Das Volk wird fragen: „Wie ist Sein Name?“ Die erste Antwort lautet: „Ich werde sein, der Ich sein werde“; die zweite: „Der Ewige, der G-tt eurer Väter… das ist Mein Name für immer, und das ist Mein Gedenken von Geschlecht zu Geschlecht.“ Raschi erklärt: Das Wort לעלם ist ohne Waw geschrieben — „verbirg ihn“; den Namen liest man nicht so, wie man ihn schreibt. Der Rebbe fragt: Was hat eine Leseregel damit zu tun, wenn Mosche wissen wollte, was er dem Volk sagen soll? Und er antwortet: „Wie ist Sein Name?“ ist keine Frage von Menschen, die es nicht wissen, sondern ein Schrei: Was für ein „Name“ ist das, was für eine Führung der Welt, wenn Er ein solches Exil zugelassen hat? Darauf sagt G-tt: „Ich werde mit ihnen sein in dieser Not“ — Er hat sich nicht abgewandt; Er selbst ist sozusagen in ihrer Not. Und warum gibt es die Not? Weil die Barmherzigkeit — der Name aus vier Buchstaben — im Exil verborgen ist. Aber sie ist da, und Israel deckt sie auf, wenn es den Namen erwähnt. In der künftigen Erlösung wird es nichts mehr zu verbergen geben: Man wird den Namen lesen, wie er geschrieben ist.',
  glossary: {},
  riddles: [
    {
      title: 'Ein Wort ohne einen Buchstaben',
      cond: `<p>Am brennenden Dornbusch sagt G-tt zu Mosche, was er den Kindern Israels sagen soll: „Der Ewige, der G-tt eurer Väter, hat mich zu euch geschickt“ — und fügt hinzu:</p><p class="verse" dir="rtl" lang="he">זה שמי לעלם וזה זכרי לדר דר</p><p>„Das ist Mein Name für immer, und das ist Mein Gedenken von Geschlecht zu Geschlecht.“<sup data-src="ex-3-15"></sup> Raschi bleibt beim Wort „für immer“ stehen: „Das Waw fehlt — um zu sagen: Verbirg ihn.“<sup data-src="rashi-ex-3-15"></sup> Was wird hier verborgen — und warum spricht Raschi überhaupt von einem fehlenden Buchstaben?</p>`,
      steps: [
        {
          q: 'Welcher Buchstabe fehlt im Wort לעלם?',
          hint: '„Für immer“ schreibt man sonst לעולם.',
          opts: ['„Waw“', '„Jud“', '„Lamed“', '„Alef“'],
        },
        {
          q: 'Wie liest Raschi dieses Wort ohne den Buchstaben?',
          hint: 'Dieselben Buchstaben wie im Wort Heelem — Verborgenheit.',
          opts: ['„verbirg ihn“', '„verkünde ihn“', '„vergiss ihn“', '„lösche ihn aus“'],
        },
        {
          q: 'Was genau heißt „verbirg“?',
          hint: 'Der Vers geht weiter: „und das ist Mein Gedenken“ — man erwähnt den Namen also doch.',
          opts: ['„nicht lesen, wie er geschrieben ist“', '„gar nicht erwähnen“', '„nicht aufschreiben“', '„nur in der Nacht sagen“'],
        },
        {
          q: 'Wann erklärt Raschi, dass in einem Wort ein Buchstabe fehlt?',
          hint: 'Raschi erklärt den einfachen Sinn; ein fehlender Buchstabe allein stört ihn nicht.',
          opts: ['„wenn der Vers eine Frage aufwirft“', '„immer“', '„nie“', '„nur in Tehillim“'],
        },
        {
          q: 'Wessen Worte bringt Raschi als Beweis?',
          hint: '„Ewiger, Dein Name ist für immer; Ewiger, Dein Gedenken ist von Geschlecht zu Geschlecht.“',
          opts: ['„Dawids“', '„Schlomos“', '„Josefs“', '„Aharons“'],
        },
      ],
      reveal: {
        h: 'Vier Fragen an Raschi',
        p: 'Den Namen G-ttes schreibt man mit den einen Buchstaben und liest ihn anders — das weiß schon ein Fünfjähriger, der Chumasch lernt. So versteht Raschi den Vers: „Verbirg ihn, damit man ihn nicht liest, wie er geschrieben ist“,<sup data-src="rashi-ex-3-15"></sup> „und das ist Mein Gedenken — Er lehrte ihn, wie man ihn liest“.<sup data-src="rashi-ex-3-15-2"></sup> Doch der Rebbe fragt: Warum steht das hier? Mosche wollte wissen, was er dem Volk antworten soll — nicht, wie man den Namen liest. Also gibt es im Vers selbst eine Schwierigkeit, die Raschi mit diesem Wort löst.',
      },
      lessons: [
        {
          h: 'Was Raschi sagt',
          b: `<p>G-tt sagt zu Mosche: „So sprich zu den Kindern Israels: Der Ewige, der G-tt eurer Väter… hat mich zu euch geschickt; das ist Mein Name für immer, und das ist Mein Gedenken von Geschlecht zu Geschlecht.“<sup data-src="ex-3-15"></sup> Raschi erklärt: „Für immer“ (לעלם) ist ohne Waw geschrieben, wie das Wort „Verborgenheit“: „Verbirg ihn, damit man ihn nicht liest, wie er geschrieben ist.“<sup data-src="rashi-ex-3-15"></sup></p><p>Und damit man nicht denkt, man dürfe den Namen überhaupt nicht aussprechen, geht der Vers weiter: „und das ist Mein Gedenken“. Raschi: „Er lehrte ihn, wie man ihn liest. Und so sagt Dawid: ‚Ewiger, Dein Name ist für immer; Ewiger, Dein Gedenken ist von Geschlecht zu Geschlecht.‘“<sup data-src="rashi-ex-3-15-2"></sup><sup data-src="ps-135-13"></sup> Die Gemara sagt es mit den Worten G-ttes selbst: „Nicht wie Ich geschrieben werde, werde Ich gelesen.“<sup data-src="pesachim-50a-21"></sup></p>`,
        },
        {
          h: 'Was hier schwer zu verstehen ist',
          b: `<p>Der Rebbe stellt vier Fragen. <b>Erstens:</b> Raschi erklärt gewöhnlich nicht, warum in einem Wort ein Buchstabe fehlt oder zu viel ist. Er tut es nur, wenn der Vers auch sonst schwer zu verstehen ist. Was ist hier schwer?</p><p><b>Zweitens:</b> Die Worte „das ist Mein Name“ führen die Antwort auf Mosches Frage weiter: „Was soll ich ihnen sagen?“ Wie kommt eine Regel hierher, wie man den Namen liest?</p><p><b>Drittens:</b> Diesen Namen hörten schon Awraham, Jizchak und Jaakow viele Male. Wenn man lehren musste, wie man ihn liest — warum nicht dort, wo er zum ersten Mal steht?</p><p><b>Viertens:</b> Warum betont Raschi, dass gerade <b>Dawid</b> es sagt?</p><p><b>Erklärung.</b> Alle vier Antworten werden sich als eine einzige zeigen: Der Vers spricht nicht nur davon, wie man den Namen liest, sondern auch davon, was das Volk im Exil fühlte.<sup data-src="ex-3-15"></sup></p>`,
        },
      ],
      reflection: 'Gibt es in meinem Leben etwas Gutes, das ich nicht gleich bemerkt habe — weil es verborgen war?',
      takeaways: [
        '„Das ist Mein Name für immer“: Das Wort לעלם ist ohne Waw geschrieben — „verbirg ihn“.',
        'Verbergen heißt nicht vergessen: Man erwähnt den Namen, liest ihn aber nicht so, wie man ihn schreibt.',
        'Raschi spricht nur dann von einem fehlenden Buchstaben, wenn der Vers selbst eine Erklärung braucht.',
      ],
      puzzle: {
        q: 'Setze den Weg der Frage zusammen.',
        pieces: ['„Das ist Mein Name für immer“', 'Das Waw fehlt', 'Raschi: „Verbirg ihn“', 'Doch Mosche fragte etwas anderes', 'Also ist im Vers etwas schwierig'],
        meaning: 'Der fehlende Buchstabe ist keine Kleinigkeit der Schreibung: Hinter ihm steht die Antwort auf Mosches Frage.',
      },
    },
    {
      title: 'Wussten sie es denn nicht?',
      cond: `<p>Mosche sagt: Ich komme zu den Kindern Israels und sage ihnen: „Der G-tt eurer Väter hat mich zu euch geschickt“ —</p><p class="verse" dir="rtl" lang="he">ואמרו לי מה שמו מה אמר אלהם</p><p>„und sie werden zu mir sagen: ‚Wie ist Sein Name?‘ Was soll ich ihnen sagen?“<sup data-src="ex-3-13"></sup> Aber Israel wusste doch vom G-tt seiner Väter! Und es wusste, dass Er die Erlösung versprochen hatte. Wonach wird das Volk also fragen?</p>`,
      steps: [
        {
          q: 'Von wem wusste Israel von G-tt und Seinem Namen?',
          hint: 'Mosche sagt zu ihnen: „der G-tt eurer…“.',
          opts: ['„von den Stammvätern“', '„vom Pharao“', '„von Jitro“', '„von den Weisen Ägyptens“'],
        },
        {
          q: 'Welche Worte erinnerten das Volk daran, dass die Erlösung kommt?',
          hint: 'Josef sagte sie vor seinem Tod und ließ seine Brüder schwören.',
          opts: ['„bringt meine Gebeine hinauf“', '„geh aus deinem Land“', '„werft ihn in den Fluss“', '„zieh deine Schuhe aus“'],
        },
        {
          q: 'Was sagen uns die verschiedenen Namen G-ttes in der Tora?',
          hint: 'Im Midrasch heißt es: „Nach Meinen Taten werde Ich genannt.“',
          opts: ['„wie Er die Welt führt“', '„wie die Buchstaben aussehen“', '„wo der Mischkan steht“', '„wie viele Tage der Weg dauert“'],
        },
        {
          q: 'Welche Eigenschaft sieht Raschi in dem Namen, mit dem die Tora beginnt: „Am Anfang erschuf G-tt“?',
          hint: 'Zuerst wollte Er die Welt nur mit ihr erschaffen, aber die Welt hätte nicht bestehen können.',
          opts: ['„das Recht“', '„die Barmherzigkeit“', '„die Freude“', '„die Bescheidenheit“'],
        },
        {
          q: 'Das Volk wird fragen, mit welchem „Namen“ die Erlösung kommt. Warum reicht diese Erklärung nicht?',
          hint: 'Stell dir vor, du bist ein Sklave, und jemand sagt dir: „Morgen bist du frei!“',
          opts: ['„Hauptsache, schnell hinaus“', '„Mosche hat schon geantwortet“', '„die Namen sind alle gleich“', '„das Volk glaubte nicht“'],
        },
      ],
      reveal: {
        h: 'Ein „Name“ zeigt, wie Er die Welt führt',
        p: 'Den Namen G-ttes kannte Israel: Die Stammväter gaben ihn an ihre Kinder weiter. Auch von der Erlösung wusste es: Josef ließ sie schwören — „G-tt wird an euch denken, und dann bringt meine Gebeine von hier hinauf“.<sup data-src="gen-50-25"></sup> Die Kommentatoren erklären: G-tt hat viele Namen, und jeder sagt, <b>wie</b> Er die Welt führt — mit Recht oder mit Barmherzigkeit.<sup data-src="rashi-1-1-3"></sup> Das Volk wird fragen, mit welchem „Namen“ die Erlösung kommt. Doch der Rebbe bleibt nicht dabei stehen: Einem Sklaven ist es gleich, durch welche Eigenschaft er frei wird — Hauptsache, bald! Also steckt in den Worten „Wie ist Sein Name?“ noch etwas anderes.',
      },
      lessons: [
        {
          h: 'Zwei Antworten hintereinander',
          b: `<p>Auf Mosches Frage<sup data-src="ex-3-13"></sup> antwortet G-tt: „Ich werde sein, der Ich sein werde… So sprich zu den Kindern Israels: ‚Ich werde sein‘ hat mich zu euch geschickt.“<sup data-src="ex-3-14"></sup> Und gleich danach: „Und <b>weiter</b> sprach G-tt zu Mosche: So sprich zu den Kindern Israels: Der Ewige, der G-tt eurer Väter… hat mich zu euch geschickt; das ist Mein Name für immer.“<sup data-src="ex-3-15"></sup></p><p>Das ist die Schwierigkeit, die Raschi löst. Warum reicht die erste Antwort nicht? Und widerspricht ihr die zweite nicht: Erst hat „Ich werde sein“ mich geschickt, und jetzt „der Ewige, der G-tt eurer Väter“? Der Rebbe antwortet: Es gibt nur eine Antwort, die erste. Die zweite ist dazu da, dass das Volk die erste <b>besser versteht und annimmt</b>. Aber was fügt sie hinzu? Um das zu erfahren, muss man die Frage selbst verstehen.</p>`,
        },
        {
          h: 'Wonach das Volk fragen wird',
          b: `<p>Kannte das Volk den Namen G-ttes wirklich nicht? Mosche selbst wird ihnen sagen: „der G-tt <b>eurer Väter</b>“ — also wissen sie von Ihm; und die Stammväter gaben auch Seinen Namen weiter, den sie in ihren Gebeten erwähnten. Auch von der Erlösung wussten sie: Josef ließ sie schwören: „G-tt wird an euch denken, und dann bringt meine Gebeine von hier hinauf“,<sup data-src="gen-50-25"></sup> und dieser Schwur ging vom Vater auf den Sohn über.</p><p>Die Kommentatoren erklären: Ein „Name“ zeigt, wie G-tt die Welt führt. „Nach Meinen Taten werde Ich genannt“, heißt es im Midrasch. Das Volk wird fragen, mit welchem „Namen“ die Erlösung kommt — mit verborgenen Wundern wie bei den Stammvätern oder mit offenen? Das passt auch zum einfachen Sinn: Ganz am Anfang der Tora erklärt Raschi, dass der eine Name das Recht bedeutet und der andere die Barmherzigkeit.<sup data-src="rashi-1-1-3"></sup></p><p>Und doch, sagt der Rebbe, reicht das nicht. Wozu muss das Volk wissen, <b>durch welche Eigenschaft</b> es befreit wird? Wichtig ist, dass die Sklaverei so schnell wie möglich endet. Und was gibt es da zu zweifeln: Wenn es eine Erlösung ist, kommt sie natürlich aus der Barmherzigkeit.</p>`,
        },
      ],
      reflection: 'Wenn ich „Warum?“ frage — will ich dann immer eine Antwort, oder tut es mir manchmal einfach weh?',
      takeaways: [
        'Israel kannte den Namen G-ttes und das Versprechen der Erlösung — von den Stammvätern und von Josef.',
        'Jeder Name G-ttes sagt, wie Er die Welt führt: mit Recht oder mit Barmherzigkeit.',
        'Die zweite Antwort („und weiter sprach G-tt“) widerspricht der ersten nicht, sondern hilft, sie anzunehmen.',
        'Die Frage „Mit welchem Namen kommt die Erlösung?“ erklärt nicht alles: Ein Sklave will nur eins — hinaus.',
      ],
      puzzle: {
        q: 'Setze die Überlegung des Rebben zusammen.',
        pieces: ['„Wie ist Sein Name?“', 'Sie kannten ihn von den Vätern', '„Name“ — wie Er die Welt führt', 'Doch ein Sklave will bald hinaus', 'Also ist es nicht nur eine Frage'],
        meaning: 'Die einfachen Antworten passen nicht — denn „Wie ist Sein Name?“ fragt hier niemand, der es nicht weiß.',
      },
    },
    {
      title: 'Keine Frage, sondern ein Schrei',
      cond: `<p>Raschi erzählt, was in Ägypten geschah: Der Pharao „tötete Kinder Israels und badete in ihrem Blut“.<sup data-src="rashi-ex-2-23-2"></sup> Und nun soll Mosche kommen und sagen: Der G-tt eurer Väter hat eure Not gesehen. Auf die Frage „Wie ist Sein Name?“ soll er antworten:</p><p class="verse" dir="rtl" lang="he">אהיה אשר אהיה</p><p>„Ich werde sein, der Ich sein werde.“<sup data-src="ex-3-14"></sup> Was wollte das Volk wirklich sagen — und wie antworten ihm diese Worte?</p>`,
      steps: [
        {
          q: 'Was befahl der Pharao über die Jungen?',
          hint: 'Deshalb versteckte man auch den kleinen Mosche in einem Körbchen.',
          opts: ['„werft ihn in den Fluss“', '„lass Mein Volk ziehen“', '„geht und dient“', '„seid fruchtbar und mehrt euch“'],
        },
        {
          q: 'Was sagt das Volk wirklich mit den Worten „Wie ist Sein Name?“',
          hint: 'Wenn Er barmherzig ist und das alles sah — warum erst jetzt?',
          opts: ['„Wie konnte Er das zulassen?“', '„Wie schreibt man den Namen?“', '„Wann ziehen wir aus?“', '„Wer hat Mosche gewählt?“'],
        },
        {
          q: 'Wie erklärt Raschi die Worte „Ich werde sein, der Ich sein werde“?',
          hint: 'Raschi fügt zwei Worte hinzu: „mit ihnen“.',
          opts: ['„Ich bin mit ihnen in der Not“', '„Ich bin weit weg von ihnen“', '„Ich bin mit dem Pharao“', '„Ich bin später mit ihnen“'],
        },
        {
          q: 'Was bedeuten die Worte des Propheten: „In all ihrer Not ist Ihm eng“?',
          hint: 'Er schaut nicht von der Seite zu.',
          opts: ['„ihre Not ist Seine Not“', '„es ist wenig Platz“', '„Er hat es vergessen“', '„Ägypten tut Ihm leid“'],
        },
        {
          q: 'Nach Raschi ist „Ich werde sein, der Ich sein werde“…',
          hint: 'Andere Kommentatoren sehen hier einen Namen. Raschi nicht.',
          opts: ['„ein Versprechen“', '„ein neuer Name“', '„eine Frage“', '„ein Befehl“'],
        },
      ],
      reveal: {
        h: '„Ich werde mit ihnen sein in dieser Not“',
        p: '„Wie ist Sein Name?“ ist ein Schrei: Was für ein „Name“ ist das, was für eine Führung der Welt, wenn der G-tt unserer Väter so etwas zuließ? Tausende Kinder kamen um — und erst jetzt „habe Ich ihr Schreien gehört“?<sup data-src="ex-3-7"></sup> Und Mosche fügt hinzu: „Was soll ich ihnen sagen?“ — auch ihm tut es weh. Deshalb ist die Antwort kein Name, sondern ein Versprechen: „Ich werde mit ihnen sein in dieser Not.“<sup data-src="rashi-ex-3-14"></sup> Denkt nicht, dass Er sich abgewandt hat: Er war die ganze Zeit mit euch, und „in all ihrer Not ist Ihm eng“.<sup data-src="isaiah-63-9"></sup>',
      },
      lessons: [
        {
          h: 'Was das Volk schrie',
          b: `<p>Der Rebbe erklärt: Die Worte „Wie ist Sein Name?“<sup data-src="ex-3-13"></sup> kommen nicht daher, dass man etwas nicht weiß. Sie sind ein <b>Einwand</b> — und Schmerz.</p><p>In Ägypten gab es nicht nur schwere Arbeit, viele Jahre lang. Es gab den Befehl: „Jeden Sohn, der geboren wird, werft in den Fluss“,<sup data-src="ex-1-22"></sup> und noch schlimmer: Der Pharao „tötete Kinder Israels und badete in ihrem Blut“.<sup data-src="rashi-ex-2-23-2"></sup> Und wenn sich der G-tt der Väter jetzt der Söhne erbarmt — „gesehen habe Ich das Elend Meines Volkes… und ihr Schreien habe Ich gehört“,<sup data-src="ex-3-7"></sup> „und Ich bin herabgestiegen, um es zu retten“<sup data-src="ex-3-8"></sup> —, wie konnte Er es dann <b>von Anfang an</b> zulassen, und so viele Jahre lang?</p><p>„Was für ein Name ist das?“, wird das Volk fragen. Was für eine Führung der Welt? Und Mosche sagt von sich selbst: „<b>Was soll ich ihnen sagen?</b>“ Es ist auch sein Schrei.</p>`,
        },
        {
          h: 'Warum Raschi nicht „ein Name“ sagt',
          b: `<p>Viele Kommentatoren erklären: „Ich werde sein, der Ich sein werde“ ist selbst ein Name G-ttes; man fragte ja nach dem Namen! Raschi erklärt es anders: „Ich werde mit ihnen sein in <b>dieser</b> Not, wie Ich mit ihnen sein werde, wenn andere Reiche sie knechten.“<sup data-src="rashi-ex-3-14"></sup> So sagt es auch die Gemara.<sup data-src="berakhot-9b-6"></sup></p><p>Jetzt ist klar, warum. Auf einen Schrei antwortet man nicht mit einem Namen. Das Volk musste etwas anderes hören: G-tt hat vor der Not nicht „die Augen verschlossen“. Im Gegenteil, Er ist <b>zusammen</b> mit Israel — nicht nur in der Nähe, am selben Ort, sondern sozusagen mitten in ihrer Not: „In all ihrer Not ist Ihm eng.“<sup data-src="isaiah-63-9"></sup> Wenn es Israel schwer hat, dann ist es sozusagen auch für Ihn schwer.</p><p><b>Erklärung.</b> Die Tora schimpft nicht mit dem Volk wegen dieser Frage und befiehlt ihm nicht zu schweigen. Mosche bringt sie vor G-tt — und bekommt eine Antwort.</p>`,
        },
      ],
      reflection: 'Wenn es jemandem neben mir schlecht geht — erkläre ich ihm schnell alles, oder kann ich einfach bei ihm sein?',
      takeaways: [
        '„Wie ist Sein Name?“ ist ein Schrei: Wie konnte der G-tt unserer Väter ein solches Exil zulassen?',
        'Auch Mosche selbst sagt: „Was soll ich ihnen sagen?“',
        'Raschi: „Ich werde sein, der Ich sein werde“ ist kein Name, sondern ein Versprechen: „Ich werde mit ihnen sein in dieser Not.“',
        '„In all ihrer Not ist Ihm eng“: Er schaut nicht von der Seite zu.',
      ],
      puzzle: {
        q: 'Setze die Antwort auf den Schrei zusammen.',
        pieces: ['Jungen warf man in den Fluss', '„Wie ist Sein Name?“ — wie konnte Er?', '„Was soll ich ihnen sagen?“', '„Ich bin mit ihnen in der Not“', '„Ihm ist eng“ — zusammen mit ihnen'],
        meaning: 'Auf Schmerz antwortet man nicht mit einem Namen, sondern mit Nähe: Ich bin bei euch — mitten in der Not.',
      },
    },
    {
      title: 'Verborgen — und doch erwähnt',
      cond: `<p>Das Volk wird hören: „Ich bin mit euch in der Not.“ Aber eine Frage bleibt: Wenn Er mit uns ist und es sozusagen auch für Ihn schwer ist — warum hört die Not nicht auf? Dafür steht „und <b>weiter</b> sprach G-tt“: „Das ist Mein Name für immer.“ Und Raschi erinnert an Dawids Worte:</p><p class="verse" dir="rtl" lang="he">ה׳ שמך לעולם ה׳ זכרך לדר ודר</p><p>„Ewiger, Dein Name ist für immer; Ewiger, Dein Gedenken ist von Geschlecht zu Geschlecht.“<sup data-src="ps-135-13"></sup> Wie antwortet ein fehlender Buchstabe dem Volk — und was hat Dawid damit zu tun?</p>`,
      steps: [
        {
          q: 'Für welche Eigenschaft steht der Name aus vier Buchstaben — „der Ewige, der G-tt eurer Väter“?',
          hint: 'Der Name am Anfang der Tora steht für das Recht. Dieser steht für etwas anderes.',
          opts: ['„Barmherzigkeit“', '„Recht“', '„Sieg“', '„Ehre“'],
        },
        {
          q: 'Warum ist es im Exil dann so schwer?',
          hint: 'Erinnere dich, wie Raschi das Wort ohne Waw liest.',
          opts: ['„die Barmherzigkeit ist verborgen“', '„es gibt keine Barmherzigkeit“', '„die Barmherzigkeit ist zu Ende“', '„sie ist nur für die Väter“'],
        },
        {
          q: 'Was nützt Barmherzigkeit, die verborgen ist? Was antwortet „und das ist Mein Gedenken“?',
          hint: 'Wer spricht den Namen im Gebet aus?',
          opts: ['„Israel erwähnt sie und deckt sie auf“', '„man darf sie nicht erwähnen“', '„nur Mosche erinnert sich“', '„es ist eine Erinnerung für den Pharao“'],
        },
        {
          q: 'Warum sagt Raschi: „Und so sagt Dawid“?',
          hint: 'Was für eine Zeit war das für Israel?',
          opts: ['„damals gab es kein Exil“', '„er lebte in Ägypten“', '„er war ein Hirte“', '„er spielte Harfe“'],
        },
        {
          q: 'Wann wird man den Namen überall lesen, wie er geschrieben ist?',
          hint: '„Und offenbar wird die Herrlichkeit des Ewigen, und alles Fleisch wird es sehen.“',
          opts: ['„in der vollen Erlösung“', '„an jedem Schabbat“', '„in der Zeit des Exils“', '„nie“'],
        },
      ],
      reveal: {
        h: 'Barmherzigkeit, die verborgen ist',
        p: '„Der Ewige, der G-tt eurer Väter“ ist der Name der Barmherzigkeit, und er ist auch im Exil mit Israel. Die Not gibt es nicht, weil es keine Barmherzigkeit gibt, sondern weil sie <b>verborgen</b> ist: „Verbirg ihn.“<sup data-src="rashi-ex-3-15"></sup> Doch auch verborgen schweigt sie nicht: „und das ist Mein Gedenken“ — Israel spricht den Namen aus und deckt so die Barmherzigkeit auf.<sup data-src="rashi-ex-3-15-2"></sup> Und in der Zukunft wird es nichts mehr zu verbergen geben: „Offenbar wird die Herrlichkeit des Ewigen“,<sup data-src="isaiah-40-5"></sup> und man wird den Namen lesen, wie er geschrieben ist.<sup data-src="pesachim-50a-19"></sup>',
      },
      lessons: [
        {
          h: 'Die Antwort des fehlenden Buchstabens',
          b: `<p>Jetzt ist klar, was die zweite Antwort hinzufügt. „Der Ewige, der G-tt eurer Väter, hat mich zu euch geschickt“<sup data-src="ex-3-15"></sup> — das ist der Name, der <b>Barmherzigkeit</b> bedeutet.<sup data-src="rashi-1-1-3"></sup> Er ist auch in der Not mit Israel. Warum geht die Sklaverei dann weiter? Nicht, weil es im Exil keine Barmherzigkeit gibt, sondern weil sie <b>verborgen</b> ist. Davon spricht das Wort ohne Waw: „Verbirg ihn.“<sup data-src="rashi-ex-3-15"></sup></p><p>Aber wenn sie verborgen ist — was nützt sie dann? Darauf antwortet der Vers: „und das ist Mein <b>Gedenken</b> von Geschlecht zu Geschlecht“. Man schreibt den Namen so und liest ihn anders<sup data-src="pesachim-50a-21"></sup> — aber man liest <b>ihn</b>. Wenn Israel den Namen erwähnt, wird die verborgene Barmherzigkeit laut ausgesprochen — und sie wird offenbar, wenn auch durch andere Buchstaben.</p><p>Deshalb bringt Raschi die Worte Dawids: „Ewiger, Dein <b>Name</b>… Ewiger, Dein <b>Gedenken</b>.“<sup data-src="ps-135-13"></sup> Bei „Name“ und bei „Gedenken“ steht derselbe Name aus vier Buchstaben: Was man schreibt und was man spricht — beides ist Barmherzigkeit.<sup data-src="rashi-ex-3-15-2"></sup></p>`,
        },
        {
          h: 'Was hat Dawid damit zu tun?',
          b: `<p>Man könnte sich irren: Wenn der Name wegen des Exils „verborgen“ ist, dann liest man ihn ohne Exil so, wie er geschrieben ist! Raschi warnt davor: „Und so sagt <b>Dawid</b>.“<sup data-src="rashi-ex-3-15-2"></sup> In Dawids Tagen gab es kein Exil — und die Regel war dieselbe: Man schreibt so und liest anders.</p><p>Später erklärt Raschi selbst: Den Namen, wie er geschrieben ist, darf man „nur an dem Ort aussprechen, an den die Schechina kommt — das ist der Tempel“.<sup data-src="rashi-ex-20-21-5"></sup></p>`,
        },
        {
          h: 'Wenn es nichts mehr zu verbergen gibt',
          b: `<p>Doch in der Zukunft, wenn „offenbar wird die Herrlichkeit des Ewigen und alles Fleisch zusammen sehen wird, dass der Mund des Ewigen gesprochen hat“,<sup data-src="isaiah-40-5"></sup> wird man den Namen lesen, wie er geschrieben ist — <b>an jedem Ort</b>. Die Gemara sagt: „In dieser Welt schreibt man so und liest anders; aber in der kommenden Welt wird alles eins sein.“<sup data-src="pesachim-50a-19"></sup></p><p>So schließt der Rebbe: in der wahren und vollen Erlösung durch Moschiach, bald in unseren Tagen.</p><p><b>Erklärung.</b> Dann wird man sehen, was immer wahr war: Die Barmherzigkeit war nie weg — sie war verborgen.</p>`,
        },
      ],
      reflection: 'Was Gutes in meinem Leben kann ich heute „laut aussprechen“ — damit es nicht mehr verborgen ist?',
      takeaways: [
        'Der Name aus vier Buchstaben ist Barmherzigkeit; im Exil verschwindet sie nicht, sie ist verborgen: „Verbirg ihn.“',
        '„Und das ist Mein Gedenken“: Wenn Israel den Namen ausspricht, deckt es die verborgene Barmherzigkeit auf.',
        'Dawid lebte nicht im Exil, und auch damals las man den Namen nicht, wie man ihn schreibt — außer im Tempel.',
        'In der vollen Erlösung liest man den Namen, wie er geschrieben ist — überall.',
      ],
      puzzle: {
        q: 'Setze die ganze Antwort zusammen.',
        pieces: ['Der Name der Barmherzigkeit ist bei Israel', 'Doch er ist verborgen', 'Israel erwähnt ihn', 'Das Verborgene wird offenbar', 'In der Erlösung — „wie geschrieben“'],
        meaning: 'Von der Verborgenheit zum Gedenken, und vom Gedenken zur vollen Offenbarung.',
      },
    },
  ],
  final: {
    title: 'Der Fall ist gelöst',
    allSolved:
      'Alle vier Rätsel sind gelöst. „Wie ist Sein Name?“ ist ein Schrei: Wie konnte der G-tt unserer Väter das zulassen? Die erste Antwort: „Ich werde mit ihnen sein in dieser Not.“ Die zweite erklärt, warum es die Not überhaupt gibt: Die Barmherzigkeit ist verborgen — das sagt das Wort ohne Waw. Aber Israel erwähnt den Namen und deckt sie so auf, und in der Erlösung wird es nichts mehr zu verbergen geben.',
  },
  puzzle: {
    q: 'Setze den Weg der Rede zusammen.',
    pieces: ['Ein Wort ohne Waw', '„Wie ist Sein Name?“', '„Ich bin mit ihnen in der Not“', 'Barmherzigkeit: verborgen, doch erwähnt', '„Offenbar wird die Herrlichkeit“'],
    meaning: 'Ein fehlender Buchstabe antwortet auf die schwerste Frage: Die Barmherzigkeit war auch dann bei uns, als man sie nicht sah.',
  },
  audience: 'Ab 12 Jahren: der Wochenabschnitt Schemot, der brennende Dornbusch, Raschi, die Namen G-ttes. Jüngere — zusammen mit Erwachsenen: Die Rede spricht von Schwerem in der ägyptischen Sklaverei.',
  practice:
    'Wenn es diese Woche jemandem neben dir schwer geht, erkläre nicht gleich, warum — sei zuerst bei ihm: Ruf an, setz dich dazu, hilf. Und sprich einmal am Tag eine Bracha ganz langsam: Du sprichst laut aus, was verborgen ist.',
  highlight: '„Ich werde mit ihnen sein in dieser Not“ — Raschi zu Schemot 3,14.',
  share: ({ score, max, time, grid, allSolved, site }) => `✨ Mosche weiß schon vorher, was man ihn fragen wird: „Wie ist Sein Name?“ Aber das Volk kannte doch den Namen des G-ttes seiner Väter! Was fragten sie also wirklich?

Ich ermittle zusammen mit dem Lubawitscher Rebben — „Niflaot des Rebben“, Wochenabschnitt Schemot. ${allSolved ? 'Alle vier Rätsel sind gelöst:' : 'Mein Weg bisher:'}

✦ ${score} von ${max} Punkten · ⏱ ${time}
${grid}

Vier Rätsel: ein Wort ohne einen Buchstaben, eine Frage, die keine ist, die Antwort auf einen Schrei und Barmherzigkeit, die verborgen ist.
Spiel mit 👉 ${site}`,
  source:
    'Nach einer Rede des Lubawitscher Rebben (Likkutej Sichot, Bd. 26, Schemot 3; Rede am Schabbat Schemot 5743) in hebräischer Übersetzung; nacherzählt vom Projekt.',
};

export default de;
