import config from "../config";

export const bullMQConnection = {
  host: config.redis_host,
  port: Number(config.redis_port),
  username: config.redis_username,
  password: config.redis_password,
  maxRetriesPerRequest: null,
};
