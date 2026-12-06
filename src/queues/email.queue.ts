import { Queue } from "bullmq";
import { EMAIL_QUEUE, WelcomeEmailJob } from "./email.types";
import { bullRedisConnection } from "../lib/redis";

export const emailQueue = new Queue<WelcomeEmailJob>(EMAIL_QUEUE, {
  connection: bullRedisConnection,

  defaultJobOptions: {
    attempts: 3,

    backoff: {
      type: "exponential",
      delay: 2000,
    },

    removeOnComplete: {
      age: 86400,
      count: 1000,
    },

    removeOnFail: {
      age: 2592000,
      count: 5000,
    },
  },
});
