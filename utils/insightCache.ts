/**
 * Insight Cache Utility
 * 
 * Caches generated insights to improve performance and reduce redundant computations.
 * Implements LRU (Least Recently Used) cache with automatic cleanup.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

interface CachedInsight {
  id: string;
  data: any;
  timestamp: number;
  type: 'checkin' | 'weekly' | 'recommendation' | 'pattern';
  checkinCount: number;
  lastCheckinId?: string;
}

interface CacheConfig {
  maxSize: number;
  ttl: number; // Time to live in milliseconds
  cleanupInterval: number;
}

class InsightCache {
  private cache: Map<string, CachedInsight> = new Map();
  private config: CacheConfig = {
    maxSize: 50,
    ttl: 24 * 60 * 60 * 1000, // 24 hours
    cleanupInterval: 60 * 60 * 1000, // 1 hour
  };
  private lastCleanup: number = Date.now();

  constructor(config?: Partial<CacheConfig>) {
    this.config = { ...this.config, ...config };
    this.loadFromStorage();
    this.scheduleCleanup();
  }

  /**
   * Generate a cache key based on insight type and data
   */
  private generateKey(type: string, data: any): string {
    const dataHash = this.hashData(data);
    return `${type}_${dataHash}`;
  }

  /**
   * Simple hash function for data
   */
  private hashData(data: any): string {
    if (Array.isArray(data)) {
      return `array_${data.length}_${data.map(item => this.hashData(item)).join('_')}`;
    }
    if (typeof data === 'object' && data !== null) {
      const keys = Object.keys(data).sort();
      return `obj_${keys.map(key => `${key}_${this.hashData(data[key])}`).join('_')}`;
    }
    return String(data);
  }

  /**
   * Get cached insight if available and valid
   */
  async get(type: string, data: any): Promise<any | null> {
    const key = this.generateKey(type, data);
    const cached = this.cache.get(key);

    if (!cached) {
      return null;
    }

    // Check if cache is still valid
    if (Date.now() - cached.timestamp > this.config.ttl) {
      this.cache.delete(key);
      return null;
    }

    // Check if data has changed (for check-ins)
    if (type === 'checkin' && Array.isArray(data)) {
      if (cached.checkinCount !== data.length || 
          (cached.lastCheckinId && data.length > 0 && data[data.length - 1].id !== cached.lastCheckinId)) {
        this.cache.delete(key);
        return null;
      }
    }

    // Update access time (LRU)
    cached.timestamp = Date.now();
    this.cache.set(key, cached);

    return cached.data;
  }

  /**
   * Store insight in cache
   */
  async set(type: string, data: any, insight: any): Promise<void> {
    const key = this.generateKey(type, data);
    
    // Check cache size and remove oldest entries if needed
    if (this.cache.size >= this.config.maxSize) {
      this.evictOldest();
    }

    const cachedInsight: CachedInsight = {
      id: key,
      data: insight,
      timestamp: Date.now(),
      type: type as any,
      checkinCount: Array.isArray(data) ? data.length : 0,
      lastCheckinId: Array.isArray(data) && data.length > 0 ? data[data.length - 1].id : undefined,
    };

    this.cache.set(key, cachedInsight);
    await this.saveToStorage();
  }

  /**
   * Remove oldest entries from cache
   */
  private evictOldest(): void {
    const entries = Array.from(this.cache.entries());
    entries.sort((a, b) => a[1].timestamp - b[1].timestamp);
    
    // Remove 20% of oldest entries
    const toRemove = Math.ceil(this.config.maxSize * 0.2);
    for (let i = 0; i < toRemove && i < entries.length; i++) {
      this.cache.delete(entries[i][0]);
    }
  }

  /**
   * Clean up expired entries
   */
  private cleanup(): void {
    const now = Date.now();
    const expiredKeys: string[] = [];

    for (const [key, cached] of this.cache.entries()) {
      if (now - cached.timestamp > this.config.ttl) {
        expiredKeys.push(key);
      }
    }

    expiredKeys.forEach(key => this.cache.delete(key));
    
    if (expiredKeys.length > 0) {
      this.saveToStorage();
    }
  }

  /**
   * Schedule periodic cleanup
   */
  private scheduleCleanup(): void {
    setInterval(() => {
      this.cleanup();
    }, this.config.cleanupInterval);
  }

  /**
   * Save cache to AsyncStorage
   */
  private async saveToStorage(): Promise<void> {
    try {
      const cacheData = Array.from(this.cache.entries());
      await AsyncStorage.setItem('@MirrorEngine:insightCache', JSON.stringify(cacheData));
    } catch (error) {
      }
  }

  /**
   * Load cache from AsyncStorage
   */
  private async loadFromStorage(): Promise<void> {
    try {
      const cacheData = await AsyncStorage.getItem('@MirrorEngine:insightCache');
      if (cacheData) {
        const entries = JSON.parse(cacheData);
        this.cache = new Map(entries);
        
        // Clean up expired entries on load
        this.cleanup();
      }
    } catch (error) {
      }
  }

  /**
   * Clear all cached insights
   */
  async clear(): Promise<void> {
    this.cache.clear();
    await AsyncStorage.removeItem('@MirrorEngine:insightCache');
  }

  /**
   * Get cache statistics
   */
  getStats(): { size: number; maxSize: number; hitRate: number } {
    return {
      size: this.cache.size,
      maxSize: this.config.maxSize,
      hitRate: 0, 
    };
  }

  /**
   * Preload insights for common scenarios
   */
  async preloadInsights(checkins: any[]): Promise<void> {
    if (checkins.length === 0) return;

    // Preload weekly insights
    const thisWeek = checkins.filter((c: any) => {
      const today = new Date();
      const date = new Date(c.date);
      const startOfWeek = new Date(today);
      startOfWeek.setDate(today.getDate() - today.getDay());
      startOfWeek.setHours(0, 0, 0, 0);
      return date >= startOfWeek;
    });

    if (thisWeek.length > 0) {
      // This will be populated when insights are actually generated
      // The cache will store them for future use
    }
  }
}

// Create singleton instance
const insightCache = new InsightCache();

export default insightCache;

/**
 * Higher-order function to cache insight generation
 */
export function withInsightCache<T extends any[], R>(
  fn: (...args: T) => Promise<R>,
  type: string
): (...args: T) => Promise<R> {
  return async (...args: T): Promise<R> => {
    // Try to get from cache first
    const cached = await insightCache.get(type, args[0]);
    if (cached !== null) {
      return cached;
    }

    // Generate new insight
    const result = await fn(...args);
    
    // Cache the result
    await insightCache.set(type, args[0], result);
    
    return result;
  };
}

/**
 * Utility functions for common insight types
 */
export const cachedInsights = {
  checkin: withInsightCache(
    async (checkin: any) => {
      const { generateCheckInInsights } = await import('./unifiedInsights');
      return generateCheckInInsights(checkin);
    },
    'checkin'
  ),
  
  weekly: withInsightCache(
    async (checkins: any[]) => {
      const { generateMeaningfulInsights } = await import('./unifiedInsights');
      return generateMeaningfulInsights(checkins);
    },
    'weekly'
  ),
  
  recommendations: withInsightCache(
    async (checkins: any[]) => {
      const { generateRecommendations } = await import('./unifiedInsights');
      return generateRecommendations(checkins);
    },
    'recommendation'
  ),
  
  patterns: withInsightCache(
    async (checkins: any[]) => {
      const { generatePatternInsight } = await import('./patternAnalysis');
      return generatePatternInsight(checkins);
    },
    'pattern'
  ),
}; 