import AsyncStorage from '@react-native-async-storage/async-storage';
import Sentiment from 'sentiment';

const sentiment = new Sentiment();
const CHECKINS_KEY = 'checkins';
const GROWTH_METRICS_KEY = 'growthMetrics';
const GROWTH_HISTORY_KEY = 'growthHistory';

interface CheckinData {
  date: string;
  mood: string;
  hour: number;
  minute: number;
  reflection?: string;
  thoughts?: string;
}

interface GrowthMetrics {
  emotionalHonestyScore: number; // 0-100
  vocabularyDiversity: number; // 0-100
  patternRecognitionScore: number; // 0-100
  reflectionDepthScore: number; // 0-100
  moodStabilityScore: number; // 0-100
  themeAwarenessScore: number; // 0-100
  lastUpdated: string;
}

interface GrowthHistory {
  date: string;
  metrics: GrowthMetrics;
}

// Emotion hierarchy for vocabulary tracking
const emotionHierarchy = {
  basic: ['happy', 'sad', 'angry', 'anxious', 'tired'],
  intermediate: ['calm', 'excited', 'stressed', 'grateful', 'overwhelmed'],
  nuanced: [
    'content', 'fulfilled', 'melancholic', 'frustrated', 'serene',
    'elated', 'disappointed', 'hopeful', 'nostalgic', 'contemplative',
    'energized', 'drained', 'peaceful', 'restless', 'inspired'
  ]
};

const emotionKeywords: Record<string, string[]> = {
  happy: ['sad', 'depressed', 'anxious', 'angry', 'miserable', 'terrible'],
  sad: ['happy', 'excited', 'joyful', 'elated', 'wonderful'],
  anxious: ['calm', 'peaceful', 'relaxed', 'serene'],
  angry: ['calm', 'happy', 'peaceful', 'content'],
  calm: ['stressed', 'anxious', 'panicked', 'overwhelmed', 'frantic'],
  excited: ['bored', 'tired', 'depressed', 'unmotivated'],
  stressed: ['relaxed', 'calm', 'peaceful', 'carefree'],
  tired: ['energetic', 'excited', 'refreshed', 'invigorated'],
  grateful: ['resentful', 'angry', 'bitter', 'ungrateful'],
  overwhelmed: ['calm', 'peaceful', 'manageable', 'in control'],
};

// Psychology-based trigger and insight keywords
const growthKeywords = {
  triggers: [
    'because', 'when', 'after', 'before', 'trigger', 'caused by',
    'led to', 'resulted in', 'makes me', 'reminds me of'
  ],
  patterns: [
    'pattern', 'always', 'usually', 'tend to', 'often', 'frequently',
    'recurring', 'cycle', 'habit', 'routine'
  ],
  insights: [
    'realize', 'understand', 'learn', 'discover', 'notice', 'aware',
    'insight', 'connection', 'relationship', 'meaning'
  ],
  reflection: [
    'feel', 'think', 'believe', 'wonder', 'question', 'reflect',
    'consider', 'contemplate', 'process', 'explore'
  ]
};

