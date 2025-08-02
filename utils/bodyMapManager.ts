import AsyncStorage from '@react-native-async-storage/async-storage';

export interface BodyMap {
  entryId: string;
  timestamp: string;
  zones: Array<{
    area: 'head' | 'neck' | 'shoulders' | 'chest' | 'stomach' | 'back' | 'arms' | 'legs';
    sensation: 'activated' | 'heavy' | 'moving' | 'quiet';
  }>;
}

const BODY_MAPS_KEY = '@OWNLY:bodyMaps';
const MAX_ENTRIES = 1000;

export const saveBodyMap = async (bodyMap: BodyMap): Promise<void> => {
  try {
    const existingMaps = await getBodyMaps();
    
    // Add new body map
    const updatedMaps = [...existingMaps, bodyMap];
    
    // Keep only the most recent entries
    if (updatedMaps.length > MAX_ENTRIES) {
      updatedMaps.splice(0, updatedMaps.length - MAX_ENTRIES);
    }
    
    await AsyncStorage.setItem(BODY_MAPS_KEY, JSON.stringify(updatedMaps));
  } catch (error) {
    console.error('Failed to save body map:', error);
    // Don't throw error to avoid crashing the app
  }
};

export const getBodyMaps = async (): Promise<BodyMap[]> => {
  try {
    const data = await AsyncStorage.getItem(BODY_MAPS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Failed to get body maps:', error);
    return [];
  }
};

export const getBodyMapByEntryId = async (entryId: string): Promise<BodyMap | null> => {
  try {
    const bodyMaps = await getBodyMaps();
    return bodyMaps.find(map => map.entryId === entryId) || null;
  } catch (error) {
    console.error('Failed to get body map by entry ID:', error);
    return null;
  }
};

export const deleteBodyMap = async (entryId: string): Promise<void> => {
  try {
    const existingMaps = await getBodyMaps();
    const updatedMaps = existingMaps.filter(map => map.entryId !== entryId);
    await AsyncStorage.setItem(BODY_MAPS_KEY, JSON.stringify(updatedMaps));
  } catch (error) {
    console.error('Failed to delete body map:', error);
  }
};

export const getBodyMapStats = async (): Promise<{
  totalMaps: number;
  mostCommonZones: Array<{ zone: string; count: number }>;
  mostCommonSensations: Array<{ sensation: string; count: number }>;
}> => {
  try {
    const bodyMaps = await getBodyMaps();
    
    const zoneCounts: Record<string, number> = {};
    const sensationCounts: Record<string, number> = {};
    
    bodyMaps.forEach(map => {
      map.zones.forEach(zone => {
        zoneCounts[zone.area] = (zoneCounts[zone.area] || 0) + 1;
        sensationCounts[zone.sensation] = (sensationCounts[zone.sensation] || 0) + 1;
      });
    });
    
    const mostCommonZones = Object.entries(zoneCounts)
      .map(([zone, count]) => ({ zone, count }))
      .sort((a, b) => b.count - a.count);
    
    const mostCommonSensations = Object.entries(sensationCounts)
      .map(([sensation, count]) => ({ sensation, count }))
      .sort((a, b) => b.count - a.count);
    
    return {
      totalMaps: bodyMaps.length,
      mostCommonZones,
      mostCommonSensations,
    };
  } catch (error) {
    console.error('Failed to get body map stats:', error);
    return {
      totalMaps: 0,
      mostCommonZones: [],
      mostCommonSensations: [],
    };
  }
};

export const getRecentBodyMaps = async (limit: number = 10): Promise<BodyMap[]> => {
  try {
    const bodyMaps = await getBodyMaps();
    return bodyMaps
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, limit);
  } catch (error) {
    console.error('Failed to get recent body maps:', error);
    return [];
  }
};

export const clearAllBodyMaps = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(BODY_MAPS_KEY);
  } catch (error) {
    console.error('Failed to clear body maps:', error);
  }
}; 