import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";
import { getAccessLogs } from "@/lib/tracker";

export async function GET() {
  const session = await getServerSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Yetkisiz erişim" }, { status: 403 });
  }

  return NextResponse.json({ logs: await getAccessLogs() });
}
