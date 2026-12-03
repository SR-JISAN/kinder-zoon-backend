
import { betterAuth } from "better-auth";
import prisma from "./prisma";
import config from "../config";
import { prismaAdapter } from "@better-auth/prisma-adapter";
import { emailOTP } from "better-auth/plugins";
import path from "path";
import { transporter } from "./nodeMailer";
import ejs from "ejs";
import { renderVerificationEmail } from "../utils/emailTemplate";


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

  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          await prisma.profiles.create({
            data: {
              user_id: user.id,
            },
          });
        },
      },
    },
  },

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    requireEmailVerification: true
  },
  plugins:[
    emailOTP({
      otpLength: 6,
      expiresIn: 300,
      sendVerificationOnSignUp: true,
      async sendVerificationOTP({
        email, otp, type
      }){
        if (type !== "email-verification"){ return};

         const user = await prisma.users.findUnique({
            where: { email },
            select: {
               user_name: true,
              },
            });
      const html = renderVerificationEmail({
        name: user?.user_name || "Kinder Zoon User",
        otp,
      });

      await transporter.sendMail({
        from: `"Kinder Zoon" <${config.sender_email}>`,
        to: email,
        subject: "Verify Your Email - Kinder Zoon",
        html,
      });
      }
    })
  ],
  trustedOrigins: [config.frontend_url],
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
  },
});