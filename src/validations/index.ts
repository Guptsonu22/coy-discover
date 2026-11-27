import { z } from "zod";

export const itemSchema = z.object({
  title: z.string().min(1, "Title is required").max(100, "Title must be 100 characters or less"),
});

export type ItemInput = z.infer<typeof itemSchema>;
