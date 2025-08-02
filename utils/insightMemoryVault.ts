import AsyncStorage from '@react-native-async-storage/async-storage';

export interface StarredInsight {
  id: string;
  date: string;
  insight: string;
  emotion: string;
  context: string;
  userNote?: string;
  source: 'insight_engine' | 'journal_entry' | 'quarterly_review';
  sourceId?: string;
  category?: string; // Add category field for meaningful insight organization
}

const STARRED_INSIGHTS_KEY = '@MirrorEngine:starredInsights';

export async function saveStarredInsight(insight: Omit<StarredInsight, 'id'>): Promise<void> {
  try {
    const existingInsights = await getStarredInsights();
    const newInsight: StarredInsight = {
      ...insight,
      id: `insight_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    };
    
    existingInsights.push(newInsight);
    await AsyncStorage.setItem(STARRED_INSIGHTS_KEY, JSON.stringify(existingInsights));
  } catch (error) {
    console.error('Error saving starred insight:', error);
    throw new Error('Failed to save insight to memory vault');
  }
}

export async function getStarredInsights(): Promise<StarredInsight[]> {
  try {
    const insights = await AsyncStorage.getItem(STARRED_INSIGHTS_KEY);
    return insights ? JSON.parse(insights) : [];
  } catch (error) {
    console.error('Error getting starred insights:', error);
    return [];
  }
}

export async function removeStarredInsight(insightId: string): Promise<void> {
  try {
    const existingInsights = await getStarredInsights();
    const filteredInsights = existingInsights.filter(insight => insight.id !== insightId);
    await AsyncStorage.setItem(STARRED_INSIGHTS_KEY, JSON.stringify(filteredInsights));
  } catch (error) {
    console.error('Error removing starred insight:', error);
    throw new Error('Failed to remove insight from memory vault');
  }
}

export async function updateStarredInsight(insightId: string, updates: Partial<StarredInsight>): Promise<void> {
  try {
    const existingInsights = await getStarredInsights();
    const updatedInsights = existingInsights.map(insight => 
      insight.id === insightId ? { ...insight, ...updates } : insight
    );
    await AsyncStorage.setItem(STARRED_INSIGHTS_KEY, JSON.stringify(updatedInsights));
  } catch (error) {
    console.error('Error updating starred insight:', error);
    throw new Error('Failed to update insight in memory vault');
  }
}

export async function searchStarredInsights(query: string): Promise<StarredInsight[]> {
  try {
    const allInsights = await getStarredInsights();
    const lowerQuery = query.toLowerCase();
    
    return allInsights.filter(insight => 
      insight.insight.toLowerCase().includes(lowerQuery) ||
      insight.context.toLowerCase().includes(lowerQuery) ||
      insight.userNote?.toLowerCase().includes(lowerQuery) ||
      insight.emotion.toLowerCase().includes(lowerQuery)
    );
  } catch (error) {
    console.error('Error searching starred insights:', error);
    return [];
  }
}

export async function getInsightsByEmotion(emotion: string): Promise<StarredInsight[]> {
  try {
    const allInsights = await getStarredInsights();
    return allInsights.filter(insight => insight.emotion === emotion);
  } catch (error) {
    console.error('Error getting insights by emotion:', error);
    return [];
  }
}

export async function getInsightsByDateRange(startDate: string, endDate: string): Promise<StarredInsight[]> {
  try {
    const allInsights = await getStarredInsights();
    return allInsights.filter(insight => {
      const insightDate = new Date(insight.date);
      const start = new Date(startDate);
      const end = new Date(endDate);
      return insightDate >= start && insightDate <= end;
    });
  } catch (error) {
    console.error('Error getting insights by date range:', error);
    return [];
  }
} 