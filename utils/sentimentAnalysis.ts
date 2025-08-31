/**
 * Local Sentiment Analysis with TensorFlow Lite
 * 
 * Provides offline sentiment analysis using TensorFlow Lite models.
 * Includes mood prediction and fallback regex-based analysis.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
// import * as tf from '@tensorflow/tfjs-react-native';
// import '@tensorflow/tfjs-backend-webgl';

// Sentiment analysis interfaces
interface SentimentResult {
  score: number; // -1 to 1 (negative to positive)
  magnitude: number; // 0 to 1 (intensity)
  label: 'positive' | 'negative' | 'neutral';
  confidence: number; // 0 to 1
}

interface MoodPrediction {
  predictedMood: string;
  confidence: number;
  reasoning: string;
  alternatives: Array<{ mood: string; probability: number }>;
}

interface SentimentModel {
  model: any | null; // tf.LayersModel | null;
  loaded: boolean;
  loading: boolean;
  lastUsed: number;
}

// Available moods for prediction
const AVAILABLE_MOODS = [
  'happy', 'excited', 'grateful', 'calm', 'content', 'okay', 'neutral',
  'tired', 'sad', 'anxious', 'stressed', 'angry', 'frustrated', 'overwhelmed'
];

// Mood sentiment mappings
const MOOD_SENTIMENT_MAPPINGS: Record<string, { score: number; intensity: number }> = {
  'happy': { score: 0.8, intensity: 0.9 },
  'excited': { score: 0.9, intensity: 1.0 },
  'grateful': { score: 0.7, intensity: 0.8 },
  'calm': { score: 0.3, intensity: 0.5 },
  'content': { score: 0.4, intensity: 0.6 },
  'okay': { score: 0.1, intensity: 0.3 },
  'neutral': { score: 0.0, intensity: 0.2 },
  'tired': { score: -0.2, intensity: 0.4 },
  'sad': { score: -0.7, intensity: 0.8 },
  'anxious': { score: -0.6, intensity: 0.9 },
  'stressed': { score: -0.5, intensity: 0.8 },
  'angry': { score: -0.8, intensity: 0.9 },
  'frustrated': { score: -0.6, intensity: 0.7 },
  'overwhelmed': { score: -0.7, intensity: 0.9 }
};

// Model configuration
const MODEL_CONFIG = {
  cacheKey: '@MirrorEngine:sentimentModel',
  modelUrl: 'https://storage.googleapis.com/tfjs-models/tfhub/universal-sentence-encoder-lite/model.json',
  maxTextLength: 512,
  cacheTimeout: 24 * 60 * 60 * 1000, // 24 hours
  fallbackThreshold: 100 // ms - fallback if model takes too long
};

// Global model instance
let sentimentModel: SentimentModel = {
  model: null,
  loaded: false,
  loading: false,
  lastUsed: 0
};

/**
 * Initialize TensorFlow and load the sentiment model
 */
export async function initializeSentimentAnalysis(): Promise<boolean> {
  // TensorFlow disabled - using fallback analysis only
  console.log('TensorFlow disabled - using fallback sentiment analysis');
  return Promise.resolve(false);
}

/**
 * Load model from cache
 */
async function loadCachedModel(): Promise<any | null> {
  // TensorFlow disabled - no model loading
  return null;
}

/**
 * Load model from URL and cache it
 */
async function loadModelFromUrl(): Promise<boolean> {
  // TensorFlow disabled - no model loading
  return false;
}

/**
 * Cache the model for offline use
 */
async function cacheModel(model: any): Promise<void> {
  // TensorFlow disabled - no model caching
  console.log('Model caching disabled');
}

/**
 * Analyze sentiment using TensorFlow model
 */
export async function analyzeSentimentLocal(text: string): Promise<SentimentResult> {
  if (!text || text.trim().length === 0) {
    return {
      score: 0,
      magnitude: 0,
      label: 'neutral',
      confidence: 0
    };
  }
  
  // TensorFlow disabled - using fallback analysis only
  return analyzeSentimentFallback(text);
}

/**
 * Fallback sentiment analysis using regex patterns
 */
