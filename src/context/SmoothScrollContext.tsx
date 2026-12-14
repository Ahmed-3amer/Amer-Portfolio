import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

interface SmoothScrollContextValue {
  /** Pause Lenis without touching html/body overflow (e.g. route transitions) */
  stopScroll: (lockId?: string) => void;
  startScroll: (lockId?: string) => void;
  /** Full reference-counted modal/drawer scroll lock (Lenis + html/body overflow) */
  lockScroll: (lockId: string) => void;
  unlockScroll: (lockId: string) => void;
  scrollTo: (target: string | number | HTMLElement, immediate?: boolean) => void;
}

const SmoothScrollContext = createContext<SmoothScrollContextValue | null>(null);

export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const lenisLocksRef = useRef<Set<string>>(new Set());
  const overflowLocksRef = useRef<Set<string>>(new Set());

  const syncScrollLocks = useCallback(() => {
    const isOverflowLocked = overflowLocksRef.current.size > 0;
    const isLenisLocked = lenisLocksRef.current.size > 0;

    document.documentElement.style.overflow = isOverflowLocked ? 'hidden' : '';
    document.body.style.overflow = isOverflowLocked ? 'hidden' : '';

    if (lenisRef.current) {
      if (isLenisLocked || document.hidden) {
        lenisRef.current.stop();
      } else {
        lenisRef.current.resize();
        lenisRef.current.start();
      }
    }
  }, []);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 0.92,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1.05,
      touchMultiplier: 1.4,
    });

    lenisRef.current = lenis;
    lenis.on('scroll', ScrollTrigger.update);

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    // Pause smooth scroll engine when browser tab is hidden to save CPU & battery
    const handleVisibilityChange = () => {
      if (document.hidden) {
        lenis.stop();
      } else if (lenisLocksRef.current.size === 0) {
        lenis.resize();
        lenis.start();
      }
    };

    // Debounced ScrollTrigger recalculation on real viewport resize / orientation change
    // (ignores mobile address-bar height-only changes so pinned scenes and windows never jump)
    let lastWidth = window.innerWidth;
    let resizeTimer: number | undefined;
    const handleResize = () => {
      const currentWidth = window.innerWidth;
      if (currentWidth < 1024 && Math.abs(currentWidth - lastWidth) < 2) {
        return;
      }
      lastWidth = currentWidth;
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        ScrollTrigger.refresh();
      }, 180);
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('resize', handleResize, { passive: true });

    // Apply any locks registered before Lenis initialized
    syncScrollLocks();

    return () => {
      window.clearTimeout(resizeTimer);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('resize', handleResize);
      gsap.ticker.remove(onTick);
      lenis.off('scroll', ScrollTrigger.update);
      lenis.destroy();
      lenisRef.current = null;
      lenisLocksRef.current.clear();
      overflowLocksRef.current.clear();
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    };
  }, [syncScrollLocks]);

  const stopScroll = useCallback(
    (lockId = 'transition') => {
      lenisLocksRef.current.add(lockId);
      syncScrollLocks();
    },
    [syncScrollLocks],
  );

  const startScroll = useCallback(
    (lockId = 'transition') => {
      lenisLocksRef.current.delete(lockId);
      syncScrollLocks();
    },
    [syncScrollLocks],
  );

  const lockScroll = useCallback(
    (lockId: string) => {
      overflowLocksRef.current.add(lockId);
      lenisLocksRef.current.add(lockId);
      syncScrollLocks();
    },
    [syncScrollLocks],
  );

  const unlockScroll = useCallback(
    (lockId: string) => {
      overflowLocksRef.current.delete(lockId);
      lenisLocksRef.current.delete(lockId);
      syncScrollLocks();
    },
    [syncScrollLocks],
  );

  const scrollTo = useCallback(
    (target: string | number | HTMLElement, immediate = false) => {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(target, { immediate, force: immediate });
        if (immediate) {
          lenisRef.current.resize();
        }
        return;
      }
      if (typeof target === 'number') {
        window.scrollTo({ top: target, behavior: immediate ? 'auto' : 'smooth' });
      } else if (typeof target === 'string') {
        document.querySelector(target)?.scrollIntoView({
          behavior: immediate ? 'auto' : 'smooth',
        });
      } else {
        target.scrollIntoView({ behavior: immediate ? 'auto' : 'smooth' });
      }
    },
    [],
  );

  const value = useMemo<SmoothScrollContextValue>(
    () => ({ stopScroll, startScroll, lockScroll, unlockScroll, scrollTo }),
    [stopScroll, startScroll, lockScroll, unlockScroll, scrollTo],
  );

  return (
    <SmoothScrollContext.Provider value={value}>
      {children}
    </SmoothScrollContext.Provider>
  );
}

export function useSmoothScroll(): SmoothScrollContextValue {
  const context = useContext(SmoothScrollContext);
  if (!context) {
    throw new Error('useSmoothScroll must be used within SmoothScrollProvider');
  }
  return context;
}
