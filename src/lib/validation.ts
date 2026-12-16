import { z } from "zod";
export const ticketInput = z.object({ title: z.string().trim().min(5).max(140), description: z.string().trim().min(20).max(5000), priority: z.coerce.number().int().min(1).max(3) });
export const transitionInput = z.object({ id: z.string().min(1), status: z.enum(["OPEN", "IN_PROGRESS", "RESOLVED"]) });
export const ticketAssignmentInput = z.object({ id: z.string().min(1), assigneeId: z.union([z.string().min(1), z.literal("")]) });
export const ticketCommentInput = z.object({ id: z.string().min(1), body: z.string().trim().min(1, "Write a message before posting.").max(2000, "Messages must be 2,000 characters or fewer."), isInternal: z.enum(["true", "false"]).default("false") });
export const transitions: Record<string, string[]> = { OPEN: ["IN_PROGRESS"], IN_PROGRESS: ["OPEN", "RESOLVED"], RESOLVED: ["OPEN"] };
export const registrationInput = z.object({
  name: z.string().trim().min(2, "Enter your name (at least 2 characters)." ).max(60, "Your name must be 60 characters or fewer."),
  email: z.string().trim().toLowerCase().email("Enter a valid email address.").max(254, "Email is too long."),
  password: z.string().min(12, "Use at least 12 characters.").max(128, "Use no more than 128 characters."),
  confirmPassword: z.string(),
}).refine((values) => values.password === values.confirmPassword, {
  path: ["confirmPassword"],
  message: "The passwords don’t match.",
});

export const loginInput = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password.").max(128, "Password is too long."),
});

export const passwordResetRequestInput = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address.").max(254, "Email is too long."),
});

export const passwordResetInput = z.object({
  token: z.string().min(32, "This reset link is invalid or expired."),
  password: z.string().min(12, "Use at least 12 characters.").max(128, "Use no more than 128 characters."),
  confirmPassword: z.string(),
}).refine((values) => values.password === values.confirmPassword, {
  path: ["confirmPassword"],
  message: "The passwords don’t match.",
});
