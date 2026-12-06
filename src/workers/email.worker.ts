import { Worker } from "bullmq";

import { bullRedisConnection } from "../lib/redis";
import { sendWelcomeEmail } from "../services/email.service";

import { EMAIL_QUEUE, EMAIL_JOB, WelcomeEmailJob } from "../queues/email.types";

export const emailWorker = new Worker<WelcomeEmailJob>(
  EMAIL_QUEUE,

  async (job) => {
    if (job.name === EMAIL_JOB.WELCOME) {
      const { name, email, shopUrl } = job.data;

      await sendWelcomeEmail(name, email, shopUrl);

      return {
        success: true,
        email,
      };
    }

    throw new Error(`Unknown job: ${job.name}`);
  },

  {
    connection: bullRedisConnection,
    concurrency: 5,
  },
);

emailWorker.on("completed", (job) => {
  console.log(`Email job completed: ${job.id}`);
});

emailWorker.on("failed", (job, error) => {
  console.error(`Email job failed: ${job?.id}`, error.message);
});

emailWorker.on("error", (error) => {
  console.error("Worker error:", error);
});
