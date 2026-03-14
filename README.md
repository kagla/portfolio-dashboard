# Portfolio Dashboard

A modern portfolio management dashboard for showcasing and tracking GitHub projects with real-time statistics, filtering, and analytics.

## Prerequisites

- **Node.js** 18 or higher
- **npm** 9 or higher

## Installation

```bash
# Clone the repository
git clone https://github.com/kagla/portfolio-dashboard.git
cd portfolio-dashboard

# Install dependencies
npm install
```

## Usage

### Development

```bash
# Start the development server (default: http://localhost:5173)
npm run dev
```

### Production Build

```bash
# Build for production
npm run build

# Preview the production build locally
npm run preview
```

### Linting

```bash
# Run ESLint
npx eslint .
```

## Features

- **Project CRUD** — Create, read, update, and delete projects with localStorage persistence (Zustand + persist middleware)
- **GitHub API Integration** — Fetch stars, forks, and language stats directly from GitHub. Optional Personal Access Token for higher rate limits (Settings page)
- **Search & Filter** — Full-text search with 300ms debounce and highlighting. AND-condition tech stack filtering via sidebar
- **Sorting** — Sort by date, name, or GitHub stars with ascending/descending toggle
- **Statistics Dashboard** — Summary cards, Top 5 tech stack bar chart, donut chart (Recharts), monthly trend line chart, GitHub-style language distribution bar
- **Dark Mode** — System preference detection + manual toggle with localStorage persistence
- **Responsive Design** — Mobile bottom sheet filters, hamburger menu, adaptive card grid (1/2/3 columns)
- **Animations** — Staggered card fade-in, hover lift effects, page transitions, tag pop animations. Respects `prefers-reduced-motion`
- **Accessibility** — Skip-to-content link, ARIA labels/roles, keyboard navigation, focus-visible rings, screen reader support
- **URL State Sync** — Filters, sort, search, and view mode are synced to URL query parameters for shareable links and back/forward navigation
- **Performance** — Code splitting with `React.lazy`, `React.memo`, `useMemo`, `useCallback`, image lazy loading
- **Seed Data** — 5 sample projects auto-loaded on first visit

## Tech Stack

| Category     | Technology                    |
| ------------ | ----------------------------- |
| Framework    | React 19 + TypeScript         |
| Build        | Vite 8                        |
| Styling      | Tailwind CSS 4                |
| Routing      | React Router v7               |
| State        | Zustand (with persist)        |
| Charts       | Recharts                      |
| Linting      | ESLint + Prettier             |

## Project Structure

```
src/
├── components/             # Reusable UI components
│   ├── ConfirmModal.tsx        # Delete confirmation dialog
│   ├── Footer.tsx              # Page footer
│   ├── Header.tsx              # Navigation header (responsive)
│   ├── Highlight.tsx           # Search result text highlighter
│   ├── LanguageBar.tsx         # GitHub-style language bar
│   ├── Layout.tsx              # App shell with sidebar + Suspense
│   ├── Sidebar.tsx             # Tech filter sidebar / mobile bottom sheet
│   ├── Spinner.tsx             # Loading spinner
│   ├── TagInput.tsx            # Tag input with autocomplete
│   └── Toast.tsx               # Notification toasts
├── contexts/
│   └── ThemeContext.tsx         # Dark mode context
├── hooks/
│   ├── useDashboardParams.ts   # URL query param state
│   └── useDebounce.ts          # Debounce hook
├── pages/
│   ├── Dashboard.tsx           # Project list with search/sort/filter
│   ├── ProjectDetail.tsx       # Project detail with GitHub sync
│   ├── ProjectForm.tsx         # Create/edit form with GitHub fetch
│   ├── Settings.tsx            # GitHub token & rate limit
│   └── Stats.tsx               # Charts and statistics
├── services/
│   └── githubApi.ts            # GitHub API client (fetch-based)
├── stores/
│   ├── projectStore.ts         # Project CRUD + localStorage
│   ├── settingsStore.ts        # GitHub token storage
│   └── toastStore.ts           # Toast notifications
├── types/
│   └── index.ts                # TypeScript interfaces
├── utils/
│   └── seedData.ts             # Sample data seeder
├── main.tsx                    # App entry point
├── router.tsx                  # Route definitions (lazy-loaded)
└── index.css                   # Tailwind + custom animations
```

## Routes

| Path                 | Page             | Description                        |
| -------------------- | ---------------- | ---------------------------------- |
| `/`                  | Dashboard        | Project list with search/filter    |
| `/projects/new`      | Add Project      | Create a new project               |
| `/projects/:id`      | Project Detail   | View project info, sync GitHub     |
| `/projects/:id/edit` | Edit Project     | Modify existing project            |
| `/stats`             | Statistics       | Charts and analytics               |
| `/settings`          | Settings         | GitHub API token & rate limit      |

## License

MIT
