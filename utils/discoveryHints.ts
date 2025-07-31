import AsyncStorage from '@react-native-async-storage/async-storage';

const DISCOVERY_HINTS_KEY = '@MirrorEngine:discoveryHints';
const DISCOVERY_ENABLED_KEY = '@MirrorEngine:discoveryEnabled';

export interface DiscoveryState {
  featureUsage: Record<string, number>;
  hintsShown: Record<string, boolean>;
  lastHintTime: number;
}

export const DISCOVERY_HINTS = {
  voice_recording: "Pro tip: Speaking sometimes reveals emotions typing misses",
  themes: "These patterns often surprise people with their accuracy",
  rest_mode: "Some of our deepest insights come during rest periods",
  growth_words: "Choosing a word can subtly shift your whole season",
  memory_vault: "Your saved insights tend to resurface at exactly the right time",
  quarterly_review: "Pro tip: Quarterly reviews reveal patterns you might miss",
  insight_engine: "Users often discover that these prompts unlock deeper reflections",
  streak_celebration: "Something interesting about streaks: they're about showing up, not perfection",
  mood_paradox: "Mixed emotions are normal - your words and feelings can tell different stories",
  onboarding_continuity: "Continuing yesterday's thoughts often reveals unexpected connections",
  pattern_naming: "Naming patterns gives you power to recognize them in real-time",
  phrase_anchors: "These phrases become touchstones you can return to when needed",
  advanced_analysis: "The deeper you go, the more patterns reveal themselves",
  connection_insights: "Theme relationships often point to your core growth areas",
  progress_metrics: "Growth isn't linear - these patterns show your unique journey",
  settings_exploration: "There's more here if you're curious about customizing your experience",
  body_mapping: "Body mapping is always optional - trust your way",
  parts_recognition: "Parts help you notice different voices within"
};

export async function getDiscoveryState(): Promise<DiscoveryState> {
  try {
    const stateRaw = await AsyncStorage.getItem(DISCOVERY_HINTS_KEY);
    return stateRaw ? JSON.parse(stateRaw) : {
      featureUsage: {},
      hintsShown: {},
      lastHintTime: 0
    };
  } catch (error) {
    console.error('Error getting discovery state:', error);
    return {
      featureUsage: {},
      hintsShown: {},
      lastHintTime: 0
    };
  }
}

export async function recordFeatureUsage(featureKey: string): Promise<void> {
  try {
    const state = await getDiscoveryState();
    state.featureUsage[featureKey] = (state.featureUsage[featureKey] || 0) + 1;
    await AsyncStorage.setItem(DISCOVERY_HINTS_KEY, JSON.stringify(state));
  } catch (error) {
    console.error('Error recording feature usage:', error);
  }
}

export async function shouldShowHint(featureKey: string): Promise<boolean> {
  try {
    const state = await getDiscoveryState();
    const isEnabled = await getDiscoveryEnabled();
    
    if (!isEnabled) return false;
    
    // Don't show if already shown
    if (state.hintsShown[featureKey]) return false;
    
    // Don't show too frequently (at least 2 hours apart)
    const now = Date.now();
    if (now - state.lastHintTime < 2 * 60 * 60 * 1000) return false;
    
    // Show after 2-3 uses of the feature
    const usageCount = state.featureUsage[featureKey] || 0;
    return usageCount >= 2 && usageCount <= 4;
  } catch (error) {
    console.error('Error checking hint display:', error);
    return false;
  }
}

export async function markHintShown(featureKey: string): Promise<void> {
  try {
    const state = await getDiscoveryState();
    state.hintsShown[featureKey] = true;
    state.lastHintTime = Date.now();
    await AsyncStorage.setItem(DISCOVERY_HINTS_KEY, JSON.stringify(state));
  } catch (error) {
    console.error('Error marking hint shown:', error);
  }
}

export async function getDiscoveryEnabled(): Promise<boolean> {
  try {
    const enabled = await AsyncStorage.getItem(DISCOVERY_ENABLED_KEY);
    return enabled === null ? true : JSON.parse(enabled); // Default to enabled
  } catch (error) {
    console.error('Error getting discovery enabled:', error);
    return true;
  }
}

export async function setDiscoveryEnabled(enabled: boolean): Promise<void> {
  try {
    await AsyncStorage.setItem(DISCOVERY_ENABLED_KEY, JSON.stringify(enabled));
  } catch (error) {
    console.error('Error setting discovery enabled:', error);
  }
}

export async function resetDiscoveryState(): Promise<void> {
  try {
    await AsyncStorage.removeItem(DISCOVERY_HINTS_KEY);
  } catch (error) {
    console.error('Error resetting discovery state:', error);
  }
} 