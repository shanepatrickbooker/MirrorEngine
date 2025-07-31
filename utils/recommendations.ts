
// --- Recommendation and theme helpers ---

// --- Sentiment analysis is not included here; pass in checkins with mood, reflection, thoughts ---

// Phrase extraction
export function extractPhrases(text: string): string[] {
  const commonWords = new Set([
    'the','and','a','to','of','in','is','it','for','on','with','at','by','an','be','this','that','from','as','are','was','but','or','so','if','out','up','my','me','i','you','we','he','she','they','them','us','our','your','his','her','their'
  ]);
  return text
    .toLowerCase()
    .replace(/[.,!?;:()"]/g, '')
    .split(/\s+/)
    .filter(word => word.length > 3 && !commonWords.has(word));
}

export const SEMANTIC_THEMES: Record<string, string[]> = {
  'work stress': ['work', 'boss', 'deadline', 'project', 'office', 'meeting', 'job', 'promotion', 'coworker', 'manager', 'overtime', 'task', 'report', 'performance'],
  'relationship happiness': ['partner', 'boyfriend', 'girlfriend', 'date', 'love', 'romantic', 'relationship', 'married', 'wedding', 'spouse', 'fiancé', 'anniversary'],
  'family concerns': ['family', 'mom', 'dad', 'parent', 'sibling', 'sister', 'brother', 'child', 'children', 'home', 'parenting', 'relative', 'grandparent'],
  'friendship': ['friend', 'friends', 'buddy', 'buddies', 'hangout', 'party', 'gathering', 'social', 'group', 'reunion'],
  'health': ['health', 'doctor', 'hospital', 'sick', 'ill', 'medicine', 'exercise', 'workout', 'run', 'gym', 'diet', 'nutrition', 'wellness', 'therapy'],
  'money': ['money', 'finance', 'bill', 'debt', 'pay', 'salary', 'bonus', 'expense', 'cost', 'rent', 'budget', 'saving', 'spending', 'investment'],
  'school': ['school', 'class', 'teacher', 'homework', 'study', 'exam', 'test', 'grade', 'university', 'college', 'assignment', 'lecture', 'campus'],
  'anxiety': ['anxiety', 'anxious', 'panic', 'worry', 'worried', 'nervous', 'uneasy', 'fear', 'dread'],
  'stress': ['stress', 'stressed', 'overwhelmed', 'pressure', 'burnout', 'tense', 'tight', 'frazzled'],
  'gratitude': ['grateful', 'thankful', 'appreciate', 'gratitude', 'blessed'],
  'loss': ['loss', 'grief', 'mourning', 'miss', 'passed', 'funeral', 'gone', 'death'],
  'creativity': ['creative', 'art', 'music', 'write', 'draw', 'paint', 'design', 'compose', 'craft', 'project'],
  'nature': ['nature', 'park', 'forest', 'beach', 'mountain', 'hike', 'walk', 'outdoors', 'garden', 'sun', 'rain'],
  'travel': ['travel', 'trip', 'vacation', 'journey', 'flight', 'hotel', 'explore', 'adventure', 'tour'],
  'self-esteem': ['confident', 'self-esteem', 'proud', 'accomplish', 'achievement', 'success', 'win', 'progress'],
  'loneliness': ['lonely', 'alone', 'isolated', 'solitude', 'apart', 'separated'],
  'anger': ['angry', 'mad', 'furious', 'rage', 'annoyed', 'irritated', 'resentful'],
  'sleep': ['sleep', 'tired', 'rest', 'nap', 'insomnia', 'awake', 'dream'],
  'pets': ['pet', 'dog', 'cat', 'animal', 'puppy', 'kitten', 'walk', 'feed'],
};

export function detectThemesByMood(entries: { reflection?: string; thoughts?: string; mood?: string }[]) {
  const moodPhrases: Record<string, string[]> = {};
  entries.forEach(e => {
    const mood = e.mood || 'unknown';
    const text = `${e.reflection || ''} ${e.thoughts || ''}`;
    if (!moodPhrases[mood]) moodPhrases[mood] = [];
    moodPhrases[mood].push(...extractPhrases(text));
  });

  const moodThemes: Record<string, Record<string, number>> = {};
  Object.entries(moodPhrases).forEach(([mood, phrases]) => {
    moodThemes[mood] = {};
    Object.entries(SEMANTIC_THEMES).forEach(([theme, keywords]) => {
      const count = phrases.filter(word => keywords.includes(word)).length;
      if (count > 0) moodThemes[mood][theme] = count;
    });
  });

  return moodThemes;
}

export function generatePersonalizedRecommendation(entries: any[]): string | null {
  if (!entries || entries.length < 5) return null;

  const moodThemes = detectThemesByMood(entries);

  // Work stress
  if (
    (moodThemes['stressed'] && moodThemes['stressed']['work stress'] && moodThemes['stressed']['work stress'] >= 2) ||
    (moodThemes['overwhelmed'] && moodThemes['overwhelmed']['work stress'] && moodThemes['overwhelmed']['work stress'] >= 2)
  ) {
    return "You often feel stressed about work—try a short breathing exercise, take mindful breaks, or set clearer boundaries during your workday.";
  }

  // Family happiness
  if (
    (moodThemes['happy'] && moodThemes['happy']['family concerns'] && moodThemes['happy']['family concerns'] >= 2) ||
    (moodThemes['grateful'] && moodThemes['grateful']['family concerns'] && moodThemes['grateful']['family concerns'] >= 2)
  ) {
    return "Family time consistently makes you happy—consider scheduling more family activities or quality time together.";
  }

  // Relationship happiness
  if (
    (moodThemes['happy'] && moodThemes['happy']['relationship happiness'] && moodThemes['happy']['relationship happiness'] >= 2)
  ) {
    return "Your relationship brings you joy—maybe plan a special date or express your appreciation to your partner.";
  }

  // Friendship
  if (
    (moodThemes['happy'] && moodThemes['happy']['friendship'] && moodThemes['happy']['friendship'] >= 2)
  ) {
    return "Spending time with friends lifts your mood—try to connect with friends regularly.";
  }

  // Health stress
  if (
    (moodThemes['stressed'] && moodThemes['stressed']['health'] && moodThemes['stressed']['health'] >= 2)
  ) {
    return "Health concerns seem to be a source of stress—consider reaching out to a healthcare professional or practicing self-care.";
  }

  // Money stress
  if (
    (moodThemes['stressed'] && moodThemes['stressed']['money'] && moodThemes['stressed']['money'] >= 2)
  ) {
    return "Money worries can be tough—try reviewing your budget or talking to someone you trust about your financial concerns.";
  }

  // School stress
  if (
    (moodThemes['stressed'] && moodThemes['stressed']['school'] && moodThemes['stressed']['school'] >= 2)
  ) {
    return "School stress is common—remember to take breaks, ask for help if needed, and celebrate your progress.";
  }

  // Loneliness
  if (
    (moodThemes['sad'] && moodThemes['sad']['loneliness'] && moodThemes['sad']['loneliness'] >= 2)
  ) {
    return "Feeling lonely can be hard—consider reaching out to a friend or joining a group activity, even virtually.";
  }

  // Loss/grief
  if (
    (moodThemes['sad'] && moodThemes['sad']['loss'] && moodThemes['sad']['loss'] >= 1)
  ) {
    return "Grieving is a personal journey—be gentle with yourself and consider talking to someone you trust about your feelings.";
  }

  // Creativity
  if (
    (moodThemes['happy'] && moodThemes['happy']['creativity'] && moodThemes['happy']['creativity'] >= 2)
  ) {
    return "Creative activities seem to boost your mood—make time for art, music, or writing when you can.";
  }

  // Nature
  if (
    (moodThemes['happy'] && moodThemes['happy']['nature'] && moodThemes['happy']['nature'] >= 2)
  ) {
    return "Spending time in nature brings you happiness—consider regular walks or outdoor activities.";
  }

  // Sleep
  if (
    (moodThemes['tired'] && moodThemes['tired']['sleep'] && moodThemes['tired']['sleep'] >= 2)
  ) {
    return "You often mention being tired—try to prioritize restful sleep and a calming bedtime routine.";
  }

  // Pets
  if (
    (moodThemes['happy'] && moodThemes['happy']['pets'] && moodThemes['happy']['pets'] >= 2)
  ) {
    return "Your pet brings you joy—spend quality time with them when you need a mood boost.";
  }

  // General fallback
  if (
    (moodThemes['happy'] && Object.values(moodThemes['happy']).some(count => count >= 2))
  ) {
    return "Notice what brings you happiness and try to make space for it more often.";
  }

  return null;
}