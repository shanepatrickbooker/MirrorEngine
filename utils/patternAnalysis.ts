/**
 * Pattern Analysis Utilities for MirrorEngine
 * 
 * This file consolidates all pattern detection and analysis functions used throughout the app.
 * It provides consistent pattern recognition, theme detection, and growth pattern analysis.
 */

import Sentiment from 'sentiment';

const sentiment = new Sentiment();

// Emotion keywords for pattern detection
const emotionKeywords: Record<string, string[]> = {
  happy: ['sad', 'depressed', 'miserable', 'unhappy'],
  excited: ['bored', 'tired', 'exhausted', 'dull'],
  grateful: ['ungrateful', 'resentful', 'bitter', 'jealous'],
  calm: ['anxious', 'stressed', 'worried', 'nervous'],
  sad: ['happy', 'joyful', 'excited', 'cheerful'],
  angry: ['calm', 'peaceful', 'serene', 'content'],
  stressed: ['relaxed', 'calm', 'peaceful', 'tranquil'],
  anxious: ['confident', 'assured', 'certain', 'secure'],
  tired: ['energetic', 'lively', 'vigorous', 'active'],
  overwhelmed: ['in control', 'capable', 'confident', 'assured'],
};

/**
 * Detect repeated patterns in check-in data
 * @param checkins Array of check-in data
 * @returns Array of detected patterns with type, value, and count
 */
export function detectRepeatedPatterns(checkins: any[]): { type: string; value: string; count: number }[] {
  const patterns: { type: string; value: string; count: number }[] = [];
  
  // Mood patterns
  const moodCounts: Record<string, number> = {};
  checkins.forEach(checkin => {
    moodCounts[checkin.mood] = (moodCounts[checkin.mood] || 0) + 1;
  });
  
  Object.entries(moodCounts)
    .filter(([_, count]) => count >= 3)
    .forEach(([mood, count]) => {
      patterns.push({ type: 'mood', value: mood, count });
    });

  // Time patterns
  const timeCounts: Record<string, number> = {};
  checkins.forEach(checkin => {
    const period = getPeriodLabel(checkin.hour);
    timeCounts[period] = (timeCounts[period] || 0) + 1;
  });
  
  Object.entries(timeCounts)
    .filter(([_, count]) => count >= 3)
    .forEach(([period, count]) => {
      patterns.push({ type: 'time', value: period, count });
    });

  // Theme patterns
  const themes = extractThemesFromCheckins(checkins);
  themes.forEach(theme => {
    patterns.push({ type: 'theme', value: theme, count: 1 });
  });

  return patterns;
}

/**
 * Extract themes from check-in reflections
 * @param checkins Array of check-in data
 * @returns Array of detected themes
 */
export function extractThemesFromCheckins(checkins: any[]): string[] {
  const themes: string[] = [];
  const themeKeywords = {
    work: ['work', 'job', 'career', 'project', 'meeting', 'deadline', 'boss', 'colleague'],
    relationship: ['relationship', 'partner', 'friend', 'family', 'love', 'dating', 'marriage'],
    health: ['health', 'exercise', 'diet', 'sleep', 'medical', 'doctor', 'symptoms'],
    stress: ['stress', 'anxiety', 'pressure', 'overwhelmed', 'burnout', 'tension'],
    personal: ['personal', 'growth', 'development', 'learning', 'hobby', 'interest'],
  };

  checkins.forEach(checkin => {
    const text = `${checkin.reflection || ''} ${checkin.thoughts || ''}`.toLowerCase();
    
    Object.entries(themeKeywords).forEach(([theme, keywords]) => {
      if (keywords.some(keyword => text.includes(keyword))) {
        if (!themes.includes(theme)) {
          themes.push(theme);
        }
      }
    });
  });

  return themes;
}

/**
 * Calculate pattern recognition score based on check-in data
 * @param checkins Array of check-in data
 * @returns Pattern recognition score (0-100)
 */
export function calculatePatternRecognition(checkins: any[]): number {
  if (checkins.length < 5) return 50;

  const patterns = detectRepeatedPatterns(checkins);
  const patternCount = patterns.length;
  
  // Base score on pattern diversity and consistency
  const diversityScore = Math.min(100, patternCount * 20);
  const consistencyScore = calculateConsistencyScore(checkins);
  
  return Math.round((diversityScore + consistencyScore) / 2);
}

