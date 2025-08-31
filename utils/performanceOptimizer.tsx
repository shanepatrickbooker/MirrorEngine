/**
 * Performance Optimization Utilities
 * 
 * Provides utilities for optimizing React Native app performance:
 * - React.memo wrappers for components
 * - List optimization helpers
 * - Debounced functions
 * - Performance monitoring
 */

import React, { memo, useCallback, useMemo } from 'react';
import { FlatList, VirtualizedList } from 'react-native';

/**
 * Higher-order component for memoizing components with custom comparison
 */
export function withMemo<T extends React.ComponentType<any>>(
  Component: T,
  propsAreEqual?: (prevProps: React.ComponentProps<T>, nextProps: React.ComponentProps<T>) => boolean
): React.MemoExoticComponent<T> {
  return memo(Component, propsAreEqual);
}

/**
 * Optimized FlatList with performance enhancements
 */
export const OptimizedFlatList = memo(FlatList);

/**
 * Optimized VirtualizedList with performance enhancements
 */
export const OptimizedVirtualizedList = memo(VirtualizedList);

/**
 * Debounce function to limit how often a function can be called
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;
  
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

/**
 * Throttle function to limit function execution rate
 */
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean;
  
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

/**
 * Hook for creating optimized callback functions
 */
export function useOptimizedCallback<T extends (...args: any[]) => any>(
  callback: T,
  deps: React.DependencyList
): T {
  return useCallback(callback, deps);
}

/**
 * Hook for creating optimized memoized values
 */
export function useOptimizedMemo<T>(
  factory: () => T,
  deps: React.DependencyList
): T {
  return useMemo(factory, deps);
}

/**
 * Performance monitoring utility
 */
export class PerformanceMonitor {
  private static instance: PerformanceMonitor;
  private metrics: Map<string, number[]> = new Map();
  private startTimes: Map<string, number> = new Map();

  static getInstance(): PerformanceMonitor {
    if (!PerformanceMonitor.instance) {
      PerformanceMonitor.instance = new PerformanceMonitor();
    }
    return PerformanceMonitor.instance;
  }

  startTimer(name: string): void {
    this.startTimes.set(name, performance.now());
  }

  endTimer(name: string): number {
    const startTime = this.startTimes.get(name);
    if (!startTime) {
      return 0;
    }

    const duration = performance.now() - startTime;
    this.startTimes.delete(name);

    if (!this.metrics.has(name)) {
      this.metrics.set(name, []);
    }
    this.metrics.get(name)!.push(duration);

    return duration;
  }

  getAverageTime(name: string): number {
    const times = this.metrics.get(name);
    if (!times || times.length === 0) return 0;
    
    return times.reduce((sum, time) => sum + time, 0) / times.length;
  }

  getMetrics(): Record<string, { average: number; count: number }> {
    const result: Record<string, { average: number; count: number }> = {};
    
    for (const [name, times] of this.metrics.entries()) {
      result[name] = {
        average: this.getAverageTime(name),
        count: times.length
      };
    }
    
    return result;
  }

  clearMetrics(): void {
    this.metrics.clear();
    this.startTimes.clear();
  }
}

/**
 * Hook for performance monitoring
 */
export function usePerformanceMonitor() {
  const monitor = PerformanceMonitor.getInstance();
  
  return {
    startTimer: monitor.startTimer.bind(monitor),
    endTimer: monitor.endTimer.bind(monitor),
    getMetrics: monitor.getMetrics.bind(monitor),
    clearMetrics: monitor.clearMetrics.bind(monitor)
  };
}

/**
 * Optimized list item component wrapper
 */
export function createOptimizedListItem<T>(
  ItemComponent: React.ComponentType<T>,
  keyExtractor: (item: any, index: number) => string,
  shouldItemUpdate?: (prevItem: any, nextItem: any) => boolean
): React.ComponentType<T> {
  const OptimizedItem = memo(ItemComponent, shouldItemUpdate);
  
  return React.forwardRef<any, T>((props, ref) => {
    return React.createElement(OptimizedItem, { ...props, forwardedRef: ref });
  });
}

/**
 * Optimized list renderer with performance enhancements
 */
