# Niflaot — Gemara reader (admin-only)

## Product decision
The reading workspace shows all three zones at once on desktop and stacks them on narrow screens:
1. Original Bavli text (Hebrew/Aramaic)
2. A fresh, plain-Russian translation
3. A visual explanation slide (question → reasoning → answer/conclusion)

All zones use stable segment IDs. The full amud is split into six consecutive study segments; selecting a segment in any zone highlights the matching original, translation and explanation in the other two. All three zones remain visible together. If the source's segmentation changes and the known boundaries cannot be matched, the complete original is still shown as one unit rather than silently dropping text.

## Initial sample and source decision
- Tractate: ברכות (Berakhot), page 2a (ב ע״א), the complete first amud.
- The reader loads the full page from **Berakhot 2a** through the Sefaria Texts v3 API.
- Exact source version: **Wikisource Talmud Bavli**, the Vilna Shas text, sourced from Hebrew Wikisource. Sefaria identifies this version as **CC-BY-SA**; Hebrew Wikisource's copyright policy specifies **CC BY-SA 4.0** for contributor text.
- The source text is not the William Davidson edition. The William Davidson Aramaic and English editions are marked CC BY-NC and are not used.
- Attribution on the reader: contributors to Hebrew Wikisource; Sefaria digitization; Koren Publishers courtesy for the punctuation/segmentation where noted by Sefaria.
- Source page: https://www.sefaria.org/Berakhot.2a?lang=he&with=About&vhe=hebrew%7CWikisource_Talmud_Bavli
- Hebrew Wikisource source: https://he.wikisource.org/wiki/בבלי_ברכות
- Licence: https://creativecommons.org/licenses/by-sa/4.0/
- The Niflaot Russian translation and explanatory study slide for Gemara pages are licensed CC BY-SA 4.0 under the explicit, narrow exception in LICENSE. The exception applies only to Gemara-reader content, not the site's code, design, logo, illustrations, or other lessons.
- The ancient Talmudic work itself is not claimed as a new copyrighted Niflaot work. The digital transcription/version and its attribution conditions are kept separate and visible.
- Russian translation and explanation are original Niflaot drafts and must be reviewed by a teacher before publication.

## Admin-only requirement
- Route: `#/admin/gemara`.
- The page is rendered inside the existing authenticated `Admin` flow. The component is lazy-loaded only after the GitHub-token sign-in succeeds; the text fetch is initiated only after that.
- Do not expose admin-only content by adding a public route or merely hiding a link.
- Do not commit access tokens, API keys, or credentials.

## Current implementation
- Three synchronized zones are visible simultaneously on desktop: complete original amud, full Russian translation, and explanation slide.
- The active unit is the complete amud; selecting any zone highlights the same unit in all three.
- Mobile layout stacks the three zones vertically.
- Text is requested from Sefaria at runtime; it is not copied into the repository.
- The reader requests the exact "Wikisource Talmud Bavli" version and displays it only if the API confirms a CC BY-SA licence. Unknown or different licences are blocked.
- The source attribution and CC BY-SA 4.0 link are shown next to the original.

## Editorial structure per amud
- `id`
- `original`
- `translationRu`
- `slide.title`
- `slide.question`
- `slide.steps[]`
- `slide.conclusion`
- `sources[]`
- `status: draft | reviewed | published`

## Acceptance criteria
- All three zones remain visible at once on desktop.
- The entire amud is loaded, not only the opening Mishnah.
- Selecting a segment in any zone highlights the same segment in all three.
- On mobile, zones remain in a single scrollable page and retain synchronization.
- The admin gate is enforced before the Gemara page and its data are loaded.
- The exact source version and licence are verified before display.
- No William Davidson, Steinsaltz translation, or proprietary commentary is copied.
- Translation and explanation are marked draft until reviewed.
