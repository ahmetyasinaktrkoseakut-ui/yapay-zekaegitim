"use client";

import { useEffect, useRef, useState } from "react";
import Hls from "hls.js";
import type { VideoItem } from "@/lib/config";
import { AlertCircle } from "lucide-react";

interface VideoPlayerProps {
  video: VideoItem;
  studentName: string;
  username: string;
}

const WATERMARK_POSITIONS = [
  "top-4 left-4",
  "top-4 right-16",
  "bottom-14 left-4",
  "bottom-14 right-4",
];

export function VideoPlayer({
  video,
  studentName,
  username,
}: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [wmIndex, setWmIndex] = useState(0);
  const trackedWatchRef = useRef<string | null>(null);

  // İzleme olayını sunucuya bildir
  useEffect(() => {
    if (trackedWatchRef.current === video.id) return;
    trackedWatchRef.current = video.id;

    fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event: "watch",
        screen: `${window.screen.width}x${window.screen.height}`,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      }),
    }).catch(() => {});
  }, [video.id]);

  // Hareketli filigran
  useEffect(() => {
    const timer = setInterval(() => {
      setWmIndex((prev) => (prev + 1) % WATERMARK_POSITIONS.length);
    }, 8000);
    return () => clearInterval(timer);
  }, []);

  // Sağ tık ve kısayol engelleme + şüpheli girişim kaydı
  useEffect(() => {
    const logBlocked = () => {
      fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ event: "blocked_attempt" }),
      }).catch(() => {});
    };

    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      logBlocked();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (
        e.key === "F12" ||
        (e.ctrlKey && e.shiftKey && (key === "i" || key === "j" || key === "c")) ||
        (e.ctrlKey && (key === "s" || key === "u"))
      ) {
        e.preventDefault();
        logBlocked();
      }
    };

    document.addEventListener("contextmenu", handleContextMenu);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("contextmenu", handleContextMenu);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  // HLS oynatıcı kurulumu
  useEffect(() => {
    if (video.type !== "hls" || !video.source || !videoRef.current) return;

    const el = videoRef.current;
    if (el.canPlayType("application/vnd.apple.mpegurl")) {
      el.src = video.source;
      return;
    }

    if (Hls.isSupported()) {
      const hls = new Hls({
        enableWorker: true,
      });
      hls.loadSource(video.source);
      hls.attachMedia(el);
      return () => {
        hls.destroy();
      };
    }
  }, [video.type, video.source]);

  if (!video.source) {
    return (
      <div className="flex aspect-video w-full flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-100 p-6 text-center">
        <AlertCircle className="mb-2 h-8 w-8 text-blue-900" />
        <p className="text-sm font-semibold text-slate-900">
          Video kaynağı henüz tanımlanmadı
        </p>
        <p className="mt-1 max-w-md text-xs text-slate-600">
          Vercel Environment Variables içindeki{" "}
          <code className="rounded bg-slate-200 px-1 py-0.5 font-mono">
            VIDEOS_JSON
          </code>{" "}
          alanına Google Drive Video ID veya HLS linki ekleyin.
        </p>
      </div>
    );
  }

  return (
    <div
      className="relative aspect-video w-full select-none overflow-hidden rounded-xl border border-slate-200 bg-slate-950 shadow-sm"
      onContextMenu={(e) => e.preventDefault()}
    >
      {video.type === "drive" ? (
        <>
          <iframe
            src={`https://drive.google.com/file/d/${video.source}/preview`}
            className="h-full w-full border-0"
            allow="autoplay; fullscreen"
            allowFullScreen
            sandbox="allow-scripts allow-same-origin allow-presentation"
            title={video.title}
          />
          {/* Drive sağ üstteki "Yeni pencerede aç" ikonunu tıklanamaz yapar */}
          <div
            className="absolute right-0 top-0 z-10 h-14 w-16 bg-transparent"
            onContextMenu={(e) => e.preventDefault()}
            title="Korumalı içerik"
          />
        </>
      ) : (
        <video
          ref={videoRef}
          src={video.type === "mp4" ? video.source : undefined}
          controls
          controlsList="nodownload noplaybackrate"
          disablePictureInPicture
          playsInline
          onContextMenu={(e) => e.preventDefault()}
          className="h-full w-full"
        />
      )}

      {/* Dinamik hareketli öğrenci filigranı */}
      <div
        className={`pointer-events-none absolute z-20 rounded bg-slate-900/55 px-2.5 py-1 text-[11px] font-medium tracking-wide text-white/75 transition-all duration-700 ${WATERMARK_POSITIONS[wmIndex]}`}
      >
        {studentName} • {username} • Özel Ders Kaydı
      </div>
    </div>
  );
}
