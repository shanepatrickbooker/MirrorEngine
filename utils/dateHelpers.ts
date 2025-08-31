/**
 * Date Utilities for MirrorEngine
 * 
 * This file consolidates all date-related utility functions used throughout the app.
 * It provides consistent date handling, formatting, and calculation functions.
 */

/**
 * Check if two dates represent the same day
 * @param date1 First date to compare
 * @param date2 Second date to compare
 * @returns true if both dates are the same day
 */
export function isSameDay(date1: Date, date2: Date): boolean {
  return date1.getFullYear() === date2.getFullYear() &&
         date1.getMonth() === date2.getMonth() &&
         date1.getDate() === date2.getDate();
}

/**
 * Check if two dates are consecutive days
 * @param lastDate The earlier date
 * @param currentDate The later date
 * @returns true if currentDate is exactly one day after lastDate
 */
export function isConsecutiveDay(lastDate: Date, currentDate: Date): boolean {
  const lastDateOnly = new Date(lastDate.getFullYear(), lastDate.getMonth(), lastDate.getDate());
  const currentDateOnly = new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate());
  
  const diffTime = currentDateOnly.getTime() - lastDateOnly.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  
  return diffDays === 1;
}

/**
 * Get a date that is a specified number of days ago
 * @param days Number of days to go back
 * @returns Date object representing that many days ago
 */
export function getDaysAgo(days: number): Date {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date;
}

/**
 * Get the start of the current week (Sunday)
 * @returns Date object representing the start of the current week
 */
export function getStartOfWeek(): Date {
  const now = new Date();
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay());
  return startOfWeek;
}

/**
 * Get the start of the previous week
 * @returns Date object representing the start of the previous week
 */
export function getStartOfLastWeek(): Date {
  const startOfLastWeek = getStartOfWeek();
  startOfLastWeek.setDate(startOfLastWeek.getDate() - 7);
  return startOfLastWeek;
}

/**
 * Format a date for display
 * @param date Date to format
 * @param format Format string ('short', 'long', 'relative')
 * @returns Formatted date string
 */
export function formatDate(date: Date, format: 'short' | 'long' | 'relative' = 'short'): string {
  const now = new Date();
  const diffTime = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  switch (format) {
    case 'short':
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric' 
      });
    
    case 'long':
      return date.toLocaleDateString('en-US', { 
        weekday: 'long',
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      });
    
    case 'relative':
      if (diffDays === 0) return 'Today';
      if (diffDays === 1) return 'Yesterday';
      if (diffDays < 7) return `${diffDays} days ago`;
      if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
      if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
      return `${Math.floor(diffDays / 365)} years ago`;
    
    default:
      return date.toLocaleDateString();
  }
}

/**
 * Get the period label for a given hour (morning, afternoon, evening, night)
 * @param hour Hour of the day (0-23)
 * @returns Period label
 */
export function getPeriodLabel(hour: number): string {
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'afternoon';
  if (hour >= 17 && hour < 21) return 'evening';
  return 'night';
}

/**
 * Format hour for 12-hour display
 * @param hour Hour of the day (0-23)
 * @returns Formatted hour for 12-hour display
 */
export function formatHour(hour: number): number {
  if (hour === 0) return 12;
  if (hour > 12) return hour - 12;
  return hour;
}

/**
 * Check if a date string represents today
 * @param dateString ISO date string
 * @returns true if the date is today
 */
export function isToday(dateString: string): boolean {
  const date = new Date(dateString);
  const today = new Date();
  return isSameDay(date, today);
}

/**
 * Get the number of days between two dates
 * @param date1 First date
 * @param date2 Second date
 * @returns Number of days between the dates
 */
export function getDaysBetween(date1: Date, date2: Date): number {
  const timeDiff = Math.abs(date2.getTime() - date1.getTime());
  return Math.ceil(timeDiff / (1000 * 3600 * 24));
}

/**
 * Get the start of a given month
 * @param date Date to get the month start for
 * @returns Date object representing the first day of the month
 */
export function getStartOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

/**
 * Get the end of a given month
 * @param date Date to get the month end for
 * @returns Date object representing the last day of the month
 */
export function getEndOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0);
}

/**
 * Check if a date is within a date range
 * @param date Date to check
 * @param startDate Start of range
 * @param endDate End of range
 * @returns true if date is within the range (inclusive)
 */
export function isDateInRange(date: Date, startDate: Date, endDate: Date): boolean {
  return date >= startDate && date <= endDate;
}

/**
 * Get the quarter (1-4) for a given date
 * @param date Date to get quarter for
 * @returns Quarter number (1-4)
 */
export function getQuarter(date: Date): number {
  const month = date.getMonth();
  if (month < 3) return 1;
  if (month < 6) return 2;
  if (month < 9) return 3;
  return 4;
}

/**
 * Get the start of a quarter
 * @param year Year
 * @param quarter Quarter number (1-4)
 * @returns Date object representing the start of the quarter
 */
export function getStartOfQuarter(year: number, quarter: number): Date {
  const month = (quarter - 1) * 3;
  return new Date(year, month, 1);
}

/**
 * Get the end of a quarter
 * @param year Year
 * @param quarter Quarter number (1-4)
 * @returns Date object representing the end of the quarter
 */
export function getEndOfQuarter(year: number, quarter: number): Date {
  const month = quarter * 3 - 1;
  return new Date(year, month + 1, 0);
} 