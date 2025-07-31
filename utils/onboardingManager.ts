import AsyncStorage from '@react-native-async-storage/async-storage';

const ONBOARDING_KEY = 'onboardingState';
const CHECKINS_KEY = 'checkins';
const THEMES_KEY = 'userThemes';
const PHRASE_ANCHORS_KEY = 'phraseAnchors';

export interface OnboardingState {
  hasStartedOnboarding: boolean;
  currentDay: number;
  startDate: string;
  completedSteps: string[];
  lastPromptShown?: string;
  growthTabUnlocked: boolean;
  namedThemes: { [key: string]: string };
  phraseAnchors: { date: string; phrase: string; mood?: string }[];
}

const DEFAULT_ONBOARDING_STATE: OnboardingState = {
  hasStartedOnboarding: false,
  currentDay: 0,
  startDate: '',
  completedSteps: [],
  growthTabUnlocked: false,
  namedThemes: {},
  phraseAnchors: []
};

export async function getOnboardingState(): Promise<OnboardingState> {
  try {
    const stateRaw = await AsyncStorage.getItem(ONBOARDING_KEY);
    if (stateRaw) {
      return { ...DEFAULT_ONBOARDING_STATE, ...JSON.parse(stateRaw) };
    }
    return DEFAULT_ONBOARDING_STATE;
  } catch (error) {
    console.error('Error loading onboarding state:', error);
    return DEFAULT_ONBOARDING_STATE;
  }
}

export async function updateOnboardingState(updates: Partial<OnboardingState>): Promise<void> {
  try {
    const currentState = await getOnboardingState();
    const newState = { ...currentState, ...updates };
    await AsyncStorage.setItem(ONBOARDING_KEY, JSON.stringify(newState));
  } catch (error) {
    console.error('Error saving onboarding state:', error);
  }
}

