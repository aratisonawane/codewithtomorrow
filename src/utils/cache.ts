import { createCache } from 'cache-manager';

const memoryCache = createCache({
  ttl: 5 * 60 * 1000 // 5 minutes
});

export async function getFromCache<T>(key: string): Promise<T | undefined> {
  return memoryCache.get<T>(key);
}

export async function setCache<T>(key: string, value: T, ttlSeconds?: number): Promise<void> {
  if (ttlSeconds) {
    await memoryCache.set(key, value, ttlSeconds * 1000);
    return;
  }
  await memoryCache.set(key, value);
}

export async function deleteCache(key: string): Promise<void> {
  await memoryCache.del(key);
}

export async function resetCache(): Promise<void> {
  await memoryCache.clear();
}

