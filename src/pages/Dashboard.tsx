import { memo, useMemo, useState, useCallback } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { useProjectStore } from "../stores/projectStore";
import { useDebounce } from "../hooks/useDebounce";
import type { SortField, SortDir } from "../hooks/useDashboardParams";
import Highlight from "../components/Highlight";
import type { Project } from "../types";

type ViewMode = "grid" | "list";

interface OutletCtx {
  search: string;
  techs: string[];
  sortField: SortField;
  sortDir: SortDir;
  view: ViewMode;
  setSearch: (v: string) => void;
  setSortField: (v: SortField) => void;
  setSortDir: (v: SortDir) => void;
  setView: (v: ViewMode) => void;
}

const SORT_OPTIONS: { value: SortField; label: string }[] = [
  { value: "date", label: "Latest" },
  { value: "name", label: "Name" },
  { value: "stars", label: "Stars" },
];

function sortProjects(list: Project[], field: SortField, dir: SortDir): Project[] {
  const sorted = [...list].sort((a, b) => {
    switch (field) {
      case "name":
        return a.title.localeCompare(b.title, "ko");
      case "stars":
        return a.stars - b.stars;
      case "date":
      default:
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    }
  });
  return dir === "desc" ? sorted.reverse() : sorted;
}

function matchesSearch(project: Project, query: string): boolean {
  const q = query.toLowerCase();
  return (
    project.title.toLowerCase().includes(q) ||
    project.description.toLowerCase().includes(q) ||
    project.techStack.some((t) => t.toLowerCase().includes(q))
  );
}

/* ── Card ──────────────────────────────────── */

const ProjectCard = memo(function ProjectCard({
  project,
  query,
}: {
  project: Project;
  query: string;
}) {
  return (
    <Link
      to={`/projects/${project.id}`}
      className="group rounded-xl border border-gray-200 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-gray-700"
      aria-label={`View project: ${project.title}`}
    >
      {project.imageUrl && (
        <div className="aspect-video w-full overflow-hidden rounded-t-xl bg-gray-100 dark:bg-gray-800">
          <img
            src={project.imageUrl}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </div>
      )}
      <div className="p-5">
        <h2 className="mb-1 text-lg font-semibold transition-colors group-hover:text-blue-600 dark:group-hover:text-blue-400">
          <Highlight text={project.title} query={query} />
        </h2>
        <p className="mb-3 line-clamp-2 text-sm text-gray-600 dark:text-gray-400">
          <Highlight text={project.description || "No description"} query={query} />
        </p>
        {project.techStack.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-1.5">
            {project.techStack.map((tech) => (
              <span
                key={tech}
                className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-700 dark:bg-gray-800 dark:text-gray-300"
              >
                <Highlight text={tech} query={query} />
              </span>
            ))}
          </div>
        )}
        {project.languages.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-1.5">
            {project.languages.slice(0, 4).map((lang) => (
              <span
                key={lang}
                className="rounded-full bg-purple-100 px-2.5 py-0.5 text-xs font-medium text-purple-700 dark:bg-purple-900/30 dark:text-purple-300"
              >
                {lang}
              </span>
            ))}
          </div>
        )}
        <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
          <span className="inline-flex items-center gap-1">
            <svg className="h-3.5 w-3.5 text-yellow-500" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
            <span aria-label={`${project.stars} stars`}>{project.stars.toLocaleString()}</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
            </svg>
            <span aria-label={`${project.forks} forks`}>{project.forks.toLocaleString()}</span>
          </span>
        </div>
      </div>
    </Link>
  );
});

/* ── Row ───────────────────────────────────── */

const ProjectRow = memo(function ProjectRow({
  project,
  query,
}: {
  project: Project;
  query: string;
}) {
  return (
    <Link
      to={`/projects/${project.id}`}
      className="group flex items-center gap-4 rounded-lg border border-gray-200 p-4 transition-all duration-200 hover:shadow-md dark:border-gray-700"
      aria-label={`View project: ${project.title}`}
    >
      {project.imageUrl && (
        <img
          src={project.imageUrl}
          alt=""
          loading="lazy"
          className="h-16 w-24 shrink-0 rounded-lg object-cover"
        />
      )}
      <div className="min-w-0 flex-1">
        <h2 className="truncate font-semibold transition-colors group-hover:text-blue-600 dark:group-hover:text-blue-400">
          <Highlight text={project.title} query={query} />
        </h2>
        <p className="truncate text-sm text-gray-600 dark:text-gray-400">
          <Highlight text={project.description || "No description"} query={query} />
        </p>
      </div>
      <div className="hidden shrink-0 flex-wrap gap-1.5 sm:flex">
        {project.techStack.slice(0, 3).map((tech) => (
          <span
            key={tech}
            className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-700 dark:bg-gray-800 dark:text-gray-300"
          >
            <Highlight text={tech} query={query} />
          </span>
        ))}
      </div>
      <div className="flex shrink-0 gap-3 text-xs text-gray-500 dark:text-gray-400">
        <span className="inline-flex items-center gap-1">
          <svg className="h-3.5 w-3.5 text-yellow-500" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
          {project.stars.toLocaleString()}
        </span>
        <span className="inline-flex items-center gap-1">
          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
          </svg>
          {project.forks.toLocaleString()}
        </span>
      </div>
    </Link>
  );
});

/* ── Dashboard ─────────────────────────────── */

