/**
 * Error Handling Utilities for MirrorEngine
 * 
 * Provides comprehensive error handling for async functions,
 * common error scenarios, and user-friendly error messages.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native';

// Error types for better categorization
export enum ErrorType {
  NETWORK = 'network',
  STORAGE = 'storage',
  PERMISSION = 'permission',
  VALIDATION = 'validation',
  UNKNOWN = 'unknown',
}

// Error severity levels
export enum ErrorSeverity {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical',
}

// Error log entry interface
export interface ErrorLogEntry {
  id: string;
  timestamp: string;
  type: ErrorType;
  severity: ErrorSeverity;
  message: string;
  stack?: string;
  component?: string;
  userAction?: string;
  context?: Record<string, any>;
}

// User-friendly error messages
const ERROR_MESSAGES = {
  [ErrorType.NETWORK]: {
    title: 'Connection Error',
    message: 'Please check your internet connection and try again.',
    suggestion: 'Try switching between WiFi and mobile data.',
  },
  [ErrorType.STORAGE]: {
    title: 'Storage Error',
    message: 'There was a problem saving or loading your data.',
    suggestion: 'Try restarting the app. Your data should be safe.',
  },
  [ErrorType.PERMISSION]: {
    title: 'Permission Required',
    message: 'This feature requires permission to access your device.',
    suggestion: 'Go to Settings > MirrorEngine and enable the required permissions.',
  },
  [ErrorType.VALIDATION]: {
    title: 'Invalid Input',
    message: 'Please check your input and try again.',
    suggestion: 'Make sure all required fields are filled correctly.',
  },
  [ErrorType.UNKNOWN]: {
    title: 'Something Went Wrong',
    message: 'An unexpected error occurred. Please try again.',
    suggestion: 'If the problem continues, try restarting the app.',
  },
};

/**
 * Categorize error based on error message and type
 */
export function categorizeError(error: Error | string): ErrorType {
  const message = typeof error === 'string' ? error : error.message;
  const lowerMessage = message.toLowerCase();

  if (lowerMessage.includes('network') || lowerMessage.includes('fetch') || lowerMessage.includes('connection')) {
    return ErrorType.NETWORK;
  }
  if (lowerMessage.includes('storage') || lowerMessage.includes('asyncstorage') || lowerMessage.includes('database')) {
    return ErrorType.STORAGE;
  }
  if (lowerMessage.includes('permission') || lowerMessage.includes('access') || lowerMessage.includes('denied')) {
    return ErrorType.PERMISSION;
  }
  if (lowerMessage.includes('validation') || lowerMessage.includes('invalid') || lowerMessage.includes('required')) {
    return ErrorType.VALIDATION;
  }

  return ErrorType.UNKNOWN;
}

/**
 * Determine error severity based on error type and context
 */
export function determineSeverity(errorType: ErrorType, context?: Record<string, any>): ErrorSeverity {
  switch (errorType) {
    case ErrorType.CRITICAL:
      return ErrorSeverity.CRITICAL;
    case ErrorType.NETWORK:
      return context?.isRetryable ? ErrorSeverity.MEDIUM : ErrorSeverity.HIGH;
    case ErrorType.STORAGE:
      return context?.isDataLoss ? ErrorSeverity.CRITICAL : ErrorSeverity.HIGH;
    case ErrorType.PERMISSION:
      return ErrorSeverity.MEDIUM;
    case ErrorType.VALIDATION:
      return ErrorSeverity.LOW;
    default:
      return ErrorSeverity.MEDIUM;
  }
}

/**
 * Get user-friendly error message
 */
export function getUserFriendlyMessage(errorType: ErrorType): { title: string; message: string; suggestion: string } {
  return ERROR_MESSAGES[errorType] || ERROR_MESSAGES[ErrorType.UNKNOWN];
}

/**
 * Log error to storage for crash reporting
 */
