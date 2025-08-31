import AsyncStorage from '@react-native-async-storage/async-storage';
import { identifyGrowthPatterns as identifyGrowthPatternsFromAnalysis } from './patternAnalysis';

export interface TimeRiverSegment {
  id: string;
  startDate: string;
  endDate: string;
  emotionalRangeScore: number; // 1-10: Variety of moods
  flowRate: number; // 1-10: How quickly moods changed
  depthScore: number; // 1-10: Reflection length & quality
  dominantMood: string;
  moodColor: string;
  keyEvents: string[];
  checkinCount: number;
  averageReflectionLength: number;
  tributaries: string[]; // Major insights or breakthroughs
  pools: string[]; // Calm periods
  rapids: string[]; // Intense periods
}

export interface TimeRiverData {
  segments: TimeRiverSegment[];
  totalDistance: number; // Total emotional journey distance
  growthObserved: string[];
  riverWidth: number; // Overall emotional flexibility
  flowSpeed: number; // Overall rate of change
  currentPosition: number; // User's current position (0-100)
  insights: string[];
}

const MOOD_COLORS = {
  happy: '#FFD700', // Gold
  excited: '#FF6B6B', // Coral
  grateful: '#4ECDC4', // Teal
  calm: '#87CEEB', // Sky blue
  tired: '#DDA0DD', // Plum
  sad: '#6A5ACD', // Slate blue
  anxious: '#F0E68C', // Khaki
  stressed: '#FFA07A', // Light salmon
  angry: '#DC143C', // Crimson
  overwhelmed: '#8B4513', // Saddle brown
};

const MOOD_ENERGY = {
  happy: 8,
  excited: 9,
  grateful: 7,
  calm: 6,
  tired: 3,
  sad: 2,
  anxious: 4,
  stressed: 5,
  angry: 7,
  overwhelmed: 3,
};

