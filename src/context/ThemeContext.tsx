import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

export type LightingTheme = 'day' | 'night';

interface ThemeContextValue {
  theme: LightingTheme;
  isManualOverride: boolean;
  setTheme: (next: LightingTheme) => void;
  toggleTheme: () => void;
  resetToAutoTime: () => void;
}

const STORAGE_KEY = 'amer-theme';

const THEME_TEXTURES = [
  '/textures/wood-oak-day.webp',
  '/textures/wood-walnut-night.webp',
  '/textures/paper-cotton-day.webp',
  '/textures/paper-parchment-night.webp',
  '/textures/sky-day-clouds.webp',
  '/textures/sky-night-clouds.webp',
] as const;

let texturesPreloaded = false;

/**
 * Fetches and decodes opposite-theme textures offscreen once the page is idle,
 * preventing mobile cold-decode flicker/glitches on the very first Day/Night tap.
 */
function preloadThemeTextures(): void {
  if (texturesPreloaded || typeof window === 'undefined') return;
  texturesPreloaded = true;

  THEME_TEXTURES.forEach((src) => {
    const img = new Image();
    img.decoding = 'async';
    img.src = src;
    if (typeof img.decode === 'function') {
      img.decode().catch(() => undefined);
    }
  });
}

function detectLocalTimeTheme(): LightingTheme {
  const hour = new Date().getHours();
  return hour >= 6 && hour < 18 ? 'day' : 'night';
}

function readStoredTheme(): LightingTheme | null {
  try {
    const stored = sessionStorage.getItem(STORAGE_KEY);
    if (stored === 'day' || stored === 'night') {
      return stored;
    }
  } catch {
    // sessionStorage may be unavailable in restricted contexts
  }
  return null;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const initialStored = readStoredTheme();

  const [theme, setThemeState] = useState<LightingTheme>(
    () => initialStored ?? detectLocalTimeTheme(),
  );
  const [isManualOverride, setIsManualOverride] = useState<boolean>(
    () => initialStored !== null,
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  // Silently preload & GPU-decode opposite-theme textures after initial paint
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (typeof win.requestIdleCallback === 'function') {
      const id = win.requestIdleCallback(() => preloadThemeTextures(), {
        timeout: 1200,
      });
      return () => win.cancelIdleCallback?.(id);
    }

    const timer = window.setTimeout(preloadThemeTextures, 450);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (isManualOverride) return;

    const intervalId = window.setInterval(() => {
      const nextAuto = detectLocalTimeTheme();
      setThemeState((current) => (current === nextAuto ? current : nextAuto));
    }, 60_000);

    return () => window.clearInterval(intervalId);
  }, [isManualOverride]);

  const setTheme = useCallback((next: LightingTheme) => {
    setThemeState(next);
    setIsManualOverride(true);
    try {
      sessionStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((current) => {
      const next: LightingTheme = current === 'day' ? 'night' : 'day';
      setIsManualOverride(true);
      try {
        sessionStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const resetToAutoTime = useCallback(() => {
    setIsManualOverride(false);
    setThemeState(detectLocalTimeTheme());
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      isManualOverride,
      setTheme,
      toggleTheme,
      resetToAutoTime,
    }),
    [theme, isManualOverride, setTheme, toggleTheme, resetToAutoTime],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
