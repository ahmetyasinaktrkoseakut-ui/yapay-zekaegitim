export interface Student {
  username: string;
  password: string;
  fullName: string;
  videos: string[];
}

export interface VideoItem {
  id: string;
  title: string;
  duration: string;
  type: "drive" | "hls" | "mp4";
  source: string;
  description?: string;
  infographic?: string;
  infographicTitle?: string;
}

const DEFAULT_STUDENTS: Student[] = [
  {
    username: "ogrenci1",
    password: "sifre123",
    fullName: "Öğrenci 1",
    videos: ["1", "2"],
  },
];

const DEFAULT_VIDEOS: VideoItem[] = [
  {
    id: "1",
    title: "1. Eğitim: Yapay Zekaya Giriş",
    duration: "1 sa 35 dk",
    type: "drive",
    source: "1QxxPmbm9Gu1YDQPlQ_7T2_wTxbMfQaiE",
    description: "Birebir yapay zeka eğitimi birinci ders kaydı.",
    infographic: "/images/ders-1-gorsel-egitim.jpg",
    infographicTitle: "Görsel Eğitim: Yapay Zekâ ile Yazılım Geliştirme Araçları",
  },
  {
    id: "2",
    title: "2. Eğitim: Uygulama Yapmaya Giriş",
    duration: "",
    type: "drive",
    source: "1PYoUzUXnuEZPy8_1BSACwK_3HatcsVEo",
    description: "Birebir yapay zeka eğitimi ikinci ders kaydı.",
  },
];

function safeParseJson<T>(raw: string | undefined, fallback: T): T {
  if (!raw || !raw.trim()) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function getStudents(): Student[] {
  return safeParseJson<Student[]>(process.env.STUDENTS_JSON, DEFAULT_STUDENTS);
}

export function getVideos(): VideoItem[] {
  return safeParseJson<VideoItem[]>(process.env.VIDEOS_JSON, DEFAULT_VIDEOS);
}

export function getAdminCredentials() {
  return {
    username: process.env.ADMIN_USER || "admin",
    password: process.env.ADMIN_PASS || "admin123",
  };
}

export function getAuthSecret(): string {
  return (
    process.env.AUTH_SECRET ||
    "dev-only-secret-change-this-in-vercel-env-variables"
  );
}