export async function calculateTimeRiverData(): Promise<TimeRiverData> {
  try {
    const checkinsRaw = await AsyncStorage.getItem('checkins');
    const checkins = checkinsRaw ? JSON.parse(checkinsRaw) : [];
    
    if (checkins.length === 0) {
      return createEmptyRiverData();
    }

    // Sort checkins by date
    const sortedCheckins = checkins.sort((a: any, b: any) => 
      new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    // Group checkins into time segments (weekly)
    const segments = createTimeSegments(sortedCheckins);
    
    // Calculate river metrics
    const riverMetrics = calculateRiverMetrics(segments);
    
    // Generate insights
    const insights = generateRiverInsights(segments, riverMetrics);
    
    return {
      segments,
      totalDistance: calculateTotalDistance(segments),
      growthObserved: identifyGrowthPatterns(segments),
      riverWidth: calculateRiverWidth(segments),
      flowSpeed: calculateFlowSpeed(segments),
      currentPosition: 100, // Always at the end (present)
      insights,
    };
  } catch (error) {
    return createEmptyRiverData();
  }
}

function createTimeSegments(checkins: any[]): TimeRiverSegment[] {
  const segments: TimeRiverSegment[] = [];
  const segmentDuration = 7 * 24 * 60 * 60 * 1000; // 7 days in milliseconds
  
  if (checkins.length === 0) return segments;

  const firstDate = new Date(checkins[0].date);
  const lastDate = new Date(checkins[checkins.length - 1].date);
  
  let currentSegmentStart = new Date(firstDate);
  currentSegmentStart.setHours(0, 0, 0, 0);
  
  while (currentSegmentStart <= lastDate) {
    const segmentEnd = new Date(currentSegmentStart.getTime() + segmentDuration);
    
    // Find checkins in this time segment
    const segmentCheckins = checkins.filter((checkin: any) => {
      const checkinDate = new Date(checkin.date);
      return checkinDate >= currentSegmentStart && checkinDate < segmentEnd;
    });
    
    if (segmentCheckins.length > 0) {
      const segment = calculateSegmentMetrics(segmentCheckins, currentSegmentStart, segmentEnd);
      segments.push(segment);
    }
    
    currentSegmentStart = new Date(segmentEnd);
  }
  
  return segments;
}

function calculateSegmentMetrics(
  checkins: any[], 
  startDate: Date, 
  endDate: Date
): TimeRiverSegment {
  // Calculate emotional range (variety of moods)
  const uniqueMoods = new Set(checkins.map((c: any) => c.mood));
  const emotionalRangeScore = Math.min(10, uniqueMoods.size * 2);
  
  // Calculate flow rate (how quickly moods changed)
  let moodChanges = 0;
  for (let i = 1; i < checkins.length; i++) {
    if (checkins[i].mood !== checkins[i - 1].mood) {
      moodChanges++;
    }
  }
  const flowRate = Math.min(10, Math.max(1, moodChanges / Math.max(1, checkins.length - 1) * 10));
  
  // Calculate depth score (reflection quality)
  const totalReflectionLength = checkins.reduce((sum: number, c: any) => {
    const reflection = `${c.reflection || ''} ${c.thoughts || ''}`;
    return sum + reflection.length;
  }, 0);
  const averageReflectionLength = totalReflectionLength / checkins.length;
  const depthScore = Math.min(10, Math.max(1, averageReflectionLength / 50));
  
  // Determine dominant mood
  const moodCounts: Record<string, number> = {};
  checkins.forEach((c: any) => {
    moodCounts[c.mood] = (moodCounts[c.mood] || 0) + 1;
  });
  const dominantMood = Object.entries(moodCounts).reduce((a, b) => 
    moodCounts[a[0]] > moodCounts[b[0]] ? a : b
  )[0];
  
  // Identify key events
  const keyEvents = identifyKeyEvents(checkins);
  
  // Identify tributaries (insights)
  const tributaries = identifyTributaries(checkins);
  
  // Identify pools (calm periods)
  const pools = identifyPools(checkins);
  
  // Identify rapids (intense periods)
  const rapids = identifyRapids(checkins);
  
  return {
    id: `segment_${startDate.getTime()}`,
    startDate: startDate.toISOString(),
    endDate: endDate.toISOString(),
    emotionalRangeScore,
    flowRate,
    depthScore,
    dominantMood,
    moodColor: MOOD_COLORS[dominantMood as keyof typeof MOOD_COLORS] || '#E0E0E0',
    keyEvents,
    checkinCount: checkins.length,
    averageReflectionLength,
    tributaries,
    pools,
    rapids,
  };
}

function identifyKeyEvents(checkins: any[]): string[] {
  const events: string[] = [];
  
  // First check-in
  if (checkins.length > 0) {
    events.push('Journey began');
  }
  
  // Longest reflection
  const longestReflection = checkins.reduce((longest: any, current: any) => {
    const currentLength = `${current.reflection || ''} ${current.thoughts || ''}`.length;
    const longestLength = `${longest.reflection || ''} ${longest.thoughts || ''}`.length;
    return currentLength > longestLength ? current : longest;
  });
  
  if (longestReflection && `${longestReflection.reflection || ''} ${longestReflection.thoughts || ''}`.length > 100) {
    events.push('Deep reflection moment');
  }
  
  // Mood breakthroughs (significant mood shifts)
  for (let i = 1; i < checkins.length; i++) {
    const prevEnergy = MOOD_ENERGY[checkins[i - 1].mood as keyof typeof MOOD_ENERGY] || 5;
    const currentEnergy = MOOD_ENERGY[checkins[i].mood as keyof typeof MOOD_ENERGY] || 5;
    
    if (Math.abs(currentEnergy - prevEnergy) >= 3) {
      events.push('Emotional breakthrough');
      break;
    }
  }
  
  return events;
}

function identifyTributaries(checkins: any[]): string[] {
  const tributaries: string[] = [];
  
  // Look for insights in reflections
  checkins.forEach((checkin: any) => {
    const reflection = `${checkin.reflection || ''} ${checkin.thoughts || ''}`.toLowerCase();
    
    if (reflection.includes('realized') || reflection.includes('discovered') || 
        reflection.includes('learned') || reflection.includes('understood')) {
      tributaries.push('Personal insight');
    }
    
    if (reflection.includes('pattern') || reflection.includes('always') || 
        reflection.includes('usually') || reflection.includes('tend to')) {
      tributaries.push('Pattern recognition');
    }
  });
  
  return [...new Set(tributaries)]; // Remove duplicates
}

function identifyPools(checkins: any[]): string[] {
  const pools: string[] = [];
  
  // Look for calm periods (3+ consecutive calm/grateful moods)
  let calmStreak = 0;
  checkins.forEach((checkin: any) => {
    if (['calm', 'grateful', 'happy'].includes(checkin.mood)) {
      calmStreak++;
      if (calmStreak >= 3) {
        pools.push('Calm reflection pool');
      }
    } else {
      calmStreak = 0;
    }
  });
  
  return [...new Set(pools)];
}

function identifyRapids(checkins: any[]): string[] {
  const rapids: string[] = [];
  
  // Look for intense periods (rapid mood changes or high-energy moods)
  let moodChanges = 0;
  let highEnergyCount = 0;
  
  for (let i = 1; i < checkins.length; i++) {
    if (checkins[i].mood !== checkins[i - 1].mood) {
      moodChanges++;
    }
    
    const energy = MOOD_ENERGY[checkins[i].mood as keyof typeof MOOD_ENERGY] || 5;
    if (energy >= 7) {
      highEnergyCount++;
    }
  }
  
  if (moodChanges >= checkins.length * 0.5) {
    rapids.push('Rapid emotional flow');
  }
  
  if (highEnergyCount >= checkins.length * 0.3) {
    rapids.push('High energy period');
  }
  
  return [...new Set(rapids)];
}

function calculateRiverMetrics(segments: TimeRiverSegment[]) {
  const totalSegments = segments.length;
  const totalCheckins = segments.reduce((sum, seg) => sum + seg.checkinCount, 0);
  const averageDepth = segments.reduce((sum, seg) => sum + seg.depthScore, 0) / totalSegments;
  const averageFlow = segments.reduce((sum, seg) => sum + seg.flowRate, 0) / totalSegments;
  
  return {
    totalSegments,
    totalCheckins,
    averageDepth,
    averageFlow,
  };
}

function calculateTotalDistance(segments: TimeRiverSegment[]): number {
  return segments.reduce((distance, segment) => {
    return distance + (segment.emotionalRangeScore + segment.depthScore + segment.flowRate) / 3;
  }, 0);
}

function calculateRiverWidth(segments: TimeRiverSegment[]): number {
  const averageRange = segments.reduce((sum, seg) => sum + seg.emotionalRangeScore, 0) / segments.length;
  return Math.min(100, averageRange * 10);
}

function calculateFlowSpeed(segments: TimeRiverSegment[]): number {
  const averageFlow = segments.reduce((sum, seg) => sum + seg.flowRate, 0) / segments.length;
  return Math.min(100, averageFlow * 10);
}

function identifyGrowthPatterns(segments: TimeRiverSegment[]): string[] {
  return identifyGrowthPatternsFromAnalysis(segments);
}

function generateRiverInsights(segments: TimeRiverSegment[], metrics: any): string[] {
  const insights: string[] = [];
  
  if (segments.length === 0) return insights;
  
  // River width insights
  const averageRange = segments.reduce((sum, seg) => sum + seg.emotionalRangeScore, 0) / segments.length;
  if (averageRange >= 7) {
    insights.push('Your river flows with emotional diversity');
  } else if (averageRange <= 3) {
    insights.push('Your river runs deep in familiar channels');
  }
  
  // Flow speed insights
  const averageFlow = segments.reduce((sum, seg) => sum + seg.flowRate, 0) / segments.length;
  if (averageFlow >= 7) {
    insights.push('Your emotions flow with dynamic energy');
  } else if (averageFlow <= 3) {
    insights.push('Your river moves with steady calm');
  }
  
  // Depth insights
  const averageDepth = segments.reduce((sum, seg) => sum + seg.depthScore, 0) / segments.length;
  if (averageDepth >= 7) {
    insights.push('Your reflections reach deep waters');
  }
  
  // Journey insights
  if (segments.length >= 4) {
    insights.push(`You've traveled ${Math.round(metrics.totalDistance)} emotional miles`);
  }
  
  return insights;
}

function createEmptyRiverData(): TimeRiverData {
  return {
    segments: [],
    totalDistance: 0,
    growthObserved: [],
    riverWidth: 0,
    flowSpeed: 0,
    currentPosition: 0,
    insights: ['Your river journey begins with your first check-in'],
  };
} 