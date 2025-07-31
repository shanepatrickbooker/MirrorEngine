import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useNavigation, useRoute } from '@react-navigation/native';
import * as Animatable from 'react-native-animatable';

const moods = [
  { emoji: '😊', value: 'happy', label: 'Happy' },
  { emoji: '😔', value: 'sad', label: 'Sad' },
  { emoji: '😰', value: 'anxious', label: 'Anxious' },
  { emoji: '😡', value: 'angry', label: 'Angry' },
  { emoji: '😌', value: 'calm', label: 'Calm' },
  { emoji: '🤩', value: 'excited', label: 'Excited' },
  { emoji: '😣', value: 'stressed', label: 'Stressed' },
  { emoji: '😴', value: 'tired', label: 'Tired' },
  { emoji: '🙏', value: 'grateful', label: 'Grateful' },
  { emoji: '🥵', value: 'overwhelmed', label: 'Overwhelmed' },
];

export default function EntryDetailScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const params = route.params as { entry: any } | undefined;
  const entry = params?.entry;

  if (!entry) {
    return (
      <View style={styles.container}>
        <Text style={{ textAlign: 'center', marginTop: 50 }}>No entry data available</Text>
      </View>
    );
  }

  const mood = moods.find(m => m.value === entry.mood);
  const date = new Date(entry.date);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={{ flex: 1 }}>
        <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton} 
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#3399ff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Check-in Details</Text>
      </View>

      <Animatable.View animation="fadeIn" style={styles.content}>
        <View style={styles.dateSection}>
          <Text style={styles.dateText}>
            {date.toLocaleDateString(undefined, { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </Text>
          <Text style={styles.timeText}>
            {date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </Text>
        </View>

        <View style={styles.moodSection}>
          <Text style={styles.moodEmoji}>{mood?.emoji}</Text>
          <Text style={styles.moodLabel}>{mood?.label}</Text>
        </View>

        {entry.reflection && (
          <View style={styles.textSection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Reflection</Text>
              {entry.entryType === 'voice' && (
                <View style={styles.voiceIndicator}>
                  <Ionicons name="mic" size={16} color="#3399ff" />
                  <Text style={styles.voiceText}>Voice</Text>
                </View>
              )}
            </View>
            <Text style={styles.textContent}>
              {entry.entryType === 'voice' && entry.reflection?.includes('Voice reflection') 
                ? '🎙️ ' + entry.reflection 
                : entry.reflection}
            </Text>
          </View>
        )}

        {entry.thoughts && (
          <View style={styles.textSection}>
            <Text style={styles.sectionTitle}>Thoughts</Text>
            <Text style={styles.textContent}>{entry.thoughts}</Text>
          </View>
        )}
      </Animatable.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingTop: 16,
    paddingBottom: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginLeft: 16,
  },
  content: {
    padding: 24,
  },
  dateSection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  dateText: {
    fontSize: 18,
    color: '#333',
    marginBottom: 4,
  },
  timeText: {
    fontSize: 16,
    color: '#666',
  },
  moodSection: {
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 32,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  moodEmoji: {
    fontSize: 64,
    marginBottom: 8,
  },
  moodLabel: {
    fontSize: 24,
    fontWeight: '600',
    color: '#333',
  },
  textSection: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#3399ff',
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  textContent: {
    fontSize: 16,
    color: '#333',
    lineHeight: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  voiceIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#e3f2fd',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  voiceText: {
    fontSize: 12,
    color: '#3399ff',
    fontWeight: '500',
  },
});