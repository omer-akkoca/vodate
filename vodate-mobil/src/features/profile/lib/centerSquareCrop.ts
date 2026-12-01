export type CropRect = { x: number; y: number; size: number };

/** Largest centered square inside a `width` x `height` image. */
export const centerSquareCrop = (width: number, height: number): CropRect => {
  const size = Math.min(width, height);
  return { x: (width - size) / 2, y: (height - size) / 2, size };
};
