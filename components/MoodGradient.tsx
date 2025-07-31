import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

interface MoodGradientProps {
  mood: string | null;
  children?: React.ReactNode;
  style?: any;
}

// Mood color mappings with subtle opacity
const moodColors: Record<string, string> = {
  happy: '#FFF4D6',
  sad: '#B8C5D6',
  anxious: '#C5C9E7',
  angry: '#D4A76A',
  calm: '#B8D4C8',
  excited: '#FFD4CC',
  stressed: '#E6D0D0',
  tired: '#D8D0E6',
  grateful: '#F0D4B8',
  overwhelmed: '#D0C5D8',
};

export default function MoodGradient({ mood, children, style }: MoodGradientProps) {
  const animatedValue = useRef(new Animated.Value(0)).current;
  const previousMood = useRef(mood);

  useEffect(() => {
    if (mood && mood !== previousMood.current) {
      // Animate transition between moods
      Animated.timing(animatedValue, {
        toValue: 1,
        duration: 300,
        useNativeDriver: false,
      }).start(() => {
        previousMood.current = mood;
        animatedValue.setValue(0);
      });
    }
  }, [mood, animatedValue]);

  const getCurrentColor = (): string => {
    if (!mood) {
      return 'transparent';
    }

    const currentColor = moodColors[mood] || '#FFFFFF';
    
    // Add 15% opacity to the color
    return `${currentColor}26`;
  };

  return (
    <Animated.View
      style={[
        StyleSheet.absoluteFillObject,
        style,
        {
          backgroundColor: getCurrentColor(),
          opacity: animatedValue.interpolate({
            inputRange: [0, 0.5, 1],
            outputRange: [1, 0.7, 1],
          }),
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}