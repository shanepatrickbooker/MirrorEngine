import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Dimensions,
} from 'react-native';
import * as Animatable from 'react-native-animatable';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { HelpSystem, GUIDED_JOURNEY_CONTENT } from '../../utils/helpSystem';

const { width, height } = Dimensions.get('window');

interface GuidedJourneyScreenProps {
  navigation: any;
}

export default function GuidedJourneyScreen({ navigation }: GuidedJourneyScreenProps) {
  const [currentDay, setCurrentDay] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadJourneyProgress();
  }, []);

  const loadJourneyProgress = async () => {
    try {
      const progress = await HelpSystem.getGuidedJourneyProgress();
      setCurrentDay(progress + 1);
    } catch (error) {
      console.error('Error loading journey progress:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteDay = async () => {
    try {
      await HelpSystem.setGuidedJourneyProgress(currentDay);
      
      if (currentDay === 7) {
        // Complete the journey
        await HelpSystem.setGuidedJourneyProgress(7);
        // Navigate back to main app
        navigation.goBack();
      } else {
        // Move to next day
        setCurrentDay(currentDay + 1);
      }
    } catch (error) {
      console.error('Error completing day:', error);
    }
  };

  const handleSkipJourney = async () => {
    try {
      await HelpSystem.setGuidedJourneyProgress(7);
      await AsyncStorage.setItem('guided_journey_completed', 'true');
      navigation.goBack();
    } catch (error) {
      }
  };

  const getCurrentDayContent = () => {
    const dayKey = `day${currentDay}` as keyof typeof GUIDED_JOURNEY_CONTENT;
    return GUIDED_JOURNEY_CONTENT[dayKey];
  };

  const renderProgressDots = () => {
    return (
      <View style={styles.progressContainer}>
        {[1, 2, 3, 4, 5, 6, 7].map((day) => (
          <View
            key={day}
            style={[
              styles.progressDot,
              day <= currentDay ? styles.progressDotActive : styles.progressDotInactive,
            ]}
          />
        ))}
      </View>
    );
  };

  const renderContent = () => {
    const content = getCurrentDayContent();
    
    return (
      <Animatable.View animation="fadeInUp" duration={800} style={styles.contentContainer}>
        {/* Day Header */}
        <View style={styles.dayHeader}>
          <Text style={styles.dayIcon}>{content.icon}</Text>
          <Text style={styles.daySubtitle}>{content.subtitle}</Text>
          <Text style={styles.dayTitle}>{content.title}</Text>
        </View>

        {/* Content */}
        <ScrollView style={styles.contentScroll} showsVerticalScrollIndicator={false}>
          <Text style={styles.contentText}>{content.content}</Text>
        </ScrollView>

        {/* Action Button */}
        <View style={styles.actionContainer}>
          <TouchableOpacity style={styles.actionButton} onPress={handleCompleteDay}>
            <Text style={styles.actionButtonText}>{content.action}</Text>
          </TouchableOpacity>
        </View>
      </Animatable.View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Animatable.View animation="pulse" iterationCount="infinite">
            <Text style={styles.loadingText}>Preparing your journey...</Text>
          </Animatable.View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.skipButton} onPress={handleSkipJourney}>
          <Text style={styles.skipButtonText}>Skip Journey</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Your Guided Journey</Text>
        <View style={styles.placeholder} />
      </View>

      {/* Progress Dots */}
      {renderProgressDots()}

      {/* Main Content */}
      {renderContent()}

      {/* Navigation */}
      <View style={styles.navigationContainer}>
        {currentDay > 1 && (
          <TouchableOpacity
            style={styles.navButton}
            onPress={() => setCurrentDay(currentDay - 1)}
          >
            <Text style={styles.navButtonText}>Previous</Text>
          </TouchableOpacity>
        )}
        
        <View style={styles.navSpacer} />
        
        {currentDay < 7 && (
          <TouchableOpacity
            style={styles.navButton}
            onPress={() => setCurrentDay(currentDay + 1)}
          >
            <Text style={styles.navButtonText}>Next</Text>
          </TouchableOpacity>
        )}
      </View>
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
  loadingText: {
    fontSize: 18,
    color: '#666',
    fontStyle: 'italic',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  skipButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  skipButtonText: {
    fontSize: 14,
    color: '#666',
    textDecorationLine: 'underline',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  placeholder: {
    width: 80,
  },
  progressContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
    gap: 8,
  },
  progressDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  progressDotActive: {
    backgroundColor: '#3399ff',
  },
  progressDotInactive: {
    backgroundColor: '#e0e0e0',
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: 24,
  },
  dayHeader: {
    alignItems: 'center',
    marginBottom: 32,
  },
  dayIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  daySubtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 8,
  },
  dayTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#333',
    textAlign: 'center',
  },
  contentScroll: {
    flex: 1,
  },
  contentText: {
    fontSize: 16,
    lineHeight: 24,
    color: '#333',
    textAlign: 'left',
  },
  actionContainer: {
    paddingVertical: 24,
  },
  actionButton: {
    backgroundColor: '#3399ff',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  navigationContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  navButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
  },
  navButtonText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  navSpacer: {
    flex: 1,
  },
}); 