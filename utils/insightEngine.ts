import AsyncStorage from '@react-native-async-storage/async-storage';
import Sentiment from 'sentiment';
import { getSettings } from './settingsManager';
import { getQuarterlyReviews } from './quarterlyReviewManager';

const sentiment = new Sentiment();
const INSIGHTS_KEY = 'insightPatterns';
const PROMPTS_KEY = 'insightPrompts';
const CHECKINS_KEY = 'checkins';

// Enhanced check-in data model
export interface EnhancedCheckinData {
  date: string;
  mood: string;
  hour: number;
  minute: number;
  reflection?: string;
  thoughts?: string;
  isPrivate?: boolean;
  // Derived features
  entryLength: number;
  vocabularyRichness: number;
  sentimentScore: number;
  toneParadoxScore: number;
  promptUsed?: string;
  insightTags?: string[];
}

// Pattern types the engine can detect
export interface PatternDetection {
  type: 'repetition' | 'toneShift' | 'growthEdge' | 'emotional_cycle';
  pattern: string;
  frequency: number;
  lastOccurrence: string;
  intensity: number; // 0-100
  metadata?: Record<string, any>;
}

// Insight prompt structure
export interface InsightPrompt {
  id: string;
  category: 'pattern_repetition' | 'tone_shift' | 'growth_edge' | 'supportive_invitation';
  prompt: string;
  threshold: {
    minFrequency?: number;
    minIntensity?: number;
    dayWindow?: number;
  };
  insightTag: string;
  priority: number;
}

// User insight patterns stored over time
export interface UserInsightPattern {
  userId?: string; // For future multi-user support
  patterns: PatternDetection[];
  promptHistory: {
    promptId: string;
    shownAt: string;
    response?: string;
  }[];
  lastAnalysis: string;
}