export default function Dashboard() {
  const ctx = useOutletContext<OutletCtx>();
  const projects = useProjectStore((s) => s.projects);

  const [searchInput, setSearchInput] = useState(ctx.search);
  const debouncedSearch = useDebounce(searchInput, 300);

  // Sync debounced search to URL
  const prevSearch = useMemo(() => ctx.search, [ctx.search]);
  if (debouncedSearch !== prevSearch) {
    ctx.setSearch(debouncedSearch);
  }

  const result = useMemo(() => {
    let list = projects;
    if (ctx.techs.length > 0) {
      list = list.filter((p) => ctx.techs.every((t) => p.techStack.includes(t)));
    }
    if (debouncedSearch.trim()) {
      list = list.filter((p) => matchesSearch(p, debouncedSearch));
    }
    return sortProjects(list, ctx.sortField, ctx.sortDir);
  }, [projects, ctx.techs, debouncedSearch, ctx.sortField, ctx.sortDir]);

  const toggleDir = useCallback(
    () => ctx.setSortDir(ctx.sortDir === "asc" ? "desc" : "asc"),
    [ctx],
  );

  const clearSearch = useCallback(() => {
    setSearchInput("");
    ctx.setSearch("");
  }, [ctx]);

  return (
    <div>
      {/* ── Toolbar ──────────────────── */}
      <div className="mb-6 space-y-3">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Projects</h1>
          <Link
            to="/projects/new"
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
          >
            + New Project
          </Link>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          {/* Search */}
          <div className="relative min-w-0 flex-1" role="search">
            <svg
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search projects..."
              aria-label="Search projects"
              className="w-full rounded-lg border border-gray-300 py-2 pl-10 pr-8 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-800"
            />
            {searchInput && (
              <button
                onClick={clearSearch}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                aria-label="Clear search"
              >
                &times;
              </button>
            )}
          </div>

          {/* Sort */}
          <div className="flex items-center gap-1">
            <label htmlFor="sort-select" className="sr-only">Sort by</label>
            <select
              id="sort-select"
              value={ctx.sortField}
              onChange={(e) => ctx.setSortField(e.target.value as SortField)}
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800"
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
            <button
              onClick={toggleDir}
              className="rounded-lg border border-gray-300 p-2 text-sm transition-colors hover:bg-gray-100 dark:border-gray-600 dark:hover:bg-gray-700"
              aria-label={`Sort ${ctx.sortDir === "asc" ? "ascending" : "descending"}`}
            >
              <svg
                className={`h-4 w-4 transition-transform duration-200 ${ctx.sortDir === "asc" ? "rotate-180" : ""}`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                aria-hidden="true"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
          </div>

          {/* View toggle */}
          <div
            className="flex overflow-hidden rounded-lg border border-gray-300 dark:border-gray-600"
            role="radiogroup"
            aria-label="View mode"
          >
            <button
              onClick={() => ctx.setView("grid")}
              role="radio"
              aria-checked={ctx.view === "grid"}
              className={`px-3 py-2 text-sm transition-colors ${
                ctx.view === "grid"
                  ? "bg-blue-600 text-white"
                  : "text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
              }`}
              aria-label="Grid view"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
              </svg>
            </button>
            <button
              onClick={() => ctx.setView("list")}
              role="radio"
              aria-checked={ctx.view === "list"}
              className={`px-3 py-2 text-sm transition-colors ${
                ctx.view === "list"
                  ? "bg-blue-600 text-white"
                  : "text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
              }`}
              aria-label="List view"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>

        {/* Result summary */}
        {(debouncedSearch || ctx.techs.length > 0) && (
          <p className="text-xs text-gray-500 dark:text-gray-400" aria-live="polite">
            {result.length} result{result.length !== 1 ? "s" : ""}
            {debouncedSearch && (
              <> for &ldquo;<span className="font-medium">{debouncedSearch}</span>&rdquo;</>
            )}
            {ctx.techs.length > 0 && (
              <> filtered by <span className="font-medium">{ctx.techs.join(" + ")}</span></>
            )}
          </p>
        )}
      </div>

      {/* ── Content ──────────────────── */}
      {projects.length === 0 ? (
        <div className="animate-fade-in-up flex flex-col items-center justify-center py-20 text-center">
          <svg className="mb-4 h-16 w-16 text-gray-300 dark:text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
          </svg>
          <p className="mb-2 text-lg font-medium text-gray-500 dark:text-gray-400">
            아직 등록된 프로젝트가 없습니다.
          </p>
          <p className="mb-6 text-sm text-gray-400 dark:text-gray-500">
            첫 프로젝트를 추가해보세요!
          </p>
          <Link
            to="/projects/new"
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            + Add First Project
          </Link>
        </div>
      ) : result.length === 0 ? (
        <div className="animate-fade-in py-16 text-center">
          <p className="text-gray-500 dark:text-gray-400">
            No projects match the current filters.
          </p>
        </div>
      ) : ctx.view === "grid" ? (
        <div className="stagger-children grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {result.map((project) => (
            <ProjectCard key={project.id} project={project} query={debouncedSearch} />
          ))}
        </div>
      ) : (
        <div className="stagger-children flex flex-col gap-3">
          {result.map((project) => (
            <ProjectRow key={project.id} project={project} query={debouncedSearch} />
          ))}
        </div>
      )}
    </div>
  );
}
