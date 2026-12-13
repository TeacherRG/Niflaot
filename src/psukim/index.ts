/**
 * «12 псуким» — the twelve verses and sayings of the Sages the Rebbe asked every Jewish child to know by heart (5736 / 1976):
 * two of the Written Torah, two of the Oral Torah, two of the teachings of the Alter Rebbe — and six more of each kind later.
 * Hebrew — as in the children's siddur (public/reading/siddur/kids-he.json, the Merkos posters), the Names as in the lessons.
 * `month` — the order of the course (a pasuk a month, Elul – Iyar): the plan of the Sacramento Jewish Academy curriculum (5784),
 * which the owner's material «12 Псуким — интерактивный курс» follows.
 * The content of each pasuk — src/psukim/content/NN.json (ru / en / de, types.ts); kids and adults see different halves.
 */
export type PasukPart = 'written' | 'oral' | 'chassidut';
export interface PasukMeta {
  n: number;
  he: string;
  part: PasukPart;
  /** Hebrew month of the course plan (owner's material) */
  month: 'elul' | 'tishrei' | 'cheshvan' | 'kislev' | 'tevet' | 'shevat' | 'adar1' | 'adar2' | 'nisan' | 'iyar';
  /** a text of «Тающий стих» (src/core/meltTexts.ts) to learn it by heart */
  melt?: string;
}

export const PSUKIM: PasukMeta[] = [
  { n: 1, part: 'written', month: 'elul', melt: 'torah-tziva', he: 'תּוֹרָה צִוָּה לָנוּ מֹשֶׁה מוֹרָשָׁה קְהִלַּת יַעֲקֹב' },
  { n: 2, part: 'written', month: 'tishrei', melt: 'shema', he: 'שְׁמַע יִשְׂרָאֵל ה׳ אֱלֹקֵינוּ ה׳ אֶחָד' },
  { n: 3, part: 'oral', month: 'cheshvan', he: 'בְּכָל דּוֹר וָדוֹר חַיָּב אָדָם לִרְאוֹת אֶת עַצְמוֹ כְּאִלּוּ הוּא יָצָא מִמִּצְרָיִם' },
  { n: 4, part: 'oral', month: 'kislev', he: 'כָּל יִשְׂרָאֵל יֵשׁ לָהֶם חֵלֶק לָעוֹלָם הַבָּא, שֶׁנֶּאֱמַר: וְעַמֵּךְ כֻּלָּם צַדִּיקִים, לְעוֹלָם יִירְשׁוּ אָרֶץ, נֵצֶר מַטָּעַי, מַעֲשֵׂה יָדַי לְהִתְפָּאֵר' },
  { n: 5, part: 'written', month: 'tevet', melt: 'ki-karov', he: 'כִּי קָרוֹב אֵלֶיךָ הַדָּבָר מְאֹד בְּפִיךָ וּבִלְבָבְךָ לַעֲשֹׂתוֹ' },
  { n: 6, part: 'chassidut', month: 'shevat', he: 'וְהִנֵּה ה׳ נִצָּב עָלָיו, וּמְלֹא כָל הָאָרֶץ כְּבוֹדוֹ, וּמַבִּיט עָלָיו וּבוֹחֵן כְּלָיוֹת וָלֵב אִם עוֹבְדוֹ כָּרָאוּי' },
  { n: 7, part: 'written', month: 'shevat', melt: 'bereshit', he: 'בְּרֵאשִׁית בָּרָא אֱלֹקִים אֵת הַשָּׁמַיִם וְאֵת הָאָרֶץ' },
  { n: 8, part: 'written', month: 'adar1', melt: 'veshinantam', he: 'וְשִׁנַּנְתָּם לְבָנֶיךָ וְדִבַּרְתָּ בָּם בְּשִׁבְתְּךָ בְּבֵיתֶךָ וּבְלֶכְתְּךָ בַדֶּרֶךְ וּבְשָׁכְבְּךָ וּבְקוּמֶךָ' },
  { n: 9, part: 'oral', month: 'adar1', he: 'יָגַעְתִּי וְלֹא מָצָאתִי — אַל תַּאֲמִין, לֹא יָגַעְתִּי וּמָצָאתִי — אַל תַּאֲמִין, יָגַעְתִּי וּמָצָאתִי — תַּאֲמִין' },
  { n: 10, part: 'oral', month: 'adar2', melt: 'reacha', he: 'וְאָהַבְתָּ לְרֵעֲךָ כָּמוֹךָ — רַבִּי עֲקִיבָא אוֹמֵר: זֶה כְּלָל גָּדוֹל בַּתּוֹרָה' },
  { n: 11, part: 'chassidut', month: 'nisan', he: 'וְזֶה כָּל הָאָדָם וְתַכְלִית בְּרִיאָתוֹ וּבְרִיאַת כָּל הָעוֹלָמוֹת עֶלְיוֹנִים וְתַחְתּוֹנִים, לִהְיוֹת לוֹ דִּירָה זוֹ בַּתַּחְתּוֹנִים' },
  { n: 12, part: 'chassidut', month: 'iyar', he: 'יִשְׂמַח יִשְׂרָאֵל בְּעֹשָׂיו, פֵּירוּשׁ: שֶׁכָּל מִי שֶׁהוּא מִזֶּרַע יִשְׂרָאֵל יֵשׁ לוֹ לִשְׂמוֹחַ בְּשִׂמְחַת ה׳, אֲשֶׁר שָׂשׂ וְשָׂמֵחַ בְּדִירָתוֹ בַּתַּחְתּוֹנִים' },
];

export const pasuk = (n: number) => PSUKIM.find((p) => p.n === n);
