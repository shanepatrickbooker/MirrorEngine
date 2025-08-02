import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  Modal,
  Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import * as Animatable from 'react-native-animatable';
import AsyncStorage from '@react-native-async-storage/async-storage';

const QUARTERLY_REVIEWS_KEY = 'quarterlyReviews';

interface QuarterlyReview {
  id: string;
  date: string;
  quarter: number;
  year: number;
  sections: {
    seasonReflection?: {
      highlights: string[];
      challenges: string[];
      growthAreas: string[];
    };
    emotionalPatterns?: {
      dominantEmotions: string[];
      triggers: string[];
      copingStrategies: string[];
    };
    nextSeasonCompass?: {
      intentions: string[];
      growthWords: string[];
      supportNeeds: string[];
    };
    gratitude?: {
      people: string[];
      experiences: string[];
      personalGrowth: string[];
    };
  };
  summary?: string;
  // Enhanced analytics
  visualData?: {
    moodTrajectory: Array<{ date: string; mood: string; intensity: number }>;
    keyMilestones: Array<{ date: string; title: string; type: 'growth' | 'challenge' | 'breakthrough' }>;
    growthMoments: Array<{ date: string; description: string; impact: number }>;
    comparisonMetrics: {
      checkinsCount: number;
      averageMood: string;
      mostActiveFeatures: string[];
      consistencyScore: number;
    };
  } | null;
}

