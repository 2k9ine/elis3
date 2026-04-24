const cache = new Map();

/**
 * Fetch with caching
 * @param {string} key - Cache key
 * @param {Function} fetcher - Function that returns a Promise
 * @param {number} ttl - Time to live in milliseconds (default 5 minutes)
 * @param {boolean} force - Force refresh
 */
export async function fetchCached(key, fetcher, ttl = 5 * 60 * 1000, force = false) {
  if (!force && cache.has(key)) {
    const { data, timestamp } = cache.get(key);
    if (Date.now() - timestamp < ttl) {
      return data;
    }
  }

  const data = await fetcher();
  cache.set(key, { data, timestamp: Date.now() });
  return data;
}

/**
 * Invalidate specific cache keys
 * @param {string|RegExp|Function} matcher - Key to match, regex, or predicate function
 */
export function invalidateCache(matcher) {
  if (typeof matcher === 'string') {
    cache.delete(matcher);
  } else if (matcher instanceof RegExp) {
    for (const key of cache.keys()) {
      if (matcher.test(key)) cache.delete(key);
    }
  } else if (typeof matcher === 'function') {
    for (const key of cache.keys()) {
      if (matcher(key)) cache.delete(key);
    }
  }
}

/**
 * Clear the entire cache
 */
export function clearCache() {
  cache.clear();
}
