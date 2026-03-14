import { memo, useMemo } from "react";

const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: "#3178c6", JavaScript: "#f1e05a", Python: "#3572A5",
  Go: "#00ADD8", Rust: "#dea584", Java: "#b07219", "C++": "#f34b7d",
  C: "#555555", "C#": "#178600", Ruby: "#701516", PHP: "#4F5D95",
  Swift: "#F05138", Kotlin: "#A97BFF", Dart: "#00B4AB", Scala: "#c22d40",
  Shell: "#89e051", HTML: "#e34c26", CSS: "#563d7c", SCSS: "#c6538c",
  Vue: "#41b883", Svelte: "#ff3e00", Lua: "#000080", R: "#198CE7",
  Elixir: "#6e4a7e", Haskell: "#5e5086", Zig: "#ec915c",
  Dockerfile: "#384d54", Makefile: "#427819",
};

function getColor(lang: string): string {
  return LANGUAGE_COLORS[lang] ?? "#8b8b8b";
}

interface LanguageBarProps {
  languageStats: Record<string, number>;
}

export default memo(function LanguageBar({ languageStats }: LanguageBarProps) {
  const percentages = useMemo(() => {
    const entries = Object.entries(languageStats);
    if (entries.length === 0) return [];
    const total = entries.reduce((sum, [, bytes]) => sum + bytes, 0);
    return entries
      .map(([lang, bytes]) => ({
        lang,
        percent: Math.round((bytes / total) * 1000) / 10,
      }))
      .sort((a, b) => b.percent - a.percent);
  }, [languageStats]);

  if (percentages.length === 0) return null;

  return (
    <div>
      <div className="flex h-3 overflow-hidden rounded-full" role="img" aria-label="Language distribution">
        {percentages.map(({ lang, percent }) => (
          <div
            key={lang}
            style={{ width: `${percent}%`, backgroundColor: getColor(lang) }}
            title={`${lang} ${percent}%`}
            className="transition-all duration-500"
          />
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5">
        {percentages.map(({ lang, percent }) => (
          <div key={lang} className="flex items-center gap-1.5 text-xs">
            <span
              className="inline-block h-3 w-3 rounded-full"
              style={{ backgroundColor: getColor(lang) }}
              aria-hidden="true"
            />
            <span className="font-medium">{lang}</span>
            <span className="text-gray-500 dark:text-gray-400">{percent}%</span>
          </div>
        ))}
      </div>
    </div>
  );
});
