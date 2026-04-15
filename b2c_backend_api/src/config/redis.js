// Redis configuration — stub for Phase 1
// Will be implemented when Redis is added for caching and session management

const redisConfig = {
  host: process.env.REDIS_HOST || 'localhost',
  port: process.env.REDIS_PORT || 6379,
  password: process.env.REDIS_PASSWORD || '',
};

export default redisConfig;
