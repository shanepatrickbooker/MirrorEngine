import AsyncStorage from '@react-native-async-storage/async-storage';

// Types for pattern recognition
export interface PositivePattern {
  id: string;
  type: 'activity' | 'time' | 'factor' | 'growth' | 'cycle';
  title: string;
  description: string;
  confidence: number;
  dataPoints: number;
  lastSeen: string;
  impact: 'high' | 'medium' | 'low';
  isHidden: boolean;
}

export interface GrowthPattern {
  id: string;
  metric: 'emotional_range' | 'resilience' | 'consistency' | 'self_awareness';
  title: string;
  description: string;
  progress: number; // 0-100
  trend: 'improving' | 'stable' | 'fluctuating';
  milestones: string[];
  nextGoal: string;
}

export interface MoodCorrelation {
  factor: string;
  correlation: number; // -1 to 1
  confidence: number;
  sampleSize: number;
  description: string;
}

export interface CyclicalPattern {
  type: 'weekly' | 'monthly' | 'seasonal';
  title: string;
  description: string;
  peakDays: string[];
  lowDays: string[];
  suggestions: string[];
}

export interface ProgressCelebration {
  type: 'streak' | 'milestone' | 'growth' | 'consistency';
  title: string;
  message: string;
  achievement: string;
  nextTarget: string;
  celebrationEmoji: string;
}

// Helper functions
function calculateCorrelation(x: number[], y: number[]): number {
  if (x.length !== y.length || x.length < 2) return 0;
  
  const n = x.length;
  const sumX = x.reduce((a, b) => a + b, 0);
  const sumY = y.reduce((a, b) => a + b, 0);
  const sumXY = x.reduce((sum, xi, i) => sum + xi * y[i], 0);
  const sumX2 = x.reduce((sum, xi) => sum + xi * xi, 0);
  const sumY2 = y.reduce((sum, yi) => sum + yi * yi, 0);
  
  const numerator = n * sumXY - sumX * sumY;
  const denominator = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));
  
  return denominator === 0 ? 0 : numerator / denominator;
}

function extractActivities(text: string): string[] {
  const activityKeywords = [
    'exercise', 'workout', 'run', 'walk', 'yoga', 'meditation', 'reading', 'writing',
    'cooking', 'cleaning', 'work', 'meeting', 'call', 'conversation', 'social',
    'family', 'friend', 'hobby', 'music', 'art', 'nature', 'outdoor', 'indoor',
    'sleep', 'rest', 'relax', 'study', 'learn', 'create', 'build', 'help'
  ];
  
  const lowerText = text.toLowerCase();
  return activityKeywords.filter(activity => lowerText.includes(activity));
}

function extractTimeFactors(checkin: any): { hour: number; dayOfWeek: number; isWeekend: boolean } {
  const date = new Date(checkin.date);
  return {
    hour: date.getHours(),
    dayOfWeek: date.getDay(),
    isWeekend: date.getDay() === 0 || date.getDay() === 6
  };
}

function extractMoodFactors(text: string): { sleep?: number; exercise?: boolean; weather?: string } {
  const factors: { sleep?: number; exercise?: boolean; weather?: string } = {};
  
  // Extract sleep mentions
  const sleepMatch = text.match(/(\d+)\s*(?:hours?|hrs?)\s*(?:of\s*)?sleep/i);
  if (sleepMatch) {
    factors.sleep = parseInt(sleepMatch[1]);
  }
  
  // Extract exercise mentions
  const exerciseKeywords = ['exercise', 'workout', 'run', 'walk', 'yoga', 'gym', 'training'];
  factors.exercise = exerciseKeywords.some(keyword => text.toLowerCase().includes(keyword));
  
  // Extract weather mentions
  const weatherKeywords = ['sunny', 'rainy', 'cloudy', 'cold', 'warm', 'hot', 'nice weather'];
  const weatherMatch = weatherKeywords.find(keyword => text.toLowerCase().includes(keyword));
  if (weatherMatch) {
    factors.weather = weatherMatch;
  }
  
  return factors;
}

