/**
 * Pan/zoom math for a map drawn in its own coordinate space.
 * A map point `p` lands on screen at `x + p.x * scale`, `y + p.y * scale`.
 * Every function is a worklet so gesture callbacks can call it on the UI thread.
 */

export interface Viewport {
  scale: number;
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface Point {
  x: number;
  y: number;
}

/**
 * The part of the canvas the map should treat as visible: a size, offset by
 * `x`/`y` from the canvas origin (0 when omitted), e.g. the canvas minus the
 * safe area.
 */
export type Frame = Size & Partial<Point>;

/** Whole map visible and centered in the frame. */
export const fitViewport = (frame: Frame, map: Size): Viewport => {
  "worklet";
  const scale = Math.min(frame.width / map.width, frame.height / map.height);
  return {
    scale,
    x: (frame.x ?? 0) + (frame.width - map.width * scale) / 2,
    y: (frame.y ?? 0) + (frame.height - map.height * scale) / 2,
  };
};

/**
 * Keeps the map from leaving the frame. Along each axis the map can move
 * `margin` (screen points) past its tightest position: past centered where it
 * is smaller than the frame, past edge-to-edge where it is larger.
 */
export const clampViewport = (
  viewport: Viewport,
  frame: Frame,
  map: Size,
  margin = 0,
): Viewport => {
  "worklet";
  const clampAxis = (
    offset: number,
    frameStart: number,
    frameLength: number,
    mapLength: number,
  ) => {
    const content = mapLength * viewport.scale;
    const centered = (frameLength - content) / 2;
    const min = Math.min(centered, frameLength - content) - margin;
    const max = Math.max(centered, 0) + margin;
    const local = offset - frameStart;
    return frameStart + Math.min(max, Math.max(min, local));
  };
  return {
    scale: viewport.scale,
    x: clampAxis(viewport.x, frame.x ?? 0, frame.width, map.width),
    y: clampAxis(viewport.y, frame.y ?? 0, frame.height, map.height),
  };
};

/**
 * Scales `start` by `factor` (clamped to `[minScale, maxScale]`) so the map
 * point under `origin` stays under the finger, which has moved to `focal`.
 */
export const zoomViewport = (
  start: Viewport,
  factor: number,
  origin: Point,
  focal: Point,
  minScale: number,
  maxScale: number,
): Viewport => {
  "worklet";
  const scale = Math.min(maxScale, Math.max(minScale, start.scale * factor));
  const ratio = scale / start.scale;
  return {
    scale,
    x: focal.x - (origin.x - start.x) * ratio,
    y: focal.y - (origin.y - start.y) * ratio,
  };
};

/** Screen point → map point. */
export const toMapPoint = (viewport: Viewport, screen: Point): Point => {
  "worklet";
  return {
    x: (screen.x - viewport.x) / viewport.scale,
    y: (screen.y - viewport.y) / viewport.scale,
  };
};

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Zoomed onto `region` (map coordinates), with `padding` times its size
 * around it so its surroundings stay in view: the region's center at the
 * frame center, scale within `[minScale, maxScale]`, edges clamped like a
 * pan would be (`margin` as in `clampViewport`).
 */
export const focusViewport = (
  frame: Frame,
  map: Size,
  region: Rect,
  padding: number,
  minScale: number,
  maxScale: number,
  margin = 0,
): Viewport => {
  "worklet";
  const width = Math.max(region.width * padding, 1);
  const height = Math.max(region.height * padding, 1);
  const scale = Math.min(
    maxScale,
    Math.max(minScale, Math.min(frame.width / width, frame.height / height)),
  );
  const centerX = region.x + region.width / 2;
  const centerY = region.y + region.height / 2;
  return clampViewport(
    {
      scale,
      x: (frame.x ?? 0) + frame.width / 2 - centerX * scale,
      y: (frame.y ?? 0) + frame.height / 2 - centerY * scale,
    },
    frame,
    map,
    margin,
  );
};