function analyzeSentimentFallback(text: string): SentimentResult {
  const lowerText = text.toLowerCase();
  
  // Positive patterns
  const positivePatterns = [
    /\b(happy|joy|excited|thrilled|delighted|pleased|grateful|thankful|blessed)\b/g,
    /\b(love|adore|enjoy|like|appreciate|value|cherish)\b/g,
    /\b(good|great|excellent|amazing|wonderful|fantastic|awesome|brilliant)\b/g,
    /\b(success|achieve|accomplish|win|succeed|progress|improve)\b/g,
    /\b(peace|calm|relaxed|serene|tranquil|content|satisfied)\b/g
  ];
  
  // Negative patterns
  const negativePatterns = [
    /\b(sad|depressed|miserable|unhappy|disappointed|frustrated|angry|mad|furious)\b/g,
    /\b(hate|dislike|despise|loathe|detest|abhor)\b/g,
    /\b(bad|terrible|awful|horrible|dreadful|miserable|painful)\b/g,
    /\b(fail|lose|defeat|struggle|suffer|hurt|pain|agony)\b/g,
    /\b(anxious|worried|stressed|overwhelmed|scared|afraid|terrified)\b/g
  ];
  
  // Count matches
  let positiveCount = 0;
  let negativeCount = 0;
  
  positivePatterns.forEach(pattern => {
    const matches = lowerText.match(pattern);
    if (matches) positiveCount += matches.length;
  });
  
  negativePatterns.forEach(pattern => {
    const matches = lowerText.match(pattern);
    if (matches) negativeCount += matches.length;
  });
  
  // Calculate sentiment score
  const totalWords = text.split(/\s+/).length;
  const positiveScore = positiveCount / Math.max(totalWords, 1);
  const negativeScore = negativeCount / Math.max(totalWords, 1);
  
  const score = positiveScore - negativeScore;
  const magnitude = Math.abs(score);
  
  return {
    score: Math.max(-1, Math.min(1, score * 2)), // Scale to -1 to 1
    magnitude: Math.max(0, Math.min(1, magnitude * 2)),
    label: score > 0.05 ? 'positive' : score < -0.05 ? 'negative' : 'neutral',
    confidence: Math.abs(score)
  };
}

/**
 * Predict next mood based on recent check-ins
 */
export async function predictNextMood(checkins: any[]): Promise<MoodPrediction> {
  if (!checkins || checkins.length === 0) {
    return {
      predictedMood: 'neutral',
      confidence: 0,
      reasoning: 'No check-in data available',
      alternatives: []
    };
  }
  
  try {
    // Get last 7 days of check-ins
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const recentCheckins = checkins.filter(checkin => 
      new Date(checkin.date) >= sevenDaysAgo
    );
    
    if (recentCheckins.length === 0) {
      return {
        predictedMood: 'neutral',
        confidence: 0,
        reasoning: 'No recent check-ins available',
        alternatives: []
      };
    }
    
    // Simple prediction based on recent moods (TensorFlow disabled)
    const recentMoods = recentCheckins.slice(-3).map(checkin => checkin.mood);
    const moodCounts: Record<string, number> = {};
    
    recentMoods.forEach(mood => {
      moodCounts[mood] = (moodCounts[mood] || 0) + 1;
    });
    
    // Get most frequent mood
    const sortedMoods = Object.entries(moodCounts)
      .sort((a, b) => b[1] - a[1]);
    
    const predictedMood = sortedMoods[0]?.[0] || 'neutral';
    const confidence = sortedMoods[0]?.[1] / recentMoods.length || 0;
    
    return {
      predictedMood,
      confidence,
      reasoning: `Based on recent mood patterns (TensorFlow disabled)`,
      alternatives: sortedMoods.slice(1, 3).map(([mood, count]) => ({ 
        mood, 
        probability: count / recentMoods.length 
      }))
    };
  } catch (error) {
    console.warn('Mood prediction failed:', error);
    return {
      predictedMood: 'neutral',
      confidence: 0,
      reasoning: 'Prediction failed due to technical error',
      alternatives: []
    };
  }
}

/**
 * Calculate mood probabilities based on sentiment
 */
