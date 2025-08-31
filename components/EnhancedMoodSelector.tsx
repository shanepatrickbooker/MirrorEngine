import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import * as Animatable from 'react-native-animatable';
import { generateMoodGuidance, getMoodProgression, MoodGuidance } from '../utils/moodGuidance';

interface EnhancedMoodSelectorProps {
  moods: Array<{ emoji: string; value: string; label: string }>;
  selectedMood: string | null;
  onMoodSelect: (mood: string) => void;
  checkins: any[];
  isRestMode?: boolean;
}

export default function EnhancedMoodSelector({ 
  moods, 
  selectedMood, 
  onMoodSelect, 
  checkins,
  isRestMode = false 
}: EnhancedMoodSelectorProps) {
  const [moodGuidance, setMoodGuidance] = useState<MoodGuidance | null>(null);
  const [showGuidance, setShowGuidance] = useState(false);

  useEffect(() => {
    if (selectedMood) {
      const guidance = generateMoodGuidance(selectedMood, checkins);
      setMoodGuidance(guidance);
      setShowGuidance(true);
    } else {
      setShowGuidance(false);
    }
  }, [selectedMood, checkins]);

  const handleMoodPress = (mood: string) => {
    onMoodSelect(mood);
  };

  const themeColors = isRestMode ? {
    background: '#1a1621',
    card: '#2a2331',
    text: '#d4c5e8',
    accent: '#9b88a5',
    border: '#4a4557'
  } : {
    background: '#fff',
    card: '#f8f9fa',
    text: '#333',
    accent: '#3399ff',
    border: '#e0e0e0'
  };

  return (
    <View style={[styles.container, { backgroundColor: themeColors.background }]}>
      {/* Mood Frequency Overview */}
      <View style={[styles.frequencyContainer, { backgroundColor: themeColors.card }]}>
        <Text style={[styles.frequencyTitle, { color: themeColors.text }]}>
          Your Mood Patterns (Last 30 Days)
        </Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.frequencyScroll}>
          {moods.map((mood) => {
            const frequency = checkins.filter(c => 
              new Date(c.date) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) && c.mood === mood.value
            ).length;
            const total = checkins.filter(c => 
              new Date(c.date) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
            ).length;
            const percentage = total > 0 ? (frequency / total) * 100 : 0;
            
            return (
              <View key={mood.value} style={styles.frequencyItem}>
                <Text style={styles.frequencyEmoji}>{mood.emoji}</Text>
                <Text style={[styles.frequencyText, { color: themeColors.text }]}>
                  {percentage.toFixed(0)}%
                </Text>
              </View>
            );
          })}
        </ScrollView>
      </View>

      {/* Enhanced Mood Grid */}
      <View style={styles.moodGrid}>
        {moods.map((mood) => {
          const isSelected = selectedMood === mood.value;
          const frequency = checkins.filter(c => 
            new Date(c.date) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) && c.mood === mood.value
          ).length;
          const total = checkins.filter(c => 
            new Date(c.date) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
          ).length;
          const percentage = total > 0 ? (frequency / total) * 100 : 0;
          
          return (
            <TouchableOpacity
              key={mood.value}
              style={[
                styles.moodGridButton,
                { 
                  backgroundColor: isSelected ? themeColors.accent : themeColors.card,
                  borderColor: themeColors.border
                },
                isSelected && styles.selectedMoodButton
              ]}
              onPress={() => handleMoodPress(mood.value)}
              accessibilityLabel={mood.label}
            >
              <Text style={styles.moodEmoji}>{mood.emoji}</Text>
              <Text style={[
                styles.moodLabel, 
                { color: isSelected ? '#fff' : themeColors.text }
              ]}>
                {mood.label}
              </Text>
              {percentage > 0 && (
                <Text style={[
                  styles.frequencyBadge,
                  { color: isSelected ? '#fff' : themeColors.accent }
                ]}>
                  {percentage.toFixed(0)}%
                </Text>
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Mood Guidance Panel */}
      {showGuidance && moodGuidance && (
        <Animatable.View 
          animation="slideInUp" 
          duration={500}
          style={[styles.guidanceContainer, { backgroundColor: themeColors.card }]}
        >
          <Text style={[styles.guidanceTitle, { color: themeColors.text }]}>
            Understanding Your {moodGuidance.mood.charAt(0).toUpperCase() + moodGuidance.mood.slice(1)}
          </Text>
          
          {/* Last Time Context */}
          <View style={styles.guidanceSection}>
            <Text style={[styles.sectionTitle, { color: themeColors.accent }]}>
              📅 Last Time Context
            </Text>
            <Text style={[styles.sectionText, { color: themeColors.text }]}>
              {moodGuidance.lastTimeContext}
            </Text>
          </View>

          {/* Progression Prediction */}
          <View style={styles.guidanceSection}>
            <Text style={[styles.sectionTitle, { color: themeColors.accent }]}>
              🔄 Natural Progression
            </Text>
            <Text style={[styles.sectionText, { color: themeColors.text }]}>
              {moodGuidance.progressionPrediction}
            </Text>
          </View>

          {/* Contextual Guidance */}
          <View style={styles.guidanceSection}>
            <Text style={[styles.sectionTitle, { color: themeColors.accent }]}>
              💡 What This Means
            </Text>
            <Text style={[styles.sectionText, { color: themeColors.text }]}>
              {moodGuidance.contextualGuidance}
            </Text>
          </View>

          {/* What Usually Helps */}
          <View style={styles.guidanceSection}>
            <Text style={[styles.sectionTitle, { color: themeColors.accent }]}>
              🛠️ What Usually Helps
            </Text>
            {moodGuidance.typicalHelpers.map((helper, index) => (
              <Text key={index} style={[styles.helperText, { color: themeColors.text }]}>
                • {helper}
              </Text>
            ))}
          </View>

          {/* Growth Opportunity */}
          <View style={styles.guidanceSection}>
            <Text style={[styles.sectionTitle, { color: themeColors.accent }]}>
              🌱 Growth Opportunity
            </Text>
            <Text style={[styles.sectionText, { color: themeColors.text }]}>
              {moodGuidance.growthOpportunity}
            </Text>
          </View>
        </Animatable.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  frequencyContainer: {
    padding: 16,
    marginBottom: 16,
    borderRadius: 12,
  },
  frequencyTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  frequencyScroll: {
    flexDirection: 'row',
  },
  frequencyItem: {
    alignItems: 'center',
    marginRight: 16,
    minWidth: 40,
  },
  frequencyEmoji: {
    fontSize: 20,
    marginBottom: 4,
  },
  frequencyText: {
    fontSize: 12,
    fontWeight: '500',
  },
  moodGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  moodGridButton: {
    width: '30%',
    aspectRatio: 1,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    padding: 8,
  },
  selectedMoodButton: {
    transform: [{ scale: 1.05 }],
  },
  moodEmoji: {
    fontSize: 24,
    marginBottom: 4,
  },
  moodLabel: {
    fontSize: 12,
    fontWeight: '500',
    textAlign: 'center',
  },
  frequencyBadge: {
    fontSize: 10,
    fontWeight: '600',
    marginTop: 2,
  },
  guidanceContainer: {
    padding: 16,
    borderRadius: 12,
    marginTop: 8,
  },
  guidanceTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 16,
    textAlign: 'center',
  },
  guidanceSection: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 6,
  },
  sectionText: {
    fontSize: 14,
    lineHeight: 20,
  },
  helperText: {
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 2,
  },
}); 