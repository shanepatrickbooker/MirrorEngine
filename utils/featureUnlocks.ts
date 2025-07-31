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
}

// Define progressive features for enhanced mental wellness tracking
export const PROGRESSIVE_FEATURES: Feature[] = [
  {
    id: 'pattern-view',
    name: 'Pattern View',
    description: 'Identify recurring themes in your emotional patterns',
    criteria: {
      minEntries: 5,
      minReflectionDepth: 40
    },
    settingKey: 'motifViewUnlocked'
  },
  {
    id: 'connection-insights',
    name: 'Connection Insights',
    description: 'Understand connections between your emotional experiences over time',
    criteria: {
      minEntries: 20,
      minConsistentDays: 7,
      minGrowthScore: 50
    },
    settingKey: 'resonanceModeUnlocked'
  },
  {
    id: 'advanced-analysis',
    name: 'Advanced Analysis',
    description: 'Access detailed pattern analysis and personalized growth insights',
    criteria: {
      minEntries: 50,
      minGrowthScore: 60,
      minReflectionDepth: 60
    },
    settingKey: 'deeperInsightsUnlocked'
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