// Main pattern recognition functions
export async function detectPositivePatterns(checkins: any[]): Promise<PositivePattern[]> {
  const patterns: PositivePattern[] = [];
  
  if (checkins.length < 5) return patterns;
  
  // Analyze activities that correlate with positive moods
  const activityMoodMap = new Map<string, { positive: number; total: number; avgMood: number }>();
  
  checkins.forEach(checkin => {
    const activities = extractActivities(checkin.reflection || checkin.thoughts || '');
    const moodScore = getMoodScore(checkin.mood);
    
    activities.forEach(activity => {
      if (!activityMoodMap.has(activity)) {
        activityMoodMap.set(activity, { positive: 0, total: 0, avgMood: 0 });
      }
      
      const stats = activityMoodMap.get(activity)!;
      stats.total++;
      stats.avgMood += moodScore;
      
      if (moodScore > 0.5) {
        stats.positive++;
      }
    });
  });
  
  // Find activities with high positive correlation
  activityMoodMap.forEach((stats, activity) => {
    if (stats.total >= 3) {
      const positiveRatio = stats.positive / stats.total;
      const avgMood = stats.avgMood / stats.total;
      
      if (positiveRatio > 0.6 || avgMood > 0.7) {
        patterns.push({
          id: `activity_${activity}`,
          type: 'activity',
          title: `${activity.charAt(0).toUpperCase() + activity.slice(1)} boosts your mood`,
          description: `You tend to feel better when you ${activity}. This activity appears ${Math.round(positiveRatio * 100)}% of the time in your positive check-ins.`,
          confidence: Math.min(positiveRatio * 0.8 + avgMood * 0.2, 1),
          dataPoints: stats.total,
          lastSeen: new Date().toISOString(),
          impact: positiveRatio > 0.8 ? 'high' : positiveRatio > 0.6 ? 'medium' : 'low',
          isHidden: false
        });
      }
    }
  });
  
  // Analyze time patterns
  const timeMoodMap = new Map<number, { moods: number[]; count: number }>();
  
  checkins.forEach(checkin => {
    const timeFactors = extractTimeFactors(checkin);
    const moodScore = getMoodScore(checkin.mood);
    
    if (!timeMoodMap.has(timeFactors.hour)) {
      timeMoodMap.set(timeFactors.hour, { moods: [], count: 0 });
    }
    
    const stats = timeMoodMap.get(timeFactors.hour)!;
    stats.moods.push(moodScore);
    stats.count++;
  });
  
  // Find optimal times
  timeMoodMap.forEach((stats, hour) => {
    if (stats.count >= 3) {
      const avgMood = stats.moods.reduce((a, b) => a + b, 0) / stats.moods.length;
      
      if (avgMood > 0.7) {
        const timeLabel = hour < 12 ? `${hour}am` : hour === 12 ? '12pm' : `${hour - 12}pm`;
        patterns.push({
          id: `time_${hour}`,
          type: 'time',
          title: `${timeLabel} is your peak time`,
          description: `You tend to feel your best around ${timeLabel}. Consider scheduling important activities during this window.`,
          confidence: Math.min(avgMood * 0.9, 1),
          dataPoints: stats.count,
          lastSeen: new Date().toISOString(),
          impact: avgMood > 0.8 ? 'high' : 'medium',
          isHidden: false
        });
      }
    }
  });
  
  return patterns;
}

