import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/auth";
import { getAccessLogs } from "@/lib/tracker";
import { AdminClient } from "@/components/AdminClient";
import { LegalFooter } from "@/components/LegalFooter";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getServerSession();
  if (!session || session.role !== "admin") {
    redirect("/");
  }

  const logs = await getAccessLogs();

  return (
    <div className="flex min-h-screen flex-col">
      <AdminClient initialLogs={logs} />
      <LegalFooter />
    </div>
  );
}
