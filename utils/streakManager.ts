import AsyncStorage from '@react-native-async-storage/async-storage';

const STREAK_KEY = 'currentStreak';
const LAST_CHECKIN_DATE_KEY = 'lastCheckinDate';
const LONGEST_STREAK_KEY = 'longestStreak';
const TOTAL_CHECKINS_KEY = 'totalCheckins';

export interface StreakData {
  currentStreak: number;
  lastCheckinDate: string | null;
  longestStreak: number;
  totalCheckins: number;
}

export const STREAK_MILESTONES = [3, 7, 14, 30, 50, 100, 365];

export function getMilestoneMessage(days: number): string | null {
  switch (days) {
    case 3:
      return "🎯 3 Day Streak! You're building momentum!";
    case 7:
      return "🔥 One Week Strong! Your consistency is amazing!";
    case 14:
      return "💪 Two Weeks! You're making this a habit!";
    case 30:
      return "🏆 30 Days! You're a mood tracking champion!";
    case 50:
      return "⭐ 50 Days! Your dedication is inspiring!";
    case 100:
      return "💯 100 Days! You've mastered self-reflection!";
    case 365:
      return "🎊 ONE YEAR! You're a mindfulness legend!";
    default:
      return null;
  }
}

export function isConsecutiveDay(lastDate: Date, currentDate: Date): boolean {
  const lastDateOnly = new Date(lastDate.getFullYear(), lastDate.getMonth(), lastDate.getDate());
  const currentDateOnly = new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate());
  
  const diffTime = currentDateOnly.getTime() - lastDateOnly.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  
  return diffDays === 1;
}

export function isSameDay(date1: Date, date2: Date): boolean {
  return date1.getFullYear() === date2.getFullYear() &&
         date1.getMonth() === date2.getMonth() &&
         date1.getDate() === date2.getDate();
}

export async function getStreakData(): Promise<StreakData> {
  try {
    const [currentStreak, lastCheckinDate, longestStreak, totalCheckins] = await Promise.all([
      AsyncStorage.getItem(STREAK_KEY),
      AsyncStorage.getItem(LAST_CHECKIN_DATE_KEY),
      AsyncStorage.getItem(LONGEST_STREAK_KEY),
      AsyncStorage.getItem(TOTAL_CHECKINS_KEY),
    ]);

    return {
      currentStreak: currentStreak ? parseInt(currentStreak, 10) : 0,
      lastCheckinDate: lastCheckinDate || null,
      longestStreak: longestStreak ? parseInt(longestStreak, 10) : 0,
      totalCheckins: totalCheckins ? parseInt(totalCheckins, 10) : 0,
    };
  } catch (error) {
    console.error('Error loading streak data:', error);
    return {
      currentStreak: 0,
      lastCheckinDate: null,
      longestStreak: 0,
      totalCheckins: 0,
    };
  }
}

export async function updateStreak(): Promise<{ 
  newStreak: number; 
  milestone: number | null;
  streakBroken: boolean;
}> {
  try {
    const streakData = await getStreakData();
    const now = new Date();
    let newStreak = streakData.currentStreak;
    let milestone: number | null = null;
    let streakBroken = false;

    if (streakData.lastCheckinDate) {
      const lastDate = new Date(streakData.lastCheckinDate);
      
      if (isSameDay(lastDate, now)) {
        // Already checked in today, no change
        return { newStreak, milestone, streakBroken };
      } else if (isConsecutiveDay(lastDate, now)) {
        // Consecutive day, increment streak
        newStreak = streakData.currentStreak + 1;
        
        // Check for milestone
        if (STREAK_MILESTONES.includes(newStreak)) {
          milestone = newStreak;
        }
      } else {
        // Streak broken, reset to 1
        if (streakData.currentStreak > 0) {
          streakBroken = true;
        }
        newStreak = 1;
      }
    } else {
      // First check-in ever
      newStreak = 1;
    }

    // Update longest streak if necessary
    const newLongestStreak = Math.max(newStreak, streakData.longestStreak);
    const newTotalCheckins = streakData.totalCheckins + 1;

    // Save all data
    await Promise.all([
      AsyncStorage.setItem(STREAK_KEY, newStreak.toString()),
      AsyncStorage.setItem(LAST_CHECKIN_DATE_KEY, now.toISOString()),
      AsyncStorage.setItem(LONGEST_STREAK_KEY, newLongestStreak.toString()),
      AsyncStorage.setItem(TOTAL_CHECKINS_KEY, newTotalCheckins.toString()),
    ]);

    return { newStreak, milestone, streakBroken };
  } catch (error) {
    console.error('Error updating streak:', error);
    return { newStreak: 0, milestone: null, streakBroken: false };
  }
}

export async function checkStreakStatus(): Promise<{ 
  isActive: boolean; 
  daysUntilLost: number;
}> {
  try {
    const streakData = await getStreakData();
    
    if (!streakData.lastCheckinDate || streakData.currentStreak === 0) {
      return { isActive: false, daysUntilLost: 0 };
    }

    const lastDate = new Date(streakData.lastCheckinDate);
    const now = new Date();
    
    const lastDateOnly = new Date(lastDate.getFullYear(), lastDate.getMonth(), lastDate.getDate());
    const currentDateOnly = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    const diffTime = currentDateOnly.getTime() - lastDateOnly.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      // Checked in today
      return { isActive: true, daysUntilLost: 1 };
    } else if (diffDays === 1) {
      // Haven't checked in today yet, but streak is still active
      return { isActive: true, daysUntilLost: 0 };
    } else {
      // Streak is broken
      return { isActive: false, daysUntilLost: 0 };
    }
  } catch (error) {
    console.error('Error checking streak status:', error);
    return { isActive: false, daysUntilLost: 0 };
  }
}