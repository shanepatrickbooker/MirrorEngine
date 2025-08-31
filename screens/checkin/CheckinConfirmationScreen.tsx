import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, ScrollView } from 'react-native';
import * as Animatable from 'react-native-animatable';
import { generateCheckinInsight } from '../../utils/unifiedInsights';
import AsyncStorage from '@react-native-async-storage/async-storage';

const CheckinConfirmationScreen: React.FC<{ navigation: any; route: any }> = ({ navigation, route }) => {
  const [insight, setInsight] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadInsight = async () => {
      if (route.params?.checkin) {
        const checkinInsight = await generateCheckinInsight(route.params.checkin);
        setInsight(checkinInsight);
      }
      setLoading(false);
    };
    loadInsight();
  }, [route.params?.checkin]);

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.content}>
          <Text style={styles.title}>Processing your check-in...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Animatable.View animation="fadeIn" duration={800} style={styles.content}>
          <View style={styles.successSection}>
            <Text style={styles.successEmoji}>✅</Text>
            <Text style={styles.title}>Check-in Saved!</Text>
            <Text style={styles.subtitle}>Your reflection has been recorded</Text>
          </View>

          {insight && (
            <>
              {/* Mood Insight */}
              <View style={styles.insightCard}>
                <View style={styles.insightHeader}>
                  <Text style={styles.insightEmoji}>📊</Text>
                  <Text style={styles.insightTitle}>Your Current State</Text>
                </View>
                <View style={styles.scoreContainer}>
                  <Text style={styles.scoreNumber}>{insight.moodInsight.score}/10</Text>
                  <Text style={styles.scoreDescription}>{insight.moodInsight.description}</Text>
                </View>
                <Text style={styles.insightText}>{insight.moodInsight.interpretation}</Text>
                <Text style={styles.guidanceText}>💭 {insight.moodInsight.guidance}</Text>
              </View>

              {/* Pattern Insight */}
              {insight.patternInsight && (
                <View style={styles.insightCard}>
                  <View style={styles.insightHeader}>
                    <Text style={styles.insightEmoji}>🔍</Text>
                    <Text style={styles.insightTitle}>Pattern Notice</Text>
                  </View>
                  <Text style={styles.insightText}>{insight.patternInsight}</Text>
                </View>
              )}

              {/* Next Steps */}
              <View style={styles.insightCard}>
                <View style={styles.insightHeader}>
                  <Text style={styles.insightEmoji}>🎯</Text>
                  <Text style={styles.insightTitle}>Suggested Next Steps</Text>
                </View>
                <View style={styles.nextStepsContainer}>
                  {insight.nextSteps.map((step: string, index: number) => (
                    <Text key={index} style={styles.nextStep}>• {step}</Text>
                  ))}
                </View>
              </View>

              {/* Encouragement */}
              <View style={styles.encouragementCard}>
                <Text style={styles.encouragementText}>{insight.encouragement}</Text>
              </View>
            </>
          )}

          <TouchableOpacity 
            style={styles.homeButton} 
            onPress={async () => {
              // Handle onboarding completion
              if (route.params?.fromOnboarding) {
                try {
                  // Complete onboarding by saving the completed state
                  const finalState = {
                    completed: true,
                    completedAt: new Date().toISOString(),
                    currentStep: 7
                  };
                  await AsyncStorage.setItem('@MirrorEngine:onboardingState', JSON.stringify(finalState));
                  
                  // Navigate to main app
                  navigation.reset({
                    index: 0,
                    routes: [{ name: 'MainTabs' }],
                  });
                } catch (error) {
                  // Fallback navigation
                  navigation.navigate('MainTabs');
                }
              } else {
                // Default navigation to home using reset for clean stack
                navigation.reset({
                  index: 0,
                  routes: [{ name: 'MainTabs' }],
                });
              }
            }}
          >
            <Text style={styles.homeButtonText}>Back to Home</Text>
          </TouchableOpacity>
        </Animatable.View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#fff' 
  },
  scrollContent: {
    flex: 1,
    padding: 20,
  },
  content: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center',
    paddingVertical: 20,
  },
  successSection: {
    alignItems: 'center',
    marginBottom: 32,
  },
  successEmoji: {
    fontSize: 48,
    marginBottom: 16,
  },
  title: { 
    fontSize: 24, 
    fontWeight: 'bold', 
    color: '#339966', 
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  insightCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#f0f0f0',
    width: '100%',
  },
  insightHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  insightEmoji: {
    fontSize: 24,
    marginRight: 12,
  },
  insightTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  scoreContainer: {
    alignItems: 'center',
    marginBottom: 12,
  },
  scoreNumber: {
    fontSize: 32,
    fontWeight: '700',
    color: '#3399ff',
    marginBottom: 4,
  },
  scoreDescription: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  insightText: {
    fontSize: 15,
    color: '#555',
    lineHeight: 22,
    marginBottom: 12,
  },
  guidanceText: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
  },
  nextStepsContainer: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 12,
  },
  nextStep: {
    fontSize: 14,
    color: '#555',
    marginBottom: 4,
    lineHeight: 20,
  },
  encouragementCard: {
    backgroundColor: '#e8f5e8',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#c8e6c9',
  },
  encouragementText: {
    fontSize: 16,
    color: '#2e7d32',
    textAlign: 'center',
    fontWeight: '500',
  },
  homeButton: {
    backgroundColor: '#339966',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 32,
    alignItems: 'center',
    width: '100%',
  },
  homeButtonText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '600',
  },
});

export default CheckinConfirmationScreen;