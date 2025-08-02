import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, Pressable, SafeAreaView, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { generatePersonalizedRecommendation } from '../utils/recommendations';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { saveStarredInsight } from '../utils/insightMemoryVault';
import * as Animatable from 'react-native-animatable';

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

function isThisWeek(dateString: string) {
  const today = new Date();
  const date = new Date(dateString);
  const startOfWeek = new Date(today);
  startOfWeek.setDate(today.getDate() - today.getDay());
  startOfWeek.setHours(0, 0, 0, 0);
  
  return date >= startOfWeek;
}

export default function InsightsScreen() {
  const navigation = useNavigation<any>();
  const [recommendation, setRecommendation] = useState<string | null>(null);
  const [todayCheckins, setTodayCheckins] = useState<any[]>([]);
  const [thisWeekData, setThisWeekData] = useState<any[]>([]);
  const [showTodayLog, setShowTodayLog] = useState(false);
  const [weeklyInsights, setWeeklyInsights] = useState<any>(null);

  // Reload data every time the screen comes into focus
  useFocusEffect(
    useCallback(() => {
      const loadData = async () => {
        const checkinsRaw = await AsyncStorage.getItem(CHECKINS_KEY);
        const checkins = checkinsRaw ? JSON.parse(checkinsRaw) : [];
        setRecommendation(generatePersonalizedRecommendation(checkins));
        setTodayCheckins(checkins.filter((c: any) => isToday(c.date)));
        
        // Get this week's data
        const thisWeek = checkins.filter((c: any) => isThisWeek(c.date));
        setThisWeekData(thisWeek);
        
        // Generate weekly insights
        if (thisWeek.length > 0) {
          const insights = generateWeeklyInsights(thisWeek);
          setWeeklyInsights(insights);
        }
      };
      loadData();
    }, [])
  );

  const generateWeeklyInsights = (weekData: any[]) => {
    const moodCounts: Record<string, number> = {};
    const partCounts: Record<string, number> = {};
    const bodyMapCount = weekData.filter(c => c.bodyMap).length;
    const voiceCount = weekData.filter(c => c.entryType === 'voice').length;
    
    weekData.forEach(checkin => {
      // Count moods
      if (checkin.mood) {
        moodCounts[checkin.mood] = (moodCounts[checkin.mood] || 0) + 1;
      }
      
      // Count parts
      if (checkin.partId) {
        partCounts[checkin.partId] = (partCounts[checkin.partId] || 0) + 1;
      }
    });

    const mostCommonMood = Object.entries(moodCounts).sort((a, b) => b[1] - a[1])[0];
    const mostCommonPart = Object.entries(partCounts).sort((a, b) => b[1] - a[1])[0];
    
    return {
      totalCheckins: weekData.length,
      mostCommonMood: mostCommonMood ? { mood: mostCommonMood[0], count: mostCommonMood[1] } : null,
      mostCommonPart: mostCommonPart ? { partId: mostCommonPart[0], count: mostCommonPart[1] } : null,
      bodyMapCount,
      voiceCount,
      moodCounts,
      partCounts
    };
  };

  const getPartName = (partId: string) => {
    const partNames: Record<string, string> = {
      'inner-critic': 'Inner Critic',
      'inner-child': 'Inner Child',
      'perfectionist': 'Perfectionist',
      'protector': 'Protector',
      'people-pleaser': 'People Pleaser',
      'rebel': 'Inner Rebel',
      'manager': 'Manager',
      'firefighter': 'Firefighter',
      'exile': 'Exile',
      'self': 'True Self',
    };
    return partNames[partId] || partId;
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f8f9fa' }}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>This Week's Insights</Text>
        
        {/* Today's Quick Access */}
        <TouchableOpacity 
          style={styles.todayCard} 
          onPress={() => setShowTodayLog(true)}
        >
          <View style={styles.todayHeader}>
            <Ionicons name="today-outline" size={24} color="#3399ff" />
            <Text style={styles.todayTitle}>Today's Check-ins</Text>
            <Text style={styles.todayCount}>({todayCheckins.length})</Text>
          </View>
          {todayCheckins.length > 0 && (
            <Text style={styles.todayPreview}>
              {todayCheckins.length} reflection{todayCheckins.length !== 1 ? 's' : ''} today
            </Text>
          )}
        </TouchableOpacity>

        {/* Weekly Summary */}
        {weeklyInsights && (
          <Animatable.View animation="fadeInUp" delay={200} style={styles.weeklyCard}>
            <Text style={styles.cardTitle}>📊 This Week at a Glance</Text>
            
            <View style={styles.statsGrid}>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>{weeklyInsights.totalCheckins}</Text>
                <Text style={styles.statLabel}>Total Check-ins</Text>
              </View>
              
              {weeklyInsights.bodyMapCount > 0 && (
                <View style={styles.statItem}>
                  <Text style={styles.statNumber}>{weeklyInsights.bodyMapCount}</Text>
                  <Text style={styles.statLabel}>Body Maps</Text>
                </View>
              )}
              
              {weeklyInsights.voiceCount > 0 && (
                <View style={styles.statItem}>
                  <Text style={styles.statNumber}>{weeklyInsights.voiceCount}</Text>
                  <Text style={styles.statLabel}>Voice Entries</Text>
                </View>
              )}
            </View>

            {/* Mood Summary */}
            {weeklyInsights.mostCommonMood && (
              <View style={styles.insightRow}>
                <Text style={styles.insightLabel}>Most Common Mood:</Text>
                <View style={styles.insightValue}>
                  <Text style={styles.moodEmoji}>
                    {moods.find(m => m.value === weeklyInsights.mostCommonMood.mood)?.emoji}
                  </Text>
                  <Text style={styles.insightText}>
                    {moods.find(m => m.value === weeklyInsights.mostCommonMood.mood)?.label}
                  </Text>
                </View>
              </View>
            )}

            {/* Parts Summary */}
            {weeklyInsights.mostCommonPart && (
              <View style={styles.insightRow}>
                <Text style={styles.insightLabel}>Most Active Part:</Text>
                <Text style={styles.insightText}>
                  {getPartName(weeklyInsights.mostCommonPart.partId)}
                </Text>
              </View>
            )}
          </Animatable.View>
        )}

        {/* Personalized Recommendation */}
        {recommendation ? (
          <Animatable.View animation="fadeInUp" delay={400} style={styles.recommendationCard}>
            <Text style={styles.cardTitle}>💡 Personalized Insight</Text>
            <Text style={styles.recommendationText}>{recommendation}</Text>
          </Animatable.View>
        ) : (
          <Animatable.View animation="fadeInUp" delay={400} style={styles.placeholderCard}>
            <Text style={styles.placeholderText}>Start journaling to receive personalized insights!</Text>
          </Animatable.View>
        )}

        {/* View History Button */}
        <Animatable.View animation="fadeInUp" delay={600}>
          <TouchableOpacity 
            style={styles.historyButton}
            onPress={() => navigation.navigate('InsightsHistory')}
          >
            <Ionicons name="archive-outline" size={20} color="#fff" />
            <Text style={styles.historyButtonText}>View Full History</Text>
          </TouchableOpacity>
        </Animatable.View>

        {/* Voice Reflections Button */}
        <Animatable.View animation="fadeInUp" delay={700}>
          <TouchableOpacity 
            style={styles.voiceHistoryButton}
            onPress={() => navigation.navigate('AudioRecordingsHistory')}
          >
            <Ionicons name="mic-outline" size={20} color="#fff" />
            <Text style={styles.voiceHistoryButtonText}>Voice Reflections 🎤</Text>
          </TouchableOpacity>
        </Animatable.View>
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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    backgroundColor: '#f8f9fa',
    flexGrow: 1,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#3399ff',
    marginBottom: 18,
    textAlign: 'center',
  },
  todayCard: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#3399ff',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  todayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  todayTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#3399ff',
    marginLeft: 8,
  },
  todayCount: {
    fontSize: 14,
    color: '#888',
    marginLeft: 4,
  },
  todayPreview: {
    fontSize: 14,
    color: '#888',
  },
  weeklyCard: {
    backgroundColor: '#fff',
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
    marginBottom: 12,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    marginBottom: 18,
  },
  statItem: {
    alignItems: 'center',
    marginHorizontal: 10,
    marginVertical: 8,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#3399ff',
  },
  statLabel: {
    fontSize: 14,
    color: '#888',
    marginTop: 4,
  },
  insightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  insightLabel: {
    fontSize: 14,
    color: '#444',
    fontWeight: '600',
    marginRight: 8,
  },
  insightValue: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  moodEmoji: {
    fontSize: 20,
    marginRight: 4,
  },
  insightText: {
    fontSize: 14,
    color: '#888',
  },
  recommendationCard: {
    backgroundColor: '#eaf6ff',
    borderRadius: 14,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#3399ff',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  recommendationText: {
    fontSize: 15,
    color: '#444',
  },
  placeholderCard: {
    backgroundColor: '#f8f9fa',
    borderRadius: 14,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#3399ff',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  placeholderText: {
    fontSize: 15,
    color: '#aaa',
    textAlign: 'center',
  },
  historyButton: {
    backgroundColor: '#3399ff',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 30,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 10,
  },
  historyButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
    marginLeft: 8,
  },
  voiceHistoryButton: {
    backgroundColor: '#9c27b0',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 30,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 10,
  },
  voiceHistoryButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
    marginLeft: 8,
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
});