// Core prompts database
const INSIGHT_PROMPTS: InsightPrompt[] = [
  // Pattern Repetition Detection
  {
    id: 'pr1',
    category: 'pattern_repetition',
    prompt: "You've written about {theme} {frequency} times this week. Would you like to explore what's underneath this pattern?",
    threshold: { minFrequency: 3, dayWindow: 7 },
    insightTag: 'repetition-{theme}',
    priority: 8
  },
  {
    id: 'pr2',
    category: 'pattern_repetition',
    prompt: "You often feel {emotion} on {dayPattern}. What do you think triggers this pattern?",
    threshold: { minFrequency: 3, dayWindow: 14 },
    insightTag: 'cycle-{emotion}-{dayPattern}',
    priority: 7
  },
  {
    id: 'pr3',
    category: 'pattern_repetition',
    prompt: "This is the {ordinal} time you've mentioned feeling overwhelmed by {theme}. What support would help you most?",
    threshold: { minFrequency: 4, dayWindow: 14 },
    insightTag: 'overwhelm-{theme}',
    priority: 9
  },
  {
    id: 'pr4',
    category: 'pattern_repetition',
    prompt: "{theme} appears in your reflections regularly. Is there a deeper need or value connected to this?",
    threshold: { minFrequency: 5, dayWindow: 21 },
    insightTag: 'value-{theme}',
    priority: 6
  },
  {
    id: 'pr5',
    category: 'pattern_repetition',
    prompt: "Your {timeOfDay} entries often mention {theme}. Is this timing significant to you?",
    threshold: { minFrequency: 4, dayWindow: 14 },
    insightTag: 'timing-{theme}-{timeOfDay}',
    priority: 5
  },
  {
    id: 'pr6',
    category: 'pattern_repetition',
    prompt: "You return to thoughts about {theme} when feeling {emotion}. What connection do you notice?",
    threshold: { minFrequency: 3, dayWindow: 10 },
    insightTag: 'emotion-theme-{emotion}-{theme}',
    priority: 7
  },
  {
    id: 'pr7',
    category: 'pattern_repetition',
    prompt: "The theme of {theme} has evolved in your writing. How has your perspective changed?",
    threshold: { minFrequency: 6, dayWindow: 30 },
    insightTag: 'evolution-{theme}',
    priority: 6
  },
  {
    id: 'pr8',
    category: 'pattern_repetition',
    prompt: "You've been processing {theme} for a while now. What would resolution look like for you?",
    threshold: { minFrequency: 5, dayWindow: 14 },
    insightTag: 'resolution-{theme}',
    priority: 8
  },
  {
    id: 'pr9',
    category: 'pattern_repetition',
    prompt: "I notice {theme} comes up especially when you're {emotion}. Is this a pattern worth exploring?",
    threshold: { minFrequency: 3, dayWindow: 7 },
    insightTag: 'trigger-{theme}-{emotion}',
    priority: 7
  },
  {
    id: 'pr10',
    category: 'pattern_repetition',
    prompt: "Your reflections about {theme} have deepened over time. What insights have emerged?",
    threshold: { minFrequency: 4, dayWindow: 21 },
    insightTag: 'insight-{theme}',
    priority: 5
  },

  // Tone Shift Recognition
  {
    id: 'ts1',
    category: 'tone_shift',
    prompt: "Your recent entries seem shorter. Is something making it harder to reflect deeply?",
    threshold: { minIntensity: 30 },
    insightTag: 'brevity-shift',
    priority: 6
  },
  {
    id: 'ts2',
    category: 'tone_shift',
    prompt: "You might be protecting yourself from something difficult. That's okay - would you like to explore this gently?",
    threshold: { minIntensity: 40 },
    insightTag: 'protection-mode',
    priority: 8
  },
  {
    id: 'ts3',
    category: 'tone_shift',
    prompt: "Your writing has become more guarded lately. What would help you feel safer to express yourself?",
    threshold: { minIntensity: 35 },
    insightTag: 'guarded-expression',
    priority: 7
  },
  {
    id: 'ts4',
    category: 'tone_shift',
    prompt: "I notice a shift in how you're expressing yourself. Has something changed for you recently?",
    threshold: { minIntensity: 30 },
    insightTag: 'expression-shift',
    priority: 5
  },
  {
    id: 'ts5',
    category: 'tone_shift',
    prompt: "Your reflections have been more surface-level lately. Would you like to pause and go deeper?",
    threshold: { minIntensity: 35 },
    insightTag: 'depth-decrease',
    priority: 6
  },
  {
    id: 'ts6',
    category: 'tone_shift',
    prompt: "There's been a change in your emotional honesty. Is there something you're not ready to face?",
    threshold: { minIntensity: 45 },
    insightTag: 'honesty-shift',
    priority: 8
  },
  {
    id: 'ts7',
    category: 'tone_shift',
    prompt: "Your entries have a different energy lately. What's influencing this change?",
    threshold: { minIntensity: 25 },
    insightTag: 'energy-shift',
    priority: 4
  },
  {
    id: 'ts8',
    category: 'tone_shift',
    prompt: "You're using fewer feeling words recently. How connected do you feel to your emotions right now?",
    threshold: { minIntensity: 30 },
    insightTag: 'emotion-disconnect',
    priority: 7
  },
  {
    id: 'ts9',
    category: 'tone_shift',
    prompt: "Your writing suggests you might be going through a transition. What's shifting for you?",
    threshold: { minIntensity: 35 },
    insightTag: 'transition-phase',
    priority: 6
  },
  {
    id: 'ts10',
    category: 'tone_shift',
    prompt: "The depth of your self-reflection has changed. What's your relationship with introspection like right now?",
    threshold: { minIntensity: 30 },
    insightTag: 'introspection-shift',
    priority: 5
  },

  // Growth Edge Detection
  {
    id: 'ge1',
    category: 'growth_edge',
    prompt: "You haven't selected '{emotion}' in {days} days. Sometimes growth happens when we explore what we avoid.",
    threshold: { dayWindow: 21 },
    insightTag: 'avoidance-{emotion}',
    priority: 7
  },
  {
    id: 'ge2',
    category: 'growth_edge',
    prompt: "You often choose 'stressed' - are there other words that might capture what you're feeling?",
    threshold: { minFrequency: 5, dayWindow: 7 },
    insightTag: 'vocabulary-expansion',
    priority: 6
  },
  {
    id: 'ge3',
    category: 'growth_edge',
    prompt: "I notice you rarely explore positive emotions deeply. What happens when you let yourself feel joy?",
    threshold: { minIntensity: 30 },
    insightTag: 'positive-avoidance',
    priority: 7
  },
  {
    id: 'ge4',
    category: 'growth_edge',
    prompt: "You're at the edge of a breakthrough with {theme}. What's one small step forward?",
    threshold: { minIntensity: 40 },
    insightTag: 'breakthrough-{theme}',
    priority: 8
  },
  {
    id: 'ge5',
    category: 'growth_edge',
    prompt: "Your emotional vocabulary is expanding. What new feeling words resonate with you?",
    threshold: { minIntensity: 25 },
    insightTag: 'vocabulary-growth',
    priority: 5
  },
  {
    id: 'ge6',
    category: 'growth_edge',
    prompt: "You're developing deeper self-awareness. What patterns are you starting to see?",
    threshold: { minIntensity: 35 },
    insightTag: 'awareness-growth',
    priority: 6
  },
  {
    id: 'ge7',
    category: 'growth_edge',
    prompt: "There's an emotion you seem to circle around but not name. Can you give it words?",
    threshold: { minFrequency: 3, dayWindow: 14 },
    insightTag: 'unnamed-emotion',
    priority: 8
  },
  {
    id: 'ge8',
    category: 'growth_edge',
    prompt: "You're ready to explore something deeper. What have you been preparing to face?",
    threshold: { minIntensity: 40 },
    insightTag: 'readiness-deeper',
    priority: 7
  },
  {
    id: 'ge9',
    category: 'growth_edge',
    prompt: "Your comfort zone with emotions is expanding. Which feeling would you like to understand better?",
    threshold: { minIntensity: 30 },
    insightTag: 'comfort-expansion',
    priority: 5
  },
  {
    id: 'ge10',
    category: 'growth_edge',
    prompt: "You're developing emotional courage. What vulnerable truth wants to be expressed?",
    threshold: { minIntensity: 35 },
    insightTag: 'emotional-courage',
    priority: 7
  },

  // Supportive Invitations
  {
    id: 'si1',
    category: 'supportive_invitation',
    prompt: "Would you like to place a phrase here for when you return to this feeling?",
    threshold: { minFrequency: 2 },
    insightTag: 'anchor-phrase',
    priority: 4
  },
  {
    id: 'si2',
    category: 'supportive_invitation',
    prompt: "This theme seems important to you. Would you like to give it a name?",
    threshold: { minFrequency: 3, dayWindow: 7 },
    insightTag: 'theme-naming',
    priority: 5
  },
  {
    id: 'si3',
    category: 'supportive_invitation',
    prompt: "Your emotional awareness has grown - what would you tell someone just starting this journey?",
    threshold: { minIntensity: 40 },
    insightTag: 'wisdom-sharing',
    priority: 6
  },
  {
    id: 'si4',
    category: 'supportive_invitation',
    prompt: "You've been so honest in your reflections. How does it feel to witness your own growth?",
    threshold: { minIntensity: 35 },
    insightTag: 'growth-acknowledgment',
    priority: 5
  },
  {
    id: 'si5',
    category: 'supportive_invitation',
    prompt: "Would you like to write a compassionate message to yourself for difficult days?",
    threshold: { minFrequency: 2 },
    insightTag: 'self-compassion',
    priority: 7
  },
  {
    id: 'si6',
    category: 'supportive_invitation',
    prompt: "You're building a beautiful practice. What ritual would support your reflection time?",
    threshold: { minIntensity: 30 },
    insightTag: 'ritual-building',
    priority: 4
  },
  {
    id: 'si7',
    category: 'supportive_invitation',
    prompt: "Your insights about {theme} are profound. Would you like to capture this wisdom?",
    threshold: { minFrequency: 2 },
    insightTag: 'wisdom-capture',
    priority: 6
  },
  {
    id: 'si8',
    category: 'supportive_invitation',
    prompt: "You're creating a map of your inner world. What territory would you like to explore next?",
    threshold: { minIntensity: 25 },
    insightTag: 'exploration-invitation',
    priority: 5
  },
  {
    id: 'si9',
    category: 'supportive_invitation',
    prompt: "Your journey is unique. What aspect of your growth are you most proud of?",
    threshold: { minIntensity: 30 },
    insightTag: 'pride-reflection',
    priority: 5
  },
  {
    id: 'si10',
    category: 'supportive_invitation',
    prompt: "You've developed such insight. What question would you ask your future self?",
    threshold: { minIntensity: 35 },
    insightTag: 'future-dialogue',
    priority: 6
  },

  // Additional Whisper Prompts
  {
    id: 'wp1',
    category: 'pattern_repetition',
    prompt: "You keep returning to {theme}. Is it possible there's something here you're not yet ready to change — or maybe not ready to accept?",
    threshold: { minFrequency: 5, dayWindow: 14 },
    insightTag: 'acceptance-readiness-{theme}',
    priority: 9
  },
  {
    id: 'wp2',
    category: 'growth_edge',
    prompt: "You haven't touched {emotion} in a while. Is it still with you — just quiet? Or are you protecting something important beneath it?",
    threshold: { dayWindow: 14 },
    insightTag: 'emotion-protection-{emotion}',
    priority: 8
  },
  {
    id: 'wp3',
    category: 'tone_shift',
    prompt: "Your words seem fewer lately. Is it harder to express yourself, or are you entering a quieter kind of reflection?",
    threshold: { minIntensity: 35 },
    insightTag: 'expression-quieting',
    priority: 7
  },
  {
    id: 'wp4',
    category: 'tone_shift',
    prompt: "What you said and how it felt may not fully match. Is there a part of you trying to sound okay, even when something isn't?",
    threshold: { minIntensity: 40 },
    insightTag: 'emotional-mismatch',
    priority: 9
  },
  {
    id: 'wp5',
    category: 'tone_shift',
    prompt: "You've been hard on yourself lately. Would you speak this way to someone you care about?",
    threshold: { minIntensity: 35 },
    insightTag: 'self-compassion-check',
    priority: 8
  },
  {
    id: 'wp6',
    category: 'pattern_repetition',
    prompt: "You often use this phrase: '{phrase}'. Would you like to give this pattern a name that feels meaningful to you?",
    threshold: { minFrequency: 4, dayWindow: 14 },
    insightTag: 'phrase-naming-{phrase}',
    priority: 6
  },
  {
    id: 'wp7',
    category: 'growth_edge',
    prompt: "You've been deepening your awareness. What would you tell someone just beginning to feel what you've begun to feel?",
    threshold: { minIntensity: 60 },
    insightTag: 'wisdom-sharing-growth',
    priority: 7
  },
  
  // Voice-aware prompts
  {
    id: 'v1',
    category: 'supportive_invitation',
    prompt: "Your voice carried strong emotion today. How are you feeling now?",
    threshold: { minFrequency: 1 },
    insightTag: 'voice-emotion',
    priority: 8
  },
  {
    id: 'v2',
    category: 'supportive_invitation',
    prompt: "Sometimes speaking helps us understand our feelings better. What did you discover?",
    threshold: { minFrequency: 1 },
    insightTag: 'voice-discovery',
    priority: 7
  },
  {
    id: 'v3',
    category: 'supportive_invitation',
    prompt: "I noticed you chose to speak rather than write. What made that feel right today?",
    threshold: { minFrequency: 1 },
    insightTag: 'voice-choice',
    priority: 6
  },
  {
    id: 'v4',
    category: 'pattern_repetition',
    prompt: "You've been using voice entries when feeling {emotion}. Does speaking help process this emotion?",
    threshold: { minFrequency: 3 },
    insightTag: 'voice-pattern-{emotion}',
    priority: 7
  },
  {
    id: 'v5',
    category: 'growth_edge',
    prompt: "Your voice entries are becoming more open. What's changed in how you express yourself?",
    threshold: { minFrequency: 5 },
    insightTag: 'voice-openness',
    priority: 8
  }
];

