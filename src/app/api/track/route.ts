import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";
import { getClientIp, parseUserAgent, recordAccessLog } from "@/lib/tracker";

export async function POST(request: NextRequest) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const event =
      body.event === "blocked_attempt" ? "blocked_attempt" : "watch";
    const screen = body.screen ? String(body.screen).slice(0, 32) : undefined;
    const timezone = body.timezone
      ? String(body.timezone).slice(0, 64)
      : undefined;

    const ua = request.headers.get("user-agent") || "Bilinmiyor";
    const ip = getClientIp(request.headers);
    const parsedUa = parseUserAgent(ua);

    if (session.role === "student") {
      await recordAccessLog({
        username: session.username,
        fullName: session.fullName,
        event,
        ip,
        deviceType: parsedUa.deviceType,
        os: parsedUa.os,
        browser: parsedUa.browser,
        screen,
        timezone,
        userAgent: ua,
      });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
