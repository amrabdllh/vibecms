import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import Sidebar from "@/components/sidebar";
import Header from "@/components/header";
import SessionProviderWrapper from "@/components/session-provider";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session) redirect("/login");

  return (
    <SessionProviderWrapper>
      <div className="flex h-screen bg-gray-50 text-gray-900 transition-colors dark:bg-gray-950 dark:text-gray-100">
        <Sidebar userRole={session.user.role} />
        <div className="flex-1 flex flex-col overflow-hidden">
          <Header
            userName={session.user?.name || "User"}
            userRole={session.user.role}
          />
          <main className="flex-1 overflow-y-auto p-6">
            {children}
          </main>
        </div>
      </div>
    </SessionProviderWrapper>
  );
}
