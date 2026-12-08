import { useMutation, useQueryClient } from "@tanstack/react-query";
import * as Location from "expo-location";

import { districtsQuery, provincesQuery } from "@src/features/profile";

import { matchDistrict, matchProvince } from "../lib/matchLocation";
import type { LocationDraft } from "../types";
import { onboardingKeys } from "./queryKeys";

export type LocateErrorCode = "permissionDenied" | "notFound" | "unavailable";

export class LocateError extends Error {
  /** `provinceId`: set when the province matched but the district did not. */
  constructor(
    readonly code: LocateErrorCode,
    readonly provinceId: number | null = null,
  ) {
    super(code);
    this.name = "LocateError";
  }
}

/**
 * Asks for "while using" location permission, reads the current position,
 * reverse-geocodes it and matches the result to `provinces` / `districts`.
 * Coordinates are used only on the device and never sent or stored.
 */
export const useLocateMe = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: onboardingKeys.locate(),
    mutationFn: async (): Promise<LocationDraft> => {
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

      const provinces = await queryClient.query(provincesQuery);
      const province = matchProvince(provinces, [address.region, address.city]);
      if (!province) throw new LocateError("notFound");

      const districts = await queryClient.query(districtsQuery(province.id));
      const district = matchDistrict(
        districts,
        [address.subregion, address.district, address.city],
        province.name,
      );

      if (!district) throw new LocateError("notFound", province.id);

      return { provinceId: province.id, districtId: district.id };
    },
  });
};
