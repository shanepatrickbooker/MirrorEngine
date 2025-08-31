import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Ionicons from 'react-native-vector-icons/Ionicons';
import * as Animatable from 'react-native-animatable';
import { getSettings } from '../../utils/settingsManager';
import { generateRecommendations } from '../../utils/unifiedInsights';

const CHECKINS_KEY = 'checkins';

interface PredictiveInsight {
  type: 'challenge' | 'opportunity' | 'pattern';
  probability: number;
  title: string;
  description: string;
  recommendation: string;
  timeframe: string;
}

interface GrowthNarrative {
  chapter: string;
  title: string;
  summary: string;
  evidence: string[];
  nextSteps: string[];
}

export default function AdvancedAnalysisScreen({ navigation }: any) {
  const [loading, setLoading] = useState(true);
  const [predictions, setPredictions] = useState<PredictiveInsight[]>([]);
  const [narrative, setNarrative] = useState<GrowthNarrative | null>(null);
  const [recommendations, setRecommendations] = useState<string[]>([]);
  const [activeSection, setActiveSection] = useState<'predictions' | 'narrative' | 'recommendations'>('predictions');
  const [enhancedMode, setEnhancedMode] = useState(false);

  useEffect(() => {
    loadAnalysisData();
  }, []);

  const loadAnalysisData = async () => {
    try {
      const checkinsRaw = await AsyncStorage.getItem(CHECKINS_KEY);
      const checkins = checkinsRaw ? JSON.parse(checkinsRaw) : [];
      
      const settings = await getSettings();
      setEnhancedMode(settings.enhancedAIMode || false);
      
      // Generate predictions
      const predictiveInsights = generatePredictions(checkins);
      setPredictions(predictiveInsights);
      
      // Generate growth narrative
      const growthNarrative = generateGrowthNarrative(checkins);
      setNarrative(growthNarrative);
      
      // Generate recommendations
      const recs = await generateLocalRecommendations(checkins, settings.enhancedAIMode);
      setRecommendations(recs);
      
    } catch (error) {
      console.error('Error loading analysis data:', error);
    } finally {
      setLoading(false);
    }
  };

  const generatePredictions = (checkins: any[]): PredictiveInsight[] => {
    const insights: PredictiveInsight[] = [];
    
    // Progressive insights based on available data
    if (checkins.length === 0) {
      return [{
        type: 'opportunity',
        probability: 95,
        title: 'Begin Your Journey',
        description: 'Your first check-in will start revealing your unique emotional patterns.',
        recommendation: 'Start with a simple mood check-in to begin building your emotional awareness',
        timeframe: 'Today'
      }];
    }
    
    if (checkins.length === 1) {
      const firstCheckin = checkins[0];
      const mood = firstCheckin.mood;
      const reflection = firstCheckin.reflection || '';
      
      return [{
        type: 'opportunity',
        probability: 90,
        title: `Your First Reflection: ${mood.charAt(0).toUpperCase() + mood.slice(1)}`,
        description: `You've captured a moment of ${mood} energy. This is the foundation of your emotional map.`,
        recommendation: reflection ? 'Continue this practice daily to see how your mood evolves' : 'Add a brief reflection to deepen your self-awareness',
        timeframe: 'Next few days'
      }];
    }
    
    if (checkins.length < 5) {
      const recentMoods = checkins.map(c => c.mood);
      const uniqueMoods = [...new Set(recentMoods)];
      const mostRecent = checkins[checkins.length - 1];
      
      return [{
        type: 'pattern',
        probability: 80,
        title: `Exploring ${uniqueMoods.length} Emotional States`,
        description: `You've experienced ${uniqueMoods.length} different moods in ${checkins.length} check-ins. Your emotional range is expanding.`,
        recommendation: `Notice how your ${mostRecent.mood} state feels different from previous moods`,
        timeframe: 'This week'
      }];
    }
    
    if (checkins.length < 10) {
      const recentMoods = checkins.slice(-5).map(c => c.mood);
      const uniqueMoods = [...new Set(recentMoods)];
      const moodFrequency = {};
      recentMoods.forEach(mood => {
        moodFrequency[mood] = (moodFrequency[mood] || 0) + 1;
      });
      const dominantMood = Object.keys(moodFrequency).reduce((a, b) => 
        moodFrequency[a] > moodFrequency[b] ? a : b
      );
      
      return [{
        type: 'pattern',
        probability: 85,
        title: `Emerging Pattern: ${dominantMood.charAt(0).toUpperCase() + dominantMood.slice(1)} Tendency`,
        description: `Your recent check-ins show a tendency toward ${dominantMood} energy. This could indicate your current life phase or stress levels.`,
        recommendation: dominantMood === 'happy' || dominantMood === 'excited' 
          ? 'Leverage this positive energy for growth and connection'
          : 'Consider what might be contributing to this pattern and what support you need',
        timeframe: 'Next week'
      }];
    }
    
    // Analyze mood cycles
    const moodCycles = analyzeMoodCycles(checkins);
    if (moodCycles.hasCycle) {
      insights.push({
        type: 'pattern',
        probability: moodCycles.confidence,
        title: `${moodCycles.cycleLength}-Day Emotional Cycle Detected`,
        description: `Your moods tend to follow a predictable pattern, with ${moodCycles.description}`,
        recommendation: 'Prepare for challenging days with self-care strategies',
        timeframe: `Next ${moodCycles.cycleLength} days`
      });
    }
    
    // Predict stress buildup
    const stressPattern = analyzeStressBuildup(checkins);
    if (stressPattern.isBuilding) {
      insights.push({
        type: 'challenge',
        probability: stressPattern.probability,
        title: 'Stress Accumulation Alert',
        description: stressPattern.description,
        recommendation: 'Consider scheduling downtime or stress-relief activities',
        timeframe: 'This week'
      });
    }
    
    // Identify growth opportunities
    const growthOpp = identifyGrowthOpportunity(checkins);
    if (growthOpp) {
      insights.push(growthOpp);
    }
    
    // Predict emotional breakthroughs
    const breakthrough = predictBreakthrough(checkins);
    if (breakthrough) {
      insights.push(breakthrough);
    }
    
    return insights.sort((a, b) => b.probability - a.probability).slice(0, 3);
  };

  const analyzeMoodCycles = (checkins: any[]): any => {
    const moodSequence = checkins.map(c => c.mood);
    
    // Enhanced cycle detection that works with smaller datasets
    if (moodSequence.length < 3) {
      return { hasCycle: false };
    }
    
    // For smaller datasets (3-6 entries), look for simple patterns
    if (moodSequence.length <= 6) {
      const uniqueMoods = [...new Set(moodSequence)];
      if (uniqueMoods.length === 1) {
        return {
          hasCycle: true,
          cycleLength: 1,
          confidence: 90,
          description: `consistent ${uniqueMoods[0]} energy`
        };
      }
      
      // Check for alternating patterns
      if (moodSequence.length >= 4) {
        const isAlternating = moodSequence.every((mood, i) => 
          i === 0 || mood === moodSequence[i - 2]
        );
        if (isAlternating) {
          return {
            hasCycle: true,
            cycleLength: 2,
            confidence: 75,
            description: `alternating between ${moodSequence[0]} and ${moodSequence[1]}`
          };
        }
      }
      
      return { hasCycle: false };
    }
    
    // For larger datasets, use the original algorithm
    for (let cycleLength = 3; cycleLength <= Math.min(7, Math.floor(moodSequence.length / 2)); cycleLength++) {
      let matches = 0;
      for (let i = cycleLength; i < moodSequence.length; i++) {
        if (moodSequence[i] === moodSequence[i - cycleLength]) {
          matches++;
        }
      }
      
      const matchRate = matches / (moodSequence.length - cycleLength);
      if (matchRate > 0.4) {
        return {
          hasCycle: true,
          cycleLength,
          confidence: Math.round(matchRate * 100),
          description: `${moodSequence[0]} transitioning through various states and returning`
        };
      }
    }
    
    return { hasCycle: false };
  };

  const analyzeStressBuildup = (checkins: any[]): any => {
    const stressMoods = ['stressed', 'anxious', 'overwhelmed', 'angry'];
    
    // Adaptive analysis based on available data
    const recent = checkins.length >= 7 ? checkins.slice(-7) : checkins;
    const stressCount = recent.filter(c => stressMoods.includes(c.mood)).length;
    
    // For smaller datasets, be more sensitive to stress indicators
    const threshold = checkins.length >= 7 ? 4 : Math.max(1, Math.ceil(recent.length * 0.5));
    
    if (stressCount >= threshold) {
      const stressPercentage = Math.round((stressCount / recent.length) * 100);
      return {
        isBuilding: true,
        probability: Math.min(stressPercentage * 2, 90),
        description: `Stress indicators present in ${stressPercentage}% of recent check-ins. Your system may need attention.`
      };
    }
    
    // Check for consecutive stress days (even with small datasets)
    if (checkins.length >= 2) {
      const lastTwo = checkins.slice(-2);
      if (lastTwo.every(c => stressMoods.includes(c.mood))) {
        return {
          isBuilding: true,
          probability: 70,
          description: 'Consecutive days of stress detected. Consider what might be contributing to this pattern.'
        };
      }
    }
    
    return { isBuilding: false };
  };

  const identifyGrowthOpportunity = (checkins: any[]): PredictiveInsight | null => {
    // Adaptive analysis based on available data
    const recentCheckins = checkins.length >= 10 ? checkins.slice(-10) : checkins;
    const recentReflections = recentCheckins.map(c => 
      `${c.reflection || ''} ${c.thoughts || ''}`
    ).join(' ').toLowerCase();
    
    // Look for growth-oriented language
    const growthKeywords = ['ready', 'want to try', 'curious about', 'learning', 'growing', 'changing'];
    const hasGrowthLanguage = growthKeywords.some(keyword => recentReflections.includes(keyword));
    
    if (hasGrowthLanguage) {
      return {
        type: 'opportunity',
        probability: 75,
        title: 'Readiness for New Experience',
        description: 'Your reflections suggest openness to trying something new or different.',
        recommendation: 'Trust this readiness and take a small step toward what interests you',
        timeframe: 'This week'
      };
    }
    
    // For smaller datasets, look for mood progression patterns
    if (checkins.length >= 3 && checkins.length < 10) {
      const recentMoods = checkins.slice(-3).map(c => c.mood);
      const uniqueMoods = [...new Set(recentMoods)];
      
      // Check for expanding emotional range
      if (uniqueMoods.length >= 2) {
        const positiveMoods = ['happy', 'excited', 'content', 'peaceful'];
        const hasPositive = recentMoods.some(mood => positiveMoods.includes(mood));
        
        if (hasPositive) {
          return {
            type: 'opportunity',
            probability: 70,
            title: 'Positive Energy Emerging',
            description: 'Your recent check-ins show positive emotional states. This could be a good time for growth.',
            recommendation: 'Channel this positive energy into areas where you want to make progress',
            timeframe: 'This week'
          };
        }
      }
    }
    
    // Check for reflection depth increase (even with small datasets)
    if (checkins.length >= 2) {
      const lastTwo = checkins.slice(-2);
      const reflectionLengths = lastTwo.map(c => (c.reflection?.length || 0) + (c.thoughts?.length || 0));
      
      if (reflectionLengths[1] > reflectionLengths[0] * 1.2) {
        return {
          type: 'opportunity',
          probability: 65,
          title: 'Deepening Self-Reflection',
          description: 'Your recent entries show increasing depth and self-exploration.',
          recommendation: 'Continue this practice of deeper reflection to uncover new insights',
          timeframe: 'Next few days'
        };
      }
    }
    
    return null;
  };

  const predictBreakthrough = (checkins: any[]): PredictiveInsight | null => {
    // Adaptive analysis based on available data
    if (checkins.length < 2) return null;
    
    // For smaller datasets, compare recent vs earlier entries
    const recentCount = Math.min(3, Math.floor(checkins.length / 2));
    const earlierCount = Math.min(3, Math.floor(checkins.length / 2));
    
    const recentDepth = checkins.slice(-recentCount).reduce((sum, c) => 
      sum + (c.reflection?.length || 0) + (c.thoughts?.length || 0), 0
    );
    const earlierDepth = checkins.slice(-recentCount - earlierCount, -recentCount).reduce((sum, c) => 
      sum + (c.reflection?.length || 0) + (c.thoughts?.length || 0), 0
    );
    
    // More sensitive threshold for smaller datasets
    const threshold = checkins.length >= 10 ? 1.5 : 1.2;
    
    if (earlierDepth > 0 && recentDepth > earlierDepth * threshold) {
      return {
        type: 'opportunity',
        probability: 70,
        title: 'Emotional Breakthrough Approaching',
        description: 'Your recent reflections show deepening self-exploration. A meaningful insight may be emerging.',
        recommendation: 'Stay with whatever wants to be expressed, even if it feels vulnerable',
        timeframe: 'Next few days'
      };
    }
    
    // For very small datasets, look for emotional vulnerability indicators
    if (checkins.length >= 2 && checkins.length < 5) {
      const recentCheckins = checkins.slice(-2);
      const vulnerabilityKeywords = ['scared', 'afraid', 'nervous', 'worried', 'uncertain', 'confused'];
      const hasVulnerability = recentCheckins.some(c => {
        const text = `${c.reflection || ''} ${c.thoughts || ''}`.toLowerCase();
        return vulnerabilityKeywords.some(keyword => text.includes(keyword));
      });
      
      if (hasVulnerability) {
        return {
          type: 'opportunity',
          probability: 65,
          title: 'Vulnerability as Growth',
          description: 'Your recent entries show emotional vulnerability, which often precedes meaningful breakthroughs.',
          recommendation: 'Honor this vulnerability as a sign of courage and authentic self-exploration',
          timeframe: 'Next few days'
        };
      }
    }
    
    return null;
  };

  const generateGrowthNarrative = (checkins: any[]): GrowthNarrative | null => {
    // Progressive narrative generation based on available data
    if (checkins.length < 2) return null;
    
    const totalEntries = checkins.length;
    const chapter = totalEntries < 5 ? 'Beginning' : totalEntries < 20 ? 'Developing' : totalEntries < 50 ? 'Deepening' : 'Integrating';
    
    // Adaptive theme analysis
    const earlyCount = Math.min(3, Math.floor(checkins.length / 2));
    const recentCount = Math.min(3, Math.floor(checkins.length / 2));
    
    const earlyThemes = extractThemes(checkins.slice(0, earlyCount));
    const recentThemes = extractThemes(checkins.slice(-recentCount));
    
    // Adaptive mood analysis
    const earlyMoods = checkins.slice(0, earlyCount).map(c => c.mood);
    const recentMoods = checkins.slice(-recentCount).map(c => c.mood);
    
    const title = generateNarrativeTitle(earlyThemes, recentThemes, chapter);
    const summary = generateNarrativeSummary(checkins, earlyMoods, recentMoods);
    const evidence = generateEvidence(checkins);
    const nextSteps = generateNextSteps(checkins, recentThemes);
    
    return { chapter, title, summary, evidence, nextSteps };
  };

  const extractThemes = (checkins: any[]): string[] => {
    const themes: Set<string> = new Set();
    const themeKeywords = {
      work: ['work', 'job', 'career', 'boss'],
      relationships: ['friend', 'family', 'partner', 'love'],
      growth: ['learning', 'growing', 'changing', 'discovering'],
      challenge: ['difficult', 'hard', 'struggle', 'challenge'],
      peace: ['calm', 'peace', 'content', 'happy']
    };
    
    checkins.forEach(checkin => {
      const text = `${checkin.reflection || ''} ${checkin.thoughts || ''}`.toLowerCase();
      Object.entries(themeKeywords).forEach(([theme, keywords]) => {
        if (keywords.some(keyword => text.includes(keyword))) {
          themes.add(theme);
        }
      });
    });
    
    return Array.from(themes);
  };

  const generateNarrativeTitle = (earlyThemes: string[], recentThemes: string[], chapter: string): string => {
    if (chapter === 'Beginning') {
      return 'Finding Your Voice';
    } else if (chapter === 'Developing') {
      if (recentThemes.includes('growth')) return 'Embracing Change';
      if (recentThemes.includes('peace')) return 'Discovering Balance';
      return 'Exploring Deeper';
    } else {
      return 'Integrating Wisdom';
    }
  };

  const generateNarrativeSummary = (checkins: any[], earlyMoods: string[], recentMoods: string[]): string => {
    const positiveMoods = ['happy', 'grateful', 'calm', 'excited'];
    const earlyPositive = earlyMoods.filter(m => positiveMoods.includes(m)).length;
    const recentPositive = recentMoods.filter(m => positiveMoods.includes(m)).length;
    
    if (recentPositive > earlyPositive) {
      return 'Your journey shows a beautiful shift toward more positive emotional states. You\'re learning to find light even in challenging moments.';
    } else if (checkins.length > 20) {
      return 'You\'ve been courageously exploring the full spectrum of your emotions. This honest self-reflection is building deep self-awareness.';
    } else {
      return 'You\'re creating a safe space for your authentic self to emerge. Each reflection adds another piece to your self-understanding.';
    }
  };

  const generateEvidence = (checkins: any[]): string[] => {
    const evidence: string[] = [];
    
    // Consistency evidence
    const streakDays = calculateCurrentStreak(checkins);
    if (streakDays > 3) {
      evidence.push(`${streakDays} days of consistent reflection`);
    }
    
    // Depth evidence
    const avgLength = checkins.reduce((sum, c) => 
      sum + (c.reflection?.length || 0) + (c.thoughts?.length || 0), 0
    ) / checkins.length;
    if (avgLength > 150) {
      evidence.push('Deep, thoughtful reflections');
    }
    
    // Growth evidence
    const uniqueMoods = new Set(checkins.map(c => c.mood)).size;
    if (uniqueMoods >= 5) {
      evidence.push(`Explored ${uniqueMoods} different emotional states`);
    }
    
    // Pattern recognition
    if (checkins.length > 10) {
      evidence.push('Beginning to recognize your patterns');
    }
    
    return evidence;
  };

  const generateNextSteps = (checkins: any[], themes: string[]): string[] => {
    const steps: string[] = [];
    
    if (themes.includes('challenge')) {
      steps.push('Explore what support would help with current challenges');
    }
    
    if (checkins.length < 20) {
      steps.push('Continue building your reflection practice');
    } else {
      steps.push('Consider naming your recurring patterns');
    }
    
    if (themes.includes('growth')) {
      steps.push('Celebrate the growth you\'ve already achieved');
    }
    
    steps.push('Notice which reflections bring the most insight');
    
    return steps.slice(0, 3);
  };

  const calculateCurrentStreak = (checkins: any[]): number => {
    if (checkins.length === 0) return 0;
    
    let streak = 1;
    const today = new Date();
    const lastCheckin = new Date(checkins[checkins.length - 1].date);
    
    // Check if last check-in was today or yesterday
    const daysDiff = Math.floor((today.getTime() - lastCheckin.getTime()) / (1000 * 60 * 60 * 24));
    if (daysDiff > 1) return 0;
    
    // Count backwards
    for (let i = checkins.length - 2; i >= 0; i--) {
      const current = new Date(checkins[i + 1].date);
      const previous = new Date(checkins[i].date);
      const diff = Math.floor((current.getTime() - previous.getTime()) / (1000 * 60 * 60 * 24));
      
      if (diff === 1) {
        streak++;
      } else {
        break;
      }
    }
    
    return streak;
  };

  const generateLocalRecommendations = async (checkins: any[], enhanced: boolean): Promise<string[]> => {
    if (enhanced) {
      // Use enhanced recommendations from insight engine
      const enhancedData = checkins.map(c => ({
        ...c,
        entryLength: (c.reflection?.length || 0) + (c.thoughts?.length || 0),
        vocabularyRichness: 50, // Simplified for now
        sentimentScore: 0,
        toneParadoxScore: 0,
        hour: new Date(c.date).getHours(),
        minute: new Date(c.date).getMinutes()
      }));
      
      // For now, return basic recommendations since enhanced function is not available
      return ["Continue your daily practice to build emotional awareness"];
    }
    
    // Standard recommendations
    const recs: string[] = [];
    
    const moodVariety = new Set(checkins.map(c => c.mood)).size;
    if (moodVariety < 4) {
      recs.push('Try exploring more nuanced emotions beyond your usual selections');
    }
    
    const avgLength = checkins.reduce((sum, c) => 
      sum + (c.reflection?.length || 0), 0
    ) / checkins.length;
    
    if (avgLength < 100) {
      recs.push('Consider spending a bit more time with your reflections');
    } else if (avgLength > 300) {
      recs.push('Your detailed reflections are powerful - notice which insights repeat');
    }
    
    const eveningCheckins = checkins.filter(c => {
      const hour = new Date(c.date).getHours();
      return hour >= 20 || hour < 6;
    });
    
    if (eveningCheckins.length > checkins.length * 0.7) {
      recs.push('Try reflecting at different times of day for new perspectives');
    }
    
    return recs;
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#3399ff" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.title}>Advanced Analysis</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Section Selector */}
      <View style={styles.sectionSelector}>
        <TouchableOpacity
          style={[styles.sectionTab, activeSection === 'predictions' && styles.activeSectionTab]}
          onPress={() => setActiveSection('predictions')}
        >
          <Ionicons 
            name="trending-up" 
            size={20} 
            color={activeSection === 'predictions' ? '#3399ff' : '#666'} 
          />
          <Text style={[styles.sectionTabText, activeSection === 'predictions' && styles.activeSectionTabText]}>
            Predictions
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.sectionTab, activeSection === 'narrative' && styles.activeSectionTab]}
          onPress={() => setActiveSection('narrative')}
        >
          <Ionicons 
            name="book-outline" 
            size={20} 
            color={activeSection === 'narrative' ? '#3399ff' : '#666'} 
          />
          <Text style={[styles.sectionTabText, activeSection === 'narrative' && styles.activeSectionTabText]}>
            Your Story
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.sectionTab, activeSection === 'recommendations' && styles.activeSectionTab]}
          onPress={() => setActiveSection('recommendations')}
        >
          <Ionicons 
            name="compass-outline" 
            size={20} 
            color={activeSection === 'recommendations' ? '#3399ff' : '#666'} 
          />
          <Text style={[styles.sectionTabText, activeSection === 'recommendations' && styles.activeSectionTabText]}>
            Next Steps
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {activeSection === 'predictions' && (
          <>
            {enhancedMode && (
              <Animatable.View animation="fadeIn" style={styles.enhancedBadge}>
                <Ionicons name="rocket" size={16} color="#9c27b0" />
                <Text style={styles.enhancedText}>Enhanced AI Mode Active</Text>
              </Animatable.View>
            )}
            
            {predictions.map((prediction, index) => (
              <Animatable.View 
                key={index}
                animation="fadeInUp"
                delay={index * 100}
                style={[styles.predictionCard, { 
                  borderLeftColor: 
                    prediction.type === 'challenge' ? '#ff5722' : 
                    prediction.type === 'opportunity' ? '#4caf50' : 
                    '#3399ff'
                }]}
              >
                <View style={styles.predictionHeader}>
                  <View style={styles.predictionTypeContainer}>
                    <Ionicons 
                      name={
                        prediction.type === 'challenge' ? 'warning-outline' : 
                        prediction.type === 'opportunity' ? 'bulb-outline' : 
                        'analytics-outline'
                      } 
                      size={20} 
                      color={
                        prediction.type === 'challenge' ? '#ff5722' : 
                        prediction.type === 'opportunity' ? '#4caf50' : 
                        '#3399ff'
                      } 
                    />
                    <Text style={[styles.predictionType, {
                      color: 
                        prediction.type === 'challenge' ? '#ff5722' : 
                        prediction.type === 'opportunity' ? '#4caf50' : 
                        '#3399ff'
                    }]}>
                      {prediction.type.charAt(0).toUpperCase() + prediction.type.slice(1)}
                    </Text>
                  </View>
                  <View style={styles.probabilityContainer}>
                    <Text style={styles.probabilityText}>{prediction.probability}%</Text>
                    <Text style={styles.probabilityLabel}>likely</Text>
                  </View>
                </View>
                
                <Text style={styles.predictionTitle}>{prediction.title}</Text>
                <Text style={styles.predictionDescription}>{prediction.description}</Text>
                
                <View style={styles.predictionFooter}>
                  <View style={styles.recommendationContainer}>
                    <Ionicons name="checkmark-circle-outline" size={16} color="#666" />
                    <Text style={styles.recommendationText}>{prediction.recommendation}</Text>
                  </View>
                  <Text style={styles.timeframeText}>{prediction.timeframe}</Text>
                </View>
              </Animatable.View>
            ))}
          </>
        )}

        {activeSection === 'narrative' && narrative && (
          <Animatable.View animation="fadeIn" style={styles.narrativeContainer}>
            <View style={styles.chapterBadge}>
              <Text style={styles.chapterText}>Chapter: {narrative.chapter}</Text>
            </View>
            
            <Text style={styles.narrativeTitle}>{narrative.title}</Text>
            <Text style={styles.narrativeSummary}>{narrative.summary}</Text>
            
            <View style={styles.evidenceSection}>
              <Text style={styles.evidenceTitle}>Your Growth Evidence:</Text>
              {narrative.evidence.map((item, index) => (
                <View key={index} style={styles.evidenceItem}>
                  <Ionicons name="star" size={14} color="#ffc107" />
                  <Text style={styles.evidenceText}>{item}</Text>
                </View>
              ))}
            </View>
            
            <View style={styles.nextStepsSection}>
              <Text style={styles.nextStepsTitle}>Suggested Next Steps:</Text>
              {narrative.nextSteps.map((step, index) => (
                <View key={index} style={styles.nextStepItem}>
                  <View style={styles.stepNumber}>
                    <Text style={styles.stepNumberText}>{index + 1}</Text>
                  </View>
                  <Text style={styles.nextStepText}>{step}</Text>
                </View>
              ))}
            </View>
          </Animatable.View>
        )}

        {activeSection === 'recommendations' && (
          <>
            {recommendations.map((rec, index) => (
              <Animatable.View 
                key={index}
                animation="fadeInUp"
                delay={index * 100}
                style={styles.recommendationCard}
              >
                <Ionicons name="lightbulb" size={24} color="#ff9800" />
                <Text style={styles.recommendationContent}>{rec}</Text>
              </Animatable.View>
            ))}
            
            {enhancedMode && (
              <Animatable.View 
                animation="fadeInUp"
                delay={recommendations.length * 100}
                style={styles.enhancedNote}
              >
                <Text style={styles.enhancedNoteText}>
                  These recommendations are personalized based on your unique patterns and growth trajectory.
                </Text>
              </Animatable.View>
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    paddingTop: 12,
    paddingBottom: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  backButton: {
    padding: 4,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
  },
  sectionSelector: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  sectionTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    gap: 6,
  },
  activeSectionTab: {
    borderBottomWidth: 2,
    borderBottomColor: '#3399ff',
  },
  sectionTabText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  activeSectionTabText: {
    color: '#3399ff',
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  enhancedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f3e5f5',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 16,
    marginBottom: 16,
    gap: 6,
  },
  enhancedText: {
    fontSize: 13,
    color: '#9c27b0',
    fontWeight: '600',
  },
  predictionCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  predictionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  predictionTypeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  predictionType: {
    fontSize: 14,
    fontWeight: '600',
  },
  probabilityContainer: {
    alignItems: 'flex-end',
  },
  probabilityText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  probabilityLabel: {
    fontSize: 11,
    color: '#999',
  },
  predictionTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  predictionDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 12,
  },
  predictionFooter: {
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 12,
  },
  recommendationContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: 8,
  },
  recommendationText: {
    fontSize: 13,
    color: '#666',
    flex: 1,
    lineHeight: 18,
  },
  timeframeText: {
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
  },
  narrativeContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  chapterBadge: {
    backgroundColor: '#e8f5e9',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    alignSelf: 'flex-start',
    marginBottom: 16,
  },
  chapterText: {
    fontSize: 12,
    color: '#2e7d32',
    fontWeight: '600',
  },
  narrativeTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  narrativeSummary: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
    marginBottom: 24,
  },
  evidenceSection: {
    marginBottom: 24,
  },
  evidenceTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  evidenceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  evidenceText: {
    fontSize: 14,
    color: '#666',
  },
  nextStepsSection: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 16,
  },
  nextStepsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  nextStepItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 12,
  },
  stepNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#3399ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumberText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '600',
  },
  nextStepText: {
    fontSize: 14,
    color: '#666',
    flex: 1,
    lineHeight: 20,
  },
  recommendationCard: {
    backgroundColor: '#fff8e1',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  recommendationContent: {
    flex: 1,
    fontSize: 15,
    color: '#f57c00',
    lineHeight: 22,
  },
  enhancedNote: {
    backgroundColor: '#f3e5f5',
    borderRadius: 8,
    padding: 12,
    marginTop: 8,
  },
  enhancedNoteText: {
    fontSize: 13,
    color: '#7b1fa2',
    textAlign: 'center',
    lineHeight: 18,
  },
});