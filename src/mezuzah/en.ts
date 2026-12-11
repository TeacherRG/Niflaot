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
  sources:
    'Sources: “Laws of Mezuzah and Tefillin” — a collection following Chabad custom, dedicated to the memory of Rabbi Yehudah Kalman Marlow, of blessed memory, mara d’atra of Crown Heights; the answers of the Halacha Institute — translated from Hebrew by the Niflaot project.',
};

export default en;
