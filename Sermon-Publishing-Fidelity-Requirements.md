# Sermon Library — Content Preservation & Publishing Requirements
## 講道研讀網站：原始對話內容與版面保留規範

Status: R01–R10 implemented; R11 approved for translation review.
Reference: https://sermon-library-zh.johnwcha.chatgpt.site
Repository: https://github.com/johnwcha/sermons
Baseline: original Chinese translation of “Why Is Paul So Hard to Understand?”, all 17 sections and appendix, together with the supplied English transcript.

## Core principle
Publish the original response faithfully, not a summary or redesigned transcription. Preserve wording, formatting, semantic structure, visual content and the original sequence of text, tables, images and diagrams. Maintain the existing responsive reading modes and PWA functionality.

## User observations and acceptance requirements
| ID | Observation | Required change / acceptance test |
|---|---|---|
| R01 | Quotes lose their distinctive format. | Render quoted passages as blockquotes, including Scripture quotations, with clear indentation and border. Verify 2 Peter 3:15–16 in section 1. |
| R02 | Bullet lists become plain text. | Preserve unordered, ordered and nested lists, with original items, punctuation and order. Verify section 2 audience background and section 4 city list. |
| R03 | Section subjects omit timestamp ranges. | Retain original time ranges in headings (e.g. 14:12–18:54). Preserve the separate constraint: remove repetitive subtitle timecodes from English transcript display, not section timestamps. |
| R04 | Table content loses tabular presentation. | Retain titles, headers, rows, columns, cell text and placement; mobile tables scroll horizontally. Verify meal terminology, comparative diaspora table and glossary. |
| R05 | Diagrams lose original visual formatting. | Preserve structure, node labels, colors, relationships, spacing and grouping; reproduce original SVG or equivalent responsive HTML/CSS/SVG. |
| R06 | English place names missing in Chinese text. | Preserve original bilingual names exactly, including Ephesus, Athens, Rome, Antioch, Philippi, Thessalonica, Phrygia, Corinth, Sepphoris and Nazareth. |
| R07 | Images and text appear in a different sequence. | Store and render a single ordered array of content blocks per section. Never move all images/diagrams to section ends. Preserve captions and image groups at the original insertion point. |
| R08 | Flowcharts differ from the chat presentation. | Reproduce arrows, branches, merge points, parallel layouts, labels and emphasized conclusions; e.g. Paul’s dual cultural background and Nomos two-branch diagram. |
| R09 | Original English, Greek and Hebrew are omitted. | Retain all original-language terminology, script, diacritics, transliteration and bilingual names. Future translations should include relevant original terms where useful; do not silently add speculative material to an archived verbatim translation. |
| R10 | Overall website layout differs from chat. | Preserve section headings, paragraphs, emphasis, horizontal rules, quotations, lists, tables, images, cards, grids and diagrams as faithfully as browser and mobile layouts permit. No condensation or unapproved reordering. |

| R11 | Translator commentary inserted into the sermon translation changes the speaker’s voice. | Translate the original English faithfully and sentence by sentence, preserving person, tone, claims, questions and emphasis. Do not add qualifiers such as「講者認為」or「按照講者的說法」unless present in the source. Clearly separate translator notes, historical caveats, and supplemental diagrams/tables from sermon body; check each section against the English and preserve the English unchanged. |

## Data model
Each sermon contains ordered sections with original title, timestamp range and ordered content blocks. Each block has a stable id and type, e.g. paragraph, quote, list, table, image, gallery, diagram, callout, heading, divider. Store the original content and formatting metadata, and render blocks in sequence. Preserve English transcript separately with section-level alignment; when paragraph-level alignment is available, retain it without changing either language's words. For dual-language view, keep Chinese visual blocks at their original positions; use stacked layout on smaller screens.

Illustrative JSON:
```json
{
  "id": "5",
  "title": "五、猶太人的兩大離散群體",
  "start": "14:12",
  "end": "18:54",
  "blocks": [
    {"id":"5-p1","type":"paragraph","text":"原始段落"},
    {"id":"5-img1","type":"image","src":"assets/photo-5-0.svg","suggestedFilename":"second-temple.jpg","placeholder":true,"caption":"第二聖殿重建模型"},
    {"id":"5-p2","type":"paragraph","text":"下一個原始段落"}
  ]
}
```
This is an example schema, not actual source text or a required exact implementation.

## Images and diagrams
- Preserve original images, placement, image grouping, aspect ratios, captions and accessible alt text. Store assets by sermon ID and stable asset ID.
- If original image bytes are unavailable, retain clearly labeled placeholders in their original positions with suggested filenames. Do not imply a substitute is the original.
- Preserve all supplied images, SVGs, diagram labels and source references. Prefer exact original SVG; otherwise reconstruct equivalent visual structure. Mark reconstructed assets as such.
- Keep copyright/source attribution when available. Do not invent image provenance.

## Pre-publication procedure
1. Archive original chat response and exact English transcript separately from rendered data.
2. Inventory headings, timestamp ranges, text, quotes, lists, tables, images and diagrams and assign stable block IDs in original sequence.
3. Transform into structured data without rewriting. Preserve markup, all languages and original content order.
4. Check every block type, text, asset and sequence against the original; record unavailable assets or any deviation.
5. Render and test desktop/mobile and all reading modes. Check quotes, lists, tables, bilingual names, Greek/Hebrew Unicode, diagram arrows/branches, image placements, placeholders and PWA cache.
6. Verify cleaned English transcript against supplied source after removing only timestamp tokens and normalizing subtitle line breaks/whitespace. Verify Chinese content against original response, not an earlier flattened site version.
7. Publish only after checking completeness; synchronize source, structured data, image assets, diagrams, manifest, service worker and documentation to GitHub. Verify live deployment and GitHub commit.
8. Report any unresolved discrepancies explicitly. Do not claim verbatim fidelity if original image bytes or visual details are missing.

## Future translation guideline
Use the same workflow for every new sermon. Include useful English, Greek and Hebrew original terms with Traditional Chinese translations, preserving original scripts and transliterations. Distinguish the speaker's statements from editorial notes and supplementary research. Translator annotations must be explicitly labeled 「譯者補註（非原講道正文）」. Preserve the speaker’s original first-person narration, and do not silently correct disputed claims or transcript anomalies; explain them separately.

## Scope of this document
This is a requirements and acceptance checklist. R11 was approved for implementation and source comparison on 2026-12-11.