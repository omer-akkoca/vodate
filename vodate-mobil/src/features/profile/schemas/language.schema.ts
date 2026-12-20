import { z } from "zod";

export const languagePreferenceSchema = z.enum(["system", "tr", "en"]);

export const languageStateSchema = z.object({
  preference: languagePreferenceSchema,
});
