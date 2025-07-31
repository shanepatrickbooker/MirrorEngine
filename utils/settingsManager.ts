import AsyncStorage from '@react-native-async-storage/async-storage';

const SETTINGS_KEY = 'appSettings';

export interface AppSettings {
  // Privacy settings
  privacyMode: 'privacy' | 'enhanced';
  reflectionMode: 'private' | 'deeper'; // New framing
  
  // Notification settings
  dailyReminderEnabled: boolean;
  reminderTime: string; // HH:MM format
  gentleNudgeEnabled: boolean; // When reflection depth drops
  emotionalCheckInEnabled: boolean; // Context-aware reminders
  notificationTone: 'gentle' | 'mindful' | 'silent';
  
  // Feature toggles
  paradoxDetectionEnabled: boolean;
  sentimentAnalysisEnabled: boolean;
  themeDetectionEnabled: boolean;
  enhancedAIMode: boolean; // Deeper analysis and predictive insights
  
  // Progressive features for enhanced tracking
  motifViewUnlocked: boolean; // Pattern View
  resonanceModeUnlocked: boolean; // Connection Insights
  deeperInsightsUnlocked: boolean; // Advanced Analysis
  
  // App preferences
  autoSave: boolean;
  vibrationEnabled: boolean;
  defaultEntryPrivacy: 'open' | 'private';
  exportIncludePrivate: boolean;
  
  // Rest & Integration
  restMode: boolean; // Non-evaluative mode for difficult times
  
  // Sound & Haptics
  soundEnabled: boolean;
  interactionSounds: boolean;
  ambientSounds: boolean;
  soundVolume: number; // 0.0 to 1.0
  hapticEnabled: boolean;
}

export const DEFAULT_SETTINGS: AppSettings = {
  privacyMode: 'privacy',
  reflectionMode: 'private',
  dailyReminderEnabled: false,
  reminderTime: '09:00',
  gentleNudgeEnabled: false,
  emotionalCheckInEnabled: false,
  notificationTone: 'gentle',
  paradoxDetectionEnabled: true,
  sentimentAnalysisEnabled: true,
  themeDetectionEnabled: true,
  enhancedAIMode: false,
  motifViewUnlocked: false,
  resonanceModeUnlocked: false,
  deeperInsightsUnlocked: false,
  autoSave: true,
  vibrationEnabled: true,
  defaultEntryPrivacy: 'open',
  exportIncludePrivate: false,
  restMode: false,
  soundEnabled: false,
  interactionSounds: false,
  ambientSounds: false,
  soundVolume: 0.3,
  hapticEnabled: false,
};

export async function getSettings(): Promise<AppSettings> {
  try {
    const settingsJson = await AsyncStorage.getItem(SETTINGS_KEY);
    if (settingsJson) {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(settingsJson) };
    }
    return DEFAULT_SETTINGS;
  } catch (error) {
    console.error('Error loading settings:', error);
    return DEFAULT_SETTINGS;
  }
}

export async function updateSettings(updates: Partial<AppSettings>): Promise<void> {
  try {
    const currentSettings = await getSettings();
    const newSettings = { ...currentSettings, ...updates };
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(newSettings));
  } catch (error) {
    console.error('Error saving settings:', error);
  }
}

export async function resetSettings(): Promise<void> {
  try {
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(DEFAULT_SETTINGS));
  } catch (error) {
    console.error('Error resetting settings:', error);
  }
}