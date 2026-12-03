# Niflaot — Gemara reader prototype (admin-only)

## Product decision
The reading workspace shows all three zones at once on desktop and stacks them on narrow screens:
1. Original Bavli text (Hebrew/Aramaic)
2. A fresh, plain-Russian translation
3. A visual explanation slide (question → reasoning → answer/conclusion)

All zones are synchronized by a shared segment ID. Selecting a phrase/segment in any zone highlights the corresponding segment in the other two. Keyboard navigation and previous/next segment controls move all three zones together. Do not make the zones mutually exclusive tabs.

## Initial sample
- Tractate: ברכות (Berakhot)
- Page: 2a (ב ע״א), first amud
- Text source: Sugya.org may be used as a discovery/reference source; do not scrape or republish its translation, commentary, or slides without checking license/permission.
- Original text: load from a source with explicit reuse terms (prefer Sefaria API/text with applicable license metadata); retain attribution and source metadata.
- Russian translation and slide: original Niflaot-authored educational content, reviewed before publication.

## Admin-only requirement
- Add route `#/admin/gemara` (or nested admin page).
- Gate rendering with the existing `isAdmin()` function from `src/admin/github.ts`; non-admin visitors must get NotFound/redirect and must not download unpublished lesson data.
- Keep sample content in a local prototype fixture until source licensing and authentication are confirmed.
- Do not expose admin-only content by adding a public route or merely hiding a link.
- Do not commit access tokens, API keys, or credentials.

## Desktop interaction
- Three synchronized columns visible simultaneously, with original and translation as readable columns and the slide as an illustrated right/third column.
- Segment selection works from any column. Use stable IDs (e.g. `mishnah-01`, `gemara-01`) rather than text matching.
- Active segment is visibly highlighted in all columns.
- Keep vertical reading positions aligned as far as practical; clicking a segment scrolls the corresponding segment into view in each column.
- Include daf/amud label, source attribution, and a clear draft/unreviewed marker.

## Mobile interaction
- Preserve all three zones in one vertical document (not tabs); provide compact sticky segment navigation.
- Selecting a segment highlights the matching segment in the other zones.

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
- The admin gate is enforced in route rendering and data loading, not only visually.
- No Sugya.org translation or proprietary content is copied without explicit permission/license verification.
- The initial 2a sample is clearly marked as a prototype pending textual and editorial review.
