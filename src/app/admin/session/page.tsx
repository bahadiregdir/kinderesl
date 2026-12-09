'use client';

import React, { Suspense, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

function AdminSessionRedirectInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get('id')?.trim() || '';

  useEffect(() => {
    if (id) {
      router.replace(`/admin?tab=analytics&session=${encodeURIComponent(id)}`);
    } else {
      router.replace('/admin?tab=analytics');
    }
  }, [id, router]);

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center text-sm font-semibold text-slate-500">
      Oturum detayı admin panelinde açılıyor...
    </div>
  );
}

export default function AdminSessionRedirectPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex items-center justify-center text-sm font-semibold text-slate-500">
          Oturum detayı yükleniyor...
        </div>
      }
    >
      <AdminSessionRedirectInner />
    </Suspense>
  );
}
