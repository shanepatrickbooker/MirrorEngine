import AsyncStorage from '@react-native-async-storage/async-storage';
import { analyzeSentimentLocal, predictNextMood } from './sentimentAnalysis';
import { getAllPatterns, PositivePattern, GrowthPattern, MoodCorrelation, CyclicalPattern, ProgressCelebration } from './patternRecognition';
import { getSettings } from './settingsManager';
import { getQuarterlyReviews } from './quarterlyReviewManager';

const sentiment = new Sentiment();
const CHECKINS_KEY = 'checkins';
const INSIGHTS_KEY = 'insightPatterns';

// ============================================================================
// CORE DATA MODELS
// ============================================================================

export interface EnhancedCheckinData {
  date: string;
  mood: string;
  hour: number;
  minute: number;
  reflection?: string;
  thoughts?: string;
  isPrivate?: boolean;
  // Derived features
  entryLength: number;
  vocabularyRichness: number;
  sentimentScore: number;
  toneParadoxScore: number;
  promptUsed?: string;
  insightTags?: string[];
  partId?: string;
  bodyMap?: Record<string, string>;
}

export interface InsightResult {
  type: 'pattern' | 'growth' | 'support' | 'breakthrough' | 'recommendation';
  title: string;
  description: string;
  confidence: number; // 0-100
  evidence: string[];
  action: string;
  timeframe: string;
  priority: number; // 1-10
}

export interface PatternDetection {
  type: 'repetition' | 'toneShift' | 'growthEdge' | 'emotional_cycle' | 'stress_buildup';
  pattern: string;
  frequency: number;
  lastOccurrence: string;
  intensity: number; // 0-100
  metadata?: Record<string, any>;
}

export interface WeeklyInsight {
  overallMood: {
    score: number; // 1-10 scale
    description: string;
    interpretation: string;
    nextSteps: string[];
  };
  moodPattern: {
    pattern: string;
    description: string;
    insight: string;
    action: string;
  };
  emotionalRange: {
    score: number; // 1-10 scale
    description: string;
    interpretation: string;
    guidance: string;
  };
  consistency: {
    score: number; // 1-10 scale
    description: string;
    interpretation: string;
    recommendation: string;
  };
  themes: string[];
  bestDay: string;
  growthAreas: string[];
}

export interface PersonalizedRecommendation {
  category: 'practice' | 'self-care' | 'growth' | 'reflection' | 'connection';
  priority: number; // 1-10 scale
  title: string;
  description: string;
  reasoning: string;
  actionSteps: string[];
  expectedOutcome: string;
}

export interface CheckinInsight {
  moodInsight: {
    score: number; // 1-10 scale
    description: string;
    interpretation: string;
    guidance: string;
  };
  patternInsight: string | null;
  nextSteps: string[];
  encouragement: string;
}

// ============================================================================
// SEMANTIC THEMES (from recommendations.ts)
// ============================================================================

export const SEMANTIC_THEMES: Record<string, string[]> = {
  'work stress': ['work', 'boss', 'deadline', 'project', 'office', 'meeting', 'job', 'promotion', 'coworker', 'manager', 'overtime', 'task', 'report', 'performance'],
  'relationship happiness': ['partner', 'boyfriend', 'girlfriend', 'date', 'love', 'romantic', 'relationship', 'married', 'wedding', 'spouse', 'fiancé', 'anniversary'],
  'family concerns': ['family', 'mom', 'dad', 'parent', 'sibling', 'sister', 'brother', 'child', 'children', 'home', 'parenting', 'relative', 'grandparent'],
  'friendship': ['friend', 'friends', 'buddy', 'buddies', 'hangout', 'party', 'gathering', 'social', 'group', 'reunion'],
  'health': ['health', 'doctor', 'hospital', 'sick', 'ill', 'medicine', 'exercise', 'workout', 'run', 'gym', 'diet', 'nutrition', 'wellness', 'therapy'],
  'money': ['money', 'finance', 'bill', 'debt', 'pay', 'salary', 'bonus', 'expense', 'cost', 'rent', 'budget', 'saving', 'spending', 'investment'],
  'school': ['school', 'class', 'teacher', 'homework', 'study', 'exam', 'test', 'grade', 'university', 'college', 'assignment', 'lecture', 'campus'],
  'anxiety': ['anxiety', 'anxious', 'panic', 'worry', 'worried', 'nervous', 'uneasy', 'fear', 'dread'],
  'stress': ['stress', 'stressed', 'overwhelmed', 'pressure', 'burnout', 'tense', 'tight', 'frazzled'],
  'gratitude': ['grateful', 'thankful', 'appreciate', 'gratitude', 'blessed'],
  'loss': ['loss', 'grief', 'mourning', 'miss', 'passed', 'funeral', 'gone', 'death'],
  'creativity': ['creative', 'art', 'music', 'write', 'draw', 'paint', 'design', 'compose', 'craft', 'project'],
  'nature': ['nature', 'park', 'forest', 'beach', 'mountain', 'hike', 'walk', 'outdoors', 'garden', 'sun', 'rain'],
  'travel': ['travel', 'trip', 'vacation', 'journey', 'flight', 'hotel', 'explore', 'adventure', 'tour'],
  'self-esteem': ['confident', 'self-esteem', 'proud', 'accomplish', 'achievement', 'success', 'win', 'progress'],
  'loneliness': ['lonely', 'alone', 'isolated', 'solitude', 'apart', 'separated'],
  'anger': ['angry', 'mad', 'furious', 'rage', 'annoyed', 'irritated', 'resentful'],
  'sleep': ['sleep', 'tired', 'rest', 'nap', 'insomnia', 'awake', 'dream'],
  'pets': ['pet', 'dog', 'cat', 'animal', 'puppy', 'kitten', 'walk', 'feed'],
};

// ============================================================================
// CORE INSIGHT GENERATION
// ============================================================================

/**
 * Main entry point for insight generation
 * Routes to appropriate sub-functions based on data and context
 */
export async function generateInsight(
  checkins: EnhancedCheckinData[],
  context: {
    type: 'daily' | 'weekly' | 'monthly' | 'pattern' | 'growth' | 'recommendation';
    enhanced?: boolean;
    quarterContext?: any;
  }
): Promise<InsightResult | WeeklyInsight | PersonalizedRecommendation | null> {
  
  if (!checkins || checkins.length === 0) {
    return generateEmptyStateInsight();
  }

  // Enhance checkin data with derived features
  const enhancedCheckins = await Promise.all(checkins.map(enhanceCheckinData));

  switch (context.type) {
    case 'daily':
      return generateDailyInsight(enhancedCheckins);
    
    case 'weekly':
      return generateWeeklyInsight(enhancedCheckins);
    
    case 'monthly':
      return generateMonthlyInsight(enhancedCheckins);
    
    case 'pattern':
      return generatePatternInsight(enhancedCheckins, context.enhanced);
    
    case 'growth':
      return generateGrowthInsight(enhancedCheckins);
    
    case 'recommendation':
      return generatePersonalizedRecommendation(enhancedCheckins);
    
    default:
      return generateDailyInsight(enhancedCheckins);
  }
}

