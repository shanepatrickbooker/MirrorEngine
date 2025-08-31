import React, { useEffect, useRef } from 'react';
import { 
  View, Text, TouchableOpacity, StyleSheet, 
  Animated, Alert, SafeAreaView 
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

interface FirstCheckInPromptScreenProps {
  onBack: () => void;
  onStartCheckIn: () => void;
}

export default function FirstCheckInPromptScreen({ onBack, onStartCheckIn }: FirstCheckInPromptScreenProps) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Fade in animation
    const fadeIn = Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    });

    // Gentle pulse animation for the button
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    );

    fadeIn.start();
    pulse.start();

    return () => {
      pulse.stop();
    };
  }, []);

  const handleStartCheckIn = () => {
    try {
      onStartCheckIn();
      } catch (error) {
      console.error('FirstCheckInPromptScreen: Error in onStartCheckIn:', error);
      Alert.alert('Error', 'Failed to start check-in. Please try again.');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Header with back button */}
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={onBack}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={24} color="#333" />
          </TouchableOpacity>
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>Ready for your first check-in?</Text>
          </View>
          <View style={styles.headerSpacer} />
        </View>

        <Animated.View 
          style={[
            styles.content,
            { opacity: fadeAnim }
          ]}
        >
          {/* Background gradient effect */}
          <View style={styles.gradientBackground} />

          {/* Main content */}
          <View style={styles.mainContent}>
            <Text style={styles.emoji}>🌿</Text>
            
            <Text style={styles.subtitle}>
              Take a moment to notice{'\n'}
              how you're feeling right now.{'\n'}
              You can write, speak, or just observe.
            </Text>
          </View>

          {/* Button */}
          <Animated.View 
            style={[
              styles.buttonContainer,
              { transform: [{ scale: pulseAnim }] }
            ]}
          >
            <TouchableOpacity 
              style={styles.startButton}
              onPress={handleStartCheckIn}
              activeOpacity={0.8}
            >
              <Text style={styles.startButtonText}>Start My First Check-in</Text>
              <Ionicons name="heart" size={20} color="#fff" />
            </TouchableOpacity>
          </Animated.View>
        </Animated.View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#fff',
  },
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 20,
    backgroundColor: '#f8f9fa',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  backButton: {
    padding: 10,
  },
  headerContent: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
  },
  headerSpacer: {
    width: 44,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  gradientBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#f8f9fa',
    opacity: 0.5,
  },
  mainContent: {
    alignItems: 'center',
    marginBottom: 60,
  },
  emoji: {
    fontSize: 60,
    marginBottom: 30,
  },
  subtitle: {
    fontSize: 18,
    color: '#666',
    textAlign: 'center',
    lineHeight: 28,
  },
  buttonContainer: {
    width: '100%',
  },
  startButton: {
    backgroundColor: '#3399ff',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 32,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    shadowColor: '#3399ff',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  startButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
}); 