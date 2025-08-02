import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, ActivityIndicator, Dimensions } from 'react-native';
import * as Animatable from 'react-native-animatable';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useFocusEffect } from '@react-navigation/native';
import MoodChart from '../components/MoodChart';

const CHECKINS_KEY = 'checkins';
const { width } = Dimensions.get('window');

interface MoodData {
  time: string;
  moodScore: number;
  mood: string;
  date: string;
}

interface MoodRhythmScreenProps {
  navigation: any;
}

const moodScores: Record<string, number> = {
  'happy': 9,
  'excited': 10,
  'grateful': 8,
  'calm': 7,
  'tired': 4,
  'sad': 2,
  'anxious': 3,
  'angry': 1,
  'stressed': 3,
  'overwhelmed': 2,
};

const moodColors: Record<string, string> = {
  'happy': '#4CAF50',
  'excited': '#FF9800',
  'grateful': '#8BC34A',
  'calm': '#2196F3',
  'tired': '#9E9E9E',
  'sad': '#607D8B',
  'anxious': '#FF5722',
  'angry': '#F44336',
  'stressed': '#FF9800',
  'overwhelmed': '#9C27B0',
};

export default function MoodRhythmScreen({ navigation }: MoodRhythmScreenProps) {
  const [loading, setLoading] = useState(true);
  const [moodData, setMoodData] = useState<MoodData[]>([]);
  const [timeRange, setTimeRange] = useState<'7days' | '14days' | '30days'>('7days');
  const [totalCheckins, setTotalCheckins] = useState(0);

  useFocusEffect(
    useCallback(() => {
      loadMoodData();
    }, [timeRange])
  );

  const loadMoodData = async () => {
    setLoading(true);
    try {
      const checkinsRaw = await AsyncStorage.getItem(CHECKINS_KEY);
      const checkins = checkinsRaw ? JSON.parse(checkinsRaw) : [];
      setTotalCheckins(checkins.length);

      if (checkins.length === 0) {
        setLoading(false);
        return;
      }

      // Filter checkins based on time range
      const now = new Date();
      const daysToSubtract = timeRange === '7days' ? 7 : timeRange === '14days' ? 14 : 30;
      const cutoffDate = new Date(now.getTime() - (daysToSubtract * 24 * 60 * 60 * 1000));

      const filteredCheckins = checkins.filter((checkin: any) => {
        const checkinDate = new Date(checkin.date);
        return checkinDate >= cutoffDate && checkin.mood;
      });

      // Process mood data
      const processedData: MoodData[] = filteredCheckins.map((checkin: any) => {
        const date = new Date(checkin.date);
        const hour = date.getHours();
        const timeLabel = hour < 12 ? `${hour}AM` : hour === 12 ? '12PM' : `${hour - 12}PM`;
        
        return {
          time: timeLabel,
          moodScore: moodScores[checkin.mood] || 5,
          mood: checkin.mood,
          date: checkin.date,
        };
      });

      // Sort by date
      processedData.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

      setMoodData(processedData);
    } catch (error) {
      console.error('Error loading mood data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getMoodInsights = () => {
    if (moodData.length === 0) return null;

    const averageScore = moodData.reduce((sum, item) => sum + item.moodScore, 0) / moodData.length;
    const moodCounts: Record<string, number> = {};
    
    moodData.forEach(item => {
      moodCounts[item.mood] = (moodCounts[item.mood] || 0) + 1;
    });

    const mostFrequentMood = Object.entries(moodCounts).reduce((a, b) => 
      moodCounts[a[0]] > moodCounts[b[0]] ? a : b
    )[0];

    const timeOfDayPatterns: Record<string, number> = {};
    moodData.forEach(item => {
      const hour = parseInt(item.time.replace(/\D/g, ''));
      const period = hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening';
      timeOfDayPatterns[period] = (timeOfDayPatterns[period] || 0) + item.moodScore;
    });

    const bestTimeOfDay = Object.entries(timeOfDayPatterns).reduce((a, b) => 
      a[1] > b[1] ? a : b
    )[0];

    return {
      averageScore: Math.round(averageScore * 10) / 10,
      mostFrequentMood,
      bestTimeOfDay,
      totalEntries: moodData.length,
    };
  };

  const insights = getMoodInsights();

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#3399ff" />
          <Text style={styles.loadingText}>Loading your mood rhythm...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (totalCheckins === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.content}>
          <Animatable.View animation="fadeIn" style={styles.emptyCard}>
            <Ionicons name="pulse-outline" size={48} color="#ccc" />
            <Text style={styles.emptyTitle}>No Mood Data Yet</Text>
            <Text style={styles.emptyText}>
              Start checking in to see your mood rhythm visualized here.
            </Text>
          </Animatable.View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (moodData.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.content}>
          <Animatable.View animation="fadeIn" style={styles.emptyCard}>
            <Ionicons name="pulse-outline" size={48} color="#ccc" />
            <Text style={styles.emptyTitle}>No Recent Mood Data</Text>
            <Text style={styles.emptyText}>
              Check in more frequently to see your mood rhythm patterns.
            </Text>
          </Animatable.View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.title}>Mood Rhythm</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Time Range Selector */}
        <Animatable.View animation="fadeIn" style={styles.timeRangeContainer}>
          <TouchableOpacity
            style={[styles.timeRangeButton, timeRange === '7days' && styles.activeTimeRange]}
            onPress={() => setTimeRange('7days')}
          >
            <Text style={[styles.timeRangeText, timeRange === '7days' && styles.activeTimeRangeText]}>
              7 Days
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.timeRangeButton, timeRange === '14days' && styles.activeTimeRange]}
            onPress={() => setTimeRange('14days')}
          >
            <Text style={[styles.timeRangeText, timeRange === '14days' && styles.activeTimeRangeText]}>
              14 Days
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.timeRangeButton, timeRange === '30days' && styles.activeTimeRange]}
            onPress={() => setTimeRange('30days')}
          >
            <Text style={[styles.timeRangeText, timeRange === '30days' && styles.activeTimeRangeText]}>
              30 Days
            </Text>
          </TouchableOpacity>
        </Animatable.View>

        {/* Mood Rhythm Chart */}
        <Animatable.View animation="fadeInUp" delay={200} style={styles.chartCard}>
          <View style={styles.chartHeader}>
            <Ionicons name="pulse" size={24} color="#3399ff" />
            <Text style={styles.chartTitle}>Your Mood Rhythm</Text>
          </View>
          
          <View style={styles.chartContainer}>
            <MoodChart data={moodData} />
          </View>
        </Animatable.View>

        {/* Mood Insights */}
        {insights && (
          <Animatable.View animation="fadeInUp" delay={400} style={styles.insightsCard}>
            <View style={styles.insightsHeader}>
              <Ionicons name="analytics-outline" size={24} color="#4CAF50" />
              <Text style={styles.insightsTitle}>Mood Insights</Text>
            </View>
            
            <View style={styles.insightsGrid}>
              <View style={styles.insightItem}>
                <Text style={styles.insightLabel}>Average Mood</Text>
                <Text style={styles.insightValue}>{insights.averageScore}/10</Text>
                <Text style={styles.insightDescription}>
                  {insights.averageScore >= 7 ? 'Generally positive' :
                   insights.averageScore >= 5 ? 'Balanced' : 'Challenging period'}
                </Text>
              </View>
              
              <View style={styles.insightItem}>
                <Text style={styles.insightLabel}>Most Common</Text>
                <Text style={styles.insightValue}>{insights.mostFrequentMood}</Text>
                <Text style={styles.insightDescription}>
                  Your dominant emotional state
                </Text>
              </View>
              
              <View style={styles.insightItem}>
                <Text style={styles.insightLabel}>Best Time</Text>
                <Text style={styles.insightValue}>{insights.bestTimeOfDay}</Text>
                <Text style={styles.insightDescription}>
                  When you feel most positive
                </Text>
              </View>
            </View>
          </Animatable.View>
        )}

        {/* Mood Legend */}
        <Animatable.View animation="fadeInUp" delay={600} style={styles.legendCard}>
          <Text style={styles.legendTitle}>Mood Scale</Text>
          <View style={styles.legendGrid}>
            {Object.entries(moodScores).slice(0, 6).map(([mood, score]) => (
              <View key={mood} style={styles.legendItem}>
                <View style={[styles.legendColor, { backgroundColor: moodColors[mood] }]} />
                <Text style={styles.legendText}>{mood}</Text>
                <Text style={styles.legendScore}>{score}/10</Text>
              </View>
            ))}
          </View>
        </Animatable.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f7fa',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  header: {
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  backButton: {
    padding: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  placeholder: {
    width: 40,
  },
  content: {
    padding: 20,
  },
  emptyCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 40,
    alignItems: 'center',
    marginTop: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
  },
  timeRangeContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 4,
    marginBottom: 20,
  },
  timeRangeButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  activeTimeRange: {
    backgroundColor: '#3399ff',
  },
  timeRangeText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  activeTimeRangeText: {
    color: '#fff',
  },
  chartCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  chartHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 12,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  chartContainer: {
    height: 300,
  },
  insightsCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  insightsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 12,
  },
  insightsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  insightsGrid: {
    gap: 16,
  },
  insightItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  insightLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  insightValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  insightDescription: {
    fontSize: 14,
    color: '#666',
  },
  legendCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  legendTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  legendGrid: {
    gap: 12,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  legendColor: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  legendText: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    textTransform: 'capitalize',
  },
  legendScore: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
}); 