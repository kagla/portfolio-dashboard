import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";

export type SortField = "date" | "name" | "stars";
export type SortDir = "asc" | "desc";

interface DashboardParams {
  search: string;
  techs: string[];
  sortField: SortField;
  sortDir: SortDir;
  view: "grid" | "list";
}

interface DashboardParamsActions {
  setSearch: (v: string) => void;
  setTechs: (v: string[]) => void;
  toggleTech: (tech: string) => void;
  setSortField: (v: SortField) => void;
  setSortDir: (v: SortDir) => void;
  setView: (v: "grid" | "list") => void;
}

export function useDashboardParams(): DashboardParams & DashboardParamsActions {
  const [searchParams, setSearchParams] = useSearchParams();

  const params = useMemo<DashboardParams>(() => {
    const techsRaw = searchParams.get("techs");
    return {
      search: searchParams.get("q") ?? "",
      techs: techsRaw ? techsRaw.split(",").filter(Boolean) : [],
      sortField: (searchParams.get("sort") as SortField) || "date",
      sortDir: (searchParams.get("dir") as SortDir) || "desc",
      view: (searchParams.get("view") as "grid" | "list") || "grid",
    };
  }, [searchParams]);

  const update = useCallback(
    (patch: Partial<Record<string, string | null>>) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          for (const [k, v] of Object.entries(patch)) {
            if (v === null || v === "" || v === undefined) {
              next.delete(k);
            } else {
              next.set(k, v);
            }
          }
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const setSearch = useCallback(
    (v: string) => update({ q: v || null }),
    [update],
  );

  const setTechs = useCallback(
    (v: string[]) => update({ techs: v.length > 0 ? v.join(",") : null }),
    [update],
  );

  const toggleTech = useCallback(
    (tech: string) => {
      const next = params.techs.includes(tech)
        ? params.techs.filter((t) => t !== tech)
        : [...params.techs, tech];
      setTechs(next);
    },
    [params.techs, setTechs],
  );

  const setSortField = useCallback(
    (v: SortField) => update({ sort: v === "date" ? null : v }),
    [update],
  );

  const setSortDir = useCallback(
    (v: SortDir) => update({ dir: v === "desc" ? null : v }),
    [update],
  );

  const setView = useCallback(
    (v: "grid" | "list") => update({ view: v === "grid" ? null : v }),
    [update],
  );

  return {
    ...params,
    setSearch,
    setTechs,
    toggleTech,
    setSortField,
    setSortDir,
    setView,
  };
}
