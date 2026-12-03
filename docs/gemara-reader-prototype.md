# Niflaot — Gemara reader prototype (admin-only)

## Product decision
The reading workspace shows all three zones at once on desktop and stacks them on narrow screens:
1. Original Bavli text (Hebrew/Aramaic)
2. A fresh, plain-Russian translation
3. A visual explanation slide (question → reasoning → answer/conclusion)

All zones use stable segment IDs. Selecting the segment in any zone highlights the corresponding segment in the other two. The prototype currently contains one synchronized segment; navigation across multiple segments is the next implementation step. Do not make the zones mutually exclusive tabs.

## Initial sample and source decision
- Tractate: ברכות (Berakhot), page 2a (ב ע״א), first amud.
- The prototype currently loads the opening Mishnah from **Mishnah Berakhot 1:1**, which appears at the beginning of Berakhot 2a.
- Text edition: **Torat Emet 357**, listed by Sefaria as **Public Domain**. The reader requests this exact version from the Sefaria Texts v3 API and displays it only if the API response confirms the Public Domain licence.
- Source page: https://www.sefaria.org/Mishnah_Berakhot.1.1?lang=he&with=About
- API documentation: https://developers.sefaria.org/reference/get-v3-texts
- Attribution: Torat Emet 357; Sefaria. The source and licence link are visible under the original text and the source is listed in NOTICE.
- The full Bavli text is not yet connected. Sefaria's William Davidson Aramaic edition is listed as CC BY-NC; do not silently reuse it or derive project translations/slides from it under the project's default CC BY-NC-ND licence. Select a verified Public Domain edition or obtain a rights/licence decision first.
- Russian translation and explanatory slide are original Niflaot drafts and are marked as unreviewed in the interface.

## Admin-only requirement
- Route: `#/admin/gemara`.
- The page is rendered inside the existing authenticated `Admin` flow. The component is lazy-loaded only after the GitHub-token sign-in succeeds; the text fetch is initiated only after that.
- Do not expose admin-only content by adding a public route or merely hiding a link.
- Do not commit access tokens, API keys, or credentials.

## Current implementation
- Three synchronized zones are visible simultaneously on desktop: original, Russian translation, and explanation slide.
- The active segment is highlighted in all three zones when selected in any of them.
- Mobile layout stacks the three zones vertically.
- The current prototype has one segment (the opening Mishnah); multi-segment navigation, keyboard controls, and aligned scrolling remain to be implemented.
- Text is requested from Sefaria at runtime; it is not copied into the repository. If the returned edition does not explicitly identify itself as Public Domain, the reader refuses to display it.

## Editorial structure per segment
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
- Selecting any segment in original, translation, or slide synchronizes the active segment in all zones.
- Previous/next moves all zones together.
- On mobile, zones remain in a single scrollable page and retain synchronization.
- The admin gate is enforced before the Gemara page and its data are loaded.
- No Sugya.org translation or proprietary content is copied without explicit permission/licence verification.
- Every source version is checked separately; an absent or unknown licence is not treated as permission to publish.
