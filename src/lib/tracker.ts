export interface AccessLog {
  id: string;
  timestamp: string;
  username: string;
  fullName: string;
  event: "login" | "watch" | "blocked_attempt";
  ip: string;
  deviceType: string;
  os: string;
  browser: string;
  screen?: string;
  timezone?: string;
  userAgent: string;
  suspicious: boolean;
  suspiciousReason?: string;
}

const REDIS_KEY = "portal:access_logs";
const MAX_LOGS = 500;

const globalForLogs = globalThis as unknown as {
  __portalAccessLogs?: AccessLog[];
};

if (!globalForLogs.__portalAccessLogs) {
  globalForLogs.__portalAccessLogs = [];
}

function getRedisConfig(): { url: string; token: string } | null {
  const url =
    process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  if (!url || !token) return null;
  return { url: url.replace(/\/$/, ""), token };
}

async function redisCommand(args: (string | number)[]): Promise<unknown> {
  const cfg = getRedisConfig();
  if (!cfg) return null;

  const res = await fetch(cfg.url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(args),
    cache: "no-store",
  });

  if (!res.ok) return null;
  const data = (await res.json()) as { result?: unknown };
  return data.result ?? null;
}

export function parseUserAgent(ua: string): {
  deviceType: string;
  os: string;
  browser: string;
} {
  const lower = ua.toLowerCase();

  let deviceType = "Masaüstü";
  if (/ipad|tablet|playbook|silk/i.test(ua)) {
    deviceType = "Tablet";
  } else if (/mobile|iphone|ipod|android.*mobile|windows phone/i.test(ua)) {
    deviceType = "Mobil";
  }

  let os = "Bilinmiyor";
  if (lower.includes("windows")) os = "Windows";
  else if (lower.includes("mac os") || lower.includes("macintosh")) os = "macOS";
  else if (lower.includes("iphone") || lower.includes("ipad")) os = "iOS";
  else if (lower.includes("android")) os = "Android";
  else if (lower.includes("linux")) os = "Linux";

  let browser = "Bilinmiyor";
  if (lower.includes("edg/")) browser = "Edge";
  else if (lower.includes("opr/") || lower.includes("opera")) browser = "Opera";
  else if (lower.includes("chrome/") && !lower.includes("edg/")) browser = "Chrome";
  else if (lower.includes("safari/") && !lower.includes("chrome/")) browser = "Safari";
  else if (lower.includes("firefox/")) browser = "Firefox";

  return { deviceType, os, browser };
}

export function getClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return headers.get("x-real-ip") || "127.0.0.1";
}

export async function getAccessLogs(): Promise<AccessLog[]> {
  const cfg = getRedisConfig();
  if (cfg) {
    try {
      const rawList = await redisCommand(["LRANGE", REDIS_KEY, 0, MAX_LOGS - 1]);
      if (Array.isArray(rawList)) {
        return rawList
          .map((item) => {
            try {
              return JSON.parse(String(item)) as AccessLog;
            } catch {
              return null;
            }
          })
          .filter((item): item is AccessLog => item !== null);
      }
    } catch {
      // Redis erişilemezse bellek yedeğine düş
    }
  }
  return globalForLogs.__portalAccessLogs || [];
}

export async function recordAccessLog(
  entry: Omit<AccessLog, "id" | "timestamp" | "suspicious" | "suspiciousReason">
): Promise<AccessLog> {
  const logs = await getAccessLogs();

  // Aynı kullanıcı için farklı IP veya farklı cihaz/tarayıcı kontrolü
  const previousUserLogs = logs.filter((l) => l.username === entry.username);
  const seenIps = new Set(previousUserLogs.map((l) => l.ip));
  const seenDevices = new Set(
    previousUserLogs.map((l) => `${l.deviceType}-${l.os}-${l.browser}`)
  );

  let suspicious = false;
  const reasons: string[] = [];

  if (seenIps.size > 0 && !seenIps.has(entry.ip)) {
    suspicious = true;
    reasons.push("Farklı IP adresi");
  }
  const currentDeviceKey = `${entry.deviceType}-${entry.os}-${entry.browser}`;
  if (seenDevices.size > 0 && !seenDevices.has(currentDeviceKey)) {
    suspicious = true;
    reasons.push("Farklı cihaz/tarayıcı");
  }

  const fullLog: AccessLog = {
    ...entry,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
    suspicious,
    suspiciousReason: reasons.length > 0 ? reasons.join(" + ") : undefined,
  };

  // Kalıcı Redis kaydı
  const cfg = getRedisConfig();
  if (cfg) {
    try {
      await redisCommand(["LPUSH", REDIS_KEY, JSON.stringify(fullLog)]);
      await redisCommand(["LTRIM", REDIS_KEY, 0, MAX_LOGS - 1]);
    } catch {
      // Redis hatası durumunda bellek içi yedek çalışmaya devam eder
    }
  }

  const memLogs = globalForLogs.__portalAccessLogs!;
  memLogs.unshift(fullLog);
  if (memLogs.length > MAX_LOGS) {
    memLogs.length = MAX_LOGS;
  }

  // Vercel Function Logs için yapılandırılmış çıktı
  console.info("[PORTAL_ACCESS_LOG]", JSON.stringify(fullLog));

  // İsteğe bağlı webhook bildirimi (Discord / Slack / n8n)
  const webhookUrl = process.env.LOG_WEBHOOK_URL;
  if (webhookUrl && webhookUrl.startsWith("http")) {
    try {
      const alertPrefix = fullLog.suspicious
        ? `⚠️ ŞÜPHELİ ERİŞİM (${fullLog.suspiciousReason})`
        : "📹 Yeni Portal Erişimi";
      await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: `${alertPrefix}\nKullanıcı: ${fullLog.fullName} (${fullLog.username})\nOlay: ${fullLog.event}\nIP: ${fullLog.ip}\nCihaz: ${fullLog.deviceType} / ${fullLog.os} / ${fullLog.browser}\nZaman: ${fullLog.timestamp}`,
        }),
      });
    } catch {
      // Webhook hatası ana akışı bozmamalı
    }
  }

  return fullLog;
}