export async function findGrowthPatterns(checkins: any[]): Promise<GrowthPattern[]> {
  const growthPatterns: GrowthPattern[] = [];
  
  if (checkins.length < 10) return growthPatterns;
  
  // Analyze emotional range expansion
  const recentMoods = checkins.slice(-10).map(c => getMoodScore(c.mood));
  const earlierMoods = checkins.slice(-20, -10).map(c => getMoodScore(c.mood));
  
  if (recentMoods.length >= 5 && earlierMoods.length >= 5) {
    const recentRange = Math.max(...recentMoods) - Math.min(...recentMoods);
    const earlierRange = Math.max(...earlierMoods) - Math.min(...earlierMoods);
    
    if (recentRange > earlierRange * 1.2) {
      growthPatterns.push({
        id: 'emotional_range_expansion',
        metric: 'emotional_range',
        title: 'Your emotional range is expanding',
        description: 'You\'re experiencing a wider range of emotions, which often indicates growing self-awareness and emotional intelligence.',
        progress: Math.min((recentRange / earlierRange - 1) * 100, 100),
        trend: 'improving',
        milestones: ['Started noticing more subtle emotions', 'Became more comfortable with emotional variety'],
        nextGoal: 'Continue embracing the full spectrum of your emotional experience'
      });
    }
  }
  
  // Analyze consistency improvements
  const consistencyStreak = calculateConsistencyStreak(checkins);
  if (consistencyStreak > 7) {
    growthPatterns.push({
      id: 'consistency_growth',
      metric: 'consistency',
      title: 'You\'re building a consistent practice',
      description: `You've maintained a ${consistencyStreak}-day check-in streak! This consistency is strengthening your self-reflection skills.`,
      progress: Math.min(consistencyStreak * 5, 100),
      trend: 'improving',
      milestones: [`${consistencyStreak} days of consistent check-ins`],
      nextGoal: 'Maintain this rhythm while being gentle with yourself'
    });
  }
  
  // Analyze resilience building
  const resilienceScore = calculateResilienceScore(checkins);
  if (resilienceScore > 0.7) {
    growthPatterns.push({
      id: 'resilience_building',
      metric: 'resilience',
      title: 'You\'re building emotional resilience',
      description: 'You\'re showing remarkable ability to bounce back from challenging emotions and maintain perspective.',
      progress: resilienceScore * 100,
      trend: 'improving',
      milestones: ['Recovery time between difficult emotions is decreasing', 'Maintaining perspective during challenges'],
      nextGoal: 'Continue practicing self-compassion during difficult times'
    });
  }
  
  return growthPatterns;
}

export async function correlateMoodFactors(checkins: any[]): Promise<MoodCorrelation[]> {
  const correlations: MoodCorrelation[] = [];
  
  if (checkins.length < 10) return correlations;
  
  // Analyze sleep correlation
  const sleepData = checkins
    .map(checkin => {
      const factors = extractMoodFactors(checkin.reflection || checkin.thoughts || '');
      return factors.sleep ? { sleep: factors.sleep, mood: getMoodScore(checkin.mood) } : null;
    })
    .filter(Boolean);
  
  if (sleepData.length >= 5) {
    const sleepHours = sleepData.map(d => d!.sleep);
    const moods = sleepData.map(d => d!.mood);
    const correlation = calculateCorrelation(sleepHours, moods);
    
    if (Math.abs(correlation) > 0.3) {
      correlations.push({
        factor: 'sleep',
        correlation,
        confidence: Math.abs(correlation) * 0.8,
        sampleSize: sleepData.length,
        description: correlation > 0 
          ? 'More sleep tends to correlate with better moods'
          : 'Less sleep tends to correlate with better moods'
      });
    }
  }
  
  // Analyze exercise correlation
  const exerciseData = checkins.map(checkin => {
    const factors = extractMoodFactors(checkin.reflection || checkin.thoughts || '');
    return {
      exercise: factors.exercise ? 1 : 0,
      mood: getMoodScore(checkin.mood)
    };
  });
  
  const exerciseHours = exerciseData.map(d => d.exercise);
  const exerciseMoods = exerciseData.map(d => d.mood);
  const exerciseCorrelation = calculateCorrelation(exerciseHours, exerciseMoods);
  
  if (Math.abs(exerciseCorrelation) > 0.2) {
    correlations.push({
      factor: 'exercise',
      correlation: exerciseCorrelation,
      confidence: Math.abs(exerciseCorrelation) * 0.7,
      sampleSize: exerciseData.length,
      description: exerciseCorrelation > 0
        ? 'Exercise tends to correlate with better moods'
        : 'Rest days tend to correlate with better moods'
    });
  }
  
  return correlations;
}