// ============================================================================
// MIGRATED FUNCTIONS FROM insightEngine.ts
// ============================================================================

/**
 * Generate insights for a specific check-in
 * Migrated from insightEngine.ts: generateCheckInInsights
 */
export async function generateCheckInInsights(checkin: any): Promise<CheckinInsight> {
  // Get recent check-ins for pattern analysis
  const checkinsRaw = await AsyncStorage.getItem(CHECKINS_KEY);
  const checkins = checkinsRaw ? JSON.parse(checkinsRaw) : [];
  const recentCheckins = checkins.slice(-10); // Last 10 check-ins

  // Calculate mood score (1-10)
  const moodScores: Record<string, number> = {
    happy: 9, excited: 9, grateful: 8, calm: 7, neutral: 5,
    tired: 4, sad: 3, anxious: 2, stressed: 2, angry: 1, overwhelmed: 1
  };
  
  const moodScore = moodScores[checkin.mood] || 5;

  // Generate mood insight
  const getMoodInsight = () => {
    if (moodScore >= 8) {
      return {
        score: moodScore,
        description: "You're experiencing high positive energy",
        interpretation: "This is a moment of genuine well-being and life satisfaction",
        guidance: "Savor this feeling and consider what's contributing to it"
      };
    } else if (moodScore >= 6) {
      return {
        score: moodScore,
        description: "You're in a positive, balanced state",
        interpretation: "You're experiencing healthy emotional regulation and contentment",
        guidance: "This is a good foundation - build on it with small positive actions"
      };
    } else if (moodScore >= 4) {
      return {
        score: moodScore,
        description: "You're in a mixed emotional state",
        interpretation: "You're experiencing the natural ups and downs of being human",
        guidance: "Be gentle with yourself - this is normal and temporary"
      };
    } else {
      return {
        score: moodScore,
        description: "You're going through a difficult time",
        interpretation: "You're experiencing challenging emotions - remember this is temporary",
        guidance: "Be extra kind to yourself and consider reaching out for support"
      };
    }
  };

  // Analyze patterns
  const getPatternInsight = () => {
    if (recentCheckins.length < 2) return null;

    const similarMoods = recentCheckins.filter((c: any) => c.mood === checkin.mood).length;
    const totalRecent = recentCheckins.length;
    
    if (similarMoods >= totalRecent * 0.7) {
      return `You've been feeling ${checkin.mood} frequently lately. This might be a pattern worth exploring.`;
    } else if (similarMoods >= totalRecent * 0.4) {
      return `You've been feeling ${checkin.mood} occasionally. Notice what's different when you feel this way.`;
    }
    
    return null;
  };

  // Generate next steps based on mood
  const getNextSteps = () => {
    if (moodScore >= 7) {
      return [
        "Share your positive energy with someone",
        "Document what's working well",
        "Take inspired action on something important"
      ];
    } else if (moodScore >= 5) {
      return [
        "Continue with your current practices",
        "Add one small positive action to your day",
        "Check in again later to see how you're feeling"
      ];
    } else {
      return [
        "Be extra gentle with yourself",
        "Consider what support you might need",
        "Remember this feeling is temporary"
      ];
    }
  };

  // Generate encouragement
  const getEncouragement = () => {
    if (moodScore >= 7) {
      return "You're doing beautifully. Keep shining your light! ✨";
    } else if (moodScore >= 5) {
      return "You're handling life with grace. Keep going! 🌱";
    } else {
      return "You're stronger than you know. This too shall pass. 💪";
    }
  };

  return {
    moodInsight: getMoodInsight(),
    patternInsight: getPatternInsight(),
    nextSteps: getNextSteps(),
    encouragement: getEncouragement()
  };
}

// Alias for backward compatibility
export const generateCheckinInsight = generateCheckInInsights;

/**
 * Get mood insights for a specific check-in
 * Migrated from insightEngine.ts: getMoodInsights
 */
export function getMoodInsights(checkin: any): {
  score: number;
  description: string;
  interpretation: string;
  guidance: string;
} {
  const moodScores: Record<string, number> = {
    happy: 9, excited: 9, grateful: 8, calm: 7, neutral: 5,
    tired: 4, sad: 3, anxious: 2, stressed: 2, angry: 1, overwhelmed: 1
  };
  
  const moodScore = moodScores[checkin.mood] || 5;

  if (moodScore >= 8) {
    return {
      score: moodScore,
      description: "High positive energy",
      interpretation: "You're experiencing genuine well-being and life satisfaction",
      guidance: "Savor this feeling and consider what's contributing to it"
    };
  } else if (moodScore >= 6) {
    return {
      score: moodScore,
      description: "Positive, balanced state",
      interpretation: "You're experiencing healthy emotional regulation and contentment",
      guidance: "This is a good foundation - build on it with small positive actions"
    };
  } else if (moodScore >= 4) {
    return {
      score: moodScore,
      description: "Mixed emotional state",
      interpretation: "You're experiencing the natural ups and downs of being human",
      guidance: "Be gentle with yourself - this is normal and temporary"
    };
  } else {
    return {
      score: moodScore,
      description: "Challenging emotional time",
      interpretation: "You're experiencing difficult emotions - remember this is temporary",
      guidance: "Be extra kind to yourself and consider reaching out for support"
    };
  }
}

// ============================================================================
// MIGRATED FUNCTIONS FROM meaningfulInsights.ts
// ============================================================================

/**
 * Generate meaningful insights for weekly data
 * Migrated from meaningfulInsights.ts: generateMeaningfulInsights
 */
