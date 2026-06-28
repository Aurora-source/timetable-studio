import { Outlet } from "react-router";

import { BottomNavigation } from "./bottom-navigation";
import { Header } from "./header";
import { Sidebar } from "./sidebar";

export const AppShell = () => (
  <div className="min-h-screen bg-background text-foreground">
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header />
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 pb-24 sm:px-6 lg:px-8 lg:pb-8">
          <Outlet />
        </main>
      </div>
    </div>
    <BottomNavigation />
  </div>
);
