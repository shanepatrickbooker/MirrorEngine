import React, { useEffect, useRef } from 'react';
import { 
  View, Text, TouchableOpacity, StyleSheet, 
  Animated, Dimensions, SafeAreaView 
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

const { width, height } = Dimensions.get('window');

interface WelcomeScreenProps {
  onContinue: () => void;
  onHaveAccount: () => void;
}

export default function WelcomeScreen({ onContinue, onHaveAccount }: WelcomeScreenProps) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;

  useEffect(() => {
    // Ensure animations are properly configured
    const animations = [
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      })
    ];

    // Run animations in sequence to avoid conflicts
    Animated.sequence([
      Animated.parallel(animations)
    ]).start();

    // Cleanup function to stop animations when component unmounts
    return () => {
      fadeAnim.stopAnimation();
      slideAnim.stopAnimation();
      scaleAnim.stopAnimation();
    };
  }, [fadeAnim, slideAnim, scaleAnim]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Animated.View 
          style={[
            styles.content,
            {
              opacity: fadeAnim,
              transform: [
                { translateY: slideAnim },
                { scale: scaleAnim }
              ]
            }
          ]}
        >
          <View style={styles.header}>
            <Text style={styles.emoji}>🪞</Text>
            <Text style={styles.title}>Welcome to MirrorEngine</Text>
            <Text style={styles.subtitle}>
              Your personal space for emotional exploration and growth
            </Text>
          </View>

          <View style={styles.features}>
            <View style={styles.feature}>
              <Ionicons name="heart-outline" size={24} color="#3399ff" />
              <Text style={styles.featureText}>Check in with your emotions</Text>
            </View>
            <View style={styles.feature}>
              <Ionicons name="book-outline" size={24} color="#4CAF50" />
              <Text style={styles.featureText}>Reflect and journal</Text>
            </View>
            <View style={styles.feature}>
              <Ionicons name="analytics-outline" size={24} color="#FF9800" />
              <Text style={styles.featureText}>Track your mood patterns</Text>
            </View>
          </View>

          <View style={styles.buttons}>
            <TouchableOpacity 
              style={styles.primaryButton} 
              onPress={onContinue}
              activeOpacity={0.8}
            >
              <Text style={styles.primaryButtonText}>Get Started</Text>
              <Ionicons name="arrow-forward" size={20} color="#fff" />
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.secondaryButton} 
              onPress={onHaveAccount}
              activeOpacity={0.8}
            >
              <Text style={styles.secondaryButtonText}>I already have an account</Text>
            </TouchableOpacity>
          </View>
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
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  content: {
    alignItems: 'center',
    width: '100%',
    maxWidth: 400,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  emoji: {
    fontSize: Math.min(60, height * 0.08),
    marginBottom: 10,
  },
  title: {
    fontSize: Math.min(28, height * 0.035),
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: Math.min(18, height * 0.022),
    color: '#666',
    textAlign: 'center',
    lineHeight: 26,
    marginBottom: 30,
  },
  features: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 40,
    flexWrap: 'wrap',
  },
  feature: {
    alignItems: 'center',
    width: '30%',
    minWidth: 80,
    marginBottom: 10,
  },
  featureText: {
    fontSize: Math.min(14, height * 0.017),
    color: '#666',
    textAlign: 'center',
    marginTop: 8,
  },
  buttons: {
    width: '100%',
    gap: 15,
  },
  primaryButton: {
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