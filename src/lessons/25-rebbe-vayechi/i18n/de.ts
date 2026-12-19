import type { LessonText } from '../../types';

const de: LessonText = {
  title: 'Der Wolf, der zerreißt',
  hero: {
    heading:
      'Jaakow segnet Binjamin: „<i>Binjamin ist ein Wolf, der zerreißt</i>.“ Raschi erklärt: Das ist eine Prophezeiung, dass sie „Räuber“ werden — und er nennt eine der dunkelsten Geschichten im Tanach. Wie kann das ein Segen sein?',
    author: 'nach einer Rede des Lubawitscher Rebben · Likkutej Sichot, Bd. 25, Wajechi 2',
    intro:
      'Vor seinem Tod segnet Jaakow seine Söhne. Binjamin bekommt das Bild eines Wolfes: „Am Morgen frisst er die Beute, und am Abend verteilt er den Raub.“ Raschi sieht hier drei Prophezeiungen: die „Räuber“ in der Geschichte der Nebenfrau in Giwa, die Siege von König Schaul und Mordechai und Ester, die „den Raub von Haman verteilen“. Finde mit dem Rebben heraus, warum Raschi genau diese Geschichten wählt — und was es heißt, das Gute dem zu entreißen, der sich wehrt.',
  },
  summary:
    'Jaakow segnet Binjamin: „Binjamin ist ein Wolf, der zerreißt.“ Raschi erklärt: „Sie werden Räuber sein — ‚und raubt euch jeder eine Frau‘, in der Geschichte der Nebenfrau in Giwa“, und über Schaul: „Wohin er sich wandte, siegte er“; und „am Abend verteilt er den Raub“ — Mordechai und Ester werden „den Raub von Haman“ verteilen. Der Rebbe erklärt: „Zerreißen“ heißt, etwas dem zu entreißen, der sich wehrt. Darum nimmt Raschi weder den Altar noch die Art, wie Schaul König wurde: Dort hat sich niemand gewehrt. Nach der Sünde in Giwa wurde der Stamm Binjamin ausgeschlossen — und er hat sich selbst herausgerissen; Schaul hat sogar das Wort für „böse“ (ירשיע) zum Sieg gemacht; das Haus von Haman, den der König groß gemacht hatte, wurde Ester gegeben. So dient der „untere Zaddik“ — mit Teschuwa, die dem Bösen die Funken der Heiligkeit entreißt; die Dunkelheit wird zu Licht, wie Josef sagte: „Ihr habt Böses gegen mich gedacht, aber G-tt hat es zum Guten gedacht — um ein großes Volk am Leben zu erhalten.“ Die Lehre: In unserer Zeit, kurz vor der Erlösung, heißt es: „Schnapp und iss“ — reiß das Gute ohne Zögern aus der Dunkelheit.',
  glossary: {},
  riddles: [
    {
      title: 'Ein Segen — ein Raubtier?',
      cond: `<p>Vor seinem Tod segnet Jaakow seine Söhne. Über den jüngsten sagt er:</p><p class="verse" dir="rtl" lang="he">בנימין זאב יטרף בבקר יאכל עד ולערב יחלק שלל</p><p>„Binjamin ist ein Wolf, der zerreißt: Am Morgen frisst er die Beute, und am Abend verteilt er den Raub.“<sup data-src="gen-49-27"></sup> Raschi erklärt die ersten Worte: „Eine Prophezeiung, dass sie Räuber sein werden — ‚und raubt euch jeder eine Frau‘, in der Geschichte der Nebenfrau in Giwa.“<sup data-src="rashi-49-27"></sup> Wie kann das ein Segen sein — und warum wählt Raschi genau diese Geschichte?</p>`,
      steps: [
        {
          q: 'Wen meint die erste Prophezeiung „Binjamin ist ein Wolf, der zerreißt“ nach Raschi?',
          hint: 'Raschi sagt zweimal „Prophezeiung“; die erste handelt von denen, die „rauben“.',
          opts: ['„die Räuber“', '„Schaul“', '„den Altar“', '„Mordechai“'],
        },
        {
          q: 'Nach welcher Geschichte haben die Männer von Binjamin „sich Frauen geraubt“?',
          hint: 'Raschi nennt sie selbst — sie steht am Ende des Buches Schoftim.',
          opts: ['„die Nebenfrau in Giwa“', '„der Verkauf von Josef“', '„die Zerstörung des Tempels“', '„die Megilla Ester“'],
        },
        {
          q: 'Wie nimmt man nach der Tora eine Frau?',
          hint: '„Wenn ein Mann eine Frau nimmt“ — er raubt sie nicht.',
          opts: ['„mit ihrem Einverständnis“', '„durch Rauben“', '„nur mit Geld“', '„durch das Los“'],
        },
        {
          q: 'Was ist der „Wolf, der zerreißt“ in der Übersetzung von Onkelos und im Midrasch?',
          hint: 'Der Tempel stand im Gebiet von Binjamin; „wie der Wolf schnappt, so schnappte der Altar die Opfer“.',
          opts: ['„der Altar“', '„Haman“', '„Josef“', '„Schaul“'],
        },
        {
          q: 'Wo bringt Raschi die Übersetzung von Onkelos doch?',
          hint: 'Am Ende des Verses — als zweite Erklärung.',
          opts: ['„bei ‚am Abend verteilt er den Raub‘“', '„bei ‚Binjamin ist ein Wolf, der zerreißt‘“', '„bei ‚am Morgen frisst er die Beute‘“', '„nirgends“'],
        },
      ],
      reveal: {
        h: 'Fragen an Raschi',
        p: 'Raschi hätte den „Wolf“ gut erklären können — als den Altar, der die Opfer „schnappt“; so übersetzt Onkelos, und so erklärt es der Midrasch.<sup data-src="bereshit-rabbah-99-3"></sup> Diese Übersetzung bringt er sogar — aber erst am Ende des Verses.<sup data-src="rashi-49-27-3"></sup> Zu den Worten „ein Wolf, der zerreißt“ stellt Raschi als erste und wichtigste Erklärung die Prophezeiung von den „Räubern“ — und betont: „in der Geschichte der Nebenfrau in Giwa“. Der Rebbe antwortet: Alles liegt im Wort „יטרף“ — „zerreißt“.',
      },
      lessons: [
        {
          h: 'Drei Prophezeiungen in einem Vers',
          b: `<p>Jaakow segnet Binjamin: „Binjamin ist ein Wolf, der zerreißt: Am Morgen frisst er die Beute, und am Abend verteilt er den Raub.“<sup data-src="gen-49-27"></sup> Raschi erklärt: „Er ist ein Wolf, der zerreißen wird: eine Prophezeiung, dass sie Räuber sein werden — ‚und raubt euch jeder eine Frau‘, in der Geschichte der Nebenfrau in Giwa; und eine Prophezeiung über Schaul, dass er seine Feinde ringsum besiegen wird.“<sup data-src="rashi-49-27"></sup> „Am Morgen frisst er die Beute“ — über Schaul, der „am Anfang der Blüte Israels“ aufstand;<sup data-src="rashi-49-27-2"></sup> „und am Abend verteilt er den Raub“ — auch wenn die Sonne Israels untergeht, werden Mordechai und Ester „den Raub von Haman verteilen“.<sup data-src="rashi-49-27-3"></sup></p><p>Das ist ein Segen: Raschi sagt selbst etwas später, dass Jaakow „Binjamin das Schnappen des Wolfes gab“.</p>`,
        },
        {
          h: 'Was ist hier unklar?',
          b: `<p>Der Rebbe fragt: Wie kann es ein Segen sein, dass die Männer von Binjamin „sich Frauen geraubt“ haben?<sup data-src="judges-21-21"></sup> Einem anderen etwas wegschnappen ist an sich nicht gut; nach der Tora nimmt man eine Frau mit ihrem Einverständnis („wenn ein Mann eine Frau nimmt“) und raubt sie nicht; und dazu geführt hat die Geschichte der Nebenfrau in Giwa — das genaue Gegenteil von guten Taten. Wenn Raschi einen Vers bringt, sagt er meistens nicht, wo er steht — warum schreibt er hier „in der Geschichte der Nebenfrau in Giwa“? Und wenn der Vers auch von den Siegen Schauls spricht — warum erklärt er ihn überhaupt schlecht, und dazu als erste, wichtigste Erklärung?</p><p><b>Erklärung.</b> Man könnte denken: Raschi sucht ein anderes Ereignis, weil „am Morgen frisst er die Beute“ schon von Schaul spricht. Aber dann hätte er die Erklärung von Onkelos und vom Midrasch nehmen können — den Altar, denn der Tempel stand im Gebiet von Binjamin: „Wie der Wolf schnappt, so schnappte der Altar die Opfer.“<sup data-src="bereshit-rabbah-99-3"></sup> Diese Übersetzung bringt Raschi am Ende des Verses — aber zu „ein Wolf, der zerreißt“ bringt er sie gar nicht, nicht einmal als zweite.</p>`,
        },
      ],
      reflection: 'Gibt es in meinem Leben eine Geschichte, an die ich lieber nicht denke — und konnte sie der Anfang von etwas Gutem werden?',
      takeaways: [
        'Jaakow: „Binjamin ist ein Wolf, der zerreißt: Am Morgen frisst er die Beute, und am Abend verteilt er den Raub.“',
        'Raschi: eine Prophezeiung über „Räuber“ — „in der Geschichte der Nebenfrau in Giwa“, über die Siege Schauls und über Mordechai und Ester.',
        'Frage: Wie kann „rauben“ ein Segen sein — und warum nimmt Raschi nicht die Erklärung mit dem Altar?',
      ],
      puzzle: {
        q: 'Setze die Frage zusammen.',
        pieces: ['„Binjamin ist ein Wolf, der zerreißt“', 'Raschi: „Sie werden Räuber sein“', '„Die Nebenfrau in Giwa“', 'Warum nicht der Altar?', 'Die Antwort steckt im Wort „zerreißt“'],
        meaning: 'Raschi wählt eine dunkle Geschichte statt des Altars — und der Schlüssel liegt im Wort „יטרף“ selbst.',
      },
    },
    {
      title: 'Dem entreißen, der sich wehrt',
      cond: `<p>Der Midrasch erklärt es anders als Raschi: „Wie der Wolf schnappt, so schnappte Schaul das Königtum.“<sup data-src="bereshit-rabbah-99-3"></sup> Raschi sagt nichts darüber, wie Schaul König wurde — nur über seine Siege: „Wohin er sich wandte, siegte er.“<sup data-src="samuel1-14-47"></sup> Was genau bedeutet das Wort</p><p class="verse" dir="rtl" lang="he">יטרף</p><p>— und warum passen weder der Altar noch das Königtum von Schaul dazu?</p>`,
      steps: [
        {
          q: 'Was ist der Unterschied zwischen „zerreißen“ und einfach „nehmen“?',
          hint: 'Ein Wolf packt Beute, die das nicht will.',
          opts: ['„gegen den Willen dessen, dem man es nimmt“', '„mit Freude“', '„als Geschenk“', '„durch Erbe“'],
        },
        {
          q: 'Warum ist der Altar kein „Zerreißen“?',
          hint: 'Wer wehrt sich hier?',
          opts: ['„die Opfer wehren sich nicht“', '„der Altar ist klein“', '„die Kohanim essen sie“', '„es ist nachts“'],
        },
        {
          q: 'Warum ist auch die Art, wie Schaul König wurde, kein „Zerreißen“?',
          hint: 'Schmuel hat ihn gesalbt, und das Volk wollte es.',
          opts: ['„er wurde von oben erwählt und gesalbt“', '„er nahm es mit Gewalt“', '„er kaufte es“', '„er erbte es“'],
        },
        {
          q: 'Was haben die anderen Stämme nach der Geschichte in Giwa mit Binjamin gemacht?',
          hint: 'Der Stamm war ganz unten.',
          opts: ['„sie schlossen ihn aus Israel aus“', '„sie machten ihn zum König“', '„sie schickten ihn nach Ägypten“', '„sie ließen ihn im Exil“'],
        },
        {
          q: 'Wen hat Binjamin aus diesem Zustand „herausgerissen“?',
          hint: 'Der Stamm schaffte es allein — mit Teschuwa.',
          opts: ['„sich selbst“', '„die Töchter von Schilo“', '„Schaul“', '„Haman“'],
        },
      ],
      reveal: {
        h: 'Binjamin hat sich selbst herausgerissen',
        p: '„Zerreißen“ heißt nicht nur siegen und nehmen, sondern entreißen, wie ein Wolf seine Beute packt — gegen den Willen dessen, dem man es nimmt. Die Opfer wehren sich nicht gegen den Altar, und Schaul wurde von oben erwählt, von Schmuel gesalbt und vom Volk gewollt — darum ist beides kein „Zerreißen“. Aber nach der Sünde in Giwa wurde der Stamm Binjamin aus Israel ausgeschlossen — und er hat sich aus diesem Fall selbst herausgerissen, so dass die Stämme selbst einen Weg suchten, ihn zurückzuholen. Das ist der Segen: so viel Kraft der Seele, dass man sich sogar aus dem tiefsten Zustand selbst „herausreißen“ kann.<sup data-src="judges-21-21"></sup>',
      },
      lessons: [
        {
          h: 'Das Wort „zerreißen“',
          b: `<p>Der Rebbe erklärt: Raschi folgt genau dem Wort im Vers. „Zerreißen“ (יטרף) beim Wolf heißt nicht nur besiegen und nehmen, sondern Beute packen, um sie zu fressen; darum heißt die gepackte Nahrung selbst „Teref“ — „er legt sich nicht hin, bis er Beute frisst“. Der Wolf muss seine Beute packen, weil die Beute das nicht will.</p><p>Jetzt verstehen wir, warum Raschi die Erklärung vom Altar, der „die Opfer schnappte“, nicht annimmt:<sup data-src="bereshit-rabbah-99-3"></sup> Die Opfer werden nicht so verzehrt — niemand wehrt sich. Und „Schaul nahm das Königtum über Israel“<sup data-src="samuel1-14-47"></sup> war auch nicht so: Er wurde von Anfang an von oben erwählt, von Schmuel gesalbt, das Volk wollte ihn, und wer ihn nicht wollte, den nennt die Schrift „nichtsnutzige Leute“. Die Siege Schauls selbst sind ein normaler Krieg; ihre Beute ist schon „am Morgen frisst er die Beute“.</p>`,
        },
        {
          h: '„In der Geschichte der Nebenfrau in Giwa“',
          b: `<p>Darum erklärt Raschi: „Eine Prophezeiung, dass sie Räuber sein werden — ‚und raubt euch jeder eine Frau‘“ — und fügt hinzu: „in der Geschichte der Nebenfrau in Giwa“.<sup data-src="rashi-49-27"></sup> Der Rebbe sagt: Damit zeigt Raschi nicht nur auf das Rauben der Frauen selbst,<sup data-src="judges-21-21"></sup> sondern auf das ganze Ereignis. Die Sünde in Giwa brachte den Stamm Binjamin so tief nach unten, dass die anderen Stämme ihn aus Israel ausschlossen. Aber Binjamin hat es geschafft, aus diesem Fall herauszukommen (durch richtige Teschuwa) — so sehr, dass die Stämme selbst einen Weg suchten, ihn zurückzuholen, und er wieder so hoch stand wie die, die gerade gegen ihn gekämpft hatten.</p><p><b>Erklärung.</b> Das ist der Segen „sie werden Räuber sein“: Sie haben so viel Kraft der Seele, dass sie sogar im schlimmsten Zustand „rauben“ können — sich selbst.</p>`,
        },
      ],
      reflection: 'Wann habe ich mich selbst aus einer Lage „herausgerissen“, in die ich geraten war — und woher kam die Kraft dafür?',
      takeaways: [
        '„Zerreißen“ heißt dem entreißen, der sich wehrt, wie ein Wolf seine Beute packt.',
        'Der Altar und die Art, wie Schaul König wurde, sind kein „Zerreißen“: Niemand hat sich gewehrt.',
        'Nach Giwa wurde der Stamm Binjamin ausgeschlossen — und hat sich selbst aus dem Fall „herausgerissen“.',
        'Der Segen: Kraft der Seele, sogar aus dem tiefsten Zustand aufzustehen.',
      ],
      puzzle: {
        q: 'Setze die Erklärung des Rebben zusammen.',
        pieces: ['„Zerreißen“ — gegen den Willen entreißen', 'Nicht der Altar', 'Nicht die Salbung Schauls', 'Binjamin nach Giwa ausgeschlossen', 'Er riss sich selbst heraus'],
        meaning: 'Der Segen „sie werden Räuber sein“ ist die Kraft, sich sogar aus dem schwersten Fall selbst herauszureißen.',
      },
    },
    {
      title: 'Der Raub von Haman',
      cond: `<p>Raschi schließt seine Worte über Schaul mit dem Ende des Verses aus dem Buch Schmuel:</p><p class="verse" dir="rtl" lang="he">ובכל אשר יפנה ירשיע</p><p>„Und wohin er sich wandte, siegte er.“<sup data-src="samuel1-14-47"></sup> Und „am Abend verteilt er den Raub“ erklärt er so: „Mordechai und Ester werden den Raub von Haman verteilen, wie es heißt: ‚Siehe, das Haus von Haman habe ich Ester gegeben.‘“<sup data-src="rashi-49-27-3"></sup> Wozu braucht Raschi das Wort „ירשיע“ — und warum nimmt er genau diesen Vers aus der Megilla?</p>`,
      steps: [
        {
          q: 'Von welchem Wort kommt „ירשיע“ normalerweise?',
          hint: 'Fast überall in der Schrift bedeutet dieses Wort etwas Schlechtes.',
          opts: ['„von ‚böse‘“', '„von ‚Sieg‘“', '„von ‚Freude‘“', '„von ‚Frieden‘“'],
        },
        {
          q: 'Was bedeutet es bei Schaul?',
          hint: 'Die einzige Stelle, an der das Wort gut ist.',
          opts: ['„er siegte“', '„er sündigte“', '„er floh“', '„er saß“'],
        },
        {
          q: 'Warum spricht Raschi gerade vom Raub von Haman?',
          hint: '„Zerreißen“ heißt dem Gegner entreißen.',
          opts: ['„er war der Hauptfeind“', '„es ist kürzer“', '„sie nahmen Beute“', '„es war an Purim“'],
        },
        {
          q: 'Wen hatte König Achaschwerosch über alle Fürsten erhoben?',
          hint: 'Den, der die Juden vernichten wollte.',
          opts: ['„Haman“', '„Mordechai“', '„Charwona“', '„Waschti“'],
        },
        {
          q: 'Warum bringt Raschi „Siehe, das Haus von Haman habe ich Ester gegeben“ und nicht „An jenem Tag gab der König …“?',
          hint: 'Hier sagt der König selbst, dass sich alles umgedreht hat.',
          opts: ['„hier sieht man die ganze Umkehrung“', '„es ist der erste Vers“', '„dort wird Haman nicht genannt“', '„dort wird Ester nicht genannt“'],
        },
      ],
      reveal: {
        h: 'Das Böse im Dienst des Guten',
        p: '„ירשיע“ kommt vom Wort „böse“, und nur bei Schaul bedeutet es „er siegte“. Schaul hat also das Böse selbst „geschnappt“ und für den Sieg über die Feinde Israels eingesetzt — das ist „Zerreißen“. Und bei Mordechai und Ester geht es nicht um die Beute, sondern darum, dass sie dem Hauptfeind entrissen wurde: Das Haus von Haman, den Achaschwerosch über alle Fürsten erhoben hatte, wurde Ester gegeben.<sup data-src="esther-8-7"></sup> Darum nimmt Raschi den Vers, in dem der König selbst von dieser Umkehrung spricht, und nicht den Bericht über das Geschenk selbst.<sup data-src="esther-8-1"></sup>',
      },
      lessons: [
        {
          h: '„Wohin er sich wandte, siegte er“',
          b: `<p>Der Midrasch erklärt den Vers über Schaul anders: „Wie der Wolf schnappt, so schnappte Schaul das Königtum“; „am Morgen frisst er die Beute“ — „und er kämpfte ringsum gegen alle seine Feinde“.<sup data-src="bereshit-rabbah-99-3"></sup> Raschi ändert das: Beide Teile des Verses sprechen von Schauls Kriegen — von den Siegen und von der Beute; wie Schaul König wurde, sagt er nicht, und er fügt das Ende des Verses hinzu, das im Midrasch fehlt: „und wohin er sich wandte, siegte er“.<sup data-src="rashi-49-27"></sup></p><p>Der Rebbe erklärt: Der Sieg ist schon klar aus „er kämpfte gegen Moaw und gegen Edom“.<sup data-src="samuel1-14-47"></sup> Aber das Wort „ירשיע“ kommt von „רשע“, „böse“, und fast überall in der Schrift bedeutet es etwas Schlechtes. Die Tora beschreibt Schauls Siege mit einem Wort des Bösen — also ist das „Zerreißen“: Schaul hat das „Böse“ selbst gepackt und zum Guten gewendet — zum Sieg über die Feinde Israels.</p>`,
        },
        {
          h: '„Siehe, das Haus von Haman habe ich Ester gegeben“',
          b: `<p>Zum Ende des Verses schreibt Raschi: „Mordechai und Ester, die aus Binjamin sind, werden den Raub von Haman verteilen, wie es heißt: ‚Siehe, das Haus von Haman habe ich Ester gegeben.‘“<sup data-src="rashi-49-27-3"></sup> Der Rebbe fragt: Warum „der Raub von Haman“ und nicht einfach „Raub“? Warum nicht der Vers, in dem ausdrücklich steht „und ihr Gut zu plündern“? Mordechai und Ester haben das Haus von Haman ja keinem Feind weggenommen — sie bekamen es vom König, noch vor dem Krieg. Und warum nicht der erste Vers, der erzählt, wie der König das Haus gab: „An jenem Tag gab König Achaschwerosch der Königin Ester das Haus von Haman“?<sup data-src="esther-8-1"></sup> — diesen Vers bringen die Midraschim.<sup data-src="bereshit-rabbah-99-3"></sup></p><p>Die Antwort: Hier geht es nicht um die Beute selbst, sondern darum, dass sie einem Gegner entrissen wurde. Haman war der Hauptfeind von Mordechai und Ester; Achaschwerosch hatte ihn über alle Fürsten erhoben, und mit dieser Macht erreichte er den Erlass gegen die Juden — und alles drehte sich um: „Siehe, das Haus von Haman habe ich Ester gegeben.“<sup data-src="esther-8-7"></sup> In diesem Vers spricht der König selbst von der Umkehrung; Raschi erklärt dort: „Jetzt sehen alle, dass ich euch wohlgesinnt bin.“</p>`,
        },
      ],
      reflection: 'Habe ich eine Eigenschaft, die ich für schlecht halte — Sturheit, Schärfe —, die ich für eine gute Tat einsetzen kann?',
      takeaways: [
        '„ירשיע“ kommt von „böse“; nur bei Schaul bedeutet es „er siegte“: Das Böse wird zum Guten gewendet.',
        'Raschi nimmt den Raub von Haman, dem Hauptfeind: Wichtig ist, es dem Gegner zu entreißen.',
        '„Siehe, das Haus von Haman habe ich Ester gegeben“ — der Vers, in dem man die ganze Umkehrung sieht.',
      ],
      puzzle: {
        q: 'Setze zusammen, was Schaul und Ester gemeinsam haben.',
        pieces: ['„ירשיע“ — von „böse“', 'Schaul machte das Böse zum Sieg', 'Der Raub von Haman, dem Hauptfeind', '„Siehe, das Haus von Haman habe ich Ester gegeben“', 'Alles hat sich umgedreht'],
        meaning: 'Schaul und auch Mordechai und Ester „zerreißen“: Sie entreißen dem Bösen seine Kraft und wenden sie zum Guten.',
      },
    },
    {
      title: 'Teschuwa, die zupackt',
      cond: `<p>Der Vers „Binjamin ist ein Wolf, der zerreißt“ beginnt den sechsten Abschnitt von Wajechi. Und dieser Abschnitt endet mit den Worten von Josef an seine Brüder:</p><p class="verse" dir="rtl" lang="he">ואתם חשבתם עלי רעה אלקים חשבה לטובה</p><p>„Ihr habt Böses gegen mich gedacht, aber G-tt hat es zum Guten gedacht — um es so zu machen, wie es heute ist: ein großes Volk am Leben zu erhalten.“<sup data-src="gen-50-20"></sup> Was verbindet den Anfang und das Ende — und was bedeutet das für unsere Zeit?</p>`,
      steps: [
        {
          q: 'Wie nennt die Chassidut Binjamin — im Gegensatz zu Josef, dem „oberen Zaddik“?',
          hint: 'Sein Dienst geht von unten nach oben.',
          opts: ['„der untere Zaddik“', '„der obere Zaddik“', '„ein Handwerker“', '„ein Hirte“'],
        },
        {
          q: 'Welchem Dienst ähnelt der Dienst „von unten nach oben“?',
          hint: 'Mit dem Bösen kämpfen, bis es selbst gut wird.',
          opts: ['„der Teschuwa“', '„der Zedaka“', '„der Freude“', '„dem Schlaf“'],
        },
        {
          q: 'Was entreißt ein Baal Teschuwa dem Bösen?',
          hint: 'Das, was von der Klipa gefangen war.',
          opts: ['„Funken der Heiligkeit“', '„Geld“', '„Ehre“', '„Zeit“'],
        },
        {
          q: 'Warum hat G-tt nach Josef das Böse zum Guten gewendet?',
          hint: 'Das Ende von Vers 50,20.',
          opts: ['„um ein großes Volk am Leben zu erhalten“', '„damit Jaakow lebt“', '„damit Josef stirbt“', '„um ihn zu begraben“'],
        },
        {
          q: 'Was sagte der Rebbe Raschab über unsere Zeit?',
          hint: 'Die letzten Klärungen vor Moschiach — nicht auf Ordnung warten.',
          opts: ['„Schnapp und iss, schnapp und trink“', '„langsam, langsam“', '„sitz und tu nichts“', '„warte“'],
        },
      ],
      reveal: {
        h: 'Die Dunkelheit wird zu Licht',
        p: 'Binjamin ist der „untere Zaddik“: Sein Dienst geht von unten nach oben, wie bei einem Baal Teschuwa. Vollständige Teschuwa, bei der „absichtliche Sünden zu Verdiensten werden“, ist „Zerreißen“: die Funken der Heiligkeit, die in der Macht des Bösen waren, herausreißen und nach oben bringen. Darum sprechen Anfang und Ende des sechsten Abschnitts von einer Sache: Die Dunkelheit wird zu Licht. Josef sagt: Die böse Absicht kam nur von den Menschen, die Absicht von oben war gut — und genau so kommt „ein großes Volk am Leben zu erhalten“.<sup data-src="gen-50-20"></sup> Und in unserer Zeit, vor Moschiach, sagte der Rebbe Raschab: „Schnapp und iss, schnapp und trink“ — dann kommt auch die Erlösung „schnappend“, schnell.',
      },
      lessons: [
        {
          h: 'Der untere Zaddik',
          b: `<p>Der Rebbe erklärt den inneren Sinn von Raschis Worten. Man weiß: Josef heißt „oberer Zaddik“ und Binjamin „unterer Zaddik“. Der Dienst des oberen Zaddik geht von oben nach unten — G-ttlichkeit nach unten bringen; der Dienst des unteren geht von unten nach oben — das Untere reinigen und hochheben. Darum ähnelt der Dienst des unteren Zaddik der Teschuwa: ein Kampf mit der „anderen Seite“, bis das Böse selbst gut wird — „absichtliche Sünden werden für ihn zu Verdiensten“.</p><p>Das ist der innere Sinn des Segens „Binjamin ist ein Wolf, der zerreißt“:<sup data-src="gen-49-27"></sup> ein Segen für Teschuwa, die „zupackt“. Einem Feind etwas zu entreißen braucht besondere Kraft — und ein Baal Teschuwa hat sie: Sein Dienst ist „mit größerer Kraft“ als der Dienst der Gerechten. Der Zemach Zedek erklärt: Er „zerreißt die tierische Seele — und dadurch ‚reißt‘ er von oben herab, was über der ganzen Ordnung der Welten steht“.</p><p><b>Erklärung.</b> Darum wählt Raschi genau Giwa, Schauls „ירשיע“ und das Haus von Haman: In jeder Geschichte wird das Böse selbst zu Heiligkeit.<sup data-src="rashi-49-27"></sup><sup data-src="rashi-49-27-3"></sup></p>`,
        },
        {
          h: '„Ein großes Volk am Leben zu erhalten“',
          b: `<p>Der sechste Abschnitt beginnt mit „Binjamin ist ein Wolf, der zerreißt“ und endet mit Josefs Worten: „Fürchtet euch nicht … Ihr habt Böses gegen mich gedacht, aber G-tt hat es zum Guten gedacht — um ein großes Volk am Leben zu erhalten.“<sup data-src="gen-50-20"></sup> Der Rebbe fragt: Josef wollte seine Brüder trösten — warum erinnert er sie an „ihr habt Böses gedacht“? Und warum „ein großes (רב) Volk“, wenn Raschi erklärt, dass „ich habe viel (רב)“ der stolze Esaw sagte, und Jaakow sagte „ich habe alles“?</p><p>Die Antwort: „Der Anfang steckt im Ende.“ Josef erklärt, wie die böse Absicht selbst gut wurde: Das Böse kam nur von den Menschen, aber die Absicht von oben war „zum Guten“, damit aus dem Bösen Gutes wächst. Und warum muss das Gute gerade aus seinem Gegenteil wachsen? „Um ein großes Volk am Leben zu erhalten“: Die Funken, die vom Bösen gefangen sind, haben eine hohe Wurzel, wo es „viel Licht“ gibt; wenn man sie befreit, wird das Licht größer — und das Leben kommt „in großer Menge“.</p>`,
        },
        {
          h: '„Schnapp und iss“ — in unserer Zeit',
          b: `<p>Der Rebbe sagt: Der Dienst des „Wolfes, der zerreißt“ hat besonders mit unserer Zeit zu tun. Bekannt sind die Worte des Rebben Raschab: Weil jetzt die Zeit der allerletzten Klärungen vor dem Kommen von Moschiach ist, wartet man nicht auf Ordnung, sondern macht sie so: „Schnapp und iss, schnapp und trink“. Die Dunkelheit ist so groß — man muss ihr mit viel Mühe das Licht entreißen und sie zu Licht machen.</p><p><b>Erklärung.</b> Und wenn man so dient, „schnappend“, dann kommt auch die Erlösung so: schnell, „Ich werde sie beschleunigen“, bald, in unseren Tagen.</p>`,
        },
      ],
      reflection: 'Welche gute Tat schiebe ich auf „bis zum richtigen Moment“ — und ist es nicht Zeit, sie heute zu „schnappen“?',
      takeaways: [
        'Josef ist der „obere Zaddik“, Binjamin der „untere“: Sein Dienst geht von unten nach oben, wie Teschuwa.',
        'Vollständige Teschuwa „packt zu“: Sie entreißt dem Bösen die Funken der Heiligkeit und hebt sie hoch.',
        'Josef: „Ihr habt Böses gedacht, aber G-tt hat es zum Guten gedacht — um ein großes Volk am Leben zu erhalten.“',
        'Der Rebbe Raschab: vor Moschiach — „Schnapp und iss, schnapp und trink“; so, „schnappend“, kommt die Erlösung.',
      ],
      puzzle: {
        q: 'Setze den Weg der Rede zusammen.',
        pieces: ['Der untere Zaddik', 'Teschuwa „packt zu“', 'Funken beim Bösen', '„Ein großes Volk am Leben zu erhalten“', '„Schnapp und iss“'],
        meaning: 'Binjamins Dienst ist es, der Dunkelheit das Gute zu entreißen; in unserer Zeit bringt das die Erlösung näher.',
      },
    },
  ],
  final: {
    title: 'Fall gelöst',
    allSolved:
      'Alle vier Rätsel sind gelöst. „Zerreißen“ heißt dem entreißen, der sich wehrt. Darum nimmt Raschi nicht den Altar: Der Stamm Binjamin hat sich nach Giwa selbst herausgerissen, Schaul hat das „Böse“ zum Sieg gemacht, und das Haus von Haman bekam Ester. Das ist der Dienst des „unteren Zaddik“ — Teschuwa, die Dunkelheit in Licht verwandelt. Und in unserer Zeit heißt es: „Schnapp und iss“ — so kommt die Erlösung.',
  },
  puzzle: {
    q: 'Setze den Weg der Rede zusammen.',
    pieces: ['Ein Segen — ein Raubtier?', 'Dem entreißen, der sich wehrt', 'Der Raub von Haman', 'Teschuwa, die zupackt', '„Schnapp und iss“'],
    meaning: 'Vom „Wolf, der zerreißt“ zu einem Dienst, der der Dunkelheit das Licht entreißt und die Erlösung näher bringt.',
  },
  audience: 'Ab 12 Jahren: Parascha Wajechi, der Segen für Binjamin, Raschi, Schaul, Mordechai und Ester, Teschuwa. Jüngere — zusammen mit Erwachsenen.',
  practice:
    'Such dir diese Woche eine Gewohnheit oder Eigenschaft aus, die dich stört — und „schnapp“ dir ihre Kraft für eine gute Tat: Sturheit, um keinen Unterricht zu verpassen; Schnelligkeit, um als Erster zu helfen. Und tu heute eine gute Tat, die du aufgeschoben hast — „schnapp und iss“.',
  highlight: '„Binjamin ist ein Wolf, der zerreißt“ (Bereschit 49,27): das Gute dem entreißen, der sich wehrt.',
  share: ({ score, max, time, grid, allSolved, site }) => `✨ Jaakow segnet Binjamin: „Binjamin ist ein Wolf, der zerreißt.“ Raschi erklärt: „Sie werden Räuber sein“ — und nennt die Geschichte der Nebenfrau in Giwa. Wie kann das ein Segen sein?

Ich ermittle mit dem Lubawitscher Rebben — Niflaot des Rebben, Parascha Wajechi. ${allSolved ? 'Alle vier Rätsel gelöst:' : 'Mein Weg bis jetzt:'}

✦ ${score} von ${max} Punkten · ⏱ ${time}
${grid}

Vier Rätsel: ein Segen wie ein Raubtier, dem entreißen, der sich wehrt, der Raub von Haman und Teschuwa, die zupackt.
Spiel mit 👉 ${site}`,
  source:
    'Ermittlung nach einer Rede des Lubawitscher Rebben (Likkutej Sichot, Bd. 25, Wajechi 2; Freitag, Vorabend von Schabbat Wajechi, 10. Tewet 5744), aus der hebräischen Übersetzung; nacherzählt vom Projekt.',
};

export default de;
