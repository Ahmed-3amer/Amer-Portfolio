import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useLocation, type Location } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useSmoothScroll } from '@/context/SmoothScrollContext';
import { PROFILE } from '@/data/profile';
import { getProjectBySlug } from '@/data/projects';
import { preloadRouteChunk } from '@/routeLoaders';

function getRouteLabel(pathname: string): string {
  if (pathname === '/') return '00 / Studio Desk';
  if (pathname === '/work') return '01 / Selected Work';
  if (pathname.startsWith('/work/')) {
    const slug = pathname.replace('/work/', '');
    const project = getProjectBySlug(slug);
    return project
      ? `${project.index} / ${project.shortTitle}`
      : 'Project Dossier';
  }
  if (pathname === '/about') return '02 / Studio Perspective';
  if (pathname === '/contact') return '03 / Direct Correspondence';
  return PROFILE.name;
}

function getDocumentTitle(pathname: string): string {
  if (pathname === '/') return `${PROFILE.name} — ${PROFILE.role}`;
  if (pathname === '/work') return `Selected Work — ${PROFILE.name}`;
  if (pathname.startsWith('/work/')) {
    const slug = pathname.replace('/work/', '');
    const project = getProjectBySlug(slug);
    return project
      ? `${project.shortTitle} — ${PROFILE.name}`
      : `Project Dossier — ${PROFILE.name}`;
  }
  if (pathname === '/about') return `About — ${PROFILE.name}`;
  if (pathname === '/contact') return `Contact — ${PROFILE.name}`;
  return `${PROFILE.name} — ${PROFILE.role}`;
}

interface PageTransitionProps {
  children: (displayLocation: Location) => ReactNode;
}

/**
 * Physical Archival Paper-Sheet Route Transition Controller.
 * Keeps the continuous wooden studio & lighting atmosphere alive across routes
 * with zero mid-transition aborts, preloaded lazy chunks, and synchronized
 * ScrollTrigger refresh after the incoming route mounts.
 */
