export const EMAIL_QUEUE = "email-queue";

export const EMAIL_JOB = {
  WELCOME: "welcome-email",
} as const;

export interface WelcomeEmailJob {
  name: string;
  email: string;
  shopUrl: string;
}
