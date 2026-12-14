import { z } from "zod";

export const themePreferenceSchema = z.enum(["system", "light", "dark"]);

export const themeStateSchema = z.object({
  preference: themePreferenceSchema,
});
