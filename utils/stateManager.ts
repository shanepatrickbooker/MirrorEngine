import AsyncStorage from '@react-native-async-storage/async-storage';
import { useState, useEffect, useCallback } from 'react';

// ============================================================================
// TYPES AND INTERFACES
// ============================================================================

export interface UserProfile {
  id: string;
  name?: string;
  email?: string;
  createdAt: string;
  lastActive: string;
  preferences: {
    checkinPreference: 'quick' | 'full' | null;
    restMode: boolean;
    enhancedAIMode: boolean;
    notifications: boolean;
    privacyLevel: 'private' | 'shared' | 'public';
  };
  stats: {
    totalCheckins: number;
    currentStreak: number;
    longestStreak: number;
    firstCheckinDate?: string;
    lastCheckinDate?: string;
  };
  onboarding: {
    completed: boolean;
    currentStep: number;
    completedSteps: string[];
  };
}

export interface CurrentCheckin {
  id?: string;
  mood?: string;
  reflection?: string;
  thoughts?: string;
  date?: string;
  isPrivate?: boolean;
  partId?: string;
  bodyMap?: Record<string, string>;
  voiceId?: string;
  audioPath?: string;
  transcribedText?: string;
  isComplete: boolean;
  isSaving: boolean;
}

export interface InsightCache {
  lastGenerated: string;
  checkinInsights: Record<string, any>;
  weeklyInsights: Record<string, any>;
  recommendations: Record<string, any>;
  patterns: Record<string, any>;
  prompts: {
    history: Array<{
      promptId: string;
      shownAt: string;
      response?: string;
    }>;
    lastGenerated: string;
  };
}

export interface FeatureRequirement {
  type: 'checkins' | 'streak' | 'days' | 'onboarding' | 'manual';
  value: number;
  description: string;
}

export interface FeatureInfo {
  id: string;
  name: string;
  description: string;
  icon?: string;
  requirement: FeatureRequirement;
  unlocked: boolean;
  unlockedAt?: string;
  progress: {
    current: number;
    required: number;
    percentage: number;
  };
}

export interface FeatureFlags {
  restMode: boolean;
  enhancedAI: boolean;
  voiceRecording: boolean;
  bodyMapping: boolean;
  partsWork: boolean;
  quarterlyReviews: boolean;
  insights: boolean;
  recommendations: boolean;
  streakTracking: boolean;
  onboarding: boolean;
  // Feature tracking
  features: Record<string, FeatureInfo>;
  lastUnlockCheck: string;
}

export interface AppState {
  userProfile: UserProfile;
  currentCheckin: CurrentCheckin;
  insightsCache: InsightCache;
  featureFlags: FeatureFlags;
  isLoading: boolean;
  error: string | null;
  lastSync: string;
}

// ============================================================================
// STORAGE KEYS
// ============================================================================

const STORAGE_KEYS = {
  USER_PROFILE: '@MirrorEngine:userProfile',
  CURRENT_CHECKIN: '@MirrorEngine:currentCheckin',
  INSIGHTS_CACHE: '@MirrorEngine:insightsCache',
  FEATURE_FLAGS: '@MirrorEngine:featureFlags',
  APP_STATE: '@MirrorEngine:appState',
} as const;

// ============================================================================
// DEFAULT VALUES
// ============================================================================

const DEFAULT_USER_PROFILE: UserProfile = {
  id: '',
  createdAt: new Date().toISOString(),
  lastActive: new Date().toISOString(),
  preferences: {
    checkinPreference: null,
    restMode: false,
    enhancedAIMode: false,
    notifications: true,
    privacyLevel: 'private',
  },
  stats: {
    totalCheckins: 0,
    currentStreak: 0,
    longestStreak: 0,
  },
  onboarding: {
    completed: false,
    currentStep: 0,
    completedSteps: [],
  },
};

const DEFAULT_CURRENT_CHECKIN: CurrentCheckin = {
  isComplete: false,
  isSaving: false,
};