// Rest Mode Prompts - gentle, non-evaluative
const REST_MODE_PROMPTS: InsightPrompt[] = [
  {
    id: 'rm1',
    category: 'supportive_invitation',
    prompt: "Just checking in with you. No need to analyze or improve anything today.",
    threshold: { minFrequency: 0 },
    insightTag: 'rest-checkin',
    priority: 10
  },
  {
    id: 'rm2',
    category: 'supportive_invitation',
    prompt: "What would feel nourishing to notice about this moment?",
    threshold: { minFrequency: 0 },
    insightTag: 'rest-nourish',
    priority: 10
  },
  {
    id: 'rm3',
    category: 'supportive_invitation',
    prompt: "It's okay to just feel what you're feeling.",
    threshold: { minFrequency: 0 },
    insightTag: 'rest-feel',
    priority: 10
  },
  {
    id: 'rm4',
    category: 'supportive_invitation',
    prompt: "What needs witnessing today, without fixing?",
    threshold: { minFrequency: 0 },
    insightTag: 'rest-witness',
    priority: 10
  },
  {
    id: 'rm5',
    category: 'supportive_invitation',
    prompt: "Your presence here is enough.",
    threshold: { minFrequency: 0 },
    insightTag: 'rest-presence',
    priority: 10
  },
  {
    id: 'rm6',
    category: 'supportive_invitation',
    prompt: "It's okay to just speak it aloud. No one needs to see it but you.",
    threshold: { minFrequency: 0 },
    insightTag: 'rest-voice',
    priority: 10
  }
];

// Calculate derived features for a check-in
export function calculateDerivedFeatures(checkin: any): Partial<EnhancedCheckinData> {
  const text = `${checkin.reflection || ''} ${checkin.thoughts || ''}`;
  
  // Entry length
  const entryLength = text.length;
  
  // Vocabulary richness (unique words / total words)
  const words = text.toLowerCase().split(/\s+/).filter(w => w.length > 2);
  const uniqueWords = new Set(words);
  const vocabularyRichness = words.length > 0 ? (uniqueWords.size / words.length) * 100 : 0;
  
  // Sentiment score
  const sentimentResult = sentiment.analyze(text);
  const sentimentScore = sentimentResult.score;
  
  // Tone-paradox score (how much the mood conflicts with the text sentiment)
  const moodSentiment = getMoodSentiment(checkin.mood);
  const textSentiment = sentimentScore > 0 ? 'positive' : sentimentScore < 0 ? 'negative' : 'neutral';
  const toneParadoxScore = calculateParadoxScore(moodSentiment, textSentiment);
  
  return {
    entryLength,
    vocabularyRichness: Math.round(vocabularyRichness),
    sentimentScore,
    toneParadoxScore
  };
}

function getMoodSentiment(mood: string): 'positive' | 'negative' | 'neutral' {
  const positive = ['happy', 'excited', 'grateful', 'calm'];
  const negative = ['sad', 'angry', 'anxious', 'stressed', 'overwhelmed'];
  
  if (positive.includes(mood)) return 'positive';
  if (negative.includes(mood)) return 'negative';
  return 'neutral';
}

function calculateParadoxScore(moodSentiment: string, textSentiment: string): number {
  if (moodSentiment === textSentiment || moodSentiment === 'neutral' || textSentiment === 'neutral') {
    return 0;
  }
  return 100; // Complete paradox
}

