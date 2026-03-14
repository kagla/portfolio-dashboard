import { useCallback, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import ConfirmModal from "../components/ConfirmModal";
import LanguageBar from "../components/LanguageBar";
import Spinner from "../components/Spinner";
import { useProjectStore } from "../stores/projectStore";
import { useToastStore } from "../stores/toastStore";
import {
  parseGitHubUrl,
  fetchRepoInfo,
  fetchRepoLanguages,
} from "../services/githubApi";
import type { GitHubApiError } from "../types";

export default function ProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getProject, deleteProject, updateProject } = useProjectStore();
  const addToast = useToastStore((s) => s.addToast);
  const [showDelete, setShowDelete] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const project = id ? getProject(id) : undefined;

  const handleDelete = useCallback(() => {
    if (!project) return;
    deleteProject(project.id);
    addToast("Project deleted successfully!");
    navigate("/", { replace: true });
  }, [project, deleteProject, addToast, navigate]);

  const handleSyncGitHub = useCallback(async () => {
    if (!project) return;
    const parsed = parseGitHubUrl(project.githubUrl);
    if (!parsed) return;

    setSyncing(true);
    try {
      const [repo, langs] = await Promise.all([
        fetchRepoInfo(parsed.owner, parsed.repo),
        fetchRepoLanguages(parsed.owner, parsed.repo),
      ]);
      updateProject(project.id, {
        stars: repo.stargazers_count,
        forks: repo.forks_count,
        languages: Object.keys(langs),
        languageStats: langs,
        description: project.description || repo.description || "",
      });
      addToast("GitHub info synced!");
    } catch (err) {
      const apiErr = err as GitHubApiError;
      addToast(apiErr.message || "Failed to sync", "error");
    } finally {
      setSyncing(false);
    }
  }, [project, updateProject, addToast]);

  if (!project) {
    return (
      <div className="animate-fade-in py-20 text-center">
        <p className="mb-4 text-lg text-gray-500 dark:text-gray-400">
          Project not found.
        </p>
        <Link
          to="/"
          className="text-sm text-blue-600 hover:underline dark:text-blue-400"
        >
          &larr; Back to Dashboard
        </Link>
      </div>
    );
  }

  const hasGitHub = Boolean(
    project.githubUrl && parseGitHubUrl(project.githubUrl),
  );

  return (
    <article className="mx-auto max-w-3xl">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Link
            to="/"
            className="mb-2 inline-block text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            &larr; Back to Dashboard
          </Link>
          <h1 className="text-2xl font-bold">{project.title}</h1>
        </div>
        <div className="flex gap-2" role="toolbar" aria-label="Project actions">
          {hasGitHub && (
            <button
              onClick={handleSyncGitHub}
              disabled={syncing}
              className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium transition-colors hover:bg-gray-50 disabled:opacity-50 dark:border-gray-600 dark:hover:bg-gray-800"
              aria-label="Sync GitHub info"
            >
              {syncing ? (
                <Spinner />
              ) : (
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              )}
              Sync
            </button>
          )}
          <Link
            to={`/projects/${project.id}/edit`}
            className="rounded-lg bg-gray-200 px-4 py-2 text-sm font-medium text-gray-800 transition-colors hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
          >
            Edit
          </Link>
          <button
            onClick={() => setShowDelete(true)}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700"
          >
            Delete
          </button>
        </div>
      </div>

      {/* Image */}
      {project.imageUrl && (
        <div className="animate-fade-in mb-6 overflow-hidden rounded-xl bg-gray-100 dark:bg-gray-800">
          <img
            src={project.imageUrl}
            alt={`Screenshot of ${project.title}`}
            loading="lazy"
            className="w-full object-cover"
          />
        </div>
      )}

      {/* Description */}
      <section className="mb-6" aria-labelledby="desc-heading">
        <h2 id="desc-heading" className="mb-2 text-sm font-semibold text-gray-500 uppercase dark:text-gray-400">
          Description
        </h2>
        <p className="text-gray-700 dark:text-gray-300">
          {project.description || "No description provided."}
        </p>
      </section>

      {/* Tech Stack */}
      {project.techStack.length > 0 && (
        <section className="mb-6" aria-labelledby="tech-heading">
          <h2 id="tech-heading" className="mb-2 text-sm font-semibold text-gray-500 uppercase dark:text-gray-400">
            Tech Stack
          </h2>
          <div className="flex flex-wrap gap-2" role="list">
            {project.techStack.map((tech) => (
              <span
                key={tech}
                role="listitem"
                className="rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-700 dark:bg-blue-900/40 dark:text-blue-300"
              >
                {tech}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* Language Bar */}
      {project.languageStats &&
        Object.keys(project.languageStats).length > 0 && (
          <section className="mb-6" aria-labelledby="lang-heading">
            <h2 id="lang-heading" className="mb-3 text-sm font-semibold text-gray-500 uppercase dark:text-gray-400">
              Languages
            </h2>
            <LanguageBar languageStats={project.languageStats} />
          </section>
        )}

      {/* Stats */}
      <div className="stagger-children mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        <div className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
          <p className="text-xs text-gray-500 dark:text-gray-400">Stars</p>
          <p className="flex items-center gap-1.5 text-2xl font-bold">
            <svg className="h-5 w-5 text-yellow-500" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
            {project.stars.toLocaleString()}
          </p>
        </div>
        <div className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
          <p className="text-xs text-gray-500 dark:text-gray-400">Forks</p>
          <p className="flex items-center gap-1.5 text-2xl font-bold">
            <svg className="h-5 w-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            {project.forks.toLocaleString()}
          </p>
        </div>
        <div className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
          <p className="text-xs text-gray-500 dark:text-gray-400">Created</p>
          <p className="text-sm font-medium">
            {new Date(project.createdAt).toLocaleDateString()}
          </p>
        </div>
        <div className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
          <p className="text-xs text-gray-500 dark:text-gray-400">Updated</p>
          <p className="text-sm font-medium">
            {new Date(project.updatedAt).toLocaleDateString()}
          </p>
        </div>
      </div>

      {/* Links */}
      <nav className="flex flex-wrap gap-3" aria-label="Project links">
        {project.githubUrl && (
          <a
            href={project.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium transition-colors hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-800"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
            </svg>
            GitHub
            <span className="sr-only">(opens in new tab)</span>
          </a>
        )}
        {project.demoUrl && (
          <a
            href={project.demoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
            Live Demo
            <span className="sr-only">(opens in new tab)</span>
          </a>
        )}
      </nav>

      <ConfirmModal
        open={showDelete}
        title="Delete Project"
        message={`Are you sure you want to delete "${project.title}"? This action cannot be undone.`}
        onConfirm={handleDelete}
        onCancel={() => setShowDelete(false)}
      />
    </article>
  );
}
