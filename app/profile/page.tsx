import { ProfileContent } from "@/components/drive/profile-content";
import { Sidebar } from "@/components/drive/sidebar";
import { TopBar } from "@/components/drive/top-bar";

export default function ProfilePage() {
  return (
    <main className="min-h-screen bg-[#f7f8f3] text-[#202b25]">
      <div className="flex min-h-screen">
        <Sidebar />
        <section className="min-w-0 flex-1">
          <TopBar />
          <ProfileContent />
        </section>
      </div>
    </main>
  );
}
