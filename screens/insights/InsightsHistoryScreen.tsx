import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import * as Animatable from 'react-native-animatable';
import AsyncStorage from '@react-native-async-storage/async-storage';

const CHECKINS_KEY = 'checkins';

interface Checkin {
  id: string;
  date: string;
  mood: string;
  reflection?: string;
  thoughts?: string;
  partId?: string;
  bodyMap?: any;
  entryType: 'text' | 'voice';
}

interface WeeklySummary {
  weekStart: string;
  weekEnd: string;
  totalCheckins: number;
  moodCounts: Record<string, number>;
  partCounts: Record<string, number>;
  bodyMapCount: number;
  voiceCount: number;
  checkins: Checkin[];
}

export default function InsightsHistoryScreen({ navigation }: any) {
  const [loading, setLoading] = useState(true);
  const [weeklySummaries, setWeeklySummaries] = useState<WeeklySummary[]>([]);
  const [selectedTimeframe, setSelectedTimeframe] = useState<'all' | 'month' | 'quarter'>('all');

  useFocusEffect(
    useCallback(() => {
      loadHistoryData();
    }, [])
  );

  const loadHistoryData = async () => {
    setLoading(true);
    try {
      const checkinsRaw = await AsyncStorage.getItem(CHECKINS_KEY);
      const checkins: Checkin[] = checkinsRaw ? JSON.parse(checkinsRaw) : [];
      
      // Group check-ins by week
      const weeklyData = groupCheckinsByWeek(checkins);
      setWeeklySummaries(weeklyData);
    } catch (error) {
      console.error('Failed to load history data:', error);
    } finally {
      setLoading(false);
    }
  };

  const groupCheckinsByWeek = (checkins: Checkin[]): WeeklySummary[] => {
    const weeklyGroups: Record<string, Checkin[]> = {};
    
    checkins.forEach(checkin => {
      const date = new Date(checkin.date);
      const weekStart = new Date(date);
      weekStart.setDate(date.getDate() - date.getDay());
      weekStart.setHours(0, 0, 0, 0);
      
      const weekKey = weekStart.toISOString();
      if (!weeklyGroups[weekKey]) {
        weeklyGroups[weekKey] = [];
      }
      weeklyGroups[weekKey].push(checkin);
    });

    return Object.entries(weeklyGroups)
      .map(([weekStart, weekCheckins]) => {
        const moodCounts: Record<string, number> = {};
        const partCounts: Record<string, number> = {};
        let bodyMapCount = 0;
        let voiceCount = 0;

        weekCheckins.forEach(checkin => {
          if (checkin.mood) {
            moodCounts[checkin.mood] = (moodCounts[checkin.mood] || 0) + 1;
          }
          if (checkin.partId) {
            partCounts[checkin.partId] = (partCounts[checkin.partId] || 0) + 1;
          }
          if (checkin.bodyMap) {
            bodyMapCount++;
          }
          if (checkin.entryType === 'voice') {
            voiceCount++;
          }
        });

        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekEnd.getDate() + 6);

        return {
          weekStart,
          weekEnd: weekEnd.toISOString(),
          totalCheckins: weekCheckins.length,
          moodCounts,
          partCounts,
          bodyMapCount,
          voiceCount,
          checkins: weekCheckins.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        };
      })
      .sort((a, b) => new Date(b.weekStart).getTime() - new Date(a.weekStart).getTime());
  };

  const formatWeekRange = (weekStart: string, weekEnd: string) => {
    const start = new Date(weekStart);
    const end = new Date(weekEnd);
    const now = new Date();
    
    if (start <= now && end >= now) {
      return 'This Week';
    }
    
    return `${start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${end.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
  };

  const getMostCommonMood = (moodCounts: Record<string, number>) => {
    const entries = Object.entries(moodCounts);
    if (entries.length === 0) return null;
    return entries.sort((a, b) => b[1] - a[1])[0];
  };

  const getMostCommonPart = (partCounts: Record<string, number>) => {
    const entries = Object.entries(partCounts);
    if (entries.length === 0) return null;
    return entries.sort((a, b) => b[1] - a[1])[0];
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
    };
    return moodEmojis[mood] || '😐';
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#3399ff" />
          <Text style={styles.loadingText}>Loading your history...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>Your Reflection History</Text>
        
        {/* Timeframe Filter */}
        <View style={styles.filterContainer}>
          <TouchableOpacity
            style={[styles.filterButton, selectedTimeframe === 'all' && styles.filterButtonActive]}
            onPress={() => setSelectedTimeframe('all')}
          >
            <Text style={[styles.filterText, selectedTimeframe === 'all' && styles.filterTextActive]}>
              All Time
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterButton, selectedTimeframe === 'month' && styles.filterButtonActive]}
            onPress={() => setSelectedTimeframe('month')}
          >
            <Text style={[styles.filterText, selectedTimeframe === 'month' && styles.filterTextActive]}>
              This Month
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterButton, selectedTimeframe === 'quarter' && styles.filterButtonActive]}
            onPress={() => setSelectedTimeframe('quarter')}
          >
            <Text style={[styles.filterText, selectedTimeframe === 'quarter' && styles.filterTextActive]}>
              This Quarter
            </Text>
          </TouchableOpacity>
        </View>

        {/* Weekly Summaries */}
        {weeklySummaries.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="calendar-outline" size={48} color="#ccc" />
            <Text style={styles.emptyText}>No reflection history yet</Text>
            <Text style={styles.emptySubtext}>Start journaling to see your weekly insights here</Text>
          </View>
        ) : (
          weeklySummaries.map((week, index) => (
            <Animatable.View
              key={week.weekStart}
              animation="fadeInUp"
              delay={index * 100}
              style={styles.weekCard}
            >
              <View style={styles.weekHeader}>
                <Text style={styles.weekTitle}>{formatWeekRange(week.weekStart, week.weekEnd)}</Text>
                <Text style={styles.weekCount}>{week.totalCheckins} check-ins</Text>
              </View>

              <View style={styles.weekStats}>
                <View style={styles.statRow}>
                  <View style={styles.statItem}>
                    <Text style={styles.statNumber}>{week.totalCheckins}</Text>
                    <Text style={styles.statLabel}>Total</Text>
                  </View>
                  {week.bodyMapCount > 0 && (
                    <View style={styles.statItem}>
                      <Text style={styles.statNumber}>{week.bodyMapCount}</Text>
                      <Text style={styles.statLabel}>Body Maps</Text>
                    </View>
                  )}
                  {week.voiceCount > 0 && (
                    <View style={styles.statItem}>
                      <Text style={styles.statNumber}>{week.voiceCount}</Text>
                      <Text style={styles.statLabel}>Voice</Text>
                    </View>
                  )}
                </View>

                {/* Most Common Mood */}
                {(() => {
                  const mostCommonMood = getMostCommonMood(week.moodCounts);
                  return mostCommonMood ? (
                    <View style={styles.insightRow}>
                      <Text style={styles.insightLabel}>Most Common Mood:</Text>
                      <View style={styles.insightValue}>
                        <Text style={styles.moodEmoji}>{getMoodEmoji(mostCommonMood[0])}</Text>
                        <Text style={styles.insightText}>{mostCommonMood[0]}</Text>
                      </View>
                    </View>
                  ) : null;
                })()}

                {/* Most Common Part */}
                {(() => {
                  const mostCommonPart = getMostCommonPart(week.partCounts);
                  return mostCommonPart ? (
                    <View style={styles.insightRow}>
                      <Text style={styles.insightLabel}>Most Active Part:</Text>
                      <Text style={styles.insightText}>
                        {getPartName(mostCommonPart[0])}
                      </Text>
                    </View>
                  ) : null;
                })()}
              </View>

              {/* View Details Button */}
              <TouchableOpacity
                style={styles.detailsButton}
                onPress={() => navigation.navigate('WeeklySummaryArchive', { weekData: week })}
              >
                <Text style={styles.detailsButtonText}>View Details</Text>
                <Ionicons name="chevron-forward" size={16} color="#3399ff" />
              </TouchableOpacity>
            </Animatable.View>
          ))
        )}

        {/* Quick Access Buttons */}
        <View style={styles.quickAccessContainer}>
          <TouchableOpacity
            style={styles.quickAccessButton}
            onPress={() => navigation.navigate('BodyMapHistory')}
          >
            <Ionicons name="body-outline" size={24} color="#3399ff" />
            <Text style={styles.quickAccessText}>Body Map History</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickAccessButton}
            onPress={() => navigation.navigate('PartsWorkHistory')}
          >
            <Ionicons name="people-outline" size={24} color="#3399ff" />
                            <Text style={styles.quickAccessText}>Internal Family Systems History</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickAccessButton}
            onPress={() => navigation.navigate('QuarterlyArchive')}
          >
            <Ionicons name="calendar-outline" size={24} color="#3399ff" />
            <Text style={styles.quickAccessText}>Quarterly Reviews</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  scrollContent: {
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
    textAlign: 'center',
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
  filterContainer: {
    flexDirection: 'row',
    marginBottom: 20,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  filterButtonActive: {
    backgroundColor: '#3399ff',
  },
  filterText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  filterTextActive: {
    color: '#fff',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    marginTop: 16,
    fontWeight: '600',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
    textAlign: 'center',
  },
  weekCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  weekHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  weekTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  weekCount: {
    fontSize: 14,
    color: '#666',
  },
  weekStats: {
    marginBottom: 16,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#3399ff',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  insightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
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
    fontSize: 16,
    marginRight: 4,
  },
  insightText: {
    fontSize: 14,
    color: '#666',
  },
  detailsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  detailsButtonText: {
    fontSize: 14,
    color: '#3399ff',
    fontWeight: '600',
    marginRight: 4,
  },
  quickAccessContainer: {
    marginTop: 20,
  },
  quickAccessButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  quickAccessText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
    marginLeft: 12,
  },
}); 