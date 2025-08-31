import React, { memo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import * as Animatable from 'react-native-animatable';

interface MoodLeafProps {
  mood: string;
  size?: 'small' | 'medium' | 'large';
  animated?: boolean;
  style?: any;
}

const MoodLeaf: React.FC<MoodLeafProps> = memo(({ 
  mood, 
  size = 'medium', 
  animated = true, 
  style 
}) => {
  const getMoodEmoji = (mood: string) => {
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
      mixed: '😐',
      content: '😌',
      okay: '😐',
      neutral: '😐',
      frustrated: '😤'
    };
    return moodEmojis[mood] || '😐';
  };

  const getSizeStyle = () => {
    switch (size) {
      case 'small':
        return { fontSize: 16, width: 24, height: 24 };
      case 'large':
        return { fontSize: 32, width: 48, height: 48 };
      default:
        return { fontSize: 24, width: 36, height: 36 };
    }
  };

  const LeafComponent = animated ? Animatable.View : View;

  return (
    <LeafComponent
      style={[
        styles.leaf,
        getSizeStyle(),
        style
      ]}
      animation={animated ? 'pulse' : undefined}
      iterationCount="infinite"
      duration={2000}
    >
      <Text style={[styles.emoji, { fontSize: getSizeStyle().fontSize }]}>
        {getMoodEmoji(mood)}
      </Text>
    </LeafComponent>
  );
});

const styles = StyleSheet.create({
  leaf: {
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  emoji: {
    textAlign: 'center',
  },
});

MoodLeaf.displayName = 'MoodLeaf';

export default MoodLeaf;