export function generateMeaningfulInsights(weeklyData: any[]): WeeklyInsight {
  if (weeklyData.length === 0) {
    return {
      overallMood: {
        score: 5,
        description: "No data yet",
        interpretation: "Start your journey by checking in daily",
        nextSteps: ["Try your first check-in", "Set a daily reminder"]
      },
      moodPattern: {
        pattern: "beginning",
        description: "Your story is just starting",
        insight: "Every journey begins with a single step",
        action: "Complete your first check-in"
      },
      emotionalRange: {
        score: 5,
        description: "Discovering your emotional landscape",
        interpretation: "You're learning to recognize your feelings",
        guidance: "Notice how emotions change throughout the day"
      },
      consistency: {
        score: 5,
        description: "Building a practice",
        interpretation: "Consistency grows over time",
        recommendation: "Try checking in at the same time each day"
      },
      themes: ["New beginnings", "Self-discovery"],
      bestDay: "Today",
      growthAreas: ["Daily practice", "Emotional awareness"]
    };
  }

  // Calculate overall mood score (1-10)
  const moodScores: Record<string, number> = {
    happy: 9, excited: 9, grateful: 8, calm: 7, neutral: 5,
    tired: 4, sad: 3, anxious: 2, stressed: 2, angry: 1, overwhelmed: 1
  };

  const averageMoodScore = weeklyData.reduce((sum, day) => {
    return sum + (moodScores[day.mood] || 5);
  }, 0) / weeklyData.length;

  // Determine mood pattern
  const moodCounts: Record<string, number> = {};
  weeklyData.forEach(day => {
    moodCounts[day.mood] = (moodCounts[day.mood] || 0) + 1;
  });

  const dominantMood = Object.entries(moodCounts).reduce((a, b) => a[1] > b[1] ? a : b)[0];
  const moodVariety = Object.keys(moodCounts).length;

  // Calculate emotional range (1-10)
  const emotionalRangeScore = Math.min(10, Math.max(1, moodVariety * 2));

  // Calculate consistency (1-10)
  const consistencyScore = Math.min(10, Math.max(1, (weeklyData.length / 7) * 10));

  // Generate insights based on patterns
  const getMoodPattern = () => {
    if (averageMoodScore >= 7) {
      return {
        pattern: "thriving",
        description: "You're in a positive flow",
        insight: "Your emotional well-being is strong this week",
        action: "Celebrate this energy and share it with others"
      };
    } else if (averageMoodScore >= 5) {
      return {
        pattern: "steady",
        description: "You're maintaining balance",
        insight: "You're handling life's ups and downs with grace",
        action: "Build on this stability with small daily practices"
      };
    } else {
      return {
        pattern: "challenging",
        description: "You're navigating difficult emotions",
        insight: "It's okay to have tough weeks - they're part of growth",
        action: "Be gentle with yourself and reach out for support"
      };
    }
  };

  const getOverallMoodInsight = () => {
    if (averageMoodScore >= 8) {
      return {
        score: Math.round(averageMoodScore),
        description: "Excellent emotional well-being",
        interpretation: "You're experiencing high levels of positive emotions and life satisfaction",
        nextSteps: ["Savor these moments", "Share your joy with others", "Document what's working well"]
      };
    } else if (averageMoodScore >= 6) {
      return {
        score: Math.round(averageMoodScore),
        description: "Good emotional balance",
        interpretation: "You're maintaining healthy emotional regulation and positive outlook",
        nextSteps: ["Continue your current practices", "Identify what's supporting your well-being", "Plan for future challenges"]
      };
    } else if (averageMoodScore >= 4) {
      return {
        score: Math.round(averageMoodScore),
        description: "Mixed emotional landscape",
        interpretation: "You're experiencing both ups and downs, which is normal and human",
        nextSteps: ["Practice self-compassion", "Identify triggers for difficult emotions", "Build supportive routines"]
      };
    } else {
      return {
        score: Math.round(averageMoodScore),
        description: "Challenging emotional period",
        interpretation: "You're going through a difficult time - remember this is temporary",
        nextSteps: ["Be extra gentle with yourself", "Consider reaching out for support", "Focus on small, manageable steps"]
      };
    }
  };

  // Extract themes from reflections
  const themes = extractWeeklyThemes(weeklyData);

  // Find best day
  const bestDay = weeklyData.reduce((a, b) => 
    (moodScores[a.mood] || 5) > (moodScores[b.mood] || 5) ? a : b
  );

  return {
    overallMood: getOverallMoodInsight(),
    moodPattern: getMoodPattern(),
    emotionalRange: {
      score: emotionalRangeScore,
      description: emotionalRangeScore >= 7 ? "Rich emotional experience" : 
                   emotionalRangeScore >= 4 ? "Moderate emotional variety" : "Focused emotional state",
      interpretation: emotionalRangeScore >= 7 ? "You're experiencing a full spectrum of emotions" :
                     emotionalRangeScore >= 4 ? "You're experiencing moderate emotional variety" :
                     "You're in a focused emotional state",
      guidance: emotionalRangeScore >= 7 ? "Embrace this emotional richness" :
                emotionalRangeScore >= 4 ? "This variety is healthy and normal" :
                "Consider exploring what other emotions might be present"
    },
    consistency: {
      score: Math.round(consistencyScore),
      description: consistencyScore >= 8 ? "Excellent consistency" :
                   consistencyScore >= 6 ? "Good consistency" :
                   consistencyScore >= 4 ? "Building consistency" : "Starting your practice",
      interpretation: consistencyScore >= 8 ? "You've established a strong daily practice" :
                     consistencyScore >= 6 ? "You're building a reliable routine" :
                     consistencyScore >= 4 ? "You're developing consistency" :
                     "You're beginning your mindfulness journey",
      recommendation: consistencyScore >= 8 ? "Maintain this momentum" :
                     consistencyScore >= 6 ? "Keep building on this foundation" :
                     consistencyScore >= 4 ? "Try to check in daily this week" :
                     "Start with 3 check-ins this week"
    },
    themes,
    bestDay: new Date(bestDay.date).toLocaleDateString(undefined, { weekday: 'long' }),
    growthAreas: generateGrowthAreas(averageMoodScore, emotionalRangeScore, consistencyScore)
  };
}

/**
 * Get personalized insight based on check-in data
 * Migrated from meaningfulInsights.ts: getPersonalizedInsight
 */