export function createOptimizedList<T>(
  ItemComponent: React.ComponentType<T>,
  keyExtractor: (item: any, index: number) => string,
  options?: {
    shouldItemUpdate?: (prevItem: any, nextItem: any) => boolean;
    getItemLayout?: (data: any, index: number) => { length: number; offset: number; index: number };
    initialNumToRender?: number;
    maxToRenderPerBatch?: number;
    windowSize?: number;
    removeClippedSubviews?: boolean;
  }
) {
  const OptimizedItem = createOptimizedListItem(ItemComponent, keyExtractor, options?.shouldItemUpdate);
  
  return React.forwardRef<FlatList, any>((props, ref) => {
    return React.createElement(OptimizedFlatList, {
      ...props,
      ref: ref,
      data: props.data,
      renderItem: ({ item, index }: any) => React.createElement(OptimizedItem, { ...item, index }),
      keyExtractor: keyExtractor,
      getItemLayout: options?.getItemLayout,
      initialNumToRender: options?.initialNumToRender || 10,
      maxToRenderPerBatch: options?.maxToRenderPerBatch || 10,
      windowSize: options?.windowSize || 21,
      removeClippedSubviews: options?.removeClippedSubviews ?? true,
      updateCellsBatchingPeriod: 50,
      onEndReachedThreshold: 0.5
    });
  });
}

/**
 * Hook for optimizing expensive calculations
 */
export function useExpensiveCalculation<T>(
  calculation: () => T,
  deps: React.DependencyList,
  options?: {
    enabled?: boolean;
    cacheKey?: string;
  }
): T | null {
  const [result, setResult] = React.useState<T | null>(null);
  const [isCalculating, setIsCalculating] = React.useState(false);

  const memoizedCalculation = useMemo(() => calculation, deps);

  React.useEffect(() => {
    if (options?.enabled === false) return;

    setIsCalculating(true);
    
    // Use requestIdleCallback for non-blocking calculations
    if (typeof requestIdleCallback !== 'undefined') {
      requestIdleCallback(() => {
        const calculated = memoizedCalculation();
        setResult(calculated);
        setIsCalculating(false);
      });
    } else {
      // Fallback for environments without requestIdleCallback
      setTimeout(() => {
        const calculated = memoizedCalculation();
        setResult(calculated);
        setIsCalculating(false);
      }, 0);
    }
  }, [memoizedCalculation, options?.enabled]);

  return isCalculating ? null : result;
}

/**
 * Hook for lazy loading components
 */
export function useLazyComponent<T extends React.ComponentType<any>>(
  importFunc: () => Promise<{ default: T }>,
  fallback?: React.ComponentType
): React.ComponentType<any> {
  const [Component, setComponent] = React.useState<T | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    importFunc()
      .then(module => {
        setComponent(() => module.default);
        setIsLoading(false);
      })
      .catch(error => {
        console.error('Failed to load lazy component:', error);
        setIsLoading(false);
      });
  }, [importFunc]);

  if (isLoading || !Component) {
    return fallback || (() => null);
  }

  return Component;
}

/**
 * Performance optimization constants
 */
export const PERFORMANCE_CONSTANTS = {
  DEBOUNCE_DELAY: 300,
  THROTTLE_DELAY: 100,
  LIST_BATCH_SIZE: 10,
  LIST_WINDOW_SIZE: 21,
  CALCULATION_TIMEOUT: 16, // One frame at 60fps
} as const;

/**
 * Utility for checking if component should re-render
 */
export function shouldComponentUpdate<T extends Record<string, any>>(
  prevProps: T,
  nextProps: T,
  keysToCompare?: (keyof T)[]
): boolean {
  const keys = keysToCompare || Object.keys(prevProps) as (keyof T)[];
  
  for (const key of keys) {
    if (prevProps[key] !== nextProps[key]) {
      return true;
    }
  }
  
  return false;
}

/**
 * Hook for preventing unnecessary re-renders
 */
export function usePreventRerender<T extends Record<string, any>>(
  props: T,
  keysToCompare?: (keyof T)[]
): T {
  const prevPropsRef = React.useRef<T>(props);
  
  React.useEffect(() => {
    prevPropsRef.current = props;
  });
  
  const shouldUpdate = React.useMemo(() => {
    return shouldComponentUpdate(prevPropsRef.current, props, keysToCompare);
  }, [props, keysToCompare]);
  
  if (!shouldUpdate) {
    return prevPropsRef.current;
  }
  
  return props;
} 