import { memo, useState, useRef, useCallback } from "react";

const SUGGESTIONS = [
  "React", "TypeScript", "JavaScript", "Next.js", "Node.js", "Express",
  "Python", "Django", "Flask", "Go", "Rust", "Tailwind CSS", "PostgreSQL",
  "MongoDB", "Redis", "Docker", "Kubernetes", "AWS", "Firebase", "GraphQL",
  "REST API", "Vue.js", "Angular", "Svelte",
];

interface TagInputProps {
  tags: string[];
  onChange: (tags: string[]) => void;
  placeholder?: string;
}

export default memo(function TagInput({
  tags,
  onChange,
  placeholder = "Type and press Enter or comma",
}: TagInputProps) {
  const [input, setInput] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = input.trim()
    ? SUGGESTIONS.filter(
        (s) => s.toLowerCase().includes(input.toLowerCase()) && !tags.includes(s),
      )
    : [];
  const visibleSuggestions = filtered.slice(0, 8);

  const addTag = useCallback(
    (tag: string) => {
      const trimmed = tag.trim();
      if (trimmed && !tags.includes(trimmed)) {
        onChange([...tags, trimmed]);
      }
      setInput("");
      setShowSuggestions(false);
      setActiveIndex(-1);
      inputRef.current?.focus();
    },
    [tags, onChange],
  );

  const removeTag = useCallback(
    (tag: string) => {
      onChange(tags.filter((t) => t !== tag));
    },
    [tags, onChange],
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      if (activeIndex >= 0 && visibleSuggestions[activeIndex]) {
        addTag(visibleSuggestions[activeIndex]);
      } else if (input.trim()) {
        addTag(input);
      }
    } else if (e.key === "Backspace" && !input && tags.length > 0) {
      removeTag(tags[tags.length - 1]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, visibleSuggestions.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, -1));
    } else if (e.key === "Escape") {
      setShowSuggestions(false);
      setActiveIndex(-1);
    }
  };

  return (
    <div className="relative">
      <div
        className="flex flex-wrap gap-1.5 rounded-lg border border-gray-300 px-3 py-2 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500 dark:border-gray-600 dark:bg-gray-800"
        role="group"
        aria-label="Technology tags"
      >
        {tags.map((tag) => (
          <span
            key={tag}
            className="animate-tag-pop flex cursor-pointer items-center gap-1 rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-700 hover:bg-blue-200 dark:bg-blue-900/40 dark:text-blue-300 dark:hover:bg-blue-900/60"
            onClick={() => removeTag(tag)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") removeTag(tag);
            }}
            aria-label={`Remove ${tag}`}
          >
            {tag}
            <span aria-hidden="true" className="text-blue-500">&times;</span>
          </span>
        ))}
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            setShowSuggestions(true);
            setActiveIndex(-1);
          }}
          onFocus={() => setShowSuggestions(true)}
          onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
          onKeyDown={handleKeyDown}
          placeholder={tags.length === 0 ? placeholder : ""}
          className="min-w-32 flex-1 border-none bg-transparent text-sm outline-none placeholder:text-gray-400"
          role="combobox"
          aria-expanded={showSuggestions && visibleSuggestions.length > 0}
          aria-autocomplete="list"
          aria-activedescendant={
            activeIndex >= 0 ? `tag-suggestion-${activeIndex}` : undefined
          }
        />
      </div>

      {showSuggestions && visibleSuggestions.length > 0 && (
        <ul
          className="absolute z-20 mt-1 max-h-40 w-full overflow-auto rounded-lg border border-gray-200 bg-white shadow-lg dark:border-gray-700 dark:bg-gray-800"
          role="listbox"
        >
          {visibleSuggestions.map((s, i) => (
            <li
              key={s}
              id={`tag-suggestion-${i}`}
              role="option"
              aria-selected={i === activeIndex}
              onMouseDown={() => addTag(s)}
              className={`cursor-pointer px-3 py-2 text-sm ${
                i === activeIndex
                  ? "bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300"
                  : "hover:bg-gray-100 dark:hover:bg-gray-700"
              }`}
            >
              {s}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
});
