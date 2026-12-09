# 講道研讀室 / Sermon Library
Buildless bilingual PWA. Deploy the dist/ directory on an HTTPS static host.
Add future sermons as separate JSON files matching dist/data/paul-two-diasporas.json and register them in dist/data/catalog.json. Add images and SVG diagrams to dist/assets, original and cleaned source transcripts to dist/source. Update the service worker cache version and precache array for offline access.
The first sermon uses original supplied English transcript text, excluding timecodes in reading mode. Original timestamped source is archived separately. Chinese translation is section-aligned. Historical claims are attributed to the speaker. Original chat photo URLs were not available; labeled local SVG image placeholders preserve placement.

Image placeholders now show the JSON suggestedFilename field. Upload matching files under dist/assets/<sermon-id>/, update src and set placeholder to false, and refresh the service worker cache.
