// Simple cache helper with in-memory fallback
const inMemoryStore = new Map();

const memoryCache = {
  get: async (key) => {
    const item = inMemoryStore.get(key);
    if (!item) return null;
    if (Date.now() > item.expiresAt) {
      inMemoryStore.delete(key);
      return null;
    }
    return item.value;
  },
  set: async (key, value, ttlSeconds = 60) => {
    inMemoryStore.set(key, {
      value,
      expiresAt: Date.now() + ttlSeconds * 1000
    });
  },
  del: async (key) => {
    inMemoryStore.delete(key);
  },
  flush: async () => {
    inMemoryStore.clear();
  }
};

module.exports = {
  get: memoryCache.get,
  set: memoryCache.set,
  del: memoryCache.del,
  flush: memoryCache.flush
};
