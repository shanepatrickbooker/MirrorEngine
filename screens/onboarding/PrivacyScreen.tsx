import React, { useEffect, useRef } from 'react';
import { 
  View, Text, TouchableOpacity, StyleSheet, 
  Animated 
} from 'react-native';

interface PrivacyScreenProps {
  onContinue: () => void;
}

const privacyPoints = [
  'Everything stays on your device',
  'No account required to start',
  'Export your data anytime',
  'Delete everything instantly'
];

export default function PrivacyScreen({ onContinue }: PrivacyScreenProps) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    const fadeIn = Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    });

    const scaleUp = Animated.timing(scaleAnim, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    });

    Animated.parallel([fadeIn, scaleUp]).start();
  }, []);

  return (
    <View style={styles.container}>
      <Animated.View 
        style={[
          styles.content,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }]
          }
        ]}
      >
        {/* Lock icon */}
        <View style={styles.iconContainer}>
          <Text style={styles.lockIcon}>🔒</Text>
        </View>

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>
            Complete Privacy
          </Text>
        </View>

        {/* Privacy points */}
        <View style={styles.pointsContainer}>
          {privacyPoints.map((point, index) => (
            <Animated.View
              key={index}
              style={[
                styles.pointRow,
                {
                  opacity: fadeAnim,
                  transform: [{ translateX: fadeAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [20, 0]
                  })}]
                }
              ]}
            >
              <Text style={styles.checkmark}>✓</Text>
              <Text style={styles.pointText}>{point}</Text>
            </Animated.View>
          ))}
        </View>

        {/* Bottom text */}
        <View style={styles.bottomText}>
          <Text style={styles.bottomTextContent}>
            You're in complete control.
          </Text>
        </View>
      </Animated.View>

      {/* Button */}
      <Animated.View 
        style={[
          styles.buttonContainer,
          {
            opacity: fadeAnim,
            transform: [{ translateY: fadeAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [20, 0]
            })}]
          }
        ]}
      >
        <TouchableOpacity 
          style={styles.continueButton}
          onPress={onContinue}
          activeOpacity={0.8}
        >
          <Text style={styles.continueButtonText}>Continue</Text>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingHorizontal: 24,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconContainer: {
    marginBottom: 24,
  },
  lockIcon: {
    fontSize: 60,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
  },
  pointsContainer: {
    width: '100%',
    maxWidth: 300,
    marginBottom: 40,
  },
  pointRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  checkmark: {
    fontSize: 18,
    color: '#4caf50',
    fontWeight: 'bold',
    marginRight: 12,
    width: 20,
    textAlign: 'center',
  },
  pointText: {
    fontSize: 16,
    color: '#333',
    flex: 1,
    lineHeight: 22,
  },
  bottomText: {
    alignItems: 'center',
  },
  bottomTextContent: {
    fontSize: 18,
    color: '#3399ff',
    fontWeight: '500',
    textAlign: 'center',
  },
  buttonContainer: {
    paddingBottom: 40,
  },
  continueButton: {
    backgroundColor: '#3399ff',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: '#3399ff',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  continueButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
}); 