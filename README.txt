SUESOYONGKIM — website package (2026-11-14)

HOW TO USE
Unzip this archive and keep all files in the same folder.
Open index.html in Safari or upload the entire folder to your web host.
Do not upload only index.html — the JS modules, CSS and favicon are required.

FILES
index.html   - semantic page structure, SEO metadata, loading fallback
style.css    - cleaned styles for active single-page layout
ascii.js     - home ASCII typography and cursor orbit
work.js      - WORK list, categories, project gallery and lightbox
cv.js        - CV/ABOUT and CONTACT from Google Sheets
script.js    - shared navigation, header contrast and About deep link
favicon.svg - small monochrome site icon

GOOGLE SHEETS
The existing data sources and sheet IDs are unchanged.
WORK columns: A ORDER / B STATUS / C TITLE / D TYPE / E YEAR /
F SHORT_DESCRIPTION / G DESCRIPTION_KR / H DESCRIPTION_EN /
I IMAGES / J THUMBNAIL / K EXTERNAL_LINK / L TYPE_ORDER.
CV year ranges and blank years continue to use the existing recovery logic.

PENDING BEFORE A PUBLIC WEBSITE LAUNCH
1) Add a verified absolute canonical URL when the public domain is known.
2) Add a representative public 1200x630 image and an absolute og:image URL.
3) Consider pre-rendering work details or introducing an Apps Script
   getDisplayValues() JSON endpoint for robust single-request sheet loading.
4) Verify real Safari and touch gestures with your actual Google Sheets.

CACHE
The HTML uses content-hash query strings for the shipped CSS and JS files.
When building a new site package, new content gets new hashes.
