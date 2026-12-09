import React from 'react';
import { AdminSessionDetailClient } from '@/components/admin/AdminSessionDetailClient';

export default async function AdminSessionDetailPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = await params;
  return <AdminSessionDetailClient sessionId={decodeURIComponent(sessionId)} />;
}
