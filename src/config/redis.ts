import { createClient, RedisClientType } from 'redis';

let redisClient: RedisClientType | null = null;

export const connectRedis = async (): Promise<RedisClientType> => {
  try {
    // Try to connect to Redis if REDIS_URL is provided
    const redisUrl = process.env.REDIS_URL;
    
    if (redisUrl) {
      redisClient = createClient({ url: redisUrl });
      
      redisClient.on('error', (err) => {
        console.error('Redis Client Error:', err);
      });

      redisClient.on('connect', () => {
        console.log('✅ Connected to Redis');
      });

      await redisClient.connect();
      return redisClient;
    } else {
      console.warn('⚠️ REDIS_URL not provided. Running without Redis cache (using in-memory fallback)');
      // Return a mock client for development
      return null as any;
    }
  } catch (error) {
    console.error('❌ Failed to connect to Redis:', error);
    console.log('⚠️ Falling back to in-memory cache');
    return null as any;
  }
};

export const getRedisClient = (): RedisClientType | null => {
  return redisClient;
};

// In-memory cache fallback when Redis is not available
class InMemoryCache {
  private cache: Map<string, { value: string; expiry: number }> = new Map();

  async get(key: string): Promise<string | null> {
    const item = this.cache.get(key);
    if (!item) return null;
    
    if (Date.now() > item.expiry) {
      this.cache.delete(key);
      return null;
    }
    
    return item.value;
  }

  async set(key: string, value: string, options?: { EX?: number }): Promise<void> {
    const expiry = options?.EX 
      ? Date.now() + (options.EX * 1000)
      : Date.now() + (7 * 24 * 60 * 60 * 1000); // 7 days default
    
    this.cache.set(key, { value, expiry });
  }

  async del(key: string): Promise<void> {
    this.cache.delete(key);
  }

  async keys(pattern: string): Promise<string[]> {
    const regex = new RegExp('^' + pattern.replace('*', '.*') + '$');
    return Array.from(this.cache.keys()).filter(key => regex.test(key));
  }

  // Cleanup expired items periodically
  startCleanup() {
    setInterval(() => {
      const now = Date.now();
      for (const [key, item] of this.cache.entries()) {
        if (now > item.expiry) {
          this.cache.delete(key);
        }
      }
    }, 60000); // Every minute
  }
}

export const inMemoryCache = new InMemoryCache();
inMemoryCache.startCleanup();

// Unified cache interface
export const cacheGet = async (key: string): Promise<string | null> => {
  if (redisClient) {
    return await redisClient.get(key);
  }
  return await inMemoryCache.get(key);
};

export const cacheSet = async (key: string, value: string, expirySeconds?: number): Promise<void> => {
  if (redisClient) {
    if (expirySeconds) {
      await redisClient.set(key, value, { EX: expirySeconds });
    } else {
      await redisClient.set(key, value);
    }
  } else {
    await inMemoryCache.set(key, value, expirySeconds ? { EX: expirySeconds } : undefined);
  }
};

export const cacheDel = async (key: string): Promise<void> => {
  if (redisClient) {
    await redisClient.del(key);
  } else {
    await inMemoryCache.del(key);
  }
};

export const cacheKeys = async (pattern: string): Promise<string[]> => {
  if (redisClient) {
    return await redisClient.keys(pattern);
  }
  return await inMemoryCache.keys(pattern);
};
