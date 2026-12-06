import { PROJECT_ORIGIN_META, type ProjectOrigin } from '@/data/projects';

interface ProjectOriginBadgeProps {
  origin: ProjectOrigin;
  /** Optional custom label (e.g. specific engagement like "Team Practice Build") */
  label?: string;
  size?: 'sm' | 'md';
}

/**
 * Refined, honest visual distinction between Client Work (solid accent marker)
 * and Practice Builds (quiet hollow ring marker), scaling cleanly to future origins.
 */
export function ProjectOriginBadge({
  origin,
  label,
}: ProjectOriginBadgeProps) {
  const meta = PROJECT_ORIGIN_META[origin];
  const isSolid = meta.indicator === 'solid';

  return (
    <span
      className="font-mono-tech inline-flex items-center text-[10px] tracking-[0.2em] uppercase"
      style={{
        color: isSolid ? 'var(--brass)' : 'var(--ink-secondary)',
      }}
    >
      <span>{label ?? meta.label}</span>
    </span>
  );
}
