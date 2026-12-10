import {
  clampViewport,
  fitViewport,
  focusViewport,
  toMapPoint,
  zoomViewport,
} from "../mapViewport";

const map = { width: 1000, height: 500 };

describe("fitViewport", () => {
  it("fits a wide map to the canvas width and centers it vertically", () => {
    expect(fitViewport({ width: 400, height: 600 }, map)).toEqual({
      scale: 0.4,
      x: 0,
      y: 200,
    });
  });

  it("fits and centers in an offset frame", () => {
    expect(fitViewport({ x: 0, y: 50, width: 400, height: 500 }, map)).toEqual({
      scale: 0.4,
      x: 0,
      y: 200,
    });
  });

  it("fits a short canvas by height and centers horizontally", () => {
    expect(fitViewport({ width: 400, height: 100 }, map)).toEqual({
      scale: 0.2,
      x: 100,
      y: 0,
    });
  });
});

describe("clampViewport", () => {
  const canvas = { width: 400, height: 600 };

  it("centers an axis where the map is smaller than the canvas", () => {
    expect(clampViewport({ scale: 0.4, x: 50, y: -30 }, canvas, map)).toEqual({
      scale: 0.4,
      x: 0,
      y: 200,
    });
  });

  it("keeps a zoomed map's edges outside the canvas", () => {
    // 2000 × 1000 on screen.
    expect(clampViewport({ scale: 2, x: 100, y: -900 }, canvas, map)).toEqual({
      scale: 2,
      x: 0,
      y: -400,
    });
    expect(clampViewport({ scale: 2, x: -700, y: -100 }, canvas, map)).toEqual({
      scale: 2,
      x: -700,
      y: -100,
    });
  });

  it("lets a zoomed map's edges move up to the margin inside the canvas", () => {
    // 2000 × 1000 on screen; 100 margin.
    expect(
      clampViewport({ scale: 2, x: 300, y: -900 }, canvas, map, 100),
    ).toEqual({ scale: 2, x: 100, y: -500 });
    expect(
      clampViewport({ scale: 2, x: -1650, y: 50 }, canvas, map, 100),
    ).toEqual({ scale: 2, x: -1650, y: 50 });
  });

  it("lets the map move up to the margin from centered where it is smaller", () => {
    // 400 × 200 on screen: x edge-to-edge (0), y centered (200); 100 margin.
    expect(
      clampViewport({ scale: 0.4, x: 50, y: -30 }, canvas, map, 100),
    ).toEqual({ scale: 0.4, x: 50, y: 100 });
    expect(
      clampViewport({ scale: 0.4, x: -150, y: 350 }, canvas, map, 100),
    ).toEqual({ scale: 0.4, x: -100, y: 300 });
  });

  it("clamps within an offset frame", () => {
    // Frame is the canvas minus 50 top / 100 bottom: y from 50, 450 tall.
    const frame = { x: 0, y: 50, width: 400, height: 450 };
    // 400 × 200 on screen → centered at 50 + 125.
    expect(clampViewport({ scale: 0.4, x: 0, y: 0 }, frame, map)).toEqual({
      scale: 0.4,
      x: 0,
      y: 175,
    });
    // 2000 × 1000 on screen; top edge at most 20 below the frame's top.
    expect(clampViewport({ scale: 2, x: 0, y: 500 }, frame, map, 20)).toEqual({
      scale: 2,
      x: 0,
      y: 70,
    });
  });
});

describe("zoomViewport", () => {
  const start = { scale: 1, x: 0, y: 0 };

  it("keeps the map point under the focal point fixed", () => {
    const origin = { x: 200, y: 100 };
    const next = zoomViewport(start, 2, origin, origin, 1, 8);
    expect(next.scale).toBe(2);
    expect(toMapPoint(next, origin)).toEqual(toMapPoint(start, origin));
  });

  it("follows the fingers when the focal point moves", () => {
    const next = zoomViewport(
      start,
      1,
      { x: 0, y: 0 },
      { x: 30, y: -10 },
      1,
      8,
    );
    expect(next).toEqual({ scale: 1, x: 30, y: -10 });
  });

  it("clamps the scale", () => {
    const point = { x: 0, y: 0 };
    expect(zoomViewport(start, 20, point, point, 1, 8).scale).toBe(8);
    expect(zoomViewport(start, 0.1, point, point, 1, 8).scale).toBe(1);
  });
});

describe("toMapPoint", () => {
  it("inverts the viewport transform", () => {
    expect(toMapPoint({ scale: 2, x: 10, y: 20 }, { x: 30, y: 60 })).toEqual({
      x: 10,
      y: 20,
    });
  });
});

describe("focusViewport", () => {
  const canvas = { width: 400, height: 600 };

  it("zooms the padded region to fit and centers it", () => {
    // 100 × 50 region at (450, 225) → padded 200 × 100 → scale 2.
    const region = { x: 450, y: 225, width: 100, height: 50 };
    expect(focusViewport(canvas, map, region, 2, 0.4, 8)).toEqual({
      scale: 2,
      x: 200 - 500 * 2,
      y: 300 - 250 * 2,
    });
  });

  it("clamps the scale", () => {
    const tiny = { x: 495, y: 245, width: 1, height: 1 };
    expect(focusViewport(canvas, map, tiny, 2, 0.4, 3).scale).toBe(3);
    const huge = { x: 0, y: 0, width: 1000, height: 500 };
    expect(focusViewport(canvas, map, huge, 2, 0.4, 8).scale).toBe(0.4);
  });

  it("keeps the map's edges outside the canvas near a corner", () => {
    const corner = { x: 0, y: 0, width: 100, height: 50 };
    const viewport = focusViewport(canvas, map, corner, 2, 0.4, 8);
    expect(viewport.x).toBe(0);
    expect(viewport.y).toBe(0);
  });

  it("uses the margin near a corner", () => {
    const corner = { x: 0, y: 0, width: 100, height: 50 };
    const viewport = focusViewport(canvas, map, corner, 2, 0.4, 8, 100);
    expect(viewport.x).toBe(100);
    expect(viewport.y).toBe(100);
  });
});
