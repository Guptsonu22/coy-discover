import { z } from "zod";

export const swipeRequestSchema = z.object({
  profileId: z
    .string({ required_error: "profileId is required" })
    .min(1, "profileId cannot be empty"),
  action: z.enum(["LIKE", "PASS"], {
    errorMap: () => ({ message: "Action must be either 'LIKE' or 'PASS'" }),
  }),
});

export type SwipeRequestInput = z.infer<typeof swipeRequestSchema>;
