import { Suspense, useCallback, useState } from "react";
import { Outlet } from "react-router-dom";
import Header from "./Header";
import Sidebar from "./Sidebar";
import Footer from "./Footer";
import Toast from "./Toast";
import { useDashboardParams } from "../hooks/useDashboardParams";

export default function Layout() {
  const dashboardParams = useDashboardParams();
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const handleMobileClose = useCallback(() => setMobileFilterOpen(false), []);
  const handleMobileOpen = useCallback(() => setMobileFilterOpen(true), []);

  return (
    <div className="flex min-h-screen flex-col bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[999] focus:rounded-lg focus:bg-blue-600 focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        Skip to main content
      </a>

      <Header onFilterToggle={handleMobileOpen} filterCount={dashboardParams.techs.length} />
      <div className="flex flex-1">
        <Sidebar
          selectedTechs={dashboardParams.techs}
          onToggleTech={dashboardParams.toggleTech}
          onClearAll={() => dashboardParams.setTechs([])}
          mobileOpen={mobileFilterOpen}
          onMobileClose={handleMobileClose}
        />
        <main id="main-content" className="flex-1 overflow-auto p-4 sm:p-6" role="main">
          <Suspense
            fallback={
              <div className="flex items-center justify-center py-20">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
              </div>
            }
          >
            <div className="page-enter">
              <Outlet context={dashboardParams} />
            </div>
          </Suspense>
        </main>
      </div>
      <Footer />
      <Toast />
    </div>
  );
}
