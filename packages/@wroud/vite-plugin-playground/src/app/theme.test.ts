import { afterEach, describe, expect, test, vi } from "vitest";
import { THEME_STORAGE_KEY, themeInitScript, toggleTheme } from "./theme.js";

function runInitScript(getItem: (key: string) => string | null): string[] {
  const classes = new Set<string>();
  const document = {
    documentElement: {
      classList: { add: (name: string) => classes.add(name) },
    },
  };
  new Function("localStorage", "document", themeInitScript)(
    { getItem },
    document,
  );
  return [...classes];
}

interface BrowserOptions {
  classes?: string[];
  prefersDark?: boolean;
  reducedMotion?: boolean;
  viewTransition?: boolean;
  setItem?: (key: string, value: string) => void;
}

function stubBrowser({
  classes = [],
  prefersDark = false,
  reducedMotion = true,
  viewTransition = false,
  setItem = () => {},
}: BrowserOptions = {}) {
  const classList = new Set(classes);
  const storage = new Map<string, string>();
  const startViewTransition = vi.fn((update: () => void) => update());
  vi.stubGlobal("document", {
    documentElement: {
      classList: {
        contains: (name: string) => classList.has(name),
        add: (name: string) => classList.add(name),
        remove: (...names: string[]) =>
          names.forEach((name) => classList.delete(name)),
      },
    },
    ...(viewTransition ? { startViewTransition } : {}),
  });
  vi.stubGlobal("window", {
    matchMedia: (query: string) => ({
      matches: query.includes("reduced-motion") ? reducedMotion : prefersDark,
    }),
  });
  vi.stubGlobal("localStorage", {
    setItem: (key: string, value: string) => {
      setItem(key, value);
      storage.set(key, value);
    },
  });
  return { classList, storage, startViewTransition };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("themeInitScript", () => {
  test.each([
    ["dark", ["dark"]],
    ["light", ["light"]],
    [null, []],
    ["unknown", []],
  ])("stored %s marks %j", (stored, expected) => {
    expect(
      runInitScript((key) => (key === THEME_STORAGE_KEY ? stored : null)),
    ).toEqual(expected);
  });

  test("ignores storage access errors", () => {
    expect(
      runInitScript(() => {
        throw new Error("denied");
      }),
    ).toEqual([]);
  });
});

describe("toggleTheme", () => {
  test.each([
    [[], false, "dark"],
    [[], true, "light"],
    [["dark"], false, "light"],
    [["light"], true, "dark"],
  ])(
    "from classes %j with system dark %s switches to %s",
    (classes, prefersDark, expected) => {
      const browser = stubBrowser({ classes, prefersDark });
      toggleTheme();
      expect([...browser.classList]).toEqual([expected]);
      expect(browser.storage.get(THEME_STORAGE_KEY)).toBe(expected);
    },
  );

  test("toggles back on a second call", () => {
    const browser = stubBrowser();
    toggleTheme();
    toggleTheme();
    expect([...browser.classList]).toEqual(["light"]);
  });

  test("uses a view transition unless reduced motion is preferred", () => {
    const animated = stubBrowser({
      viewTransition: true,
      reducedMotion: false,
    });
    toggleTheme();
    expect(animated.startViewTransition).toHaveBeenCalledOnce();

    const reduced = stubBrowser({ viewTransition: true, reducedMotion: true });
    toggleTheme();
    expect(reduced.startViewTransition).not.toHaveBeenCalled();
    expect([...reduced.classList]).toEqual(["dark"]);
  });

  test("applies the theme when storage throws", () => {
    const browser = stubBrowser({
      setItem: () => {
        throw new Error("denied");
      },
    });
    expect(() => toggleTheme()).not.toThrow();
    expect([...browser.classList]).toEqual(["dark"]);
  });
});
