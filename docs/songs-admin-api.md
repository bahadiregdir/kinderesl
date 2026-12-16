# Songs Admin API

Manage KinderESL classroom songs stored in Neon (`songs` table).  
All endpoints use the same Bearer token authentication (`Authorization: Bearer <ADMIN_API_TOKEN>`) and rate limiting as `/api/admin/worksheets`.

---

## Endpoints

| Method | Path | Description |
| :--- | :--- | :--- |
| `GET` | `/api/admin/songs` | List all songs (including `draft` and `scheduled`). |
| `POST` | `/api/admin/songs?upsert=true` | Create a new song, or update an existing song by `slug` when `?upsert=true` is passed. |
| `GET` | `/api/admin/songs/[slug]` | Fetch a single song by `slug`. |
| `PATCH` | `/api/admin/songs/[slug]` | Partially update a song by `slug` (can change `publishAt` or `status`). |
| `DELETE` | `/api/admin/songs/[slug]` | Delete a song by `slug` and revalidate caches. |

---

## Fields

| Field | Type | Required | Notes |
| :--- | :--- | :--- | :--- |
| `slug` | `string` | Yes | Unique URL slug (`a-z`, `0-9`, `-`). |
| `title` | `string` | Yes | Song title shown as H1. |
| `status` | `'draft' \| 'scheduled' \| 'published'` | No | Defaults to `'published'` unless `status: 'draft'` or future `publishAt` is provided. |
| `publishAt` | `string \| null` | No | ISO 8601 timestamp. Future `publishAt` automatically sets `status: 'scheduled'` and `publishedAt: null`. |
| `youtubeId` | `string \| null` | Required to publish | YouTube video ID (loaded via privacy-enhanced `youtube-nocookie.com` on click). |
| `durationSeconds` | `number \| null` | No | Duration in seconds (used for badge and `VideoObject` schema). |
| `topic` | `string` | No | Topic slug (e.g. `"farm-animals"`, `"christmas"`). |
| `ageRange` | `string` | No | Target age band (default `"3-5"`). |
| `seoTitle` | `string` | No | Custom SEO `<title>`. |
| `metaDescription` | `string` | No | Custom `<meta name="description">`. |
| `intro` | `string` | Required to publish | Short teacher-facing intro (markdown). |
| `lyrics` | `string` | Required to publish | Lyrics text with `[Verse]` / `[Chorus]` labels. |
| `targetVocabulary` | `string[]` | No | Target English vocabulary words. |
| `languagePattern` | `string` | No | Core sentence frame (e.g. `"What do you see? I see a..."`). |
| `actions` | `Array<{ line: string; motion: string }>` | No | Line-by-line TPR hand motions table. |
| `classroomTips` | `string` | No | Circle time, ESL, and extension tips (markdown). |
| `relatedWorksheetSlugs` | `string[]` | No | Related printable worksheet slugs. |
| `relatedListenSlugs` | `string[]` | No | Related Picture Sound Library pack slugs. |
| `coverImageUrl` | `string \| null` | No | Optional custom cover URL (falls back to YouTube thumbnail). |

### Validation & Scheduling Rules
- A song can only have `status: "published"` (or be auto-published by `/api/cron/worksheet-publish`) when `youtubeId`, `lyrics`, and `intro` are all non-empty.
- `draft` and `scheduled` songs return `404` on `/songs/[slug]` and are excluded from `/songs`, `sitemap.xml`, and site search.
- Scheduled songs with `publishAt <= NOW()` are published automatically by `/api/cron/worksheet-publish` (which also revalidates `/songs` and submits URLs to IndexNow).

---

## Example `curl`

```bash
curl -X POST "https://kinderesl.com/api/admin/songs?upsert=true" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "slug": "old-macdonald-farm-animals",
    "title": "Old MacDonald Had a Farm (Preschool ESL Action Song)",
    "status": "published",
    "youtubeId": "dQw4w9WgXcQ",
    "durationSeconds": 145,
    "topic": "farm-animals",
    "ageRange": "3-5",
    "seoTitle": "Old MacDonald Farm Song Lyrics & TPR Motions",
    "metaDescription": "Teach farm animal sounds and simple sentence frames with printable lyrics, hand motions, and matching preschool worksheets.",
    "intro": "Use this classic farm animal chant during morning circle time to build listening comprehension and animal sound vocabulary.",
    "lyrics": "[Verse 1]\nOld MacDonald had a farm, E-I-E-I-O!\nAnd on his farm he had a cow, E-I-E-I-O!\n\n[Chorus]\nWith a moo-moo here and a moo-moo there!",
    "targetVocabulary": ["cow", "pig", "duck", "sheep", "farm"],
    "languagePattern": "On the farm, I see a ___.",
    "actions": [
      { "line": "Old MacDonald had a farm", "motion": "Make a big roof shape overhead with both arms" },
      { "line": "With a moo-moo here", "motion": "Hold two fingers on your head like cow horns" }
    ],
    "classroomTips": "- Hold up one farm animal flashcard before each verse.\n- Invite shy learners to do the hand motion before singing.",
    "relatedWorksheetSlugs": ["farm-animals-esl-vocabulary-and-tracing"],
    "relatedListenSlugs": ["farm-animals"]
  }'
```
