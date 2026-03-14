import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import TagInput from "../components/TagInput";
import Spinner from "../components/Spinner";
import { useProjectStore } from "../stores/projectStore";
import { useToastStore } from "../stores/toastStore";
import {
  parseGitHubUrl,
  fetchRepoInfo,
  fetchRepoLanguages,
} from "../services/githubApi";
import type { GitHubApiError } from "../types";

interface FormData {
  title: string;
  description: string;
  githubUrl: string;
  demoUrl: string;
  imageUrl: string;
  techStack: string[];
  stars: number;
  forks: number;
  languages: string[];
  languageStats: Record<string, number>;
}

interface FormErrors {
  title?: string;
  githubUrl?: string;
}

const initialForm: FormData = {
  title: "",
  description: "",
  githubUrl: "",
  demoUrl: "",
  imageUrl: "",
  techStack: [],
  stars: 0,
  forks: 0,
  languages: [],
  languageStats: {},
};

function isValidUrl(value: string): boolean {
  try {
    new URL(value);
    return true;
  } catch {
    return false;
  }
}

export default function ProjectForm() {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { addProject, updateProject, getProject } = useProjectStore();
  const addToast = useToastStore((s) => s.addToast);

  const [form, setForm] = useState<FormData>(initialForm);
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [fetching, setFetching] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [fetchSuccess, setFetchSuccess] = useState(false);

  useEffect(() => {
    if (isEdit && id) {
      const project = getProject(id);
      if (project) {
        setForm({
          title: project.title,
          description: project.description,
          githubUrl: project.githubUrl,
          demoUrl: project.demoUrl,
          imageUrl: project.imageUrl,
          techStack: project.techStack,
          stars: project.stars,
          forks: project.forks,
          languages: project.languages,
          languageStats: project.languageStats ?? {},
        });
      } else {
        navigate("/", { replace: true });
        addToast("Project not found", "error");
      }
    }
  }, [id, isEdit, getProject, navigate, addToast]);

  const validate = useCallback((data: FormData): FormErrors => {
    const errs: FormErrors = {};
    if (!data.title.trim()) {
      errs.title = "Project name is required.";
    } else if (data.title.length > 100) {
      errs.title = "Project name must be 100 characters or less.";
    }
    if (data.githubUrl && !isValidUrl(data.githubUrl)) {
      errs.githubUrl = "Please enter a valid URL.";
    }
    return errs;
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    const next = { ...form, [name]: value };
    setForm(next);
    if (touched[name]) setErrors(validate(next));
    if (name === "githubUrl") {
      setFetchError(null);
      setFetchSuccess(false);
    }
  };

  const handleBlur = (
    e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setTouched((t) => ({ ...t, [e.target.name]: true }));
    setErrors(validate(form));
  };

  const handleFetchGitHub = async () => {
    const parsed = parseGitHubUrl(form.githubUrl);
    if (!parsed) {
      setFetchError("Invalid GitHub URL. Use https://github.com/owner/repo");
      return;
    }

    setFetching(true);
    setFetchError(null);
    setFetchSuccess(false);

    try {
      const [repo, langs] = await Promise.all([
        fetchRepoInfo(parsed.owner, parsed.repo),
        fetchRepoLanguages(parsed.owner, parsed.repo),
      ]);

      setForm((f) => ({
        ...f,
        title: f.title || repo.name,
        description: f.description || repo.description || "",
        stars: repo.stargazers_count,
        forks: repo.forks_count,
        languages: Object.keys(langs),
        languageStats: langs,
      }));

      setFetchSuccess(true);
      addToast("GitHub info fetched successfully!");
    } catch (err) {
      const apiErr = err as GitHubApiError;
      setFetchError(apiErr.message || "Failed to fetch repository info.");
    } finally {
      setFetching(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate(form);
    setErrors(errs);
    setTouched({ title: true, githubUrl: true });

    if (Object.keys(errs).length > 0) return;

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      githubUrl: form.githubUrl.trim(),
      demoUrl: form.demoUrl.trim(),
      imageUrl: form.imageUrl.trim(),
      techStack: form.techStack,
      stars: form.stars,
      forks: form.forks,
      languages: form.languages,
      languageStats: form.languageStats,
    };

    if (isEdit && id) {
      updateProject(id, payload);
      addToast("Project updated successfully!");
      navigate(`/projects/${id}`);
    } else {
      addProject(payload);
      addToast("Project created successfully!");
      navigate("/");
    }
  };

  const canFetch = form.githubUrl.trim().length > 0 && !fetching;

  const inputClass = (field: keyof FormErrors) =>
    `w-full rounded-lg border px-3 py-2 text-sm transition-colors focus:outline-none dark:bg-gray-800 ${
      errors[field] && touched[field]
        ? "border-red-500 focus:border-red-500"
        : "border-gray-300 focus:border-blue-500 dark:border-gray-600"
    }`;

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-2xl font-bold">
        {isEdit ? "Edit Project" : "Add New Project"}
      </h1>

      <form onSubmit={handleSubmit} className="space-y-5" noValidate aria-label="Project form">
        {/* GitHub URL */}
        <fieldset>
          <label htmlFor="githubUrl" className="mb-1 block text-sm font-medium">
            GitHub Repository URL
          </label>
          <div className="flex gap-2">
            <input
              id="githubUrl"
              name="githubUrl"
              type="url"
              value={form.githubUrl}
              onChange={handleChange}
              onBlur={handleBlur}
              className={`min-w-0 flex-1 rounded-lg border px-3 py-2 text-sm transition-colors focus:outline-none dark:bg-gray-800 ${
                errors.githubUrl && touched.githubUrl
                  ? "border-red-500 focus:border-red-500"
                  : "border-gray-300 focus:border-blue-500 dark:border-gray-600"
              }`}
              placeholder="https://github.com/owner/repo"
              aria-describedby={fetchError ? "github-error" : fetchSuccess ? "github-success" : undefined}
            />
            <button
              type="button"
              disabled={!canFetch}
              onClick={handleFetchGitHub}
              className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-gray-800 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-gray-600 dark:hover:bg-gray-500"
            >
              {fetching && <Spinner />}
              Fetch Info
            </button>
          </div>
          {errors.githubUrl && touched.githubUrl && (
            <p className="mt-1 text-xs text-red-500" role="alert">{errors.githubUrl}</p>
          )}
          {fetchError && (
            <p id="github-error" className="mt-1 text-xs text-red-500" role="alert">{fetchError}</p>
          )}
          {fetchSuccess && (
            <p id="github-success" className="animate-fade-in mt-1 text-xs text-green-600 dark:text-green-400">
              Stars: {form.stars.toLocaleString()} &middot; Forks:{" "}
              {form.forks.toLocaleString()} &middot; Languages:{" "}
              {form.languages.join(", ") || "None"}
            </p>
          )}
        </fieldset>

        {/* Title */}
        <div>
          <label htmlFor="title" className="mb-1 block text-sm font-medium">
            Project Name <span className="text-red-500" aria-hidden="true">*</span>
            <span className="sr-only">(required)</span>
          </label>
          <input
            id="title"
            name="title"
            type="text"
            maxLength={100}
            value={form.title}
            onChange={handleChange}
            onBlur={handleBlur}
            className={inputClass("title")}
            placeholder="My Awesome Project"
            required
            aria-invalid={Boolean(errors.title && touched.title)}
            aria-describedby="title-count"
          />
          {errors.title && touched.title && (
            <p className="mt-1 text-xs text-red-500" role="alert">{errors.title}</p>
          )}
          <p id="title-count" className="mt-1 text-xs text-gray-400">
            {form.title.length}/100
          </p>
        </div>

        {/* Description */}
        <div>
          <label htmlFor="description" className="mb-1 block text-sm font-medium">
            Description
          </label>
          <textarea
            id="description"
            name="description"
            rows={4}
            value={form.description}
            onChange={handleChange}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm transition-colors focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-800"
            placeholder="Brief description of the project"
          />
        </div>

        {/* Demo URL */}
        <div>
          <label htmlFor="demoUrl" className="mb-1 block text-sm font-medium">
            Live Demo URL
          </label>
          <input
            id="demoUrl"
            name="demoUrl"
            type="url"
            value={form.demoUrl}
            onChange={handleChange}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm transition-colors focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-800"
            placeholder="https://my-project.vercel.app"
          />
        </div>

        {/* Image URL */}
        <div>
          <label htmlFor="imageUrl" className="mb-1 block text-sm font-medium">
            Image URL
          </label>
          <input
            id="imageUrl"
            name="imageUrl"
            type="url"
            value={form.imageUrl}
            onChange={handleChange}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm transition-colors focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-800"
            placeholder="https://example.com/image.png"
          />
        </div>

        {/* Tech Stack */}
        <div>
          <label className="mb-1 block text-sm font-medium">Tech Stack</label>
          <TagInput
            tags={form.techStack}
            onChange={(tags) => setForm((f) => ({ ...f, techStack: tags }))}
          />
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
          >
            {isEdit ? "Save Changes" : "Create Project"}
          </button>
          <button
            type="button"
            onClick={() => navigate(isEdit && id ? `/projects/${id}` : "/")}
            className="rounded-lg bg-gray-200 px-5 py-2 text-sm font-medium text-gray-800 transition-colors hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
