# SUPER DTP V5 — Marathi Publishing Studio

An independent, Marathi-first desktop publishing workspace, based on the existing Marathi Newsroom DTP Studio and extended with V5 production utilities.

## Run locally
- Install Node.js 20+
- Run `npm start`
- Open `http://localhost:3000`

## Included
- Marathi newsroom intake, text and file references
- Six role-based editorial workflow demonstrations (not autonomous cloud agents)
- 4/8/12/16/24 page planning
- Browser-based DTP canvas with editable/draggable text and photo frames
- Image library, preview filters, rotation and image export
- Local browser project storage, training notes and task list
- Marathi rule-based proofreading assistance
- Browser print-to-PDF, RTF, editable HTML and JSON project export
- V5 additions: PDF text extraction and image OCR on demand, SVG page snapshot export, canvas layer list and keyboard shortcuts
- PWA manifest/service worker and Render Blueprint

## V5 tools
The OCR panel loads PDF.js and Tesseract.js from public CDNs only when requested; first use requires internet access. PDF text extraction is not a guarantee of OCR quality. Image OCR is browser-side and may require language data download. Review extracted text before publication.
The SVG export is a visual snapshot of the current browser canvas, not a fully editable native CorelDRAW file.

## Important limitations
- The six agents are workflow demonstrations, not connected autonomous AI agents.
- No LLM API is configured by default. If an LLM provider is added later, keep its key server-side in Render environment variables; never place secrets in browser JavaScript or Git.
- Native Adobe PageMaker (.PMD), InDesign (.INDD), and CorelDRAW (.CDR) formats are proprietary and are not generated or edited.
- Print output uses the browser print dialog. Professional CMYK, PDF/X, bleed, font embedding and press preflight are not implemented.
- OCR and browser print results require human review.
- This project uses original code/UI and does not copy proprietary Adobe/Corel code or assets.

## Deploy to Render
The repository includes `render.yaml`. Create a Render Web Service from this GitHub repository and use the Blueprint settings. Runtime is Node; build command `npm install`; start command `npm start`; health path `/`.

## Privacy
Projects and image library are stored in the current browser's local storage. Clearing browser storage can remove them. Do not upload confidential newsroom material to a shared device.
