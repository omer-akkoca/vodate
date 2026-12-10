import {
  Group,
  Image,
  Path,
  useImage,
  type SkPath,
  type SkRect,
} from "@shopify/react-native-skia";

import type { CityChampion } from "../types";

export interface ProvinceGeometry {
  id: number;
  path: SkPath;
  bounds: SkRect;
}

interface ProvinceFillProps {
  province: ProvinceGeometry;
  champion: CityChampion | undefined;
  /** Fill of a province with no champion. */
  emptyColor: string;
  /** Fill under a champion's avatar (shown until it loads, or without one). */
  championColor: string;
}

/**
 * One province inside the map's Skia canvas: its champion's avatar clipped
 * to the province outline, or a flat fill. Its own component because every
 * avatar needs its own `useImage`.
 */
export const ProvinceFill = ({
  province,
  champion,
  emptyColor,
  championColor,
}: ProvinceFillProps) => {
  const image = useImage(champion?.avatarUrl ?? null);

  if (!champion) {
    return <Path path={province.path} color={emptyColor} />;
  }

  const { x, y, width, height } = province.bounds;
  return (
    <Group clip={province.path}>
      <Path path={province.path} color={championColor} />
      {image ? (
        <Image
          image={image}
          x={x}
          y={y}
          width={width}
          height={height}
          fit="cover"
        />
      ) : null}
    </Group>
  );
};
