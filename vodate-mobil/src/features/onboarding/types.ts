import type { Enums } from "@src/core/supabase/database.types";
import type { ExploreEvent } from "@src/features/explore";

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

/** Starter-vote step: what the user has done and what is left. */
export interface StarterVotes {
  /** Starter events the user has already voted on. */
  answeredCount: number;
  /** Starter events still to vote on, in admin order. */
  events: ExploreEvent[];
}
