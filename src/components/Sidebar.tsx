import { memo, useMemo, useEffect } from "react";
import { useProjectStore } from "../stores/projectStore";

interface SidebarProps {
  selectedTechs: string[];
  onToggleTech: (tech: string) => void;
  onClearAll: () => void;
  mobileOpen: boolean;
  onMobileClose: () => void;
}

export default memo(function Sidebar({
  selectedTechs,
  onToggleTech,
  onClearAll,
  mobileOpen,
  onMobileClose,
}: SidebarProps) {
  const projects = useProjectStore((s) => s.projects);

  const techEntries = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of projects) {
      for (const tech of p.techStack) {
        counts[tech] = (counts[tech] || 0) + 1;
      }
    }
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .map(([name, count]) => ({ name, count }));
  }, [projects]);

  // Lock body scroll when mobile sheet is open
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = "";
      };
    }
  }, [mobileOpen]);

  // Close on Escape
  useEffect(() => {
    if (!mobileOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onMobileClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [mobileOpen, onMobileClose]);

  const filterContent = (
    <div className="px-3 pb-4">
      {/* Active filter badges */}
      {selectedTechs.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-1.5" role="list" aria-label="Active filters">
          {selectedTechs.map((tech) => (
            <button
              key={tech}
              role="listitem"
              onClick={() => onToggleTech(tech)}
              className="animate-tag-pop inline-flex items-center gap-1 rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700 hover:bg-blue-200 dark:bg-blue-900/40 dark:text-blue-300 dark:hover:bg-blue-900/60"
            >
              {tech}
              <span aria-hidden="true">&times;</span>
              <span className="sr-only">Remove {tech} filter</span>
            </button>
          ))}
          <button
            onClick={onClearAll}
            className="rounded-full px-2 py-0.5 text-xs font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
          >
            Clear All
          </button>
        </div>
      )}

      {techEntries.length === 0 ? (
        <p className="px-3 py-2 text-xs text-gray-400 dark:text-gray-500">
          Add projects with tech stacks to see filters.
        </p>
      ) : (
        <ul className="space-y-1" role="listbox" aria-label="Technology filters" aria-multiselectable="true">
          {techEntries.map(({ name, count }) => (
            <li key={name} role="option" aria-selected={selectedTechs.includes(name)}>
              <button
                onClick={() => onToggleTech(name)}
                className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm transition-colors ${
                  selectedTechs.includes(name)
                    ? "bg-blue-100 font-medium text-blue-700 dark:bg-blue-900/40 dark:text-blue-300"
                    : "text-gray-700 hover:bg-gray-200 dark:text-gray-300 dark:hover:bg-gray-700"
                }`}
              >
                <span>{name}</span>
                <span
                  className={`text-xs ${
                    selectedTechs.includes(name)
                      ? "text-blue-500 dark:text-blue-400"
                      : "text-gray-400 dark:text-gray-500"
                  }`}
                >
                  {count}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );

  return (
    <>
      {/* ── Desktop / Tablet sidebar ──────── */}
      <aside
        className="hidden w-64 shrink-0 border-r border-gray-200 bg-gray-50 md:block dark:border-gray-700 dark:bg-gray-800/50"
        aria-label="Sidebar filters"
      >
        <div className="flex items-center gap-2 p-4">
          <h2 className="text-sm font-semibold text-gray-900 dark:text-white">
            Tech Filters
          </h2>
          {selectedTechs.length > 0 && (
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-600 px-1.5 text-xs font-medium text-white">
              {selectedTechs.length}
            </span>
          )}
        </div>
        {filterContent}
      </aside>

      {/* ── Mobile bottom sheet ───────────── */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[80] md:hidden" role="dialog" aria-modal="true" aria-label="Filter panel">
          {/* Backdrop */}
          <div
            className="animate-fade-in absolute inset-0 bg-black/40"
            onClick={onMobileClose}
          />
          {/* Sheet */}
          <div className="animate-slide-up-sheet absolute inset-x-0 bottom-0 max-h-[70vh] overflow-y-auto rounded-t-2xl bg-white pb-safe dark:bg-gray-800">
            {/* Handle */}
            <div className="sticky top-0 flex items-center justify-between bg-white/90 p-4 backdrop-blur dark:bg-gray-800/90">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-semibold text-gray-900 dark:text-white">
                  Tech Filters
                </h2>
                {selectedTechs.length > 0 && (
                  <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-600 px-1.5 text-xs font-medium text-white">
                    {selectedTechs.length}
                  </span>
                )}
              </div>
              <button
                onClick={onMobileClose}
                className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700"
                aria-label="Close filter panel"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            {filterContent}
          </div>
        </div>
      )}
    </>
  );
});
