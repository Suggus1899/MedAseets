import IORedis from 'ioredis';

export function getRedisConnection(): IORedis {
  const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
  
  return new IORedis(redisUrl, {
    maxRetriesPerRequest: null,
  });
}
