import React, { useState, useEffect } from 'react';
import { 
  View, Text, TouchableOpacity, StyleSheet, SafeAreaView, 
  ScrollView, Alert, KeyboardAvoidingView, Platform 
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Ionicons from 'react-native-vector-icons/Ionicons';
import * as Animatable from 'react-native-animatable';
import { CheckinFlow } from '../App';

const CHECKINS_KEY = 'checkins';
const PREFERENCE_KEY = '@MirrorEngine:checkinPreference';

// Add test data generation function
const generateTestData = async () => {
  try {
    // Simple test data generation
    const testCheckins = [];
    const moods = ['happy', 'calm', 'stressed', 'excited', 'sad', 'anxious', 'grateful', 'tired'];
    const reflections = [
      "Had a great conversation with a friend today.",
      "Feeling overwhelmed with work deadlines.",
      "Spent time in nature and felt peaceful.",
      "Accomplished something important today.",
      "Missing someone special today.",
      "Looking forward to the weekend.",
      "Grateful for the support around me.",
      "Need to take better care of myself."
    ];

    // Generate 30 days of test data
    for (let i = 0; i < 30; i++) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      
      const numCheckins = Math.floor(Math.random() * 3) + 1; // 1-3 check-ins per day
      
      for (let j = 0; j < numCheckins; j++) {
        const checkinTime = new Date(date);
        checkinTime.setHours(Math.floor(Math.random() * 24));
        checkinTime.setMinutes(Math.floor(Math.random() * 60));
        
        testCheckins.push({
          id: `test_${Date.now()}_${i}_${j}`,
          date: checkinTime.toISOString(),
          mood: moods[Math.floor(Math.random() * moods.length)],
          reflection: reflections[Math.floor(Math.random() * reflections.length)],
          entryType: 'text',
          voiceId: null,
          thoughts: '',
          partId: Math.random() > 0.7 ? 'inner-critic' : null, // 30% chance of parts work
          restMode: Math.random() > 0.8, // 20% chance of rest mode
        });
      }
    }

    // Save test data
    await AsyncStorage.setItem(CHECKINS_KEY, JSON.stringify(testCheckins));
    
    // Generate some sample insights for memory vault
    const sampleInsights = [
      {
        id: 'insight_1',
        date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        insight: 'I notice I feel most peaceful in the early morning hours.',
        emotion: 'calm',
        context: 'Daily reflection pattern',
        source: 'insight_engine',
        userNote: 'This is when I should schedule my most important tasks.'
      },
      {
        id: 'insight_2',
        date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
        insight: 'Stress often comes from trying to control things I cannot change.',
        emotion: 'stressed',
        context: 'Weekly pattern analysis',
        source: 'journal_entry',
        userNote: 'Need to practice acceptance more.'
      }
    ];
    
    await AsyncStorage.setItem('@OWNLY:starredInsights', JSON.stringify(sampleInsights));
    
    Alert.alert(
      'Test Data Generated!',
      `Created ${testCheckins.length} check-ins and ${sampleInsights.length} insights. Check the Insights and Memory Vault tabs to see the data.`,
      [{ text: 'OK' }]
    );
    
    return true;
  } catch (error) {
    console.error('Error generating test data:', error);
    Alert.alert('Error', 'Failed to generate test data.');
    return false;
  }
};

