import AsyncStorage from '@react-native-async-storage/async-storage';

const CHECKINS_KEY = 'checkins';
const QUARTERLY_REVIEWS_KEY = 'quarterlyReviews';
const LAST_REVIEW_PROMPT_KEY = 'lastQuarterlyReviewPrompt';

interface ReviewEligibility {
  isEligible: boolean;
  reason?: string;
  daysSinceFirst: number;
  entriesInPast90Days: number;
  lastReviewDate?: string;
}

export async function checkQuarterlyReviewEligibility(): Promise<ReviewEligibility> {
  try {
    const checkinsRaw = await AsyncStorage.getItem(CHECKINS_KEY);
    const checkins = checkinsRaw ? JSON.parse(checkinsRaw) : [];
    
    if (checkins.length === 0) {
      return {
        isEligible: false,
        reason: 'No entries yet',
        daysSinceFirst: 0,
        entriesInPast90Days: 0
      };
    }
    
    // Check days since first entry
    const firstEntryDate = new Date(checkins[0].date);
    const today = new Date();
    const daysSinceFirst = Math.floor((today.getTime() - firstEntryDate.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysSinceFirst < 90) {
      return {
        isEligible: false,
        reason: `${90 - daysSinceFirst} more days until quarterly review`,
        daysSinceFirst,
        entriesInPast90Days: checkins.length
      };
    }
    
    // Check entries in past 90 days
    const ninetyDaysAgo = new Date();
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
    
    const recentEntries = checkins.filter((c: any) => 
      new Date(c.date) >= ninetyDaysAgo
    );
    
    if (recentEntries.length < 15) {
      return {
        isEligible: false,
        reason: `Need ${15 - recentEntries.length} more entries in the past 90 days`,
        daysSinceFirst,
        entriesInPast90Days: recentEntries.length
      };
    }
    
    // Check if already reviewed this quarter
    const reviewsRaw = await AsyncStorage.getItem(QUARTERLY_REVIEWS_KEY);
    const reviews = reviewsRaw ? JSON.parse(reviewsRaw) : [];
    
    const currentQuarter = Math.floor((today.getMonth() / 3)) + 1;
    const currentYear = today.getFullYear();
    
    const hasReviewedThisQuarter = reviews.some((r: any) => 
      r.quarter === `Q${currentQuarter}` && r.year === currentYear
    );
    
    if (hasReviewedThisQuarter) {
      return {
        isEligible: false,
        reason: 'Already completed quarterly review',
        daysSinceFirst,
        entriesInPast90Days: recentEntries.length,
        lastReviewDate: reviews[reviews.length - 1]?.date
      };
    }
    
    return {
      isEligible: true,
      daysSinceFirst,
      entriesInPast90Days: recentEntries.length
    };
    
  } catch (error) {
    console.error('Error checking quarterly review eligibility:', error);
    return {
      isEligible: false,
      reason: 'Error checking eligibility',
      daysSinceFirst: 0,
      entriesInPast90Days: 0
    };
  }
}

export async function shouldShowQuarterlyPrompt(): Promise<boolean> {
  try {
    const eligibility = await checkQuarterlyReviewEligibility();
    if (!eligibility.isEligible) return false;
    
    // Check if we've already shown the prompt recently
    const lastPromptRaw = await AsyncStorage.getItem(LAST_REVIEW_PROMPT_KEY);
    if (lastPromptRaw) {
      const lastPromptDate = new Date(lastPromptRaw);
      const daysSincePrompt = Math.floor((new Date().getTime() - lastPromptDate.getTime()) / (1000 * 60 * 60 * 24));
      
      // Don't show prompt more than once every 7 days
      if (daysSincePrompt < 7) return false;
    }
    
    return true;
  } catch (error) {
    console.error('Error checking quarterly prompt:', error);
    return false;
  }
}

export async function markQuarterlyPromptShown(): Promise<void> {
  try {
    await AsyncStorage.setItem(LAST_REVIEW_PROMPT_KEY, new Date().toISOString());
  } catch (error) {
    console.error('Error marking quarterly prompt shown:', error);
  }
}

export async function getQuarterlyReviews(): Promise<any[]> {
  try {
    const reviewsRaw = await AsyncStorage.getItem(QUARTERLY_REVIEWS_KEY);
    return reviewsRaw ? JSON.parse(reviewsRaw) : [];
  } catch (error) {
    console.error('Error getting quarterly reviews:', error);
    return [];
  }
}

export function getQuarterName(quarter: string): string {
  switch (quarter) {
    case 'Q1': return 'Winter to Spring';
    case 'Q2': return 'Spring to Summer';
    case 'Q3': return 'Summer to Fall';
    case 'Q4': return 'Fall to Winter';
    default: return quarter;
  }
}