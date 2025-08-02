import React, { useEffect, useRef } from 'react';
import { 
  View, Text, TouchableOpacity, StyleSheet, 
  Animated, Alert 
} from 'react-native';

interface FirstCheckInPromptScreenProps {
  onStartCheckIn: () => void;
}

export default function FirstCheckInPromptScreen({ onStartCheckIn }: FirstCheckInPromptScreenProps) {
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
    console.log('FirstCheckInPromptScreen: onStartCheckIn called');
    try {
      onStartCheckIn();
      console.log('FirstCheckInPromptScreen: onStartCheckIn completed successfully');
    } catch (error) {
      console.error('FirstCheckInPromptScreen: Error in onStartCheckIn:', error);
      Alert.alert('Error', 'Failed to start check-in. Please try again.');
    }
  };

  return (
    <View style={styles.container}>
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
          
          <Text style={styles.title}>
            Ready for your first check-in?
          </Text>
          
          <Text style={styles.subtitle}>
            Take a moment to notice{'\n'}
            how you're feeling right now.
          </Text>
        </View>

        {/* Button */}
        <Animated.View 
          style={[
            styles.buttonContainer,
            {
              opacity: fadeAnim,
              transform: [{ scale: pulseAnim }]
            }
          ]}
        >
          <TouchableOpacity 
            style={styles.startButton}
            onPress={handleStartCheckIn}
            activeOpacity={0.8}
          >
            <Text style={styles.startButtonText}>Start Check-In</Text>
          </TouchableOpacity>
        </Animated.View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 32,
    paddingTop: 80,
    paddingBottom: 60,
  },
  gradientBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#f0f7ff',
    opacity: 0.3,
  },
  mainContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emoji: {
    fontSize: 80,
    marginBottom: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 36,
  },
  subtitle: {
    fontSize: 18,
    color: '#666',
    textAlign: 'center',
    lineHeight: 26,
  },
  buttonContainer: {
    alignItems: 'center',
  },
  startButton: {
    backgroundColor: '#3399ff',
    borderRadius: 16,
    paddingVertical: 20,
    paddingHorizontal: 40,
    alignItems: 'center',
    shadowColor: '#3399ff',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 6,
    minWidth: 200,
  },
  startButtonText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '600',
  },
}); 