import React from 'react';

interface PublishedDateBadgeProps {
  publishedAt?: string | null;
  updatedAt?: string | null;
  fallbackDate?: string | null;
}

function toValidDate(raw?: string | null): Date | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const normalized = trimmed.includes('T') ? trimmed : `${trimmed}T00:00:00.000Z`;
  const d = new Date(normalized);
  return Number.isNaN(d.getTime()) ? null : d;
}

function formatUtcDate(d: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(d);
}

export function PublishedDateBadge({
  publishedAt,
  updatedAt,
  fallbackDate,
}: PublishedDateBadgeProps) {
  const pub = toValidDate(publishedAt) || toValidDate(fallbackDate);
  if (!pub) return null;

  const pubIso = pub.toISOString();
  const pubDay = pubIso.slice(0, 10);

  const upd = toValidDate(updatedAt);
  const updIso = upd ? upd.toISOString() : null;
  const showUpdated =
    Boolean(upd && updIso) &&
    upd!.getTime() > pub.getTime() &&
    updIso!.slice(0, 10) !== pubDay;

  return (
    <span className="inline-flex flex-wrap items-center gap-1.5 text-slate-500 font-medium">
      <span>·</span>
      <span>
        Published <time dateTime={pubIso}>{formatUtcDate(pub)}</time>
      </span>
      {showUpdated && upd && updIso && (
        <>
          <span>·</span>
          <span>
            Updated <time dateTime={updIso}>{formatUtcDate(upd)}</time>
          </span>
        </>
      )}
    </span>
  );
}