export async function getCyclicalPatterns(checkins: any[]): Promise<CyclicalPattern[]> {
  const patterns: CyclicalPattern[] = [];
  
  if (checkins.length < 14) return patterns;
  
  // Weekly patterns
  const weeklyMoodMap = new Map<number, { moods: number[]; count: number }>();
  
  checkins.forEach(checkin => {
    const timeFactors = extractTimeFactors(checkin);
    const moodScore = getMoodScore(checkin.mood);
    
    if (!weeklyMoodMap.has(timeFactors.dayOfWeek)) {
      weeklyMoodMap.set(timeFactors.dayOfWeek, { moods: [], count: 0 });
    }
    
    const stats = weeklyMoodMap.get(timeFactors.dayOfWeek)!;
    stats.moods.push(moodScore);
    stats.count++;
  });
  
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const weeklyAverages: { day: string; avgMood: number; count: number }[] = [];
  
  weeklyMoodMap.forEach((stats, dayOfWeek) => {
    if (stats.count >= 2) {
      const avgMood = stats.moods.reduce((a, b) => a + b, 0) / stats.moods.length;
      weeklyAverages.push({
        day: dayNames[dayOfWeek],
        avgMood,
        count: stats.count
      });
    }
  });
  
  if (weeklyAverages.length >= 3) {
    const sorted = weeklyAverages.sort((a, b) => b.avgMood - a.avgMood);
    const peakDays = sorted.slice(0, 2).map(d => d.day);
    const lowDays = sorted.slice(-2).map(d => d.day);
    
    patterns.push({
      type: 'weekly',
      title: 'Your weekly rhythm',
      description: `You tend to feel best on ${peakDays.join(' and ')}, and may need extra care on ${lowDays.join(' and ')}.`,
      peakDays,
      lowDays,
      suggestions: [
        'Schedule important activities on your peak days',
        'Plan self-care activities on your lower energy days',
        'Use your peak days for creative or challenging work'
      ]
    });
  }
  
  return patterns;
}

export async function celebrateProgress(checkins: any[]): Promise<ProgressCelebration[]> {
  const celebrations: ProgressCelebration[] = [];
  
  if (checkins.length === 0) return celebrations;
  
  // Streak celebrations
  const currentStreak = calculateConsistencyStreak(checkins);
  const streakMilestones = [7, 14, 30, 60, 100];
  
  const achievedMilestone = streakMilestones.find(milestone => currentStreak >= milestone);
  if (achievedMilestone) {
    const nextMilestone = streakMilestones.find(m => m > currentStreak) || achievedMilestone;
    celebrations.push({
      type: 'streak',
      title: `${achievedMilestone}-Day Streak!`,
      message: `You've been checking in consistently for ${achievedMilestone} days!`,
      achievement: `${achievedMilestone} days of mindful reflection`,
      nextTarget: `${nextMilestone} days`,
      celebrationEmoji: '🔥'
    });
  }
  
  // Growth celebrations
  const recentMoods = checkins.slice(-5).map(c => getMoodScore(c.mood));
  const avgRecentMood = recentMoods.reduce((a, b) => a + b, 0) / recentMoods.length;
  
  if (avgRecentMood > 0.7 && checkins.length >= 10) {
    celebrations.push({
      type: 'growth',
      title: 'Thriving Phase!',
      message: 'You\'re in a positive emotional space and showing great self-awareness.',
      achievement: 'Maintaining positive emotional state',
      nextTarget: 'Continue this momentum while staying grounded',
      celebrationEmoji: '🌟'
    });
  }
  
  // Consistency celebrations
  const totalCheckins = checkins.length;
  const consistencyMilestones = [10, 25, 50, 100, 200];
  
  const achievedConsistency = consistencyMilestones.find(milestone => totalCheckins >= milestone);
  if (achievedConsistency) {
    const nextMilestone = consistencyMilestones.find(m => m > totalCheckins) || achievedConsistency;
    celebrations.push({
      type: 'consistency',
      title: `${achievedConsistency} Check-ins!`,
      message: `You've completed ${achievedConsistency} mindful check-ins!`,
      achievement: `${achievedConsistency} moments of self-reflection`,
      nextTarget: `${nextMilestone} check-ins`,
      celebrationEmoji: '📝'
    });
  }
  
  return celebrations;
}

