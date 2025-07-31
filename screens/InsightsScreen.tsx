import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, Pressable, SafeAreaView, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { generatePersonalizedRecommendation } from '../utils/recommendations';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { saveStarredInsight } from '../utils/insightMemoryVault';

const CHECKINS_KEY = 'checkins';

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

function isToday(dateString: string) {
  const today = new Date();
  const date = new Date(dateString);
  return (
    date.getFullYear() === today.getFullYear() &&
    date.getMonth() === today.getMonth() &&
    date.getDate() === today.getDate()
  );
}

export default function InsightsScreen() {
  const navigation = useNavigation<any>();
  const [recommendation, setRecommendation] = useState<string | null>(null);
  const [todayCheckins, setTodayCheckins] = useState<any[]>([]);
  const [weeklyData, setWeeklyData] = useState<any[]>([]);
  const [showTodayLog, setShowTodayLog] = useState(false);
  const [showWeeklySummary, setShowWeeklySummary] = useState(false);

  // Reload data every time the screen comes into focus
  useFocusEffect(
    useCallback(() => {
      const loadData = async () => {
        const checkinsRaw = await AsyncStorage.getItem(CHECKINS_KEY);
        const checkins = checkinsRaw ? JSON.parse(checkinsRaw) : [];
        setRecommendation(generatePersonalizedRecommendation(checkins));
        setTodayCheckins(checkins.filter((c: any) => isToday(c.date)));
        
        // Get last 7 days for weekly data
        const sorted = [...checkins].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        setWeeklyData(sorted.slice(-7));
      };
      loadData();
    }, [])
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Insights & History</Text>
        
        {/* Quick Access Buttons */}
        <View style={styles.buttonRow}>
          <TouchableOpacity style={styles.accessButton} onPress={() => setShowTodayLog(true)}>
            <Ionicons name="today-outline" size={24} color="#3399ff" />
            <Text style={styles.buttonText}>Today's Check-ins</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.accessButton} onPress={() => setShowWeeklySummary(true)}>
            <Ionicons name="calendar-outline" size={24} color="#3399ff" />
            <Text style={styles.buttonText}>Weekly Summary</Text>
          </TouchableOpacity>
        </View>

        {recommendation ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Personalized Recommendation</Text>
            <Text style={styles.cardText}>{recommendation}</Text>
          </View>
        ) : (
          <Text style={styles.placeholder}>Start journaling to receive personalized advice!</Text>
        )}
      </ScrollView>

      {/* Today's Check-ins Modal */}
      <Modal
        visible={showTodayLog}
        animationType="slide"
        onRequestClose={() => setShowTodayLog(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <Text style={styles.modalTitle}>Today's Check-ins</Text>
          <ScrollView style={{ flex: 1 }}>
            {todayCheckins.length === 0 && (
              <Text style={styles.emptyText}>No check-ins yet today.</Text>
            )}
            {todayCheckins.map((c, i) => {
              console.log('InsightsScreen checkin:', { 
                entryType: c.entryType, 
                voiceId: c.voiceId,
                reflection: c.reflection?.substring(0, 30) 
              });
              return (
              <View key={i} style={styles.checkinRow}>
                <TouchableOpacity 
                  style={styles.checkinContent}
                  onPress={() => {
                    setShowTodayLog(false);
                    navigation.navigate('EntryDetail', { entry: c });
                  }}
                >
                  <Text style={styles.checkinTime}>
                    {new Date(c.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </Text>
                  <Text style={styles.checkinMood}>{moods.find(m => m.value === c.mood)?.emoji}</Text>
                  <Text style={styles.checkinLabel}>{moods.find(m => m.value === c.mood)?.label}</Text>
                  {c.entryType === 'voice' && (
                    <View style={{ width: 20, alignItems: 'center' }}>
                      <Ionicons name="mic" size={14} color="#3399ff" />
                    </View>
                  )}
                  {c.reflection ? (
                    <Text style={styles.checkinReflection} numberOfLines={1}>
                      {c.entryType === 'voice' && !c.reflection.includes('Voice reflection') 
                        ? `"${c.reflection}"` 
                        : c.reflection}
                    </Text>
                  ) : c.thoughts ? (
                    <Text style={styles.checkinReflection} numberOfLines={1}>{c.thoughts}</Text>
                  ) : null}
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.checkinStarButton}
                  onPress={async () => {
                    try {
                      const insightText = c.reflection || c.thoughts || `Check-in on ${new Date(c.date).toLocaleDateString()}`;
                      await saveStarredInsight({
                        date: c.date,
                        insight: insightText,
                        emotion: c.mood || 'unknown',
                        context: 'Saved from Today\'s Check-ins',
                        source: 'journal_entry',
                        sourceId: c.id || 'checkin_entry'
                      });
                      Alert.alert('⭐ Saved to Memory Vault', 'This check-in has been added to your memory vault.');
                    } catch (error) {
                      Alert.alert('Error', 'Failed to save check-in to memory vault');
                    }
                  }}
                >
                  <Text style={styles.starIcon}>⭐</Text>
                </TouchableOpacity>
              </View>
            )})}
          </ScrollView>
          <Pressable style={styles.closeButton} onPress={() => setShowTodayLog(false)}>
            <Text style={styles.closeButtonText}>Close</Text>
          </Pressable>
        </SafeAreaView>
      </Modal>

      {/* Weekly Summary Modal */}
      <Modal
        visible={showWeeklySummary}
        animationType="slide"
        onRequestClose={() => setShowWeeklySummary(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <Text style={styles.modalTitle}>Weekly Mood Summary</Text>
          <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 32 }}>
            {/* Timeline */}
            <View style={styles.timelineRow}>
              {weeklyData.map((d, i) => (
                <View key={i} style={styles.timelineItem}>
                  <Text style={styles.timelineEmoji}>{moods.find(m => m.value === d.mood)?.emoji}</Text>
                  <Text style={styles.timelineDay}>{new Date(d.date).toLocaleDateString(undefined, { weekday: 'short' })}</Text>
                </View>
              ))}
            </View>
            
            {/* Mood counts */}
            <View style={styles.countsRow}>
              {moods.filter(mood => weeklyData.some(d => d.mood === mood.value)).map(mood => (
                <View key={mood.value} style={styles.countItem}>
                  <Text style={styles.countEmoji}>{mood.emoji}</Text>
                  <Text style={styles.countText}>
                    {weeklyData.filter(d => d.mood === mood.value).length}
                  </Text>
                </View>
              ))}
            </View>
          </ScrollView>
          <Pressable style={styles.closeButton} onPress={() => setShowWeeklySummary(false)}>
            <Text style={styles.closeButtonText}>Close</Text>
          </Pressable>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    backgroundColor: '#fff',
    flexGrow: 1,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#3399ff',
    marginBottom: 18,
    textAlign: 'center',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
    gap: 12,
  },
  accessButton: {
    flex: 1,
    backgroundColor: '#f8fbff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e0e9f5',
  },
  buttonText: {
    fontSize: 14,
    color: '#3399ff',
    marginTop: 8,
    fontWeight: '600',
  },
  card: {
    backgroundColor: '#eaf6ff',
    borderRadius: 14,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#3399ff',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1abc9c',
    marginBottom: 6,
  },
  cardText: {
    fontSize: 15,
    color: '#444',
  },
  placeholder: {
    fontSize: 15,
    color: '#aaa',
    textAlign: 'center',
    marginTop: 32,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#3399ff',
    marginBottom: 18,
    textAlign: 'center',
  },
  emptyText: {
    color: '#888',
    textAlign: 'center',
    marginTop: 24,
  },
  checkinRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: '#f0f0f0',
    gap: 8,
  },
  checkinContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  checkinStarButton: {
    padding: 8,
    marginLeft: 8,
  },
  starIcon: {
    fontSize: 20,
  },
  checkinContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  checkinStarButton: {
    padding: 8,
    marginLeft: 8,
  },
  starIcon: {
    fontSize: 20,
  },
  checkinTime: {
    width: 60,
    color: '#888',
    fontSize: 14,
  },
  checkinMood: {
    fontSize: 22,
    width: 32,
    textAlign: 'center',
  },
  checkinLabel: {
    fontSize: 14,
    color: '#444',
    width: 80,
  },
  checkinReflection: {
    fontSize: 13,
    color: '#888',
    flex: 1,
    marginLeft: 8,
  },
  closeButton: {
    marginTop: 18,
    backgroundColor: '#3399ff',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 32,
    alignSelf: 'center',
  },
  closeButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  timelineRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
    paddingHorizontal: 8,
  },
  timelineItem: {
    alignItems: 'center',
    flex: 1,
  },
  timelineEmoji: {
    fontSize: 28,
  },
  timelineDay: {
    fontSize: 12,
    color: '#888',
    marginTop: 4,
  },
  countsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 16,
  },
  countItem: {
    alignItems: 'center',
    minWidth: 60,
  },
  countEmoji: {
    fontSize: 24,
  },
  countText: {
    fontSize: 14,
    color: '#444',
    marginTop: 4,
  },
});