function isIosOrIpadOs(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  if (/iPad|iPhone|iPod/i.test(ua)) return true;
  // iPadOS 13+ reports MacIntel with multi-touch points
  return navigator.platform === 'MacIntel' && (navigator.maxTouchPoints || 0) > 1;
}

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

  let isSameOrigin = false;
  try {
    const parsed = new URL(pdfUrl, window.location.origin);
    isSameOrigin = parsed.origin === window.location.origin;
  } catch {
    isSameOrigin = false;
  }

  // On iOS/iPadOS Safari, blob + a[download] is unreliable. Navigating to a same-origin
  // Content-Disposition: attachment route triggers Safari's native download prompt
  // without navigating the current tab away.
  if (isIosOrIpadOs() && isSameOrigin) {
    window.location.assign(pdfUrl);
    return;
  }

  // On desktop/Android, fetch as a Blob as an enhancement so filename is always preserved
  // and cross-origin CDN links never navigate the tab away.
  fetch(pdfUrl, { mode: isSameOrigin ? 'same-origin' : 'cors' })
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
      if (isSameOrigin) {
        window.location.assign(pdfUrl);
      } else {
        const win = window.open(pdfUrl, '_blank', 'noopener,noreferrer');
        if (!win) clickDownloadLink(pdfUrl);
      }
    });
}
