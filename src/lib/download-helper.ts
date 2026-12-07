export function triggerPdfFileDownload(pdfUrl: string, title?: string): void {
  if (typeof window === 'undefined' || !pdfUrl) return;

  const fallbackName = pdfUrl.split('/').pop()?.split('?')[0] || 'kinderesl-worksheet.pdf';
  const fileName = title
    ? `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}.pdf`
    : fallbackName;

  const clickDownloadLink = (href: string) => {
    const link = document.createElement('a');
    link.href = href;
    link.download = fileName;
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  let isCrossOrigin = false;
  try {
    const parsed = new URL(pdfUrl, window.location.origin);
    isCrossOrigin = parsed.origin !== window.location.origin;
  } catch {
    isCrossOrigin = false;
  }

  if (!isCrossOrigin) {
    clickDownloadLink(pdfUrl);
    return;
  }

  // Cross-origin CDN PDFs ignore `a[download]` in browsers and navigate the tab away;
  // fetch as a Blob over CORS (R2 allows kinderesl.com) so the user stays on the page.
  fetch(pdfUrl, { mode: 'cors' })
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.blob();
    })
    .then((blob) => {
      const blobUrl = URL.createObjectURL(blob);
      clickDownloadLink(blobUrl);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 30000);
    })
    .catch(() => {
      const win = window.open(pdfUrl, '_blank', 'noopener,noreferrer');
      if (!win) {
        clickDownloadLink(pdfUrl);
      }
    });
}
