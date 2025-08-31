import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  View, Text, TouchableOpacity, StyleSheet, SafeAreaView, 
  ScrollView, Alert, KeyboardAvoidingView, Platform, Modal 
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Ionicons from 'react-native-vector-icons/Ionicons';
import * as Animatable from 'react-native-animatable';

import { generateCheckInInsights } from '../utils/unifiedInsights';
import { 
  useFeatureAvailability, 
  useUnlockableFeatures, 
  useUserProfile 
} from '../utils/stateManager';
import ErrorBoundary from '../components/ErrorBoundary';
import { withErrorHandling, showErrorAlert } from '../utils/errorHandler';

// Import moods and formatHour from App.tsx
const moods = [
  { value: 'happy', label: 'Happy' },
  { value: 'excited', label: 'Excited' },
  { value: 'grateful', label: 'Grateful' },
  { value: 'calm', label: 'Calm' },
  { value: 'content', label: 'Content' },
  { value: 'okay', label: 'Okay' },
  { value: 'neutral', label: 'Neutral' },
  { value: 'tired', label: 'Tired' },
  { value: 'sad', label: 'Sad' },
  { value: 'anxious', label: 'Anxious' },
  { value: 'stressed', label: 'Stressed' },
  { value: 'angry', label: 'Angry' },
  { value: 'frustrated', label: 'Frustrated' },
  { value: 'overwhelmed', label: 'Overwhelmed' },
  { value: 'mixed', label: 'Mixed' }
];

const formatHour = (hour: number) => {
  if (hour === 0) return 12;
  if (hour > 12) return hour - 12;
  return hour;
};

const CHECKINS_KEY = 'checkins';
const PREFERENCE_KEY = '@MirrorEngine:checkinPreference';

// Add test data generation function
const generateTestData = async () => {
  try {
    // Enhanced test data generation with more varied moods and scores
    const testCheckins = [];
    const moods = ['happy', 'calm', 'stressed', 'excited', 'sad', 'anxious', 'grateful', 'tired', 'angry', 'overwhelmed'];
    const reflections = [
      "Today was really productive and I felt great about my progress.",
      "Feeling a bit overwhelmed with work but managing to stay calm.",
      "Had a stressful meeting but handled it well.",
      "Excited about the new project I'm starting!",
      "Feeling a bit down today, but that's okay.",
      "Anxious about upcoming deadlines but working through it.",
      "Grateful for the support of my friends and family.",
      "Tired from a long day but accomplished a lot.",
      "Frustrated with some technical issues but staying positive.",
      "Feeling overwhelmed but taking it one step at a time."
    ];
    
    // Generate 30 days of varied data
    for (let i = 29; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      
      // Create 1-3 check-ins per day with varied times
      const checkinsPerDay = Math.floor(Math.random() * 3) + 1;
      
      for (let j = 0; j < checkinsPerDay; j++) {
        const checkinDate = new Date(date);
        // Vary the time of day (morning, afternoon, evening)
        const hour = j === 0 ? 9 + Math.floor(Math.random() * 3) : // Morning
                    j === 1 ? 14 + Math.floor(Math.random() * 4) : // Afternoon
                    19 + Math.floor(Math.random() * 3); // Evening
        
        checkinDate.setHours(hour, Math.floor(Math.random() * 60), 0, 0);
        
        // Create more varied mood patterns with realistic energy progression
        let mood;
        if (i < 7) {
          // First week: Building momentum (mostly positive with some challenges)
          const week1Moods = ['happy', 'excited', 'grateful', 'calm', 'tired', 'stressed', 'happy'];
          mood = week1Moods[i] || 'happy';
        } else if (i < 14) {
          // Second week: Peak performance (high energy, positive states)
          const week2Moods = ['excited', 'happy', 'grateful', 'excited', 'happy', 'calm', 'excited'];
          mood = week2Moods[i - 7] || 'happy';
        } else if (i < 21) {
          // Third week: Challenges and stress (mixed, some low energy)
          const week3Moods = ['stressed', 'anxious', 'tired', 'sad', 'overwhelmed', 'angry', 'tired'];
          mood = week3Moods[i - 14] || 'stressed';
        } else {
          // Fourth week: Recovery and growth (improving energy)
          const week4Moods = ['calm', 'grateful', 'happy', 'excited', 'calm', 'happy', 'grateful'];
          mood = week4Moods[i - 21] || 'calm';
        }
        
        const reflection = reflections[Math.floor(Math.random() * reflections.length)];
        
        testCheckins.push({
          id: `test_${Date.now()}_${i}_${j}`,
          date: checkinDate.toISOString(),
          mood: mood,
          reflection: reflection,
          entryType: 'text',
          voiceId: null,
          voiceDuration: null,
          bodyMap: null,
          partId: null,
          restMode: false
        });
      }
    }
    
    // Save test data
    await AsyncStorage.setItem('checkins', JSON.stringify(testCheckins));
    
    // Generate some sample insights
    const sampleInsights = [
      {
        id: 'insight_1',
        title: 'Morning Energy Pattern',
        content: 'You tend to feel most positive in the morning hours, particularly around 9-11 AM.',
        type: 'pattern',
        date: new Date().toISOString(),
        starred: false
      },
      {
        id: 'insight_2', 
        title: 'Stress Management',
        content: 'When feeling stressed, you often find relief through reflection and self-awareness.',
        type: 'insight',
        date: new Date().toISOString(),
        starred: false
      }
    ];
    
    await AsyncStorage.setItem('@OWNLY:starredInsights', JSON.stringify(sampleInsights));
    
    Alert.alert(
      'Test Data Generated!',
      `Created ${testCheckins.length} check-ins over 30 days with varied moods and times. Check the Progress and Insights tabs to see the data!`,
      [{ text: 'OK' }]
    );
  } catch (error) {
    console.error('Error generating test data:', error);
    Alert.alert('Error', 'Failed to generate test data');
  }
};

