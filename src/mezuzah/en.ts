import type { MezuzahText } from './types';

const en: MezuzahText = {
  lead:
    'Where a mezuzah is needed, on which side of the door and at what height it goes, which blessing is said, how mezuzot are checked and what to do when moving — briefly and in order, following Chabad custom.',
  note:
    'This is study material, not a halachic ruling. In some cases the authorities differ; if your case is not like the one described, ask a rabbi.',
  steps: [
    ['Buy a kosher mezuzah', 'From a reliable sofer or a store that stands behind it. A mezuzah of unknown origin is not fit.', 'buy'],
    ['Find the doorways that need one', 'The entrance to the home and every room of at least 4 × 4 amot (≈ 192 × 192 cm), except the bathroom and similar places.', 'where'],
    ['Choose the side', 'The main entrance — on the right of the one entering. Inside the home — by the way the door opens (“heker tzir”).', 'side'],
    ['Mark the spot', 'At the beginning of the upper third of the doorway, no closer than a tefach (8–10 cm) to the lintel, on the outer part of the doorpost.', 'height'],
    ['Prepare the mezuzah', 'Roll it, wrap it in paper or plastic and put it in a case — preferably a clear one, not metal.', 'case'],
    ['Say the blessing', '“…likboa mezuzo” — one blessing for all the mezuzot you are putting up now, one after another.', 'blessing'],
    ['Affix it at once and firmly', 'Slightly slanted, the top toward the inner room, so that it cannot be removed without a tool.', 'height'],
    ['Touch the mezuzah', 'On coming in and going out, one places a hand on the mezuzah. Mezuzot are checked once a year, as the Rebbe said.', 'check'],
  ],
  sections: [
    {
      id: 'mitzvah',
      h: 'The mitzvah',
      he: 'מִצְוַת מְזוּזָה',
      body:
        '<p>The Torah says twice: “And you shall write them on the doorposts of your house and on your gates” (<span class="he">וּכְתַבְתָּם עַל מְזֻזוֹת בֵּיתֶךָ וּבִשְׁעָרֶיךָ</span>, Devarim 6:9; 11:20). A mezuzah is a parchment on which a sofer writes by hand two passages of the Torah: “Shema Yisrael” (Devarim 6:4–9) and “Vehayah im shamoa” (Devarim 11:13–21). The case is also called a mezuzah, but the mitzvah is the parchment.</p>' +
        '<p>A mezuzah is put on the doorpost of every door leading into a living space. The Rebbe spoke a great deal about a kosher mezuzah on every door and about checking it.</p>' +
        '<p>One should not rely on the sofer alone: besides the text itself being kosher, the right place matters too. So one consults a rabbi who knows these laws and studies the books on them (“Pitchei She’arim”, “Agur Be’ohalecha” and others) — taking Chabad customs into account.</p>',
    },
    {
      id: 'buy',
      h: 'Which mezuzah is kosher',
      body:
        '<ul>' +
        '<li>A mezuzah is written by a sofer — a man obligated in the mitzvah of tefillin. A mezuzah written by a woman is invalid.</li>' +
        '<li>One must know who wrote it and whether he kept all that is required. A mezuzah “from the market” that the seller knows nothing about may not be used — it is given to a genizah (a store for holy texts no longer fit for use).</li>' +
        '<li>The letters must have “tagin” — crowns. There is a dispute about a mezuzah without them; one follows the strict view and has them fixed. Missing tagin may also show that the scribe is not properly qualified.</li>' +
        '<li>A woman may roll a checked mezuzah — for example, a saleswoman in a store.</li>' +
        '</ul>',
    },
    {
      id: 'where',
      h: 'Where a mezuzah is needed',
      body:
        '<p><b>Needed:</b></p><ul>' +
        '<li>At the entrance to the home and on every room of at least 4 × 4 amot (≈ 192 × 192 cm). This size includes the space taken by closets, the fridge and the like; something built into the room itself (a boiler, for example) reduces it.</li>' +
        '<li>A mezuzah is needed on all such doorways, not only on the main entrance.</li>' +
        '<li>A small storeroom, pantry or walk-in closet that a person enters needs one too.</li>' +
        '<li>A doorway that requires a mezuzah is at least 32 cm wide and 80 cm high.</li>' +
        '<li>A folding “accordion” door is an ordinary door; its doorway needs a mezuzah.</li>' +
        '<li>A synagogue also has a mezuzah.</li>' +
        '</ul>' +
        '<p><b>Put up without a blessing</b> — where there is a doubt or a dispute:</p><ul>' +
        '<li>A garage whose entrance has the “form of a doorway” (tzurat hapetach), even if no car is kept there, only things.</li>' +
        '<li>A doorway with no door or no lintel.</li>' +
        '<li>A room of 4 × 4 amot in area that is not square.</li>' +
        '<li>An office, a store or another place where no one lives permanently (even if people sometimes sleep there).</li>' +
        '<li>A present-day synagogue — it is also used as a house of study.</li>' +
        '<li>An office where one of the partners is not Jewish (if there is no fear that the mezuzah will be treated with disrespect).</li>' +
        '</ul>' +
        '<p><b>Not needed:</b></p><ul>' +
        '<li>Places not considered respectable: a toilet, a bathroom, a garbage room, a laundry room with a bad smell and dirt.</li>' +
        '<li>A room used only for washing the hands after the toilet, if it has no other use.</li>' +
        '<li>A laundry balcony where dirty laundry is kept.</li>' +
        '<li>An elevator car — it serves only to travel between floors. Mezuzot go on the elevator doorways on each floor.</li>' +
        '<li>A former toilet turned into a storeroom — until the walls are repainted and the floor replaced. After that a mezuzah is put up.</li>' +
        '<li>A home or store of a non-Jew — even if many Jews come in.</li>' +
        '</ul>',
    },
    {
      id: 'side',
      h: 'On which side of the door',
      he: 'הֶכֵּר צִיר',
      body:
        '<p><b>The main entrance to the home</b> — the mezuzah is always on the right of the one entering, wherever the hinges are.</p>' +
        '<p><b>Inside the home</b>, by Chabad custom, the side is set by “heker tzir” — “the sign of the hinge”, that is, by the way the door opens. The room into which the door opens is considered the “inner” one, and the mezuzah goes on the right of the one entering it.</p>' +
        '<ul>' +
        '<li>A door from the home to the roof that opens outward, onto the roof — on the right of the one going out to the roof; if it opens into the home — on the right of the one entering the home.</li>' +
        '<li>A door from the living room to the garden that opens into the home — on the right of the one coming in from the garden.</li>' +
        '<li>A back door used for going out — also by the way the door opens.</li>' +
        '</ul>' +
        '<p><b>If there is no sign of a hinge</b> (no door, or a sliding door):</p>' +
        '<ol>' +
        '<li>On the right of the one entering the inner room. For example, a room without a door that opens off the living room — on the right of the one entering the room. With a sliding door, many Chabad rabbis consider the side with the track to be the inner side.</li>' +
        '<li>If it is unclear which room is the inner one — on the right of the one entering the room that is used more.</li>' +
        '<li>If that too is unclear — by the usual direction of walking; and if that is equal as well — on either side.</li>' +
        '</ol>' +
        '<p><b>An elevator:</b> on the ground floor — on the right of the one entering the elevator; on the other floors — on the right of the one coming out of it.</p>' +
        '<p>If there is no right doorpost and on the right there is just a wall, some say the mezuzah is fixed to the wall (without a blessing), and some say it is not needed. Rabbi Yehudah Kalman Marlow, of blessed memory, ruled that in such a case a wooden strip should be added, so that the mezuzah stands on a doorpost according to all views. In doubtful cases — a thin door, two doors side by side and the like — ask a rabbi.</p>',
    },
    {
      id: 'height',
      h: 'Height, place on the doorpost and slant',
      body:
        '<ul>' +
        '<li><b>Height.</b> The mezuzah goes at the beginning of the upper third of the doorway. If it must go higher (for example, carts keep knocking it down), it may — but no closer than a tefach (≈ 8–10 cm) to the lintel.</li>' +
        '<li><b>A tall doorway.</b> If the doorway is very tall, the mezuzah goes lower — about shoulder height.</li>' +
        '<li><b>An arch.</b> In a doorway with an arched top, the height is measured from where the curve begins.</li>' +
        '<li><b>A wide doorpost.</b> The width of the doorpost is not limited; if it is wide, the mezuzah goes in the outer third, closer to the way out.</li>' +
        '<li><b>Slant.</b> The mezuzah is put up slightly slanted: the top toward the inner room.</li>' +
        '<li><b>Firmly.</b> The mezuzah must be fixed so that it cannot be removed by hand without a tool. If it used to hang loosely or wrongly, the blessing is said when it is put up properly.</li>' +
        '</ul>',
    },
    {
      id: 'case',
      h: 'The case',
      body:
        '<ul>' +
        '<li>A clear case is preferable — so that the Name Sha-dai on the back of the mezuzah is seen by those coming in and going out, especially on the main door. If there is a concern about dirt or modesty, the case may be opaque; it is customary to mark it with the letter <span class="he">ש</span> — for the Name Sha-dai.</li>' +
        '<li>One tries not to use metal cases, especially iron ones — this custom is quoted in the name of the Baal Shem Tov. In the Rebbe’s home mezuzot were wrapped in paper or thick plastic and not put into hard metal cases.</li>' +
        '<li>If only the case is replaced and the mezuzah stays the same, no blessing is said.</li>' +
        '</ul>',
    },
    {
      id: 'who',
      h: 'Who puts it up and when',
      body:
        '<ul>' +
        '<li>The obligation is on the one who lives in the home: in a rented apartment — on the tenant, not on the owner.</li>' +
        '<li>It is preferable that the husband put up the mezuzot; if he has no time, the wife may do it too.</li>' +
        '<li>A child before bar mitzvah does not put up a mezuzah with a blessing. If he did, the mezuzah is taken down and an adult puts it up again without a blessing; or it is sent to be checked and put up the next day with a blessing.</li>' +
        '<li>One may put it up at night too — as usual, with a blessing.</li>' +
        '<li>Outside the Land of Israel, in a rented home, the obligation begins after 30 days. By Chabad custom the mezuzah is put up right on moving in, without a blessing, and on the 30th day it is taken down and put up again with a blessing.</li>' +
        '</ul>',
    },
    {
      id: 'check',
      h: 'Checking mezuzot',
      body:
        '<ul>' +
        '<li>By the Shulchan Aruch, mezuzot are checked twice in seven years. From the Rebbe’s talks it follows that the right way is to check them once a year — “once in 12 months”; the Rebbe also quoted the “Mateh Ephraim” on checking in the month of Elul.</li>' +
        '<li>Besides a check by an expert sofer, the place where the mezuzah hangs is checked too.</li>' +
        '<li>When taking mezuzot down, mark which doorway each came from: it goes back to the same place. A mezuzah may not be moved from a doorway that needs one by Torah law to a doorway that needs one by rabbinic law or because of a doubt — “holiness is not lowered”. If they did get mixed up, after the fact they may be put on any suitable doorways.</li>' +
        '<li>All the mezuzot may be taken down at once. By law the home may stay without them for up to 30 days, but it is best to return them the same day and not leave the doorways without mezuzot overnight. If the check will take several days, it is better not to take them down until the checker can check them right away, or to put up others in the meantime.</li>' +
        '<li>The blessing when putting them back: if more than a day has passed, it is said. Many Chabad rabbis teach that it is said even after a shorter time; there is also a view that it is not said even after weeks. To say the blessing without doubt, one may swap mezuzot of equal quality (between doorways of the same level).</li>' +
        '</ul>',
    },
    {
      id: 'moving',
      h: 'Moving, renting, renovating',
      body:
        '<ul>' +
        '<li>When leaving a home, one does not take the mezuzot down — they are left for the next residents. One may ask the owner to pay for them or replace them with simpler ones.</li>' +
        '<li>If there is a fear that they will be treated with disrespect or thrown away, or that non-Jews will live in the home, they are taken down.</li>' +
        '<li>During renovations the mezuzot may be taken down and moved to the temporary home. But they are not taken down from there later unless others are put up in their place (even simpler ones); the exception — if non-Jews will live there.</li>' +
        '<li>A mezuzah left by the previous residents may be replaced with your own checked one — with a blessing.</li>' +
        '</ul>',
    },
  ],
  blessing: {
    h: 'The blessing',
    how:
      'It is said before affixing the mezuzah. When putting up several mezuzot, one blesses once before the first, having the others in mind, and puts them up one after another without unrelated talk. As long as one is still busy putting them up (for example, went to get a forgotten case), the blessing is not repeated.',
    tr: 'Blessed are You, L-rd our G-d, King of the universe, Who has sanctified us with His commandments and commanded us to affix a mezuzah.',
    translit: 'Boruch Ato Adonoi Eloheinu Melech ho’olom, asher kidshonu bemitzvosov, vetzivonu likboa mezuzo.',
    after:
      'The blessing “Shehecheyanu” is not said over a mezuzah (Yemenite Jews have a custom to say it). If one forgot to bless, one does not bless later by touching the mezuzah.',
  },
  qaH: 'Questions and answers',
  qaLead:
    '60 questions and answers of the Halacha Institute, translated from Hebrew. This is a translation of their answers, not a separate ruling; in some cases the authorities differ.',
  qa: [
    [
      'Who writes, buys and puts it up',
      [
        [4, 'May a woman write a mezuzah?', 'No. A mezuzah written by a woman is invalid. According to the Gemara, only those obligated in tefillin may write mezuzot.'],
        [11, 'May a woman who works in a Judaica store roll mezuzot after they are checked?', 'Yes, it is permitted.'],
        [47, 'I bought a used mezuzah with a case at the market for 5 shekels; the seller doesn’t know where it came from. May I consider it kosher?', 'No. It is not known who wrote it and whether he kept all that is required, so it may not be used. It is worth buying in order to give it to a genizah (a store for holy texts no longer fit for use).'],
        [55, 'Are mezuzot without tagin (crowns over the letters) invalid?', 'There is a dispute. One should follow the strict view and have them fixed. Besides, missing tagin may show that the scribe is not properly qualified.'],
        [1, 'A child before bar mitzvah put up a mezuzah and said the blessing. Is that right?', 'The authorities differ. So the mezuzah is taken down and an adult puts it up again without a blessing, to avoid a blessing in vain. Another option is to send the mezuzah to be checked and put it up the next day with a blessing.'],
        [15, 'May I put up the mezuzot at home myself if my husband has no time?', 'It is preferable that the husband do it. But if he has no time, the wife may put up the mezuzot too.'],
        [27, 'Who must put up mezuzot in a rented apartment — the owner or the tenant? May I move the mezuzot from my previous apartment?', 'The obligation is on the one who lives there, that is, the tenant. One may not take the mezuzot down in the previous apartment, but one may replace them with simpler ones.'],
        [44, 'May one put up a mezuzah at night, and is a blessing said?', 'Yes, one may put it up at night too, as usual — with a blessing.'],
      ],
    ],
    [
      'Where a mezuzah is needed',
      [
        [28, 'Is a mezuzah on the main entrance alone enough?', 'No. Mezuzot are put on all the doorways of rooms that require a mezuzah.'],
        [2, 'A room used to be a toilet, but the plumbing was removed and it became a storeroom. Does it need a mezuzah?', 'To remove the status of a former toilet, the walls must be repainted and the floor replaced. After that a mezuzah is put up.'],
        [8, 'Does a room used only for washing the hands after the toilet need a mezuzah?', 'If the room has no other use besides washing the hands after the toilet, no mezuzah is needed.'],
        [38, 'Does the door from the kitchen to a laundry balcony need a mezuzah?', 'If laundry is done there and dirty laundry is kept there, no mezuzah is put up.'],
        [10, 'Does an elevator need a mezuzah?', 'The car itself usually does not, since it serves only to travel between floors. Mezuzot go on the elevator doorways on the floors: on the ground floor — on the right of the one entering the elevator; on the others — on the right of the one coming out of it. Whoever wishes to take into account the authorities who hold that the car itself needs a mezuzah may put one there without a blessing; then the mezuzot on the floors are also put up without a blessing.'],
        [46, 'Does a folding “accordion” door need a mezuzah?', 'Yes. Such a door is considered an ordinary door, and its doorway requires a mezuzah.'],
        [13, 'Does the entrance to a storehouse need a mezuzah if the doorway is about a meter and a half high?', 'In principle a storehouse of at least 4 × 4 amot requires a mezuzah. But in this case it is put up without a blessing.'],
        [43, 'Is a blessing said when putting up a mezuzah in an office?', 'No one sleeps in an office at night, and the authorities differ about it. So the mezuzah is put up without a blessing.'],
        [48, 'Is a blessing said when putting up a mezuzah in commercial premises where people sometimes sleep?', 'It is put up without a blessing: sleeping there occasionally does not yet make the place a permanent home.'],
        [52, 'Does a synagogue need a mezuzah?', 'Yes, a synagogue also has a mezuzah.'],
        [53, 'Is a blessing said when putting up a mezuzah in a synagogue?', 'Present-day synagogues are also used as houses of study. Since there is a dispute about the obligation there, the mezuzah is put up without a blessing.'],
        [29, 'May one work in a Jew’s office that has no mezuzah?', 'By law it is permitted, but it is good to influence the owner to put up a mezuzah.'],
      ],
    ],
    [
      'Which side and what height',
      [
        [51, 'The hinges of a store’s main door are on the right. Must the mezuzah be on the right too?', 'On the main entrance the mezuzah always goes on the right of the one entering, wherever the hinges are.'],
        [7, 'On which side does the mezuzah go on a door from the home to the roof?', 'By Chabad custom one goes by the way the door opens (“heker tzir”). If the door opens outward, onto the roof — on the right of the one going out to the roof. If it opens into the home — on the right of the one entering the home.'],
        [41, 'On which side does the mezuzah go on a back door used for going out?', 'By the way the door opens (“heker tzir”).'],
        [58, 'The living room has a door to the garden that opens into the home. Where does the mezuzah go?', 'On the right of the one coming in from the garden: the door opens into the home.'],
        [54, 'A room without a door opens off the living room. On which side does the mezuzah go?', 'On the right of the one entering the room.'],
        [45, 'At the kitchen entrance of an institution, carts often knock the mezuzah down. May it be put higher, closer to the lintel?', 'Yes, in an ordinary doorway it may go higher, but no closer than a tefach (about 8–10 cm) to the lintel.'],
      ],
    ],
    [
      'The blessing',
      [
        [5, 'Which blessing is said when putting up a mezuzah?', '“Boruch Ato Adonoi Eloheinu Melech ho’olom, asher kidshonu bemitzvosov, vetzivonu likboa mezuzo” — “…Who has sanctified us with His commandments and commanded us to affix a mezuzah.”'],
        [17, 'When putting up mezuzot on several doors, is a blessing said on each?', 'One blessing before the first mezuzah is enough, with the intention that it cover all the others. All the mezuzot are put up one after another, without unrelated talk.'],
        [34, 'I put up several mezuzot after saying the blessing, then went out to get a forgotten case. Must I bless again?', 'No. As long as you are still busy putting up mezuzot, no new blessing is needed.'],
        [21, 'Is “Shehecheyanu” said when putting up a mezuzah?', 'No. But Yemenite Jews have a custom to say this blessing.'],
        [22, 'Is a blessing said when putting up new mezuzot in rooms that had none before?', 'Yes, as when putting up any mezuzah.'],
        [18, 'If an old mezuzah is replaced with a new, better one, is a blessing said?', 'Yes, when replacing one mezuzah with another, the blessing is said.'],
        [33, 'We moved, and the previous residents’ mezuzah is still on the door. Is a blessing said if we replace it with our own, just checked?', 'Yes, when replacing a mezuzah the blessing is said.'],
        [35, 'If only the cases are replaced, is a blessing said?', 'No. If the mezuzah itself stays the same, no blessing is said.'],
        [9, 'A mezuzah fell from the door to the floor. When putting it back, is a blessing said?', 'Yes. The fall made an interruption, so the blessing is said when it is put up again.'],
        [23, 'A mezuzah was hung upside down. Is a blessing said when it is put up properly?', 'Yes. An upside-down mezuzah is invalid, so putting it up properly counts as a new installation — with a blessing.'],
        [39, 'If a mezuzah is taken down to fix it more firmly, is a blessing said?', 'If it was put up properly in the first place and is simply fixed again in the same spot — no. If it used to be fixed wrongly or hung loosely, a blessing is needed when it is put up properly.'],
        [30, 'If one forgot to say the blessing when putting up a mezuzah, may one touch it later and bless?', 'No, the blessing is not said later.'],
        [37, 'An old mezuzah turned out to be unfit and was replaced with a new one. May the blessing be said a few days later?', 'If the doorway certainly requires a mezuzah, the blessing is said while putting it up. If the mezuzah has already been put up without a blessing, it is not said later.'],
      ],
    ],
    [
      'Checking',
      [
        [26, 'Should one mark which door each mezuzah came from?', 'Yes, it is good to mark each one, so as to return it to its place after the check. This way a mezuzah does not move from a doorway of a higher level of obligation to one of a lower level. If the mezuzot did get mixed up, after the fact they may be put on any suitable doorways.'],
        [36, 'Must each mezuzah go back to the door it came from?', 'Yes. This rule is kept so as not to move a mezuzah from a higher level of holiness to a lower one.'],
        [59, 'I took all the mezuzot down for checking and don’t remember which was where. What should I do?', 'In general mezuzot may be moved around, but a mezuzah may not be moved from a doorway obligated by Torah law to one obligated only by rabbinic law, or by custom and extra piety. If you do not remember where each one was, you may put them on other suitable doors.'],
        [56, 'When mezuzot are taken down for checking, must others be put up in the meantime?', 'Usually not; one may take down even all of them at once. But it is good to return the checked mezuzot the same day and not leave the doorways without mezuzot overnight. If the check drags on, it is good to put up temporary ones. If it is known in advance that the check will take several days, it is better not to take the mezuzot down until the checker can check them right away; and if they must be taken down earlier — to put up others in the meantime.'],
        [24, 'Three mezuzot were sent to be checked and two came back; meanwhile another doorway was found that needs a mezuzah. In what order are they put up, and is a blessing said?', 'More than a day has passed since they were taken down, so the blessing is said when putting them back. Which mezuzah goes on which door does not matter. Every doorway that needs a mezuzah must get one.'],
      ],
    ],
    [
      'Moving, renting, renovating',
      [
        [14, 'A tenant put up his own mezuzot. May he take them when he moves?', 'As a general rule, one does not take mezuzot down when leaving a home. If there is a fear that they will be treated with disrespect or thrown away, one may take them down. Otherwise one may ask the owner to pay for them or replace them with others. Whether one may take them down if the owner refuses is disputed.'],
        [25, 'We live abroad and are renting a country house for two months. Is a mezuzah needed, and may we take it when we leave?', 'Outside Israel, in a rented home, the obligation begins after 30 days. By Chabad custom the mezuzah is put up right on moving in, without a blessing, and on the 30th day it is taken down and put up again with a blessing. On leaving, one usually does not take the mezuzah if the house belongs to a Jew. But if the house may be rented to non-Jews, it may be taken down.'],
        [50, 'During renovations we are moving to another home for a while. May we move the mezuzot there and then bring them back?', 'Yes, the mezuzot may be taken down in the home being renovated. But once they are put up in the temporary home, they are not taken down from there unless others are put up instead, even simpler ones. The exception — if non-Jews will live in that home: then the mezuzot are not left there.'],
      ],
    ],
    [
      'The mezuzah and non-Jews',
      [
        [16, 'May one put up a mezuzah in a non-Jew’s home if he asks for it himself?', 'No. A mezuzah is not put up in a non-Jew’s home.'],
        [20, 'May one sell a mezuzah to a non-Jew?', 'No, a mezuzah may not be sold to a non-Jew.'],
        [32, 'A mezuzah was put up by mistake in a non-Jew’s store. Must it be taken down?', 'If taking it down may cause ill will, the mezuzah may be left. If there is no such danger, it is taken down.'],
        [40, 'Is a mezuzah with a blessing needed in an office where one of the partners is not Jewish?', 'The mezuzah is put up without a blessing — if there is no fear that it will be treated with disrespect.'],
        [57, 'Does the entrance to a building where Jews and one non-Jew live need a mezuzah?', 'If the apartment belongs to the non-Jew, and is not just rented to him, the shared entrance to the building is exempt from a mezuzah.'],
        [60, 'A store at a gas station belongs to a non-Jew, but many Jews come in. Should a mezuzah be put up there?', 'A place belonging to a non-Jew is exempt from a mezuzah, even if Jews often come in.'],
      ],
    ],
    [
      'The case, respect, customs',
      [
        [31, 'Must the case be clear?', 'A clear one is preferable — so that the Name Sha-dai is seen by those coming in and going out, especially on the main door. If there is a concern about dirt or modesty, an opaque one may be used; it is customary to mark it with the letter <span class="he">ש</span> — for the Name Sha-dai.'],
        [3, 'May a metal case be used?', 'In practice one tries not to use iron cases. In the Rebbe’s home mezuzot were wrapped in paper or thick plastic and not put into hard metal cases.'],
        [42, 'Is there a custom not to use metal cases?', 'Yes, this custom is quoted in the name of the Baal Shem Tov.'],
        [6, 'Must one kiss the mezuzah?', 'On coming in and going out it is customary to place a hand on the mezuzah, and out of love for the mitzvah to kiss the hand that touched it. The Rebbe did not kiss his hand, but only placed it on the mezuzah.'],
        [12, 'May one keep a mezuzah in a closet if it is not put up anywhere?', 'Yes. The Rebbe told that the Rebbe Rayatz always kept a mezuzah on his desk.'],
        [49, 'I have a mezuzah in my pocket in two protective covers. May I take it into the restroom if there is no one to leave it with?', 'If it cannot be kept safely outside, it is permitted.'],
        [19, 'Where is the Chanukah menorah placed at a doorway that has no mezuzah?', 'In the doorway of one of the rooms of the home the menorah is placed on the left of the one entering, opposite the mezuzah: a person is surrounded by mitzvot — the mezuzah on the right, the Chanukah lights on the left. If the door has no mezuzah, the menorah is placed on the right.'],
      ],
    ],
  ],
  cases: {
    h: 'Difficult cases',
    lead:
      'Discussions from the forum on STaM questions (“⁨פורום לנושאי סת״ם⁩”, hebrewstam.blogspot.com), retold. These are the views of the authors of specific answers, not a general ruling: for your own case, ask a rabbi.',
    items: [
      [
        'window',
        '“Let him come in through the window”: heker tzir versus the usual entrance',
        '<p>By the custom received from the Rebbe, inside the home the mezuzah goes by <span class="he">הֶכֵּר צִיר</span> — by the way the door opens. And what if in fact one enters the room only from the other side? The Rebbe Rashab answered: <span class="he">״יִכָּנֵס דֶּרֶךְ הַחַלּוֹן״</span> — “let him come in through the window”. Rabbi Yaakov Landa heard this answer, and two Chabad rabbis understood it differently:</p>' +
        '<ul>' +
        '<li><b>Rabbi Yaakov Landa</b> — it simply turns the question away: the actual entrance is not considered, and even in a room with no window the mezuzah goes by heker tzir.</li>' +
        '<li><b>Rabbi Zalman Shimon Dworkin</b> — it is meant literally: if there is a window, one can say people will come in through it, and heker tzir decides; if there is no window, the actual entrance is not set aside, and heker tzir does not decide.</li>' +
        '</ul>' +
        '<p><b>What was seen with the Rebbe.</b> Rabbi Shalom Dovber Levine found in the journal “Ohr HaDarom” (Melbourne, issue 5, summer 5748) the testimony of Rabbi Chaim Rapoport: on Pesach 5724, before the Seder, the Rebbe came into the dining room of the Tomchei Temimim students, saw that the mezuzah between the dining room and the kitchen was on the right of one entering the kitchen and not by heker tzir, and asked: “Is there no window between the kitchen and the street?!” From this Rabbi Levine concludes that the Rebbe understood it as Rabbi Dworkin did.</p>' +
        '<p><b>What the balcony and the stairs do not prove.</b> The author notes: a balcony without a roof (like the one at the Rebbe Rayatz’s apartment in 770) is, by one view, itself exempt from a mezuzah, and only the entrance from it into the home creates the obligation — then the mezuzah goes on the right of one entering the home, and this is not heker tzir. The same with a courtyard or a stair landing: the obligation comes from entering the home, so at the main entrance one does not follow heker tzir against the way into the home. Why the Rebbe distinguished between the main and the side door of the apartment in 770 remains unclear.</p>' +
        '<ul>' +
        '<li>There is a window, the hinges are against the usual entrance: by both — by heker tzir.</li>' +
        '<li>No window: by Rabbi Landa — by heker tzir, by Rabbi Dworkin — not. Rabbi Levine leans toward Rabbi Dworkin.</li>' +
        '</ul>',
      ],
      [
        'returned',
        'A mezuzah taken down for checking, or one that fell by itself',
        '<p>Here is what adds to the section “Checking mezuzot” and questions 9 and 24.</p>' +
        '<ul>' +
        '<li><b>Taken down for checking.</b> By the common custom: put back the same day — no blessing; the next day — a blessing; a flaw was found or the mezuzah was replaced — always a blessing, even the same day. The basis is the “Aruch HaShulchan” (Yoreh De’ah 289): a comparison with a tallit taken off for a while.</li>' +
        '<li><b>By the Alter Rebbe</b> (Shulchan Aruch HaRav 8:23): one who takes off his tallit not planning to put it on for several hours blesses again when he puts it back on, even the same day. So too a mezuzah taken down for several hours: a blessing is said when it is put back; it is advised to shift its place slightly.</li>' +
        '<li><b>Fell by itself.</b> By Ashkenazi custom the blessing is said again, even if it was put back at once (as with a tallit that fell); by Sefardi custom — not.</li>' +
        '</ul>' +
        '<p>Sources: Shulchan Aruch HaRav 8:23; “Pitchei Teshuvah”; “Aruch HaShulchan”, Yoreh De’ah 289.</p>',
      ],
      [
        'balcony3',
        'A three-part doorway between the home and a balcony',
        '<p>A doorway in three parts: the left one is fixed glass, the two on the right are doors that open into the home. Fixed glass is not a passage, so the doorway ends where the part one can walk through ends.</p>' +
        '<ul>' +
        '<li><b>By heker tzir</b> the doors belong to the home, and the mezuzah should be on the balcony side, on the right of one entering the home, at the edge of the passage. But it cannot be put there: the shutter closes right against the door, and the frame cannot be hollowed. It cannot be moved behind the door: by the Rambam a mezuzah behind the door is invalid. So, in the author’s view, by this approach the doorway is exempt.</li>' +
        '<li><b>By the usual direction of walking</b> (many authorities set the side this way, and the author allows it even by Chabad custom when heker tzir cannot be applied) — from the home to the balcony.</li>' +
        '</ul>' +
        '<p><b>The author’s conclusion:</b> the mezuzah goes on the right of one going out from the home to the balcony — without a blessing, since the obligation here is doubtful.</p>',
      ],
      [
        'twodoors',
        'Two doors between the living room and a balcony',
        '<p>The living room opens onto a balcony of at least 4 × 4 amot, and the doorway has two doors. How many mezuzot?</p>' +
        '<ul>' +
        '<li><b>Each door has its own posts, and there is at least a tefach between the frames</b> — two doorways: two mezuzot, each by the heker tzir of its door.</li>' +
        '<li><b>The posts are shared, or there is less than a tefach between the doors</b> (even if the doors themselves are far apart) — one doorway: one mezuzah at the doorway on the home side, by heker tzir.</li>' +
        '<li><b>Only one door has its own protruding posts</b> — it is the main one: the mezuzah goes there, by heker tzir; the second door is exempt from a separate mezuzah.</li>' +
        '</ul>' +
        '<p>The number of mezuzot is set not by the number of leaves, but by whether this is one doorway or two: separate posts and the distance between them.</p>',
      ],
      [
        'regel',
        '“With a mezuzah one follows the usual” (הָלַךְ אַחַר הָרָגִיל)',
        '<p><b>If the right side of the entrance cannot be determined</b> — no heker tzir, no other sign, no usual direction (for example, from the street):</p>' +
        '<ul>' +
        '<li><b>“Igrot Moshe”</b> (Yoreh De’ah, part 1, 176): the doorway is exempt. The law sets the mezuzah’s place, not a person’s wish; the right side of the entrance (“<span class="he">בֵּיתֶךָ — בִּיאָתְךָ</span>”) must be visible in fact. Support — Menachot 33a: Rav Nachman told the Exilarch “first put up the door” (<span class="he">קְבַע דָּשָׁא בְּרֵישָׁא</span>). A door in the middle that shows no direction does not help. But if it is known that people usually come in from a certain side (from the street into the home), a mezuzah is needed.</li>' +
        '<li><b>Most later authorities</b> (“Mikdash Me’at” 289:13, “Da’at Kedoshim”, “Minchat Elazar”, “Shevet HaLevi”, “Chovat HaDar”, p. 64, note 12; cf. the Jerusalem Talmud, end of Megillah): the owner chooses the side himself. By the “Chovat HaDar”, by putting the mezuzah on one side he makes it the right side of the entrance.</li>' +
        '</ul>' +
        '<p><b>The two rules of the Talmud do not conflict:</b> “follow heker tzir” and “follow the usual” are for different cases. By Tosafot and the “Mordechai”: a doorway between rooms of different owners — by heker tzir; of one owner — by usual use and the importance of the room (<span class="he">דַּעַת בַּעַל הַבַּיִת</span>). So, by the “Mordechai” (in the “Beit Yosef”, Yoreh De’ah 289), a door between two rooms — on the right of one entering the more important one, the one used more. By the Rambam: between two rooms that both require a mezuzah — by heker tzir; between one that requires it and one that is exempt — by usual use.</p>' +
        '<p><b>The home of the author of “Mikdash Me’at”:</b> three rooms in a row, the first opens to the street, the third also to the courtyard. Between the first and second and between the second and third the mezuzah is on the right along the way in from the street, though the doors open the other way. Between the third room and the courtyard — on the right of one coming in from the courtyard, though the hinge is on the courtyard side: going out to the courtyard is going outside, not the main entrance.</p>' +
        '<p><b>A cellar with two entrances</b> (the Maharil): a large one from the street, used only at harvest time; a small one from the home, used all the time. If the small one is a real doorway, the mezuzah goes on it and the large one is exempt; if it is less than 10 tefachim high and 4 wide, it is only an opening, and the mezuzah is needed on the large one. So too the Rema (Yoreh De’ah 286:18): the small entrance exempts the large one only if it is itself fit for a mezuzah. An opening low at the bottom and high in the middle raises the question of “<span class="he">חוֹקְקִין לְהַשְׁלִים</span>” (counting the missing part): Rabbi Meir — yes, the Sages — no, and the “Beit Yosef” rules like the Sages; the author reads the Maharil as saying that such a passage is already a doorway, not an opening.</p>' +
        '<p><b>Why a frequent entrance exempts a rare one:</b> this applies to rooms that require a mezuzah because of their link to the home (a cellar, a storeroom, a study room): the frequent entrance is the entrance “from the home”, the rare one is as if into a separate room. A cellar with a single entrance always requires one.</p>' +
        '<p><b>The author’s conclusions:</b></p><ol>' +
        '<li>In an ordinary home the rule “follow the usual” does not exempt rarely used entrances: all suitable doorways require a mezuzah.</li>' +
        '<li>A passage between the home and a study room, a cellar or storeroom with several entrances — frequent entrances require one, rare ones are exempt.</li>' +
        '<li>A cellar with one entrance — requires one, however rarely it is used.</li>' +
        '<li>The side of entry cannot be determined: by “Igrot Moshe” the doorway is exempt, by many others the side is chosen by the owner.</li>' +
        '</ol>',
      ],
      [
        'beitshaar',
        'A gatehouse (בֵּית שַׁעַר): entry hall, corridor, stair landing',
        '<p><b>A gatehouse</b> is a room or passage that serves only to enter the main room and is not itself lived in: an entry hall, a guard booth at the entrance, a corridor, a stair landing, a passage into a hall.</p>' +
        '<ul>' +
        '<li><b>The Rif and the Rambam:</b> it requires a mezuzah if it leads into rooms that require one; if not — it is exempt.</li>' +
        '<li><b>Rabbi Yitzchak Baal HaTosafot:</b> it requires one even without an opening into a home — by rabbinic law. The author holds that the obligation of a gatehouse is rabbinic even when it leads into the home.</li>' +
        '</ul>' +
        '<p><b>Heker tzir is not considered here.</b> In the doorway between the gatehouse and the home the mezuzah is on the right of one entering from the gatehouse into the home, even if the door opens toward the gatehouse: the obligation comes from the home. So too several corridors in a row — on the right along the way to the main living room.</p>' +
        '<p><b>A garden.</b> A garden only for trees and vegetables is exempt; one where people eat, walk and spend time requires one by Rabbi Yitzchak — rabbinically, the mezuzah is put up without a blessing. A gatehouse before an exempt place is exempt too.</p>' +
        '<p><b>When a gatehouse requires one itself:</b> a stone arch before the entrance, less than 4 × 4 amot inside, no door, only for beauty — no mezuzah; it has a door (even on a smaller area) or an area of 4 × 4 amot — a mezuzah is needed, at the entrance to the arch. The same for a frame before the entrance that forms a separate space.</p>' +
        '<p><b>An entry hall before an office</b> (double doors open outward, into a corridor from the street), by Chabad custom:</p>' +
        '<ul>' +
        '<li>The hall is only a passage: it is a gatehouse, heker tzir is not considered, the mezuzah is on the right of one coming in from the street into the office.</li>' +
        '<li>The hall is used in its own right (closets, a place to eat and the like): it is a separate room, and by heker tzir the mezuzah is on the right of one going out of the office into the hall.</li>' +
        '<li>Double doors are one doorway: one mezuzah on the right post of the shared frame (for a separate room — on the frame of the closed leaf).</li>' +
        '</ul>',
      ],
      [
        'loose',
        'The doorpost with the mezuzah is loose',
        '<p>The doorpost with the mezuzah has partly come loose: the nails at the bottom pulled out, when the door opens it shifts a little with the door and moves away from the wall, then comes back; at the top it still holds at the lintel. If it is nailed again, will the mezuzah not have become fit by itself rather than by an action — <span class="he">תַּעֲשֶׂה וְלֹא מִן הֶעָשׂוּי</span>?</p>' +
        '<ul>' +
        '<li>The post holds at the top, has not come away from the wall entirely and does not sway by itself — it is not considered removed from its place, and there is no problem.</li>' +
        '<li>The post sways by itself, without the door — it is apparently no longer firmly fixed, and the mezuzah may be invalid. The author compares it to a partition that cannot withstand an ordinary wind (<span class="he">רוּחַ מְצוּיָה</span>) — it is not considered a partition.</li>' +
        '</ul>',
      ],
      [
        'behind',
        'In front of the door or behind it',
        '<p>What if the door covers the whole doorway and the mezuzah cannot be fixed in the usual place?</p>' +
        '<ul>' +
        '<li><b>Behind the door.</b> The Rambam: invalid, even inside the doorway under the lintel. The Tur, the Rema and others allow it in some cases, especially on the post itself; in a pressing case one may rely on those who permit it, so as not to be left without the mitzvah.</li>' +
        '<li><b>On the wall behind the door, off the post</b> — invalid.</li>' +
        '<li><b>On the post behind the door, on the room side</b> — valid by the Tur and the Rema, not by the Rambam.</li>' +
        '<li><b>Right behind the door, inside the doorway, under the lintel</b> — valid by most, not by the Rambam.</li>' +
        '<li><b>Outside the doorway, no more than a tefach (≈ 8–10 cm) from it</b> — valid, in the author’s view, even if not under the lintel.</li>' +
        '</ul>' +
        '<p><b>The author’s conclusion:</b> it is better to put the mezuzah in front of the door, outside, as close as possible to the doorway, within a tefach (and if there is a separate post there — on it): this way the strict view of the Rambam is taken into account. If the door opens outward and there is no room in front of it, the author discusses putting it behind the door and distinguishes whether the door stands inside the doorway or before it.</p>',
      ],
    ],
  },
  ui: {
    tilesH: 'Main questions',
    stages: ['Before', 'Putting it up', 'Checking and moving', 'Questions and hard cases'],
    tiles: {
      mitzvah: ['What is a mezuzah?', 'A parchment with the passages “Shema” and “Vehaya im shamoa,” written by a sofer. The mitzvah is the parchment, not the case.'],
      who: ['Who puts it up, and when?', 'Whoever lives in the home, including a tenant. By Chabad custom, right on moving in; in a rented home outside the Land of Israel it is put up again with a blessing on the 30th day.'],
      buy: ['Which mezuzah to buy?', 'One written by a sofer, from a seller who stands behind it. A mezuzah of unknown origin is not fit.'],
      where: ['Where is a mezuzah needed?', 'At the entrance and on every room of at least 4 × 4 amot (≈ 192 × 192 cm). Not on a bathroom, shower room and similar places.'],
      side: ['Which side?', 'Main entrance — on the right of one who enters. Inside the home — on the right of one entering the room the door opens into.'],
      height: ['How high?', 'At the start of the top third of the doorway, no closer than a tefach (8–10 cm) to the lintel; slightly slanted, top inward.'],
      case: ['Which case?', 'Preferably clear and not metal; the mezuzah is wrapped in paper or plastic.'],
      blessing: ['Which blessing?', '“…vetzivonu likboa mezuzo” — one for all the mezuzot you are putting up now, one after another.'],
      check: ['How often to check?', 'By the Rebbe’s word — once a year. A mezuzah that was taken down goes back to the same doorway.'],
      online: ['Check online', 'Send a photo of your mezuzah, and a sofer will look at it online. The first 2 mezuzot are free.'],
      moving: ['Moving or renovating?', 'When moving out, the mezuzot are not taken down — they stay for the next tenants; simpler ones may replace them.'],
      qa: ['More questions', '60 questions and answers of the Institute of Halacha — by topic, with search.'],
      cases: ['Hard cases', 'A balcony, two doors, “let him enter through the window,” a loose doorpost — 8 discussions.'],
    },
    short: 'In short',
    related: 'Questions on this topic',
    top: '↑ To the main questions',
    stepsLead: 'A checklist: everything in order, when you put up a mezuzah.',
  online: {
    h: 'Checking mezuzot online',
    banner: 'Check your mezuzot online without leaving home. The first 2 mezuzot are free!',
    bannerBtn: 'How to check',
    free: 'The first 2 mezuzot are free',
    mail: 'Write by email',
    bot: 'Telegram bot',
    phone: 'In the bot, please write your phone number: because of some account settings, we cannot reply otherwise.',
    whyH: 'Why is an online check acceptable?',
    why: [
      'The mezuzah has already been checked in person by a sofer, and an online look helps make sure the letters and parchment are fine.',
      'There is no sofer where you live, and the check is urgent.',
      'A good photo — no glare, good light, high resolution — lets one see the details and spot damage.',
    ],
    warn: 'A check by photo does not replace a full check by a sofer. It is a quick first step; if there is any doubt, or when buying or replacing a mezuzah, it must be checked in person by an experienced sofer (magiah).',
    howH: 'Before sending: handling the parchment',
    howLead: 'Do everything in a dry, clean and safe place, to keep the parchment holy and whole.',
    steps: [
      [
        'Take the mezuzah out of its case',
        '<p>Use tweezers (plastic or with rounded tips is best) or a small screwdriver. Cases differ: a removable back, a cap at the top or bottom, with or without a thread. Open the case carefully and take out the parchment; it is usually wrapped in plastic — remove it by hand or with the tweezers.</p>' +
          '<ul><li><b>Note which room the mezuzah came from</b>, so it goes back to the same place and is not mixed up with others. Nothing may be written on the parchment itself!</li>' +
          '<li>Do not use scissors or sharp objects — they can damage the mezuzah.</li></ul>',
      ],
      [
        'Take the photos',
        '<ul><li>It is easier with two people: one holds the parchment by its corners, the way it usually rolls, and the other takes the photo. Or weigh the edges down with heavy objects, so that every letter can be seen.</li>' +
          '<li>Good, even light, no glare or shadows. Hold the camera exactly perpendicular to the parchment, with the whole mezuzah straight in the frame.</li>' +
          '<li>No flash and no filters; the highest camera resolution.</li>' +
          '<li>Photograph both sides of the parchment — front and back.</li>' +
          '<li><b>Send the photos as files</b> (documents), so they are not compressed.</li></ul>',
      ],
      [
        'Roll it up and wrap it',
        '<ul><li>Roll the mezuzah holding it in front of you, from left to right. Do not fold the parchment — roll it like a scroll.</li>' +
          '<li>When rolled, the Name Sha-dai is on the outside and <b>at the top</b>. Put it into the case the same way, so it is not upside down.</li>' +
          '<li>Wrap it again: in a clean plastic sleeve, cling film, or its original wrapping if it is whole and clean.</li></ul>',
      ],
    ],
    after: 'If you have questions, it is better to ask before sending — this helps keep the mezuzah holy and kosher.',
  },
    fig: {
      front: 'From outside: where on the doorpost',
      third: 'top third',
      tefach: 'no closer than a tefach',
      right: 'right of one entering',
      tilt: 'top inward',
      plan: 'From above: which side inside the home',
      inner: 'room the door opens into',
      outer: 'where one comes from',
      enter: 'entering',
      hinge: 'hinges',
    },
  },
  sources:
    'Sources: “Laws of Mezuzah and Tefillin” — a collection following Chabad custom, dedicated to the memory of Rabbi Yehudah Kalman Marlow, of blessed memory, mara d’atra of Crown Heights; the answers of the Halacha Institute — translated from Hebrew by the Niflaot project; difficult cases — discussions of the forum “⁨פורום לנושאי סת״ם⁩” (hebrewstam.blogspot.com), retold.',
};

export default en;
