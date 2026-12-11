import type { MezuzahText } from './types';

const de: MezuzahText = {
  lead:
    'Wo eine Mesusa nötig ist, auf welche Seite der Tür und in welche Höhe sie kommt, welchen Segen man sagt, wie man Mesusot prüft und was beim Umzug zu tun ist — kurz und der Reihe nach, nach dem Brauch von Chabad.',
  note:
    'Das ist Lernmaterial, keine halachische Entscheidung. In manchen Fällen sind die Autoritäten verschiedener Meinung; wenn dein Fall anders ist als der beschriebene, frag einen Rabbi.',
  steps: [
    ['Kauf eine koschere Mesusa', 'Bei einem zuverlässigen Sofer oder in einem Geschäft, das für sie einsteht. Eine Mesusa unbekannter Herkunft ist nicht geeignet.', 'buy'],
    ['Finde die Türen, die eine brauchen', 'Den Eingang der Wohnung und jedes Zimmer ab 4 × 4 Amot (≈ 192 × 192 cm), außer Toilette, Bad und ähnlichen Orten.', 'where'],
    ['Bestimme die Seite', 'Haupteingang — rechts vom Eintretenden. In der Wohnung — danach, wohin die Tür aufgeht („Heker Zir“).', 'side'],
    ['Markiere die Stelle', 'Am Anfang des oberen Drittels der Tür, nicht näher als ein Tefach (8–10 cm) am Türsturz, am äußeren Teil des Türpfostens.', 'height'],
    ['Bereite die Mesusa vor', 'Roll sie, wickle sie in Papier oder Folie und leg sie in eine Hülle — am besten durchsichtig und nicht aus Metall.', 'case'],
    ['Sag den Segen', '„…likboa Mesuso“ — ein Segen für alle Mesusot, die du jetzt hintereinander anbringst.', 'blessing'],
    ['Befestige sie sofort und fest', 'Leicht schräg, das obere Ende zum inneren Zimmer, so dass man sie ohne Werkzeug nicht abnehmen kann.', 'height'],
    ['Berühr die Mesusa', 'Beim Hineingehen und Hinausgehen legt man die Hand an die Mesusa. Geprüft werden die Mesusot einmal im Jahr — wie der Rebbe sagte.', 'check'],
  ],
  sections: [
    {
      id: 'mitzvah',
      h: 'Die Mizwa',
      he: 'מִצְוַת מְזוּזָה',
      body:
        '<p>Die Tora sagt es zweimal: „Und schreib sie an die Türpfosten deines Hauses und an deine Tore“ (<span class="he">וּכְתַבְתָּם עַל מְזֻזוֹת בֵּיתֶךָ וּבִשְׁעָרֶיךָ</span>, Dewarim 6,9; 11,20). Eine Mesusa ist ein Pergament, auf das ein Sofer von Hand zwei Abschnitte der Tora schreibt: „Schma Jisrael“ (Dewarim 6,4–9) und „Wehaja im schamoa“ (Dewarim 11,13–21). Auch die Hülle nennt man Mesusa, aber die Mizwa ist das Pergament.</p>' +
        '<p>Die Mesusa kommt an den Türpfosten jeder Tür, die in einen Wohnraum führt. Der Rebbe hat viel darüber gesprochen, wie wichtig eine koschere Mesusa an jeder Tür ist und dass man sie prüft.</p>' +
        '<p>Verlass dich nicht nur auf den Sofer: Neben dem koscheren Text kommt es auch auf die richtige Stelle an. Darum fragt man einen Rabbi, der diese Gesetze kennt, und lernt die Bücher darüber („Pitchej Schearim“, „Agur beOhalecha“ und andere) — mit Rücksicht auf die Bräuche von Chabad.</p>',
    },
    {
      id: 'buy',
      h: 'Welche Mesusa koscher ist',
      body:
        '<ul>' +
        '<li>Eine Mesusa schreibt ein Sofer — ein Mann, der zur Mizwa der Tefillin verpflichtet ist. Eine Mesusa, die eine Frau geschrieben hat, ist ungültig.</li>' +
        '<li>Man muss wissen, wer sie geschrieben hat und ob er alles Nötige eingehalten hat. Eine Mesusa „vom Markt“, über die der Verkäufer nichts weiß, darf man nicht benutzen — sie kommt in eine Geniza (einen Ort für heilige Texte, die man nicht mehr benutzen kann).</li>' +
        '<li>Über den Buchstaben müssen „Tagin“ sein — Krönchen. Über eine Mesusa ohne sie gibt es einen Streit; man hält sich an die strenge Meinung und lässt sie ergänzen. Fehlende Tagin können außerdem zeigen, dass der Schreiber nicht genug ausgebildet ist.</li>' +
        '<li>Eine geprüfte Mesusa rollen darf auch eine Frau — zum Beispiel eine Verkäuferin im Geschäft.</li>' +
        '</ul>',
    },
    {
      id: 'where',
      h: 'Wo eine Mesusa nötig ist',
      body:
        '<p><b>Nötig:</b></p><ul>' +
        '<li>Am Eingang der Wohnung und an jedem Zimmer mit mindestens 4 × 4 Amot (≈ 192 × 192 cm). Zu dieser Größe zählt auch der Platz von Schränken, Kühlschrank und Ähnlichem; etwas, das fest in den Raum gebaut ist (zum Beispiel ein Boiler), macht sie kleiner.</li>' +
        '<li>Die Mesusa gehört an alle solchen Türen, nicht nur an den Haupteingang.</li>' +
        '<li>Auch eine kleine Kammer, Speisekammer oder ein begehbarer Schrank, in den man hineingeht, braucht eine.</li>' +
        '<li>Eine Türöffnung, die eine Mesusa braucht, ist mindestens 32 cm breit und 80 cm hoch.</li>' +
        '<li>Eine Falttür („Harmonikatür“) ist eine gewöhnliche Tür; ihre Öffnung braucht eine Mesusa.</li>' +
        '<li>Auch in der Synagoge bringt man eine Mesusa an.</li>' +
        '</ul>' +
        '<p><b>Anbringen, aber ohne Segen</b> — wo es einen Zweifel oder Streit gibt:</p><ul>' +
        '<li>Eine Garage, deren Eingang die „Form einer Tür“ (Zurat HaPetach) hat, auch wenn dort kein Auto steht, sondern Sachen.</li>' +
        '<li>Eine Öffnung ohne Tür oder ohne Türsturz.</li>' +
        '<li>Ein Zimmer mit der Fläche von 4 × 4 Amot, das nicht quadratisch ist.</li>' +
        '<li>Ein Büro, ein Geschäft oder ein anderer Raum, in dem niemand ständig wohnt (auch wenn man manchmal dort schläft).</li>' +
        '<li>Eine heutige Synagoge — sie dient auch als Lehrhaus.</li>' +
        '<li>Ein Büro, in dem einer der Teilhaber kein Jude ist (wenn man nicht befürchten muss, dass die Mesusa entehrt wird).</li>' +
        '</ul>' +
        '<p><b>Nicht nötig:</b></p><ul>' +
        '<li>Orte, die nicht als würdig gelten: Toilette, Bad, Müllraum, Waschküche, wenn es dort unangenehm riecht und schmutzig ist.</li>' +
        '<li>Ein Raum, in dem man nur nach der Toilette die Hände wäscht, wenn er keinen anderen Zweck hat.</li>' +
        '<li>Ein Waschbalkon, auf dem schmutzige Wäsche liegt.</li>' +
        '<li>Die Kabine eines Aufzugs — sie dient nur zum Fahren zwischen den Stockwerken. Die Mesusot kommen an die Aufzugtüren auf den Stockwerken.</li>' +
        '<li>Eine frühere Toilette, die zur Kammer umgebaut wurde — solange die Wände nicht neu gestrichen und der Boden nicht erneuert ist. Danach bringt man die Mesusa an.</li>' +
        '<li>Wohnung und Geschäft eines Nichtjuden — auch wenn viele Juden hineingehen.</li>' +
        '</ul>',
    },
    {
      id: 'side',
      h: 'Auf welche Seite der Tür',
      he: 'הֶכֵּר צִיר',
      body:
        '<p><b>Haupteingang der Wohnung</b> — die Mesusa ist immer rechts vom Eintretenden, egal wo die Angeln sind.</p>' +
        '<p><b>In der Wohnung</b> bestimmt man die Seite nach dem Brauch von Chabad nach dem „Heker Zir“ — dem „Zeichen der Angel“, also danach, wohin die Tür aufgeht. Das Zimmer, in das die Tür aufgeht, gilt als das „innere“, und die Mesusa kommt rechts von dem, der es betritt.</p>' +
        '<ul>' +
        '<li>Eine Tür von der Wohnung aufs Dach, die nach außen, aufs Dach, aufgeht — rechts von dem, der aufs Dach hinausgeht; geht sie in die Wohnung auf — rechts von dem, der in die Wohnung kommt.</li>' +
        '<li>Eine Tür vom Wohnzimmer in den Garten, die in die Wohnung aufgeht — rechts von dem, der aus dem Garten hereinkommt.</li>' +
        '<li>Eine Hintertür, durch die man hinausgeht — auch danach, wohin die Tür aufgeht.</li>' +
        '</ul>' +
        '<p><b>Wenn es kein Zeichen der Angel gibt</b> (keine Tür oder eine Schiebetür):</p>' +
        '<ol>' +
        '<li>Rechts von dem, der das innere Zimmer betritt. Zum Beispiel ein Zimmer ohne Tür, das vom Wohnzimmer abgeht — rechts von dem, der das Zimmer betritt. Bei einer Schiebetür halten viele Rabbis von Chabad die Seite mit der Laufschiene für die innere.</li>' +
        '<li>Wenn unklar ist, welches Zimmer das innere ist — rechts von dem, der das Zimmer betritt, das mehr benutzt wird.</li>' +
        '<li>Wenn auch das unklar ist — nach der gewohnten Gehrichtung; und wenn auch die gleich ist — auf irgendeine Seite.</li>' +
        '</ol>' +
        '<p><b>Aufzug:</b> im Erdgeschoss — rechts von dem, der in den Aufzug steigt; in den anderen Stockwerken — rechts von dem, der aussteigt.</p>' +
        '<p>Wenn es keinen rechten Türpfosten gibt und rechts nur eine Wand ist, meinen manche, man befestigt die Mesusa an der Wand (ohne Segen), andere meinen, das ist nicht nötig. Rabbi Jehuda Kalman Marlow, seligen Andenkens, bestimmte, in so einem Fall eine Holzleiste anzubringen, damit die Mesusa nach allen Meinungen an einem Pfosten ist. In Zweifelsfällen — eine dünne Tür, zwei Türen nebeneinander und Ähnliches — frag einen Rabbi.</p>',
    },
    {
      id: 'height',
      h: 'Höhe, Stelle am Pfosten und Neigung',
      body:
        '<ul>' +
        '<li><b>Höhe.</b> Die Mesusa kommt an den Anfang des oberen Drittels der Tür. Wenn sie höher muss (zum Beispiel, weil Wagen sie immer wieder abstoßen), darf sie — aber nicht näher als ein Tefach (≈ 8–10 cm) am Türsturz.</li>' +
        '<li><b>Hohe Tür.</b> Ist die Tür sehr hoch, kommt die Mesusa tiefer — etwa auf Schulterhöhe.</li>' +
        '<li><b>Bogen.</b> Bei einer Tür mit Rundbogen misst man die Höhe von dort, wo der Bogen anfängt.</li>' +
        '<li><b>Breiter Pfosten.</b> Die Breite des Pfostens ist nicht begrenzt; ist er breit, kommt die Mesusa in das äußere Drittel, näher zum Ausgang.</li>' +
        '<li><b>Neigung.</b> Die Mesusa wird leicht schräg angebracht: das obere Ende zum inneren Zimmer.</li>' +
        '<li><b>Fest.</b> Die Mesusa muss so befestigt sein, dass man sie ohne Werkzeug nicht mit der Hand abnehmen kann. Hing sie vorher locker oder falsch, sagt man beim richtigen Anbringen den Segen.</li>' +
        '</ul>',
    },
    {
      id: 'case',
      h: 'Die Hülle',
      body:
        '<ul>' +
        '<li>Am besten eine durchsichtige Hülle — damit die Hineingehenden und Hinausgehenden den Namen Scha-dai auf der Rückseite der Mesusa sehen, besonders an der Haupttür. Wenn man Schmutz befürchtet oder aus Gründen der Zniut (Bescheidenheit), darf die Hülle undurchsichtig sein; man zeichnet auf ihr gewöhnlich den Buchstaben <span class="he">ש</span> — für den Namen Scha-dai.</li>' +
        '<li>Hüllen aus Metall, besonders aus Eisen, vermeidet man — diesen Brauch bringt man im Namen des Baal Schem Tow. Im Haus des Rebben wickelte man die Mesusot in Papier oder dicke Plastikfolie und legte sie nicht in harte Metallhüllen.</li>' +
        '<li>Wechselt man nur die Hülle und die Mesusa bleibt dieselbe, sagt man keinen Segen.</li>' +
        '</ul>',
    },
    {
      id: 'who',
      h: 'Wer sie anbringt und wann',
      body:
        '<ul>' +
        '<li>Die Pflicht liegt bei dem, der in der Wohnung wohnt: in einer Mietwohnung beim Mieter, nicht beim Vermieter.</li>' +
        '<li>Am besten bringt der Mann die Mesusot an; hat er keine Zeit, darf es auch die Frau.</li>' +
        '<li>Ein Kind vor der Bar Mizwa bringt die Mesusa nicht mit Segen an. Hat es das getan, nimmt man die Mesusa ab, und ein Erwachsener bringt sie neu ohne Segen an; oder man gibt sie zur Prüfung und bringt sie am nächsten Tag mit Segen an.</li>' +
        '<li>Man darf sie auch nachts anbringen — wie sonst, mit Segen.</li>' +
        '<li>Außerhalb des Landes Israel beginnt die Pflicht in einer Mietwohnung nach 30 Tagen. Nach dem Brauch von Chabad bringt man die Mesusa gleich beim Einzug an, ohne Segen, und am 30. Tag nimmt man sie ab und bringt sie neu mit Segen an.</li>' +
        '</ul>',
    },
    {
      id: 'check',
      h: 'Mesusot prüfen',
      body:
        '<ul>' +
        '<li>Nach dem Schulchan Aruch prüft man Mesusot zweimal in sieben Jahren. Aus den Gesprächen des Rebben geht hervor, dass es richtig ist, sie einmal im Jahr zu prüfen — „einmal in 12 Monaten“; der Rebbe brachte auch die Worte des „Mate Efraim“ über das Prüfen im Monat Elul.</li>' +
        '<li>Außer der Prüfung durch einen erfahrenen Sofer prüft man auch die Stelle, an der die Mesusa hängt.</li>' +
        '<li>Wenn du die Mesusot abnimmst, schreib auf, von welcher Tür jede kommt: Sie kommt an dieselbe Stelle zurück. Eine Mesusa darf nicht von einer Tür, die sie nach der Tora braucht, an eine Tür kommen, die sie nach den Weisen oder wegen eines Zweifels braucht — „Heiligkeit wird nicht gesenkt“. Sind sie doch durcheinandergekommen, darf man sie nachträglich an beliebige passende Türen bringen.</li>' +
        '<li>Man darf auch alle Mesusot auf einmal abnehmen. Nach dem Gesetz darf die Wohnung bis zu 30 Tage ohne sie bleiben, aber am besten bringt man sie am selben Tag zurück und lässt die Türen nicht über Nacht ohne Mesusot. Dauert die Prüfung mehrere Tage, nimmt man sie besser erst ab, wenn der Prüfer sie gleich prüfen kann, oder bringt für die Zeit andere an.</li>' +
        '<li>Der Segen beim Zurückbringen: Ist mehr als ein Tag vergangen, sagt man ihn. Viele Rabbis von Chabad lehren, dass man ihn auch nach kürzerer Zeit sagt; es gibt auch die Meinung, dass man ihn nicht einmal nach Wochen sagt. Um den Segen ohne Zweifel zu sagen, kann man gleich gute Mesusot vertauschen (zwischen Türen derselben Stufe).</li>' +
        '</ul>',
    },
    {
      id: 'moving',
      h: 'Umzug, Miete, Renovierung',
      body:
        '<ul>' +
        '<li>Wenn man aus einer Wohnung auszieht, nimmt man die Mesusot nicht ab — sie bleiben für die nächsten Bewohner. Man kann den Vermieter bitten, sie zu bezahlen oder sie durch einfachere ersetzen.</li>' +
        '<li>Wenn man befürchtet, dass sie entehrt oder weggeworfen werden oder dass Nichtjuden in der Wohnung wohnen werden, nimmt man sie ab.</li>' +
        '<li>Während einer Renovierung darf man die Mesusot abnehmen und in die vorläufige Wohnung bringen. Dort nimmt man sie aber später nicht ab, außer man bringt andere an ihrer Stelle an (auch einfachere); die Ausnahme — wenn dort Nichtjuden wohnen werden.</li>' +
        '<li>Eine Mesusa, die die früheren Bewohner hinterlassen haben, darf man durch die eigene geprüfte ersetzen — mit Segen.</li>' +
        '</ul>',
    },
  ],
  blessing: {
    h: 'Der Segen',
    how:
      'Man sagt ihn, bevor man die Mesusa befestigt. Bringt man mehrere Mesusot an, sagt man den Segen einmal vor der ersten und denkt dabei an die anderen, und bringt sie hintereinander an, ohne zwischendurch über anderes zu reden. Solange man noch mit dem Anbringen beschäftigt ist (zum Beispiel eine vergessene Hülle holt), sagt man den Segen nicht noch einmal.',
    tr: 'Gesegnet bist Du, Ewiger, unser G-tt, König der Welt, Der uns durch Seine Gebote geheiligt und uns befohlen hat, eine Mesusa anzubringen.',
    translit: 'Boruch Ato Adonoj Elohejnu Melech ho’olom, ascher kidschonu bemizwosow, weziwonu likboa Mesuso.',
    after:
      'Den Segen „Schehechejanu“ sagt man über eine Mesusa nicht (Juden aus dem Jemen haben den Brauch, ihn zu sagen). Hat man vergessen, den Segen zu sagen, sagt man ihn nicht später, indem man die Mesusa berührt.',
  },
  qaH: 'Fragen und Antworten',
  qaLead:
    '60 Fragen und Antworten des Halacha-Instituts, aus dem Hebräischen übersetzt. Das ist eine Übersetzung ihrer Antworten, keine eigene Entscheidung; in manchen Fällen sind die Autoritäten verschiedener Meinung.',
  qa: [
    [
      'Wer schreibt, kauft und anbringt',
      [
        [4, 'Darf eine Frau eine Mesusa schreiben?', 'Nein. Eine Mesusa, die eine Frau geschrieben hat, ist ungültig. Nach der Gemara dürfen nur die Mesusot schreiben, die zu Tefillin verpflichtet sind.'],
        [11, 'Darf eine Frau, die in einem Judaica-Geschäft arbeitet, Mesusot nach der Prüfung rollen?', 'Ja, das ist erlaubt.'],
        [47, 'Ich habe auf dem Markt eine gebrauchte Mesusa mit Hülle für 5 Schekel gekauft; der Verkäufer weiß nicht, woher sie ist. Ist sie koscher?', 'Nein. Man weiß nicht, wer sie geschrieben hat und ob er alles Nötige eingehalten hat, darum darf man sie nicht benutzen. Es lohnt sich, sie zu kaufen, um sie in eine Geniza zu bringen (einen Ort für heilige Texte, die man nicht mehr benutzen kann).'],
        [55, 'Sind Mesusot ohne Tagin (Krönchen über den Buchstaben) ungültig?', 'Darüber gibt es einen Streit. Man soll sich an die strenge Meinung halten und sie ergänzen lassen. Außerdem können fehlende Tagin zeigen, dass der Schreiber nicht genug ausgebildet ist.'],
        [1, 'Ein Kind vor der Bar Mizwa hat eine Mesusa angebracht und den Segen gesagt. Ist das richtig?', 'Darüber sind die Autoritäten verschiedener Meinung. Darum nimmt man die Mesusa ab, und ein Erwachsener bringt sie neu ohne Segen an, damit kein Segen umsonst gesagt wird. Oder man gibt die Mesusa zur Prüfung und bringt sie am nächsten Tag mit Segen an.'],
        [15, 'Darf ich die Mesusot zu Hause selbst anbringen, wenn mein Mann keine Zeit hat?', 'Am besten macht es der Mann. Aber wenn er keine Zeit hat, darf auch die Frau die Mesusot anbringen.'],
        [27, 'Wer muss in einer Mietwohnung die Mesusot anbringen — der Vermieter oder der Mieter? Darf ich die Mesusot aus der früheren Wohnung mitnehmen?', 'Die Pflicht liegt bei dem, der dort wohnt, also beim Mieter. In der früheren Wohnung darf man die Mesusot nicht abnehmen, aber man darf sie durch einfachere ersetzen.'],
        [44, 'Darf man eine Mesusa nachts anbringen, und sagt man den Segen?', 'Ja, man darf sie auch nachts anbringen, wie sonst — mit Segen.'],
      ],
    ],
    [
      'Wo eine Mesusa nötig ist',
      [
        [28, 'Reicht eine Mesusa nur am Haupteingang?', 'Nein. Mesusot gehören an alle Türen der Zimmer, die eine Mesusa brauchen.'],
        [2, 'Ein Raum war früher eine Toilette, aber die Sanitäranlagen wurden entfernt und es wurde eine Kammer daraus. Braucht er eine Mesusa?', 'Damit er nicht mehr als frühere Toilette gilt, muss man die Wände neu streichen und den Boden erneuern. Danach bringt man die Mesusa an.'],
        [8, 'Braucht ein Raum, in dem man nur nach der Toilette die Hände wäscht, eine Mesusa?', 'Wenn der Raum keinen anderen Zweck hat als das Händewaschen nach der Toilette, braucht er keine Mesusa.'],
        [38, 'Braucht die Tür von der Küche zum Waschbalkon eine Mesusa?', 'Wenn man dort wäscht und schmutzige Wäsche aufbewahrt, bringt man keine Mesusa an.'],
        [10, 'Braucht ein Aufzug eine Mesusa?', 'Die Kabine selbst meistens nicht, denn sie dient nur zum Fahren zwischen den Stockwerken. Die Mesusot kommen an die Aufzugtüren auf den Stockwerken: im Erdgeschoss — rechts von dem, der in den Aufzug steigt; in den anderen — rechts von dem, der aussteigt. Wer die Meinung der Autoritäten berücksichtigen will, nach denen auch die Kabine eine Mesusa braucht, darf dort eine ohne Segen anbringen; dann bringt man auch die Mesusot auf den Stockwerken ohne Segen an.'],
        [46, 'Braucht eine Falttür („Harmonikatür“) eine Mesusa?', 'Ja. So eine Tür gilt als gewöhnliche Tür, und ihre Öffnung braucht eine Mesusa.'],
        [13, 'Braucht der Eingang eines Lagers eine Mesusa, wenn die Öffnung etwa anderthalb Meter hoch ist?', 'Grundsätzlich braucht ein Lager mit mindestens 4 × 4 Amot eine Mesusa. Aber in diesem Fall bringt man sie ohne Segen an.'],
        [43, 'Sagt man den Segen, wenn man in einem Büro eine Mesusa anbringt?', 'Im Büro schläft man nachts nicht, und darüber sind die Autoritäten verschiedener Meinung. Darum bringt man die Mesusa ohne Segen an.'],
        [48, 'Sagt man den Segen, wenn man eine Mesusa in Geschäftsräumen anbringt, in denen man manchmal schläft?', 'Man bringt sie ohne Segen an: Gelegentliches Übernachten macht den Raum noch nicht zu einer festen Wohnung.'],
        [52, 'Braucht eine Synagoge eine Mesusa?', 'Ja, auch in der Synagoge bringt man eine Mesusa an.'],
        [53, 'Sagt man den Segen, wenn man in einer Synagoge eine Mesusa anbringt?', 'Heutige Synagogen dienen auch als Lehrhäuser. Weil es einen Streit über die Pflicht dort gibt, bringt man die Mesusa ohne Segen an.'],
        [29, 'Darf man im Büro eines Juden arbeiten, in dem keine Mesusa hängt?', 'Nach dem Gesetz ist das erlaubt, aber es ist gut, den Besitzer dazu zu bewegen, eine Mesusa anzubringen.'],
      ],
    ],
    [
      'Welche Seite und welche Höhe',
      [
        [51, 'Die Angeln der Haupttür eines Geschäfts sind rechts. Muss die Mesusa auch rechts sein?', 'Am Haupteingang kommt die Mesusa immer rechts vom Eintretenden, egal wo die Angeln sind.'],
        [7, 'Auf welche Seite kommt die Mesusa an einer Tür von der Wohnung aufs Dach?', 'Nach dem Brauch von Chabad richtet man sich danach, wohin die Tür aufgeht („Heker Zir“). Geht sie nach außen, aufs Dach, auf — rechts von dem, der aufs Dach hinausgeht. Geht sie in die Wohnung auf — rechts von dem, der in die Wohnung kommt.'],
        [41, 'Auf welche Seite kommt die Mesusa an einer Hintertür, durch die man hinausgeht?', 'Danach, wohin die Tür aufgeht („Heker Zir“).'],
        [58, 'Vom Wohnzimmer geht eine Tür in den Garten, sie geht in die Wohnung auf. Wohin kommt die Mesusa?', 'Rechts von dem, der aus dem Garten in die Wohnung kommt: Die Tür geht in die Wohnung auf.'],
        [54, 'Vom Wohnzimmer geht ein Zimmer ohne Tür ab. Auf welche Seite kommt die Mesusa?', 'Rechts von dem, der das Zimmer betritt.'],
        [45, 'Am Kücheneingang einer Einrichtung stoßen Wagen oft die Mesusa ab. Darf man sie höher, näher am Türsturz, anbringen?', 'Ja, in einer gewöhnlichen Tür darf sie höher, aber nicht näher als ein Tefach (etwa 8–10 cm) am Türsturz.'],
      ],
    ],
    [
      'Der Segen',
      [
        [5, 'Welchen Segen sagt man, wenn man eine Mesusa anbringt?', '„Boruch Ato Adonoj Elohejnu Melech ho’olom, ascher kidschonu bemizwosow, weziwonu likboa Mesuso“ — „…Der uns durch Seine Gebote geheiligt und uns befohlen hat, eine Mesusa anzubringen.“'],
        [17, 'Sagt man einen Segen für jede Mesusa, wenn man an mehreren Türen welche anbringt?', 'Ein Segen vor der ersten Mesusa genügt, mit der Absicht, dass er für alle anderen gilt. Alle Mesusot bringt man hintereinander an, ohne zwischendurch über anderes zu reden.'],
        [34, 'Ich habe mit Segen mehrere Mesusot angebracht und bin dann eine vergessene Hülle holen gegangen. Muss ich den Segen noch einmal sagen?', 'Nein. Solange du noch mit dem Anbringen der Mesusot beschäftigt bist, ist kein neuer Segen nötig.'],
        [21, 'Sagt man „Schehechejanu“, wenn man eine Mesusa anbringt?', 'Nein. Aber Juden aus dem Jemen haben den Brauch, diesen Segen zu sagen.'],
        [22, 'Sagt man den Segen, wenn man neue Mesusot in Zimmern anbringt, die vorher keine hatten?', 'Ja, wie bei jedem Anbringen einer Mesusa.'],
        [18, 'Wenn man eine alte Mesusa durch eine neue, bessere ersetzt, sagt man den Segen?', 'Ja, wenn man eine Mesusa durch eine andere ersetzt, sagt man den Segen.'],
        [33, 'Wir sind umgezogen, an der Tür ist noch die Mesusa der früheren Bewohner. Sagt man den Segen, wenn wir sie durch unsere eigene, gerade geprüfte ersetzen?', 'Ja, beim Ersetzen einer Mesusa sagt man den Segen.'],
        [35, 'Wenn man nur die Hüllen wechselt, sagt man den Segen?', 'Nein. Bleibt die Mesusa selbst dieselbe, sagt man keinen Segen.'],
        [9, 'Eine Mesusa ist von der Tür auf den Boden gefallen. Sagt man den Segen, wenn man sie zurückbringt?', 'Ja. Durch den Fall gab es eine Unterbrechung, darum sagt man beim neuen Anbringen den Segen.'],
        [23, 'Eine Mesusa hing verkehrt herum. Sagt man den Segen, wenn man sie richtig anbringt?', 'Ja. Eine verkehrt hängende Mesusa ist ungültig, darum gilt das richtige Anbringen als neues Anbringen — mit Segen.'],
        [39, 'Wenn man eine Mesusa abnimmt, um sie fester anzubringen, sagt man den Segen?', 'Wenn sie von Anfang an richtig angebracht war und man sie nur an derselben Stelle neu befestigt — nein. War sie vorher falsch befestigt oder hing sie locker, braucht man beim richtigen Anbringen den Segen.'],
        [30, 'Wenn man beim Anbringen den Segen vergessen hat, darf man die Mesusa später berühren und den Segen sagen?', 'Nein, später sagt man den Segen nicht.'],
        [37, 'Eine alte Mesusa war untauglich und wurde durch eine neue ersetzt. Darf man den Segen ein paar Tage später sagen?', 'Wenn die Tür ohne Zweifel eine Mesusa braucht, sagt man den Segen beim Anbringen. Wurde die Mesusa schon ohne Segen angebracht, sagt man ihn später nicht.'],
      ],
    ],
    [
      'Prüfen',
      [
        [26, 'Soll man aufschreiben, von welcher Tür jede Mesusa kommt?', 'Ja, es ist gut, jede zu kennzeichnen, um sie nach der Prüfung an ihren Platz zurückzubringen. So kommt eine Mesusa nicht von einer Tür höherer Pflichtstufe an eine Tür niedrigerer Stufe. Sind die Mesusot durcheinandergekommen, darf man sie nachträglich an beliebige passende Türen bringen.'],
        [36, 'Muss jede Mesusa an die Tür zurück, von der man sie abgenommen hat?', 'Ja. Diese Regel hält man ein, damit eine Mesusa nicht von einer höheren Stufe der Heiligkeit auf eine niedrigere kommt.'],
        [59, 'Ich habe alle Mesusot zur Prüfung abgenommen und weiß nicht mehr, welche wo hing. Was soll ich tun?', 'Im Allgemeinen darf man Mesusot umhängen, aber nicht von einer Tür, die sie nach der Tora braucht, an eine, die sie nur nach den Weisen oder aus Brauch und zusätzlicher Frömmigkeit braucht. Wenn du nicht mehr weißt, wo welche hing, darfst du sie an andere passende Türen bringen.'],
        [56, 'Muss man andere Mesusot anbringen, solange die eigenen zur Prüfung sind?', 'Meistens nicht; man darf sogar alle auf einmal abnehmen. Aber es ist gut, die geprüften Mesusot am selben Tag zurückzubringen und die Türen nicht über Nacht ohne Mesusot zu lassen. Zieht sich die Prüfung hin, ist es gut, vorläufige anzubringen. Weiß man schon vorher, dass die Prüfung mehrere Tage dauert, nimmt man die Mesusot besser erst ab, wenn der Prüfer sie gleich prüfen kann; und wenn man sie früher abnehmen muss — bringt man für die Zeit andere an.'],
        [24, 'Drei Mesusot waren zur Prüfung, zwei sind zurückgekommen; inzwischen hat man noch eine Tür gefunden, die eine Mesusa braucht. In welcher Reihenfolge bringt man sie an, und sagt man den Segen?', 'Seit dem Abnehmen ist mehr als ein Tag vergangen, darum sagt man beim neuen Anbringen den Segen. Welche Mesusa an welche Tür kommt, ist egal. Jede Tür, die eine Mesusa braucht, muss eine bekommen.'],
      ],
    ],
    [
      'Umzug, Miete, Renovierung',
      [
        [14, 'Ein Mieter hat eigene Mesusot angebracht. Darf er sie beim Auszug mitnehmen?', 'Grundsätzlich nimmt man beim Auszug die Mesusot nicht ab. Wenn man befürchtet, dass sie entehrt oder weggeworfen werden, darf man sie abnehmen. Sonst kann man den Vermieter bitten, sie zu bezahlen oder durch andere zu ersetzen. Ob man sie abnehmen darf, wenn der Vermieter sich weigert, ist umstritten.'],
        [25, 'Wir leben im Ausland und mieten für zwei Monate ein Landhaus. Braucht es eine Mesusa, und dürfen wir sie bei der Abreise mitnehmen?', 'Außerhalb Israels beginnt die Pflicht in einer Mietwohnung nach 30 Tagen. Nach dem Brauch von Chabad bringt man die Mesusa gleich beim Einzug an, ohne Segen, und am 30. Tag nimmt man sie ab und bringt sie neu mit Segen an. Bei der Abreise nimmt man die Mesusa gewöhnlich nicht mit, wenn das Haus einem Juden gehört. Wenn das Haus aber an Nichtjuden vermietet werden könnte, darf man sie abnehmen.'],
        [50, 'Während der Renovierung ziehen wir vorläufig in eine andere Wohnung. Dürfen wir die Mesusot dorthin mitnehmen und später zurückbringen?', 'Ja, in der Wohnung, die renoviert wird, darf man die Mesusot abnehmen. Hat man sie aber in der vorläufigen Wohnung angebracht, nimmt man sie dort nicht ab, außer man bringt andere an ihrer Stelle an, auch einfachere. Die Ausnahme — wenn in dieser Wohnung Nichtjuden wohnen werden: dann lässt man die Mesusot dort nicht.'],
      ],
    ],
    [
      'Die Mesusa und Nichtjuden',
      [
        [16, 'Darf man im Haus eines Nichtjuden eine Mesusa anbringen, wenn er selbst darum bittet?', 'Nein. Im Haus eines Nichtjuden bringt man keine Mesusa an.'],
        [20, 'Darf man einem Nichtjuden eine Mesusa verkaufen?', 'Nein, man darf einem Nichtjuden keine Mesusa verkaufen.'],
        [32, 'Man hat aus Versehen eine Mesusa im Geschäft eines Nichtjuden angebracht. Muss man sie abnehmen?', 'Wenn das Abnehmen Feindschaft auslösen kann, darf man sie lassen. Gibt es diese Gefahr nicht, nimmt man sie ab.'],
        [40, 'Braucht ein Büro, in dem einer der Teilhaber kein Jude ist, eine Mesusa mit Segen?', 'Man bringt die Mesusa ohne Segen an — wenn man nicht befürchten muss, dass sie entehrt wird.'],
        [57, 'Braucht der Eingang eines Hauses, in dem Juden und ein Nichtjude wohnen, eine Mesusa?', 'Wenn die Wohnung dem Nichtjuden gehört und nicht nur an ihn vermietet ist, ist der gemeinsame Eingang des Hauses von der Mesusa befreit.'],
        [60, 'Ein Geschäft an einer Tankstelle gehört einem Nichtjuden, aber viele Juden gehen hinein. Soll man dort eine Mesusa anbringen?', 'Ein Raum, der einem Nichtjuden gehört, ist von der Mesusa befreit, auch wenn oft Juden hineingehen.'],
      ],
    ],
    [
      'Hülle, Achtung, Bräuche',
      [
        [31, 'Muss die Hülle durchsichtig sein?', 'Am besten durchsichtig — damit die Hineingehenden und Hinausgehenden den Namen Scha-dai sehen, besonders an der Haupttür. Wenn man Schmutz befürchtet oder aus Gründen der Zniut (Bescheidenheit), darf man eine undurchsichtige nehmen; man zeichnet auf ihr gewöhnlich den Buchstaben <span class="he">ש</span> — für den Namen Scha-dai.'],
        [3, 'Darf man eine Metallhülle benutzen?', 'In der Praxis vermeidet man Hüllen aus Eisen. Im Haus des Rebben wickelte man die Mesusot in Papier oder dicke Plastikfolie und legte sie nicht in harte Metallhüllen.'],
        [42, 'Gibt es einen Brauch, keine Metallhüllen zu benutzen?', 'Ja, diesen Brauch bringt man im Namen des Baal Schem Tow.'],
        [6, 'Muss man die Mesusa küssen?', 'Beim Hineingehen und Hinausgehen legt man gewöhnlich die Hand an die Mesusa und küsst aus Liebe zur Mizwa die Hand, die sie berührt hat. Der Rebbe küsste die Hand nicht, sondern legte sie nur an die Mesusa.'],
        [12, 'Darf man eine Mesusa im Schrank aufbewahren, wenn sie nirgends hängt?', 'Ja. Der Rebbe erzählte, dass der Rebbe Rajaz immer eine Mesusa auf seinem Tisch hatte.'],
        [49, 'Ich habe eine Mesusa in zwei Schutzhüllen in der Tasche. Darf ich mit ihr auf die Toilette, wenn niemand da ist, bei dem ich sie lassen kann?', 'Wenn man sie draußen nicht sicher aufbewahren kann, ist es erlaubt.'],
        [19, 'Wohin stellt man die Chanukka-Menora an einer Tür, an der keine Mesusa hängt?', 'In der Tür eines der Zimmer der Wohnung stellt man die Menora links vom Eintretenden auf, gegenüber der Mesusa: Der Mensch ist von Mizwot umgeben — rechts die Mesusa, links die Chanukka-Lichter. Hat die Tür keine Mesusa, stellt man die Menora rechts auf.'],
      ],
    ],
  ],
  cases: {
    h: 'Schwierige Fälle',
    lead:
      'Besprechungen aus dem Forum zu Fragen von STaM („⁨פורום לנושאי סת״ם⁩“, hebrewstam.blogspot.com), nacherzählt. Das sind Meinungen der Verfasser einzelner Antworten, keine allgemeine Entscheidung: Frag für deinen Fall einen Rabbi.',
    items: [
      [
        'window',
        '„Soll er durchs Fenster hereinkommen“: Heker Zir gegen den gewohnten Eingang',
        '<p>Nach dem Brauch, den man vom Rebben übernommen hat, kommt die Mesusa in der Wohnung nach dem <span class="he">הֶכֵּר צִיר</span> — danach, wohin die Tür aufgeht. Und wenn man das Zimmer in Wirklichkeit nur von der anderen Seite betritt? Der Rebbe Raschab antwortete: <span class="he">״יִכָּנֵס דֶּרֶךְ הַחַלּוֹן״</span> — „soll er durchs Fenster hereinkommen“. Diese Antwort hörte Rabbi Jaakow Landa, und zwei Rabbis von Chabad verstanden sie verschieden:</p>' +
        '<ul>' +
        '<li><b>Rabbi Jaakow Landa</b> — sie weist die Frage nur ab: Auf den tatsächlichen Eingang schaut man nicht, und auch in einem Zimmer ohne Fenster richtet man sich nach dem Heker Zir.</li>' +
        '<li><b>Rabbi Salman Schimon Dworkin</b> — wörtlich gemeint: Gibt es ein Fenster, kann man sagen, man kommt durch es herein, und der Heker Zir entscheidet; gibt es keins, wird der tatsächliche Eingang nicht beiseitegeschoben, und der Heker Zir entscheidet nicht.</li>' +
        '</ul>' +
        '<p><b>Was man beim Rebben sah.</b> Rabbi Schalom Dowber Levin fand in der Zeitschrift „Or HaDarom“ (Melbourne, Heft 5, Sommer 5748) das Zeugnis von Rabbi Chaim Rapoport: Zu Pessach 5724, vor dem Seder, kam der Rebbe in den Speisesaal der Schüler von „Tomchej Tmimim“, sah, dass die Mesusa zwischen Speisesaal und Küche rechts beim Betreten der Küche hing und nicht nach dem Heker Zir, und fragte: „Gibt es denn zwischen der Küche und der Straße kein Fenster?!“ Daraus schließt Rabbi Levin, dass der Rebbe es so verstand wie Rabbi Dworkin.</p>' +
        '<p><b>Was Balkon und Treppe nicht beweisen.</b> Der Verfasser bemerkt: Ein Balkon ohne Dach (wie bei der Wohnung des Rebben Rajaz in 770) ist nach einer Meinung selbst von der Mesusa befreit, und nur der Eingang von ihm in die Wohnung verpflichtet — dann kommt die Mesusa rechts beim Betreten der Wohnung, und das ist kein Heker Zir. Ebenso Hof und Treppenabsatz: Die Pflicht kommt vom Eingang in die Wohnung, darum richtet man sich am Haupteingang nicht gegen den Weg in die Wohnung nach dem Heker Zir. Warum der Rebbe zwischen Haupt- und Seitentür der Wohnung in 770 unterschied, bleibt unklar.</p>' +
        '<ul>' +
        '<li>Es gibt ein Fenster, die Angeln sind gegen den gewohnten Eingang: nach beiden — nach dem Heker Zir.</li>' +
        '<li>Kein Fenster: nach Rabbi Landa — nach dem Heker Zir, nach Rabbi Dworkin — nicht. Rabbi Levin neigt zu Rabbi Dworkin.</li>' +
        '</ul>',
      ],
      [
        'returned',
        'Eine Mesusa, die zur Prüfung abgenommen wurde oder von selbst gefallen ist',
        '<p>Hier steht, was den Abschnitt „Mesusot prüfen“ und die Fragen 9 und 24 ergänzt.</p>' +
        '<ul>' +
        '<li><b>Zur Prüfung abgenommen.</b> Nach dem verbreiteten Brauch: am selben Tag zurück — kein Segen; am nächsten Tag — Segen; ein Fehler wurde gefunden oder die Mesusa ersetzt — immer ein Segen, auch am selben Tag. Grundlage ist der „Aruch HaSchulchan“ (Jore Dea 289): der Vergleich mit einem Tallit, den man eine Weile abgelegt hat.</li>' +
        '<li><b>Nach dem Alten Rebben</b> (Schulchan Aruch HaRaw 8,23): Wer den Tallit ablegt und ihn einige Stunden nicht wieder anlegen will, sagt beim Wiederanlegen den Segen, auch am selben Tag. Ebenso eine Mesusa, die für einige Stunden abgenommen wurde: Beim Zurückbringen sagt man den Segen; man rät, ihre Stelle dabei ein wenig zu verschieben.</li>' +
        '<li><b>Von selbst gefallen.</b> Nach aschkenasischem Brauch sagt man den Segen neu, auch wenn man sie sofort zurückbrachte (wie bei einem gefallenen Tallit); nach sefardischem Brauch nicht.</li>' +
        '</ul>' +
        '<p>Quellen: Schulchan Aruch HaRaw 8,23; „Pitchej Tschuwa“; „Aruch HaSchulchan“, Jore Dea 289.</p>',
      ],
      [
        'balcony3',
        'Eine dreiteilige Öffnung zwischen Wohnung und Balkon',
        '<p>Eine Öffnung aus drei Teilen: Der linke ist festes Glas, die zwei rechten sind Türen, die in die Wohnung aufgehen. Festes Glas ist kein Durchgang, darum endet die Öffnung dort, wo der Teil endet, durch den man gehen kann.</p>' +
        '<ul>' +
        '<li><b>Nach dem Heker Zir</b> gehören die Türen zur Wohnung, und die Mesusa müsste auf der Balkonseite sein, rechts beim Betreten der Wohnung, am Rand des Durchgangs. Dort kann man sie aber nicht anbringen: Der Rollladen schließt direkt an der Tür, und den Rahmen kann man nicht aushöhlen. Hinter die Tür kann sie nicht: Nach dem Rambam ist eine Mesusa hinter der Tür ungültig. Darum ist die Öffnung nach Meinung des Verfassers nach diesem Weg befreit.</li>' +
        '<li><b>Nach der gewohnten Gehrichtung</b> (so bestimmen viele Gelehrte die Seite, und der Verfasser erlaubt es auch nach dem Brauch von Chabad, wenn man den Heker Zir nicht anwenden kann) — von der Wohnung auf den Balkon.</li>' +
        '</ul>' +
        '<p><b>Ergebnis des Verfassers:</b> Die Mesusa kommt rechts von dem, der aus der Wohnung auf den Balkon geht — ohne Segen, denn die Pflicht ist hier zweifelhaft.</p>',
      ],
      [
        'twodoors',
        'Zwei Türen zwischen Wohnzimmer und Balkon',
        '<p>Das Wohnzimmer geht auf einen Balkon von mindestens 4 × 4 Amot, in der Öffnung sind zwei Türen. Wie viele Mesusot?</p>' +
        '<ul>' +
        '<li><b>Jede Tür hat eigene Pfosten, und zwischen den Rahmen ist mindestens ein Tefach</b> — zwei Öffnungen: zwei Mesusot, jede nach dem Heker Zir ihrer Tür.</li>' +
        '<li><b>Die Pfosten sind gemeinsam oder zwischen den Türen ist weniger als ein Tefach</b> (auch wenn die Türen selbst weit auseinander sind) — eine Öffnung: eine Mesusa an der Öffnung auf der Seite der Wohnung, nach dem Heker Zir.</li>' +
        '<li><b>Nur eine Tür hat eigene, vorstehende Pfosten</b> — sie ist die Haupttür: Die Mesusa kommt an sie, nach dem Heker Zir; die zweite Tür ist von einer eigenen Mesusa befreit.</li>' +
        '</ul>' +
        '<p>Die Zahl der Mesusot hängt nicht von der Zahl der Flügel ab, sondern davon, ob es eine Öffnung ist oder zwei: eigene Pfosten und der Abstand zwischen ihnen.</p>',
      ],
      [
        'regel',
        '„Bei der Mesusa richtet man sich nach dem Gewohnten“ (הָלַךְ אַחַר הָרָגִיל)',
        '<p><b>Wenn man die rechte Seite des Eingangs nicht bestimmen kann</b> — kein Heker Zir, kein anderes Zeichen, keine gewohnte Richtung (zum Beispiel von der Straße):</p>' +
        '<ul>' +
        '<li><b>„Igrot Mosche“</b> (Jore Dea, Teil 1, 176): Die Öffnung ist befreit. Die Stelle der Mesusa bestimmt das Gesetz, nicht der Wunsch des Menschen; die rechte Seite des Eingangs („<span class="he">בֵּיתֶךָ — בִּיאָתְךָ</span>“) muss tatsächlich sichtbar sein. Beleg — Menachot 33a: Raw Nachman sagte zum Exilarchen „stell zuerst die Tür auf“ (<span class="he">קְבַע דָּשָׁא בְּרֵישָׁא</span>). Eine Tür in der Mitte, die keine Richtung zeigt, hilft nicht. Weiß man aber, dass man gewöhnlich von einer bestimmten Seite hereinkommt (von der Straße in die Wohnung), braucht man eine Mesusa.</li>' +
        '<li><b>Die meisten späteren Gelehrten</b> („Mikdasch Meat“ 289,13, „Daat Kedoschim“, „Minchat Elasar“, „Schewet HaLewi“, „Chowat HaDar“, S. 64, Anm. 12; vgl. Jerusalemer Talmud, Ende Megila): Der Hausherr wählt die Seite selbst. Nach dem „Chowat HaDar“ macht er sie, indem er die Mesusa auf einer Seite anbringt, zur rechten Seite des Eingangs.</li>' +
        '</ul>' +
        '<p><b>Die zwei Regeln des Talmud streiten nicht:</b> „nach dem Heker Zir“ und „nach dem Gewohnten“ gelten für verschiedene Fälle. Nach Tosafot und dem „Mordechai“: eine Öffnung zwischen Räumen verschiedener Besitzer — nach dem Heker Zir; eines Besitzers — nach dem gewohnten Gebrauch und der Wichtigkeit des Raums (<span class="he">דַּעַת בַּעַל הַבַּיִת</span>). Darum kommt nach dem „Mordechai“ (im „Bejt Josef“, Jore Dea 289) die Mesusa an einer Tür zwischen zwei Zimmern rechts beim Betreten des wichtigeren, das mehr benutzt wird. Nach dem Rambam: zwischen zwei Räumen, die beide eine Mesusa brauchen — nach dem Heker Zir; zwischen einem verpflichteten und einem befreiten — nach dem gewohnten Gebrauch.</p>' +
        '<p><b>Das Haus des Verfassers des „Mikdasch Meat“:</b> drei Zimmer hintereinander, das erste geht auf die Straße, das dritte auch in den Hof. Zwischen dem ersten und zweiten und zwischen dem zweiten und dritten hängt die Mesusa rechts auf dem Weg von der Straße nach innen, obwohl die Türen in die andere Richtung aufgehen. Zwischen dem dritten Zimmer und dem Hof — rechts beim Hereinkommen aus dem Hof, obwohl die Angel auf der Hofseite ist: Der Weg in den Hof ist ein Hinausgehen, nicht der Haupteingang.</p>' +
        '<p><b>Ein Keller mit zwei Eingängen</b> (Maharil): ein großer von der Straße, nur zur Erntezeit benutzt; ein kleiner von der Wohnung, ständig benutzt. Ist der kleine eine richtige Türöffnung, kommt die Mesusa an ihn, und der große ist befreit; ist er niedriger als 10 Tefachim und schmaler als 4, ist er nur ein Loch, und die Mesusa braucht man am großen. So auch der Rema (Jore Dea 286,18): Der kleine Eingang befreit den großen nur, wenn er selbst für eine Mesusa taugt. Eine Öffnung, unten niedrig und in der Mitte hoch, führt zur Frage „<span class="he">חוֹקְקִין לְהַשְׁלִים</span>“ (das Fehlende hinzurechnen): Rabbi Meir — ja, die Weisen — nein, und der „Bejt Josef“ entscheidet wie die Weisen; der Verfasser versteht den Maharil so, dass ein solcher Durchgang schon eine Türöffnung ist und kein Loch.</p>' +
        '<p><b>Warum ein häufiger Eingang einen seltenen befreit:</b> Das gilt für Räume, die wegen ihrer Verbindung zur Wohnung eine Mesusa brauchen (Keller, Kammer, Lernraum): Der häufige Eingang ist der Eingang „von der Wohnung“, der seltene wie in einen eigenen Raum. Ein Keller mit nur einem Eingang braucht dort immer eine.</p>' +
        '<p><b>Ergebnisse des Verfassers:</b></p><ol>' +
        '<li>In einer gewöhnlichen Wohnung befreit die Regel „nach dem Gewohnten“ selten benutzte Eingänge nicht: Alle passenden Öffnungen brauchen eine Mesusa.</li>' +
        '<li>Ein Durchgang zwischen Wohnung und Lernraum, ein Keller oder eine Kammer mit mehreren Eingängen — häufige Eingänge brauchen eine, seltene sind befreit.</li>' +
        '<li>Ein Keller mit einem Eingang — braucht eine, wie selten er auch benutzt wird.</li>' +
        '<li>Die Seite des Eingangs ist nicht zu bestimmen: Nach „Igrot Mosche“ ist die Öffnung befreit, nach vielen anderen wählt man die Seite selbst.</li>' +
        '</ol>',
      ],
      [
        'beitshaar',
        'Torhaus (בֵּית שַׁעַר): Vorraum, Flur, Treppenabsatz',
        '<p><b>Ein Torhaus</b> ist ein Raum oder Durchgang, der nur zum Betreten des Hauptraums dient und selbst nicht bewohnt wird: Vorraum, Wachhäuschen am Eingang, Flur, Treppenabsatz, Durchgang in einen Saal.</p>' +
        '<ul>' +
        '<li><b>Der Rif und der Rambam:</b> Es braucht eine Mesusa, wenn es in Räume führt, die eine brauchen; wenn nicht — ist es befreit.</li>' +
        '<li><b>Rabbi Jizchak Baal HaTosafot:</b> Es braucht eine auch ohne Zugang zu einer Wohnung — nach den Weisen. Der Verfasser meint, die Pflicht des Torhauses ist von den Weisen, auch wenn es in die Wohnung führt.</li>' +
        '</ul>' +
        '<p><b>Den Heker Zir berücksichtigt man hier nicht.</b> In der Öffnung zwischen Torhaus und Wohnung kommt die Mesusa rechts von dem, der aus dem Torhaus in die Wohnung geht, auch wenn die Tür zum Torhaus hin aufgeht: Die Pflicht kommt von der Wohnung. Ebenso bei mehreren Fluren hintereinander — rechts auf dem Weg zum Hauptwohnraum.</p>' +
        '<p><b>Garten.</b> Ein Garten nur für Bäume und Gemüse ist befreit; einer, in dem man isst, spazieren geht und Zeit verbringt, braucht nach Rabbi Jizchak eine — von den Weisen, die Mesusa kommt ohne Segen. Ein Torhaus vor einem befreiten Ort ist auch befreit.</p>' +
        '<p><b>Wann das Torhaus selbst eine braucht:</b> ein Steinbogen vor dem Eingang, innen kleiner als 4 × 4 Amot, ohne Tür, nur zur Zierde — keine Mesusa; hat er eine Tür (auch auf kleinerer Fläche) oder 4 × 4 Amot — nötig, am Eingang in den Bogen. Ebenso ein Rahmen vor dem Eingang, der einen eigenen Raum bildet.</p>' +
        '<p><b>Ein Vorraum vor einem Büro</b> (Doppeltüren gehen nach außen auf, in einen Flur von der Straße), nach dem Brauch von Chabad:</p>' +
        '<ul>' +
        '<li>Der Vorraum ist nur Durchgang: ein Torhaus, den Heker Zir berücksichtigt man nicht, die Mesusa kommt rechts von dem, der von der Straße ins Büro geht.</li>' +
        '<li>Der Vorraum wird für sich benutzt (Schränke, ein Platz zum Essen und Ähnliches): ein eigener Raum, und nach dem Heker Zir kommt die Mesusa rechts von dem, der aus dem Büro in den Vorraum geht.</li>' +
        '<li>Doppeltüren sind eine Öffnung: eine Mesusa am rechten Pfosten des gemeinsamen Rahmens (beim eigenen Raum — am Rahmen des geschlossenen Flügels).</li>' +
        '</ul>',
      ],
      [
        'loose',
        'Der Türpfosten mit der Mesusa wackelt',
        '<p>Der Pfosten mit der Mesusa hat sich teilweise gelockert: Unten sind die Nägel herausgezogen, beim Öffnen bewegt er sich ein wenig mit der Tür und löst sich von der Wand, dann kommt er zurück; oben hält er noch am Türsturz. Wenn man ihn wieder annagelt — ist die Mesusa dann nicht von selbst tauglich geworden statt durch eine Handlung, <span class="he">תַּעֲשֶׂה וְלֹא מִן הֶעָשׂוּי</span>?</p>' +
        '<ul>' +
        '<li>Der Pfosten hält oben, hat sich nicht ganz von der Wand gelöst und wackelt nicht von selbst — er gilt nicht als von seinem Platz entfernt, und es gibt kein Problem.</li>' +
        '<li>Der Pfosten wackelt von selbst, ohne die Tür — er ist wohl nicht mehr fest angebracht, und die Mesusa kann ungültig sein. Der Verfasser vergleicht das mit einer Trennwand, die einem gewöhnlichen Wind (<span class="he">רוּחַ מְצוּיָה</span>) nicht standhält — sie gilt nicht als Trennwand.</li>' +
        '</ul>',
      ],
      [
        'behind',
        'Vor der Tür oder hinter der Tür',
        '<p>Was tun, wenn die Tür die ganze Öffnung verdeckt und man die Mesusa nicht an der gewohnten Stelle befestigen kann?</p>' +
        '<ul>' +
        '<li><b>Hinter der Tür.</b> Der Rambam: ungültig, auch innerhalb der Öffnung unter dem Türsturz. Der Tur, der Rema und andere erlauben es in manchen Fällen, besonders am Pfosten selbst; im Notfall kann man sich auf die Erlaubenden stützen, um nicht ohne die Mizwa zu bleiben.</li>' +
        '<li><b>An der Wand hinter der Tür, nicht am Pfosten</b> — ungültig.</li>' +
        '<li><b>Am Pfosten hinter der Tür, auf der Zimmerseite</b> — gültig nach dem Tur und dem Rema, nicht nach dem Rambam.</li>' +
        '<li><b>Direkt hinter der Tür, in der Öffnung, unter dem Türsturz</b> — gültig nach den meisten, nicht nach dem Rambam.</li>' +
        '<li><b>Außerhalb der Öffnung, nicht weiter als ein Tefach (≈ 8–10 cm) von ihr</b> — gültig, nach Meinung des Verfassers auch nicht unter dem Türsturz.</li>' +
        '</ul>' +
        '<p><b>Ergebnis des Verfassers:</b> Besser bringt man die Mesusa vor der Tür an, außen, so nah wie möglich an der Öffnung, innerhalb eines Tefach (und wenn dort ein eigener Pfosten ist — an ihm): So berücksichtigt man die strenge Meinung des Rambam. Geht die Tür nach außen auf und ist davor kein Platz, bespricht der Verfasser das Anbringen hinter der Tür und unterscheidet, ob die Tür in der Öffnung steht oder davor.</p>',
      ],
    ],
  },
  ui: {
    tilesH: 'Die wichtigsten Fragen',
    stages: ['Vorher', 'Anbringen', 'Prüfen und Umzug', 'Fragen und schwierige Fälle'],
    tiles: {
      mitzvah: ['Was ist eine Mesusa?', 'Ein Pergament mit den Abschnitten „Schma“ und „Wehaja im schamoa“, von einem Sofer geschrieben. Die Mizwa ist das Pergament, nicht die Hülle.'],
      who: ['Wer bringt sie an, und wann?', 'Wer im Haus wohnt, auch ein Mieter. Nach Chabad-Brauch gleich beim Einzug; in einer Mietwohnung außerhalb des Landes Israel am 30. Tag noch einmal, mit Segen.'],
      buy: ['Welche Mesusa kaufen?', 'Eine von einem Sofer geschriebene, bei einem Verkäufer, der für sie einsteht. Eine Mesusa unbekannter Herkunft taugt nicht.'],
      where: ['Wo braucht man eine Mesusa?', 'Am Eingang und an jedem Raum ab 4 × 4 Ellen (≈ 192 × 192 cm). Nicht an Toilette, Bad und ähnlichen Orten.'],
      side: ['Auf welche Seite?', 'Haupteingang — rechts vom Eintretenden. Im Haus — rechts von dem, der den Raum betritt, in den die Tür aufgeht.'],
      height: ['In welcher Höhe?', 'Am Anfang des oberen Drittels der Türöffnung, nicht näher als ein Tefach (8–10 cm) am Sturz; leicht schräg, oben nach innen.'],
      case: ['Welche Hülle?', 'Am besten durchsichtig und nicht aus Metall; die Mesusa wird in Papier oder Folie gewickelt.'],
      blessing: ['Welcher Segen?', '„…weziwonu likboa Mesuso“ — einer für alle Mesusot, die du jetzt nacheinander anbringst.'],
      check: ['Wie oft prüfen?', 'Nach dem Wort des Rebben — einmal im Jahr. Eine abgenommene Mesusa kommt an dieselbe Tür zurück.'],
      online: ['Online prüfen', 'Schick ein Foto deiner Mesusa, und ein Sofer schaut sie online an. Die ersten 2 Mesusot sind kostenlos.'],
      moving: ['Umzug und Renovierung?', 'Beim Auszug nimmt man die Mesusot nicht ab — sie bleiben für die nächsten Mieter; man darf sie durch einfachere ersetzen.'],
      qa: ['Weitere Fragen', '60 Fragen und Antworten des Instituts für Halacha — nach Themen, mit Suche.'],
      cases: ['Schwierige Fälle', 'Balkon, zwei Türen, „er soll durchs Fenster kommen“, ein wackeliger Türpfosten — 8 Erörterungen.'],
    },
    short: 'Kurz',
    related: 'Fragen zum Thema',
    top: '↑ Zu den wichtigsten Fragen',
    stepsLead: 'Eine Checkliste: alles der Reihe nach, wenn du eine Mesusa anbringst.',
  online: {
    h: 'Mesusot online prüfen',
    banner: 'Prüf deine Mesusot online, ohne aus dem Haus zu gehen. Die ersten 2 Mesusot sind kostenlos!',
    bannerBtn: 'So geht’s',
    free: 'Die ersten 2 Mesusot sind kostenlos',
    mail: 'Per E-Mail schreiben',
    bot: 'Telegram-Bot',
    phone: 'Schreib im Bot bitte deine Telefonnummer dazu: wegen mancher Kontoeinstellungen können wir sonst nicht antworten.',
    whyH: 'Warum darf man online prüfen?',
    why: [
      'Die Mesusa wurde schon einmal persönlich von einem Sofer geprüft, und der Blick online hilft sicherzugehen, dass Buchstaben und Pergament in Ordnung sind.',
      'Wo du wohnst, gibt es keinen Sofer, und die Prüfung ist dringend.',
      'Ein gutes Foto — ohne Spiegelung, bei gutem Licht, in hoher Auflösung — zeigt die Einzelheiten und Schäden.',
    ],
    warn: 'Eine Prüfung nach Foto ersetzt nicht die volle Prüfung beim Sofer. Sie ist ein schneller erster Schritt; bei Zweifeln, beim Kauf oder Austausch einer Mesusa muss ein erfahrener Sofer (Magiah) sie persönlich prüfen.',
    howH: 'Vor dem Senden: so gehst du mit dem Pergament um',
    howLead: 'Mach alles an einem trockenen, sauberen und sicheren Ort, damit das Pergament heilig und unversehrt bleibt.',
    steps: [
      [
        'Nimm die Mesusa aus der Hülle',
        '<p>Nimm eine Pinzette (am besten aus Kunststoff oder mit runden Spitzen) oder einen kleinen Schraubenzieher. Hüllen sind verschieden: mit abnehmbarer Rückwand, mit Deckel oben oder unten, mit oder ohne Gewinde. Öffne die Hülle vorsichtig und nimm das Pergament heraus; meist ist es in Folie gewickelt — nimm sie mit der Hand oder der Pinzette ab.</p>' +
          '<ul><li><b>Merk dir, aus welchem Zimmer die Mesusa ist</b>, damit sie an denselben Platz zurückkommt und nicht mit anderen verwechselt wird. Auf das Pergament selbst darf man nichts schreiben!</li>' +
          '<li>Keine Schere und keine spitzen Gegenstände — sie können die Mesusa beschädigen.</li></ul>',
      ],
      [
        'Mach die Fotos',
        '<ul><li>Zu zweit ist es leichter: einer hält das Pergament an den Ecken, so wie es sich sonst rollt, der andere fotografiert. Oder beschwere die Ränder mit schweren Gegenständen, sodass alle Buchstaben zu sehen sind.</li>' +
          '<li>Gutes, gleichmäßiges Licht, ohne Spiegelung und Schatten. Die Kamera genau senkrecht über dem Pergament, die ganze Mesusa gerade im Bild.</li>' +
          '<li>Kein Blitz und keine Filter; die höchste Auflösung der Kamera.</li>' +
          '<li>Fotografiere beide Seiten des Pergaments — vorne und hinten.</li>' +
          '<li><b>Schick die Fotos als Datei</b> (Dokument), damit sie nicht komprimiert werden.</li></ul>',
      ],
      [
        'Roll sie auf und pack sie ein',
        '<ul><li>Roll die Mesusa, während du sie vor dir hältst, von links nach rechts. Knick das Pergament nicht — roll es wie eine Schriftrolle.</li>' +
          '<li>Aufgerollt ist der Name Scha-dai außen und <b>oben</b>. Genauso kommt sie in die Hülle, damit sie nicht verkehrt herum liegt.</li>' +
          '<li>Wickle sie wieder ein: in eine saubere Klarsichthülle, Frischhaltefolie oder die alte Hülle, wenn sie ganz und sauber ist.</li></ul>',
      ],
    ],
    after: 'Hast du noch Fragen, frag lieber vor dem Senden — das hilft, die Mesusa heilig und koscher zu halten.',
  },
    fig: {
      front: 'Von außen: wo am Türpfosten',
      third: 'oberes Drittel',
      tefach: 'nicht näher als ein Tefach',
      right: 'rechts vom Eintretenden',
      tilt: 'oben nach innen',
      plan: 'Von oben: welche Seite im Haus',
      inner: 'Raum, in den die Tür aufgeht',
      outer: 'woher man kommt',
      enter: 'Eintretender',
      hinge: 'Scharniere',
    },
  },
  sources:
    'Quellen: „Gesetze über Mesusa und Tefillin“ — eine Sammlung nach dem Brauch von Chabad, dem Andenken an Rabbi Jehuda Kalman Marlow, seligen Andenkens, Mara deAtra von Crown Heights, gewidmet; die Antworten des Halacha-Instituts — aus dem Hebräischen übersetzt vom Projekt Niflaot; schwierige Fälle — Besprechungen des Forums „⁨פורום לנושאי סת״ם⁩“ (hebrewstam.blogspot.com), nacherzählt.',
};

export default de;
