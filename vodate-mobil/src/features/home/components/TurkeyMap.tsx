import { Canvas, Group, Path, Skia } from "@shopify/react-native-skia";
import { useMemo, useState } from "react";
import { View, type LayoutChangeEvent } from "react-native";
import {
  GestureDetector,
  GestureHandlerRootView,
  useCompetingGestures,
  usePanGesture,
  usePinchGesture,
  useSimultaneousGestures,
  useTapGesture,
} from "react-native-gesture-handler";
import { useDerivedValue, useSharedValue } from "react-native-reanimated";

import { useColorScheme } from "@src/core/theme";

import {
  clampViewport,
  fitViewport,
  focusViewport,
  toMapPoint,
  zoomViewport,
  type Frame,
  type Point,
  type Size,
  type Viewport,
} from "../lib/mapViewport";
import { PROVINCE_SHAPES, TURKEY_VIEW_BOX } from "../lib/turkeyMap";
import type { CityChampions } from "../types";
import { ProvinceFill, type ProvinceGeometry } from "./ProvinceFill";

/** Furthest zoom, relative to the whole-map fit. */
const MAX_ZOOM = 5;
/** How far (pt) a zoomed map's edges can be dragged inside the view. */
const PAN_MARGIN = 100;
/** The focused province fills a third of the view; its neighbors show too. */
const FOCUS_PADDING = 3;
/** On-screen width of province borders and of the highlight outline. */
const BORDER_WIDTH = 1;
const HIGHLIGHT_WIDTH = 2.5;

const buildProvinces = (): ProvinceGeometry[] =>
  PROVINCE_SHAPES.flatMap(({ id, d }) => {
    const path = Skia.Path.MakeFromSVGString(d);
    return path ? [{ id, path, bounds: path.getBounds() }] : [];
  });

const mergePaths = (provinces: readonly ProvinceGeometry[]) => {
  const builder = Skia.PathBuilder.Make();
  for (const { path } of provinces) builder.addPath(path);
  return builder.detach();
};

interface TurkeyMapProps {
  champions: CityChampions;
  selectedId: number | null;
  focusId: number | null;
  onSelect: (provinceId: number | null) => void;
  accessibilityLabel: string;
  /** Covered space (e.g. the safe area); the map fits and clamps inside the rest. */
  insets?: { top: number; bottom: number };
}

const NO_INSETS = { top: 0, bottom: 0 };

