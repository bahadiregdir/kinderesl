# Adding `rel="canonical"` to `cdn.kinderesl.com` Worksheet PDFs

Google Search Console shows several worksheet PDFs hosted on `https://cdn.kinderesl.com/worksheets/{slug}/{file}.pdf` ranking directly and receiving clicks instead of the HTML worksheet page (`https://kinderesl.com/worksheets/{slug}`).

Sending an HTTP `Link` canonical header on every worksheet PDF tells Google to attribute ranking signals to the HTML worksheet page without adding `noindex` to the PDF:

```http
Link: <https://kinderesl.com/worksheets/{slug}>; rel="canonical"
```

## Why a Cloudflare Worker (and not a Transform Rule) on the Free Plan

- **Response Header Transform Rules** on the Cloudflare **Free** plan only support static header values or simple `concat()` expressions — extracting `{slug}` dynamically from `/worksheets/{slug}/...pdf` requires `regex_replace()`, which is only available on Cloudflare **Business / Enterprise** plans.
- A **Cloudflare Worker** runs on the **Free** plan (100,000 free requests/day), inspects `url.pathname`, fetches the underlying R2 object via `fetch(request)`, and attaches the exact `Link` header dynamically.

## Step-by-Step Setup in Cloudflare Dashboard

1. Log in to **Cloudflare Dashboard** and select the **`kinderesl.com`** zone.
2. In the left sidebar, go to **Workers & Pages** → **Create** → **Create Worker**.
3. Name it `kinderesl-pdf-canonical` and click **Deploy**.
4. Click **Edit code**, replace the default code with the snippet below, and click **Deploy**:

```js
export default {
  async fetch(request) {
    const url = new URL(request.url);
    const response = await fetch(request);

    // Match /worksheets/{slug}/anything.pdf
    const match = /^\/worksheets\/([^/]+)\/[^/]+\.pdf$/i.exec(url.pathname);
    if (!match) {
      return response;
    }

    const slug = match[1];
    const headers = new Headers(response.headers);
    headers.set('Link', `<https://kinderesl.com/worksheets/${slug}>; rel="canonical"`);

    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  },
};
```

5. Go back to the **`kinderesl.com`** zone → **Workers Routes** → **Add route**:
   - **Route:** `cdn.kinderesl.com/worksheets/*.pdf`
   - **Worker:** `kinderesl-pdf-canonical`
   - **Failure mode:** Fail open (proceed)
   - Click **Save**.

## Verification

Run `curl -I` on any worksheet PDF on `cdn.kinderesl.com`:

```bash
curl -sI "https://cdn.kinderesl.com/worksheets/winter-cutting-practice-strips-preschool/winter-cutting-practice-strips-preschool.pdf" | grep -i "^link:"
```

Expected output:

```http
link: <https://kinderesl.com/worksheets/winter-cutting-practice-strips-preschool>; rel="canonical"
```
