import { ClipOp, ImageFormat, Skia } from "@shopify/react-native-skia";

import { centerSquareCrop } from "./centerSquareCrop";

/**
 * Downloads the image at `uri`, crops its center into a circle of `sizePx`
 * pixels off-screen and returns it as a PNG data URI (transparent corners).
 */
export const renderCircularImage = async (
  uri: string,
  sizePx: number,
): Promise<string> => {
  const data = await Skia.Data.fromURI(uri);
  const image = Skia.Image.MakeImageFromEncoded(data);
  if (!image) throw new Error("Could not decode image");

  const surface = Skia.Surface.Make(sizePx, sizePx);
  if (!surface) throw new Error("Could not create surface");

  const crop = centerSquareCrop(image.width(), image.height());
  const dest = Skia.XYWHRect(0, 0, sizePx, sizePx);
  const radius = sizePx / 2;

  const canvas = surface.getCanvas();
  canvas.clipRRect(Skia.RRectXY(dest, radius, radius), ClipOp.Intersect, true);
  canvas.drawImageRect(
    image,
    Skia.XYWHRect(crop.x, crop.y, crop.size, crop.size),
    dest,
    Skia.Paint(),
  );
  surface.flush();

  const base64 = surface.makeImageSnapshot().encodeToBase64(ImageFormat.PNG);
  return `data:image/png;base64,${base64}`;
};
