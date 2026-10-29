import { ProfileProvider } from "@/components/contexts/profile-context";
import { ProfileContent } from "@/components/drive/profile-content";
import { Sidebar } from "@/components/drive/sidebar";
import { TopBar } from "@/components/drive/top-bar";

export default function ProfilePage() {
  return (
    <ProfileProvider>
      <main className="min-h-screen bg-[#f7f8f3] text-[#202b25]">
        <div className="flex min-h-screen">
          <Sidebar />
          <section className="min-w-0 flex-1 pb-[calc(4rem+env(safe-area-inset-bottom))] sm:pb-0">
            <TopBar />
            <ProfileContent />
          </section>
        </div>
      </main>
    </ProfileProvider>
  );
}
