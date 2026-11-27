import { z } from "zod";

export const swipeRequestSchema = z
  .object({
    profileId: z
      .string()
      .trim()
      .min(1, "profileId is required")
      .max(100, "profileId is too long"),
    action: z.enum(["LIKE", "PASS"]),
  })
  .strict();

export type SwipeRequestInput = z.infer<typeof swipeRequestSchema>;
