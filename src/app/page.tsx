import { getServerSession } from "@/lib/auth";
import { getStudents, getVideos } from "@/lib/config";
import { LoginForm } from "@/components/LoginForm";
import { PortalClient } from "@/components/PortalClient";
import { LegalFooter } from "@/components/LegalFooter";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const session = await getServerSession();

  if (!session) {
    return (
      <div className="flex min-h-screen flex-col">
        <main className="flex flex-1 items-center justify-center px-4 py-12">
          <LoginForm />
        </main>
        <LegalFooter />
      </div>
    );
  }

  const allVideos = getVideos();
  let allowedVideos = allVideos;

  if (session.role === "student") {
    const students = getStudents();
    const currentStudent = students.find(
      (s) => s.username === session.username
    );
    const allowedIds = new Set(currentStudent?.videos || []);
    allowedVideos = allVideos.filter((v) => allowedIds.has(v.id));
  }

  return (
    <div className="flex min-h-screen flex-col">
      <PortalClient
        fullName={session.fullName}
        username={session.username}
        role={session.role}
        videos={allowedVideos}
      />
      <LegalFooter />
    </div>
  );
}