// Detect patterns in user's check-ins
export async function detectPatterns(checkins: EnhancedCheckinData[]): Promise<PatternDetection[]> {
  const patterns: PatternDetection[] = [];
  
  // Theme repetition detection
  const themeFrequency = new Map<string, number>();
  const emotionFrequency = new Map<string, number>();
  const dayPatterns = new Map<string, Map<string, number>>();
  const phraseFrequency = new Map<string, number>();
  
  // Analyze last 30 days
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  
  const recentCheckins = checkins.filter(c => new Date(c.date) >= thirtyDaysAgo);
  
  recentCheckins.forEach(checkin => {
    // Extract themes (simple keyword extraction)
    const text = `${checkin.reflection || ''} ${checkin.thoughts || ''}`.toLowerCase();
    const themes = extractThemes(text);
    
    themes.forEach(theme => {
      themeFrequency.set(theme, (themeFrequency.get(theme) || 0) + 1);
    });
    
    // Track emotion frequency
    emotionFrequency.set(checkin.mood, (emotionFrequency.get(checkin.mood) || 0) + 1);
    
    // Track day patterns
    const day = new Date(checkin.date).toLocaleDateString('en-US', { weekday: 'long' });
    if (!dayPatterns.has(day)) dayPatterns.set(day, new Map());
    const dayEmotions = dayPatterns.get(day)!;
    dayEmotions.set(checkin.mood, (dayEmotions.get(checkin.mood) || 0) + 1);
    
    // Extract repeated phrases (3-5 word combinations)
    const phrases = extractPhrases(text);
    phrases.forEach(phrase => {
      phraseFrequency.set(phrase, (phraseFrequency.get(phrase) || 0) + 1);
    });
  });
  
  // Convert to pattern detections
  themeFrequency.forEach((frequency, theme) => {
    if (frequency >= 3) {
      patterns.push({
        type: 'repetition',
        pattern: `theme:${theme}`,
        frequency,
        lastOccurrence: new Date().toISOString(),
        intensity: Math.min(frequency * 20, 100),
        metadata: { theme }
      });
    }
  });
  
  // Detect emotional cycles
  dayPatterns.forEach((emotions, day) => {
    emotions.forEach((frequency, emotion) => {
      if (frequency >= 2) {
        patterns.push({
          type: 'emotional_cycle',
          pattern: `${emotion}-${day}`,
          frequency,
          lastOccurrence: new Date().toISOString(),
          intensity: Math.min(frequency * 25, 100),
          metadata: { emotion, day }
        });
      }
    });
  });
  
  // Detect tone shifts
  if (recentCheckins.length >= 5) {
    const recentAvgLength = recentCheckins.slice(-5).reduce((sum, c) => sum + c.entryLength, 0) / 5;
    const overallAvgLength = recentCheckins.reduce((sum, c) => sum + c.entryLength, 0) / recentCheckins.length;
    
    if (recentAvgLength < overallAvgLength * 0.6) {
      patterns.push({
        type: 'toneShift',
        pattern: 'brevity-increase',
        frequency: 1,
        lastOccurrence: new Date().toISOString(),
        intensity: Math.round((1 - recentAvgLength / overallAvgLength) * 100)
      });
    }
  }
  
  // Detect growth edges (avoided emotions)
  const allEmotions = ['happy', 'sad', 'anxious', 'angry', 'calm', 'excited', 'stressed', 'tired', 'grateful', 'overwhelmed'];
  const usedEmotions = new Set(recentCheckins.map(c => c.mood));
  
  allEmotions.forEach(emotion => {
    if (!usedEmotions.has(emotion)) {
      patterns.push({
        type: 'growthEdge',
        pattern: `avoidance:${emotion}`,
        frequency: 0,
        lastOccurrence: new Date().toISOString(),
        intensity: 50,
        metadata: { emotion, daysAvoided: 30 }
      });
    }
  });
  
  // Detect repeated phrases
  phraseFrequency.forEach((frequency, phrase) => {
    if (frequency >= 3 && phrase.split(' ').length >= 3) {
      patterns.push({
        type: 'repetition',
        pattern: `phrase:${phrase}`,
        frequency,
        lastOccurrence: new Date().toISOString(),
        intensity: Math.min(frequency * 25, 100),
        metadata: { phrase }
      });
    }
  });
  
  // Detect self-criticism patterns
  const selfCriticismCount = recentCheckins.filter(c => {
    const text = `${c.reflection || ''} ${c.thoughts || ''}`.toLowerCase();
    return detectSelfCriticism(text);
  }).length;
  
  if (selfCriticismCount >= 3) {
    patterns.push({
      type: 'toneShift',
      pattern: 'self-criticism',
      frequency: selfCriticismCount,
      lastOccurrence: new Date().toISOString(),
      intensity: Math.min(selfCriticismCount * 15, 100),
      metadata: { selfCriticismCount }
    });
  }
  
  // Detect emotional paradox patterns
  const paradoxCount = recentCheckins.filter(c => c.toneParadoxScore > 50).length;
  if (paradoxCount >= 2) {
    patterns.push({
      type: 'toneShift',
      pattern: 'emotional-paradox',
      frequency: paradoxCount,
      lastOccurrence: new Date().toISOString(),
      intensity: Math.min(paradoxCount * 20, 100),
      metadata: { paradoxCount }
    });
  }
  
  // Detect voice entry patterns
  const voiceEntries = recentCheckins.filter(c => (c as any).entryType === 'voice');
  if (voiceEntries.length > 0) {
    // Check if voice is used for specific emotions
    const voiceEmotions = new Map<string, number>();
    voiceEntries.forEach(entry => {
      const count = voiceEmotions.get(entry.mood) || 0;
      voiceEmotions.set(entry.mood, count + 1);
    });
    
    // Find dominant voice emotion
    let maxVoiceEmotion = '';
    let maxVoiceCount = 0;
    voiceEmotions.forEach((count, emotion) => {
      if (count > maxVoiceCount) {
        maxVoiceCount = count;
        maxVoiceEmotion = emotion;
      }
    });
    
    if (maxVoiceCount >= 3) {
      patterns.push({
        type: 'repetition',
        pattern: 'voice-emotion-preference',
        frequency: maxVoiceCount,
        lastOccurrence: voiceEntries[voiceEntries.length - 1].date,
        intensity: Math.min(maxVoiceCount * 20, 100),
        metadata: { emotion: maxVoiceEmotion, entryType: 'voice' }
      });
    }
    
    // Check voice usage trend
    const voiceRatio = voiceEntries.length / recentCheckins.length;
    if (voiceRatio > 0.5) {
      patterns.push({
        type: 'toneShift',
        pattern: 'voice-preference',
        frequency: voiceEntries.length,
        lastOccurrence: new Date().toISOString(),
        intensity: Math.round(voiceRatio * 100),
        metadata: { voiceRatio, totalVoice: voiceEntries.length }
      });
    }
  }
  
  return patterns;
}

// Simple theme extraction
function extractThemes(text: string): string[] {
  const themes: string[] = [];
  const themeKeywords = {
    work: ['work', 'job', 'boss', 'colleague', 'office', 'career', 'meeting', 'deadline'],
    relationship: ['partner', 'friend', 'family', 'mother', 'father', 'spouse', 'love'],
    health: ['health', 'sleep', 'tired', 'sick', 'doctor', 'pain', 'energy'],
    money: ['money', 'bills', 'debt', 'salary', 'financial', 'budget'],
    self: ['myself', 'identity', 'worth', 'confidence', 'growth', 'change']
  };
  
  Object.entries(themeKeywords).forEach(([theme, keywords]) => {
    if (keywords.some(keyword => text.includes(keyword))) {
      themes.push(theme);
    }
  });
  
  return themes;
}

// Extract meaningful phrases from text
function extractPhrases(text: string): string[] {
  const phrases: string[] = [];
  const words = text.split(/\s+/).filter(w => w.length > 2);
  
  // Extract 3-5 word phrases
  for (let len = 3; len <= 5; len++) {
    for (let i = 0; i <= words.length - len; i++) {
      const phrase = words.slice(i, i + len).join(' ');
      // Filter out phrases with common words only
      if (!/^(the|and|but|for|with|this|that|have|from|they|what|when|where|which|their|would|could|should|been|being|because|about|after|before|during|without)+$/.test(phrase)) {
        phrases.push(phrase);
      }
    }
  }
  
  return phrases;
}