const DEFAULT_INSIGHTS_CACHE: InsightCache = {
  lastGenerated: '',
  checkinInsights: {},
  weeklyInsights: {},
  recommendations: {},
  patterns: {},
  prompts: {
    history: [],
    lastGenerated: '',
  },
};

// ============================================================================
// FEATURE REQUIREMENTS
// ============================================================================

const FEATURE_REQUIREMENTS: Record<string, FeatureInfo> = {
  enhancedAI: {
    id: 'enhancedAI',
    name: 'Enhanced AI',
    description: 'Advanced AI-powered insights and recommendations',
    icon: '🤖',
    requirement: {
      type: 'checkins',
      value: 10,
      description: 'Complete 10 check-ins to unlock enhanced AI features'
    },
    unlocked: false,
    progress: { current: 0, required: 10, percentage: 0 }
  },
  bodyMapping: {
    id: 'bodyMapping',
    name: 'Body Mapping',
    description: 'Track physical sensations and body awareness',
    icon: '🗺️',
    requirement: {
      type: 'checkins',
      value: 3,
      description: 'Complete 3 check-ins to unlock body mapping'
    },
    unlocked: false,
    progress: { current: 0, required: 3, percentage: 0 }
  },
  partsWork: {
    id: 'partsWork',
    name: 'Parts Work',
    description: 'Work with internal parts and subpersonalities',
    icon: '🧩',
    requirement: {
      type: 'checkins',
      value: 7,
      description: 'Complete 7 check-ins to unlock parts work'
    },
    unlocked: false,
    progress: { current: 0, required: 7, percentage: 0 }
  },
  voiceRecording: {
    id: 'voiceRecording',
    name: 'Voice Recording',
    description: 'Record and transcribe voice check-ins',
    icon: '🎤',
    requirement: {
      type: 'checkins',
      value: 5,
      description: 'Complete 5 check-ins to unlock voice recording'
    },
    unlocked: false,
    progress: { current: 0, required: 5, percentage: 0 }
  },
  quarterlyReviews: {
    id: 'quarterlyReviews',
    name: 'Quarterly Reviews',
    description: 'Deep dive into your journey every 3 months',
    icon: '📊',
    requirement: {
      type: 'days',
      value: 30,
      description: 'Use the app for 30 days to unlock quarterly reviews'
    },
    unlocked: false,
    progress: { current: 0, required: 30, percentage: 0 }
  },
  insights: {
    id: 'insights',
    name: 'AI Insights',
    description: 'Personalized insights based on your patterns',
    icon: '💡',
    requirement: {
      type: 'checkins',
      value: 5,
      description: 'Complete 5 check-ins to unlock AI insights'
    },
    unlocked: false,
    progress: { current: 0, required: 5, percentage: 0 }
  },
  recommendations: {
    id: 'recommendations',
    name: 'Smart Recommendations',
    description: 'AI-powered recommendations for your journey',
    icon: '🎯',
    requirement: {
      type: 'checkins',
      value: 8,
      description: 'Complete 8 check-ins to unlock smart recommendations'
    },
    unlocked: false,
    progress: { current: 0, required: 8, percentage: 0 }
  },
  restMode: {
    id: 'restMode',
    name: 'Rest Mode',
    description: 'Gentle check-ins for when you need a break',
    icon: '😴',
    requirement: {
      type: 'streak',
      value: 5,
      description: 'Maintain a 5-day streak to unlock rest mode'
    },
    unlocked: false,
    progress: { current: 0, required: 5, percentage: 0 }
  }
};

const DEFAULT_FEATURE_FLAGS: FeatureFlags = {
  restMode: false,
  enhancedAI: false,
  voiceRecording: false,
  bodyMapping: false,
  partsWork: false,
  quarterlyReviews: false,
  insights: false,
  recommendations: false,
  streakTracking: true,
  onboarding: true,
  features: FEATURE_REQUIREMENTS,
  lastUnlockCheck: new Date().toISOString(),
};

// ============================================================================
// STATE MANAGER CLASS
// ============================================================================

class StateManager {
  private static instance: StateManager;
  private state: AppState;
  private listeners: Set<(state: AppState) => void>;
  private isInitialized: boolean = false;

