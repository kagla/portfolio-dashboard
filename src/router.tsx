import { lazy } from "react";
import { createBrowserRouter } from "react-router-dom";
import Layout from "./components/Layout";

const Dashboard = lazy(() => import("./pages/Dashboard"));
const ProjectForm = lazy(() => import("./pages/ProjectForm"));
const ProjectDetail = lazy(() => import("./pages/ProjectDetail"));
const Stats = lazy(() => import("./pages/Stats"));
const Settings = lazy(() => import("./pages/Settings"));

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      { index: true, element: <Dashboard /> },
      { path: "projects/new", element: <ProjectForm /> },
      { path: "projects/:id", element: <ProjectDetail /> },
      { path: "projects/:id/edit", element: <ProjectForm /> },
      { path: "stats", element: <Stats /> },
      { path: "settings", element: <Settings /> },
    ],
  },
]);
