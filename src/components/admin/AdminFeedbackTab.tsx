'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Mail,
  MessageSquareHeart,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type { FeedbackStatus, SiteFeedbackRecord } from '@/lib/db';

interface AdminFeedbackTabProps {
  onToast: (type: 'ok' | 'err', text: string) => void;
  onUnresolvedCountChange?: (count: number) => void;
}

export function AdminFeedbackTab({
  onToast,
  onUnresolvedCountChange,
}: AdminFeedbackTabProps) {
  const [items, setItems] = useState<SiteFeedbackRecord[]>([]);
  const [unresolvedCount, setUnresolvedCount] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | FeedbackStatus>('all');
  const [search, setSearch] = useState('');
  const [busyId, setBusyId] = useState<number | null>(null);
  const [selectedItem, setSelectedItem] = useState<SiteFeedbackRecord | null>(null);

  const loadFeedback = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/feedback?limit=300', { cache: 'no-store' });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data) {
        onToast('err', data?.error || 'Geri bildirimler yüklenemedi.');
        return;
      }
      setItems(Array.isArray(data.items) ? data.items : []);
      const unresolved = Number(data.unresolvedCount ?? 0);
      setUnresolvedCount(unresolved);
      setTotalCount(Number(data.totalCount ?? 0));
      onUnresolvedCountChange?.(unresolved);
    } catch {
      onToast('err', 'Geri bildirimler yüklenirken ağ hatası oluştu.');
    } finally {
      setLoading(false);
    }
  }, [onToast, onUnresolvedCountChange]);

  useEffect(() => {
    loadFeedback();
  }, [loadFeedback]);

  const handleToggleStatus = async (item: SiteFeedbackRecord) => {
    if (busyId !== null) return;
    const nextStatus: FeedbackStatus = item.status === 'reviewed' ? 'unresolved' : 'reviewed';
    setBusyId(item.id);
    try {
      const res = await fetch('/api/admin/feedback', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: item.id, status: nextStatus }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        onToast('err', data?.error || 'Durum güncellenemedi.');
        return;
      }
      setItems((prev) =>
        prev.map((row) => (row.id === item.id ? { ...row, status: nextStatus } : row))
      );
      setSelectedItem((prev) =>
        prev && prev.id === item.id ? { ...prev, status: nextStatus } : prev
      );
      const nextUnresolved =
        nextStatus === 'reviewed' ? Math.max(0, unresolvedCount - 1) : unresolvedCount + 1;
      setUnresolvedCount(nextUnresolved);
      onUnresolvedCountChange?.(nextUnresolved);
      onToast(
        'ok',
        nextStatus === 'reviewed' ? 'İncelendi olarak işaretlendi.' : 'Tekrar açık olarak işaretlendi.'
      );
    } catch {
      onToast('err', 'Durum güncellenirken hata oluştu.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (item: SiteFeedbackRecord) => {
    if (busyId !== null) return;
    if (!window.confirm('Bu geri bildirimi kalıcı olarak silmek istiyor musunuz?')) {
      return;
    }
    setBusyId(item.id);
    try {
      const res = await fetch(`/api/admin/feedback?id=${item.id}`, {
        method: 'DELETE',
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        onToast('err', data?.error || 'Silme işlemi başarısız.');
        return;
      }
      setItems((prev) => prev.filter((row) => row.id !== item.id));
      setSelectedItem((prev) => (prev && prev.id === item.id ? null : prev));
      setTotalCount((c) => Math.max(0, c - 1));
      if (item.status === 'unresolved') {
        const nextUnresolved = Math.max(0, unresolvedCount - 1);
        setUnresolvedCount(nextUnresolved);
        onUnresolvedCountChange?.(nextUnresolved);
      }
      onToast('ok', 'Geri bildirim silindi.');
    } catch {
      onToast('err', 'Silme sırasında ağ hatası oluştu.');
    } finally {
      setBusyId(null);
    }
  };

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (filter !== 'all' && item.status !== filter) return false;
      if (!q) return true;
      return (
        item.message.toLowerCase().includes(q) ||
        (item.email && item.email.toLowerCase().includes(q)) ||
        (item.pagePath && item.pagePath.toLowerCase().includes(q)) ||
        (item.pageContext && item.pageContext.toLowerCase().includes(q))
      );
    });
  }, [items, filter, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
            <MessageSquareHeart className="w-5 h-5 text-[#2E6B6B]" />
            <span>Ziyaretçi Geri Bildirimleri</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Toplam {totalCount} kayıt · {unresolvedCount} incelenmemiş
          </p>
        </div>

        <button
          type="button"
          onClick={loadFeedback}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Yenile</span>
        </button>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-slate-200">
        <div className="flex items-center gap-1.5">
          {[
            { id: 'all' as const, label: `Tümü (${totalCount})` },
            { id: 'unresolved' as const, label: `Açık (${unresolvedCount})` },
            { id: 'reviewed' as const, label: `İncelendi (${Math.max(0, totalCount - unresolvedCount)})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                filter === tab.id
                  ? 'bg-[#2E6B6B] text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Mesaj, sayfa veya e-posta ara..."
            className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2E6B6B]/20 focus:border-[#2E6B6B]"
          />
        </div>
      </div>

      {/* List */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
          Geri bildirimler yükleniyor...
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2">
          <MessageSquareHeart className="w-8 h-8 text-slate-300 mx-auto" />
          <p className="text-sm font-semibold text-slate-700">Gösterilecek geri bildirim yok</p>
          <p className="text-xs text-slate-400">
            Ziyaretçiler form üzerinden düşüncelerini paylaştıkça burada görünecek.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredItems.map((item) => {
            const isReviewed = item.status === 'reviewed';
            const dateStr = new Date(item.createdAt).toLocaleString('tr-TR', {
              dateStyle: 'medium',
              timeStyle: 'short',
            });

            return (
              <div
                key={item.id}
                className={`rounded-2xl border p-4 sm:p-5 transition-colors ${
                  isReviewed
                    ? 'bg-slate-50/70 border-slate-200/80'
                    : 'bg-white border-slate-200 shadow-xs'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-bold text-[11px] ${
                        isReviewed
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-amber-50 text-amber-800 border border-amber-200'
                      }`}
                    >
                      {isReviewed ? (
                        <>
                          <CheckCircle2 className="w-3 h-3" />
                          <span>İncelendi</span>
                        </>
                      ) : (
                        <>
                          <Clock className="w-3 h-3" />
                          <span>Açık</span>
                        </>
                      )}
                    </span>

                    <span className="text-slate-400">{dateStr}</span>

                    {(item.pageContext || item.pagePath) && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium">
                        <span>{item.pageContext || item.pagePath}</span>
                        {item.pagePath && item.pagePath.startsWith('/') && (
                          <a
                            href={item.pagePath}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-slate-400 hover:text-[#2E6B6B]"
                            title={item.pagePath}
                          >
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => handleToggleStatus(item)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors disabled:opacity-50 ${
                        isReviewed
                          ? 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                          : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                      }`}
                    >
                      {isReviewed ? 'Tekrar Aç' : 'İncelendi İşaretle'}
                    </button>

                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => handleDelete(item)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
                      title="Geri bildirimi sil"
                      aria-label="Geri bildirimi sil"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Safe escaped text rendering */}
                <p className="text-sm text-slate-800 whitespace-pre-wrap break-words leading-relaxed line-clamp-4">
                  {item.message}
                </p>

                {(item.message.length > 240 || item.message.split('\n').length > 4) && (
                  <button
                    type="button"
                    onClick={() => setSelectedItem(item)}
                    className="mt-2 text-xs font-bold text-[#2E6B6B] hover:underline"
                  >
                    Tamamını Oku →
                  </button>
                )}

                <div className="mt-3 pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                  {item.email ? (
                    <div className="flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-slate-400" />
                      <a
                        href={`mailto:${item.email}`}
                        className="font-medium text-[#2E6B6B] hover:underline"
                      >
                        {item.email}
                      </a>
                    </div>
                  ) : (
                    <span className="text-[11px] text-slate-400">Anonim gönderim</span>
                  )}

                  <button
                    type="button"
                    onClick={() => setSelectedItem(item)}
                    className="text-[11px] font-semibold text-slate-500 hover:text-slate-800"
                  >
                    Detay Penceresini Aç
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Detail Modal for Long Messages */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedItem(null);
          }}
        >
          <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 p-6 max-h-[85vh] flex flex-col gap-4">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-bold text-[11px] ${
                      selectedItem.status === 'reviewed'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-amber-50 text-amber-800 border border-amber-200'
                    }`}
                  >
                    {selectedItem.status === 'reviewed' ? 'İncelendi' : 'Açık'}
                  </span>
                  <span className="text-slate-500">
                    {new Date(selectedItem.createdAt).toLocaleString('tr-TR', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </span>
                </div>
                <p className="text-xs text-slate-600">
                  Kaynak:{' '}
                  <strong className="text-slate-800">
                    {selectedItem.pageContext || selectedItem.pagePath || 'Genel Site'}
                  </strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                aria-label="Kapat"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-y-auto pr-1 text-sm text-slate-800 whitespace-pre-wrap break-words leading-relaxed">
              {selectedItem.message}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
              {selectedItem.email ? (
                <a
                  href={`mailto:${selectedItem.email}`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2E6B6B] hover:underline"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>{selectedItem.email}</span>
                </a>
              ) : (
                <span className="text-xs text-slate-400">E-posta bırakılmadı</span>
              )}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={busyId === selectedItem.id}
                  onClick={() => handleToggleStatus(selectedItem)}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 hover:bg-slate-50"
                >
                  {selectedItem.status === 'reviewed' ? 'Tekrar Aç' : 'İncelendi İşaretle'}
                </button>
                <button
                  type="button"
                  disabled={busyId === selectedItem.id}
                  onClick={() => handleDelete(selectedItem)}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold text-red-600 border border-red-200 hover:bg-red-50"
                >
                  Sil
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
