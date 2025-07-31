import AsyncStorage from '@react-native-async-storage/async-storage';

export interface OnboardingSelections {
  selections?: string[];
  skippedPermissions?: string[];
}

// Map onboarding selections to insight prompt priorities
const selectionToPromptMap: Record<string, string[]> = {
  'growth': [
    'personal_growth_journey',
    'self_development',
    'learning_from_experiences'
  ],
  'emotions': [
    'emotional_awareness',
    'understanding_feelings',
    'emotional_patterns'
  ],
  'patterns': [
    'breaking_patterns',
    'behavioral_cycles',
    'recurring_themes'
  ],
  'stress': [
    'stress_management',
    'calming_techniques',
    'emotional_regulation'
  ],
  'relationships': [
    'relationship_dynamics',
    'interpersonal_growth',
    'connection_patterns'
  ],
  'curious': [
    'self_exploration',
    'gentle_curiosity',
    'open_mindedness'
  ]
};

export async function getOnboardingSelections(): Promise<OnboardingSelections | null> {
  try {
    const onboardingState = await AsyncStorage.getItem('@MirrorEngine:onboardingState');
    if (onboardingState) {
      const parsed = JSON.parse(onboardingState);
      return {
        selections: parsed.selections || [],
        skippedPermissions: parsed.skippedPermissions || []
      };
    }
    return null;
  } catch (error) {
    console.log('Error getting onboarding selections:', error);
    return null;
  }
}

export function getPrioritizedPromptIds(selections: string[]): string[] {
  const prioritizedPrompts: string[] = [];
  
  // Add prompts based on user selections
  selections.forEach(selection => {
    const prompts = selectionToPromptMap[selection];
    if (prompts) {
      prioritizedPrompts.push(...prompts);
    }
  });
  
  // Add some general prompts if no specific selections
  if (prioritizedPrompts.length === 0) {
    prioritizedPrompts.push(
      'gentle_introspection',
      'daily_reflection',
      'emotional_awareness'
    );
  }
  
  // Remove duplicates and return
  return [...new Set(prioritizedPrompts)];
}

export async function shouldShowDiscoveryHints(): Promise<boolean> {
  try {
    // Don't show discovery hints during onboarding or immediately after
    const onboardingState = await AsyncStorage.getItem('@MirrorEngine:onboardingState');
    if (onboardingState) {
      const parsed = JSON.parse(onboardingState);
      if (parsed.completedAt) {
        const completedDate = new Date(parsed.completedAt);
        const now = new Date();
        const daysSinceOnboarding = (now.getTime() - completedDate.getTime()) / (1000 * 60 * 60 * 24);
        
        // Only show discovery hints after 2-3 days of use
        return daysSinceOnboarding >= 2;
      }
    }
    return false;
  } catch (error) {
    console.log('Error checking discovery hints timing:', error);
    return false;
  }
}

export async function shouldShowHelpButtons(): Promise<boolean> {
  try {
    // Show help buttons after onboarding is complete
    const onboardingState = await AsyncStorage.getItem('@MirrorEngine:onboardingState');
    if (onboardingState) {
      const parsed = JSON.parse(onboardingState);
      return parsed.completed || false;
    }
    return false;
  } catch (error) {
    console.log('Error checking help buttons timing:', error);
    return false;
  }
}

export async function getOnboardingCompletionDate(): Promise<string | null> {
  try {
    const onboardingState = await AsyncStorage.getItem('@MirrorEngine:onboardingState');
    if (onboardingState) {
      const parsed = JSON.parse(onboardingState);
      return parsed.completedAt || null;
    }
    return null;
  } catch (error) {
    console.log('Error getting onboarding completion date:', error);
    return null;
  }
} 