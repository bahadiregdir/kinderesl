import React, { Suspense } from 'react';
import { AdminSessionDetailClient } from '@/components/admin/AdminSessionDetailClient';

export const instant = false;

export default function AdminSessionDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex items-center justify-center text-sm font-semibold text-slate-500">
          Oturum detayı yükleniyor...
        </div>
      }
    >
      <AdminSessionDetailClient />
    </Suspense>
  );
}