export const TurkeyMap: React.FC<TurkeyMapProps> = ({
  champions,
  selectedId,
  focusId,
  onSelect,
  accessibilityLabel,
  insets = NO_INSETS,
}) => {
  const { colors } = useColorScheme();
  const provinces = useMemo(() => buildProvinces(), []);
  const borders = useMemo(() => mergePaths(provinces), [provinces]);
  const highlighted = useMemo(
    () =>
      mergePaths(
        provinces.filter(
          ({ id }) => id === selectedId || champions.get(id)?.isMe === true,
        ),
      ),
    [provinces, champions, selectedId],
  );

  const [canvas, setCanvas] = useState<Size | null>(null);
  const viewport = useSharedValue<Viewport>({ scale: 1, x: 0, y: 0 });
  const minScale = useSharedValue(1);
  const gestureStart = useSharedValue<Viewport>({ scale: 1, x: 0, y: 0 });
  const pinchOrigin = useSharedValue<Point>({ x: 0, y: 0 });
  const frame = useSharedValue<Frame>({ width: 0, height: 0 });

  const onLayout = ({ nativeEvent }: LayoutChangeEvent) => {
    const { width, height } = nativeEvent.layout;
    if (canvas?.width === width && canvas.height === height) return;
    const visible: Frame = {
      x: 0,
      y: insets.top,
      width,
      height: Math.max(height - insets.top - insets.bottom, 1),
    };
    const fit = fitViewport(visible, TURKEY_VIEW_BOX);
    const focus = provinces.find(({ id }) => id === focusId);
    frame.value = visible;
    minScale.value = fit.scale;
    viewport.value = focus
      ? focusViewport(
          visible,
          TURKEY_VIEW_BOX,
          focus.bounds,
          FOCUS_PADDING,
          fit.scale,
          fit.scale * MAX_ZOOM,
          PAN_MARGIN,
        )
      : fit;
    setCanvas({ width, height });
  };

  const pinch = usePinchGesture({
    onActivate: (event) => {
      "worklet";
      gestureStart.value = viewport.value;
      pinchOrigin.value = { x: event.focalX, y: event.focalY };
    },
    onUpdate: (event) => {
      "worklet";
      const zoomed = zoomViewport(
        gestureStart.value,
        event.scale,
        pinchOrigin.value,
        { x: event.focalX, y: event.focalY },
        minScale.value,
        minScale.value * MAX_ZOOM,
      );
      viewport.value = clampViewport(
        zoomed,
        frame.value,
        TURKEY_VIEW_BOX,
        PAN_MARGIN,
      );
    },
  });

  const pan = usePanGesture({
    maxPointers: 1,
    onActivate: () => {
      "worklet";
      gestureStart.value = viewport.value;
    },
    onUpdate: (event) => {
      "worklet";
      const start = gestureStart.value;
      viewport.value = clampViewport(
        {
          scale: start.scale,
          x: start.x + event.translationX,
          y: start.y + event.translationY,
        },
        frame.value,
        TURKEY_VIEW_BOX,
        PAN_MARGIN,
      );
    },
  });

  // Runs on the JS thread (`runOnJS`): the hit test needs the Skia paths and
  // the latest props. As a worklet it captured a new function every render,
  // so Reanimated re-serialized its closure (and read the viewport) during
  // render. Reading `viewport.value` inside an event is fine.
  const tap = useTapGesture({
    runOnJS: true,
    onActivate: (event) => {
      const point = toMapPoint(viewport.value, { x: event.x, y: event.y });
      const hit = provinces.find(({ path }) => path.contains(point.x, point.y));
      onSelect(hit && champions.has(hit.id) ? hit.id : null);
    },
  });

  const zoomAndPan = useSimultaneousGestures(pinch, pan);
  const gesture = useCompetingGestures(tap, zoomAndPan);

  const transform = useDerivedValue(() => [
    { translateX: viewport.value.x },
    { translateY: viewport.value.y },
    { scale: viewport.value.scale },
  ]);
  // Borders keep their on-screen width at every zoom level.
  const borderWidth = useDerivedValue(
    () => BORDER_WIDTH / viewport.value.scale,
  );
  const highlightWidth = useDerivedValue(
    () => HIGHLIGHT_WIDTH / viewport.value.scale,
  );

  return (
    <GestureHandlerRootView className="flex-1">
      <GestureDetector gesture={gesture}>
        <View
          className="flex-1"
          onLayout={onLayout}
          accessible
          accessibilityRole="image"
          accessibilityLabel={accessibilityLabel}
        >
          {canvas ? (
            <Canvas style={{ flex: 1 }}>
              <Group transform={transform}>
                {provinces.map((province) => (
                  <ProvinceFill
                    key={province.id}
                    province={province}
                    champion={champions.get(province.id)}
                    emptyColor={colors["foreground-quaternary"]}
                    championColor={colors["card-city"]}
                  />
                ))}
                <Path
                  path={borders}
                  style="stroke"
                  strokeWidth={borderWidth}
                  strokeJoin="round"
                  color={colors.background}
                />
                <Path
                  path={highlighted}
                  style="stroke"
                  strokeWidth={highlightWidth}
                  strokeJoin="round"
                  color={colors.primary}
                />
              </Group>
            </Canvas>
          ) : null}
        </View>
      </GestureDetector>
    </GestureHandlerRootView>
  );
};
