# Mini Books Admin API

Manage KinderESL printable foldable mini books stored in Neon (`mini_books` table) with Cloudflare R2 asset storage.  
All endpoints use the same Bearer token authentication (`Authorization: Bearer <KINDERESL_ADMIN_API_TOKEN>`) and rate limiting as `/api/admin/worksheets`.

---

## Endpoints

| Method | Path | Description |
| :--- | :--- | :--- |
| `GET` | `/api/admin/mini-books` | List all mini books (including `draft` and `scheduled`). |
| `POST` | `/api/admin/mini-books?upsert=true` | Create or update a mini book (`multipart/form-data` or `application/json`). |
| `GET` | `/api/admin/mini-books/[slug]` | Fetch a single mini book by `slug`. |
| `PATCH` | `/api/admin/mini-books/[slug]` | Partially update a mini book (`multipart/form-data` or `application/json`). |
| `DELETE` | `/api/admin/mini-books/[slug]` | Delete a mini book by `slug` and revalidate caches. |

---

## Multipart & JSON Fields

### File Fields (`multipart/form-data`)
- `pdf` — Foldable 1-sheet US Letter PDF (required when publishing unless `pdfUrl` is provided)
- `pdfA4` — Optional A4 PDF
- `bigBookPdf` — Optional Big Book PDF (1 page per panel)
- `colorPdf` — Optional Full Color foldable PDF
- `colorPdfA4` — Optional Full Color foldable A4 PDF
- `colorBigBookPdf` — Optional Full Color Big Book PDF
- `previewImage` — Reading-order contact sheet PNG
- `coverImage` — Card cover image
- `pinterestPin` — Optional vertical Pinterest pin image

*(When sending `application/json` with presigned URLs, use `pdfUrl`, `pdfUrlA4`, `bigBookPdfUrl`, `colorPdfUrl`, `colorPdfUrlA4`, `colorBigBookPdfUrl`, `previewImage`, `coverImage`, `pinterestPin`.)*

### Text / JSON Fields
- `slug` (required, kebab-case `a-z0-9-`)
- `title` (required)
- `seoTitle` (max 48 chars)
- `metaDescription` (max 158 chars)
- `intro` (markdown)
- `howToUse` (markdown: print, fold, cut, read)
- `theme` (e.g. `"farm"`, `"christmas"`)
- `ageRange` (default `"3-6"`)
- `vocabulary` (JSON string array, e.g. `'["cow","pig","duck"]'`)
- `pageTexts` (JSON string array of page texts in reading order)
- `relatedSongSlug` (optional song slug)
- `relatedWorksheetSlugs` (JSON string array)
- `status` (`"draft" | "scheduled" | "published"`)
- `publishAt` (nullable ISO 8601 string; future `publishAt` sets `status: "scheduled"`)

---

## Example Multipart `curl`

```bash
curl -X POST "https://kinderesl.com/api/admin/mini-books?upsert=true" \
  -H "Authorization: Bearer YOUR_ADMIN_API_TOKEN" \
  -F "slug=farm-animals-mini-book" \
  -F "title=Farm Animals Foldable Mini Book" \
  -F "seoTitle=Farm Animals Mini Book PDF" \
  -F "metaDescription=Free printable 8-page foldable farm animals mini book for preschool and kindergarten ESL classrooms." \
  -F "theme=farm" \
  -F "ageRange=3-6" \
  -F "intro=Build early reading confidence with this 1-sheet foldable farm animals mini book." \
  -F "howToUse=1. Print single-sided.\n2. Fold in half and cut center slit.\n3. Fold into an 8-page booklet." \
  -F 'vocabulary=["cow","pig","duck","sheep"]' \
  -F 'pageTexts=["Cover: On the Farm","Page 1: I see a cow.","Page 2: I see a pig."]' \
  -F "relatedSongSlug=old-macdonald-farm-animals" \
  -F 'relatedWorksheetSlugs=["farm-animals-esl-vocabulary-and-tracing"]' \
  -F "status=published" \
  -F "pdf=@./farm-mini-book-letter.pdf;type=application/pdf" \
  -F "pdfA4=@./farm-mini-book-a4.pdf;type=application/pdf" \
  -F "previewImage=@./preview.png;type=image/png" \
  -F "coverImage=@./cover.png;type=image/png"
```
