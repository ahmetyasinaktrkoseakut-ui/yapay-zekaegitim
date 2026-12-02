"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { VideoItem } from "@/lib/config";
import { VideoPlayer } from "./VideoPlayer";
import {
  ArrowLeft,
  ChevronRight,
  Clock,
  ImageIcon,
  LogOut,
  Maximize2,
  PlayCircle,
  ShieldCheck,
  X,
} from "lucide-react";

interface PortalClientProps {
  fullName: string;
  username: string;
  role: "student" | "admin";
  videos: VideoItem[];
}

export function PortalClient({
  fullName,
  username,
  role,
  videos,
}: PortalClientProps) {
  const router = useRouter();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [zoomOpen, setZoomOpen] = useState(false);

  const activeVideo = selectedId
    ? videos.find((v) => v.id === selectedId) || null
    : null;

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.refresh();
  }

  return (
    <div className="flex flex-1 flex-col">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-3 py-3 sm:px-6 sm:py-3.5">
          <button
            type="button"
            onClick={() => setSelectedId(null)}
            className="flex min-w-0 items-center gap-2.5 text-left"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-900 text-white">
              <PlayCircle className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-slate-900">
                Özel Ders Portalı
              </p>
              <p className="truncate text-xs text-slate-500">{fullName}</p>
            </div>
          </button>

          <div className="flex shrink-0 items-center gap-2">
            {role === "admin" && (
              <Link
                href="/admin"
                className="flex min-h-[44px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100"
              >
                <ShieldCheck className="h-4 w-4 text-blue-900" />
                <span className="hidden xs:inline sm:inline">Takip Paneli</span>
              </Link>
            )}
            <button
              onClick={handleLogout}
              className="flex min-h-[44px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              <LogOut className="h-4 w-4" />
              <span>Çıkış</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-3 py-5 sm:px-6 sm:py-8">
        {!activeVideo ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                  Eğitim Başlıkları
                </h1>
                <p className="mt-1 text-sm text-slate-600">
                  İzlemek istediğiniz eğitimi seçin.
                </p>
              </div>
              <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                {videos.length} Ders
              </span>
            </div>

            {videos.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
                <p className="text-sm font-medium text-slate-700">
                  Hesabınıza henüz tanımlanmış bir eğitim videosu bulunmuyor.
                </p>
              </div>
            ) : (
              <div className="grid gap-3 sm:gap-4">
                {videos.map((v, index) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedId(v.id)}
                    className="group flex min-h-[72px] w-full items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 text-left shadow-sm transition-all duration-200 hover:border-blue-900/40 hover:shadow-md sm:p-5"
                  >
                    <div className="flex min-w-0 items-start gap-3.5">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-900/10 text-sm font-bold text-blue-900 transition-colors group-hover:bg-blue-900 group-hover:text-white">
                        {index + 1}
                      </div>
                      <div className="min-w-0">
                        <h2 className="text-base font-bold tracking-tight text-slate-900 sm:text-lg">
                          {v.title}
                        </h2>
                        {v.description && (
                          <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                            {v.description}
                          </p>
                        )}
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          {v.duration && (
                            <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                              <Clock className="h-3 w-3" />
                              {v.duration}
                            </span>
                          )}
                          {v.infographic && (
                            <span className="inline-flex items-center gap-1 rounded bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-900">
                              <ImageIcon className="h-3 w-3" />
                              Görsel Eğitim Dahil
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <ChevronRight className="h-5 w-5 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-blue-900" />
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50"
              >
                <ArrowLeft className="h-4 w-4" />
                Tüm Eğitimler
              </button>

              {activeVideo.duration && (
                <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                  <Clock className="h-3.5 w-3.5" />
                  {activeVideo.duration}
                </span>
              )}
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
              <h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                {activeVideo.title}
              </h1>
              {activeVideo.description && (
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {activeVideo.description}
                </p>
              )}
            </div>

            <VideoPlayer
              video={activeVideo}
              studentName={fullName}
              username={username}
            />

            {activeVideo.infographic && (
              <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-900/10 text-blue-900">
                      <ImageIcon className="h-4 w-4" />
                    </div>
                    <div>
                      <h2 className="text-sm font-bold text-slate-900 sm:text-base">
                        Görsel Eğitim
                      </h2>
                      {activeVideo.infographicTitle && (
                        <p className="text-xs text-slate-500">
                          {activeVideo.infographicTitle}
                        </p>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setZoomOpen(true)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100"
                  >
                    <Maximize2 className="h-3.5 w-3.5" />
                    Büyüt
                  </button>
                </div>

                <div
                  className="overflow-hidden rounded-lg border border-slate-200 bg-slate-50 select-none"
                  onContextMenu={(e) => e.preventDefault()}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={activeVideo.infographic}
                    alt={activeVideo.infographicTitle || "Görsel Eğitim"}
                    draggable={false}
                    onClick={() => setZoomOpen(true)}
                    className="h-auto w-full cursor-zoom-in object-contain"
                  />
                </div>
              </section>
            )}
          </div>
        )}
      </main>

      {zoomOpen && activeVideo?.infographic && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-3 sm:p-6"
          onClick={() => setZoomOpen(false)}
          onContextMenu={(e) => e.preventDefault()}
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            className="fixed right-4 top-4 z-50 flex h-11 w-11 items-center justify-center rounded-full bg-white text-slate-900 shadow-md hover:bg-slate-100"
            aria-label="Kapat"
          >
            <X className="h-5 w-5" />
          </button>
          <div
            className="max-h-[90vh] max-w-5xl overflow-auto rounded-xl bg-white p-2"
            onClick={(e) => e.stopPropagation()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activeVideo.infographic}
              alt={activeVideo.infographicTitle || "Görsel Eğitim"}
              draggable={false}
              className="h-auto w-full select-none"
            />
          </div>
        </div>
      )}
    </div>
  );
}
