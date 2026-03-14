import { useEffect, useState } from "react";
import Spinner from "../components/Spinner";
import { useSettingsStore } from "../stores/settingsStore";
import { useToastStore } from "../stores/toastStore";
import { fetchRateLimit } from "../services/githubApi";

export default function Settings() {
  const { token, setToken, clearToken } = useSettingsStore();
  const addToast = useToastStore((s) => s.addToast);
  const [input, setInput] = useState(token);
  const [rateLimit, setRateLimit] = useState<{
    limit: number;
    remaining: number;
    reset: Date;
  } | null>(null);
  const [loading, setLoading] = useState(false);

  const checkRateLimit = async () => {
    setLoading(true);
    try {
      const data = await fetchRateLimit();
      setRateLimit(data);
    } catch {
      setRateLimit(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkRateLimit();
  }, []);

  const handleSave = () => {
    setToken(input.trim());
    addToast("Token saved! Checking rate limit...");
    setTimeout(checkRateLimit, 500);
  };

  const handleClear = () => {
    clearToken();
    setInput("");
    addToast("Token cleared.");
    setTimeout(checkRateLimit, 500);
  };

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-2xl font-bold">Settings</h1>

      {/* Rate Limit Status */}
      <div className="mb-8 rounded-xl border border-gray-200 p-5 dark:border-gray-700">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-gray-500 uppercase dark:text-gray-400">
            GitHub API Rate Limit
          </h2>
          <button
            onClick={checkRateLimit}
            disabled={loading}
            className="inline-flex items-center gap-1.5 text-xs text-blue-600 hover:text-blue-700 disabled:opacity-50 dark:text-blue-400"
          >
            {loading && <Spinner className="h-3 w-3" />}
            Refresh
          </button>
        </div>

        {rateLimit ? (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600 dark:text-gray-400">
                Remaining
              </span>
              <span
                className={`font-medium ${
                  rateLimit.remaining < 10
                    ? "text-red-600 dark:text-red-400"
                    : "text-green-600 dark:text-green-400"
                }`}
              >
                {rateLimit.remaining} / {rateLimit.limit}
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
              <div
                className={`h-full rounded-full transition-all ${
                  rateLimit.remaining / rateLimit.limit < 0.2
                    ? "bg-red-500"
                    : "bg-green-500"
                }`}
                style={{
                  width: `${(rateLimit.remaining / rateLimit.limit) * 100}%`,
                }}
              />
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Resets at {rateLimit.reset.toLocaleTimeString()}
            </p>
          </div>
        ) : (
          <p className="text-sm text-gray-500">
            {loading ? "Checking..." : "Unable to fetch rate limit info."}
          </p>
        )}
      </div>

      {/* Token Input */}
      <div className="rounded-xl border border-gray-200 p-5 dark:border-gray-700">
        <h2 className="mb-1 text-sm font-semibold text-gray-500 uppercase dark:text-gray-400">
          Personal Access Token
        </h2>
        <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">
          Without a token, GitHub allows 60 requests/hour. With a token, the
          limit increases to 5,000 requests/hour. Create a token at GitHub
          &rarr; Settings &rarr; Developer settings &rarr; Personal access
          tokens. No scopes are needed for public repos.
        </p>

        <div className="space-y-3">
          <input
            type="password"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm font-mono focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-800"
          />

          <div className="flex gap-2">
            <button
              onClick={handleSave}
              disabled={!input.trim()}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              Save Token
            </button>
            {token && (
              <button
                onClick={handleClear}
                className="rounded-lg bg-red-100 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-200 dark:bg-red-900/30 dark:text-red-400 dark:hover:bg-red-900/50"
              >
                Remove Token
              </button>
            )}
          </div>

          {token && (
            <p className="flex items-center gap-1.5 text-xs text-green-600 dark:text-green-400">
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Token is configured.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