/**
 * Calculate consistency score for check-in patterns
 * @param checkins Array of check-in data
 * @returns Consistency score (0-100)
 */
function calculateConsistencyScore(checkins: any[]): number {
  if (checkins.length < 3) return 50;

  // Sort by date
  const sortedCheckins = checkins.sort((a, b) => 
    new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  let consistentPatterns = 0;
  let totalPatterns = 0;

  // Check mood consistency
  const moodPatterns = detectMoodPatterns(sortedCheckins);
  totalPatterns += moodPatterns.length;
  consistentPatterns += moodPatterns.filter(p => p.consistency > 0.7).length;

  // Check time consistency
  const timePatterns = detectTimePatterns(sortedCheckins);
  totalPatterns += timePatterns.length;
  consistentPatterns += timePatterns.filter(p => p.consistency > 0.7).length;

  if (totalPatterns === 0) return 50;
  return Math.round((consistentPatterns / totalPatterns) * 100);
}

/**
 * Detect mood patterns in check-in data
 * @param checkins Array of check-in data
 * @returns Array of mood patterns with consistency scores
 */
function detectMoodPatterns(checkins: any[]): { mood: string; consistency: number }[] {
  const moodCounts: Record<string, number> = {};
  checkins.forEach(checkin => {
    moodCounts[checkin.mood] = (moodCounts[checkin.mood] || 0) + 1;
  });

  return Object.entries(moodCounts)
    .map(([mood, count]) => ({
      mood,
      consistency: count / checkins.length
    }))
    .filter(pattern => pattern.consistency > 0.2);
}

/**
 * Detect time patterns in check-in data
 * @param checkins Array of check-in data
 * @returns Array of time patterns with consistency scores
 */
function detectTimePatterns(checkins: any[]): { period: string; consistency: number }[] {
  const periodCounts: Record<string, number> = {};
  checkins.forEach(checkin => {
    const period = getPeriodLabel(checkin.hour);
    periodCounts[period] = (periodCounts[period] || 0) + 1;
  });

  return Object.entries(periodCounts)
    .map(([period, count]) => ({
      period,
      consistency: count / checkins.length
    }))
    .filter(pattern => pattern.consistency > 0.2);
}

/**
 * Generate pattern insights from check-in data
 * @param checkins Array of check-in data
 * @param enhanced Whether to generate enhanced insights
 * @returns Pattern insight result
 */
export function generatePatternInsight(checkins: any[], enhanced?: boolean): {
  insight: string;
  confidence: number;
  patterns: any[];
} {
  if (checkins.length < 3) {
    return {
      insight: "Keep checking in to discover your patterns.",
      confidence: 0,
      patterns: []
    };
  }

  const patterns = detectRepeatedPatterns(checkins);
  const moodPatterns = detectMoodPatterns(checkins);
  const timePatterns = detectTimePatterns(checkins);

  let insight = "";
  let confidence = 0;

  // Generate insights based on patterns
  if (moodPatterns.length > 0) {
    const dominantMood = moodPatterns[0];
    if (dominantMood.consistency > 0.5) {
      insight += `You tend to feel ${dominantMood.mood} most often. `;
      confidence += 30;
    }
  }

  if (timePatterns.length > 0) {
    const dominantTime = timePatterns[0];
    if (dominantTime.consistency > 0.4) {
      insight += `You're most active during ${dominantTime.period}. `;
      confidence += 25;
    }
  }

  const themes = extractThemesFromCheckins(checkins);
  if (themes.length > 0) {
    insight += `Common themes include: ${themes.join(', ')}. `;
    confidence += 20;
  }

  // Enhanced insights
  if (enhanced && checkins.length >= 10) {
    const emotionalTrends = analyzeEmotionalTrends(checkins);
    if (emotionalTrends.trend !== 'stable') {
      insight += `Your emotional state is ${emotionalTrends.trend}. `;
      confidence += 15;
    }
  }

  return {
    insight: insight || "Your patterns are still emerging. Keep checking in!",
    confidence: Math.min(100, confidence),
    patterns
  };
}

/**
 * Analyze emotional trends in check-in data
 * @param checkins Array of check-in data
 * @returns Emotional trend analysis
 */
export function analyzeEmotionalTrends(checkins: any[]): {
  trend: 'improving' | 'declining' | 'stable';
  confidence: number;
  details: string;
} {
  if (checkins.length < 5) {
    return { trend: 'stable', confidence: 0, details: 'Need more data' };
  }

  // Sort by date
  const sortedCheckins = checkins.sort((a, b) => 
    new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  // Calculate mood scores
  const moodScores = sortedCheckins.map(checkin => getMoodScore(checkin.mood));
  
  // Calculate trend
  const firstHalf = moodScores.slice(0, Math.floor(moodScores.length / 2));
  const secondHalf = moodScores.slice(Math.floor(moodScores.length / 2));
  
  const firstAvg = firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length;
  const secondAvg = secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length;
  
  const difference = secondAvg - firstAvg;
  const confidence = Math.abs(difference) * 20;

  let trend: 'improving' | 'declining' | 'stable';
  let details = '';

  if (Math.abs(difference) < 0.1) {
    trend = 'stable';
    details = 'Your emotional state has remained relatively stable';
  } else if (difference > 0) {
    trend = 'improving';
    details = 'Your emotional state has been improving over time';
  } else {
    trend = 'declining';
    details = 'Your emotional state has been declining over time';
  }

  return { trend, confidence: Math.min(100, confidence), details };
}

/**
 * Get mood score for pattern analysis
 * @param mood Mood string
 * @returns Numeric mood score (-1 to 1)
 */
function getMoodScore(mood: string): number {
  const moodScores: Record<string, number> = {
    happy: 1, excited: 1, grateful: 0.8, calm: 0.5, content: 0.6,
    okay: 0, neutral: 0, tired: -0.2, sad: -0.8, anxious: -0.6,
    stressed: -0.7, angry: -0.9, frustrated: -0.5, overwhelmed: -0.8, mixed: 0
  };
  
  return moodScores[mood] || 0;
}

/**
 * Get period label for a given hour
 * @param hour Hour of the day (0-23)
 * @returns Period label
 */
function getPeriodLabel(hour: number): string {
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'afternoon';
  if (hour >= 17 && hour < 21) return 'evening';
  return 'night';
}

/**
 * Identify growth patterns in time segments
 * @param segments Array of time river segments
 * @returns Array of growth pattern descriptions
 */
export function identifyGrowthPatterns(segments: any[]): string[] {
  const patterns: string[] = [];
  
  if (segments.length < 2) return patterns;

  // Check for consistent improvement
  let improvingCount = 0;
  let decliningCount = 0;
  
  segments.forEach(segment => {
    if (segment.trend === 'improving') improvingCount++;
    if (segment.trend === 'declining') decliningCount++;
  });

  if (improvingCount > segments.length * 0.6) {
    patterns.push('Consistent emotional growth');
  }
  
  if (decliningCount > segments.length * 0.6) {
    patterns.push('Emotional challenges');
  }

  // Check for cyclical patterns
  const cyclicalPatterns = detectCyclicalPatterns(segments);
  patterns.push(...cyclicalPatterns);

  return patterns;
}

/**
 * Detect cyclical patterns in segments
 * @param segments Array of time segments
 * @returns Array of cyclical pattern descriptions
 */
function detectCyclicalPatterns(segments: any[]): string[] {
  const patterns: string[] = [];
  
  if (segments.length < 4) return patterns;

  // Check for weekly patterns
  const weeklyPatterns = detectWeeklyPatterns(segments);
  if (weeklyPatterns.length > 0) {
    patterns.push(...weeklyPatterns);
  }

  // Check for mood cycles
  const moodCycles = detectMoodCycles(segments);
  if (moodCycles.length > 0) {
    patterns.push(...moodCycles);
  }

  return patterns;
}

/**
 * Detect weekly patterns in segments
 * @param segments Array of time segments
 * @returns Array of weekly pattern descriptions
 */
function detectWeeklyPatterns(segments: any[]): string[] {
  const patterns: string[] = [];
  
  // This is a simplified implementation
  // In a full implementation, you would analyze day-of-week patterns
  
  return patterns;
}

/**
 * Detect mood cycles in segments
 * @param segments Array of time segments
 * @returns Array of mood cycle descriptions
 */
function detectMoodCycles(segments: any[]): string[] {
  const patterns: string[] = [];
  
  // This is a simplified implementation
  // In a full implementation, you would analyze mood oscillation patterns
  
  return patterns;
} 