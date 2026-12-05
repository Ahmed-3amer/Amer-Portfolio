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
  size = 'sm',
}: ProjectOriginBadgeProps) {
  const meta = PROJECT_ORIGIN_META[origin];
  const isSolid = meta.indicator === 'solid';
  const dotSize = size === 'sm' ? 'h-2 w-2' : 'h-2.5 w-2.5';

  return (
    <span
      className="font-mono-tech inline-flex items-center gap-2 text-[10px] tracking-[0.2em] uppercase"
      style={{
        color: isSolid ? 'var(--brass)' : 'var(--ink-secondary)',
      }}
    >
      <span
        aria-hidden="true"
        className={`inline-block shrink-0 rounded-full ${dotSize}`}
        style={
          isSolid
            ? {
                backgroundColor: 'var(--brass)',
                boxShadow: '0 0 0 3px var(--brass-soft)',
              }
            : {
                backgroundColor: 'transparent',
                border: '1.5px solid var(--ink-secondary)',
              }
        }
      />
      <span>{label ?? meta.label}</span>
    </span>
  );
}
