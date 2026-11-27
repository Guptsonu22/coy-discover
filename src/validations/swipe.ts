import { z } from "zod";

export const swipeRequestSchema = z.object({
  profileId: z.string().min(1, "profileId is required"),
  action: z.enum(["LIKE", "PASS"]),
});

export type SwipeRequestInput = z.infer<typeof swipeRequestSchema>;