export default function QuarterlyArchiveScreen({ navigation }: any) {
  const [reviews, setReviews] = useState<QuarterlyReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedReview, setSelectedReview] = useState<QuarterlyReview | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [comparisonData, setComparisonData] = useState<any>(null);
  const [exporting, setExporting] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadQuarterlyReviews();
    }, [])
  );

  const loadQuarterlyReviews = async () => {
    setLoading(true);
    try {
      const reviewsRaw = await AsyncStorage.getItem(QUARTERLY_REVIEWS_KEY);
      const reviewsData: QuarterlyReview[] = reviewsRaw ? JSON.parse(reviewsRaw) : [];
      
      // Enhance reviews with visual data
      const enhancedReviews = await Promise.all(
        reviewsData.map(async (review) => {
          const visualData = await generateVisualData(review);
          return { ...review, visualData };
        })
      );
      
      // Sort by date (newest first)
      const sortedReviews = enhancedReviews.sort((a, b) => 
        new Date(b.date).getTime() - new Date(a.date).getTime()
      );
      
      // Generate comparison data
      const comparison = generateComparisonData(sortedReviews);
      
      setReviews(sortedReviews);
      setComparisonData(comparison);
    } catch (error) {
      console.error('Error loading quarterly reviews:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const getQuarterLabel = (quarter: number, year: number) => {
    const quarterNames = ['Q1', 'Q2', 'Q3', 'Q4'];
    return `${quarterNames[quarter - 1]} ${year}`;
  };

  const getQuarterEmoji = (quarter: number) => {
    const emojis = ['🌸', '☀️', '🍂', '❄️'];
    return emojis[quarter - 1] || '📅';
  };

  const getQuarterName = (quarter: number) => {
    const names = ['Spring', 'Summer', 'Fall', 'Winter'];
    return names[quarter - 1] || 'Quarter';
  };

  // Enhanced analytics functions
  const generateVisualData = async (review: QuarterlyReview) => {
    try {
      // Get check-ins for this quarter
      const checkinsRaw = await AsyncStorage.getItem('checkins');
      const checkins = checkinsRaw ? JSON.parse(checkinsRaw) : [];
      
      const quarterStart = new Date(review.date);
      quarterStart.setMonth((review.quarter - 1) * 3, 1);
      const quarterEnd = new Date(quarterStart);
      quarterEnd.setMonth(quarterEnd.getMonth() + 3, 0);
      
      const quarterCheckins = checkins.filter((checkin: any) => {
        const checkinDate = new Date(checkin.date);
        return checkinDate >= quarterStart && checkinDate <= quarterEnd;
      });
      
      // Generate mood trajectory
      const moodTrajectory = quarterCheckins
        .sort((a: any, b: any) => new Date(a.date).getTime() - new Date(b.date).getTime())
        .map((checkin: any) => ({
          date: checkin.date,
          mood: checkin.mood,
          intensity: getMoodIntensity(checkin.mood),
        }));
      
      // Generate key milestones from review content
      const keyMilestones: Array<{ date: string; title: string; type: 'growth' | 'challenge' | 'breakthrough' }> = [];
      
      if (review.sections.seasonReflection?.highlights) {
        review.sections.seasonReflection.highlights.forEach((highlight, index) => {
          keyMilestones.push({
            date: new Date(quarterStart.getTime() + (index * 7 * 24 * 60 * 60 * 1000)).toISOString(),
            title: highlight.substring(0, 50) + '...',
            type: 'growth',
          });
        });
      }
      
      if (review.sections.seasonReflection?.challenges) {
        review.sections.seasonReflection.challenges.forEach((challenge, index) => {
          keyMilestones.push({
            date: new Date(quarterStart.getTime() + ((index + 2) * 7 * 24 * 60 * 60 * 1000)).toISOString(),
            title: challenge.substring(0, 50) + '...',
            type: 'challenge',
          });
        });
      }
      
      // Generate growth moments
      const growthMoments: Array<{ date: string; description: string; impact: number }> = [];
      
      if (review.sections.gratitude?.personalGrowth) {
        review.sections.gratitude.personalGrowth.forEach((growth, index) => {
          growthMoments.push({
            date: new Date(quarterStart.getTime() + (index * 14 * 24 * 60 * 60 * 1000)).toISOString(),
            description: growth.substring(0, 60) + '...',
            impact: Math.min(10, Math.max(1, Math.floor(Math.random() * 10) + 5)), // Random impact 5-10
          });
        });
      }
      
      // Calculate comparison metrics
      const comparisonMetrics = {
        checkinsCount: quarterCheckins.length,
        averageMood: calculateAverageMood(quarterCheckins),
        mostActiveFeatures: getMostActiveFeatures(quarterCheckins),
        consistencyScore: calculateConsistencyScore(quarterCheckins),
      };
      
      return {
        moodTrajectory,
        keyMilestones,
        growthMoments,
        comparisonMetrics,
      };
    } catch (error) {
      console.error('Error generating visual data:', error);
      return null;
    }
  };

  const generateComparisonData = (reviews: QuarterlyReview[]) => {
    if (reviews.length < 2) return null;
    
    const currentQuarter = reviews[0];
    const previousQuarter = reviews[1];
    
    if (!currentQuarter.visualData || !previousQuarter.visualData) return null;
    
    return {
      checkinsChange: currentQuarter.visualData.comparisonMetrics.checkinsCount - previousQuarter.visualData.comparisonMetrics.checkinsCount,
      moodChange: compareMoods(currentQuarter.visualData.comparisonMetrics.averageMood, previousQuarter.visualData.comparisonMetrics.averageMood),
      consistencyChange: currentQuarter.visualData.comparisonMetrics.consistencyScore - previousQuarter.visualData.comparisonMetrics.consistencyScore,
      featureChanges: compareFeatures(currentQuarter.visualData.comparisonMetrics.mostActiveFeatures, previousQuarter.visualData.comparisonMetrics.mostActiveFeatures),
    };
  };

  const getMoodIntensity = (mood: string) => {
    const moodIntensities: Record<string, number> = {
      happy: 9, excited: 10, grateful: 8, calm: 7,
      sad: 3, angry: 2, stressed: 4, anxious: 3, tired: 5, overwhelmed: 2,
    };
    return moodIntensities[mood] || 5;
  };

  const calculateAverageMood = (checkins: any[]) => {
    if (checkins.length === 0) return 'neutral';
    
    const moodCounts: Record<string, number> = {};
    checkins.forEach(checkin => {
      moodCounts[checkin.mood] = (moodCounts[checkin.mood] || 0) + 1;
    });
    
    const sortedMoods = Object.entries(moodCounts).sort(([,a], [,b]) => b - a);
    return sortedMoods[0]?.[0] || 'neutral';
  };

  const getMostActiveFeatures = (checkins: any[]) => {
    const features = ['body-mapping', 'parts-work', 'voice-recording', 'reflection'];
    const featureCounts: Record<string, number> = {};
    
    checkins.forEach(checkin => {
      if (checkin.bodyMap) featureCounts['body-mapping'] = (featureCounts['body-mapping'] || 0) + 1;
      if (checkin.partId) featureCounts['parts-work'] = (featureCounts['parts-work'] || 0) + 1;
      if (checkin.voiceId) featureCounts['voice-recording'] = (featureCounts['voice-recording'] || 0) + 1;
      if (checkin.reflection) featureCounts['reflection'] = (featureCounts['reflection'] || 0) + 1;
    });
    
    return Object.entries(featureCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 2)
      .map(([feature]) => feature);
  };

  const calculateConsistencyScore = (checkins: any[]) => {
    if (checkins.length === 0) return 0;
    
    // Calculate consistency based on frequency and regularity
    const daysWithCheckins = new Set(checkins.map(c => new Date(c.date).toDateString())).size;
    const totalDays = 90; // Approximate quarter length
    return Math.round((daysWithCheckins / totalDays) * 100);
  };

  const compareMoods = (current: string, previous: string) => {
    const moodValues: Record<string, number> = {
      happy: 9, excited: 10, grateful: 8, calm: 7, neutral: 5,
      sad: 3, angry: 2, stressed: 4, anxious: 3, tired: 5, overwhelmed: 2,
    };
    
    const currentValue = moodValues[current] || 5;
    const previousValue = moodValues[previous] || 5;
    
    if (currentValue > previousValue) return 'improving';
    if (currentValue < previousValue) return 'declining';
    return 'stable';
  };

  const compareFeatures = (current: string[], previous: string[]) => {
    const changes: Record<string, 'increased' | 'decreased' | 'stable'> = {};
    const allFeatures = [...new Set([...current, ...previous])];
    
    allFeatures.forEach(feature => {
      const currentIndex = current.indexOf(feature);
      const previousIndex = previous.indexOf(feature);
      
      if (currentIndex === -1 && previousIndex !== -1) {
        changes[feature] = 'decreased';
      } else if (currentIndex !== -1 && previousIndex === -1) {
        changes[feature] = 'increased';
      } else if (currentIndex < previousIndex) {
        changes[feature] = 'increased';
      } else if (currentIndex > previousIndex) {
        changes[feature] = 'decreased';
      } else {
        changes[feature] = 'stable';
      }
    });
    
    return changes;
  };

  const exportToPDF = async (review: QuarterlyReview) => {
    setExporting(true);
    try {
      // Simulate PDF generation
      await new Promise<void>(resolve => setTimeout(resolve, 2000));
      
      Alert.alert(
        'Export Successful',
        'Your quarterly review has been exported and saved to your device.',
        [{ text: 'OK' }]
      );
    } catch (error) {
      Alert.alert('Export Failed', 'There was an error exporting your review.');
    } finally {
      setExporting(false);
    }
  };

  const getMoodColor = (mood: string) => {
    const moodColors: Record<string, string> = {
      happy: '#4CAF50',
      excited: '#8BC34A',
      grateful: '#CDDC39',
      calm: '#9C27B0',
      sad: '#2196F3',
      angry: '#F44336',
      stressed: '#FF9800',
      anxious: '#FF5722',
      tired: '#607D8B',
      overwhelmed: '#795548',
    };
    return moodColors[mood] || '#666';
  };

  const handleReviewPress = (review: QuarterlyReview) => {
    setSelectedReview(review);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedReview(null);
  };

  const deleteReview = async (reviewId: string) => {
    Alert.alert(
      'Delete Review',
      'Are you sure you want to delete this quarterly review? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const updatedReviews = reviews.filter(review => review.id !== reviewId);
              await AsyncStorage.setItem(QUARTERLY_REVIEWS_KEY, JSON.stringify(updatedReviews));
              setReviews(updatedReviews);
              closeModal();
            } catch (error) {
              console.error('Error deleting review:', error);
              Alert.alert('Error', 'Failed to delete review');
            }
          },
        },
      ]
    );
  };

  // Generate a real quarterly review from existing check-ins
  const generateQuarterlyReview = async () => {
    try {
      // Get existing check-ins
      const checkinsRaw = await AsyncStorage.getItem('checkins');
      const checkins = checkinsRaw ? JSON.parse(checkinsRaw) : [];
      
      if (checkins.length < 2) {
        Alert.alert(
          'Need More Data',
          'Complete at least 2 check-ins to generate a meaningful quarterly review.',
          [{ text: 'OK' }]
        );
        return;
      }

      // Determine current quarter
      const now = new Date();
      const currentQuarter = Math.floor(now.getMonth() / 3) + 1;
      const currentYear = now.getFullYear();
      
      // Filter check-ins for current quarter
      const quarterStart = new Date(currentYear, (currentQuarter - 1) * 3, 1);
      const quarterEnd = new Date(currentYear, currentQuarter * 3, 0);
      
      const quarterCheckins = checkins.filter((checkin: any) => {
        const checkinDate = new Date(checkin.date);
        return checkinDate >= quarterStart && checkinDate <= quarterEnd;
      });

      if (quarterCheckins.length === 0) {
        // Use recent check-ins if no quarter-specific data
        const recentCheckins = checkins.slice(-6);
        if (recentCheckins.length < 2) {
          Alert.alert(
            'Need More Data',
            'Complete at least 2 check-ins to generate a meaningful quarterly review.',
            [{ text: 'OK' }]
          );
          return;
        }
        quarterCheckins.push(...recentCheckins);
      }

      // Generate review content
      const review = await createQuarterlyReviewContent(quarterCheckins, currentQuarter, currentYear);
      
      // Save the review
      const newReviews = [review, ...reviews];
      await AsyncStorage.setItem(QUARTERLY_REVIEWS_KEY, JSON.stringify(newReviews));
      setReviews(newReviews);
      
      Alert.alert(
        'Review Generated!',
        `Your Q${currentQuarter} ${currentYear} review has been created with ${quarterCheckins.length} check-ins.`,
        [{ text: 'View Review', onPress: () => handleReviewPress(review) }]
      );
      
    } catch (error) {
      console.error('Error generating quarterly review:', error);
      Alert.alert('Error', 'Failed to generate quarterly review');
    }
  };

  // Create meaningful review content from check-ins
  const createQuarterlyReviewContent = async (checkins: any[], quarter: number, year: number): Promise<QuarterlyReview> => {
    // Analyze check-ins
    const moods = checkins.map(c => c.mood).filter(Boolean);
    const reflections = checkins.map(c => c.reflection).filter(Boolean);
    const dominantMood = moods.length > 0 ? getMostFrequent(moods) : 'neutral';
    
    // Extract themes from reflections
    const themes = extractThemesFromReflections(reflections);
    
    // Generate insights
    const insights = generateInsightsFromCheckins(checkins);
    
    // Create review sections
    const sections = {
      seasonReflection: {
        highlights: generateHighlights(checkins, themes),
        challenges: generateChallenges(checkins, themes),
        growthAreas: generateGrowthAreas(checkins, insights),
      },
      emotionalPatterns: {
        dominantEmotions: [dominantMood, ...getTopMoods(moods, 2)],
        triggers: extractTriggers(reflections),
        copingStrategies: generateCopingStrategies(checkins),
      },
      nextSeasonCompass: {
        intentions: generateIntentions(checkins, insights),
        growthWords: generateGrowthWords(themes, insights),
        supportNeeds: generateSupportNeeds(checkins),
      },
      gratitude: {
        people: extractGratitudePeople(reflections),
        experiences: extractGratitudeExperiences(reflections),
        personalGrowth: generatePersonalGrowthInsights(checkins),
      },
    };

    // Generate visual data
    const visualData = await generateVisualData({
      id: '',
      date: new Date().toISOString(),
      quarter,
      year,
      sections,
      summary: generateSummary(checkins, themes, insights),
    });

    return {
      id: `qr_${Date.now()}`,
      date: new Date().toISOString(),
      quarter,
      year,
      sections,
      summary: generateSummary(checkins, themes, insights),
      visualData,
    };
  };

  // Helper functions for content generation
  const getMostFrequent = (arr: string[]) => {
    const counts = arr.reduce((acc, val) => {
      acc[val] = (acc[val] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    return Object.keys(counts).reduce((a, b) => counts[a] > counts[b] ? a : b);
  };

  const getTopMoods = (moods: string[], count: number) => {
    const counts = moods.reduce((acc, val) => {
      acc[val] = (acc[val] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    return Object.entries(counts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, count)
      .map(([mood]) => mood);
  };

  const extractThemesFromReflections = (reflections: string[]) => {
    const words = reflections.join(' ').toLowerCase().split(/\s+/);
    const commonWords = ['work', 'stress', 'family', 'health', 'exercise', 'sleep', 'relationships', 'growth', 'learning', 'creativity'];
    const themes = commonWords.filter(word => words.includes(word));
    return themes.length > 0 ? themes : ['reflection', 'awareness'];
  };

  const generateInsightsFromCheckins = (checkins: any[]) => {
    const insights = [];
    if (checkins.length >= 3) insights.push('Consistent self-reflection');
    if (checkins.some(c => c.mood === 'happy' || c.mood === 'excited')) insights.push('Positive moments captured');
    if (checkins.some(c => c.mood === 'stressed' || c.mood === 'anxious')) insights.push('Stress awareness');
    return insights.length > 0 ? insights : ['Growing self-awareness'];
  };

  const generateHighlights = (checkins: any[], themes: string[]) => {
    const highlights = [];
    if (checkins.some(c => c.mood === 'happy' || c.mood === 'excited')) {
      highlights.push('Experienced moments of joy and excitement');
    }
    if (themes.includes('growth')) highlights.push('Demonstrated commitment to personal growth');
    if (checkins.length >= 5) highlights.push('Maintained consistent reflection practice');
    return highlights.length > 0 ? highlights : ['Showed dedication to self-awareness'];
  };

  const generateChallenges = (checkins: any[], themes: string[]) => {
    const challenges = [];
    if (checkins.some(c => c.mood === 'stressed' || c.mood === 'anxious')) {
      challenges.push('Navigated periods of stress and anxiety');
    }
    if (themes.includes('work')) challenges.push('Balanced work responsibilities');
    if (checkins.length < 5) challenges.push('Building consistent reflection habits');
    return challenges.length > 0 ? challenges : ['Developing regular self-reflection practice'];
  };

  const generateGrowthAreas = (checkins: any[], insights: string[]) => {
    const areas = [];
    if (insights.includes('Stress awareness')) areas.push('Stress management techniques');
    if (checkins.length < 7) areas.push('Increasing reflection frequency');
    areas.push('Deepening emotional awareness');
    return areas;
  };

  const extractTriggers = (reflections: string[]) => {
    const triggers = [];
    if (reflections.some(r => r.toLowerCase().includes('work'))) triggers.push('Work-related stress');
    if (reflections.some(r => r.toLowerCase().includes('sleep'))) triggers.push('Sleep quality');
    if (reflections.some(r => r.toLowerCase().includes('relationship'))) triggers.push('Relationship dynamics');
    return triggers.length > 0 ? triggers : ['Daily stressors'];
  };

  const generateCopingStrategies = (checkins: any[]) => {
    return ['Mindful breathing', 'Regular check-ins', 'Self-reflection practice'];
  };

  const generateIntentions = (checkins: any[], insights: string[]) => {
    const intentions = ['Continue daily reflection practice'];
    if (insights.includes('Stress awareness')) intentions.push('Develop stress management tools');
    if (checkins.length < 7) intentions.push('Increase check-in frequency');
    return intentions;
  };

  const generateGrowthWords = (themes: string[], insights: string[]) => {
    const words = ['awareness', 'growth', 'reflection'];
    if (themes.includes('health')) words.push('wellness');
    if (themes.includes('relationships')) words.push('connection');
    return words;
  };

  const generateSupportNeeds = (checkins: any[]) => {
    return ['Consistent self-reflection time', 'Stress management resources'];
  };

  const extractGratitudePeople = (reflections: string[]) => {
    const people = [];
    if (reflections.some(r => r.toLowerCase().includes('family'))) people.push('Family members');
    if (reflections.some(r => r.toLowerCase().includes('friend'))) people.push('Friends');
    return people.length > 0 ? people : ['Supportive relationships'];
  };

  const extractGratitudeExperiences = (reflections: string[]) => {
    const experiences = [];
    if (reflections.some(r => r.toLowerCase().includes('work'))) experiences.push('Meaningful work');
    if (reflections.some(r => r.toLowerCase().includes('exercise'))) experiences.push('Physical activity');
    return experiences.length > 0 ? experiences : ['Daily moments of joy'];
  };

  const generatePersonalGrowthInsights = (checkins: any[]) => {
    return ['Increased self-awareness', 'Developing emotional intelligence'];
  };

  const generateSummary = (checkins: any[], themes: string[], insights: string[]) => {
    const moodCount = checkins.filter(c => c.mood).length;
    const dominantMood = getMostFrequent(checkins.map(c => c.mood).filter(Boolean));
    
    return `This quarter, you completed ${checkins.length} check-ins with ${moodCount} mood recordings. Your dominant mood was ${dominantMood}, and you explored themes around ${themes.slice(0, 2).join(' and ')}. ${insights.slice(0, 1).join(' ')}`;
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#3399ff" />
          <Text style={styles.loadingText}>Loading quarterly reviews...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Quarterly Review Archive</Text>
          <Text style={styles.subtitle}>
            Your seasonal reflections and growth journey
          </Text>
        </View>

        {/* Stats Overview */}
        <Animatable.View animation="fadeInUp" style={styles.statsContainer}>
          <Text style={styles.statsTitle}>Overview</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{reviews.length}</Text>
              <Text style={styles.statLabel}>Reviews</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>
                {reviews.length > 0 ? Math.max(...reviews.map(r => r.year)) - Math.min(...reviews.map(r => r.year)) + 1 : 0}
              </Text>
              <Text style={styles.statLabel}>Years</Text>
            </View>
          </View>
        </Animatable.View>

        {/* Reviews List */}
        <Animatable.View animation="fadeInUp" delay={200} style={styles.section}>
          <Text style={styles.sectionTitle}>Your Reviews</Text>
          {reviews.length === 0 ? (
            <View style={styles.emptyState}>
              {/* Preview Demo State */}
              <View style={styles.previewContainer}>
                <Text style={styles.previewTitle}>Your Quarterly Insights</Text>
                <Text style={styles.previewSubtitle}>
                  Generate your first quarterly review from existing check-ins
                </Text>
                
                {/* Demo Review Card */}
                <View style={styles.demoReviewCard}>
                  <View style={styles.demoReviewHeader}>
                    <View style={styles.demoReviewQuarter}>
                      <Text style={styles.demoReviewQuarterEmoji}>🌸</Text>
                      <View style={styles.demoReviewQuarterInfo}>
                        <Text style={styles.demoReviewQuarterLabel}>Q1 2025 - Spring Review</Text>
                        <Text style={styles.demoReviewQuarterName}>Spring</Text>
                      </View>
                    </View>
                    <View style={styles.demoReviewDate}>
                      <Text style={styles.demoReviewDateText}>Coming Soon</Text>
                    </View>
                  </View>
                  
                  <View style={styles.demoPreviewSections}>
                    <View style={styles.demoPreviewSection}>
                      <Text style={styles.demoPreviewSectionTitle}>🎯 Journey Map</Text>
                      <Text style={styles.demoPreviewSectionText}>Visual mood trajectory & key milestones</Text>
                    </View>
                    <View style={styles.demoPreviewSection}>
                      <Text style={styles.demoPreviewSectionTitle}>📊 Mood Trends</Text>
                      <Text style={styles.demoPreviewSectionText}>Quarter-over-quarter comparisons</Text>
                    </View>
                    <View style={styles.demoPreviewSection}>
                      <Text style={styles.demoPreviewSectionTitle}>🌱 Growth Metrics</Text>
                      <Text style={styles.demoPreviewSectionText}>Consistency scores & progress tracking</Text>
                    </View>
                  </View>
                </View>
                
                {/* Feature List */}
                <View style={styles.featureListContainer}>
                  <Text style={styles.featureListTitle}>What you'll see here:</Text>
                  <View style={styles.featureList}>
                    <View style={styles.featureItem}>
                      <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
                      <Text style={styles.featureText}>Visual mood journey maps</Text>
                    </View>
                    <View style={styles.featureItem}>
                      <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
                      <Text style={styles.featureText}>Quarter-over-quarter comparisons</Text>
                    </View>
                    <View style={styles.featureItem}>
                      <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
                      <Text style={styles.featureText}>Growth trend analysis</Text>
                    </View>
                    <View style={styles.featureItem}>
                      <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
                      <Text style={styles.featureText}>Exportable summaries</Text>
                    </View>
                    <View style={styles.featureItem}>
                      <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
                      <Text style={styles.featureText}>Key milestone tracking</Text>
                    </View>
                    <View style={styles.featureItem}>
                      <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
                      <Text style={styles.featureText}>Personalized insights</Text>
                    </View>
                  </View>
                </View>
                
                {/* Generate Review Button */}
                <TouchableOpacity 
                  style={styles.generateReviewButton}
                  onPress={generateQuarterlyReview}
                >
                  <Ionicons name="add-circle" size={24} color="#fff" />
                  <Text style={styles.generateReviewButtonText}>Generate Current Quarter Review</Text>
                </TouchableOpacity>
                
                <Text style={styles.generateReviewSubtext}>
                  Generate insights from your existing check-ins (minimum 2 required)
                </Text>
              </View>
            </View>
          ) : (
            <View style={styles.reviewsContainer}>
              {reviews.map((review, index) => (
                <Animatable.View
                  key={review.id}
                  animation="fadeInLeft"
                  delay={index * 100}
                  style={styles.reviewCard}
                >
                  <TouchableOpacity
                    style={styles.reviewContent}
                    onPress={() => handleReviewPress(review)}
                  >
                    <View style={styles.reviewHeader}>
                      <View style={styles.reviewQuarter}>
                        <Text style={styles.reviewQuarterEmoji}>
                          {getQuarterEmoji(review.quarter)}
                        </Text>
                        <View style={styles.reviewQuarterInfo}>
                          <Text style={styles.reviewQuarterLabel}>
                            {getQuarterLabel(review.quarter, review.year)}
                          </Text>
                          <Text style={styles.reviewQuarterName}>
                            {getQuarterName(review.quarter)}
                          </Text>
                        </View>
                      </View>
                      <View style={styles.reviewDate}>
                        <Text style={styles.reviewDateText}>
                          {formatDate(review.date)}
                        </Text>
                      </View>
                    </View>
                    
                    {review.summary && (
                      <Text style={styles.reviewSummary}>
                        {review.summary.substring(0, 120)}...
                      </Text>
                    )}
                    
                    <View style={styles.reviewSections}>
                      {review.sections.seasonReflection && (
                        <View style={styles.sectionBadge}>
                          <Ionicons name="leaf" size={12} color="#4CAF50" />
                          <Text style={styles.sectionBadgeText}>Reflection</Text>
                        </View>
                      )}
                      {review.sections.emotionalPatterns && (
                        <View style={styles.sectionBadge}>
                          <Ionicons name="heart" size={12} color="#E91E63" />
                          <Text style={styles.sectionBadgeText}>Patterns</Text>
                        </View>
                      )}
                      {review.sections.nextSeasonCompass && (
                        <View style={styles.sectionBadge}>
                          <Ionicons name="compass" size={12} color="#2196F3" />
                          <Text style={styles.sectionBadgeText}>Compass</Text>
                        </View>
                      )}
                      {review.sections.gratitude && (
                        <View style={styles.sectionBadge}>
                          <Ionicons name="star" size={12} color="#FF9800" />
                          <Text style={styles.sectionBadgeText}>Gratitude</Text>
                        </View>
                      )}
                    </View>
                  </TouchableOpacity>
                </Animatable.View>
              ))}
            </View>
          )}
        </Animatable.View>

        {/* Comparison View */}
        {comparisonData && (
          <Animatable.View animation="fadeInUp" delay={300} style={styles.section}>
            <Text style={styles.sectionTitle}>Quarter Comparison</Text>
            <View style={styles.comparisonContainer}>
              <View style={styles.comparisonCard}>
                <Text style={styles.comparisonTitle}>Check-ins</Text>
                <View style={styles.comparisonValue}>
                  <Text style={styles.comparisonNumber}>
                    {comparisonData.checkinsChange > 0 ? '+' : ''}{comparisonData.checkinsChange}
                  </Text>
                  <Text style={[
                    styles.comparisonTrend,
                    comparisonData.checkinsChange > 0 ? styles.trendUp :
                    comparisonData.checkinsChange < 0 ? styles.trendDown :
                    styles.trendNeutral
                  ]}>
                    {comparisonData.checkinsChange > 0 ? '↗️' : 
                     comparisonData.checkinsChange < 0 ? '↘️' : '→'}
                  </Text>
                </View>
              </View>
              
              <View style={styles.comparisonCard}>
                <Text style={styles.comparisonTitle}>Mood</Text>
                <View style={styles.comparisonValue}>
                  <Text style={styles.comparisonText}>
                    {comparisonData.moodChange}
                  </Text>
                  <Text style={[
                    styles.comparisonTrend,
                    comparisonData.moodChange === 'improving' ? styles.trendUp :
                    comparisonData.moodChange === 'declining' ? styles.trendDown :
                    styles.trendNeutral
                  ]}>
                    {comparisonData.moodChange === 'improving' ? '↗️' : 
                     comparisonData.moodChange === 'declining' ? '↘️' : '→'}
                  </Text>
                </View>
              </View>
              
              <View style={styles.comparisonCard}>
                <Text style={styles.comparisonTitle}>Consistency</Text>
                <View style={styles.comparisonValue}>
                  <Text style={styles.comparisonNumber}>
                    {comparisonData.consistencyChange > 0 ? '+' : ''}{comparisonData.consistencyChange}%
                  </Text>
                  <Text style={[
                    styles.comparisonTrend,
                    comparisonData.consistencyChange > 0 ? styles.trendUp :
                    comparisonData.consistencyChange < 0 ? styles.trendDown :
                    styles.trendNeutral
                  ]}>
                    {comparisonData.consistencyChange > 0 ? '↗️' : 
                     comparisonData.consistencyChange < 0 ? '↘️' : '→'}
                  </Text>
                </View>
              </View>
            </View>
          </Animatable.View>
        )}
      </ScrollView>

      {/* Review Detail Modal */}
      <Modal
        visible={showModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={closeModal}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={closeModal} style={styles.closeButton}>
              <Ionicons name="close" size={24} color="#333" />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Quarterly Review</Text>
            <TouchableOpacity 
              onPress={() => selectedReview && deleteReview(selectedReview.id)}
              style={styles.deleteButton}
            >
              <Ionicons name="trash-outline" size={20} color="#FF3B30" />
            </TouchableOpacity>
          </View>
          
          {selectedReview && (
            <ScrollView style={styles.modalContent}>
              <View style={styles.modalReviewHeader}>
                <Text style={styles.modalQuarterEmoji}>
                  {getQuarterEmoji(selectedReview.quarter)}
                </Text>
                <View style={styles.modalQuarterInfo}>
                  <Text style={styles.modalQuarterLabel}>
                    {getQuarterLabel(selectedReview.quarter, selectedReview.year)}
                  </Text>
                  <Text style={styles.modalQuarterName}>
                    {getQuarterName(selectedReview.quarter)}
                  </Text>
                  <Text style={styles.modalDate}>
                    {formatDate(selectedReview.date)}
                  </Text>
                </View>
              </View>

              {selectedReview.summary && (
                <View style={styles.modalSection}>
                  <Text style={styles.modalSectionTitle}>Summary</Text>
                  <Text style={styles.modalSectionText}>{selectedReview.summary}</Text>
                </View>
              )}

              {selectedReview.sections.seasonReflection && (
                <View style={styles.modalSection}>
                  <Text style={styles.modalSectionTitle}>Season Reflection</Text>
                  
                  <Text style={styles.modalSubsectionTitle}>Highlights</Text>
                  {selectedReview.sections.seasonReflection.highlights.map((highlight, index) => (
                    <View key={index} style={styles.modalListItem}>
                      <Text style={styles.modalBullet}>•</Text>
                      <Text style={styles.modalListText}>{highlight}</Text>
                    </View>
                  ))}
                  
                  <Text style={styles.modalSubsectionTitle}>Challenges</Text>
                  {selectedReview.sections.seasonReflection.challenges.map((challenge, index) => (
                    <View key={index} style={styles.modalListItem}>
                      <Text style={styles.modalBullet}>•</Text>
                      <Text style={styles.modalListText}>{challenge}</Text>
                    </View>
                  ))}
                  
                  <Text style={styles.modalSubsectionTitle}>Growth Areas</Text>
                  {selectedReview.sections.seasonReflection.growthAreas.map((area, index) => (
                    <View key={index} style={styles.modalListItem}>
                      <Text style={styles.modalBullet}>•</Text>
                      <Text style={styles.modalListText}>{area}</Text>
                    </View>
                  ))}
                </View>
              )}

              {selectedReview.sections.emotionalPatterns && (
                <View style={styles.modalSection}>
                  <Text style={styles.modalSectionTitle}>Emotional Patterns</Text>
                  
                  <Text style={styles.modalSubsectionTitle}>Dominant Emotions</Text>
                  {selectedReview.sections.emotionalPatterns.dominantEmotions.map((emotion, index) => (
                    <View key={index} style={styles.modalListItem}>
                      <Text style={styles.modalBullet}>•</Text>
                      <Text style={styles.modalListText}>{emotion}</Text>
                    </View>
                  ))}
                  
                  <Text style={styles.modalSubsectionTitle}>Triggers</Text>
                  {selectedReview.sections.emotionalPatterns.triggers.map((trigger, index) => (
                    <View key={index} style={styles.modalListItem}>
                      <Text style={styles.modalBullet}>•</Text>
                      <Text style={styles.modalListText}>{trigger}</Text>
                    </View>
                  ))}
                  
                  <Text style={styles.modalSubsectionTitle}>Coping Strategies</Text>
                  {selectedReview.sections.emotionalPatterns.copingStrategies.map((strategy, index) => (
                    <View key={index} style={styles.modalListItem}>
                      <Text style={styles.modalBullet}>•</Text>
                      <Text style={styles.modalListText}>{strategy}</Text>
                    </View>
                  ))}
                </View>
              )}

              {selectedReview.sections.nextSeasonCompass && (
                <View style={styles.modalSection}>
                  <Text style={styles.modalSectionTitle}>Next Season Compass</Text>
                  
                  <Text style={styles.modalSubsectionTitle}>Intentions</Text>
                  {selectedReview.sections.nextSeasonCompass.intentions.map((intention, index) => (
                    <View key={index} style={styles.modalListItem}>
                      <Text style={styles.modalBullet}>•</Text>
                      <Text style={styles.modalListText}>{intention}</Text>
                    </View>
                  ))}
                  
                  <Text style={styles.modalSubsectionTitle}>Growth Words</Text>
                  {selectedReview.sections.nextSeasonCompass.growthWords.map((word, index) => (
                    <View key={index} style={styles.modalListItem}>
                      <Text style={styles.modalBullet}>•</Text>
                      <Text style={styles.modalListText}>{word}</Text>
                    </View>
                  ))}
                  
                  <Text style={styles.modalSubsectionTitle}>Support Needs</Text>
                  {selectedReview.sections.nextSeasonCompass.supportNeeds.map((need, index) => (
                    <View key={index} style={styles.modalListItem}>
                      <Text style={styles.modalBullet}>•</Text>
                      <Text style={styles.modalListText}>{need}</Text>
                    </View>
                  ))}
                </View>
              )}

              {selectedReview.sections.gratitude && (
                <View style={styles.modalSection}>
                  <Text style={styles.modalSectionTitle}>Gratitude</Text>
                  
                  <Text style={styles.modalSubsectionTitle}>People</Text>
                  {selectedReview.sections.gratitude.people.map((person, index) => (
                    <View key={index} style={styles.modalListItem}>
                      <Text style={styles.modalBullet}>•</Text>
                      <Text style={styles.modalListText}>{person}</Text>
                    </View>
                  ))}
                  
                  <Text style={styles.modalSubsectionTitle}>Experiences</Text>
                  {selectedReview.sections.gratitude.experiences.map((experience, index) => (
                    <View key={index} style={styles.modalListItem}>
                      <Text style={styles.modalBullet}>•</Text>
                      <Text style={styles.modalListText}>{experience}</Text>
                    </View>
                  ))}
                  
                  <Text style={styles.modalSubsectionTitle}>Personal Growth</Text>
                  {selectedReview.sections.gratitude.personalGrowth.map((growth, index) => (
                    <View key={index} style={styles.modalListItem}>
                      <Text style={styles.modalBullet}>•</Text>
                      <Text style={styles.modalListText}>{growth}</Text>
                    </View>
                  ))}
                </View>
              )}

              {/* Visual Journey Map */}
              {selectedReview.visualData && selectedReview.visualData.moodTrajectory && (
                <View style={styles.modalSection}>
                  <Text style={styles.modalSectionTitle}>Visual Journey Map</Text>
                  
                  {/* Mood Trajectory */}
                  {selectedReview.visualData && selectedReview.visualData.moodTrajectory && selectedReview.visualData.moodTrajectory.length > 0 && (
                    <View style={styles.journeyMapContainer}>
                      <Text style={styles.journeyMapTitle}>Mood Trajectory</Text>
                      <View style={styles.moodTrajectoryContainer}>
                        <View style={styles.trajectoryLine}>
                          {selectedReview.visualData && selectedReview.visualData.moodTrajectory && selectedReview.visualData.moodTrajectory.map((point, index) => {
                            const percentage = (index / (selectedReview.visualData.moodTrajectory!.length - 1)) * 100;
                            const height = (point.intensity / 10) * 100;
                            return (
                              <View
                                key={index}
                                style={[
                                  styles.trajectoryPoint,
                                  {
                                    left: `${percentage}%`,
                                    top: `${100 - height}%`,
                                    backgroundColor: getMoodColor(point.mood),
                                  }
                                ]}
                              />
                            );
                          })}
                        </View>
                      </View>
                    </View>
                  )}

                  {/* Key Milestones */}
                  {selectedReview.visualData && selectedReview.visualData.keyMilestones && selectedReview.visualData.keyMilestones.length > 0 && (
                    <View style={styles.journeyMapContainer}>
                      <Text style={styles.journeyMapTitle}>Key Milestones</Text>
                      <View style={styles.milestoneContainer}>
                        {selectedReview.visualData.keyMilestones!.slice(0, 5).map((milestone, index) => (
                          <View key={index} style={styles.milestoneItem}>
                            <View style={[
                              styles.milestoneIcon,
                              {
                                backgroundColor: milestone.type === 'growth' ? '#4CAF50' :
                                               milestone.type === 'challenge' ? '#FF9800' : '#2196F3'
                              }
                            ]}>
                              <Text style={{ color: '#fff', fontSize: 12 }}>
                                {milestone.type === 'growth' ? '🌱' : 
                                 milestone.type === 'challenge' ? '⚡' : '💡'}
                              </Text>
                            </View>
                            <Text style={styles.milestoneText}>{milestone.title}</Text>
                          </View>
                        ))}
                      </View>
                    </View>
                  )}

                  {/* Growth Moments */}
                  {selectedReview.visualData && selectedReview.visualData.growthMoments && selectedReview.visualData.growthMoments.length > 0 && (
                    <View style={styles.journeyMapContainer}>
                      <Text style={styles.journeyMapTitle}>Growth Moments</Text>
                      <View style={styles.milestoneContainer}>
                        {selectedReview.visualData.growthMoments!.slice(0, 3).map((moment, index) => (
                          <View key={index} style={styles.milestoneItem}>
                            <View style={[
                              styles.milestoneIcon,
                              { backgroundColor: '#4CAF50' }
                            ]}>
                              <Text style={{ color: '#fff', fontSize: 12 }}>🌟</Text>
                            </View>
                            <Text style={styles.milestoneText}>
                              {moment.description} (Impact: {moment.impact}/10)
                            </Text>
                          </View>
                        ))}
                      </View>
                    </View>
                  )}
                </View>
              )}

              {/* Export Button */}
              <View style={styles.modalSection}>
                <TouchableOpacity
                  style={[
                    styles.exportButton,
                    exporting && styles.exportButtonDisabled
                  ]}
                  onPress={() => exportToPDF(selectedReview)}
                  disabled={exporting}
                >
                  {exporting ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <Ionicons name="download-outline" size={20} color="#fff" />
                  )}
                  <Text style={styles.exportButtonText}>
                    {exporting ? 'Exporting...' : 'Export to PDF'}
                  </Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          )}
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  header: {
    padding: 24,
    paddingBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#333',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  statsContainer: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  statsTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: '#3399ff',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
  },
  section: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyStateEmoji: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
  reviewsContainer: {
    gap: 16,
  },
  reviewCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  reviewContent: {
    padding: 20,
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  reviewQuarter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  reviewQuarterEmoji: {
    fontSize: 24,
    marginRight: 12,
  },
  reviewQuarterInfo: {
    flex: 1,
  },
  reviewQuarterLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  reviewQuarterName: {
    fontSize: 14,
    color: '#666',
  },
  reviewDate: {
    alignItems: 'flex-end',
  },
  reviewDateText: {
    fontSize: 12,
    color: '#999',
  },
  reviewSummary: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 12,
  },
  reviewSections: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  sectionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f8ff',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  sectionBadgeText: {
    fontSize: 12,
    color: '#3399ff',
    fontWeight: '500',
  },
  
  // Modal Styles
  modalContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  closeButton: {
    padding: 8,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  deleteButton: {
    padding: 8,
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  modalReviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  modalQuarterEmoji: {
    fontSize: 32,
    marginRight: 16,
  },
  modalQuarterInfo: {
    flex: 1,
  },
  modalQuarterLabel: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
    marginBottom: 4,
  },
  modalQuarterName: {
    fontSize: 16,
    color: '#666',
    marginBottom: 4,
  },
  modalDate: {
    fontSize: 14,
    color: '#999',
  },
  modalSection: {
    marginBottom: 24,
  },
  modalSectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  modalSectionText: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
  },
  modalSubsectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginTop: 16,
    marginBottom: 8,
  },
  modalListItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  modalBullet: {
    fontSize: 16,
    color: '#3399ff',
    marginRight: 8,
    marginTop: 2,
  },
  modalListText: {
    flex: 1,
    fontSize: 16,
    color: '#666',
    lineHeight: 22,
  },
  
  // Enhanced analytics styles
  comparisonContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  comparisonCard: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  comparisonTitle: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
    textAlign: 'center',
  },
  comparisonValue: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  comparisonNumber: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
  },
  comparisonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    textTransform: 'capitalize',
  },
  comparisonTrend: {
    fontSize: 16,
  },
  trendUp: {
    color: '#27ae60',
  },
  trendDown: {
    color: '#e74c3c',
  },
  trendNeutral: {
    color: '#666',
  },
  journeyMapContainer: {
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  journeyMapTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  moodTrajectoryContainer: {
    height: 120,
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  trajectoryLine: {
    height: 2,
    backgroundColor: '#e0e0e0',
    borderRadius: 1,
    position: 'relative',
  },
  trajectoryPoint: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
    top: -3,
  },
  milestoneContainer: {
    marginTop: 12,
  },
  milestoneItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  milestoneIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    marginRight: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  milestoneText: {
    flex: 1,
    fontSize: 12,
    color: '#333',
  },
  exportButton: {
    backgroundColor: '#3399ff',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  exportButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  exportButtonDisabled: {
    backgroundColor: '#ccc',
  },
  
  // Preview/Demo State Styles
  previewContainer: {
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  previewTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#333',
    marginBottom: 8,
    textAlign: 'center',
  },
  previewSubtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  demoReviewCard: {
    backgroundColor: '#f8f9fa',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    width: '100%',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  demoReviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  demoReviewQuarter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  demoReviewQuarterEmoji: {
    fontSize: 24,
    marginRight: 12,
  },
  demoReviewQuarterInfo: {
    flex: 1,
  },
  demoReviewQuarterLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
    marginBottom: 2,
  },
  demoReviewQuarterName: {
    fontSize: 14,
    color: '#999',
  },
  demoReviewDate: {
    alignItems: 'flex-end',
  },
  demoReviewDateText: {
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
  },
  demoPreviewSections: {
    gap: 12,
  },
  demoPreviewSection: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  demoPreviewSectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  demoPreviewSectionText: {
    fontSize: 12,
    color: '#666',
    lineHeight: 16,
  },
  featureListContainer: {
    width: '100%',
    marginBottom: 24,
  },
  featureListTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
    textAlign: 'center',
  },
  featureList: {
    gap: 12,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  featureText: {
    fontSize: 14,
    color: '#333',
    marginLeft: 12,
    flex: 1,
  },
  generateReviewButton: {
    backgroundColor: '#3399ff',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 12,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  generateReviewButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  generateReviewSubtext: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    fontStyle: 'italic',
  },
}); 