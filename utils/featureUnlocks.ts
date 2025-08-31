import AsyncStorage from '@react-native-async-storage/async-storage';
import { getSettings, updateSettings } from './settingsManager';

const CHECKINS_KEY = 'checkins';

interface UnlockCriteria {
  minEntries?: number;
  minReflectionDepth?: number;
  minConsistentDays?: number;
  minGrowthScore?: number;
}

interface Feature {
  id: string;
  name: string;
  description: string;
  criteria: UnlockCriteria;
  settingKey: 'motifViewUnlocked' | 'resonanceModeUnlocked' | 'deeperInsightsUnlocked';
  unlockExplanation: {
    title: string;
    content: string;
    icon: string;
    tips: string[];
  };
}

// Define progressive features for enhanced mental wellness tracking
export const PROGRESSIVE_FEATURES: Feature[] = [
  {
    id: 'pattern-view',
    name: 'Pattern View',
    description: 'Identify recurring themes in your emotional patterns',
    criteria: {
      minEntries: 2,
      minReflectionDepth: 20
    },
    settingKey: 'motifViewUnlocked',
    unlockExplanation: {
      title: 'Pattern View Unlocked!',
      content: 'You\'ve been reflecting deeply enough to see patterns emerging in your emotional landscape. This feature helps you identify recurring themes and understand how your emotions connect over time.',
      icon: '🔍',
      tips: [
        'Look for themes that appear across multiple check-ins',
        'Notice how patterns change as you grow',
        'Remember: patterns are insights, not judgments'
      ]
    }
  },
  {
    id: 'connection-insights',
    name: 'Connection Insights',
    description: 'Understand connections between your emotional experiences over time',
    criteria: {
      minEntries: 5,
      minConsistentDays: 3,
      minGrowthScore: 30
    },
    settingKey: 'resonanceModeUnlocked',
    unlockExplanation: {
      title: 'Connection Insights Available!',
      content: 'Your consistent practice has revealed deeper connections in your emotional world. This feature helps you understand how different experiences and emotions relate to each other.',
      icon: '🌐',
      tips: [
        'Explore how past experiences influence present feelings',
        'Notice the web of connections in your emotional landscape',
        'Trust your growing self-awareness'
      ]
    }
  },
  {
    id: 'advanced-analysis',
    name: 'Advanced Analysis',
    description: 'Access detailed pattern analysis and personalized growth insights',
    criteria: {
      minEntries: 10,
      minGrowthScore: 40,
      minReflectionDepth: 30
    },
    settingKey: 'deeperInsightsUnlocked',
    unlockExplanation: {
      title: 'Advanced Analysis Unlocked!',
      content: 'Your dedicated practice has created a rich foundation for deeper understanding. This feature provides personalized insights based on your unique emotional patterns and growth journey.',
      icon: '🧠',
      tips: [
        'These insights are tailored specifically to your journey',
        'The more you practice, the more personalized they become',
        'Celebrate your commitment to self-understanding'
      ]
    }
  }
];

export async function checkFeatureUnlocks(): Promise<string[]> {
  const settings = await getSettings();
  const checkinsRaw = await AsyncStorage.getItem(CHECKINS_KEY);
  const checkins = checkinsRaw ? JSON.parse(checkinsRaw) : [];
  
  const newlyUnlocked: string[] = [];
  
  for (const feature of PROGRESSIVE_FEATURES) {
    // Skip if already unlocked
    if (settings[feature.settingKey]) continue;
    
    // Check criteria
    const meetsEntries = !feature.criteria.minEntries || 
                        checkins.length >= feature.criteria.minEntries;
    
    const meetsDepth = !feature.criteria.minReflectionDepth || 
                      await checkReflectionDepth(checkins) >= feature.criteria.minReflectionDepth;
    
    const meetsConsistency = !feature.criteria.minConsistentDays || 
                            await checkConsistentDays(checkins) >= feature.criteria.minConsistentDays;
    
    const meetsGrowth = !feature.criteria.minGrowthScore || 
                       await checkGrowthScore() >= feature.criteria.minGrowthScore;
    
    if (meetsEntries && meetsDepth && meetsConsistency && meetsGrowth) {
      // Unlock the feature
      await updateSettings({ [feature.settingKey]: true });
      newlyUnlocked.push(feature.name);
    }
  }
  
  return newlyUnlocked;
}

async function checkReflectionDepth(checkins: any[]): Promise<number> {
  if (checkins.length === 0) return 0;
  
  const totalLength = checkins.reduce((sum, c) => {
    const text = `${c.reflection || ''} ${c.thoughts || ''}`;
    return sum + text.length;
  }, 0);
  
  const avgLength = totalLength / checkins.length;
  
  // Convert to score (0-100)
  return Math.min(100, Math.round(avgLength / 2));
}

async function checkConsistentDays(checkins: any[]): Promise<number> {
  if (checkins.length < 2) return 0;
  
  const sorted = [...checkins].sort((a, b) => 
    new Date(a.date).getTime() - new Date(b.date).getTime()
  );
  
  let maxConsecutive = 1;
  let currentConsecutive = 1;
  
  for (let i = 1; i < sorted.length; i++) {
    const prevDate = new Date(sorted[i-1].date);
    const currDate = new Date(sorted[i].date);
    
    prevDate.setHours(0, 0, 0, 0);
    currDate.setHours(0, 0, 0, 0);
    
    const daysDiff = Math.floor((currDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysDiff === 1) {
      currentConsecutive++;
      maxConsecutive = Math.max(maxConsecutive, currentConsecutive);
    } else if (daysDiff > 1) {
      currentConsecutive = 1;
    }
  }
  
  return maxConsecutive;
}

async function checkGrowthScore(): Promise<number> {
  // Get from growth metrics if available
  const metricsRaw = await AsyncStorage.getItem('growthMetrics');
  if (!metricsRaw) return 0;
  
  const metrics = JSON.parse(metricsRaw);
  const scores = [
    metrics.emotionalHonestyScore || 0,
    metrics.vocabularyDiversity || 0,
    metrics.patternRecognitionScore || 0,
    metrics.reflectionDepthScore || 0,
    metrics.moodStabilityScore || 0,
    metrics.themeAwarenessScore || 0
  ];
  
  return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
}

export function getUnlockProgress(feature: Feature, stats: {
  totalEntries: number;
  reflectionDepth: number;
  consistentDays: number;
  growthScore: number;
}): number {
  let progress = 0;
  let criteriaCount = 0;
  
  if (feature.criteria.minEntries) {
    criteriaCount++;
    progress += Math.min(100, (stats.totalEntries / feature.criteria.minEntries) * 100);
  }
  
  if (feature.criteria.minReflectionDepth) {
    criteriaCount++;
    progress += Math.min(100, (stats.reflectionDepth / feature.criteria.minReflectionDepth) * 100);
  }
  
  if (feature.criteria.minConsistentDays) {
    criteriaCount++;
    progress += Math.min(100, (stats.consistentDays / feature.criteria.minConsistentDays) * 100);
  }
  
  if (feature.criteria.minGrowthScore) {
    criteriaCount++;
    progress += Math.min(100, (stats.growthScore / feature.criteria.minGrowthScore) * 100);
  }
  
  return criteriaCount > 0 ? Math.round(progress / criteriaCount) : 0;
}

export function getFeatureUnlockExplanation(featureId: string): {
  title: string;
  content: string;
  icon: string;
  tips: string[];
} | null {
  const feature = PROGRESSIVE_FEATURES.find(f => f.id === featureId);
  return feature ? feature.unlockExplanation : null;
}