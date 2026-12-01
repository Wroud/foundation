export const THEME_STORAGE_KEY = "playground-theme";

export const themeInitScript = `try{var t=localStorage.getItem(${JSON.stringify(
  THEME_STORAGE_KEY,
)});if(t==="light"||t==="dark"){document.documentElement.classList.add(t)}}catch(e){}`;

function isDarkTheme(): boolean {
  const classes = document.documentElement.classList;
  if (classes.contains("dark")) return true;
  if (classes.contains("light")) return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function applyNextTheme(): void {
  const next = isDarkTheme() ? "light" : "dark";
  const classes = document.documentElement.classList;
  classes.remove("light", "dark");
  classes.add(next);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, next);
  } catch {}
}

export function toggleTheme(): void {
  if (
    typeof document.startViewTransition === "function" &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    document.startViewTransition(applyNextTheme);
  } else {
    applyNextTheme();
  }
}
