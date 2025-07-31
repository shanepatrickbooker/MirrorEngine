import React, { useEffect, useRef } from 'react';
import { Animated, Dimensions, StyleSheet, Text } from 'react-native';
import { soundManager } from '../utils/soundManager';

interface FloatingLeafProps {
  color?: string;
  size?: number;
  startDelay?: number;
  duration?: number;
  style?: any;
}

export default function FloatingLeaf({ 
  color = '#B8D4C8',
  size = 40,
  startDelay = 0,
  duration = 8000,
  style
}: FloatingLeafProps) {
  const { height, width } = Dimensions.get('window');
  const translateY = useRef(new Animated.Value(-size)).current;
  const translateX = useRef(new Animated.Value(0)).current;
  const rotate = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Random starting position
    const startX = Math.random() * width - width / 2;
    translateX.setValue(startX);

    // Animate leaf falling
    setTimeout(() => {
      // Play leaf rustle sound when it appears
      soundManager.playInteractionSound('leaf_rustle');
      
      // Fade in
      Animated.timing(opacity, {
        toValue: 0.25,
        duration: 500,
        useNativeDriver: true,
      }).start();

      // Fall down with gentle sway
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: height + size,
          duration: duration,
          useNativeDriver: true,
        }),
        Animated.sequence([
          Animated.timing(translateX, {
            toValue: startX + 30,
            duration: duration / 4,
            useNativeDriver: true,
          }),
          Animated.timing(translateX, {
            toValue: startX - 30,
            duration: duration / 4,
            useNativeDriver: true,
          }),
          Animated.timing(translateX, {
            toValue: startX + 20,
            duration: duration / 4,
            useNativeDriver: true,
          }),
          Animated.timing(translateX, {
            toValue: startX,
            duration: duration / 4,
            useNativeDriver: true,
          }),
        ]),
        Animated.loop(
          Animated.timing(rotate, {
            toValue: 360,
            duration: 4000,
            useNativeDriver: true,
          })
        ),
      ]).start();

      // Fade out near bottom
      setTimeout(() => {
        Animated.timing(opacity, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }).start();
      }, duration - 1000);
    }, startDelay);
  }, [translateY, translateX, rotate, opacity, width, height, size, startDelay, duration]);

  return (
    <Animated.View
      style={[
        styles.container,
        {
          transform: [
            { translateY },
            { translateX },
            { rotate: rotate.interpolate({
              inputRange: [0, 360],
              outputRange: ['0deg', '360deg']
            }) }
          ],
          opacity,
        },
        style
      ]}
    >
      <Text style={{ fontSize: size, color, opacity: 0.8 }}>🍃</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: '50%',
  },
});