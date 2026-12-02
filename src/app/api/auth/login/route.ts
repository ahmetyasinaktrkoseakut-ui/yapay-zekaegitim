import { NextRequest, NextResponse } from "next/server";
import { getAdminCredentials, getStudents } from "@/lib/config";
import {
  hashUserAgent,
  SESSION_COOKIE_NAME,
  signSession,
} from "@/lib/auth";
import { getClientIp, parseUserAgent, recordAccessLog } from "@/lib/tracker";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const username = String(body.username || "").trim();
    const password = String(body.password || "");
    const screen = body.screen ? String(body.screen).slice(0, 32) : undefined;
    const timezone = body.timezone
      ? String(body.timezone).slice(0, 64)
      : undefined;

    if (!username || !password) {
      return NextResponse.json(
        { error: "Kullanıcı adı ve şifre zorunludur." },
        { status: 400 }
      );
    }

    const ua = request.headers.get("user-agent") || "Bilinmiyor";
    const ip = getClientIp(request.headers);
    const parsedUa = parseUserAgent(ua);
    const admin = getAdminCredentials();

    let role: "student" | "admin" | null = null;
    let fullName = "";

    if (username === admin.username && password === admin.password) {
      role = "admin";
      fullName = "Ahmet Yasin Aktürk (Yönetici)";
    } else {
      const students = getStudents();
      const matched = students.find(
        (s) => s.username === username && s.password === password
      );
      if (matched) {
        role = "student";
        fullName = matched.fullName || matched.username;
      }
    }

    if (!role) {
      return NextResponse.json(
        { error: "Kullanıcı adı veya şifre hatalı." },
        { status: 401 }
      );
    }

    if (role === "student") {
      await recordAccessLog({
        username,
        fullName,
        event: "login",
        ip,
        deviceType: parsedUa.deviceType,
        os: parsedUa.os,
        browser: parsedUa.browser,
        screen,
        timezone,
        userAgent: ua,
      });
    }

    const token = signSession({
      username,
      fullName,
      role,
      exp: Date.now() + 1000 * 60 * 60 * 12, // 12 saat
      uaHash: hashUserAgent(ua),
    });

    const response = NextResponse.json({ ok: true, role, fullName });
    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 12,
    });

    return response;
  } catch {
    return NextResponse.json(
      { error: "Giriş işlemi sırasında bir hata oluştu." },
      { status: 500 }
    );
  }
}