// Helper functions
function getMoodScore(mood: string): number {
  const moodScores: Record<string, number> = {
    'happy': 0.9, 'excited': 0.8, 'grateful': 0.8, 'calm': 0.7, 'content': 0.6,
    'okay': 0.5, 'neutral': 0.5, 'mixed': 0.4, 'tired': 0.3, 'sad': 0.2,
    'anxious': 0.2, 'stressed': 0.2, 'angry': 0.1, 'frustrated': 0.1, 'overwhelmed': 0.1
  };
  
  return moodScores[mood] || 0.5;
}

function calculateConsistencyStreak(checkins: any[]): number {
  if (checkins.length === 0) return 0;
  
  const sortedCheckins = [...checkins].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  let streak = 0;
  let currentDate = new Date();
  
  for (const checkin of sortedCheckins) {
    const checkinDate = new Date(checkin.date);
    const daysDiff = Math.floor((currentDate.getTime() - checkinDate.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysDiff === streak) {
      streak++;
    } else {
      break;
    }
  }
  
  return streak;
}

function calculateResilienceScore(checkins: any[]): number {
  if (checkins.length < 5) return 0;
  
  let resilienceScore = 0;
  let lowMoodCount = 0;
  
  for (let i = 1; i < checkins.length; i++) {
    const currentMood = getMoodScore(checkins[i].mood);
    const previousMood = getMoodScore(checkins[i - 1].mood);
    
    if (previousMood < 0.4) {
      lowMoodCount++;
      if (currentMood > previousMood + 0.3) {
        resilienceScore += 1;
      }
    }
  }
  
  return lowMoodCount > 0 ? resilienceScore / lowMoodCount : 0;
}

// Pattern visibility management
export async function hidePattern(patternId: string): Promise<void> {
  try {
    const hiddenPatterns = await AsyncStorage.getItem('@MirrorEngine:hiddenPatterns');
    const hidden = hiddenPatterns ? JSON.parse(hiddenPatterns) : [];
    
    if (!hidden.includes(patternId)) {
      hidden.push(patternId);
      await AsyncStorage.setItem('@MirrorEngine:hiddenPatterns', JSON.stringify(hidden));
    }
  } catch (error) {
    console.warn('Failed to hide pattern:', error);
  }
}

export async function showPattern(patternId: string): Promise<void> {
  try {
    const hiddenPatterns = await AsyncStorage.getItem('@MirrorEngine:hiddenPatterns');
    const hidden = hiddenPatterns ? JSON.parse(hiddenPatterns) : [];
    
    const updated = hidden.filter((id: string) => id !== patternId);
    await AsyncStorage.setItem('@MirrorEngine:hiddenPatterns', JSON.stringify(updated));
  } catch (error) {
    console.warn('Failed to show pattern:', error);
  }
}

export async function getHiddenPatterns(): Promise<string[]> {
  try {
    const hiddenPatterns = await AsyncStorage.getItem('@MirrorEngine:hiddenPatterns');
    return hiddenPatterns ? JSON.parse(hiddenPatterns) : [];
  } catch (error) {
    console.warn('Failed to get hidden patterns:', error);
    return [];
  }
}

// Main function to get all patterns
export async function getAllPatterns(checkins: any[]): Promise<{
  positivePatterns: PositivePattern[];
  growthPatterns: GrowthPattern[];
  correlations: MoodCorrelation[];
  cyclicalPatterns: CyclicalPattern[];
  celebrations: ProgressCelebration[];
}> {
  const hiddenPatterns = await getHiddenPatterns();
  
  const [positivePatterns, growthPatterns, correlations, cyclicalPatterns, celebrations] = await Promise.all([
    detectPositivePatterns(checkins),
    findGrowthPatterns(checkins),
    correlateMoodFactors(checkins),
    getCyclicalPatterns(checkins),
    celebrateProgress(checkins)
  ]);
  
  // Filter out hidden patterns
  const filteredPositivePatterns = positivePatterns.filter(pattern => !hiddenPatterns.includes(pattern.id));
  
  return {
    positivePatterns: filteredPositivePatterns,
    growthPatterns,
    correlations,
    cyclicalPatterns,
    celebrations
  };
} 