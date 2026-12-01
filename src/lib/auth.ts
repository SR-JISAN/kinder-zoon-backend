
import { betterAuth } from "better-auth";
import prisma from "./prisma";
import config from "../config";
import { prismaAdapter } from "@better-auth/prisma-adapter";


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
  },
  trustedOrigins: [config.frontend_url],
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
  },
});