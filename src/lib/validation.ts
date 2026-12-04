import { z } from "zod";
export const ticketInput = z.object({ title: z.string().trim().min(5).max(140), description: z.string().trim().min(20).max(5000), priority: z.coerce.number().int().min(1).max(3) });
export const transitionInput = z.object({ id: z.string().min(1), status: z.enum(["OPEN", "IN_PROGRESS", "RESOLVED"]) });
export const transitions: Record<string, string[]> = { OPEN: ["IN_PROGRESS"], IN_PROGRESS: ["OPEN", "RESOLVED"], RESOLVED: ["OPEN"] };
