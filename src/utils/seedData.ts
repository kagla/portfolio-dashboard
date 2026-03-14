import type { Project } from "../types";

export const SEED_PROJECTS: Omit<Project, "id">[] = [
  {
    title: "E-Commerce Platform",
    description:
      "Full-stack e-commerce application with Stripe payment integration, product catalog, shopping cart, and order management.",
    techStack: ["React", "TypeScript", "Node.js", "PostgreSQL", "Tailwind CSS"],
    githubUrl: "https://github.com/example/ecommerce-platform",
    demoUrl: "https://ecommerce-demo.vercel.app",
    imageUrl: "",
    stars: 342,
    forks: 87,
    languages: ["TypeScript", "CSS", "JavaScript"],
    languageStats: { TypeScript: 185000, CSS: 42000, JavaScript: 12000 },
    createdAt: "2025-03-15T09:00:00.000Z",
    updatedAt: "2026-02-20T14:30:00.000Z",
  },
  {
    title: "CLI Task Manager",
    description:
      "A fast command-line task management tool with kanban boards, tags, and priority levels. Supports JSON and CSV export.",
    techStack: ["Rust", "Docker"],
    githubUrl: "https://github.com/example/cli-tasks",
    demoUrl: "",
    imageUrl: "",
    stars: 1024,
    forks: 156,
    languages: ["Rust", "Shell"],
    languageStats: { Rust: 320000, Shell: 5400 },
    createdAt: "2025-06-10T12:00:00.000Z",
    updatedAt: "2026-01-05T08:15:00.000Z",
  },
  {
    title: "Weather Dashboard",
    description:
      "Real-time weather dashboard with 5-day forecast, interactive maps, and location-based alerts using OpenWeatherMap API.",
    techStack: ["React", "TypeScript", "Tailwind CSS", "Next.js"],
    githubUrl: "https://github.com/example/weather-dashboard",
    demoUrl: "https://weather-dash.vercel.app",
    imageUrl: "",
    stars: 218,
    forks: 45,
    languages: ["TypeScript", "CSS"],
    languageStats: { TypeScript: 98000, CSS: 24000 },
    createdAt: "2025-09-01T10:00:00.000Z",
    updatedAt: "2026-03-01T16:45:00.000Z",
  },
  {
    title: "AI Chat Bot Framework",
    description:
      "Extensible chatbot framework with plugin system, natural language understanding pipeline, and multi-platform deployment support.",
    techStack: ["Python", "Docker", "PostgreSQL"],
    githubUrl: "https://github.com/example/ai-chatbot",
    demoUrl: "",
    imageUrl: "",
    stars: 567,
    forks: 98,
    languages: ["Python", "Dockerfile", "Shell"],
    languageStats: { Python: 410000, Dockerfile: 3200, Shell: 8900 },
    createdAt: "2025-11-20T08:00:00.000Z",
    updatedAt: "2026-02-28T11:20:00.000Z",
  },
  {
    title: "Portfolio Dashboard",
    description:
      "This portfolio management dashboard for showcasing and tracking GitHub projects with statistics and analytics.",
    techStack: ["React", "TypeScript", "Tailwind CSS"],
    githubUrl: "https://github.com/example/portfolio-dashboard",
    demoUrl: "https://portfolio.vercel.app",
    imageUrl: "",
    stars: 89,
    forks: 23,
    languages: ["TypeScript", "CSS", "HTML"],
    languageStats: { TypeScript: 145000, CSS: 18000, HTML: 2400 },
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-03-10T20:00:00.000Z",
  },
];

const SEED_KEY = "portfolio-seeded";

export function seedIfEmpty() {
  if (localStorage.getItem(SEED_KEY)) return;

  const storeRaw = localStorage.getItem("portfolio-projects");
  if (storeRaw) {
    try {
      const parsed = JSON.parse(storeRaw);
      if (parsed?.state?.projects?.length > 0) {
        localStorage.setItem(SEED_KEY, "1");
        return;
      }
    } catch {
      // corrupted – re-seed
    }
  }

  const projects: Project[] = SEED_PROJECTS.map((p) => ({
    ...p,
    id: crypto.randomUUID(),
  }));

  localStorage.setItem(
    "portfolio-projects",
    JSON.stringify({ state: { projects }, version: 0 }),
  );
  localStorage.setItem(SEED_KEY, "1");
}