// Detect self-critical language
function detectSelfCriticism(text: string): boolean {
  const selfCriticalPatterns = [
    /i('m| am) (stupid|dumb|worthless|useless|pathetic|weak|failure)/i,
    /i (can't|cannot|couldn't) (do anything|get it right|succeed)/i,
    /i('m| am) not (good enough|smart enough|strong enough)/i,
    /i (hate|despise|loathe) myself/i,
    /i('m| am) (always|never) (failing|messing up|screwing up)/i,
    /what('s| is) wrong with me/i,
    /i('m| am) so (bad|terrible|awful) at/i,
    /i (don't|do not) deserve/i,
    /i('m| am) (too|so) (hard on myself|critical)/i
  ];
  
  return selfCriticalPatterns.some(pattern => pattern.test(text));
}

// Select the most appropriate prompt based on patterns
export async function selectInsightPrompt(
  patterns: PatternDetection[],
  promptHistory: any[],
  quarterContext?: any
): Promise<InsightPrompt | null> {
  const settings = await getSettings();
  
  // Don't show prompts if user has disabled them
  if (!settings.sentimentAnalysisEnabled) return null;
  
  // Use Rest Mode prompts if Rest Mode is enabled
  if (settings.restMode) {
    // Random selection from Rest Mode prompts
    const randomIndex = Math.floor(Math.random() * REST_MODE_PROMPTS.length);
    return REST_MODE_PROMPTS[randomIndex];
  }
  
  // Filter out prompts shown in the last 24 hours
  const recentPromptIds = promptHistory
    .filter(p => new Date(p.shownAt) > new Date(Date.now() - 24 * 60 * 60 * 1000))
    .map(p => p.promptId);
  
  // Get all prompts including quarter-aware ones
  const allPrompts = getAllPromptsWithQuarterContext(quarterContext);
  
  // Score and rank applicable prompts
  const applicablePrompts: { prompt: InsightPrompt; score: number }[] = [];
  
  allPrompts.forEach(prompt => {
    if (recentPromptIds.includes(prompt.id)) return;
    
    let score = 0;
    let applicable = false;
    
    // Check if pattern is archived
    const isArchived = patterns.some(pattern => 
      quarterContext?.archivedThemes?.some((theme: string) => 
        pattern.metadata?.theme === theme || pattern.pattern.includes(theme)
      )
    );
    if (isArchived && prompt.id !== 'ar1') return; // Only show re-emergence prompt for archived themes
    
    patterns.forEach(pattern => {
      // Check if pattern matches prompt criteria
      if (prompt.category === 'pattern_repetition' && pattern.type === 'repetition') {
        if (prompt.threshold.minFrequency && pattern.frequency >= prompt.threshold.minFrequency) {
          // Special handling for phrase patterns
          if (prompt.id === 'wp6' && pattern.pattern.startsWith('phrase:')) {
            applicable = true;
            score += pattern.intensity * prompt.priority / 10;
          } else if (prompt.id === 'ar1' && isArchived) {
            // Archived pattern re-emergence
            applicable = true;
            score += 100; // High priority
          } else if (!pattern.pattern.startsWith('phrase:')) {
            applicable = true;
            score += pattern.intensity * prompt.priority / 10;
          }
        }
      } else if (prompt.category === 'tone_shift' && pattern.type === 'toneShift') {
        if (prompt.threshold.minIntensity && pattern.intensity >= prompt.threshold.minIntensity) {
          // Special handling for self-criticism and emotional paradox
          if (prompt.id === 'wp5' && pattern.pattern === 'self-criticism') {
            applicable = true;
            score += pattern.intensity * prompt.priority / 10;
          } else if (prompt.id === 'wp4' && pattern.pattern === 'emotional-paradox') {
            applicable = true;
            score += pattern.intensity * prompt.priority / 10;
          } else if (!['self-criticism', 'emotional-paradox'].includes(pattern.pattern)) {
            applicable = true;
            score += pattern.intensity * prompt.priority / 10;
          }
        }
      } else if (prompt.category === 'growth_edge' && pattern.type === 'growthEdge') {
        applicable = true;
        score += pattern.intensity * prompt.priority / 10;
      }
    });
    
    // Check quarter-specific prompts
    if (quarterContext && prompt.id.startsWith('q')) {
      if (quarterContext.growthWords?.length > 0) {
        applicable = true;
        score += prompt.priority * 10;
      }
    }
    
    if (applicable) {
      applicablePrompts.push({ prompt, score });
    }
  });
  
  // Sort by score and return highest
  applicablePrompts.sort((a, b) => b.score - a.score);
  
  return applicablePrompts[0]?.prompt || null;
}

// Format prompt with pattern data
export function formatPrompt(prompt: InsightPrompt, patterns: PatternDetection[]): string {
  let formatted = prompt.prompt;
  
  // Replace placeholders with actual data
  patterns.forEach(pattern => {
    if (pattern.metadata) {
      Object.entries(pattern.metadata).forEach(([key, value]) => {
        formatted = formatted.replace(new RegExp(`{${key}}`, 'g'), String(value));
      });
    }
    
    // Special handling for phrase patterns
    if (pattern.pattern.startsWith('phrase:')) {
      const phrase = pattern.pattern.substring(7); // Remove 'phrase:' prefix
      formatted = formatted.replace('{phrase}', phrase);
    }
    
    formatted = formatted.replace('{frequency}', String(pattern.frequency));
  });
  
  // Add ordinal numbers
  formatted = formatted.replace('{ordinal}', getOrdinal(patterns[0]?.frequency || 1));
  
  return formatted;
}

function getOrdinal(n: number): string {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

// Store insight patterns for future analysis
export async function storeInsightPattern(
  promptId: string,
  response?: string
): Promise<void> {
  const patternsRaw = await AsyncStorage.getItem(INSIGHTS_KEY);
  const patterns: UserInsightPattern = patternsRaw ? JSON.parse(patternsRaw) : {
    patterns: [],
    promptHistory: [],
    lastAnalysis: new Date().toISOString()
  };
  
  patterns.promptHistory.push({
    promptId,
    shownAt: new Date().toISOString(),
    response
  });
  
  // Keep only last 100 prompts
  if (patterns.promptHistory.length > 100) {
    patterns.promptHistory = patterns.promptHistory.slice(-100);
  }
  
  await AsyncStorage.setItem(INSIGHTS_KEY, JSON.stringify(patterns));
}

// Main insight engine function
export async function getInsightPrompt(): Promise<{
  prompt: string;
  promptId: string;
  insightTag: string;
} | null> {
  try {
    // Get check-ins
    const checkinsRaw = await AsyncStorage.getItem(CHECKINS_KEY);
    const checkins = checkinsRaw ? JSON.parse(checkinsRaw) : [];
    
    if (checkins.length < 3) return null; // Need minimum data
    
    // Check if Enhanced AI Mode or Rest Mode is enabled
    const settings = await getSettings();
    const enhancedMode = settings.enhancedAIMode || false;
    const restMode = settings.restMode || false;
    
    // Get quarterly review data for context
    const quarterlyReviews = await getQuarterlyReviews();
    const currentQuarterReview = quarterlyReviews[quarterlyReviews.length - 1];
    const quarterContext = getQuarterContext(currentQuarterReview);
    
    // Skip pattern detection in Rest Mode
    let patterns: PatternDetection[] = [];
    
    if (!restMode) {
      // Enhance check-ins with derived features
      const enhancedCheckins: EnhancedCheckinData[] = checkins.map((c: any) => ({
        ...c,
        ...calculateDerivedFeatures(c)
      }));
      
      // Detect patterns
      patterns = await detectPatterns(enhancedCheckins);
      
      // Enhanced mode: Detect additional advanced patterns
      if (enhancedMode) {
        const advancedPatterns = await detectAdvancedPatterns(enhancedCheckins);
        patterns.push(...advancedPatterns);
      }
      
      if (patterns.length === 0) return null;
    }
    
    // Get prompt history
    const insightRaw = await AsyncStorage.getItem(INSIGHTS_KEY);
    const insights = insightRaw ? JSON.parse(insightRaw) : { promptHistory: [] };
    
    // Select best prompt with quarter context
    const selectedPrompt = await selectInsightPrompt(patterns, insights.promptHistory, quarterContext);
    
    if (!selectedPrompt) return null;
    
    // Format prompt with quarter awareness (or use as-is for Rest Mode)
    const formattedPrompt = restMode 
      ? selectedPrompt.prompt 
      : formatPromptWithQuarterContext(selectedPrompt, patterns, quarterContext);
    
    // Generate insight tag
    let insightTag = selectedPrompt.insightTag;
    patterns[0]?.metadata && Object.entries(patterns[0].metadata).forEach(([key, value]) => {
      insightTag = insightTag.replace(`{${key}}`, String(value));
    });
    
    return {
      prompt: formattedPrompt,
      promptId: selectedPrompt.id,
      insightTag
    };
  } catch (error) {
    console.error('Error in insight engine:', error);
    return null;
  }
}

// Advanced pattern detection for Enhanced AI Mode
export async function detectAdvancedPatterns(checkins: EnhancedCheckinData[]): Promise<PatternDetection[]> {
  const patterns: PatternDetection[] = [];
  
  // 1. Emotional Complexity Analysis
  const emotionalComplexity = analyzeEmotionalComplexity(checkins);
  if (emotionalComplexity.isComplex) {
    patterns.push({
      type: 'growthEdge',
      pattern: 'emotional-complexity',
      frequency: emotionalComplexity.occurrences,
      lastOccurrence: new Date().toISOString(),
      intensity: emotionalComplexity.intensity,
      metadata: { 
        layers: emotionalComplexity.layers,
        description: emotionalComplexity.description 
      }
    });
  }
  
  // 2. Resistance Pattern Detection
  const resistancePatterns = detectResistancePatterns(checkins);
  resistancePatterns.forEach(rp => patterns.push(rp));
  
  // 3. Growth Trajectory Analysis
  const growthTrajectory = analyzeGrowthTrajectory(checkins);
  if (growthTrajectory.significant) {
    patterns.push({
      type: 'growthEdge',
      pattern: 'growth-trajectory',
      frequency: growthTrajectory.milestones,
      lastOccurrence: new Date().toISOString(),
      intensity: growthTrajectory.acceleration,
      metadata: { 
        direction: growthTrajectory.direction,
        nextStep: growthTrajectory.nextStep 
      }
    });
  }
  
  // 4. Shadow Work Indicators
  const shadowIndicators = detectShadowWork(checkins);
  shadowIndicators.forEach(si => patterns.push(si));
  
  // 5. Integration Opportunities
  const integrationOps = findIntegrationOpportunities(checkins);
  integrationOps.forEach(io => patterns.push(io));
  
  return patterns;
}

function analyzeEmotionalComplexity(checkins: EnhancedCheckinData[]): any {
  let complexityScore = 0;
  let occurrences = 0;
  const layers: string[] = [];
  
  checkins.forEach(checkin => {
    // Check for multiple emotional layers in text
    const text = `${checkin.reflection || ''} ${checkin.thoughts || ''}`.toLowerCase();
    const emotionWords = extractEmotionWords(text);
    
    if (emotionWords.length > 2) {
      complexityScore += emotionWords.length * 10;
      occurrences++;
      
      // Check for conflicting emotions
      if (hasConflictingEmotions(emotionWords)) {
        complexityScore += 20;
        layers.push('conflicting emotions');
      }
    }
    
    // Check for meta-emotions (feelings about feelings)
    if (/feel (guilty|ashamed|angry|frustrated) about feeling/i.test(text)) {
      complexityScore += 30;
      layers.push('meta-emotions');
    }
  });
  
  return {
    isComplex: complexityScore > 50,
    occurrences,
    intensity: Math.min(complexityScore, 100),
    layers,
    description: 'Multiple emotional layers present in your reflections'
  };
}

function detectResistancePatterns(checkins: EnhancedCheckinData[]): PatternDetection[] {
  const patterns: PatternDetection[] = [];
  let avoidanceCount = 0;
  let surfaceLevelCount = 0;
  
  checkins.slice(-10).forEach(checkin => {
    const text = `${checkin.reflection || ''} ${checkin.thoughts || ''}`.toLowerCase();
    
    // Avoidance language
    if (/don't want to (think|talk|deal|face)/i.test(text) || 
        /not ready to/i.test(text) ||
        /can't go there/i.test(text)) {
      avoidanceCount++;
    }
    
    // Surface level responses
    if (checkin.entryLength < 100 && checkin.vocabularyRichness < 30) {
      surfaceLevelCount++;
    }
  });
  
  if (avoidanceCount >= 2) {
    patterns.push({
      type: 'toneShift',
      pattern: 'avoidance-resistance',
      frequency: avoidanceCount,
      lastOccurrence: new Date().toISOString(),
      intensity: avoidanceCount * 25,
      metadata: { type: 'emotional avoidance' }
    });
  }
  
  if (surfaceLevelCount >= 4) {
    patterns.push({
      type: 'toneShift',
      pattern: 'surface-resistance',
      frequency: surfaceLevelCount,
      lastOccurrence: new Date().toISOString(),
      intensity: surfaceLevelCount * 15,
      metadata: { type: 'depth resistance' }
    });
  }
  
  return patterns;
}

function analyzeGrowthTrajectory(checkins: EnhancedCheckinData[]): any {
  const trajectory = {
    significant: false,
    milestones: 0,
    acceleration: 0,
    direction: 'neutral',
    nextStep: ''
  };
  
  if (checkins.length < 10) return trajectory;
  
  // Compare early vs recent emotional vocabulary
  const early = checkins.slice(0, 5);
  const recent = checkins.slice(-5);
  
  const earlyVocab = early.reduce((sum, c) => sum + c.vocabularyRichness, 0) / 5;
  const recentVocab = recent.reduce((sum, c) => sum + c.vocabularyRichness, 0) / 5;
  
  const earlyLength = early.reduce((sum, c) => sum + c.entryLength, 0) / 5;
  const recentLength = recent.reduce((sum, c) => sum + c.entryLength, 0) / 5;
  
  if (recentVocab > earlyVocab * 1.2 && recentLength > earlyLength * 1.3) {
    trajectory.significant = true;
    trajectory.direction = 'expanding';
    trajectory.acceleration = Math.round((recentVocab / earlyVocab - 1) * 100);
    trajectory.milestones = Math.floor(checkins.length / 10);
    trajectory.nextStep = 'Exploring shadow aspects and integration';
  } else if (recentVocab < earlyVocab * 0.8) {
    trajectory.significant = true;
    trajectory.direction = 'consolidating';
    trajectory.acceleration = 20;
    trajectory.milestones = Math.floor(checkins.length / 15);
    trajectory.nextStep = 'Gentle re-engagement with depth';
  }
  
  return trajectory;
}

function detectShadowWork(checkins: EnhancedCheckinData[]): PatternDetection[] {
  const patterns: PatternDetection[] = [];
  let shadowCount = 0;
  let projectionCount = 0;
  
  checkins.forEach(checkin => {
    const text = `${checkin.reflection || ''} ${checkin.thoughts || ''}`.toLowerCase();
    
    // Shadow indicators
    if (/hate it when others/i.test(text) ||
        /can't stand people who/i.test(text) ||
        /triggers me when/i.test(text)) {
      shadowCount++;
    }
    
    // Projection patterns
    if (/they always/i.test(text) && /never understand/i.test(text)) {
      projectionCount++;
    }
  });
  
  if (shadowCount >= 2) {
    patterns.push({
      type: 'growthEdge',
      pattern: 'shadow-work-opportunity',
      frequency: shadowCount,
      lastOccurrence: new Date().toISOString(),
      intensity: shadowCount * 20,
      metadata: { 
        type: 'shadow integration',
        insight: 'What we resist in others often reflects our own disowned parts'
      }
    });
  }
  
  return patterns;
}

function findIntegrationOpportunities(checkins: EnhancedCheckinData[]): PatternDetection[] {
  const patterns: PatternDetection[] = [];
  
  // Look for split aspects (e.g., professional vs personal self)
  const workMentions = checkins.filter(c => 
    c.reflection?.toLowerCase().includes('work') || 
    c.thoughts?.toLowerCase().includes('work')
  ).length;
  
  const personalMentions = checkins.filter(c => 
    c.reflection?.toLowerCase().includes('personal') || 
    c.thoughts?.toLowerCase().includes('myself')
  ).length;
  
  if (workMentions > 5 && personalMentions > 5) {
    patterns.push({
      type: 'growthEdge',
      pattern: 'integration-opportunity',
      frequency: Math.min(workMentions, personalMentions),
      lastOccurrence: new Date().toISOString(),
      intensity: 60,
      metadata: { 
        type: 'work-life integration',
        insight: 'Opportunity to bridge professional and personal aspects of self'
      }
    });
  }
  
  return patterns;
}

function extractEmotionWords(text: string): string[] {
  const emotionWords: string[] = [];
  const emotions = [
    'happy', 'sad', 'angry', 'anxious', 'scared', 'excited', 'grateful',
    'frustrated', 'disappointed', 'hopeful', 'lonely', 'overwhelmed',
    'content', 'peaceful', 'restless', 'guilty', 'ashamed', 'proud'
  ];
  
  emotions.forEach(emotion => {
    if (text.includes(emotion)) {
      emotionWords.push(emotion);
    }
  });
  
  return emotionWords;
}

function hasConflictingEmotions(emotions: string[]): boolean {
  const conflicts = [
    ['happy', 'sad'],
    ['excited', 'anxious'],
    ['peaceful', 'restless'],
    ['grateful', 'frustrated']
  ];
  
  return conflicts.some(([e1, e2]) => 
    emotions.includes(e1) && emotions.includes(e2)
  );
}

// Enhanced recommendation generation for deeper insights
export async function generateEnhancedRecommendations(checkins: EnhancedCheckinData[]): Promise<string[]> {
  const recommendations: string[] = [];
  const patterns = await detectPatterns(checkins);
  const advancedPatterns = await detectAdvancedPatterns(checkins);
  
  // Combine all patterns
  const allPatterns = [...patterns, ...advancedPatterns];
  
  // Generate personalized recommendations based on patterns
  allPatterns.forEach(pattern => {
    if (pattern.type === 'growthEdge' && pattern.pattern === 'emotional-complexity') {
      recommendations.push(
        'Consider exploring the different parts of yourself that hold conflicting emotions. What would they say to each other?'
      );
    }
    
    if (pattern.pattern === 'shadow-work-opportunity') {
      recommendations.push(
        'Notice what bothers you most about others. These reactions often point to aspects of ourselves we haven\'t fully accepted.'
      );
    }
    
    if (pattern.pattern === 'growth-trajectory' && pattern.metadata?.direction === 'expanding') {
      recommendations.push(
        'Your emotional vocabulary is expanding beautifully. Consider naming the subtle shades between familiar emotions.'
      );
    }
    
    if (pattern.type === 'toneShift' && pattern.pattern === 'avoidance-resistance') {
      recommendations.push(
        'There seems to be something you\'re circling around but not quite touching. When you\'re ready, even naming the resistance can be powerful.'
      );
    }
  });
  
  return recommendations.slice(0, 3); // Return top 3 recommendations
}

// Get context from quarterly review
function getQuarterContext(review: any): any {
  if (!review) return null;
  
  const now = new Date();
  const reviewDate = new Date(review.date);
  const daysSinceReview = Math.floor((now.getTime() - reviewDate.getTime()) / (1000 * 60 * 60 * 24));
  const weeksSinceReview = Math.floor(daysSinceReview / 7);
  
  return {
    growthWords: review.sections?.nextSeasonCompass?.growthWords || [],
    archivedThemes: review.sections?.closureAndCare?.archivedThemes || [],
    continuingThemes: review.sections?.closureAndCare?.continuingThemes || [],
    quarterPhase: weeksSinceReview <= 2 ? 'early' : weeksSinceReview >= 11 ? 'late' : 'mid',
    daysSinceReview,
    messageToPastSelf: review.sections?.messageToPastSelf?.message,
    emotionalShifts: review.sections?.whatShifted?.emotionalShifts || []
  };
}

// Add quarter-aware prompts
const QUARTER_AWARE_PROMPTS: InsightPrompt[] = [
  // Early quarter prompts
  {
    id: 'qe1',
    category: 'supportive_invitation',
    prompt: "You chose to focus on {growthWord} this season. What's felt different so far?",
    threshold: { dayWindow: 14 },
    insightTag: 'quarter-early-checkin',
    priority: 8
  },
  {
    id: 'qe2',
    category: 'supportive_invitation',
    prompt: "Now that your new compass is set on {growthWord}, how are you feeling about it?",
    threshold: { dayWindow: 7 },
    insightTag: 'quarter-intention-checkin',
    priority: 7
  },
  
  // Mid quarter prompts
  {
    id: 'qm1',
    category: 'pattern_repetition',
    prompt: "Does this situation relate to your intention around {growthWord}?",
    threshold: { minFrequency: 2 },
    insightTag: 'quarter-mid-connection',
    priority: 6
  },
  {
    id: 'qm2',
    category: 'supportive_invitation',
    prompt: "How is your focus on {growthWord} showing up today?",
    threshold: { dayWindow: 30 },
    insightTag: 'quarter-mid-presence',
    priority: 5
  },
  
  // Late quarter prompts
  {
    id: 'ql1',
    category: 'supportive_invitation',
    prompt: "Have you stayed close to your intention of {growthWord} this season?",
    threshold: { dayWindow: 75 },
    insightTag: 'quarter-late-reflection',
    priority: 7
  },
  {
    id: 'ql2',
    category: 'growth_edge',
    prompt: "As this quarter winds down, what have you learned about {growthWord}?",
    threshold: { dayWindow: 80 },
    insightTag: 'quarter-late-wisdom',
    priority: 6
  },
  
  // Growth narrative awareness
  {
    id: 'gn1',
    category: 'growth_edge',
    prompt: "Earlier this year you often explored {pastTheme}. This quarter, you've shifted toward {currentTheme}. What's helped?",
    threshold: { minFrequency: 3 },
    insightTag: 'growth-narrative-shift',
    priority: 8
  },
  
  // Archived pattern re-emergence
  {
    id: 'ar1',
    category: 'pattern_repetition',
    prompt: "This theme of {theme} that you previously archived has reappeared. Would you like to re-open it?",
    threshold: { minFrequency: 2 },
    insightTag: 'archived-reemergence',
    priority: 9
  },
  
  // Cross-time dialogue
  {
    id: 'ct1',
    category: 'supportive_invitation',
    prompt: "3 months ago, you wrote to yourself: '{pastMessage}'. How has that been going?",
    threshold: { dayWindow: 90 },
    insightTag: 'cross-time-dialogue',
    priority: 7
  }
];

// Update formatPromptWithQuarterContext to handle quarter-specific replacements
export function formatPromptWithQuarterContext(
  prompt: InsightPrompt, 
  patterns: PatternDetection[], 
  quarterContext: any
): string {
  let formatted = prompt.prompt;
  
  // Replace pattern data
  patterns.forEach(pattern => {
    if (pattern.metadata) {
      Object.entries(pattern.metadata).forEach(([key, value]) => {
        formatted = formatted.replace(new RegExp(`{${key}}`, 'g'), String(value));
      });
    }
    
    // Special handling for phrase patterns
    if (pattern.pattern.startsWith('phrase:')) {
      const phrase = pattern.pattern.substring(7);
      formatted = formatted.replace('{phrase}', phrase);
    }
    
    formatted = formatted.replace('{frequency}', String(pattern.frequency));
  });
  
  // Replace quarter context data
  if (quarterContext) {
    // Replace growth words
    if (quarterContext.growthWords?.length > 0) {
      formatted = formatted.replace('{growthWord}', quarterContext.growthWords[0]);
    }
    
    // Replace past message
    if (quarterContext.messageToPastSelf) {
      formatted = formatted.replace('{pastMessage}', 
        quarterContext.messageToPastSelf.substring(0, 100) + '...'
      );
    }
    
    // Replace theme transitions
    if (quarterContext.emotionalShifts?.length > 0) {
      const shift = quarterContext.emotionalShifts[0];
      formatted = formatted.replace('{pastTheme}', shift.from);
      formatted = formatted.replace('{currentTheme}', shift.to);
    }
  }
  
  // Add ordinal numbers
  formatted = formatted.replace('{ordinal}', getOrdinal(patterns[0]?.frequency || 1));
  
  return formatted;
}

// Check if prompt should be shown based on quarter phase
function shouldShowQuarterPrompt(prompt: InsightPrompt, quarterContext: any): boolean {
  if (!quarterContext) return false;
  
  // Check quarter phase
  if (prompt.id.startsWith('qe') && quarterContext.quarterPhase !== 'early') return false;
  if (prompt.id.startsWith('qm') && quarterContext.quarterPhase !== 'mid') return false;
  if (prompt.id.startsWith('ql') && quarterContext.quarterPhase !== 'late') return false;
  
  // Check day window
  if (prompt.threshold.dayWindow) {
    return quarterContext.daysSinceReview >= prompt.threshold.dayWindow;
  }
  
  return true;
}

// Helper function to get all prompts including quarter-aware ones
function getAllPromptsWithQuarterContext(quarterContext: any): InsightPrompt[] {
  const allPrompts = [...INSIGHT_PROMPTS];
  
  if (quarterContext) {
    // Add quarter-aware prompts that match current phase
    QUARTER_AWARE_PROMPTS.forEach(prompt => {
      if (shouldShowQuarterPrompt(prompt, quarterContext)) {
        allPrompts.push(prompt);
      }
    });
  }
  
  return allPrompts;
}

// Detect stress patterns that might benefit from Rest Mode
export async function detectRestModeNeed(checkins: any[]): Promise<boolean> {
  try {
    const settings = await getSettings();
    
    // Don't suggest if already in Rest Mode
    if (settings.restMode) return false;
    
    // Look at recent check-ins (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const recentCheckins = checkins.filter(c => 
      new Date(c.date) >= sevenDaysAgo
    );
    
    if (recentCheckins.length < 3) return false;
    
    // Count stress indicators
    const stressMoods = ['stressed', 'anxious', 'overwhelmed', 'angry', 'sad'];
    const stressCount = recentCheckins.filter(c => 
      stressMoods.includes(c.mood)
    ).length;
    
    // Check for high stress ratio
    const stressRatio = stressCount / recentCheckins.length;
    if (stressRatio > 0.6) return true;
    
    // Check for self-critical language patterns
    const criticalCount = recentCheckins.filter(c => {
      const text = `${c.reflection || ''} ${c.thoughts || ''}`.toLowerCase();
      return detectSelfCriticism(text);
    }).length;
    
    if (criticalCount >= 3) return true;
    
    // Check for exhaustion themes
    const exhaustionWords = ['tired', 'exhausted', 'burnt out', 'can\'t', 'struggling', 'failing', 'overwhelmed'];
    const exhaustionCount = recentCheckins.filter(c => {
      const text = `${c.reflection || ''} ${c.thoughts || ''}`.toLowerCase();
      return exhaustionWords.some(word => text.includes(word));
    }).length;
    
    if (exhaustionCount >= 4) return true;
    
    return false;
  } catch (error) {
    console.error('Error detecting Rest Mode need:', error);
    return false;
  }
}