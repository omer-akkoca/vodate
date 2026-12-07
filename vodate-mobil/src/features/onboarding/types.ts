import type { Enums, Tables } from "@src/core/supabase/database.types";

export type Gender = Enums<"gender">;

/** Step 3: avatar, display name and username. */
export interface ProfileInfoDraft {
  /**
   * Local image URI, uploaded on the last step before `complete_onboarding`.
   * Empty string when the user skipped the photo.
   */
  avatarUri: string;
  displayName: string;
  username: string;
}

/** Step 4: province and district. */
export interface LocationDraft {
  provinceId: number;
  districtId: number;
}

export interface BirthDatePickerProps {
  /** Selected date, `YYYY-MM-DD`. */
  value: string;
  /** Earliest selectable date, `YYYY-MM-DD`. */
  minDate: string;
  /** Latest selectable date, `YYYY-MM-DD`. */
  maxDate: string;
  onChange: (value: string) => void;
}

/** A row of `provinces` or `districts` as shown in a picker. */
export interface Place {
  id: number;
  name: string;
}

export type Province = Pick<Tables<"provinces">, "id" | "name">;
export type District = Pick<Tables<"districts">, "id" | "name" | "province_id">;
