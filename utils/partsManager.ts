import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Part {
  id: string;
  name: string;
  emoji: string;
  description?: string;
  createdAt: string;
  isDefault: boolean;
}

export const starterParts: Part[] = [
  {
    id: 'part_worrier',
    name: 'The Worrier',
    emoji: '😟',
    description: 'Thinks of what could go wrong',
    createdAt: new Date().toISOString(),
    isDefault: true,
  },
  {
    id: 'part_protector',
    name: 'The Protector',
    emoji: '🛡️',
    description: 'Keeps you safe',
    createdAt: new Date().toISOString(),
    isDefault: true,
  },
  {
    id: 'part_dreamer',
    name: 'The Dreamer',
    emoji: '✨',
    description: 'Imagines possibilities',
    createdAt: new Date().toISOString(),
    isDefault: true,
  },
  {
    id: 'part_critic',
    name: 'The Critic',
    emoji: '🔍',
    description: 'Points out flaws',
    createdAt: new Date().toISOString(),
    isDefault: true,
  },
  {
    id: 'part_child',
    name: 'The Child',
    emoji: '🧸',
    description: 'Playful and vulnerable',
    createdAt: new Date().toISOString(),
    isDefault: true,
  },
];

const PARTS_KEY = '@OWNLY:userParts';
const MAX_PARTS = 10;

export const initializeParts = async (): Promise<void> => {
  try {
    const existingParts = await getUserParts();
    if (existingParts.length === 0) {
      // Initialize with starter parts
      await AsyncStorage.setItem(PARTS_KEY, JSON.stringify(starterParts));
    }
  } catch (error) {
    console.error('Failed to initialize parts:', error);
  }
};

export const getUserParts = async (): Promise<Part[]> => {
  try {
    const data = await AsyncStorage.getItem(PARTS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Failed to get user parts:', error);
    return [];
  }
};

export const addCustomPart = async (part: Omit<Part, 'id' | 'createdAt' | 'isDefault'>): Promise<Part | null> => {
  try {
    const existingParts = await getUserParts();
    
    if (existingParts.length >= MAX_PARTS) {
      throw new Error('Maximum number of parts reached');
    }
    
    const newPart: Part = {
      ...part,
      id: `part_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString(),
      isDefault: false,
    };
    
    const updatedParts = [...existingParts, newPart];
    await AsyncStorage.setItem(PARTS_KEY, JSON.stringify(updatedParts));
    
    return newPart;
  } catch (error) {
    console.error('Failed to add custom part:', error);
    return null;
  }
};

export const updatePart = async (partId: string, updates: Partial<Part>): Promise<boolean> => {
  try {
    const existingParts = await getUserParts();
    const partIndex = existingParts.findIndex(p => p.id === partId);
    
    if (partIndex === -1) return false;
    
    // Don't allow updating default parts
    if (existingParts[partIndex].isDefault) return false;
    
    existingParts[partIndex] = { ...existingParts[partIndex], ...updates };
    await AsyncStorage.setItem(PARTS_KEY, JSON.stringify(existingParts));
    
    return true;
  } catch (error) {
    console.error('Failed to update part:', error);
    return false;
  }
};

export const deletePart = async (partId: string): Promise<boolean> => {
  try {
    const existingParts = await getUserParts();
    const part = existingParts.find(p => p.id === partId);
    
    if (!part || part.isDefault) return false; // Can't delete default parts
    
    const updatedParts = existingParts.filter(p => p.id !== partId);
    await AsyncStorage.setItem(PARTS_KEY, JSON.stringify(updatedParts));
    
    return true;
  } catch (error) {
    console.error('Failed to delete part:', error);
    return false;
  }
};

export const getPartById = async (partId: string): Promise<Part | null> => {
  try {
    const parts = await getUserParts();
    return parts.find(p => p.id === partId) || null;
  } catch (error) {
    console.error('Failed to get part by ID:', error);
    return null;
  }
};

export const getPartsStats = async (): Promise<{
  totalParts: number;
  customParts: number;
  defaultParts: number;
  mostUsedParts: Array<{ partId: string; count: number }>;
}> => {
  try {
    const parts = await getUserParts();
    const customParts = parts.filter(p => !p.isDefault).length;
    const defaultParts = parts.filter(p => p.isDefault).length;
    
    // Get usage stats from check-ins (this would need to be implemented separately)
    const mostUsedParts: Array<{ partId: string; count: number }> = [];
    
    return {
      totalParts: parts.length,
      customParts,
      defaultParts,
      mostUsedParts,
    };
  } catch (error) {
    console.error('Failed to get parts stats:', error);
    return {
      totalParts: 0,
      customParts: 0,
      defaultParts: 0,
      mostUsedParts: [],
    };
  }
};

export const shouldShowPartsFeature = async (): Promise<boolean> => {
  try {
    // Check if user has been using the app for 7+ days
    const checkinsRaw = await AsyncStorage.getItem('@OWNLY:checkins');
    const checkins = checkinsRaw ? JSON.parse(checkinsRaw) : [];
    
    if (checkins.length < 7) return false;
    
    // Check if user has been using the app for at least 7 days
    const firstCheckin = checkins[0];
    if (!firstCheckin) return false;
    
    const firstDate = new Date(firstCheckin.date);
    const now = new Date();
    const daysDiff = Math.floor((now.getTime() - firstDate.getTime()) / (1000 * 60 * 60 * 24));
    
    return daysDiff >= 7;
  } catch (error) {
    console.error('Failed to check if parts feature should be shown:', error);
    return false;
  }
};

export const clearAllParts = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(PARTS_KEY);
  } catch (error) {
    console.error('Failed to clear parts:', error);
  }
}; 