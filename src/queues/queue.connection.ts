import { Redis } from 'ioredis';
import { env } from '../config/env.js';

export const bullmqRedis = new Redis({
    host: env.REDIS_HOST,
    port: Number(env.REDIS_PORT),
    password: env.REDIS_PASSWORD || undefined,

    maxRetriesPerRequest: null
});

