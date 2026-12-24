import { useState, useEffect } from "react";

export function DarkModeToggle() {
  const [isDark, setIsDark] = useState(() => {
    if (typeof window !== "undefined") {
      return window.matchMedia("(prefers-color-scheme: dark)").matches;
    }
    return false;
  });

  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = (e: MediaQueryListEvent) => setIsDark(e.matches);
    setIsDark(mq.matches);
    mq.addEventListener("change", handleChange);
    return () => mq.removeEventListener("change", handleChange);
  }, []);

  const toggle = () => setIsDark((prev) => !prev);

  // Apply to html element
  useEffect(() => {
    const html = document.documentElement;
    if (isDark) {
      html.classList.add("dark");
    } else {
      html.classList.remove("dark");
    }
  }, [isDark]);

  const buttonClass = "p-2 rounded-md transition-colors duration-200 hover:bg-slate-300";

  return (
    <button
      onClick={toggle}
      className={buttonClass}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
    >
      {isDark ? (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
          <path d="M21.5 13.5h-9.38l.95-4.97a1.5 1.5 0 0 0-1.43-1.09h-1.45l-.2-1.73a1.5 1.5 0 0 0-1.53-.37h-6.08l-.18-.98a1.5 1.5 0 0 0-1.56.07h-1.45l-.8 4.41a1.5 1.5 0 0 0 .62 1.68h2.8l-.13 1.55a1.5 1.5 0 0 1-1.09 1.43l-.68.18a1.5 1.5 0 0 0-.37 1.53h1.73l4.64-.02a1.5 1.5 0 0 0 1.68.62l4.41.8 1.73.8a1.5 1.5 0 0 0 1.43 1.09l.68-.18a1.5 1.5 0 0 0 .37 1.53h1.45l.8-4.41a1.5 1.5 0 0 0-1.68-.62l-4.64.02a1.5 1.5 0 0 0-1.68.62l-4.41-.8-1.73-.8a1.5 1.5 0 0 0-1.09-1.43l.68.18a1.5 1.5 0 0 0 .37 1.53h1.45l.8 4.41a1.5 1.5 0 0 0 1.68.62h2.8l.18.98a1.5 1.5 0 0 0 1.56-.07h1.45l.2 1.73a1.5 1.5 0 0 0 1.43 1.09ZM12 5.3a6.7 6.7 0 1 0 0 13.4 6.7 6.7 0 0 0 0-13.4Z" />
        </svg>
      ) : (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2a1 1 0 0 1 1 1v30a1 1 0 0 1-2 0V3a1 1 0 0 1 1-1zm0 30a7 7 0 1 0 0-14 7 7 0 0 0 0 14zm1-12a4 4 0 1 1-8 0 4 4 0 0 1 8 0z" />
        </svg>
      )}
    </button>
  );
}
