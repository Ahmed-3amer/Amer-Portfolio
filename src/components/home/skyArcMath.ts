export interface ArcLayoutMetrics {
  cardWidth: number;
  cardHeight: number;
  arcCenterYPercent: number;
  perspective: number;
  radiusX: number;
  depthZ: number;
  activeZLift: number;
  slotAngleDeg: number;
  visibleEdgeDeg: number;
  verticalDropPx: number;
}

export interface ArcCardPose {
  delta: number;
  angleDeg: number;
  x: number;
  y: number;
  z: number;
  rotateY: number;
  scale: number;
  opacity: number;
  veilOpacity: number;
  zIndex: number;
  isVisible: boolean;
  isActive: boolean;
}

/**
 * Computes responsive convex-semicircle metrics scaled to the viewport.
 * - Caps active card visual height at ~33% of desktop viewport height so generous
 *   open sky remains above and below.
 * - Sets depthZ proportional to radiusX (~0.88x) plus a smooth active Z-lift so
 *   rotated side cards always stay strictly behind the active card in 3D space
 *   with zero plane intersection or clipping.
 */
export function getArcLayoutMetrics(
  viewportWidth: number,
  viewportHeight: number,
  projectCount: number,
): ArcLayoutMetrics {
  const safeCount = Math.max(projectCount, 1);

  if (viewportWidth < 640) {
    // Width-driven only on mobile so browser address-bar height changes never shift or resize cards
    const cardWidth = Math.round(Math.min(viewportWidth * 0.7, 294));
    const cardHeight = Math.round(cardWidth * 0.625);
    const radiusX = Math.max(viewportWidth * 0.72, cardWidth * 1.48);
    return {
      cardWidth,
      cardHeight,
      arcCenterYPercent: 39,
      perspective: 1000,
      radiusX,
      depthZ: Math.round(radiusX * 0.88),
      activeZLift: 34,
      slotAngleDeg: safeCount >= 5 ? 36 : 40,
      visibleEdgeDeg: 80,
      verticalDropPx: 0,
    };
  }

  if (viewportWidth < 1024) {
    const cardWidth = Math.round(
      Math.min(viewportWidth * 0.44, viewportHeight * 0.46, 410),
    );
    const cardHeight = Math.round(cardWidth * 0.625);
    const radiusX = Math.min(
      viewportWidth * 0.64,
      Math.max(cardWidth * 1.88, viewportWidth * 0.56),
    );
    return {
      cardWidth,
      cardHeight,
      arcCenterYPercent: 42,
      perspective: 1220,
      radiusX,
      depthZ: Math.round(radiusX * 0.88),
      activeZLift: 40,
      slotAngleDeg: safeCount >= 5 ? 33 : 37,
      visibleEdgeDeg: 82,
      verticalDropPx: 14,
    };
  }

  // Desktop: compact vertical footprint (~33% of viewport height including active scale)
  // while spanning edge-to-edge across full viewport width.
  const cardWidth = Math.round(
    Math.min(viewportWidth * 0.36, viewportHeight * 0.48, 510),
  );
  const cardHeight = Math.round(cardWidth * 0.625);
  const radiusX = Math.min(
    viewportWidth * 0.64,
    Math.max(cardWidth * 2.02, viewportWidth * 0.58),
  );

  return {
    cardWidth,
    cardHeight,
    arcCenterYPercent: 44,
    perspective: 1450,
    radiusX,
    depthZ: Math.round(radiusX * 0.88),
    activeZLift: 46,
    slotAngleDeg: safeCount >= 5 ? 31 : 35,
    visibleEdgeDeg: 82,
    verticalDropPx: 16,
  };
}

/**
 * Shortest signed ring offset so both left and right flanks of the convex
 * semicircle remain symmetrically balanced even on the first and last project
 * (when count >= 5), while scroll progress remains strictly linear.
 */
export function getSignedRingDelta(
  index: number,
  activeFloat: number,
  count: number,
): number {
  if (count < 5) {
    return index - activeFloat;
  }

  const raw = index - activeFloat;
  let wrapped = ((raw % count) + count) % count;
  if (wrapped > count / 2) {
    wrapped -= count;
  }
  return wrapped;
}

/**
 * Projects a project plate onto a CONVEX (outward-bulging) 3D semicircle:
 * - Active card (theta = 0): lifted closest to camera, largest scale, facing forward.
 * - Flanking cards (|theta| > 0): sweep horizontally across full viewport width,
 *   recede deeply into -Z behind the active plate, and rotate along the convex tangent.
 */
export function computeArcCardPose(
  index: number,
  activeFloat: number,
  count: number,
  metrics: ArcLayoutMetrics,
): ArcCardPose {
  const delta = getSignedRingDelta(index, activeFloat, count);
  const absDelta = Math.abs(delta);
  const angleDeg = delta * metrics.slotAngleDeg;
  const absAngleDeg = Math.abs(angleDeg);
  const angleRad = (angleDeg * Math.PI) / 180;

  const sinA = Math.sin(angleRad);
  const cosA = Math.cos(angleRad);

  const centerCloseness = Math.max(0, 1 - absDelta);
  const centerCurve = Math.pow(Math.sin(centerCloseness * Math.PI * 0.5), 1.55);

  const x = sinA * metrics.radiusX;
  const z = (cosA - 1) * metrics.depthZ + centerCurve * metrics.activeZLift;
  const y = (1 - cosA) * metrics.verticalDropPx;

  // Convex tangent rotation in CSS right-handed 3D space:
  // Right flank (+x, +angle) angles its right edge back (-Z) via positive rotateY.
  // Left flank (-x, -angle) angles its left edge back (-Z) via negative rotateY.
  const rotateY = angleDeg * 0.95;

  // Prominence boost at center + graceful depth taper around the semicircle
  const baseScale = 0.89 - Math.min(absDelta, 2.5) * 0.05;
  const scale = baseScale + centerCurve * 0.16;

  // Smooth horizon fade-out so ring wrapping occurs strictly while invisible
  let opacity = 1;
  if (absAngleDeg >= metrics.visibleEdgeDeg) {
    opacity = 0;
  } else if (absAngleDeg > 52) {
    const t = (absAngleDeg - 52) / (metrics.visibleEdgeDeg - 52);
    opacity = Math.max(0, 1 - t * t * 0.92);
  } else {
    opacity = 1 - (absAngleDeg / 52) * 0.12;
  }

  // Subtle aerial-perspective veil on receding cards (pure GPU alpha, zero blur cost)
  const veilOpacity = Math.min(0.3, absDelta * 0.13);

  const isVisible = opacity > 0.03;
  const isActive = absDelta < 0.36;
  const zIndex = Math.round(100 - absDelta * 24);

  return {
    delta,
    angleDeg,
    x,
    y,
    z,
    rotateY,
    scale,
    opacity,
    veilOpacity,
    zIndex,
    isVisible,
    isActive,
  };
}