export async function calculateGrowthMetrics(checkins: CheckinData[]): Promise<GrowthMetrics | null> {
  // Require minimum entries before showing metrics
  if (checkins.length < 5) {
    return null;
  }

  // Sort checkins by date
  const sortedCheckins = [...checkins].sort((a, b) => 
    new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  // Use recent 30 days for most metrics
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const recentCheckins = sortedCheckins.filter(c => new Date(c.date) >= thirtyDaysAgo);

  // Calculate each dimension
  const emotionalHonestyScore = calculateEmotionalHonesty(recentCheckins);
  const vocabularyDiversity = calculateVocabularyProgression(sortedCheckins); // Use all for progression
  const patternRecognitionScore = calculatePatternRecognition(recentCheckins);
  const reflectionDepthScore = calculateReflectionDepth(recentCheckins);
  const moodStabilityScore = calculateEmotionalRegulation(recentCheckins);
  const themeAwarenessScore = calculateThemeAwareness(recentCheckins);

  const metrics: GrowthMetrics = {
    emotionalHonestyScore,
    vocabularyDiversity,
    patternRecognitionScore,
    reflectionDepthScore,
    moodStabilityScore,
    themeAwarenessScore,
    lastUpdated: new Date().toISOString(),
  };

  // Save metrics and history
  await saveGrowthHistory(metrics);
  await AsyncStorage.setItem(GROWTH_METRICS_KEY, JSON.stringify(metrics));

  return metrics;
}

async function saveGrowthHistory(metrics: GrowthMetrics) {
  const historyRaw = await AsyncStorage.getItem(GROWTH_HISTORY_KEY);
  const history: GrowthHistory[] = historyRaw ? JSON.parse(historyRaw) : [];
  
  history.push({
    date: new Date().toISOString(),
    metrics
  });
  
  // Keep last 90 days of history
  const ninetyDaysAgo = new Date();
  ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
  const filteredHistory = history.filter(h => new Date(h.date) >= ninetyDaysAgo);
  
  await AsyncStorage.setItem(GROWTH_HISTORY_KEY, JSON.stringify(filteredHistory));
}

function calculateEmotionalHonesty(checkins: CheckinData[]): number {
  if (checkins.length === 0) return 50;

  let alignedCount = 0;
  let totalWithText = 0;

  checkins.forEach(checkin => {
    const text = `${checkin.reflection || ''} ${checkin.thoughts || ''}`.trim();
    if (text.length > 20) { // Meaningful text
      totalWithText++;
      
      // Check for emotional alignment
      const hasConflict = hasEmotionalConflict(checkin.mood, text);
      const sentimentAlignment = checkSentimentAlignment(checkin.mood, text);
      
      if (!hasConflict && sentimentAlignment) {
        alignedCount++;
      }
    }
  });

  if (totalWithText === 0) return 50;

  // Psychology note: Perfect alignment isn't the goal - some complexity is healthy
  const alignmentRate = alignedCount / totalWithText;
  const honestyScore = Math.round(alignmentRate * 85 + 15); // 15-100 range
  
  return Math.max(0, Math.min(100, honestyScore));
}

function hasEmotionalConflict(mood: string, text: string): boolean {
  const conflictWords = emotionKeywords[mood] || [];
  const lowerText = text.toLowerCase();
  return conflictWords.some(word => lowerText.includes(word));
}

function checkSentimentAlignment(mood: string, text: string): boolean {
  const sentimentResult = sentiment.analyze(text);
  const moodValence: Record<string, 'positive' | 'negative' | 'neutral'> = {
    happy: 'positive',
    excited: 'positive',
    grateful: 'positive',
    calm: 'positive',
    sad: 'negative',
    angry: 'negative',
    stressed: 'negative',
    anxious: 'negative',
    tired: 'neutral',
    overwhelmed: 'negative',
  };
  
  const expectedValence = moodValence[mood] || 'neutral';
  const textValence = sentimentResult.score > 1 ? 'positive' : 
                      sentimentResult.score < -1 ? 'negative' : 'neutral';
  
  // Allow neutral to match anything (natural complexity)
  return expectedValence === textValence || 
         expectedValence === 'neutral' || 
         textValence === 'neutral';
}

function calculateVocabularyProgression(checkins: CheckinData[]): number {
  if (checkins.length === 0) return 0;

  // Track emotion progression over time
  const emotionsUsed = new Set(checkins.map(c => c.mood));
  const basicUsed = [...emotionsUsed].filter(e => emotionHierarchy.basic.includes(e)).length;
  const intermediateUsed = [...emotionsUsed].filter(e => emotionHierarchy.intermediate.includes(e)).length;
  
  // Look for nuanced emotional language in text
  let nuancedExpressions = 0;
  checkins.forEach(checkin => {
    const text = `${checkin.reflection || ''} ${checkin.thoughts || ''}`.toLowerCase();
    emotionHierarchy.nuanced.forEach(emotion => {
      if (text.includes(emotion)) {
        nuancedExpressions++;
      }
    });
  });
  
  // Calculate progression score
  const basicScore = (basicUsed / emotionHierarchy.basic.length) * 30;
  const intermediateScore = (intermediateUsed / emotionHierarchy.intermediate.length) * 40;
  const nuancedScore = Math.min((nuancedExpressions / checkins.length) * 100, 30);
  
  const totalScore = basicScore + intermediateScore + nuancedScore;
  
  return Math.round(Math.min(100, totalScore));
}

function calculatePatternRecognition(checkins: CheckinData[]): number {
  if (checkins.length === 0) return 0;

  let patternAwareEntries = 0;
  let totalWithText = 0;

  checkins.forEach(checkin => {
    const text = `${checkin.reflection || ''} ${checkin.thoughts || ''}`.toLowerCase();
    if (text.length > 20) {
      totalWithText++;
      
      // Check for various types of pattern recognition
      const hasTriggerAwareness = growthKeywords.triggers.some(keyword => text.includes(keyword));
      const hasPatternMention = growthKeywords.patterns.some(keyword => text.includes(keyword));
      
      // Advanced: Check for causal reasoning
      const hasCausalReasoning = /\b(so|therefore|thus|hence|consequently)\b/.test(text);
      
      if (hasTriggerAwareness || hasPatternMention || hasCausalReasoning) {
        patternAwareEntries++;
      }
    }
  });

  if (totalWithText === 0) return 0;

  const recognitionRate = patternAwareEntries / totalWithText;
  const recognitionScore = Math.round(recognitionRate * 100);
  
  return Math.max(0, Math.min(100, recognitionScore));
}

function calculateReflectionDepth(checkins: CheckinData[]): number {
  if (checkins.length === 0) return 0;

  let totalDepthScore = 0;
  let entriesWithReflection = 0;

  checkins.forEach(checkin => {
    const reflection = checkin.reflection || '';
    const thoughts = checkin.thoughts || '';
    const totalText = `${reflection} ${thoughts}`.trim();
    
    if (totalText.length > 0) {
      entriesWithReflection++;
      
      // Length score (0-30 points)
      const lengthScore = Math.min(totalText.length / 10, 30);
      
      // Emotional processing keywords (0-30 points)
      const processingCount = growthKeywords.reflection.filter(keyword => 
        totalText.toLowerCase().includes(keyword)
      ).length;
      const processingScore = Math.min(processingCount * 6, 30);
      
      // Insight generation (0-20 points)
      const insightCount = growthKeywords.insights.filter(keyword => 
        totalText.toLowerCase().includes(keyword)
      ).length;
      const insightScore = Math.min(insightCount * 10, 20);
      
      // Complexity: multiple sentences and thoughts (0-20 points)
      const sentences = totalText.split(/[.!?]+/).filter(s => s.trim().length > 10);
      const complexityScore = Math.min(sentences.length * 5, 20);
      
      totalDepthScore += lengthScore + processingScore + insightScore + complexityScore;
    }
  });

  if (entriesWithReflection === 0) return 0;

  const averageDepth = totalDepthScore / entriesWithReflection;
  
  return Math.max(0, Math.min(100, Math.round(averageDepth)));
}

function calculateEmotionalRegulation(checkins: CheckinData[]): number {
  if (checkins.length < 3) return 50; // Need multiple entries

  // Map moods to emotional regulation scores
  const regulationScores: Record<string, number> = {
    calm: 10,
    grateful: 9,
    happy: 8,
    excited: 7,
    tired: 5,
    anxious: 4,
    sad: 4,
    stressed: 3,
    angry: 2,
    overwhelmed: 1,
  };

  const scores = checkins.map(c => regulationScores[c.mood] || 5);
  
  // Calculate trend over time (improving regulation = higher score)
  let trendScore = 50;
  if (scores.length >= 5) {
    const firstHalf = scores.slice(0, Math.floor(scores.length / 2));
    const secondHalf = scores.slice(Math.floor(scores.length / 2));
    
    const firstAvg = firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length;
    
    // Improvement in regulation
    if (secondAvg > firstAvg) {
      trendScore = 60 + (secondAvg - firstAvg) * 10;
    } else if (secondAvg < firstAvg) {
      trendScore = 40 - (firstAvg - secondAvg) * 5;
    }
  }
  
  // Calculate stability (less variance = better regulation)
  const mean = scores.reduce((a, b) => a + b, 0) / scores.length;
  const variance = scores.reduce((sum, score) => sum + Math.pow(score - mean, 2), 0) / scores.length;
  const stabilityScore = Math.max(0, 100 - variance * 10);
  
  // Combined score
  const finalScore = (trendScore * 0.4 + stabilityScore * 0.6);
  
  return Math.max(0, Math.min(100, Math.round(finalScore)));
}

function calculateThemeAwareness(checkins: CheckinData[]): number {
  if (checkins.length === 0) return 0;

  let themeAwareEntries = 0;
  let totalWithText = 0;
  let recurringThemes = new Map<string, number>();

  checkins.forEach(checkin => {
    const text = `${checkin.reflection || ''} ${checkin.thoughts || ''}`.toLowerCase();
    if (text.length > 30) {
      totalWithText++;
      
      // Check for explicit pattern recognition
      const hasPatternAwareness = growthKeywords.patterns.some(word => text.includes(word));
      const hasInsightGeneration = growthKeywords.insights.some(word => text.includes(word));
      
      if (hasPatternAwareness || hasInsightGeneration) {
        themeAwareEntries++;
      }
      
      // Track recurring topics
      const words = text.split(/\s+/);
      const meaningfulWords = words.filter(w => w.length > 4 && !commonWords.includes(w));
      meaningfulWords.forEach(word => {
        recurringThemes.set(word, (recurringThemes.get(word) || 0) + 1);
      });
    }
  });

  if (totalWithText === 0) return 0;

  // Calculate awareness score
  const explicitAwareness = (themeAwareEntries / totalWithText) * 60;
  
  // Bonus for actually having recurring themes
  const recurringCount = Array.from(recurringThemes.values()).filter(count => count >= 3).length;
  const themeBonus = Math.min(recurringCount * 5, 40);
  
  const awarenessScore = explicitAwareness + themeBonus;
  
  return Math.max(0, Math.min(100, Math.round(awarenessScore)));
}

// Common words to filter out when looking for themes
const commonWords = [
  'the', 'and', 'that', 'have', 'with', 'this', 'from', 'what', 'when',
  'where', 'which', 'while', 'about', 'after', 'before', 'being', 'been'
];

export async function getGrowthTrend(): Promise<{
  trend: 'growing' | 'integrating' | 'exploring';
  message: string;
  isProgressing: boolean;
}> {
  const historyRaw = await AsyncStorage.getItem(GROWTH_HISTORY_KEY);
  const history: GrowthHistory[] = historyRaw ? JSON.parse(historyRaw) : [];
  
  if (history.length < 2) {
    return {
      trend: 'exploring',
      message: 'Keep exploring your emotional landscape',
      isProgressing: true
    };
  }
  
  // Compare recent to older metrics
  const recent = history.slice(-3); // Last 3 entries
  const older = history.slice(-6, -3); // 3 entries before that
  
  if (older.length === 0) {
    return {
      trend: 'exploring',
      message: 'You\'re beginning to map your emotional patterns',
      isProgressing: true
    };
  }
  
  // Calculate average scores
  const getAverageTotal = (entries: GrowthHistory[]) => {
    const totals = entries.map(e => 
      Object.values(e.metrics)
        .filter(v => typeof v === 'number')
        .reduce((sum, val) => sum + val, 0)
    );
    return totals.reduce((a, b) => a + b, 0) / totals.length;
  };
  
  const recentAvg = getAverageTotal(recent);
  const olderAvg = getAverageTotal(older);
  const change = recentAvg - olderAvg;
  
  // Natural cycles in growth - temporary decreases are normal
  if (change < -30) {
    return {
      trend: 'integrating',
      message: 'You\'re integrating deep insights - this is part of your natural growth process',
      isProgressing: true // Still progressing, just in a different phase
    };
  } else if (change < 0) {
    return {
      trend: 'integrating',
      message: 'Taking time to process and integrate your experiences',
      isProgressing: true
    };
  } else if (change > 20) {
    return {
      trend: 'growing',
      message: 'Your emotional intelligence is blossoming beautifully',
      isProgressing: true
    };
  } else {
    return {
      trend: 'exploring',
      message: 'Steadily developing your self-awareness',
      isProgressing: true
    };
  }
}

// Helper for practice stats with psychology-informed messaging
export async function getPracticeStats(): Promise<{
  currentWeekCheckins: number;
  lastWeekCheckins: number;
  totalCheckins: number;
  consistencyMessage: string;
  lastCheckinDate: string | null;
  practiceQuality: 'deepening' | 'building' | 'exploring';
  // Add meaningful progress metrics
  averageMoodScore: number;
  moodTrend: 'improving' | 'declining' | 'stable';
  reflectionDepth: number;
  energyPattern: 'high_energy' | 'low_energy' | 'balanced';
  practiceInsight: string;
  nextStep: string;
}> {
  const checkinsRaw = await AsyncStorage.getItem(CHECKINS_KEY);
  const checkins = checkinsRaw ? JSON.parse(checkinsRaw) : [];
  
  const now = new Date();
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay());
  startOfWeek.setHours(0, 0, 0, 0);
  
  const startOfLastWeek = new Date(startOfWeek);
  startOfLastWeek.setDate(startOfLastWeek.getDate() - 7);
  
  let currentWeekCheckins = 0;
  let lastWeekCheckins = 0;
  let lastCheckinDate: string | null = null;
  let totalReflectionLength = 0;
  
  checkins.forEach((checkin: CheckinData) => {
    const checkinDate = new Date(checkin.date);
    if (checkinDate >= startOfWeek) {
      currentWeekCheckins++;
      const text = `${checkin.reflection || ''} ${checkin.thoughts || ''}`;
      totalReflectionLength += text.length;
    } else if (checkinDate >= startOfLastWeek && checkinDate < startOfWeek) {
      lastWeekCheckins++;
    }
    
    if (!lastCheckinDate || new Date(checkin.date) > new Date(lastCheckinDate)) {
      lastCheckinDate = checkin.date;
    }
  });
  
  // Determine practice quality based on depth, not just frequency
  let practiceQuality: 'deepening' | 'building' | 'exploring' = 'exploring';
  if (currentWeekCheckins > 0) {
    const avgLength = totalReflectionLength / currentWeekCheckins;
    if (avgLength > 200) {
      practiceQuality = 'deepening';
    } else if (avgLength > 100) {
      practiceQuality = 'building';
    }
  }
  
  // Psychology-informed messaging
  let consistencyMessage = '';
  if (currentWeekCheckins === 0) {
    consistencyMessage = 'Ready to reconnect with yourself?';
  } else if (currentWeekCheckins === 1) {
    consistencyMessage = '1 moment of self-reflection - beautiful start!';
  } else if (currentWeekCheckins <= 3) {
    consistencyMessage = `${currentWeekCheckins} check-ins this week - building self-awareness!`;
  } else if (practiceQuality === 'deepening') {
    consistencyMessage = `${currentWeekCheckins} deep reflections - you're truly connecting with yourself!`;
  } else {
    consistencyMessage = `${currentWeekCheckins} mindful moments - developing emotional intelligence!`;
  }
  
  // Calculate meaningful progress metrics
  const moodScores = {
    excited: 9.5, happy: 8.5, grateful: 8.0, calm: 7.0, content: 6.5,
    neutral: 5.0, tired: 4.5, sad: 3.5, anxious: 3.0, stressed: 2.5,
    angry: 2.0, overwhelmed: 1.5
  };
  
  // Calculate average mood score
  let totalMoodScore = 0;
  let moodCount = 0;
  checkins.forEach((checkin: CheckinData) => {
    if (checkin.mood && moodScores[checkin.mood as keyof typeof moodScores]) {
      totalMoodScore += moodScores[checkin.mood as keyof typeof moodScores];
      moodCount++;
    }
  });
  const averageMoodScore = moodCount > 0 ? totalMoodScore / moodCount : 5.0;
  
  // Determine mood trend
  const recentCheckins = checkins.slice(-10);
  const olderCheckins = checkins.slice(-20, -10);
  let moodTrend: 'improving' | 'declining' | 'stable' = 'stable';
  
  if (recentCheckins.length >= 5 && olderCheckins.length >= 5) {
    const recentAvg = recentCheckins.reduce((sum: number, c: CheckinData) => 
      sum + (moodScores[c.mood as keyof typeof moodScores] || 5), 0) / recentCheckins.length;
    const olderAvg = olderCheckins.reduce((sum: number, c: CheckinData) => 
      sum + (moodScores[c.mood as keyof typeof moodScores] || 5), 0) / olderCheckins.length;
    
    if (recentAvg > olderAvg + 1) moodTrend = 'improving';
    else if (recentAvg < olderAvg - 1) moodTrend = 'declining';
  }
  
  // Calculate reflection depth
  const reflectionDepth = Math.min(totalReflectionLength / Math.max(currentWeekCheckins, 1), 500);
  
  // Determine energy pattern
  let energyPattern: 'high_energy' | 'low_energy' | 'balanced' = 'balanced';
  if (averageMoodScore >= 7) energyPattern = 'high_energy';
  else if (averageMoodScore <= 4) energyPattern = 'low_energy';
  
  // Generate practice insight
  let practiceInsight = '';
  if (currentWeekCheckins === 0) {
    practiceInsight = 'Your practice journey is ready to begin';
  } else if (practiceQuality === 'deepening') {
    practiceInsight = 'You\'re developing deep self-awareness and emotional intelligence';
  } else if (moodTrend === 'improving') {
    practiceInsight = 'Your emotional well-being is improving through consistent practice';
  } else if (energyPattern === 'high_energy') {
    practiceInsight = 'You\'re maintaining positive energy and emotional balance';
  } else {
    practiceInsight = 'You\'re building a foundation of mindful self-reflection';
  }
  
  // Suggest next step
  let nextStep = '';
  if (currentWeekCheckins === 0) {
    nextStep = 'Start with a simple check-in to reconnect with yourself';
  } else if (practiceQuality === 'exploring') {
    nextStep = 'Try adding more detail to your reflections to deepen your practice';
  } else if (moodTrend === 'declining') {
    nextStep = 'Consider what support you might need during this challenging time';
  } else if (energyPattern === 'low_energy') {
    nextStep = 'Focus on self-care and gentle practices to restore your energy';
  } else {
    nextStep = 'Continue your practice - you\'re on a beautiful path of growth';
  }
  
  return {
    currentWeekCheckins,
    lastWeekCheckins,
    totalCheckins: checkins.length,
    consistencyMessage,
    lastCheckinDate,
    practiceQuality,
    averageMoodScore: Math.round(averageMoodScore * 10) / 10,
    moodTrend,
    reflectionDepth: Math.round(reflectionDepth),
    energyPattern,
    practiceInsight,
    nextStep
  };
}