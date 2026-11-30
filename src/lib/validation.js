import { z } from "zod";

export const accountRoleSchema = z.enum(["patient", "therapist"]);
export const usernameSchema = z.string().trim().toLowerCase().min(3, "Username must be at least 3 characters.").max(24, "Username must be 24 characters or fewer.").regex(/^[a-z0-9_]+$/, "Use only letters, numbers, and underscores in your username.");
export const phoneNumberSchema = z.string().trim().transform((value) => value.replace(/[\s().-]/g, "")).pipe(z.string().regex(/^\+[1-9]\d{7,14}$/, "Enter a valid phone number with country code, such as +91 9876543210."));

export const signUpSchema = z.object({
  name: z.string().trim().min(2).max(80),
  username: usernameSchema,
  phoneNumber: phoneNumberSchema,
  email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
  password: z.string().min(10).max(128),
  role: accountRoleSchema,
  specialization: z.string().trim().max(120).optional().default(""),
  biography: z.string().trim().max(1200).optional().default(""),
}).superRefine((value, context) => {
  if (value.role === "therapist" && value.specialization.length < 2) {
    context.addIssue({ code: "custom", path: ["specialization"], message: "Enter your therapist specialization." });
  }
});

export const credentialsSchema = z.object({
  email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
  password: z.string().min(1).max(128),
});

export const moodEntrySchema = z.object({
  moodScore: z.coerce.number().int().min(1).max(10),
  notes: z.string().trim().max(2000).default(""),
});

export const goalSchema = z.object({
  title: z.string().trim().min(2).max(160),
  description: z.string().trim().max(1000).default(""),
  dueOn: z.string().optional().default(""),
});

export const bookingSchema = z.object({
  therapistId: z.string().regex(/^[a-f\d]{24}$/i),
  startsAt: z.string().datetime(),
  patientNote: z.string().trim().max(1000).default(""),
  shareProfileWithTherapist: z.preprocess((value) => value === "on", z.boolean()),
  sharePhoneWithTherapist: z.preprocess((value) => value === "on", z.boolean()),
});

export const messageSchema = z.object({
  appointmentId: z.string().regex(/^[a-f\d]{24}$/i),
  body: z.string().trim().min(1).max(4000),
});

export const objectIdSchema = z.string().regex(/^[a-f\d]{24}$/i);