export default function HomeScreen() {
  const [showCheckinFlow, setShowCheckinFlow] = useState(false);
  const [checkinMode, setCheckinMode] = useState<'quick' | 'full' | null>(null);
  const [userPreference, setUserPreference] = useState<'quick' | 'full' | null>(null);
  const [todayCheckins, setTodayCheckins] = useState<any[]>([]);
  const [currentStreak, setCurrentStreak] = useState(0);
  const [isRestMode, setIsRestMode] = useState(false);

  useEffect(() => {
    loadUserPreference();
    loadTodayData();
  }, []);

  const loadUserPreference = async () => {
    try {
      const preference = await AsyncStorage.getItem(PREFERENCE_KEY);
      if (preference) {
        setUserPreference(preference as 'quick' | 'full');
      }
    } catch (error) {
      console.log('Error loading user preference:', error);
    }
  };

  const loadTodayData = async () => {
    try {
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
    } catch (error) {
      console.log('Error loading today data:', error);
    }
  };

  const handleQuickCheckin = () => {
    setCheckinMode('quick');
    setShowCheckinFlow(true);
    saveUserPreference('quick');
  };

  const handleFullCheckin = () => {
    setCheckinMode('full');
    setShowCheckinFlow(true);
    saveUserPreference('full');
  };

  const saveUserPreference = async (preference: 'quick' | 'full') => {
    try {
      await AsyncStorage.setItem(PREFERENCE_KEY, preference);
      setUserPreference(preference);
    } catch (error) {
      console.log('Error saving user preference:', error);
    }
  };

  const handleCheckinComplete = () => {
    setShowCheckinFlow(false);
    setCheckinMode(null);
    loadTodayData(); // Refresh data after check-in
  };

  const handleGenerateTestData = async () => {
    const success = await generateTestData();
    if (success) {
      loadTodayData(); // Refresh the data
    }
  };

  if (showCheckinFlow) {
    return (
      <CheckinFlow 
        mode={checkinMode}
        onComplete={handleCheckinComplete}
      />
    );
  }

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
                    </View>
                  )}
                </View>
                <Text style={styles.buttonDescription}>
                  Just mood + optional note • Takes 30 seconds
                </Text>
                <View style={styles.buttonFeatures}>
                  <Text style={styles.featureText}>✓ Mood selection</Text>
                  <Text style={styles.featureText}>✓ Quick note (optional)</Text>
                  <Text style={styles.featureText}>✓ Skip Parts & Body Map</Text>
                </View>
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
                  <Ionicons name="compass" size={24} color="#fff" />
                  <Text style={styles.buttonTitle}>Full Check-in</Text>
                  {userPreference === 'full' && (
                    <View style={styles.lastUsedIndicator}>
                      <Ionicons name="checkmark-circle" size={16} color="#666" />
                    </View>
                  )}
                </View>
                <Text style={styles.buttonDescription}>
                  Complete reflection journey • 3-5 minutes
                </Text>
                <View style={styles.buttonFeatures}>
                  <Text style={styles.featureText}>✓ Mood selection</Text>
                  <Text style={styles.featureText}>✓ Deep reflection</Text>
                  <Text style={styles.featureText}>✓ Parts Work</Text>
                  <Text style={styles.featureText}>✓ Body mapping</Text>
                </View>
              </View>
            </TouchableOpacity>
          </Animatable.View>

          {/* Help Text */}
          <Animatable.View animation="fadeInUp" delay={500} style={styles.helpContainer}>
            <Text style={styles.helpText}>
              💡 Both options save to the same data structure. Choose what works best for you right now.
            </Text>
          </Animatable.View>
        </ScrollView>
      </KeyboardAvoidingView>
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
    color: '#333',
  },
  streakLabel: {
    fontSize: 14,
    color: '#666',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 30,
  },
  titleRestMode: {
    color: '#666',
  },
  todaySummary: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 30,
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
    marginBottom: 4,
  },
  todaySummaryText: {
    fontSize: 14,
    color: '#666',
  },
  optionsContainer: {
    gap: 16,
    marginBottom: 20,
  },
  checkinButton: {
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  quickCheckinButton: {
    backgroundColor: '#4CAF50',
  },
  fullCheckinButton: {
    backgroundColor: '#2196F3',
  },
  preferredButton: {
    borderWidth: 2,
    borderColor: '#666',
  },
  buttonContent: {
    gap: 12,
  },
  buttonHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  buttonTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    flex: 1,
  },
  lastUsedIndicator: {
    marginLeft: 8,
  },
  buttonDescription: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.9,
  },
  buttonFeatures: {
    gap: 4,
  },
  featureText: {
    fontSize: 13,
    color: '#fff',
    opacity: 0.8,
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
});