function calculateMoodProbabilities(avgSentiment: number, recentSentiments: any[]): Record<string, number> {
  const probabilities: Record<string, number> = {};
  
  // Base probabilities on sentiment score
  AVAILABLE_MOODS.forEach(mood => {
    const moodMapping = MOOD_SENTIMENT_MAPPINGS[mood];
    if (!moodMapping) return;
    
    // Calculate distance from current sentiment to mood sentiment
    const distance = Math.abs(avgSentiment - moodMapping.score);
    const baseProbability = Math.max(0, 1 - distance);
    
    // Adjust based on recent mood patterns
    const recentMoodCount = recentSentiments.filter(s => s.mood === mood).length;
    const moodFrequency = recentMoodCount / recentSentiments.length;
    
    // Combine base probability with frequency
    probabilities[mood] = (baseProbability * 0.7) + (moodFrequency * 0.3);
  });
  
  // Normalize probabilities
  const total = Object.values(probabilities).reduce((sum, prob) => sum + prob, 0);
  if (total > 0) {
    Object.keys(probabilities).forEach(mood => {
      probabilities[mood] /= total;
    });
  }
  
  return probabilities;
}

/**
 * Generate reasoning for mood prediction
 */
function generateMoodReasoning(avgSentiment: number, recentSentiments: any[], predictedMood: string): string {
  const sentimentLabel = avgSentiment > 0.1 ? 'positive' : avgSentiment < -0.1 ? 'negative' : 'neutral';
  const trend = recentSentiments.length >= 2 ? 
    recentSentiments[recentSentiments.length - 1].sentiment.score - recentSentiments[0].sentiment.score : 0;
  
  let reasoning = `Based on your recent reflections showing ${sentimentLabel} sentiment`;
  
  if (Math.abs(trend) > 0.1) {
    reasoning += trend > 0 ? ' with an improving trend' : ' with a declining trend';
  }
  
  reasoning += `, you're likely to feel ${predictedMood} in your next check-in.`;
  
  return reasoning;
}

/**
 * Preprocess text for model input
 */
function preprocessText(text: string): number[] {
  // Simple tokenization and padding
  const tokens = text.toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .slice(0, MODEL_CONFIG.maxTextLength);
  
  // Convert to simple numerical representation
  const encoded = tokens.map(token => {
    let hash = 0;
    for (let i = 0; i < token.length; i++) {
      hash = ((hash << 5) - hash + token.charCodeAt(i)) & 0xffffffff;
    }
    return Math.abs(hash) % 10000; // Normalize to 0-9999
  });
  
  // Pad to max length
  while (encoded.length < MODEL_CONFIG.maxTextLength) {
    encoded.push(0);
  }
  
  return encoded;
}

/**
 * Get model status
 */
export function getSentimentModelStatus(): { loaded: boolean; loading: boolean; lastUsed: number } {
  return {
    loaded: false, // TensorFlow disabled
    loading: false, // TensorFlow disabled
    lastUsed: 0 // TensorFlow disabled
  };
}

/**
 * Clear cached model
 */
export async function clearSentimentModelCache(): Promise<void> {
  // TensorFlow disabled - no cache to clear
  console.log('Sentiment model cache disabled (TensorFlow disabled)');
}

/**
 * Test sentiment analysis performance
 */
export async function testSentimentPerformance(texts: string[]): Promise<{
  totalTime: number;
  avgTime: number;
  successRate: number;
  fallbackRate: number;
}> {
  const startTime = Date.now();
  let successCount = 0;
  let fallbackCount = 0;
  
  for (const text of texts) {
    try {
      const result = await analyzeSentimentLocal(text);
      successCount++;
      
      // Check if fallback was used (low confidence might indicate fallback)
      if (result.confidence < 0.1) {
        fallbackCount++;
      }
    } catch (error) {
      console.warn('Sentiment analysis failed for text:', text);
    }
  }
  
  const totalTime = Date.now() - startTime;
  const avgTime = totalTime / texts.length;
  
  return {
    totalTime,
    avgTime,
    successRate: successCount / texts.length,
    fallbackRate: fallbackCount / texts.length
  };
} 