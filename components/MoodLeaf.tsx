import React from 'react';
import { View, StyleSheet, Text } from 'react-native';

interface MoodLeafProps {
  mood: string | null;
  size?: number;
  style?: any;
}

// Mood emoji mappings
const moodEmojis: Record<string, string> = {
  happy: '😊',
  sad: '😔',
  anxious: '😰',
  angry: '😡',
  calm: '😌',
  excited: '🤩',
  stressed: '😣',
  tired: '😴',
  grateful: '🙏',
  overwhelmed: '🥵',
};

export default function MoodLeaf({ mood, size = 24, style }: MoodLeafProps) {
  const emoji = mood ? moodEmojis[mood] || '😊' : '😊';
  const fontSize = size * 0.8; // Emoji size relative to container

  return (
    <View style={[styles.container, { width: size, height: size }, style]}>
      <Text style={[styles.emoji, { fontSize }]}>{emoji}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {
    textAlign: 'center',
  },
});