  private constructor() {
    this.state = {
      userProfile: DEFAULT_USER_PROFILE,
      currentCheckin: DEFAULT_CURRENT_CHECKIN,
      insightsCache: DEFAULT_INSIGHTS_CACHE,
      featureFlags: DEFAULT_FEATURE_FLAGS,
      isLoading: true,
      error: null,
      lastSync: new Date().toISOString(),
    };
    this.listeners = new Set();
  }

  public static getInstance(): StateManager {
    if (!StateManager.instance) {
      StateManager.instance = new StateManager();
    }
    return StateManager.instance;
  }

  // ============================================================================
  // INITIALIZATION
  // ============================================================================

  public async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      this.state.isLoading = true;
      this.notifyListeners();

      // Load state from AsyncStorage
      await this.loadStateFromStorage();
      
      // Initialize user profile if not exists
      if (!this.state.userProfile.id) {
        await this.initializeUserProfile();
      }

      // Update last active
      await this.updateUserProfile({
        lastActive: new Date().toISOString(),
      });

      // Update feature progress
      await this.updateFeatureProgress();

      this.state.isLoading = false;
      this.state.lastSync = new Date().toISOString();
      this.notifyListeners();
      this.isInitialized = true;

    } catch (error) {
      this.state.error = `Failed to initialize state: ${error}`;
      this.state.isLoading = false;
      this.notifyListeners();
      console.error('StateManager initialization failed:', error);
    }
  }

  private async loadStateFromStorage(): Promise<void> {
    try {
      const [userProfile, insightsCache, featureFlags] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.USER_PROFILE),
        AsyncStorage.getItem(STORAGE_KEYS.INSIGHTS_CACHE),
        AsyncStorage.getItem(STORAGE_KEYS.FEATURE_FLAGS),
      ]);

      if (userProfile) {
        this.state.userProfile = { ...DEFAULT_USER_PROFILE, ...JSON.parse(userProfile) };
      }

      if (insightsCache) {
        this.state.insightsCache = { ...DEFAULT_INSIGHTS_CACHE, ...JSON.parse(insightsCache) };
      }

      if (featureFlags) {
        this.state.featureFlags = { ...DEFAULT_FEATURE_FLAGS, ...JSON.parse(featureFlags) };
      }

    } catch (error) {
      console.error('Failed to load state from storage:', error);
    }
  }

  private async initializeUserProfile(): Promise<void> {
    const newProfile: UserProfile = {
      ...DEFAULT_USER_PROFILE,
      id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString(),
      lastActive: new Date().toISOString(),
    };

    this.state.userProfile = newProfile;
    await this.saveUserProfile(newProfile);
  }

  // ============================================================================
  // STATE ACCESS
  // ============================================================================

  public getState(): AppState {
    return { ...this.state };
  }

  public getUserProfile(): UserProfile {
    return { ...this.state.userProfile };
  }

  public getCurrentCheckin(): CurrentCheckin {
    return { ...this.state.currentCheckin };
  }

  public getInsightsCache(): InsightCache {
    return { ...this.state.insightsCache };
  }

  public getFeatureFlags(): FeatureFlags {
    return { ...this.state.featureFlags };
  }

  // ============================================================================
  // STATE UPDATES
  // ============================================================================

  public async updateUserProfile(updates: Partial<UserProfile>): Promise<void> {
    try {
      const updatedProfile = { ...this.state.userProfile, ...updates };
      this.state.userProfile = updatedProfile;
      await this.saveUserProfile(updatedProfile);
      this.notifyListeners();
    } catch (error) {
      this.handleError('Failed to update user profile', error);
    }
  }

  public async updateCurrentCheckin(updates: Partial<CurrentCheckin>): Promise<void> {
    try {
      const updatedCheckin = { ...this.state.currentCheckin, ...updates };
      this.state.currentCheckin = updatedCheckin;
      await this.saveCurrentCheckin(updatedCheckin);
      this.notifyListeners();
    } catch (error) {
      this.handleError('Failed to update current checkin', error);
    }
  }

  public async updateInsightsCache(updates: Partial<InsightCache>): Promise<void> {
    try {
      const updatedCache = { ...this.state.insightsCache, ...updates };
      this.state.insightsCache = updatedCache;
      await this.saveInsightsCache(updatedCache);
      this.notifyListeners();
    } catch (error) {
      this.handleError('Failed to update insights cache', error);
    }
  }

  public async updateFeatureFlags(updates: Partial<FeatureFlags>): Promise<void> {
    try {
      const updatedFlags = { ...this.state.featureFlags, ...updates };
      this.state.featureFlags = updatedFlags;
      await this.saveFeatureFlags(updatedFlags);
      this.notifyListeners();
    } catch (error) {
      this.handleError('Failed to update feature flags', error);
    }
  }

  public async resetCurrentCheckin(): Promise<void> {
    await this.updateCurrentCheckin(DEFAULT_CURRENT_CHECKIN);
  }

  public async clearInsightsCache(): Promise<void> {
    await this.updateInsightsCache(DEFAULT_INSIGHTS_CACHE);
  }

  // ============================================================================
  // FEATURE FLAGS SYSTEM
  // ============================================================================

  public checkFeatureAvailability(featureId: string): { available: boolean; progress: string; remaining?: number } {
    const feature = this.state.featureFlags.features[featureId];
    if (!feature) {
      return { available: false, progress: 'Feature not found' };
    }

    if (feature.unlocked) {
      return { available: true, progress: 'Feature unlocked' };
    }

    const { current, required } = feature.progress;
    const remaining = required - current;

    if (remaining <= 0) {
      return { available: true, progress: 'Ready to unlock!' };
    }

    let progressText = '';
    switch (feature.requirement.type) {
      case 'checkins':
        progressText = `${remaining} more check-in${remaining !== 1 ? 's' : ''} to unlock`;
        break;
      case 'streak':
        progressText = `${remaining} more day${remaining !== 1 ? 's' : ''} of streak to unlock`;
        break;
      case 'days':
        progressText = `${remaining} more day${remaining !== 1 ? 's' : ''} to unlock`;
        break;
      case 'onboarding':
        progressText = `Complete onboarding to unlock`;
        break;
      case 'manual':
        progressText = feature.requirement.description;
        break;
    }

    return { available: false, progress: progressText, remaining };
  }

  public async unlockFeature(featureId: string): Promise<{ success: boolean; message: string }> {
    try {
      const feature = this.state.featureFlags.features[featureId];
      if (!feature) {
        return { success: false, message: 'Feature not found' };
      }

      if (feature.unlocked) {
        return { success: true, message: 'Feature already unlocked' };
      }

      // Check if requirements are met
      const { available } = this.checkFeatureAvailability(featureId);
      if (!available) {
        return { success: false, message: 'Requirements not met' };
      }

      // Unlock the feature
      const updatedFeatures = {
        ...this.state.featureFlags.features,
        [featureId]: {
          ...feature,
          unlocked: true,
          unlockedAt: new Date().toISOString(),
        }
      };

      // Update the corresponding feature flag
      const flagUpdates: Partial<FeatureFlags> = {
        features: updatedFeatures,
        lastUnlockCheck: new Date().toISOString(),
      };

      // Set the specific feature flag to true
      switch (featureId) {
        case 'enhancedAI':
          flagUpdates.enhancedAI = true;
          break;
        case 'bodyMapping':
          flagUpdates.bodyMapping = true;
          break;
        case 'partsWork':
          flagUpdates.partsWork = true;
          break;
        case 'voiceRecording':
          flagUpdates.voiceRecording = true;
          break;
        case 'quarterlyReviews':
          flagUpdates.quarterlyReviews = true;
          break;
        case 'insights':
          flagUpdates.insights = true;
          break;
        case 'recommendations':
          flagUpdates.recommendations = true;
          break;
        case 'restMode':
          flagUpdates.restMode = true;
          break;
      }

      await this.updateFeatureFlags(flagUpdates);

      return { 
        success: true, 
        message: `🎉 ${feature.name} unlocked! ${feature.description}` 
      };

    } catch (error) {
      this.handleError('Failed to unlock feature', error);
      return { success: false, message: 'Failed to unlock feature' };
    }
  }

  public async updateFeatureProgress(): Promise<void> {
    try {
      const userProfile = this.state.userProfile;
      const daysSinceCreation = Math.floor(
        (Date.now() - new Date(userProfile.createdAt).getTime()) / (1000 * 60 * 60 * 24)
      );

      const updatedFeatures = { ...this.state.featureFlags.features };

      // Update progress for each feature
      Object.keys(updatedFeatures).forEach(featureId => {
        const feature = updatedFeatures[featureId];
        if (feature.unlocked) return;

        let current = 0;
        switch (feature.requirement.type) {
          case 'checkins':
            current = userProfile.stats.totalCheckins;
            break;
          case 'streak':
            current = userProfile.stats.currentStreak;
            break;
          case 'days':
            current = daysSinceCreation;
            break;
          case 'onboarding':
            current = userProfile.onboarding.completed ? 1 : 0;
            break;
          case 'manual':
            current = 0; // Manual features require explicit unlocking
            break;
        }

        const percentage = Math.min((current / feature.requirement.value) * 100, 100);
        
        updatedFeatures[featureId] = {
          ...feature,
          progress: {
            current,
            required: feature.requirement.value,
            percentage,
          }
        };
      });

      await this.updateFeatureFlags({
        features: updatedFeatures,
        lastUnlockCheck: new Date().toISOString(),
      });

    } catch (error) {
      this.handleError('Failed to update feature progress', error);
    }
  }

  public getUnlockableFeatures(): FeatureInfo[] {
    return Object.values(this.state.featureFlags.features).filter(feature => {
      if (feature.unlocked) return false;
      const { available } = this.checkFeatureAvailability(feature.id);
      return available;
    });
  }

  public getLockedFeatures(): FeatureInfo[] {
    return Object.values(this.state.featureFlags.features).filter(feature => !feature.unlocked);
  }

  public getUnlockedFeatures(): FeatureInfo[] {
    return Object.values(this.state.featureFlags.features).filter(feature => feature.unlocked);
  }

  // ============================================================================
  // STORAGE OPERATIONS
  // ============================================================================

  private async saveUserProfile(profile: UserProfile): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.USER_PROFILE, JSON.stringify(profile));
  }

  private async saveCurrentCheckin(checkin: CurrentCheckin): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.CURRENT_CHECKIN, JSON.stringify(checkin));
  }

  private async saveInsightsCache(cache: InsightCache): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.INSIGHTS_CACHE, JSON.stringify(cache));
  }

  private async saveFeatureFlags(flags: FeatureFlags): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.FEATURE_FLAGS, JSON.stringify(flags));
  }

  // ============================================================================
  // UTILITY METHODS
  // ============================================================================

  public async syncToStorage(): Promise<void> {
    try {
      await Promise.all([
        this.saveUserProfile(this.state.userProfile),
        this.saveCurrentCheckin(this.state.currentCheckin),
        this.saveInsightsCache(this.state.insightsCache),
        this.saveFeatureFlags(this.state.featureFlags),
      ]);
      
      this.state.lastSync = new Date().toISOString();
      this.notifyListeners();
    } catch (error) {
      this.handleError('Failed to sync state to storage', error);
    }
  }

  public async clearAllData(): Promise<void> {
    try {
      await Promise.all([
        AsyncStorage.removeItem(STORAGE_KEYS.USER_PROFILE),
        AsyncStorage.removeItem(STORAGE_KEYS.CURRENT_CHECKIN),
        AsyncStorage.removeItem(STORAGE_KEYS.INSIGHTS_CACHE),
        AsyncStorage.removeItem(STORAGE_KEYS.FEATURE_FLAGS),
      ]);

      this.state = {
        userProfile: DEFAULT_USER_PROFILE,
        currentCheckin: DEFAULT_CURRENT_CHECKIN,
        insightsCache: DEFAULT_INSIGHTS_CACHE,
        featureFlags: DEFAULT_FEATURE_FLAGS,
        isLoading: false,
        error: null,
        lastSync: new Date().toISOString(),
      };

      this.notifyListeners();
    } catch (error) {
      this.handleError('Failed to clear all data', error);
    }
  }

  // ============================================================================
  // EVENT SYSTEM
  // ============================================================================

  public subscribe(listener: (state: AppState) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notifyListeners(): void {
    this.listeners.forEach(listener => {
      try {
        listener({ ...this.state });
      } catch (error) {
        console.error('Error in state listener:', error);
      }
    });
  }

  private handleError(message: string, error: any): void {
    this.state.error = `${message}: ${error}`;
    this.notifyListeners();
    }
}