export async function calculateOnboardingDay(): Promise<number> {
  const state = await getOnboardingState();
  if (!state.hasStartedOnboarding || !state.startDate) return 0;
  
  const startDate = new Date(state.startDate);
  const today = new Date();
  const daysDiff = Math.floor((today.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
  
  return Math.min(daysDiff, 5); // Cap at day 5
}

export async function checkOnboardingTriggers(checkins: any[]): Promise<{
  shouldShowPrompt: boolean;
  promptType: string;
  promptData?: any;
}> {
  const state = await getOnboardingState();
  const currentDay = await calculateOnboardingDay();
  
  // Day 0: First entry
  if (!state.hasStartedOnboarding && checkins.length === 1) {
    const firstEntry = checkins[0];
    const hasContent = (firstEntry.reflection?.length || 0) + (firstEntry.thoughts?.length || 0) >= 30;
    
    if (hasContent || firstEntry.mood) {
      await updateOnboardingState({
        hasStartedOnboarding: true,
        currentDay: 0,
        startDate: new Date().toISOString(),
        completedSteps: ['day0']
      });
      
      return {
        shouldShowPrompt: true,
        promptType: 'day0_complete',
        promptData: {
          message: "Thank you for checking in. Taking time to reflect is a powerful first step."
        }
      };
    }
  }
  
  // Day 1: Second entry within 48 hours
  if (currentDay >= 1 && checkins.length === 2 && !state.completedSteps.includes('day1')) {
    const lastTwo = checkins.slice(-2);
    const timeDiff = new Date(lastTwo[1].date).getTime() - new Date(lastTwo[0].date).getTime();
    const hoursDiff = timeDiff / (1000 * 60 * 60);
    
    if (hoursDiff <= 48) {
      await updateOnboardingState({
        currentDay: 1,
        completedSteps: [...state.completedSteps, 'day1']
      });
      
      return {
        shouldShowPrompt: true,
        promptType: 'day1_continuity',
        promptData: {
          previousTopic: extractMainTopic(lastTwo[0])
        }
      };
    }
  }
  
  // Day 2: Pattern recognition
  if (currentDay >= 2 && checkins.length >= 3 && !state.completedSteps.includes('day2')) {
    const patterns = detectRepeatedPatterns(checkins);
    
    if (patterns.length > 0) {
      await updateOnboardingState({
        currentDay: 2,
        completedSteps: [...state.completedSteps, 'day2']
      });
      
      return {
        shouldShowPrompt: true,
        promptType: 'day2_pattern',
        promptData: {
          pattern: patterns[0]
        }
      };
    }
  }
  
  // Day 3: Phrase bookmark
  if (currentDay >= 3 && checkins.length >= 3 && !state.completedSteps.includes('day3')) {
    const meaningfulEntries = checkins.filter(c => 
      ((c.reflection?.length || 0) + (c.thoughts?.length || 0) >= 30) || c.mood
    );
    
    if (meaningfulEntries.length >= 3) {
      await updateOnboardingState({
        currentDay: 3,
        completedSteps: [...state.completedSteps, 'day3']
      });
      
      // Check tone drop
      const latestEntry = checkins[checkins.length - 1];
      const previousEntries = checkins.slice(-3, -1);
      const toneDropped = detectToneDrop(latestEntry, previousEntries);
      
      return {
        shouldShowPrompt: true,
        promptType: 'day3_phrase',
        promptData: {
          toneDropped
        }
      };
    }
  }
  
  // Day 4: Unlock growth tab
  if (currentDay >= 4 && checkins.length >= 4 && !state.completedSteps.includes('day4')) {
    const uniqueDays = new Set(checkins.map(c => 
      new Date(c.date).toDateString()
    )).size;
    
    if (uniqueDays >= 3) {
      await updateOnboardingState({
        currentDay: 4,
        completedSteps: [...state.completedSteps, 'day4'],
        growthTabUnlocked: true
      });
      
      return {
        shouldShowPrompt: true,
        promptType: 'day4_growth',
        promptData: {}
      };
    }
  }
  
  // Day 5: First insight prompt
  if (currentDay >= 5 && checkins.length >= 5 && !state.completedSteps.includes('day5')) {
    const patterns = detectRepeatedPatterns(checkins);
    const hasRecognizedPattern = patterns.some(p => p.count >= 3);
    
    if (hasRecognizedPattern) {
      await updateOnboardingState({
        currentDay: 5,
        completedSteps: [...state.completedSteps, 'day5']
      });
      
      return {
        shouldShowPrompt: true,
        promptType: 'day5_insight',
        promptData: {
          pattern: patterns[0]
        }
      };
    }
  }
  
  return { shouldShowPrompt: false, promptType: '' };
}

function extractMainTopic(checkin: any): string {
  const text = `${checkin.reflection || ''} ${checkin.thoughts || ''}`.toLowerCase();
  const themes = ['work', 'relationship', 'health', 'family', 'stress', 'anxiety'];
  
  for (const theme of themes) {
    if (text.includes(theme)) return theme;
  }
  
  return checkin.mood || 'your feelings';
}

function detectRepeatedPatterns(checkins: any[]): { type: string; value: string; count: number }[] {
  const patterns: { type: string; value: string; count: number }[] = [];
  
  // Check repeated emotions
  const emotionCounts: { [key: string]: number } = {};
  checkins.forEach(c => {
    if (c.mood) {
      emotionCounts[c.mood] = (emotionCounts[c.mood] || 0) + 1;
    }
  });
  
  Object.entries(emotionCounts).forEach(([emotion, count]) => {
    if (count >= 2) {
      patterns.push({ type: 'emotion', value: emotion, count });
    }
  });
  
  // Check repeated keywords
  const keywordCounts: { [key: string]: number } = {};
  const keywords = ['work', 'stress', 'relationship', 'family', 'health', 'sleep', 'anxious', 'tired'];
  
  checkins.forEach(c => {
    const text = `${c.reflection || ''} ${c.thoughts || ''}`.toLowerCase();
    keywords.forEach(keyword => {
      if (text.includes(keyword)) {
        keywordCounts[keyword] = (keywordCounts[keyword] || 0) + 1;
      }
    });
  });
  
  Object.entries(keywordCounts).forEach(([keyword, count]) => {
    if (count >= 2) {
      patterns.push({ type: 'theme', value: keyword, count });
    }
  });
  
  return patterns.sort((a, b) => b.count - a.count);
}

function detectToneDrop(latest: any, previous: any[]): boolean {
  const latestLength = (latest.reflection?.length || 0) + (latest.thoughts?.length || 0);
  const avgPrevLength = previous.reduce((sum, c) => 
    sum + (c.reflection?.length || 0) + (c.thoughts?.length || 0), 0
  ) / previous.length;
  
  return latestLength < avgPrevLength * 0.7;
}

export async function saveNamedTheme(pattern: string, name: string): Promise<void> {
  const state = await getOnboardingState();
  const namedThemes = { ...state.namedThemes, [pattern]: name };
  await updateOnboardingState({ namedThemes });
}

export async function savePhraseAnchor(phrase: string, mood?: string): Promise<void> {
  const state = await getOnboardingState();
  const newAnchor = {
    date: new Date().toISOString(),
    phrase,
    mood
  };
  const phraseAnchors = [...state.phraseAnchors, newAnchor];
  await updateOnboardingState({ phraseAnchors });
}

export function getOnboardingMessage(day: number, step: string): string {
  const messages: { [key: string]: string } = {
    'day1_after': "Building a consistent reflection habit helps you better understand your emotional patterns over time.",
    'day2_named': "Naming recurring themes can help you understand how emotions and situations evolve over time.",
    'day3_tone_drop': "We noticed this entry felt a little quieter than usual. That's completely okay. Sometimes reflection deepens through pauses — and we'll support you wherever you are in the process.",
    'day3_normal': "Each entry helps us better understand how to support your emotional clarity over time.",
    'day4_growth_intro': "This view reflects what's been emerging from your recent entries — the themes you're exploring, the feelings you're learning to name, the progress you may not have noticed yet.",
    'day5_after': "Sometimes deeper insights come when we notice what returns again and again. You're building emotional clarity."
  };
  
  return messages[step] || '';
}