function HomeScreenContent() {

  const [userPreference, setUserPreference] = useState<'quick' | 'full' | null>(null);
  const [todayCheckins, setTodayCheckins] = useState<any[]>([]);
  const [currentStreak, setCurrentStreak] = useState(0);
  const [isRestMode, setIsRestMode] = useState(false);
  const [latestInsight, setLatestInsight] = useState<any>(null);
  const [showInsight, setShowInsight] = useState(false);

  // Feature progress state
  const [userProfile] = useUserProfile();
  const unlockableFeatures = useUnlockableFeatures();

  // Memoized computed values
  const todaySummary = useMemo(() => {
    if (todayCheckins.length === 0) {
      return { message: 'No check-ins today', mood: null };
    }
    
    const latestCheckin = todayCheckins[todayCheckins.length - 1];
    const moodCounts: Record<string, number> = {};
    todayCheckins.forEach(checkin => {
      if (checkin.mood) {
        moodCounts[checkin.mood] = (moodCounts[checkin.mood] || 0) + 1;
      }
    });
    
    const mostFrequentMood = Object.entries(moodCounts).reduce((a, b) => 
      moodCounts[a[0]] > moodCounts[b[0]] ? a : b
    )[0];
    
    return {
      message: `You've checked in ${todayCheckins.length} time${todayCheckins.length > 1 ? 's' : ''} today`,
      mood: mostFrequentMood || latestCheckin.mood
    };
  }, [todayCheckins]);

  const featureProgressText = useMemo(() => {
    if (unlockableFeatures.length === 0) return null;
    const nextFeature = unlockableFeatures[0];
    return `${nextFeature.progress.current}/${nextFeature.progress.required} check-ins to unlock ${nextFeature.name}`;
  }, [unlockableFeatures]);

  useEffect(() => {
    loadUserPreference();
    loadTodayData();
  }, []);

  const loadUserPreference = withErrorHandling(async () => {
    const preference = await AsyncStorage.getItem(PREFERENCE_KEY);
    if (preference) {
      setUserPreference(preference as 'quick' | 'full');
    }
  }, { componentName: 'HomeScreen', errorMessage: 'Failed to load user preference' });

  const loadTodayData = withErrorHandling(async () => {
    const checkinsRaw = await AsyncStorage.getItem(CHECKINS_KEY);
    const checkins = checkinsRaw ? JSON.parse(checkinsRaw) : [];
    
    // Filter today's check-ins
    const today = new Date().toDateString();
    const todaysEntries = checkins.filter((c: any) => 
      new Date(c.date).toDateString() === today
    );
    setTodayCheckins(todaysEntries);

    // Calculate current streak
    let streak = 0;
    const sortedCheckins = [...checkins].sort((a, b) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    );
    
    let currentDate = new Date();
    for (const checkin of sortedCheckins) {
      const checkinDate = new Date(checkin.date);
      const diffDays = Math.floor((currentDate.getTime() - checkinDate.getTime()) / (1000 * 60 * 60 * 24));
      
      if (diffDays === streak) {
        streak++;
      } else {
        break;
      }
    }
    setCurrentStreak(streak);

    // Check Rest Mode setting
    const settingsRaw = await AsyncStorage.getItem('@MirrorEngine:settings');
    if (settingsRaw) {
      const settings = JSON.parse(settingsRaw);
      setIsRestMode(settings.restMode || false);
    }
  }, { componentName: 'HomeScreen', errorMessage: 'Failed to load today data' });

  const navigation = useNavigation();

  const handleQuickCheckin = useCallback(() => {
    saveUserPreference('quick');
    (navigation as any).navigate('CheckinFlow', { mode: 'quick' });
  }, [navigation]);

  const handleFullCheckin = useCallback(() => {
    saveUserPreference('full');
    (navigation as any).navigate('CheckinFlow', { mode: 'full' });
  }, [navigation]);

  const saveUserPreference = withErrorHandling(async (preference: 'quick' | 'full') => {
    await AsyncStorage.setItem(PREFERENCE_KEY, preference);
    setUserPreference(preference);
  }, { componentName: 'HomeScreen', errorMessage: 'Failed to save user preference' });

  const handleCheckinComplete = useCallback(withErrorHandling(async (checkinData?: any) => {
    // Generate insights if we have checkin data
    if (checkinData) {
      const insight = await generateCheckInInsights(checkinData);
      setLatestInsight(insight);
      setShowInsight(true);
    }
    
    loadTodayData(); // Refresh data after check-in
  }, { componentName: 'HomeScreen', errorMessage: 'Failed to complete check-in' }), []);

  const handleGenerateTestData = withErrorHandling(async () => {
    await generateTestData();
    loadTodayData(); // Refresh the data
  }, { componentName: 'HomeScreen', errorMessage: 'Failed to generate test data' });

  return (
    <SafeAreaView style={[styles.container, isRestMode && styles.containerRestMode]}>
      <KeyboardAvoidingView 
        style={{ flex: 1 }} 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* OWNLY Branding */}
          <Animatable.View animation="fadeInDown" style={styles.brandingContainer}>
            <Text style={styles.brandingLogo}>🌿</Text>
            <Text style={styles.brandingName}>OWNLY</Text>
          </Animatable.View>

          {/* Streak Display */}
          {currentStreak > 0 && !isRestMode && (
            <Animatable.View animation="fadeInDown" style={styles.streakContainer}>
              <Text style={styles.streakEmoji}>✨</Text>
              <View style={styles.streakInfo}>
                <Text style={styles.streakNumber}>{currentStreak}</Text>
                <Text style={styles.streakLabel}>days of practice</Text>
              </View>
            </Animatable.View>
          )}

          {/* Welcome Message */}
          <Animatable.View animation="fadeInUp" delay={200}>
            <Text style={[styles.title, isRestMode && styles.titleRestMode]}>
              {isRestMode ? 'Take a moment to check in' : 'How are you feeling right now?'}
            </Text>
          </Animatable.View>

          {/* Feature Progress Indicator */}
          {unlockableFeatures.length > 0 && !isRestMode && (
            <Animatable.View animation="fadeInUp" delay={250} style={styles.featureProgressIndicator}>
              <Text style={styles.featureProgressText}>
                🎉 {unlockableFeatures.length} feature{unlockableFeatures.length !== 1 ? 's' : ''} ready to unlock!
              </Text>
            </Animatable.View>
          )}

          {/* Today's Check-ins Summary */}
          {todayCheckins.length > 0 && (
            <Animatable.View animation="fadeInUp" delay={300} style={styles.todaySummary}>
              <Text style={styles.todaySummaryTitle}>
                Today's Check-ins ({todayCheckins.length})
              </Text>
              <Text style={styles.todaySummaryText}>
                {todayCheckins.length === 1 
                  ? 'You\'ve already checked in once today'
                  : `You've checked in ${todayCheckins.length} times today`
                }
              </Text>
            </Animatable.View>
          )}

          {/* Test Data Button - Only show if no data exists */}
          {todayCheckins.length === 0 && (
            <Animatable.View animation="fadeInUp" delay={250} style={styles.testDataContainer}>
              <TouchableOpacity
                style={styles.testDataButton}
                onPress={handleGenerateTestData}
              >
                <Ionicons name="analytics-outline" size={20} color="#fff" />
                <Text style={styles.testDataButtonText}>Generate Sample Data</Text>
              </TouchableOpacity>
              <Text style={styles.testDataDescription}>
                Create test data to see charts and insights in action
              </Text>
            </Animatable.View>
          )}

          {/* Check-in Options */}
          <Animatable.View animation="fadeInUp" delay={400} style={styles.optionsContainer}>
            {/* Quick Check-in Button */}
            <TouchableOpacity
              style={[
                styles.checkinButton,
                styles.quickCheckinButton,
                userPreference === 'quick' && styles.preferredButton
              ]}
              onPress={handleQuickCheckin}
            >
              <View style={styles.buttonContent}>
                <View style={styles.buttonHeader}>
                  <Ionicons name="flash" size={24} color="#fff" />
                  <Text style={styles.buttonTitle}>Quick Check-in</Text>
                  {userPreference === 'quick' && (
                    <View style={styles.lastUsedIndicator}>
                      <Ionicons name="checkmark-circle" size={16} color="#666" />
                      <Text style={styles.lastUsedText}>Last used</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.buttonDescription}>
                  Just mood and reflection
                </Text>
              </View>
            </TouchableOpacity>

            {/* Full Check-in Button */}
            <TouchableOpacity
              style={[
                styles.checkinButton,
                styles.fullCheckinButton,
                userPreference === 'full' && styles.preferredButton
              ]}
              onPress={handleFullCheckin}
            >
              <View style={styles.buttonContent}>
                <View style={styles.buttonHeader}>
                  <Ionicons name="layers" size={24} color="#fff" />
                  <Text style={styles.buttonTitle}>Full Check-in</Text>
                  {userPreference === 'full' && (
                    <View style={styles.lastUsedIndicator}>
                      <Ionicons name="checkmark-circle" size={16} color="#666" />
                      <Text style={styles.lastUsedText}>Last used</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.buttonDescription}>
                  {/* STREAMLINE: Body map and parts work commented out for launch */}
                  Mood and reflection
                </Text>
              </View>
            </TouchableOpacity>
          </Animatable.View>

          {/* Recent Check-ins */}
          {todayCheckins.length > 0 && (
            <Animatable.View animation="fadeInUp" delay={500} style={styles.recentContainer}>
              <Text style={styles.recentTitle}>Today's Reflections</Text>
              {todayCheckins.map((checkin, index) => {
                // Extract hour and minute from date if not available as separate properties
                let hour = checkin.hour;
                let minute = checkin.minute;
                
                if (hour === undefined || minute === undefined) {
                  const checkinDate = new Date(checkin.date);
                  hour = checkinDate.getHours();
                  minute = checkinDate.getMinutes();
                }
                
                return (
                  <View key={checkin.id} style={styles.recentItem}>
                    <View style={styles.recentHeader}>
                      <Text style={styles.recentTime}>
                        {formatHour(hour || 0)}:{(minute || 0).toString().padStart(2, '0')}
                      </Text>
                      <Text style={styles.recentMood}>
                        {moods.find(m => m.value === checkin.mood)?.label || 'Unknown'}
                      </Text>
                    </View>
                    {checkin.reflection && (
                      <Text style={styles.recentReflection} numberOfLines={2}>
                        {checkin.reflection}
                      </Text>
                    )}
                  </View>
                );
              })}
            </Animatable.View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>



      {/* Insight Modal */}
      {showInsight && latestInsight && (
        <Modal
          visible={showInsight}
          animationType="fade"
          transparent={true}
          onRequestClose={() => setShowInsight(false)}
        >
          <View style={styles.insightModalOverlay}>
            <Animatable.View animation="zoomIn" style={styles.insightModalContent}>
              <View style={styles.insightHeader}>
                <Ionicons name="bulb-outline" size={24} color="#4CAF50" />
                <Text style={styles.insightTitle}>Your Insight</Text>
              </View>
              
              <View style={styles.insightBody}>
                <Text style={styles.insightMoodScore}>
                  Mood Score: {latestInsight.moodInsight.score}/10
                </Text>
                <Text style={styles.insightDescription}>
                  {latestInsight.moodInsight.description}
                </Text>
                <Text style={styles.insightGuidance}>
                  {latestInsight.moodInsight.guidance}
                </Text>
                
                {latestInsight.patternInsight && (
                  <View style={styles.patternInsightContainer}>
                    <Text style={styles.patternInsightTitle}>Pattern Notice:</Text>
                    <Text style={styles.patternInsightText}>
                      {latestInsight.patternInsight}
                    </Text>
                  </View>
                )}
                
                <View style={styles.nextStepsContainer}>
                  <Text style={styles.nextStepsTitle}>Next Steps:</Text>
                  {latestInsight.nextSteps.map((step: string, index: number) => (
                    <Text key={index} style={styles.nextStepText}>
                      • {step}
                    </Text>
                  ))}
                </View>
                
                <Text style={styles.encouragementText}>
                  {latestInsight.encouragement}
                </Text>
              </View>
              
              <TouchableOpacity
                style={styles.insightCloseButton}
                onPress={() => setShowInsight(false)}
              >
                <Text style={styles.insightCloseButtonText}>Got it!</Text>
              </TouchableOpacity>
            </Animatable.View>
          </View>
        </Modal>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  brandingContainer: {
    alignItems: 'center',
    marginBottom: 20,
    paddingTop: 10,
  },
  brandingLogo: {
    fontSize: 48,
    marginBottom: 8,
  },
  brandingName: {
    fontSize: 24,
    fontWeight: '600',
    color: '#4CAF50',
    letterSpacing: 1,
  },
  containerRestMode: {
    backgroundColor: '#f5f5f5',
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
    paddingTop: 10,
  },
  streakContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  streakEmoji: {
    fontSize: 24,
    marginRight: 12,
  },
  streakInfo: {
    flex: 1,
  },
  streakNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  streakLabel: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  title: {
    fontSize: 28,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 36,
  },
  titleRestMode: {
    color: '#666',
  },
  todaySummary: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  todaySummaryTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  todaySummaryText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  testDataContainer: {
    alignItems: 'center',
    marginTop: 20,
    padding: 20,
    backgroundColor: '#fff',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  testDataButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#4CAF50',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
    gap: 8,
  },
  testDataButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  testDataDescription: {
    marginTop: 10,
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  optionsContainer: {
    marginBottom: 20,
  },
  checkinButton: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  quickCheckinButton: {
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
  },
  fullCheckinButton: {
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  preferredButton: {
    borderWidth: 2,
    borderColor: '#4CAF50',
  },
  buttonContent: {
    flex: 1,
  },
  buttonHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  buttonTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    flex: 1,
    marginLeft: 12,
  },
  lastUsedIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  lastUsedText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
  buttonDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  helpContainer: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  helpText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
  recentContainer: {
    marginTop: 20,
  },
  recentTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  recentItem: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  recentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  recentTime: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  recentMood: {
    fontSize: 14,
    color: '#4CAF50',
    fontWeight: '600',
  },
  recentReflection: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  featureText: {
    fontSize: 13,
    color: '#fff',
    opacity: 0.8,
  },
  // Insight Modal Styles
  insightModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  insightModalContent: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
  insightHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 12,
  },
  insightTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  insightBody: {
    marginBottom: 24,
  },
  insightMoodScore: {
    fontSize: 16,
    fontWeight: '600',
    color: '#4CAF50',
    marginBottom: 12,
  },
  insightDescription: {
    fontSize: 16,
    color: '#333',
    marginBottom: 8,
    lineHeight: 22,
  },
  insightGuidance: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
    lineHeight: 20,
  },
  patternInsightContainer: {
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  patternInsightTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  patternInsightText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 18,
  },
  nextStepsContainer: {
    marginBottom: 16,
  },
  nextStepsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  nextStepText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
    lineHeight: 18,
  },
  encouragementText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#4CAF50',
    textAlign: 'center',
    marginTop: 8,
  },
  insightCloseButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
  },
  insightCloseButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  // Feature Progress Indicator Styles
  featureProgressIndicator: {
    backgroundColor: '#e8f5e9',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    alignSelf: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#4CAF50',
  },
  featureProgressText: {
    fontSize: 14,
    color: '#2e7d32',
    fontWeight: '600',
  },
});

// Wrap HomeScreen with Error Boundary
export default function HomeScreen() {
  return (
    <ErrorBoundary componentName="HomeScreen">
      <HomeScreenContent />
    </ErrorBoundary>
  );
}