// ============================================================================
// REACT HOOKS
// ============================================================================

export function useAppState(): AppState {
  const [state, setState] = useState<AppState>(() => {
    const manager = StateManager.getInstance();
    return manager.getState();
  });

  useEffect(() => {
    const manager = StateManager.getInstance();
    const unsubscribe = manager.subscribe(setState);
    return unsubscribe;
  }, []);

  return state;
}

export function useUserProfile(): [UserProfile, (updates: Partial<UserProfile>) => Promise<void>] {
  const state = useAppState();
  const manager = StateManager.getInstance();

  const updateProfile = useCallback(async (updates: Partial<UserProfile>) => {
    await manager.updateUserProfile(updates);
  }, []);

  return [state.userProfile, updateProfile];
}

export function useCurrentCheckin(): [CurrentCheckin, (updates: Partial<CurrentCheckin>) => Promise<void>] {
  const state = useAppState();
  const manager = StateManager.getInstance();

  const updateCheckin = useCallback(async (updates: Partial<CurrentCheckin>) => {
    await manager.updateCurrentCheckin(updates);
  }, []);

  return [state.currentCheckin, updateCheckin];
}

export function useInsightsCache(): [InsightCache, (updates: Partial<InsightCache>) => Promise<void>] {
  const state = useAppState();
  const manager = StateManager.getInstance();

  const updateCache = useCallback(async (updates: Partial<InsightCache>) => {
    await manager.updateInsightsCache(updates);
  }, []);

  return [state.insightsCache, updateCache];
}

