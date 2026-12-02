"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { VideoItem } from "@/lib/config";
import { VideoPlayer } from "./VideoPlayer";
import { LogOut, PlayCircle, ShieldCheck, Clock } from "lucide-react";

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
  const [selectedId, setSelectedId] = useState(videos[0]?.id || "");
  const activeVideo = videos.find((v) => v.id === selectedId) || videos[0];

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.refresh();
  }

  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-900 text-white">
              <PlayCircle className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">
                Özel Ders Portalı
              </p>
              <p className="text-xs text-slate-500">Hoş geldiniz, {fullName}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {role === "admin" && (
              <Link
                href="/admin"
                className="flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100"
              >
                <ShieldCheck className="h-4 w-4 text-blue-900" />
                Takip Paneli
              </Link>
            )}
            <button
              onClick={handleLogout}
              className="flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              <LogOut className="h-4 w-4" />
              Çıkış
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {activeVideo ? (
          <div className="space-y-6">
            <VideoPlayer
              video={activeVideo}
              studentName={fullName}
              username={username}
            />

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                  {activeVideo.title}
                </h1>
                {activeVideo.duration && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                    <Clock className="h-3.5 w-3.5" />
                    {activeVideo.duration}
                  </span>
                )}
              </div>
              {activeVideo.description && (
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {activeVideo.description}
                </p>
              )}
            </div>

            {videos.length > 1 && (
              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <h2 className="mb-3 text-sm font-semibold text-slate-900">
                  Diğer Ders Kayıtları
                </h2>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {videos.map((v) => {
                    const isActive = v.id === activeVideo.id;
                    return (
                      <button
                        key={v.id}
                        onClick={() => setSelectedId(v.id)}
                        className={`flex min-h-[44px] items-center justify-between rounded-lg border px-4 py-3 text-left transition-colors ${
                          isActive
                            ? "border-blue-900 bg-blue-50/60 text-blue-950"
                            : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        <span className="text-sm font-medium">{v.title}</span>
                        <span className="text-xs text-slate-500">
                          {v.duration}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
            <p className="text-sm font-medium text-slate-700">
              Hesabınıza henüz tanımlanmış bir eğitim videosu bulunmuyor.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
