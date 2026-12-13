import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { ProjectOriginBadge } from '@/components/ProjectOriginBadge';
import {
  computeArcCardPose,
  getArcLayoutMetrics,
  type ArcLayoutMetrics,
} from '@/components/home/skyArcMath';
import { useSmoothScroll } from '@/context/SmoothScrollContext';
import {
  FORMATTED_PROJECT_COUNT,
  getActiveProjectOrigins,
  PROJECTS,
} from '@/data/projects';

export function WindowSkyShowcase() {
  const navigate = useNavigate();
  const { scrollTo } = useSmoothScroll();

  const [activeIndex, setActiveIndex] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [metrics, setMetrics] = useState<ArcLayoutMetrics>(() =>
    getArcLayoutMetrics(
      typeof window !== 'undefined' ? window.innerWidth : 1440,
      typeof window !== 'undefined' ? window.innerHeight : 900,
      PROJECTS.length,
    ),
  );

  const triggerRef = useRef<HTMLElement>(null);
  const skyLayerRef = useRef<HTMLDivElement>(null);
  const wallAssemblyRef = useRef<HTMLDivElement>(null);
  const indoorTextRef = useRef<HTMLDivElement>(null);
  const skyHeaderRef = useRef<HTMLDivElement>(null);
  const arcStageRef = useRef<HTMLDivElement>(null);
  const skyCaptionRef = useRef<HTMLDivElement>(null);
  const exitWarmEdgeRef = useRef<HTMLDivElement>(null);

  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const veilRefs = useRef<(HTMLDivElement | null)[]>([]);
  const metricsRef = useRef<ArcLayoutMetrics>(metrics);
  const activeIndexRef = useRef<number>(0);
  const activeFloatRef = useRef<number>(0);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);
  const phaseRangeRef = useRef<{ arcStart: number; arcEnd: number }>({
    arcStart: 0.28,
    arcEnd: 0.93,
  });

  const activeOrigins = useMemo(() => getActiveProjectOrigins(), []);
  const projectCount = PROJECTS.length;
  const maxStep = Math.max(projectCount - 1, 1);

  const applyArcPoses = useCallback(
    (activeFloat: number, currentMetrics: ArcLayoutMetrics) => {
      activeFloatRef.current = activeFloat;

      for (let i = 0; i < projectCount; i++) {
        const cardEl = cardRefs.current[i];
        if (!cardEl) continue;

        const pose = computeArcCardPose(i, activeFloat, projectCount, currentMetrics);

        cardEl.style.transform = `translate3d(${pose.x.toFixed(2)}px, ${pose.y.toFixed(2)}px, ${pose.z.toFixed(2)}px) rotateY(${pose.rotateY.toFixed(2)}deg) scale(${pose.scale.toFixed(4)})`;
        cardEl.style.opacity = pose.opacity.toFixed(3);
        cardEl.style.zIndex = String(pose.zIndex);
        cardEl.style.visibility = pose.isVisible ? 'visible' : 'hidden';
        cardEl.style.pointerEvents = pose.isVisible ? 'auto' : 'none';

        const veilEl = veilRefs.current[i];
        if (veilEl) {
          veilEl.style.opacity = pose.veilOpacity.toFixed(3);
        }
      }

      const nearest = Math.min(
        projectCount - 1,
        Math.max(0, Math.round(activeFloat)),
      );
      if (nearest !== activeIndexRef.current) {
        activeIndexRef.current = nearest;
        setActiveIndex(nearest);
      }
    },
    [projectCount],
  );

  // Keep layout metrics responsive on real viewport resize (ignoring mobile URL-bar height jitter)
  useEffect(() => {
    let lastWidth = window.innerWidth;

    const syncMetrics = (force = false) => {
      const currentWidth = window.innerWidth;
      if (!force && currentWidth < 1024 && Math.abs(currentWidth - lastWidth) < 2) {
        return;
      }
      lastWidth = currentWidth;
      const next = getArcLayoutMetrics(
        currentWidth,
        window.innerHeight,
        projectCount,
      );
      metricsRef.current = next;
      setMetrics(next);
      applyArcPoses(activeFloatRef.current, next);
    };

    const handleResize = () => syncMetrics(false);

    syncMetrics(true);
    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, [applyArcPoses, projectCount]);

  // Unified responsive GSAP ScrollTrigger: Window Push-Through -> Open Sky Convex 3D Semicircle -> Return to Studio
  useEffect(() => {
    const scopeEl = triggerRef.current;
    if (!scopeEl) return;

    const mm = gsap.matchMedia();

    mm.add(
      {
        isDesktop: '(min-width: 768px)',
        isMobile: '(max-width: 767px)',
        reduceMotion: '(prefers-reduced-motion: reduce)',
      },
      (context) => {
        if (!triggerRef.current) return;

        const { isMobile = false, reduceMotion = false } =
          context.conditions ?? {};
        setReducedMotion(reduceMotion);

        if (reduceMotion) {
          if (wallAssemblyRef.current) {
            wallAssemblyRef.current.style.opacity = '0';
            wallAssemblyRef.current.style.visibility = 'hidden';
          }
          if (skyHeaderRef.current) {
            skyHeaderRef.current.style.opacity = '1';
            skyHeaderRef.current.style.visibility = 'visible';
          }
          if (arcStageRef.current) {
            arcStageRef.current.style.opacity = '1';
            arcStageRef.current.style.visibility = 'visible';
          }
          if (skyCaptionRef.current) {
            skyCaptionRef.current.style.opacity = '1';
            skyCaptionRef.current.style.visibility = 'visible';
          }
          applyArcPoses(activeFloatRef.current, metricsRef.current);
          return;
        }

        // Dynamically scaled scroll pacing based on project count
        const windowPhaseVh = isMobile ? 88 : 118;
        const revealPhaseVh = isMobile ? 34 : 44;
        const arcPhaseVh = maxStep * (isMobile ? 64 : 78);
        const exitHoldVh = isMobile ? 28 : 38;
        const totalScrollVh =
          windowPhaseVh + revealPhaseVh + arcPhaseVh + exitHoldVh;

        const revealStart = windowPhaseVh / totalScrollVh;
        const arcStart = (windowPhaseVh + revealPhaseVh) / totalScrollVh;
        const arcEnd =
          (windowPhaseVh + revealPhaseVh + arcPhaseVh) / totalScrollVh;

        phaseRangeRef.current = { arcStart, arcEnd };

      // Initial hidden state (autoAlpha disables clicks/focus while still inside the window)
      gsap.set([skyHeaderRef.current, skyCaptionRef.current], {
        autoAlpha: 0,
        y: 16,
      });
      gsap.set(arcStageRef.current, {
        autoAlpha: 0,
        scale: 0.9,
        y: 18,
      });
      gsap.set(exitWarmEdgeRef.current, {
        opacity: 0,
      });

      // Pose initial semicircle cleanly at Solution Group (index 0)
      applyArcPoses(0, metricsRef.current);

      const arcProxy = { value: 0 };

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: triggerRef.current,
          start: 'top top',
          end: `+=${totalScrollVh}%`,
          pin: true,
          scrub: 0.5,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onRefresh: () => {
            const refreshedMetrics = getArcLayoutMetrics(
              window.innerWidth,
              window.innerHeight,
              projectCount,
            );
            metricsRef.current = refreshedMetrics;
            setMetrics(refreshedMetrics);
            applyArcPoses(arcProxy.value, refreshedMetrics);
          },
        },
      });

      scrollTriggerRef.current = tl.scrollTrigger ?? null;

      // 1) Indoor captions gently lift and fade out
      if (indoorTextRef.current) {
        tl.to(
          indoorTextRef.current,
          {
            opacity: 0,
            y: -22,
            duration: revealStart * 0.36,
            ease: 'power1.in',
          },
          0,
        );
      }

      // 2) Camera pushes smoothly THROUGH the open central glass bay
      if (wallAssemblyRef.current) {
        tl.fromTo(
          wallAssemblyRef.current,
          { scale: 1, opacity: 1 },
          {
            scale: isMobile ? 4.4 : 5.4,
            duration: revealStart * 0.96,
            ease: 'power2.inOut',
            force3D: true,
          },
          revealStart * 0.04,
        );

        tl.to(
          wallAssemblyRef.current,
          {
            opacity: 0,
            duration: revealStart * 0.26,
            ease: 'power1.out',
          },
          revealStart * 0.72,
        );
      }

      // 3) Photographic sky stays completely continuous, expanding with gentle optical depth
      if (skyLayerRef.current) {
        tl.fromTo(
          skyLayerRef.current,
          { scale: 1.02, yPercent: 0 },
          {
            scale: 1.12,
            yPercent: -2.6,
            duration: 1,
            ease: 'none',
            force3D: true,
          },
          0,
        );
      }

      // 4) Convex 3D Semicircle & concise sky HUD emerge directly into the open sky
      const revealDuration = Math.max(arcStart - revealStart * 0.86, 0.06);

      if (arcStageRef.current) {
        tl.to(
          arcStageRef.current,
          {
            autoAlpha: 1,
            scale: 1,
            y: 0,
            duration: revealDuration,
            ease: 'power2.out',
            force3D: true,
          },
          revealStart * 0.86,
        );
      }

      if (skyHeaderRef.current) {
        tl.to(
          skyHeaderRef.current,
          {
            autoAlpha: 1,
            y: 0,
            duration: revealDuration * 0.85,
            ease: 'power2.out',
            force3D: true,
          },
          revealStart * 0.92,
        );
      }

      if (skyCaptionRef.current) {
        tl.to(
          skyCaptionRef.current,
          {
            autoAlpha: 1,
            y: 0,
            duration: revealDuration * 0.85,
            ease: 'power2.out',
            force3D: true,
          },
          revealStart * 0.96,
        );
      }

      // 5) Smooth scroll-scrubbed rotation through every project on the convex semicircle
      if (projectCount > 1) {
        tl.to(
          arcProxy,
          {
            value: projectCount - 1,
            duration: arcEnd - arcStart,
            ease: 'none',
            onUpdate: () => {
              applyArcPoses(arcProxy.value, metricsRef.current);
            },
          },
          arcStart,
        );
      }

      // 6) Subtle warm edge dissolve only at the very end to bridge seamlessly back to Act III wood desk
      if (exitWarmEdgeRef.current) {
        tl.to(
          exitWarmEdgeRef.current,
          {
            opacity: 1,
            duration: Math.max(1 - arcEnd, 0.04),
            ease: 'power1.in',
          },
          arcEnd,
        );
      }

        return () => {
          scrollTriggerRef.current = null;
        };
      },
      scopeEl,
    );

    return () => {
      scrollTriggerRef.current = null;
      mm.revert();
    };
  }, [applyArcPoses, maxStep, projectCount]);

  // Smoothly focus any project by scrolling to its exact centered slot (or jumping directly in reduced motion)
  const focusProjectAtIndex = useCallback(
    (targetIndex: number) => {
      const clamped = Math.min(projectCount - 1, Math.max(0, targetIndex));

      if (reducedMotion || !scrollTriggerRef.current) {
        applyArcPoses(clamped, metricsRef.current);
        return;
      }

      const st = scrollTriggerRef.current;
      const { arcStart, arcEnd } = phaseRangeRef.current;
      const ratio = maxStep > 0 ? clamped / maxStep : 0;
      const targetProgress = arcStart + ratio * (arcEnd - arcStart);
      const targetScrollY = st.start + targetProgress * (st.end - st.start);

      scrollTo(targetScrollY);
    },
    [applyArcPoses, maxStep, projectCount, reducedMotion, scrollTo],
  );

  const handleCardClick = useCallback(
    (index: number, slug: string) => {
      if (index === activeIndexRef.current) {
        navigate(`/work/${slug}`);
      } else {
        focusProjectAtIndex(index);
      }
    },
    [focusProjectAtIndex, navigate],
  );

  const activeProject = PROJECTS[activeIndex] ?? PROJECTS[0];

  return (
    <section
      id="selected-work"
      ref={triggerRef}
      aria-label="Stepping through the studio window into selected work"
      className="relative h-svh min-h-[600px] w-full overflow-hidden"
    >
      <div className="relative h-full w-full overflow-hidden">
        {/* Layer 1: Untouched Photographic Day & Night Sky */}
        <div
          ref={skyLayerRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 will-change-transform"
        >
          <div className="sky-plate sky-plate-day" />
          <div className="sky-plate sky-plate-night" />
        </div>

        {/* Gentle Bottom Horizon Bridge (invisible during showcase, fades in only as you exit to Act III) */}
        <div
          ref={exitWarmEdgeRef}
          aria-hidden="true"
          className="surface-transition pointer-events-none absolute inset-x-0 bottom-0 z-10 h-28"
          style={{
            background:
              'linear-gradient(to bottom, transparent 0%, var(--wood-base) 100%)',
          }}
        />

        {/* Layer 2A: Quiet Top Sky Header — independently pinned at top */}
        <div
          ref={skyHeaderRef}
          className="absolute inset-x-0 top-0 z-20 flex w-full flex-wrap items-center justify-between gap-x-6 gap-y-2 px-6 pt-[106px] pr-6 will-change-transform md:px-14 md:pt-[86px] md:pr-44 lg:pr-48"
        >
          <div className="flex items-center gap-3">
            <span
              className="font-mono-tech text-[10px] font-medium tracking-[0.24em] uppercase md:text-[11px]"
              style={{ color: 'var(--brass)' }}
            >
              Selected Work
            </span>
            <span
              aria-hidden="true"
              className="h-3 w-px"
              style={{ backgroundColor: 'var(--hairline)' }}
            />
            <span
              className="font-mono-tech text-[10px] tracking-[0.2em] tabular-nums uppercase md:text-[11px]"
              style={{ color: 'var(--ink-primary)' }}
            >
              {activeProject.index} / {FORMATTED_PROJECT_COUNT}
            </span>
          </div>

          {/* Honest, non-traditional visual legend distinguishing Client Work vs Practice Builds */}
          <div
            aria-label="Project origin breakdown"
            className="hidden items-center gap-5 sm:flex"
          >
            {activeOrigins.map((entry) => (
              <span
                key={entry.meta.id}
                className="font-mono-tech inline-flex items-center text-[10px] tracking-[0.18em] uppercase"
                style={{
                  color:
                    entry.meta.indicator === 'solid'
                      ? 'var(--ink-primary)'
                      : 'var(--ink-secondary)',
                }}
              >
                <span>
                  {entry.formattedCount} {entry.meta.pluralLabel}
                </span>
              </span>
            ))}
          </div>
        </div>

        {/* Layer 2B: Full-Width Convex 3D Semicircle Showcase — locked vertically, 100% decoupled from caption line count */}
        <div
          ref={arcStageRef}
          className="pointer-events-none absolute inset-0 z-20 overflow-visible will-change-transform"
        >
          <div
            className="relative h-full w-full"
            style={{
              perspective: `${metrics.perspective}px`,
              perspectiveOrigin: `50% ${metrics.arcCenterYPercent}%`,
            }}
          >
            <div
              className="relative h-full w-full"
              style={{
                transformStyle: 'preserve-3d',
              }}
            >
              {PROJECTS.map((project, index) => {
                const isActive = index === activeIndex;
                return (
                  <button
                    key={project.slug}
                    ref={(el) => {
                      cardRefs.current[index] = el;
                    }}
                    type="button"
                    onClick={() => handleCardClick(index, project.slug)}
                    aria-label={
                      isActive
                        ? `Open ${project.title} case study`
                        : `Focus ${project.shortTitle} on the showcase`
                    }
                    aria-current={isActive ? 'true' : undefined}
                    className="group absolute left-1/2 cursor-pointer overflow-hidden rounded-[6px] border p-0 text-left will-change-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brass)]"
                    style={{
                      top: `${metrics.arcCenterYPercent}%`,
                      width: `${metrics.cardWidth}px`,
                      height: `${metrics.cardHeight}px`,
                      marginLeft: `${-metrics.cardWidth / 2}px`,
                      marginTop: `${-metrics.cardHeight / 2}px`,
                      backgroundColor: 'var(--outdoor-secondary)',
                      borderColor: isActive
                        ? 'var(--sky-card-active-border)'
                        : 'var(--sky-card-border)',
                      boxShadow: isActive
                        ? '0 28px 64px -18px var(--sky-card-active-shadow), 0 0 0 1px var(--sky-card-active-border)'
                        : '0 18px 40px -18px var(--sky-card-shadow)',
                      backfaceVisibility: 'hidden',
                      WebkitBackfaceVisibility: 'hidden',
                      transition: 'border-color 320ms ease, box-shadow 320ms ease',
                    }}
                  >
                    <img
                      src={project.screenshotPath}
                      alt={`${project.title} live interface preview`}
                      width={1440}
                      height={900}
                      loading={
                        index <= 2 || index >= projectCount - 2
                          ? 'eager'
                          : 'lazy'
                      }
                      decoding="async"
                      draggable={false}
                      className="block h-full w-full object-cover object-top select-none transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                    />

                    {/* Subtle aerial-perspective veil on receding cards (zero blur cost, locked 60fps) */}
                    <div
                      ref={(el) => {
                        veilRefs.current[index] = el;
                      }}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0"
                      style={{
                        backgroundColor: 'var(--sky-aerial-veil)',
                        opacity: isActive ? 0 : 0.16,
                      }}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Layer 2C: Concise Active Project Caption — anchored independently below the arc so variable line counts never shift the arc */}
        <div
          ref={skyCaptionRef}
          className="absolute inset-x-0 top-[62%] bottom-0 z-20 flex flex-col justify-start px-6 pt-2 pb-5 will-change-transform sm:top-[65%] md:top-[70%] md:px-14 md:pt-2 md:pb-8"
        >
          {/* Feather-soft atmospheric wash solely behind the caption for effortless Day/Night legibility */}
          <div
            aria-hidden="true"
            className="surface-transition pointer-events-none absolute inset-x-0 -top-10 bottom-0"
            style={{
              background:
                'radial-gradient(ellipse 68% 95% at 50% 92%, var(--sky-caption-scrim) 0%, transparent 74%)',
            }}
          />

          <div className="relative mx-auto flex w-full max-w-2xl flex-col items-center text-center">
            {/* Origin Badge + Category */}
            <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1">
              <ProjectOriginBadge
                origin={activeProject.origin}
                label={activeProject.engagement}
              />
              <span
                aria-hidden="true"
                className="hidden text-[10px] sm:inline"
                style={{ color: 'var(--ink-muted)' }}
              >
                ·
              </span>
              <span
                className="font-mono-tech text-[10px] tracking-[0.18em] uppercase"
                style={{ color: 'var(--ink-secondary)' }}
              >
                {activeProject.category}
              </span>
            </div>

            {/* Project Title */}
            <h2
              className="font-identity mt-2 text-[clamp(1.3rem,2.45vw,2.15rem)] leading-[1.12] font-semibold tracking-[-0.025em]"
              style={{ color: 'var(--ink-primary)' }}
            >
              <Link
                to={`/work/${activeProject.slug}`}
                className="transition-opacity hover:opacity-75"
              >
                {activeProject.shortTitle}
              </Link>
            </h2>

            {/* Ultra-concise 1-line summary (<10 words) with stable height on mobile so CTA buttons stay steady */}
            <p
              className="mt-1.5 min-h-[2.45rem] max-w-lg text-xs leading-relaxed sm:min-h-[1.5rem] sm:text-sm"
              style={{ color: 'var(--ink-secondary)' }}
            >
              {activeProject.shortCaption}
            </p>

            {/* Primary Case Study CTA + Live Site Link + Minimal Arc Stepper */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-3">
              <Link
                to={`/work/${activeProject.slug}`}
                className="font-mono-tech surface-transition inline-flex items-center gap-2 border px-4 py-2 text-[10px] tracking-[0.18em] uppercase hover:opacity-85 md:text-[11px]"
                style={{
                  backgroundColor: 'var(--ink-primary)',
                  color: 'var(--paper-primary)',
                  borderColor: 'var(--ink-primary)',
                }}
              >
                <span>Case Study</span>
                <ArrowRight size={13} strokeWidth={1.7} aria-hidden="true" />
              </Link>

              <a
                href={activeProject.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono-tech surface-transition inline-flex items-center gap-1.5 border-b pb-0.5 text-[10px] tracking-[0.18em] uppercase hover:opacity-75 md:text-[11px]"
                style={{
                  color: 'var(--ink-primary)',
                  borderColor: 'var(--brass)',
                }}
              >
                <span>Live Site</span>
                <ArrowUpRight
                  size={13}
                  strokeWidth={1.7}
                  style={{ color: 'var(--brass)' }}
                  aria-hidden="true"
                />
              </a>

              <span
                aria-hidden="true"
                className="hidden h-4 w-px sm:inline-block"
                style={{ backgroundColor: 'var(--hairline)' }}
              />

              {/* Subtle Stepper & Project Indicator Dots */}
              <div
                className="flex items-center gap-1.5"
                role="tablist"
                aria-label="Select project in sky showcase"
              >
                <button
                  type="button"
                  onClick={() =>
                    focusProjectAtIndex(
                      activeIndex > 0 ? activeIndex - 1 : projectCount - 1,
                    )
                  }
                  aria-label="Previous project"
                  className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full transition-opacity hover:opacity-70"
                  style={{ color: 'var(--ink-primary)' }}
                >
                  <ChevronLeft size={15} strokeWidth={1.7} aria-hidden="true" />
                </button>

                <div className="flex items-center gap-1.5 px-1">
                  {PROJECTS.map((item, idx) => {
                    const isCurrent = idx === activeIndex;
                    const isClient = item.origin === 'client';
                    return (
                      <button
                        key={item.slug}
                        type="button"
                        role="tab"
                        aria-selected={isCurrent}
                        aria-label={`Show ${item.shortTitle} (${item.engagement})`}
                        onClick={() => focusProjectAtIndex(idx)}
                        className="cursor-pointer rounded-full transition-all duration-300"
                        style={{
                          width: isCurrent ? '22px' : '7px',
                          height: '7px',
                          backgroundColor: isCurrent
                            ? 'var(--brass)'
                            : isClient
                              ? 'var(--ink-primary)'
                              : 'transparent',
                          border:
                            !isCurrent && !isClient
                              ? '1.5px solid var(--ink-primary)'
                              : 'none',
                          opacity: isCurrent ? 1 : 0.42,
                        }}
                      />
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    focusProjectAtIndex(
                      activeIndex < projectCount - 1 ? activeIndex + 1 : 0,
                    )
                  }
                  aria-label="Next project"
                  className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full transition-opacity hover:opacity-70"
                  style={{ color: 'var(--ink-primary)' }}
                >
                  <ChevronRight size={15} strokeWidth={1.7} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Layer 3: Continuous Single-Piece Timber Studio Wall + Open 3-Bay Architectural Gallery Window */}
        <div
          ref={wallAssemblyRef}
          className="pointer-events-none absolute inset-0 z-30 will-change-transform"
          style={{ transformOrigin: '50% 54%' }}
        >
          {/* Single continuous oak/walnut timber wall with exact window opening via evenodd clip-path */}
          <div
            className="studio-timber-panel absolute inset-0 hidden md:block"
            style={{
              clipPath:
                'polygon(evenodd, 0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, 20% 16%, 80% 16%, 80% 80%, 20% 80%, 20% 16%)',
            }}
          />
          <div
            className="studio-timber-panel absolute inset-0 block md:hidden"
            style={{
              clipPath:
                'polygon(evenodd, 0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, 8% 19%, 92% 19%, 92% 76%, 8% 76%, 8% 19%)',
            }}
          />

          {/* Subtle angled sunlight / moonlight shadow washing across the interior timber wall */}
          <div
            aria-hidden="true"
            className="window-cast-shadow hidden md:block"
            style={{
              inset: 0,
              opacity: 0.24,
              clipPath:
                'polygon(evenodd, 0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, 20% 16%, 80% 16%, 80% 80%, 20% 80%, 20% 16%)',
            }}
          />

          {/* Desktop 3-Bay Architectural Window Frame */}
          <div
            className="absolute hidden md:block"
            style={{
              left: '20%',
              right: '20%',
              top: '16%',
              bottom: '20%',
              border: '16px solid var(--window-frame-outer)',
              boxShadow:
                'inset 0 0 0 1px var(--window-frame-inner), inset 14px 14px 36px var(--window-jamb-shadow), 0 24px 48px var(--wood-shadow)',
            }}
          >
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(128deg, transparent 32%, var(--glass-sheen) 47%, transparent 57%)',
              }}
            />
            <div
              className="absolute top-[24%] right-0 left-0 h-[10px]"
              style={{
                backgroundColor: 'var(--window-mullion)',
                boxShadow:
                  'inset 0 1.5px 0 var(--window-frame-inner), 0 4px 14px var(--window-jamb-shadow)',
              }}
            />
            <div
              className="absolute top-0 bottom-0 left-[22%] w-[10px]"
              style={{
                backgroundColor: 'var(--window-mullion)',
                boxShadow:
                  'inset 1.5px 0 0 var(--window-frame-inner), 4px 0 14px var(--window-jamb-shadow)',
              }}
            />
            <div
              className="absolute top-0 right-[22%] bottom-0 w-[10px]"
              style={{
                backgroundColor: 'var(--window-mullion)',
                boxShadow:
                  'inset 1.5px 0 0 var(--window-frame-inner), 4px 0 14px var(--window-jamb-shadow)',
              }}
            />
            <div
              className="absolute -right-7 -bottom-6 -left-7 h-4"
              style={{
                backgroundColor: 'var(--window-sill)',
                borderTop: '1px solid var(--window-frame-inner)',
                boxShadow: '0 12px 26px var(--wood-shadow)',
              }}
            />
          </div>

          {/* Mobile Architectural Window Frame */}
          <div
            className="absolute block md:hidden"
            style={{
              left: '8%',
              right: '8%',
              top: '19%',
              bottom: '24%',
              border: '11px solid var(--window-frame-outer)',
              boxShadow:
                'inset 0 0 0 1px var(--window-frame-inner), inset 10px 10px 24px var(--window-jamb-shadow)',
            }}
          >
            <div
              className="absolute top-[25%] right-0 left-0 h-[8px]"
              style={{
                backgroundColor: 'var(--window-mullion)',
                boxShadow: 'inset 0 1px 0 var(--window-frame-inner)',
              }}
            />
            <div
              className="absolute top-0 bottom-0 left-[22%] w-[7px]"
              style={{
                backgroundColor: 'var(--window-mullion)',
                boxShadow: 'inset 1px 0 0 var(--window-frame-inner)',
              }}
            />
            <div
              className="absolute top-0 right-[22%] bottom-0 w-[7px]"
              style={{
                backgroundColor: 'var(--window-mullion)',
                boxShadow: 'inset 1px 0 0 var(--window-frame-inner)',
              }}
            />
            <div
              className="absolute -right-4 -bottom-4 -left-4 h-3"
              style={{
                backgroundColor: 'var(--window-sill)',
                borderTop: '1px solid var(--window-frame-inner)',
              }}
            />
          </div>

          {/* Indoor Editorial Captions: Desktop splits eyebrow above & quote below; Mobile groups both cleanly in the open timber wall beneath the windowsill */}
          <div
            ref={indoorTextRef}
            className="absolute inset-x-0 inset-y-0 flex flex-col justify-end px-6 py-7 md:justify-between md:px-14 md:py-9"
          >
            <div className="hidden pt-6 text-center md:block">
              <p
                className="font-mono-tech text-[10px] font-medium tracking-[0.26em] uppercase"
                style={{ color: 'var(--ink-primary)', opacity: 0.85 }}
              >
                03 / Stepping Outside the Studio
              </p>
            </div>

            <div className="flex flex-col items-center pb-2 text-center md:pb-6">
              <p
                className="font-mono-tech surface-transition mb-2 block text-[10px] font-medium tracking-[0.24em] uppercase md:hidden"
                style={{ color: 'var(--window-eyebrow)' }}
              >
                03 / Stepping Outside the Studio
              </p>
              <p
                className="font-display max-w-sm text-[1.45rem] leading-snug italic sm:max-w-none sm:text-2xl md:text-3xl"
                style={{ color: 'var(--ink-primary)' }}
              >
                Beyond the desk—selected interfaces built for real work.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
