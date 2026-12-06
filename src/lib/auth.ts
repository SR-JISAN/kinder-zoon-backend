
import { betterAuth } from "better-auth";
import prisma from "./prisma";
import config from "../config";
import { prismaAdapter } from "@better-auth/prisma-adapter";
import { emailOTP } from "better-auth/plugins";
import { transporter } from "./nodeMailer";
import { renderForgetPasswordEmail, renderVerificationEmail } from "../utils/emailTemplate";
import AppError from "../utils/appError";
import  httpStatus from "http-status"
import { emailQueue } from "../queues/email.queue";
import { EMAIL_JOB } from "../queues/email.types";


export const auth = betterAuth({
  appName: "Kinder Zoon",

  baseURL: config.better_auth_url,
  secret: config.better_auth_secret,
  basePath: "/api/auths",
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),

  user: {
    modelName: "users",

    fields: {
      name: "user_name",
      emailVerified: "verified",
      image: "profile_image",
      createdAt: "created_at",
      updatedAt: "updated_at",
    },

    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "USER",
        input: false,
      },
    },
  },

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    requireEmailVerification: true,
  },

  plugins: [
    emailOTP({
      otpLength: 6,
      expiresIn: 300,
      sendVerificationOnSignUp: true,
      overrideDefaultEmailVerification: true,
      async sendVerificationOTP({ email, otp, type }) {
        const user = await prisma.users.findUnique({
          where: { email },
          select: {
            user_name: true,
          },
        });

        const name = user?.user_name || "Kinder Zoon User";

        let html: string;
        let subject: string;

        if (type === "email-verification") {
          html = renderVerificationEmail({
            name,
            otp,
            expiresInMinutes: 5,
          });

          subject = "Verify Your Email - Kinder Zoon";
        } else if (type === "forget-password") {
          html = renderForgetPasswordEmail({
            name,
            otp,
            expiresInMinutes: 5,
          });

          subject = "Password Reset OTP - Kinder Zoon";
        } else {
          throw new AppError(
            httpStatus.BAD_REQUEST,
            `Unsupported OTP type: ${type}`,
          );
        }

        await transporter.sendMail({
          from: `"Kinder Zoon" <${config.sender_email}>`,
          to: email,
          subject,
          html,
        });
      },
    }),
  ],

  socialProviders: {
    google: {
      clientId: config.google_client_id,
      clientSecret: config.google_client_secret,
    },
  },

  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          // 1. Automatically create user profile
          await prisma.profiles.upsert({
            where: {
              user_id: user.id,
            },
            update: {},
            create: {
              user_id: user.id,
            },
          });

          // 2. Queue welcome email
          try {
            await emailQueue.add(
              EMAIL_JOB.WELCOME,
              {
                name: user.name || "Kinder Zoon User",
                email: user.email,
                shopUrl: config.frontend_url,
              },
              {
                jobId: `welcome-${user.id}`,
              },
            );

          } catch (error) {
            console.error("Failed to queue welcome email:", error);
          }
        },
      },
    },
  },

  trustedOrigins: [config.frontend_url],
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
  },
});