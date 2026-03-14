import { useMemo } from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import { useProjectStore } from "../stores/projectStore";
import LanguageBar from "../components/LanguageBar";

const CHART_COLORS = [
  "#3b82f6",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#ec4899",
  "#06b6d4",
  "#84cc16",
  "#f97316",
  "#6366f1",
];

export default function Stats() {
  const projects = useProjectStore((s) => s.projects);

  const totalStars = useMemo(
    () => projects.reduce((sum, p) => sum + p.stars, 0),
    [projects],
  );
  const totalForks = useMemo(
    () => projects.reduce((sum, p) => sum + p.forks, 0),
    [projects],
  );

  // Aggregate language byte stats
  const aggregatedLangs = useMemo(() => {
    const map: Record<string, number> = {};
    for (const p of projects) {
      if (p.languageStats) {
        for (const [lang, bytes] of Object.entries(p.languageStats)) {
          map[lang] = (map[lang] || 0) + bytes;
        }
      }
    }
    return map;
  }, [projects]);

  // Tech stack counts (for bar chart + donut)
  const techCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const p of projects) {
      for (const t of p.techStack) {
        map[t] = (map[t] || 0) + 1;
      }
    }
    return Object.entries(map)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }, [projects]);

  const top5Tech = techCounts.slice(0, 5);
  const maxTechCount = top5Tech.length > 0 ? top5Tech[0].count : 1;

  // Monthly registration trend
  const monthlyData = useMemo(() => {
    if (projects.length === 0) return [];

    const map: Record<string, number> = {};
    for (const p of projects) {
      const d = new Date(p.createdAt);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      map[key] = (map[key] || 0) + 1;
    }

    // Fill gaps between min and max months
    const keys = Object.keys(map).sort();
    if (keys.length === 0) return [];

    const [startYear, startMonth] = keys[0].split("-").map(Number);
    const [endYear, endMonth] = keys[keys.length - 1].split("-").map(Number);

    const result: { month: string; count: number }[] = [];
    let y = startYear;
    let m = startMonth;
    while (y < endYear || (y === endYear && m <= endMonth)) {
      const key = `${y}-${String(m).padStart(2, "0")}`;
      result.push({ month: key, count: map[key] || 0 });
      m++;
      if (m > 12) {
        m = 1;
        y++;
      }
    }
    return result;
  }, [projects]);

  // Donut chart data
  const donutData = useMemo(() => {
    return techCounts.slice(0, 8).map((t) => ({
      name: t.name,
      value: t.count,
    }));
  }, [techCounts]);

  const uniqueLangCount = useMemo(() => {
    const s = new Set<string>();
    for (const p of projects) {
      for (const l of p.languages) s.add(l);
    }
    return s.size;
  }, [projects]);

  const summaryCards = [
    { label: "Total Projects", value: projects.length },
    { label: "Total Stars", value: totalStars.toLocaleString() },
    { label: "Total Forks", value: totalForks.toLocaleString() },
    { label: "Languages", value: uniqueLangCount },
  ];

  if (projects.length === 0) {
    return (
      <div className="mx-auto max-w-4xl">
        <h1 className="mb-6 text-2xl font-bold">Statistics</h1>
        <p className="py-12 text-center text-gray-500 dark:text-gray-400">
          Add projects with GitHub info to see statistics here.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-10">
      <h1 className="text-2xl font-bold">Statistics</h1>

      {/* ── Summary Cards ───────────────── */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {summaryCards.map((s) => (
          <div
            key={s.label}
            className="rounded-xl border border-gray-200 p-5 dark:border-gray-700"
          >
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {s.label}
            </p>
            <p className="mt-1 text-3xl font-bold">{s.value}</p>
          </div>
        ))}
      </div>

      {/* ── Top 5 Tech Stack (Bar Chart) ── */}
      {top5Tech.length > 0 && (
        <section>
          <h2 className="mb-4 text-lg font-semibold">
            Top 5 Tech Stacks
          </h2>
          <div className="space-y-3">
            {top5Tech.map((tech, i) => (
              <div key={tech.name}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="font-medium">{tech.name}</span>
                  <span className="text-gray-500 dark:text-gray-400">
                    {tech.count} project{tech.count !== 1 ? "s" : ""}
                  </span>
                </div>
                <div className="h-4 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
                  <div
                    className="flex h-full items-center rounded-full pl-2 text-xs font-medium text-white transition-all"
                    style={{
                      width: `${(tech.count / maxTechCount) * 100}%`,
                      backgroundColor: CHART_COLORS[i % CHART_COLORS.length],
                      minWidth: "2rem",
                    }}
                  >
                    {tech.count}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ── Donut + Language Bar row ────── */}
      <div className="grid gap-8 lg:grid-cols-2">
        {/* Donut Chart */}
        {donutData.length > 0 && (
          <section>
            <h2 className="mb-4 text-lg font-semibold">
              Tech Stack Distribution
            </h2>
            <div className="flex items-center justify-center">
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={donutData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={110}
                    paddingAngle={2}
                    dataKey="value"
                    label={({ name, percent }: { name?: string; percent?: number }) =>
                      `${name ?? ""} ${((percent ?? 0) * 100).toFixed(0)}%`
                    }
                  >
                    {donutData.map((_, i) => (
                      <Cell
                        key={i}
                        fill={CHART_COLORS[i % CHART_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </section>
        )}

        {/* Language Bar */}
        {Object.keys(aggregatedLangs).length > 0 && (
          <section>
            <h2 className="mb-4 text-lg font-semibold">
              Overall Language Distribution
            </h2>
            <LanguageBar languageStats={aggregatedLangs} />
          </section>
        )}
      </div>

      {/* ── Monthly Trend (Line Chart) ─── */}
      {monthlyData.length > 1 && (
        <section>
          <h2 className="mb-4 text-lg font-semibold">
            Monthly Registration Trend
          </h2>
          <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-700">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={monthlyData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#e5e7eb"
                />
                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 12 }}
                  stroke="#9ca3af"
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 12 }}
                  stroke="#9ca3af"
                />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="count"
                  name="Projects"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  dot={{ r: 4, fill: "#3b82f6" }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}
    </div>
  );
}
