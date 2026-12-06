import { createClient } from "redis";
import config from "../config";
import { createNodeRedisClient } from "bullmq";

const redisClient = createClient({
  username: config.redis_username,
  password: config.redis_password,
  socket: {
    host: config.redis_host,
    port: Number(config.redis_port),
    reconnectStrategy: (retries) => {
      return Math.min(retries * 500, 5000);
    },
  },
});

redisClient.on("error", (error) => {
  console.error("Redis connection error:", error);
});

redisClient.on("connect", () => {
  console.log("Redis connected");
});

export const bullRedisConnection = createNodeRedisClient(redisClient);

export const connectRedis = async () => {
  if (!redisClient.isOpen) {
    await redisClient.connect();
  }
};