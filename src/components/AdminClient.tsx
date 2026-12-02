"use client";

import { useState } from "react";
import Link from "next/link";
import type { AccessLog } from "@/lib/tracker";
import {
  AlertTriangle,
  ArrowLeft,
  Monitor,
  RefreshCw,
  ShieldCheck,
  Smartphone,
} from "lucide-react";

interface AdminClientProps {
  initialLogs: AccessLog[];
}

function formatEventLabel(event: AccessLog["event"]) {
  if (event === "login") return "Giriş";
  if (event === "watch") return "Video İzleme";
  return "Sağ Tık / Kısayol Denemesi";
}

export function AdminClient({ initialLogs }: AdminClientProps) {
  const [logs, setLogs] = useState<AccessLog[]>(initialLogs);
  const [loading, setLoading] = useState(false);

  async function refreshLogs() {
    setLoading(true);
    try {
      const res = await fetch("/api/logs");
      if (res.ok) {
        const data = await res.json();
        setLogs(data.logs || []);
      }
    } finally {
      setLoading(false);
    }
  }

  const suspiciousCount = logs.filter((l) => l.suspicious).length;

  return (
    <div className="mx-auto w-full max-w-5xl flex-1 px-3 py-5 sm:px-6 sm:py-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="flex min-h-[44px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
            Portala Dön
          </Link>
          <div>
            <h1 className="text-lg font-bold text-slate-900 sm:text-xl">
              Cihaz ve Erişim Takip Paneli
            </h1>
            <p className="text-xs text-slate-500">
              Öğrenci girişleri, IP adresleri ve çoklu cihaz uyarıları
            </p>
          </div>
        </div>

        <button
          onClick={refreshLogs}
          disabled={loading}
          className="flex min-h-[44px] items-center gap-1.5 rounded-lg bg-blue-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Yenile
        </button>
      </div>

      <div className="mb-5 grid gap-3 sm:grid-cols-3 sm:gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Toplam Kayıt</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{logs.length}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">
            Şüpheli / Farklı Cihaz
          </p>
          <p className="mt-1 text-2xl font-bold text-amber-700">
            {suspiciousCount}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Kalıcı Kayıt</p>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            Tüm loglar eşzamanlı olarak Vercel Function Logs ve isteğe bağlı
            Webhook&apos;a yazılır.
          </p>
        </div>
      </div>

      {logs.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 shadow-sm">
          Henüz kaydedilmiş bir öğrenci girişi yok.
        </div>
      ) : (
        <>
          {/* Mobil kart görünümü */}
          <div className="space-y-3 sm:hidden">
            {logs.map((log) => (
              <div
                key={log.id}
                className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {log.fullName}{" "}
                      <span className="font-normal text-slate-400">
                        ({log.username})
                      </span>
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {new Date(log.timestamp).toLocaleString("tr-TR")}
                    </p>
                  </div>
                  {log.suspicious ? (
                    <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-1 text-[11px] font-medium text-amber-800">
                      <AlertTriangle className="h-3 w-3" />
                      {log.suspiciousReason}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-1 text-[11px] font-medium text-emerald-800">
                      <ShieldCheck className="h-3 w-3" />
                      Normal
                    </span>
                  )}
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3 text-xs text-slate-600">
                  <div>
                    <span className="block text-[11px] text-slate-400">Olay</span>
                    {formatEventLabel(log.event)}
                  </div>
                  <div>
                    <span className="block text-[11px] text-slate-400">IP</span>
                    <span className="font-mono">{log.ip}</span>
                  </div>
                  <div className="col-span-2">
                    <span className="block text-[11px] text-slate-400">
                      Cihaz / Tarayıcı
                    </span>
                    <span className="inline-flex items-center gap-1">
                      {log.deviceType === "Mobil" ? (
                        <Smartphone className="h-3.5 w-3.5 text-slate-500" />
                      ) : (
                        <Monitor className="h-3.5 w-3.5 text-slate-500" />
                      )}
                      {log.deviceType} • {log.os} • {log.browser}
                      {log.screen ? ` (${log.screen})` : ""}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Masaüstü tablo görünümü */}
          <div className="hidden overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm sm:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Zaman</th>
                    <th className="px-4 py-3 font-semibold">Öğrenci</th>
                    <th className="px-4 py-3 font-semibold">Olay</th>
                    <th className="px-4 py-3 font-semibold">IP Adresi</th>
                    <th className="px-4 py-3 font-semibold">Cihaz / Tarayıcı</th>
                    <th className="px-4 py-3 font-semibold">Durum</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {logs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/70">
                      <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                        {new Date(log.timestamp).toLocaleString("tr-TR")}
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-900">
                        {log.fullName}{" "}
                        <span className="text-slate-400">({log.username})</span>
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {formatEventLabel(log.event)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-slate-700">
                        {log.ip}
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        <span className="inline-flex items-center gap-1.5">
                          {log.deviceType === "Mobil" ? (
                            <Smartphone className="h-3.5 w-3.5 text-slate-500" />
                          ) : (
                            <Monitor className="h-3.5 w-3.5 text-slate-500" />
                          )}
                          {log.deviceType} • {log.os} • {log.browser}
                          {log.screen ? ` (${log.screen})` : ""}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {log.suspicious ? (
                          <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-1 font-medium text-amber-800">
                            <AlertTriangle className="h-3.5 w-3.5" />
                            {log.suspiciousReason}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-1 font-medium text-emerald-800">
                            <ShieldCheck className="h-3.5 w-3.5" />
                            Normal
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