export function useFeatureFlags(): [FeatureFlags, (updates: Partial<FeatureFlags>) => Promise<void>] {
  const state = useAppState();
  const manager = StateManager.getInstance();

  const updateFlags = useCallback(async (updates: Partial<FeatureFlags>) => {
    await manager.updateFeatureFlags(updates);
  }, []);

  return [state.featureFlags, updateFlags];
}

export function useAppLoading(): [boolean, string | null] {
  const state = useAppState();
  return [state.isLoading, state.error];
}

// ============================================================================
// FEATURE FLAGS HOOKS
// ============================================================================

export function useFeatureAvailability(featureId: string): { available: boolean; progress: string; remaining?: number } {
  const state = useAppState();
  const manager = StateManager.getInstance();
  
  return manager.checkFeatureAvailability(featureId);
}

export function useUnlockableFeatures(): FeatureInfo[] {
  const state = useAppState();
  const manager = StateManager.getInstance();
  
  return manager.getUnlockableFeatures();
}

export function useLockedFeatures(): FeatureInfo[] {
  const state = useAppState();
  const manager = StateManager.getInstance();
  
  return manager.getLockedFeatures();
}

export function useUnlockedFeatures(): FeatureInfo[] {
  const state = useAppState();
  const manager = StateManager.getInstance();
  
  return manager.getUnlockedFeatures();
}

export function useFeatureUnlock(): (featureId: string) => Promise<{ success: boolean; message: string }> {
  const manager = StateManager.getInstance();
  
  return useCallback(async (featureId: string) => {
    return await manager.unlockFeature(featureId);
  }, []);
}

export function useUpdateFeatureProgress(): () => Promise<void> {
  const manager = StateManager.getInstance();
  
  return useCallback(async () => {
    await manager.updateFeatureProgress();
  }, []);
}

// ============================================================================
// EXPORTS
// ============================================================================

export const stateManager = StateManager.getInstance();

export default stateManager; 