export async function logError(
  error: Error | string,
  component?: string,
  context?: Record<string, any>,
  userAction?: string
): Promise<void> {
  try {
    const errorType = categorizeError(error);
    const severity = determineSeverity(errorType, context);
    
    const errorLog: ErrorLogEntry = {
      id: `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
      type: errorType,
      severity,
      message: typeof error === 'string' ? error : error.message,
      stack: typeof error === 'object' ? error.stack : undefined,
      component,
      userAction,
      context,
    };

    const existingLogs = await AsyncStorage.getItem('@OWNLY:errorLogs');
    const logs: ErrorLogEntry[] = existingLogs ? JSON.parse(existingLogs) : [];
    logs.push(errorLog);
    
    // Keep only last 100 errors
    if (logs.length > 100) {
      logs.splice(0, logs.length - 100);
    }
    
    await AsyncStorage.setItem('@OWNLY:errorLogs', JSON.stringify(logs));
  } catch (logError) {
    console.error('Failed to log error:', logError);
  }
}

/**
 * Show user-friendly error alert
 */
export function showErrorAlert(
  error: Error | string,
  onRetry?: () => void,
  onDismiss?: () => void
): void {
  const errorType = categorizeError(error);
  const { title, message, suggestion } = getUserFriendlyMessage(errorType);
  
  const buttons = [
    { text: 'OK', onPress: onDismiss },
  ];
  
  if (onRetry) {
    buttons.unshift({ text: 'Try Again', onPress: onRetry });
  }

  Alert.alert(title, `${message}\n\n${suggestion}`, buttons);
}

/**
 * Wrap async function with error handling
 */
export function withErrorHandling<T extends any[], R>(
  fn: (...args: T) => Promise<R>,
  options: {
    componentName?: string;
    errorMessage?: string;
    showAlert?: boolean;
    onError?: (error: Error) => void;
    fallbackValue?: R;
  } = {}
): (...args: T) => Promise<R | null> {
  return async (...args: T): Promise<R | null> => {
    try {
      return await fn(...args);
    } catch (error) {
      const errorObj = error instanceof Error ? error : new Error(String(error));
      
      // Log the error
      await logError(errorObj, options.componentName);
      
      // Call custom error handler
      if (options.onError) {
        options.onError(errorObj);
      }
      
      // Show alert if requested
      if (options.showAlert) {
        showErrorAlert(errorObj);
      }
      
      // Log to console
      console.error(options.errorMessage || 'Async function error:', errorObj);
      
      return options.fallbackValue || null;
    }
  };
}

/**
 * Retry function with exponential backoff
 */
export async function withRetry<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  baseDelay: number = 1000
): Promise<T> {
  let lastError: Error;
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      
      if (attempt === maxRetries) {
        throw lastError;
      }
      
      // Exponential backoff
      const delay = baseDelay * Math.pow(2, attempt);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
  
  throw lastError!;
}

/**
 * Safe JSON parsing with error handling
 */
export function safeJsonParse<T>(jsonString: string, fallback: T): T {
  try {
    return JSON.parse(jsonString);
  } catch (error) {
    return fallback;
  }
}

/**
 * Safe AsyncStorage operations
 */
export const safeAsyncStorage = {
  async getItem(key: string, fallback: any = null): Promise<any> {
    try {
      const value = await AsyncStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch (error) {
      console.error(`AsyncStorage getItem error for key "${key}":`, error);
      return fallback;
    }
  },

  async setItem(key: string, value: any): Promise<boolean> {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error(`AsyncStorage setItem error for key "${key}":`, error);
      return false;
    }
  },

  async removeItem(key: string): Promise<boolean> {
    try {
      await AsyncStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error(`AsyncStorage removeItem error for key "${key}":`, error);
      return false;
    }
  },

  async clear(): Promise<boolean> {
    try {
      await AsyncStorage.clear();
      return true;
    } catch (error) {
      return false;
    }
  },
};

/**
 * Network error detection
 */
export function isNetworkError(error: Error): boolean {
  const message = error.message.toLowerCase();
  return message.includes('network') || 
         message.includes('fetch') || 
         message.includes('connection') ||
         message.includes('timeout') ||
         message.includes('econnrefused');
}

/**
 * Storage error detection
 */
export function isStorageError(error: Error): boolean {
  const message = error.message.toLowerCase();
  return message.includes('storage') || 
         message.includes('asyncstorage') || 
         message.includes('database') ||
         message.includes('quota') ||
         message.includes('disk');
}

/**
 * Permission error detection
 */
export function isPermissionError(error: Error): boolean {
  const message = error.message.toLowerCase();
  return message.includes('permission') || 
         message.includes('access') || 
         message.includes('denied') ||
         message.includes('unauthorized');
}

/**
 * Get error logs for debugging
 */
export async function getErrorLogs(): Promise<ErrorLogEntry[]> {
  try {
    const logs = await AsyncStorage.getItem('@OWNLY:errorLogs');
    return logs ? JSON.parse(logs) : [];
  } catch (error) {
    console.error('Failed to get error logs:', error);
    return [];
  }
}

/**
 * Clear error logs
 */
export async function clearErrorLogs(): Promise<void> {
  try {
    await AsyncStorage.removeItem('@OWNLY:errorLogs');
  } catch (error) {
    console.error('Failed to clear error logs:', error);
  }
}

/**
 * Export error logs for crash reporting
 */
export async function exportErrorLogs(): Promise<string> {
  try {
    const logs = await getErrorLogs();
    return JSON.stringify(logs, null, 2);
  } catch (error) {
    console.error('Failed to export error logs:', error);
    return '[]';
  }
} 