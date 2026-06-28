import { Outlet } from "react-router";

import { BottomNavigation } from "./bottom-navigation";
import { Header } from "./header";
import { Sidebar } from "./sidebar";

export const AppShell = () => (
  <div className="min-h-screen bg-background text-foreground">
    <a
      className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground"
      href="#main-content"
    >
      Skip to content
    </a>
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header />
        <main
          className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 pb-24 sm:px-6 lg:px-8 lg:pb-8"
          id="main-content"
          tabIndex={-1}
        >
          <Outlet />
        </main>
      </div>
    </div>
    <BottomNavigation />
  </div>
);
