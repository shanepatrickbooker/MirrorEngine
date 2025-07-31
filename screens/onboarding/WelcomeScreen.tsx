import React, { useEffect, useRef } from 'react';
import { 
  View, Text, TouchableOpacity, StyleSheet, 
  Dimensions, Animated 
} from 'react-native';

interface WelcomeScreenProps {
  onContinue: () => void;
  onHaveAccount: () => void;
}

const { width, height } = Dimensions.get('window');

export default function WelcomeScreen({ onContinue, onHaveAccount }: WelcomeScreenProps) {
  const breathingAnim = useRef(new Animated.Value(1)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Breathing animation
    const breathing = Animated.loop(
      Animated.sequence([
        Animated.timing(breathingAnim, {
          toValue: 1.1,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(breathingAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    );

    // Fade in animation
    const fadeIn = Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    });

    fadeIn.start();
    breathing.start();

    return () => {
      breathing.stop();
    };
  }, []);

  return (
    <View style={styles.container}>
      {/* Logo with breathing animation */}
      <Animated.View 
        style={[
          styles.logoContainer,
          {
            opacity: fadeAnim,
            transform: [{ scale: breathingAnim }]
          }
        ]}
      >
        <Text style={styles.logo}>🌿</Text>
        <Text style={styles.appName}>OWNLY</Text>
      </Animated.View>

      {/* Welcome text */}
      <Animated.View 
        style={[
          styles.textContainer,
          { opacity: fadeAnim }
        ]}
      >
        <Text style={styles.title}>
          Welcome to OWNLY
        </Text>
        <Text style={styles.subtitle}>
          A private space for emotional clarity{'\n'}
          and personal growth.
        </Text>
        <Text style={styles.privacyText}>
          Your reflections stay on your device.
        </Text>
      </Animated.View>

      {/* Buttons */}
      <Animated.View 
        style={[
          styles.buttonContainer,
          { opacity: fadeAnim }
        ]}
      >
        <TouchableOpacity 
          style={styles.primaryButton}
          onPress={onContinue}
          activeOpacity={0.8}
        >
          <Text style={styles.primaryButtonText}>Begin</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.secondaryButton}
          onPress={onHaveAccount}
          activeOpacity={0.6}
        >
          <Text style={styles.secondaryButtonText}>I have an account</Text>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    justifyContent: 'space-between',
    paddingHorizontal: 32,
    paddingTop: 80,
    paddingBottom: 60,
  },
  logoContainer: {
    alignItems: 'center',
    marginTop: 60,
  },
  logo: {
    fontSize: 80,
    marginBottom: 16,
  },
  appName: {
    fontSize: 28,
    fontWeight: '600',
    color: '#333',
    letterSpacing: 1,
  },
  textContainer: {
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 32,
  },
  subtitle: {
    fontSize: 18,
    color: '#666',
    textAlign: 'center',
    lineHeight: 26,
    marginBottom: 12,
  },
  privacyText: {
    fontSize: 16,
    color: '#3399ff',
    textAlign: 'center',
    fontWeight: '500',
  },
  buttonContainer: {
    gap: 16,
  },
  primaryButton: {
    backgroundColor: '#3399ff',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 32,
    alignItems: 'center',
    shadowColor: '#3399ff',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  secondaryButton: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#666',
    fontSize: 16,
    textDecorationLine: 'underline',
  },
}); 