export function PageTransition({ children }: PageTransitionProps) {
  const location = useLocation();
  const [displayLocation, setDisplayLocation] = useState<Location>(location);
  const [transitionLabel, setTransitionLabel] = useState<string>(() =>
    getRouteLabel(location.pathname),
  );

  const sheetRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const displayPathnameRef = useRef<string>(location.pathname);
  const transitionIdRef = useRef<number>(0);
  const activeTlRef = useRef<gsap.core.Timeline | null>(null);
  const { scrollTo, stopScroll, startScroll } = useSmoothScroll();

  useEffect(() => {
    document.title = getDocumentTitle(location.pathname);
  }, [location.pathname]);

  useLayoutEffect(() => {
    if (sheetRef.current) {
      gsap.set(sheetRef.current, { yPercent: 100, force3D: true });
    }
  }, []);

  // Unmount-only safety cleanup so mid-transition setDisplayLocation never aborts Phase 2
  useEffect(() => {
    return () => {
      transitionIdRef.current += 1;
      activeTlRef.current?.kill();
      activeTlRef.current = null;
      startScroll();
    };
  }, [startScroll]);

  useEffect(() => {
    if (location.pathname === displayPathnameRef.current) {
      // If user navigated back to the current route mid-transition, cancel cleanly
      if (activeTlRef.current) {
        transitionIdRef.current += 1;
        activeTlRef.current.kill();
        activeTlRef.current = null;
        if (sheetRef.current) {
          gsap.to(sheetRef.current, {
            yPercent: 100,
            duration: 0.24,
            ease: 'power2.out',
            force3D: true,
          });
        }
        startScroll();
      }
      return;
    }

    const currentTransitionId = ++transitionIdRef.current;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    if (prefersReducedMotion || !sheetRef.current) {
      preloadRouteChunk(location.pathname)
        .catch(() => undefined)
        .finally(() => {
          if (transitionIdRef.current !== currentTransitionId) return;
          displayPathnameRef.current = location.pathname;
          setDisplayLocation(location);
          scrollTo(0, true);
          window.scrollTo(0, 0);
          requestAnimationFrame(() => {
            requestAnimationFrame(() => ScrollTrigger.refresh());
          });
        });
      return;
    }

    const sheet = sheetRef.current;
    const label = labelRef.current;
    const content = contentRef.current;

    activeTlRef.current?.kill();
    gsap.killTweensOf([sheet, label, content].filter(Boolean));

    setTransitionLabel(getRouteLabel(location.pathname));
    stopScroll();

    // Start downloading lazy route chunk immediately while sheet sweeps up
    const chunkReadyPromise = preloadRouteChunk(location.pathname).catch(
      () => undefined,
    );

    // Phase 1: Physical Archival Paper Sheet rises cleanly from below to cover viewport
    const coverDonePromise = new Promise<void>((resolve) => {
      const coverTl = gsap.timeline({
        onComplete: () => resolve(),
      });
      activeTlRef.current = coverTl;

      coverTl.fromTo(
        sheet,
        { yPercent: 100 },
        {
          yPercent: 0,
          duration: 0.36,
          ease: 'power3.inOut',
          force3D: true,
        },
        0,
      );

      if (label) {
        coverTl.fromTo(
          label,
          { opacity: 0, y: 12 },
          {
            opacity: 1,
            y: 0,
            duration: 0.22,
            ease: 'power2.out',
            force3D: true,
          },
          0.14,
        );
      }
    });

    // Wait until BOTH full sheet coverage AND lazy route chunk download are ready
    Promise.all([coverDonePromise, chunkReadyPromise]).then(() => {
      if (transitionIdRef.current !== currentTransitionId) return;

      displayPathnameRef.current = location.pathname;
      setDisplayLocation(location);
      scrollTo(0, true);
      window.scrollTo(0, 0);

      // Give React two frames to mount the incoming route DOM, then refresh ScrollTrigger & reveal
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (transitionIdRef.current !== currentTransitionId) return;

          ScrollTrigger.refresh();

          const revealTl = gsap.timeline({
            onComplete: () => {
              if (transitionIdRef.current !== currentTransitionId) return;
              gsap.set(sheet, { yPercent: 100, force3D: true });
              activeTlRef.current = null;
              startScroll();
            },
          });
          activeTlRef.current = revealTl;

          if (label) {
            revealTl.to(
              label,
              {
                opacity: 0,
                y: -10,
                duration: 0.16,
                ease: 'power2.in',
                force3D: true,
              },
              0,
            );
          }

          // Phase 2: Archival Paper Sheet sweeps smoothly upward revealing the mounted route
          revealTl.to(
            sheet,
            {
              yPercent: -100,
              duration: 0.44,
              ease: 'power3.out',
              force3D: true,
            },
            0.04,
          );

          if (content) {
            revealTl.fromTo(
              content,
              { opacity: 0.9, y: 14 },
              {
                opacity: 1,
                y: 0,
                duration: 0.38,
                ease: 'power3.out',
                clearProps: 'transform,opacity',
                force3D: true,
              },
              0.06,
            );
          }
        });
      });
    });
  }, [location, scrollTo, stopScroll, startScroll]);

  return (
    <>
      <div ref={contentRef} className="w-full">
        {children(displayLocation)}
      </div>

      {/* Physical Archival Paper Transition Sheet (GPU-only transform, zero white flash) */}
      <div
        ref={sheetRef}
        aria-hidden="true"
        className="archival-paper pointer-events-none fixed inset-0 z-45 flex flex-col justify-between border-t-2 px-6 py-10 will-change-transform md:px-14"
        style={{
          borderColor: 'var(--brass)',
          boxShadow: '0 -24px 56px -14px var(--wood-shadow)',
          transform: 'translate3d(0, 100%, 0)',
        }}
      >
        <div className="flex items-center justify-between">
          <span
            className="font-mono-tech text-[11px] tracking-[0.22em] uppercase"
            style={{ color: 'var(--ink-muted)' }}
          >
            {PROFILE.name} · Studio
          </span>
          <span
            className="font-mono-tech text-[11px] tracking-[0.2em] uppercase"
            style={{ color: 'var(--brass)' }}
          >
            {PROFILE.role}
          </span>
        </div>

        <div ref={labelRef} className="my-auto text-center">
          <p
            className="font-mono-tech text-[11px] tracking-[0.26em] uppercase"
            style={{ color: 'var(--brass)' }}
          >
            Opening Folio
          </p>
          <p
            className="font-display mt-3 text-[clamp(2.2rem,5vw,4.4rem)] italic"
            style={{ color: 'var(--ink-primary)' }}
          >
            {transitionLabel}
          </p>
        </div>

        <div
          className="h-px w-full"
          style={{ backgroundColor: 'var(--hairline)' }}
        />
      </div>
    </>
  );
}
