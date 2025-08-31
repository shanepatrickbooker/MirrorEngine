export interface MoodGuidance {
  mood: string;
  lastTimeContext: string;
  typicalHelpers: string[];
  progressionPrediction: string;
  contextualGuidance: string;
  selfCareSuggestions: string[];
  frequency: number; // 0-100 percentage
  commonTriggers: string[];
  growthOpportunity: string;
}

export interface MoodProgression {
  from: string;
  to: string;
  likelihood: number; // 0-100
  description: string;
  helpfulActions: string[];
}

const moodProgressions: MoodProgression[] = [
  {
    from: 'anxious',
    to: 'tired',
    likelihood: 75,
    description: 'Anxiety often leads to exhaustion as your nervous system calms down',
    helpfulActions: ['Gentle stretching', 'Deep breathing', 'Rest without guilt']
  },
  {
    from: 'stressed',
    to: 'overwhelmed',
    likelihood: 60,
    description: 'Prolonged stress can build into feeling overwhelmed',
    helpfulActions: ['Break tasks into smaller pieces', 'Ask for help', 'Take breaks']
  },
  {
    from: 'sad',
    to: 'calm',
    likelihood: 40,
    description: 'Sadness can sometimes lead to a peaceful acceptance',
    helpfulActions: ['Allow the feeling', 'Gentle self-compassion', 'Connection with others']
  },
  {
    from: 'angry',
    to: 'stressed',
    likelihood: 70,
    description: 'Anger often transforms into stress as energy dissipates',
    helpfulActions: ['Physical movement', 'Journaling', 'Time to process']
  },
  {
    from: 'excited',
    to: 'happy',
    likelihood: 80,
    description: 'Excitement naturally flows into happiness',
    helpfulActions: ['Savor the moment', 'Share with others', 'Channel into action']
  },
  {
    from: 'grateful',
    to: 'happy',
    likelihood: 90,
    description: 'Gratitude is a direct path to happiness',
    helpfulActions: ['Express thanks', 'Notice small joys', 'Share appreciation']
  }
];