export function getPersonalizedInsight(checkins: any[]): string | null {
  if (!checkins || checkins.length < 5) return null;

  const moodThemes = detectThemesByMood(checkins);

  // Work stress
  if (
    (moodThemes['stressed'] && moodThemes['stressed']['work stress'] && moodThemes['stressed']['work stress'] >= 2) ||
    (moodThemes['overwhelmed'] && moodThemes['overwhelmed']['work stress'] && moodThemes['overwhelmed']['work stress'] >= 2)
  ) {
    return "You often feel stressed about work—try a short breathing exercise, take mindful breaks, or set clearer boundaries during your workday.";
  }

  // Family happiness
  if (
    (moodThemes['happy'] && moodThemes['happy']['family concerns'] && moodThemes['happy']['family concerns'] >= 2) ||
    (moodThemes['grateful'] && moodThemes['grateful']['family concerns'] && moodThemes['grateful']['family concerns'] >= 2)
  ) {
    return "Family time consistently makes you happy—consider scheduling more family activities or quality time together.";
  }

  // Relationship happiness
  if (
    (moodThemes['happy'] && moodThemes['happy']['relationship happiness'] && moodThemes['happy']['relationship happiness'] >= 2)
  ) {
    return "Your relationship brings you joy—maybe plan a special date or express your appreciation to your partner.";
  }

  // Friendship
  if (
    (moodThemes['happy'] && moodThemes['happy']['friendship'] && moodThemes['happy']['friendship'] >= 2)
  ) {
    return "Spending time with friends lifts your mood—try to connect with friends regularly.";
  }

  // Health stress
  if (
    (moodThemes['stressed'] && moodThemes['stressed']['health'] && moodThemes['stressed']['health'] >= 2)
  ) {
    return "Health concerns seem to be a source of stress—consider reaching out to a healthcare professional or practicing self-care.";
  }

  // Money stress
  if (
    (moodThemes['stressed'] && moodThemes['stressed']['money'] && moodThemes['stressed']['money'] >= 2)
  ) {
    return "Money worries can be tough—try reviewing your budget or talking to someone you trust about your financial concerns.";
  }

  // School stress
  if (
    (moodThemes['stressed'] && moodThemes['stressed']['school'] && moodThemes['stressed']['school'] >= 2)
  ) {
    return "School stress is common—remember to take breaks, ask for help if needed, and celebrate your progress.";
  }

  // Loneliness
  if (
    (moodThemes['sad'] && moodThemes['sad']['loneliness'] && moodThemes['sad']['loneliness'] >= 2)
  ) {
    return "Feeling lonely can be hard—consider reaching out to a friend or joining a group activity, even virtually.";
  }

  // Loss/grief
  if (
    (moodThemes['sad'] && moodThemes['sad']['loss'] && moodThemes['sad']['loss'] >= 1)
  ) {
    return "Grieving is a personal journey—be gentle with yourself and consider talking to someone you trust about your feelings.";
  }

  // Creativity
  if (
    (moodThemes['happy'] && moodThemes['happy']['creativity'] && moodThemes['happy']['creativity'] >= 2)
  ) {
    return "Creative activities seem to boost your mood—make time for art, music, or writing when you can.";
  }

  // Nature
  if (
    (moodThemes['happy'] && moodThemes['happy']['nature'] && moodThemes['happy']['nature'] >= 2)
  ) {
    return "Spending time in nature brings you happiness—consider regular walks or outdoor activities.";
  }

  // Sleep
  if (
    (moodThemes['tired'] && moodThemes['tired']['sleep'] && moodThemes['tired']['sleep'] >= 2)
  ) {
    return "You often mention being tired—try to prioritize restful sleep and a calming bedtime routine.";
  }

  // Pets
  if (
    (moodThemes['happy'] && moodThemes['happy']['pets'] && moodThemes['happy']['pets'] >= 2)
  ) {
    return "Your pet brings you joy—spend quality time with them when you need a mood boost.";
  }

  // General fallback
  if (
    (moodThemes['happy'] && Object.values(moodThemes['happy']).some(count => count >= 2))
  ) {
    return "Notice what brings you happiness and try to make space for it more often.";
  }

  return null;
}

// ============================================================================
// MIGRATED FUNCTIONS FROM recommendations.ts
// ============================================================================

/**
 * Generate personalized recommendations
 * Migrated from recommendations.ts: generateRecommendations
 */
