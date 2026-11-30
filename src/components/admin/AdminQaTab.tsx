'use client';

import React, { useState } from 'react';
import {
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  Info,
  Play,
  Copy,
  Check,
  Loader2,
} from 'lucide-react';

interface QaIssue {
  severity: 'critical' | 'warning' | 'info';
  category: 'asset' | 'metadata' | 'color' | 'taxonomy' | 'audio';
  slug: string;
  title: string;
  message: string;
}

interface QaResponse {
  checkedAt: string;
  summary: {
    totalWorksheets: number;
    healthScore: number;
    criticalCount: number;
    warningCount: number;
    infoCount: number;
    audioReady: number;
    audioTotal: number;
  };
  issues: QaIssue[];
  markdownReport: string;
}

export function AdminQaTab() {
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<QaResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'critical' | 'warning' | 'info'>('all');
  const [copied, setCopied] = useState(false);

  const runAudit = async () => {
    setRunning(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/qa', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Denetim başarısız.');
      setResult(data as QaResponse);
    } catch (err) {
      setError((err as Error).message || 'Denetim çalıştırılamadı.');
    } finally {
      setRunning(false);
    }
  };

  const copyForBot = async () => {
    if (!result?.markdownReport) return;
    await navigator.clipboard.writeText(result.markdownReport);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const filteredIssues = (result?.issues ?? []).filter((i) =>
    filter === 'all' ? true : i.severity === filter
  );

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
              <ShieldAlert className="w-4 h-4" />
            </div>
            <h2 className="text-lg font-extrabold text-slate-900 font-heading">
              İstek Üzerine Site &amp; Bot QA Denetçisi
            </h2>
          </div>
          <p className="text-xs text-slate-500 leading-relaxed">
            Sadece sen &ldquo;Siteyi Denetle&rdquo; dediğinde çalışır: tüm PDF/görsel linklerini (yerel &amp; R2 CDN), renkli varyantları, eksik SEO adımlarını, boş konuları ve ses kütüphanesini tarayıp bota verebileceğin hazır rapor üretir.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {result && (
            <button
              type="button"
              onClick={copyForBot}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Bot Raporu Kopyalandı' : 'Bot İçin Raporu Kopyala'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={runAudit}
            disabled={running}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2E6B6B] hover:bg-[#225151] text-white text-xs font-bold shadow-xs transition-colors disabled:opacity-60 cursor-pointer"
          >
            {running ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
            <span>{running ? 'Denetleniyor...' : result ? 'Yeniden Denetle' : 'Siteyi Denetle'}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
          {error}
        </div>
      )}

      {!result && !running && (
        <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-12 text-center space-y-2">
          <p className="text-sm font-bold text-slate-700">
            Henüz denetim başlatılmadı.
          </p>
          <p className="text-xs text-slate-500">
            &ldquo;Siteyi Denetle&rdquo; butonuna bastığında tüm çalışma kağıtları, R2 dosyaları, boş temalar ve ses kapsamı taranır.
          </p>
        </div>
      )}

      {result && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-1">
              <span className="text-[11px] font-bold text-slate-500 uppercase">Sağlık Skoru</span>
              <p className={`text-2xl font-extrabold tabular-nums ${result.summary.healthScore >= 85 ? 'text-emerald-700' : result.summary.healthScore >= 60 ? 'text-amber-600' : 'text-rose-600'}`}>
                %{result.summary.healthScore}
              </p>
              <span className="text-[11px] text-slate-400">{result.summary.totalWorksheets} çalışma kağıdı</span>
            </div>
            <div className="bg-white border border-rose-200 rounded-2xl p-4 space-y-1">
              <span className="text-[11px] font-bold text-rose-600 uppercase">Kritik (404/Eksik)</span>
              <p className="text-2xl font-extrabold text-rose-700 tabular-nums">{result.summary.criticalCount}</p>
              <span className="text-[11px] text-slate-400">Hemen düzeltilmeli</span>
            </div>
            <div className="bg-white border border-amber-200 rounded-2xl p-4 space-y-1">
              <span className="text-[11px] font-bold text-amber-700 uppercase">Uyarı (SEO/Boş)</span>
              <p className="text-2xl font-extrabold text-amber-700 tabular-nums">{result.summary.warningCount}</p>
              <span className="text-[11px] text-slate-400">Steps / Vocab / Konu</span>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-1">
              <span className="text-[11px] font-bold text-slate-500 uppercase">Bilgi / Fırsat</span>
              <p className="text-2xl font-extrabold text-slate-800 tabular-nums">{result.summary.infoCount}</p>
              <span className="text-[11px] text-slate-400">Pin / Renkli / Ay</span>
            </div>
            <div className="bg-white border border-[#d0e3e3] rounded-2xl p-4 space-y-1">
              <span className="text-[11px] font-bold text-[#2E6B6B] uppercase">Ses Kapsamı</span>
              <p className="text-2xl font-extrabold text-[#2E6B6B] tabular-nums">
                {result.summary.audioReady}/{result.summary.audioTotal}
              </p>
              <span className="text-[11px] text-slate-400">R2 CDN sesleri</span>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'all', label: `Tümü (${result.issues.length})` },
                    { id: 'critical', label: `Kritik (${result.summary.criticalCount})` },
                    { id: 'warning', label: `Uyarı (${result.summary.warningCount})` },
                    { id: 'info', label: `Bilgi (${result.summary.infoCount})` },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFilter(f.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      filter === f.id
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <span className="text-[11px] text-slate-400">
                Son tarama: {new Date(result.checkedAt).toLocaleTimeString('tr-TR')}
              </span>
            </div>

            {filteredIssues.length === 0 ? (
              <div className="py-8 flex items-center justify-center gap-2 text-sm font-bold text-emerald-700">
                <CheckCircle2 className="w-5 h-5" />
                <span>Bu kategoride hiç sorun bulunamadı!</span>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 max-h-[460px] overflow-y-auto">
                {filteredIssues.map((issue, idx) => (
                  <div key={`${issue.slug}-${idx}`} className="py-3 flex items-start gap-3 text-xs">
                    {issue.severity === 'critical' ? (
                      <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    ) : issue.severity === 'warning' ? (
                      <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    ) : (
                      <Info className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-slate-900">{issue.title}</span>
                        <span className="px-1.5 py-0.5 rounded bg-slate-100 text-[10px] font-mono text-slate-600">
                          {issue.slug}
                        </span>
                      </div>
                      <p className="text-slate-600">{issue.message}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
