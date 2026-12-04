import { z } from "zod";

const registerValidationSchema = z.object({

    user_name: z
      .string({ message: "Name is required" })
      .trim()
      .min(2, "Name must be at least 2 characters"),

    email: z
      .string({ message: "Email is required" })
      .trim()
      .toLowerCase()
      .email("Please enter a valid email address")
      .refine((email) => {
        const allowedDomains = [
          "gmail.com",
          "outlook.com",
          "hotmail.com",
          "live.com",
          "yahoo.com",
          "icloud.com",
          "proton.me",
          "protonmail.com",
        ];

        const domain = email.split("@")[1] as string;

        return allowedDomains.includes(domain);
      }, "Please use a supported email provider (Gmail, Outlook, Yahoo, iCloud, etc.)"),

    password: z
      .string({ message: "Password is required" })
      .min(8, "Password must be at least 8 characters")
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])/,
        "Password must have 1 uppercase, 1 lowercase, 1 number & 1 special character",
      ),

    profile: z
      .object({
        phone: z.string().trim().optional(),
        address: z.string().trim().optional(),
        city: z.string().trim().optional(),
        state: z.string().trim().optional(),
        country: z.string().trim().optional(),
        postal_code: z.string().trim().optional(),
      })
      .optional(),

});
const loginValidationSchema = z.object({


    email: z
      .string({ message: "Email is required" })
      .trim()
      .toLowerCase()
      .email("Please enter a valid email address")
      .refine((email) => {
        const allowedDomains = [
          "gmail.com",
          "outlook.com",
          "hotmail.com",
          "live.com",
          "yahoo.com",
          "icloud.com",
          "proton.me",
          "protonmail.com",
        ];

        const domain = email.split("@")[1] as string;

        return allowedDomains.includes(domain);
      }, "Please use a supported email provider (Gmail, Outlook, Yahoo, iCloud, etc.)"),

    password: z
      .string({ message: "Password is required" })
      .min(8, "Password must be at least 8 characters")
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])/,
        "Password must have 1 uppercase, 1 lowercase, 1 number & 1 special character",
      ),

});

const emailVerifyValidationSchema = z.object({
  email: z
    .string({ message: "Email is required" })
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address")
    .refine((email) => {
      const allowedDomains = [
        "gmail.com",
        "outlook.com",
        "hotmail.com",
        "live.com",
        "yahoo.com",
        "icloud.com",
        "proton.me",
        "protonmail.com",
      ];

      const domain = email.split("@")[1] as string;

      return allowedDomains.includes(domain);
    }, "Please use a supported email provider (Gmail, Outlook, Yahoo, iCloud, etc.)"),

  otp: z
    .string({ message: "OTP is required" })
    .length(6, "OTP must be exactly 6 digits")
    .regex(/^\d{6}$/, "OTP must contain only 6 digits")
});

const resendOtpValidationSchema = z.object({
  email: z
    .string({ message: "Email is required" })
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address")
    .refine((email) => {
      const allowedDomains = [
        "gmail.com",
        "outlook.com",
        "hotmail.com",
        "live.com",
        "yahoo.com",
        "icloud.com",
        "proton.me",
        "protonmail.com",
      ];

      const domain = email.split("@")[1] as string;

      return allowedDomains.includes(domain);
    }, "Please use a supported email provider (Gmail, Outlook, Yahoo, iCloud, etc.)"),

});

export const authValidation = {
  registerValidationSchema,
  loginValidationSchema,
  emailVerifyValidationSchema,
  resendOtpValidationSchema,
};