export function generateRecommendations(checkins: any[]): PersonalizedRecommendation[] {
  const recommendations: PersonalizedRecommendation[] = [];

  if (!checkins || checkins.length < 5) {
    return [{
      category: 'practice',
      priority: 10,
      title: "Start Your Practice",
      description: "Begin building a daily reflection habit",
      reasoning: "Consistent practice creates the foundation for emotional awareness",
      actionSteps: ["Try your first check-in", "Set a daily reminder", "Choose a quiet time"],
      expectedOutcome: "Increased self-awareness and emotional understanding"
    }];
  }

  // Practice recommendations
  const consistency = checkins.length / 30; // Check-ins per day over last 30 days
  if (consistency < 0.5) {
    recommendations.push({
      category: 'practice',
      priority: 9,
      title: "Build Daily Practice",
      description: "Establish a consistent daily reflection habit",
      reasoning: "Regular practice creates the foundation for emotional awareness and growth",
      actionSteps: [
        "Set a daily reminder at a consistent time",
        "Start with just 2-3 minutes of reflection",
        "Choose a comfortable, quiet space"
      ],
      expectedOutcome: "Increased emotional awareness and stability"
    });
  }

  // Self-care recommendations based on mood patterns
  const recentCheckins = checkins.slice(-7);
  const stressMoods = ['stressed', 'anxious', 'overwhelmed', 'angry', 'sad'];
  const stressCount = recentCheckins.filter(c => stressMoods.includes(c.mood)).length;
  
  if (stressCount >= 4) {
    recommendations.push({
      category: 'self-care',
      priority: 10,
      title: "Prioritize Self-Care",
      description: "Focus on nurturing yourself during this challenging time",
      reasoning: "Your well-being needs extra attention and care right now",
      actionSteps: [
        "Schedule daily self-care activities",
        "Practice self-compassion",
        "Consider reaching out for support"
      ],
      expectedOutcome: "Improved emotional resilience and well-being"
    });
  }

  // Growth recommendations
  const moodVariety = new Set(checkins.map(c => c.mood)).size;
  if (moodVariety < 5) {
    recommendations.push({
      category: 'growth',
      priority: 7,
      title: "Expand Emotional Awareness",
      description: "Explore the full spectrum of your emotional experience",
      reasoning: "Limited emotional range might indicate areas for growth",
      actionSteps: [
        "Practice noticing subtle emotions",
        "Explore what emotions you might be avoiding",
        "Try new activities that evoke different feelings"
      ],
      expectedOutcome: "Richer emotional experience and self-understanding"
    });
  }

  // Connection recommendations
  const socialThemes = ['family concerns', 'friendship', 'relationship happiness'];
  const hasSocialThemes = checkins.some(c => {
    const text = `${c.reflection || ''} ${c.thoughts || ''}`.toLowerCase();
    return socialThemes.some(theme => 
      SEMANTIC_THEMES[theme]?.some(keyword => text.includes(keyword))
    );
  });

  if (hasSocialThemes) {
    recommendations.push({
      category: 'connection',
      priority: 6,
      title: "Nurture Relationships",
      description: "Strengthen your connections with others",
      reasoning: "Social connections are vital for emotional well-being",
      actionSteps: [
        "Reach out to friends or family",
        "Plan quality time with loved ones",
        "Express appreciation to important people"
      ],
      expectedOutcome: "Deeper connections and increased support"
    });
  }

  return recommendations.sort((a, b) => b.priority - a.priority).slice(0, 3);
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

async function enhanceCheckinData(checkin: any): Promise<EnhancedCheckinData> {
  const text = `${checkin.reflection || ''} ${checkin.thoughts || ''}`;
  const sentimentResult = await analyzeSentimentLocal(text);
  
  return {
    ...checkin,
    entryLength: text.length,
    vocabularyRichness: calculateVocabularyRichness(text),
    sentimentScore: sentimentResult.score,
    toneParadoxScore: calculateParadoxScore(checkin.mood, sentimentResult.score)
  };
}

function calculateVocabularyRichness(text: string): number {
  const words = text.toLowerCase().split(/\s+/).filter(word => word.length > 0);
  const uniqueWords = new Set(words);
  return words.length > 0 ? uniqueWords.size / words.length : 0;
}

function calculateParadoxScore(mood: string, sentimentScore: number): number {
  const moodSentiment = getMoodSentiment(mood);
  const textSentiment = sentimentScore > 0 ? 'positive' : sentimentScore < 0 ? 'negative' : 'neutral';
  
  if (moodSentiment === textSentiment) return 0;
  if ((moodSentiment === 'positive' && textSentiment === 'negative') || 
      (moodSentiment === 'negative' && textSentiment === 'positive')) {
    return 100;
  }
  return 50;
}

function getMoodSentiment(mood: string): 'positive' | 'negative' | 'neutral' {
  const positiveMoods = ['happy', 'excited', 'grateful', 'calm', 'content'];
  const negativeMoods = ['sad', 'angry', 'anxious', 'stressed', 'overwhelmed', 'tired'];
  
  if (positiveMoods.includes(mood)) return 'positive';
  if (negativeMoods.includes(mood)) return 'negative';
  return 'neutral';
}

function extractThemes(text: string): string[] {
  const themes: string[] = [];
  const lowerText = text.toLowerCase();
  
  Object.entries(SEMANTIC_THEMES).forEach(([theme, keywords]) => {
    if (keywords.some(keyword => lowerText.includes(keyword))) {
      themes.push(theme);
    }
  });
  
  return themes;
}

function extractPhrases(text: string): string[] {
  const commonWords = new Set([
    'the','and','a','to','of','in','is','it','for','on','with','at','by','an','be','this','that','from','as','are','was','but','or','so','if','out','up','my','me','i','you','we','he','she','they','them','us','our','your','his','her','their'
  ]);
  return text
    .toLowerCase()
    .replace(/[.,!?;:()"]/g, '')
    .split(/\s+/)
    .filter(word => word.length > 3 && !commonWords.has(word));
}

function detectThemesByMood(entries: { reflection?: string; thoughts?: string; mood?: string }[]) {
  const moodPhrases: Record<string, string[]> = {};
  entries.forEach(e => {
    const mood = e.mood || 'unknown';
    const text = `${e.reflection || ''} ${e.thoughts || ''}`;
    if (!moodPhrases[mood]) moodPhrases[mood] = [];
    moodPhrases[mood].push(...extractPhrases(text));
  });

  const moodThemes: Record<string, Record<string, number>> = {};
  Object.entries(moodPhrases).forEach(([mood, phrases]) => {
    moodThemes[mood] = {};
    Object.entries(SEMANTIC_THEMES).forEach(([theme, keywords]) => {
      const count = phrases.filter(word => keywords.includes(word)).length;
      if (count > 0) moodThemes[mood][theme] = count;
    });
  });

  return moodThemes;
}

function extractWeeklyThemes(weekData: any[]): string[] {
  const reflections = weekData
    .filter(checkin => checkin.reflection && checkin.reflection.length > 10)
    .map(checkin => checkin.reflection.toLowerCase());
  
  if (reflections.length === 0) return ["Self-discovery", "Personal growth"];
  
  const commonWords = ['work', 'family', 'stress', 'joy', 'growth', 'challenge', 'gratitude', 'anxiety', 'love', 'fear', 'hope', 'connection'];
  const foundThemes = commonWords.filter(word => 
    reflections.some(reflection => reflection.includes(word))
  );
  
  if (foundThemes.length > 0) {
    return foundThemes.slice(0, 3).map(theme => 
      theme.charAt(0).toUpperCase() + theme.slice(1)
    );
  }
  
  return ["Personal growth", "Self-reflection", "Emotional awareness"];
}

function generateGrowthAreas(moodScore: number, emotionalRange: number, consistency: number): string[] {
  const areas = [];
  
  if (moodScore < 6) areas.push("Emotional resilience");
  if (emotionalRange < 5) areas.push("Emotional awareness");
  if (consistency < 6) areas.push("Daily practice");
  if (moodScore >= 7) areas.push("Sharing your light");
  if (emotionalRange >= 7) areas.push("Emotional balance");
  
  return areas.length > 0 ? areas : ["Continued growth"];
}

// ============================================================================
// INSIGHT GENERATORS (to be implemented)
// ============================================================================

function generateEmptyStateInsight(): InsightResult {
  return {
    type: 'growth',
    title: 'Begin Your Journey',
    description: 'Your first check-in will start revealing your unique emotional patterns.',
    confidence: 95,
    evidence: ['No previous check-ins found'],
    action: 'Start with a simple mood check-in to begin building your emotional awareness',
    timeframe: 'Today',
    priority: 10
  };
}

function generateDailyInsight(checkins: EnhancedCheckinData[]): InsightResult {
  
  const latest = checkins[checkins.length - 1];
  
  return {
    type: 'pattern',
    title: `Your ${latest.mood} Energy`,
    description: `You've captured a moment of ${latest.mood} energy. This is part of your emotional landscape.`,
    confidence: 85,
    evidence: [`Mood: ${latest.mood}`, `Entry length: ${latest.entryLength} characters`],
    action: 'Continue this practice daily to see how your mood evolves',
    timeframe: 'Next few days',
    priority: 7
  };
}

function generateWeeklyInsightInternal(checkins: EnhancedCheckinData[]): WeeklyInsight {
  // Convert to weekly data format and use existing function
  const weeklyData = checkins.map(c => ({
    date: c.date,
    mood: c.mood,
    reflection: c.reflection,
    thoughts: c.thoughts
  }));
  
  return generateMeaningfulInsights(weeklyData);
}

function generateMonthlyInsight(checkins: EnhancedCheckinData[]): InsightResult {
  
  return {
    type: 'growth',
    title: 'Monthly Reflection',
    description: 'You\'ve been practicing emotional awareness for a month.',
    confidence: 80,
    evidence: [`${checkins.length} check-ins this month`],
    action: 'Review your patterns and set intentions for next month',
    timeframe: 'Next month',
    priority: 8
  };
}

function generatePatternInsight(checkins: EnhancedCheckinData[], enhanced?: boolean): InsightResult {
  
  return {
    type: 'pattern',
    title: 'Pattern Detected',
    description: 'We\'ve noticed some patterns in your emotional journey.',
    confidence: 75,
    evidence: ['Pattern analysis in progress'],
    action: 'Continue your practice to reveal more patterns',
    timeframe: 'Ongoing',
    priority: 6
  };
}

function generateGrowthInsight(checkins: EnhancedCheckinData[]): InsightResult {
  
  return {
    type: 'growth',
    title: 'Growth Opportunity',
    description: 'Your practice shows potential for deeper self-understanding.',
    confidence: 70,
    evidence: ['Growth analysis in progress'],
    action: 'Explore deeper reflection practices',
    timeframe: 'Next week',
    priority: 7
  };
}

function generatePersonalizedRecommendationInternal(checkins: EnhancedCheckinData[]): PersonalizedRecommendation {
  // Use the migrated function
  const recommendations = generateRecommendations(checkins);
  return recommendations[0] || {
    category: 'practice',
    priority: 8,
    title: 'Continue Your Practice',
    description: 'Your daily check-ins are building emotional awareness.',
    reasoning: 'Consistent practice leads to deeper self-understanding',
    actionSteps: ['Keep checking in daily', 'Try adding brief reflections'],
    expectedOutcome: 'Increased emotional awareness and pattern recognition'
  };
}

// ============================================================================
// PART INSIGHT GENERATION
// ============================================================================

export interface PartInsight {
  part: any;
  currentState: {
    score: number; // 1-10 scale
    description: string;
    interpretation: string;
  };
  needs: string[];
  strengths: string[];
  guidance: string[];
  growthAreas: string[];
}

export const generatePartInsight = (part: any, recentCheckins: any[]): PartInsight => {
  // Analyze how this part has been showing up recently
  const partCheckins = recentCheckins.filter(checkin => checkin.partId === part.id);
  const frequency = partCheckins.length;
  const recentMoods = partCheckins.map(c => c.mood);
  
  // Calculate current state score (1-10)
  let score = 5; // neutral baseline
  
  if (frequency === 0) {
    score = 5; // neutral when not present
  } else {
    // Analyze mood patterns when this part is active
    const moodScores: Record<string, number> = {
      happy: 8, excited: 8, grateful: 7, calm: 6, neutral: 5,
      tired: 4, sad: 3, anxious: 2, stressed: 2, angry: 1, overwhelmed: 1
    };
    
    const averageMoodScore = recentMoods.reduce((sum, mood) => 
      sum + (moodScores[mood] || 5), 0) / recentMoods.length;
    
    score = Math.round(averageMoodScore);
  }

  // Generate insights based on part type and frequency
  const getPartInsight = () => {
    switch (part.name.toLowerCase()) {
      case 'worrier':
        return {
          description: frequency === 0 ? "Your worrier is quiet today" : 
                      score >= 6 ? "Your worrier is present but manageable" : "Your worrier is active",
          interpretation: frequency === 0 ? "You're feeling secure and confident" :
                         score >= 6 ? "You're learning to work with your worries constructively" :
                         "Your protective worry is trying to keep you safe",
          needs: frequency === 0 ? ["Continue building confidence"] :
                 score >= 6 ? ["Gentle reassurance", "Problem-solving focus"] :
                 ["Reassurance", "Safety", "Support"],
          strengths: frequency === 0 ? ["Confidence", "Trust"] :
                    score >= 6 ? ["Problem-solving", "Preparation"] :
                    ["Protection", "Awareness", "Care"],
          guidance: frequency === 0 ? ["Celebrate this confidence"] :
                   score >= 6 ? ["Use this energy for planning", "Stay solution-focused"] :
                   ["Acknowledge the worry", "Ask what it's protecting you from", "Seek support if needed"],
          growthAreas: frequency === 0 ? ["Maintaining confidence"] :
                      score >= 6 ? ["Balancing preparation with action"] :
                      ["Managing anxiety", "Building trust"]
        };
      
      case 'protector':
        return {
          description: frequency === 0 ? "Your protector is at ease" : 
                      score >= 6 ? "Your protector is active but not overwhelming" : "Your protector is on high alert",
          interpretation: frequency === 0 ? "You're feeling safe and secure" :
                         score >= 6 ? "Your protective instincts are serving you well" :
                         "Your protector is working hard to keep you safe",
          needs: frequency === 0 ? ["Maintaining safety"] :
                 score >= 6 ? ["Recognition", "Balanced protection"] :
                 ["Safety", "Reassurance", "Support"],
          strengths: frequency === 0 ? ["Inner security", "Trust"] :
                    score >= 6 ? ["Protection", "Boundaries", "Strength"] :
                    ["Protection", "Vigilance", "Care"],
          guidance: frequency === 0 ? ["Trust your sense of safety"] :
                   score >= 6 ? ["Thank your protector", "Use this energy for healthy boundaries"] :
                   ["Acknowledge your protector's care", "Ask what safety looks like", "Consider what support you need"],
          growthAreas: frequency === 0 ? ["Maintaining security"] :
                      score >= 6 ? ["Balancing protection with openness"] :
                      ["Managing hypervigilance", "Building trust"]
        };
      
      case 'dreamer':
        return {
          description: frequency === 0 ? "Your dreamer is resting" : 
                      score >= 6 ? "Your dreamer is inspired and hopeful" : "Your dreamer is struggling",
          interpretation: frequency === 0 ? "You're focused on the present moment" :
                         score >= 6 ? "Your imagination and hope are flourishing" :
                         "Your dreamer needs encouragement and space",
          needs: frequency === 0 ? ["Present moment awareness"] :
                 score >= 6 ? ["Creative expression", "Hope", "Possibility"] :
                 ["Encouragement", "Hope", "Creative space"],
          strengths: frequency === 0 ? ["Present focus", "Grounding"] :
                    score >= 6 ? ["Imagination", "Hope", "Creativity"] :
                    ["Imagination", "Possibility", "Vision"],
          guidance: frequency === 0 ? ["Stay grounded in the present"] :
                   score >= 6 ? ["Express your creativity", "Share your dreams", "Take inspired action"] :
                   ["Nurture your dreams", "Find small ways to express creativity", "Seek inspiration"],
          growthAreas: frequency === 0 ? ["Balancing present and future"] :
                      score >= 6 ? ["Turning dreams into action"] :
                      ["Nurturing hope", "Building confidence"]
        };
      
      default:
        return {
          description: frequency === 0 ? "This part is quiet today" : 
                      score >= 6 ? "This part is present and balanced" : "This part is active",
          interpretation: frequency === 0 ? "You're in a balanced state" :
                         score >= 6 ? "This part is serving you well" :
                         "This part needs attention and care",
          needs: frequency === 0 ? ["Maintaining balance"] :
                 score >= 6 ? ["Recognition", "Integration"] :
                 ["Understanding", "Care", "Support"],
          strengths: frequency === 0 ? ["Balance", "Integration"] :
                    score >= 6 ? ["Self-awareness", "Growth"] :
                    ["Awareness", "Courage", "Honesty"],
          guidance: frequency === 0 ? ["Trust your current state"] :
                   score >= 6 ? ["Thank this part", "Learn from its wisdom"] :
                   ["Listen to this part", "Ask what it needs", "Offer compassion"],
          growthAreas: frequency === 0 ? ["Maintaining integration"] :
                      score >= 6 ? ["Deepening understanding"] :
                      ["Understanding this part", "Building relationship"]
        };
    }
  };

  const insight = getPartInsight();

  return {
    part,
    currentState: {
      score,
      description: insight.description,
      interpretation: insight.interpretation
    },
    needs: insight.needs,
    strengths: insight.strengths,
    guidance: insight.guidance,
    growthAreas: insight.growthAreas
  };
};

// ============================================================================
// INSIGHT IMPACT CALCULATION
// ============================================================================

export interface InsightImpact {
  insightId: string;
  impactScore: number; // 1-10 scale
  impactDescription: string;
  journeyChange: string;
  relatedInsights: string[];
  progressSinceStarring: {
    score: number; // 1-10 scale
    description: string;
    evidence: string[];
  };
}

export const calculateInsightImpact = (insight: any, checkins: any[]): InsightImpact => {
  // Calculate impact based on insight type and user engagement
  let impactScore = 5; // baseline
  let impactDescription = "This insight has been meaningful to your journey";
  let journeyChange = "You've integrated this understanding into your practice";

  // Analyze based on insight type
  if (insight.source === 'insight_engine') {
    impactScore = 7;
    impactDescription = "This AI-generated insight resonated deeply with your experience";
    journeyChange = "You've used this insight to better understand your patterns";
  } else if (insight.source === 'pattern_analysis') {
    impactScore = 8;
    impactDescription = "This pattern recognition has been transformative";
    journeyChange = "You've applied this understanding to create positive changes";
  }

  // Find related insights
  const relatedInsights = checkins
    .filter(c => c.reflection && c.reflection.toLowerCase().includes(insight.emotion))
    .slice(0, 3)
    .map(c => c.reflection.substring(0, 50) + '...');

  // Calculate progress since starring
  const insightDate = new Date(insight.date);
  const checkinsAfterInsight = checkins.filter(c => new Date(c.date) > insightDate);
  
  let progressScore = 5;
  let progressDescription = "Steady progress since this insight";
  let evidence: string[] = [];

  if (checkinsAfterInsight.length > 0) {
    const moodScores: Record<string, number> = {
      happy: 9, excited: 9, grateful: 8, calm: 7, neutral: 5,
      tired: 4, sad: 3, anxious: 2, stressed: 2, angry: 1, overwhelmed: 1
    };

    const averageMoodAfter = checkinsAfterInsight.reduce((sum, c) => 
      sum + (moodScores[c.mood] || 5), 0) / checkinsAfterInsight.length;

    if (averageMoodAfter > 6) {
      progressScore = 8;
      progressDescription = "Significant positive growth since this insight";
      evidence = [
        "Improved mood patterns",
        "More consistent practice",
        "Better emotional awareness"
      ];
    } else if (averageMoodAfter > 4) {
      progressScore = 6;
      progressDescription = "Steady improvement since this insight";
      evidence = [
        "Maintained practice consistency",
        "Growing self-awareness"
      ];
    }
  }

  return {
    insightId: insight.id,
    impactScore,
    impactDescription,
    journeyChange,
    relatedInsights,
    progressSinceStarring: {
      score: progressScore,
      description: progressDescription,
      evidence
    }
  };
};

// ============================================================================
// EXPORTED FUNCTIONS FOR BACKWARD COMPATIBILITY
// ============================================================================

// ============================================================================
// PLACEHOLDER FUNCTIONS FOR BACKWARD COMPATIBILITY
// ============================================================================

// Basic insight prompt database
const BASIC_INSIGHT_PROMPTS = [
  {
    id: 'basic1',
    category: 'pattern_repetition',
    prompt: "You've been reflecting on your emotions regularly. What patterns are you noticing in your mood?",
    insightTag: 'mood-patterns',
    priority: 7
  },
  {
    id: 'basic2',
    category: 'growth_edge',
    prompt: "Your practice is building self-awareness. What would you like to explore deeper?",
    insightTag: 'self-awareness',
    priority: 6
  },
  {
    id: 'basic3',
    category: 'supportive_invitation',
    prompt: "How are you feeling about your emotional journey so far?",
    insightTag: 'journey-reflection',
    priority: 5
  },
  {
    id: 'basic4',
    category: 'pattern_repetition',
    prompt: "I notice some themes in your reflections. Would you like to explore any of them further?",
    insightTag: 'theme-exploration',
    priority: 6
  },
  {
    id: 'basic5',
    category: 'growth_edge',
    prompt: "What's been most helpful for your emotional well-being lately?",
    insightTag: 'wellbeing-insights',
    priority: 7
  }
];

// Basic implementation of insight prompt generation
export async function getInsightPrompt(): Promise<{
  prompt: string;
  promptId: string;
  insightTag: string;
} | null> {
  try {
    // Get check-ins
    const checkinsRaw = await AsyncStorage.getItem('checkins');
    const checkins = checkinsRaw ? JSON.parse(checkinsRaw) : [];
    
    if (checkins.length < 3) return null; // Need minimum data
    
    // Get prompt history to avoid repetition
    const insightRaw = await AsyncStorage.getItem('insightPatterns');
    const insights = insightRaw ? JSON.parse(insightRaw) : { promptHistory: [] };
    
    // Find a prompt that hasn't been used recently
    const recentPromptIds = insights.promptHistory
      .slice(-5) // Last 5 prompts
      .map((h: any) => h.promptId);
    
    const availablePrompts = BASIC_INSIGHT_PROMPTS.filter(
      prompt => !recentPromptIds.includes(prompt.id)
    );
    
    if (availablePrompts.length === 0) {
      // If all prompts have been used recently, pick a random one
      const randomIndex = Math.floor(Math.random() * BASIC_INSIGHT_PROMPTS.length);
      const selectedPrompt = BASIC_INSIGHT_PROMPTS[randomIndex];
      
      return {
        prompt: selectedPrompt.prompt,
        promptId: selectedPrompt.id,
        insightTag: selectedPrompt.insightTag
      };
    }
    
    // Pick the highest priority available prompt
    const selectedPrompt = availablePrompts.reduce((a, b) => 
      a.priority > b.priority ? a : b
    );
    
    return {
      prompt: selectedPrompt.prompt,
      promptId: selectedPrompt.id,
      insightTag: selectedPrompt.insightTag
    };
  } catch (error) {
    console.error('Error generating insight prompt:', error);
    return null;
  }
}

// Basic implementation of insight pattern storage
export async function storeInsightPattern(
  promptId: string,
  response?: string
): Promise<void> {
  try {
    const patternsRaw = await AsyncStorage.getItem('insightPatterns');
    const patterns = patternsRaw ? JSON.parse(patternsRaw) : {
      patterns: [],
      promptHistory: [],
      lastAnalysis: new Date().toISOString()
    };
    
    patterns.promptHistory.push({
      promptId,
      shownAt: new Date().toISOString(),
      response
    });
    
    // Keep only last 50 prompts to avoid storage bloat
    if (patterns.promptHistory.length > 50) {
      patterns.promptHistory = patterns.promptHistory.slice(-50);
    }
    
    await AsyncStorage.setItem('insightPatterns', JSON.stringify(patterns));
  } catch (error) {
    console.error('Error storing insight pattern:', error);
  }
}

// Basic implementation of rest mode detection


export async function detectRestModeNeed(checkins: any[]): Promise<boolean> {
  try {
    // Look at recent check-ins (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const recentCheckins = checkins.filter(c => 
      new Date(c.date) >= sevenDaysAgo
    );
    
    if (recentCheckins.length < 3) return false;
    
    // Count stress indicators
    const stressMoods = ['stressed', 'anxious', 'overwhelmed', 'angry', 'sad'];
    const stressCount = recentCheckins.filter(c => 
      stressMoods.includes(c.mood)
    ).length;
    
    // Check for high stress ratio (more than 60% of recent check-ins)
    const stressRatio = stressCount / recentCheckins.length;
    if (stressRatio > 0.6) return true;
    
    // Check for exhaustion themes in text
    const exhaustionWords = ['tired', 'exhausted', 'burnt out', 'can\'t', 'struggling', 'failing', 'overwhelmed'];
    const exhaustionCount = recentCheckins.filter(c => {
      const text = `${c.reflection || ''} ${c.thoughts || ''}`.toLowerCase();
      return exhaustionWords.some(word => text.includes(word));
    }).length;
    
    // If more than 3 entries mention exhaustion, suggest rest mode
    if (exhaustionCount >= 3) return true;
    
    // Check for very frequent check-ins (might indicate stress)
    if (recentCheckins.length > 10) {
      const stressInFrequent = recentCheckins.filter(c => 
        stressMoods.includes(c.mood)
      ).length;
      if (stressInFrequent >= 5) return true;
    }
    
    return false;
  } catch (error) {
    console.error('Error detecting Rest Mode need:', error);
    return false;
  }
}

// Legacy function aliases for backward compatibility
export const generatePersonalizedRecommendation = (checkins: any[]): PersonalizedRecommendation => {
  const recommendations = generateRecommendations(checkins);
  return recommendations[0] || {
    category: 'practice',
    priority: 7,
    title: 'Continue Your Practice',
    description: 'Your daily check-ins are building emotional awareness',
    reasoning: 'Consistent practice leads to better self-understanding',
    actionSteps: ['Keep checking in daily', 'Notice patterns in your reflections', 'Celebrate your progress'],
    expectedOutcome: 'Increased emotional intelligence and self-awareness'
  };
};

export const generateWeeklyInsight = (weeklyData: any[]): WeeklyInsight => {
  return generateMeaningfulInsights(weeklyData);
};

// Pattern Recognition Functions
export async function getPositivePatterns(checkins: any[]): Promise<PositivePattern[]> {
  const { positivePatterns } = await getAllPatterns(checkins);
  return positivePatterns;
}

export async function getGrowthPatterns(checkins: any[]): Promise<GrowthPattern[]> {
  const { growthPatterns } = await getAllPatterns(checkins);
  return growthPatterns;
}

export async function getMoodCorrelations(checkins: any[]): Promise<MoodCorrelation[]> {
  const { correlations } = await getAllPatterns(checkins);
  return correlations;
}

export async function getCyclicalPatterns(checkins: any[]): Promise<CyclicalPattern[]> {
  const { cyclicalPatterns } = await getAllPatterns(checkins);
  return cyclicalPatterns;
}

export async function getProgressCelebrations(checkins: any[]): Promise<ProgressCelebration[]> {
  const { celebrations } = await getAllPatterns(checkins);
  return celebrations;
}

export async function generateThrivingInsights(checkins: any[]): Promise<{
  patterns: PositivePattern[];
  growth: GrowthPattern[];
  correlations: MoodCorrelation[];
  cycles: CyclicalPattern[];
  celebrations: ProgressCelebration[];
  summary: string;
}> {
  const allPatterns = await getAllPatterns(checkins);
  
  // Generate a summary focused on what helps the user thrive
  const summary = generateThrivingSummary(allPatterns);
  
  return {
    patterns: allPatterns.positivePatterns,
    growth: allPatterns.growthPatterns,
    correlations: allPatterns.correlations,
    cycles: allPatterns.cyclicalPatterns,
    celebrations: allPatterns.celebrations,
    summary
  };
}

function generateThrivingSummary(patterns: {
  positivePatterns: PositivePattern[];
  growthPatterns: GrowthPattern[];
  correlations: MoodCorrelation[];
  cyclicalPatterns: CyclicalPattern[];
  celebrations: ProgressCelebration[];
}): string {
  const insights: string[] = [];
  
  // Add celebration insights
  if (patterns.celebrations.length > 0) {
    const celebration = patterns.celebrations[0];
    insights.push(`${celebration.celebrationEmoji} ${celebration.message}`);
  }
  
  // Add growth insights
  if (patterns.growthPatterns.length > 0) {
    const growth = patterns.growthPatterns[0];
    insights.push(`🌱 ${growth.description}`);
  }
  
  // Add positive pattern insights
  if (patterns.positivePatterns.length > 0) {
    const pattern = patterns.positivePatterns[0];
    insights.push(`✨ ${pattern.description}`);
  }
  
  // Add correlation insights
  if (patterns.correlations.length > 0) {
    const correlation = patterns.correlations[0];
    insights.push(`🔍 ${correlation.description}`);
  }
  
  // Add cyclical insights
  if (patterns.cyclicalPatterns.length > 0) {
    const cycle = patterns.cyclicalPatterns[0];
    insights.push(`📅 ${cycle.description}`);
  }
  
  if (insights.length === 0) {
    return "Keep exploring your patterns - every check-in adds to your self-awareness journey!";
  }
  
  return insights.slice(0, 3).join(' ');
} 