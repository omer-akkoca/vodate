import { useMutation, useQueryClient } from "@tanstack/react-query";
import * as Location from "expo-location";

import { matchProvince } from "../lib/matchProvince";
import type { LocatedProvince } from "../types";
import { profileKeys } from "./queryKeys";
import { provincesQuery } from "./useLocationOptions";

export type LocateErrorCode =
  "permissionDenied" | "notFound" | "unavailable" | "outsideTurkey";

export class LocateError extends Error {
  constructor(readonly code: LocateErrorCode) {
    super(code);
    this.name = "LocateError";
  }
}

/**
 * Asks for "while using" location permission, reads the current position,
 * reverse-geocodes it and matches the result to a row of `provinces`.
 * Outside Turkey it fails with `outsideTurkey` so the user picks a province.
 * Coordinates are used only on the device and never sent or stored.
 */
export const useLocateMe = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: profileKeys.locate(),
    mutationFn: async (): Promise<LocatedProvince> => {
      const { granted } = await Location.requestForegroundPermissionsAsync();
      if (!granted) throw new LocateError("permissionDenied");

      let address: Location.LocationGeocodedAddress | undefined;
      try {
        const position = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        [address] = await Location.reverseGeocodeAsync(position.coords);
      } catch {
        throw new LocateError("unavailable");
      }
      if (!address) throw new LocateError("notFound");
      if (address.isoCountryCode && address.isoCountryCode !== "TR") {
        throw new LocateError("outsideTurkey");
      }

      const provinces = await queryClient.query(provincesQuery);
      const province = matchProvince(provinces, [address.region, address.city]);
      if (!province) throw new LocateError("notFound");

      return { provinceId: province.id };
    },
  });
};
