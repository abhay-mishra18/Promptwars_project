import { z } from "zod";

export const registerSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Full name must be at least 2 characters.")
      .max(100, "Full name is too long."),
    email: z.string().trim().email("Enter a valid email address.").toLowerCase(),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .max(72, "Password must be at most 72 characters."),
    role: z.enum(["candidate", "hr"]),
    companyName: z.string().trim().max(120).nullish().or(z.literal("")),
  })
  .superRefine((data, ctx) => {
    if (data.role === "hr" && (!data.companyName || data.companyName.length < 2)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "HR accounts must specify a company name (at least 2 characters).",
        path: ["companyName"],
      });
    }
  });

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address.").toLowerCase(),
  password: z.string().min(1, "Password is required."),
});

export const profileUpdateSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters.")
    .max(100, "Full name is too long."),
  phone: z
    .string()
    .trim()
    .max(25, "Phone number is too long.")
    .nullish()
    .or(z.literal("")),
  headline: z
    .string()
    .trim()
    .max(160, "Headline must be under 160 characters.")
    .nullish()
    .or(z.literal("")),
  companyName: z
    .string()
    .trim()
    .max(120, "Company name is too long.")
    .nullish()
    .or(z.literal("")),
});

export const offerCreateSchema = z.object({
  companyName: z
    .string()
    .trim()
    .min(2, "Company name must be at least 2 characters.")
    .max(120, "Company name is too long."),
  hrEmail: z
    .string()
    .trim()
    .email("Enter a valid HR email address.")
    .toLowerCase()
    .nullish()
    .or(z.literal("")),
  roleTitle: z
    .string()
    .trim()
    .min(2, "Role title must be at least 2 characters.")
    .max(120, "Role title is too long."),
  location: z
    .string()
    .trim()
    .min(2, "Location must be at least 2 characters.")
    .max(100, "Location is too long."),
  ctcAnnual: z.coerce
    .number()
    .positive("Annual CTC must be greater than 0.")
    .max(1_000_000_000, "Annual CTC value is unrealistic."),
  joiningDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Joining date must be in YYYY-MM-DD format."),
});

export const offerReviewSchema = z.object({
  offerId: z.string().uuid("Invalid offer ID."),
  status: z.enum(["VERIFIED", "REJECTED"]),
  verificationNotes: z
    .string()
    .trim()
    .max(500, "Verification notes must be under 500 characters.")
    .nullish()
    .or(z.literal("")),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;
export type OfferCreateInput = z.infer<typeof offerCreateSchema>;
export type OfferReviewInput = z.infer<typeof offerReviewSchema>;