export const generateMoodGuidance = (mood: string, checkins: any[]): MoodGuidance => {
  const recentCheckins = checkins.filter(c => 
    new Date(c.date) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
  );
  
  const moodFrequency = recentCheckins.filter(c => c.mood === mood).length;
  const frequency = recentCheckins.length > 0 ? (moodFrequency / recentCheckins.length) * 100 : 0;
  
  const lastMoodEntry = recentCheckins
    .filter(c => c.mood === mood)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
  
  const lastTimeContext = lastMoodEntry 
    ? `Last felt ${mood} ${formatTimeAgo(lastMoodEntry.date)}${lastMoodEntry.reflection ? ` - "${lastMoodEntry.reflection.substring(0, 50)}..."` : ''}`
    : `Haven't felt ${mood} in the last 30 days`;

  const getMoodSpecificGuidance = () => {
    switch (mood) {
      case 'happy':
        return {
          typicalHelpers: ['Connection with others', 'Physical activity', 'Creative expression'],
          contextualGuidance: 'Notice what\'s working well in your life right now',
          selfCareSuggestions: ['Share your joy with someone', 'Document this feeling', 'Take inspired action'],
          commonTriggers: ['Meaningful connections', 'Achievement', 'Nature', 'Music'],
          growthOpportunity: 'Use this energy to build positive habits and strengthen relationships'
        };
      case 'sad':
        return {
          typicalHelpers: ['Gentle self-compassion', 'Connection with trusted people', 'Time in nature'],
          contextualGuidance: 'This feeling is temporary and valid - be gentle with yourself',
          selfCareSuggestions: ['Allow yourself to feel', 'Reach out for support', 'Gentle movement'],
          commonTriggers: ['Loss', 'Disappointment', 'Loneliness', 'Fatigue'],
          growthOpportunity: 'Practice self-compassion and learn to sit with difficult emotions'
        };
      case 'anxious':
        return {
          typicalHelpers: ['Deep breathing', 'Grounding exercises', 'Breaking down concerns'],
          contextualGuidance: 'Your nervous system is trying to protect you - acknowledge its care',
          selfCareSuggestions: ['4-7-8 breathing', 'Name 5 things you can see', 'Write down worries'],
          commonTriggers: ['Uncertainty', 'Overwhelm', 'Perfectionism', 'Lack of sleep'],
          growthOpportunity: 'Develop tools to work with anxiety rather than against it'
        };
      case 'stressed':
        return {
          typicalHelpers: ['Prioritization', 'Boundary setting', 'Physical movement'],
          contextualGuidance: 'Stress is your body\'s response to demands - what can you adjust?',
          selfCareSuggestions: ['Take breaks', 'Delegate tasks', 'Move your body'],
          commonTriggers: ['Work pressure', 'Relationship conflicts', 'Health concerns', 'Financial worries'],
          growthOpportunity: 'Learn to recognize early stress signals and respond proactively'
        };
      case 'excited':
        return {
          typicalHelpers: ['Channeling energy into action', 'Sharing with others', 'Mindful savoring'],
          contextualGuidance: 'This energy is precious - how can you use it meaningfully?',
          selfCareSuggestions: ['Take inspired action', 'Share your enthusiasm', 'Document ideas'],
          commonTriggers: ['New opportunities', 'Creative inspiration', 'Social connection', 'Achievement'],
          growthOpportunity: 'Harness this energy to create positive change in your life'
        };
      case 'grateful':
        return {
          typicalHelpers: ['Expressing thanks', 'Noticing small joys', 'Sharing appreciation'],
          contextualGuidance: 'Gratitude is a powerful practice - let it expand your awareness',
          selfCareSuggestions: ['Write thank you notes', 'Share appreciation', 'Notice daily gifts'],
          commonTriggers: ['Meaningful connections', 'Simple pleasures', 'Overcoming challenges', 'Nature'],
          growthOpportunity: 'Cultivate gratitude as a daily practice to enhance wellbeing'
        };
      case 'calm':
        return {
          typicalHelpers: ['Mindful awareness', 'Gentle movement', 'Connection with nature'],
          contextualGuidance: 'This peaceful state is valuable - how can you extend it?',
          selfCareSuggestions: ['Savor the moment', 'Gentle stretching', 'Mindful walking'],
          commonTriggers: ['Meditation', 'Nature', 'Quality sleep', 'Meaningful work'],
          growthOpportunity: 'Develop practices to return to this state more easily'
        };
      case 'tired':
        return {
          typicalHelpers: ['Rest without guilt', 'Gentle movement', 'Boundary setting'],
          contextualGuidance: 'Your body is asking for care - honor this need',
          selfCareSuggestions: ['Rest without judgment', 'Gentle stretching', 'Early bedtime'],
          commonTriggers: ['Lack of sleep', 'Overwork', 'Emotional processing', 'Physical exertion'],
          growthOpportunity: 'Learn to recognize and honor your body\'s need for rest'
        };
      case 'angry':
        return {
          typicalHelpers: ['Physical movement', 'Time to process', 'Setting boundaries'],
          contextualGuidance: 'Anger often points to unmet needs - what\'s really important here?',
          selfCareSuggestions: ['Move your body', 'Write it out', 'Take space'],
          commonTriggers: ['Injustice', 'Boundary violations', 'Frustration', 'Feeling unheard'],
          growthOpportunity: 'Learn to express anger constructively and set healthy boundaries'
        };
      case 'overwhelmed':
        return {
          typicalHelpers: ['Breaking down tasks', 'Asking for help', 'Taking breaks'],
          contextualGuidance: 'You\'re carrying a lot - what can you let go of or get help with?',
          selfCareSuggestions: ['Break tasks into smaller pieces', 'Ask for support', 'Take one step at a time'],
          commonTriggers: ['Too many demands', 'Lack of support', 'Perfectionism', 'Unclear priorities'],
          growthOpportunity: 'Develop systems and boundaries to prevent overwhelm'
        };
      default:
        return {
          typicalHelpers: ['Self-reflection', 'Gentle movement', 'Connection with others'],
          contextualGuidance: 'Every emotion has wisdom - what is this feeling telling you?',
          selfCareSuggestions: ['Allow the feeling', 'Gentle self-compassion', 'Seek support if needed'],
          commonTriggers: ['Life changes', 'Relationship dynamics', 'Health factors', 'Environmental factors'],
          growthOpportunity: 'Develop emotional awareness and self-compassion'
        };
    }
  };

  const guidance = getMoodSpecificGuidance();
  
  // Find likely progression
  const likelyProgression = moodProgressions.find(p => p.from === mood);
  const progressionPrediction = likelyProgression 
    ? `${likelyProgression.description} (${likelyProgression.likelihood}% likely)`
    : 'This mood may shift naturally - trust the process';

  return {
    mood,
    lastTimeContext,
    typicalHelpers: guidance.typicalHelpers,
    progressionPrediction,
    contextualGuidance: guidance.contextualGuidance,
    selfCareSuggestions: guidance.selfCareSuggestions,
    frequency,
    commonTriggers: guidance.commonTriggers,
    growthOpportunity: guidance.growthOpportunity
  };
};

export const getMoodProgression = (fromMood: string): MoodProgression | null => {
  return moodProgressions.find(p => p.from === fromMood) || null;
};

export const getMoodFrequency = (mood: string, checkins: any[]): number => {
  const recentCheckins = checkins.filter(c => 
    new Date(c.date) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
  );
  const moodCount = recentCheckins.filter(c => c.mood === mood).length;
  return recentCheckins.length > 0 ? (moodCount / recentCheckins.length) * 100 : 0;
};

const formatTimeAgo = (dateString: string): string => {
  const date = new Date(dateString);
  const now = new Date();
  const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
  
  if (diffInHours < 24) {
    return `${diffInHours} hours ago`;
  } else if (diffInHours < 48) {
    return 'yesterday';
  } else {
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays} days ago`;
  }
}; 