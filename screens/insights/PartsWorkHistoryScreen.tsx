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
import { generatePartsWorkInsights, PartsWorkInsight } from '../../utils/partsWorkAnalysis';

const CHECKINS_KEY = 'checkins';

interface Checkin {
  id: string;
  date: string;
  mood: string;
  reflection?: string;
  thoughts?: string;
  partId?: string;
}

interface PartStats {
  totalParts: number;
  mostCommonParts: Array<{ partId: string; name: string; count: number }>;
  partsByMood: Array<{ mood: string; parts: Array<{ partId: string; name: string; count: number }> }>;
  recentParts: Array<{ checkin: Checkin; partId: string; partName: string }>;
  // Enhanced analytics
  partRelationships: Array<{ part1: string; part2: string; correlation: number; count: number }>;
  triggerPatterns: Array<{ partId: string; partName: string; triggers: Array<{ trigger: string; count: number; contexts: string[] }>; timePatterns: { morning: number; afternoon: number; evening: number } }>;
  partEvolution: Array<{ partId: string; partName: string; trend: 'increasing' | 'decreasing' | 'stable'; intensity: number; recentCount: number; previousCount: number; change: number }>;
}

const partNames: Record<string, string> = {
  'inner-critic': 'Inner Critic',
  'inner-child': 'Inner Child',
  'protector': 'Protector',
  'manager': 'Manager',
  'firefighter': 'Firefighter',
  'exile': 'Exile',
  'self': 'Self',
  'wounded-child': 'Wounded Child',
  'perfectionist': 'Perfectionist',
  'people-pleaser': 'People Pleaser',
  'rebel': 'Rebel',
  'caregiver': 'Caregiver',
  'achiever': 'Achiever',
  'loner': 'Loner',
  'controller': 'Controller',
};

const partEmojis: Record<string, string> = {
  'inner-critic': '🗣️',
  'inner-child': '👶',
  'protector': '🛡️',
  'manager': '📋',
  'firefighter': '🚒',
  'exile': '😔',
  'self': '🌟',
  'wounded-child': '💔',
  'perfectionist': '✨',
  'people-pleaser': '🤝',
  'rebel': '🔥',
  'caregiver': '🤗',
  'achiever': '🏆',
  'loner': '🌙',
  'controller': '🎮',
};

const moodEmojis: Record<string, string> = {
  happy: '😊',
  excited: '🤩',
  grateful: '🙏',
  calm: '😌',
  sad: '😢',
  angry: '😠',
  stressed: '😰',
  anxious: '😨',
  tired: '😴',
  overwhelmed: '😵',
};

export default function PartsWorkHistoryScreen({ navigation }: any) {
  const [partsStats, setPartsStats] = useState<PartStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedTimeframe, setSelectedTimeframe] = useState<'week' | 'month' | 'all'>('month');
  const [partsWorkInsights, setPartsWorkInsights] = useState<PartsWorkInsight | null>(null);

  useFocusEffect(
    useCallback(() => {
      loadPartsData();
    }, [])
  );

  const loadPartsData = async () => {
    setLoading(true);
    try {
      const checkinsRaw = await AsyncStorage.getItem(CHECKINS_KEY);
      const checkins: Checkin[] = checkinsRaw ? JSON.parse(checkinsRaw) : [];
      
      const partsData = analyzePartsData(checkins);
      const enhancedInsights = generatePartsWorkInsights(checkins);
      setPartsStats(partsData);
      setPartsWorkInsights(enhancedInsights);
    } catch (error) {
      } finally {
      setLoading(false);
    }
  };

  const analyzePartsData = (checkins: Checkin[]): PartStats => {
    const partsWithData = checkins.filter(checkin => checkin.partId);
    
    // Count parts
    const partCounts: Record<string, number> = {};
    partsWithData.forEach(checkin => {
      if (checkin.partId) {
        partCounts[checkin.partId] = (partCounts[checkin.partId] || 0) + 1;
      }
    });

    // Most common parts
    const mostCommonParts = Object.entries(partCounts)
      .map(([partId, count]) => ({
        partId,
        name: partNames[partId] || partId,
        count,
      }))
      .sort((a, b) => b.count - a.count);

    // Parts by mood
    const partsByMood: Record<string, Record<string, number>> = {};
    partsWithData.forEach(checkin => {
      if (checkin.partId && checkin.mood) {
        if (!partsByMood[checkin.mood]) {
          partsByMood[checkin.mood] = {};
        }
        partsByMood[checkin.mood][checkin.partId] = (partsByMood[checkin.mood][checkin.partId] || 0) + 1;
      }
    });

    const partsByMoodArray = Object.entries(partsByMood).map(([mood, parts]) => ({
      mood,
      parts: Object.entries(parts)
        .map(([partId, count]) => ({
          partId,
          name: partNames[partId] || partId,
          count,
        }))
        .sort((a, b) => b.count - a.count),
    }));

    // Recent parts
    const recentParts = partsWithData
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 20)
      .map(checkin => ({
        checkin,
        partId: checkin.partId!,
        partName: partNames[checkin.partId!] || checkin.partId!,
      }));

    // Enhanced analytics
    const partRelationships = analyzePartRelationships(partsWithData);
    const triggerPatterns = analyzeTriggerPatterns(partsWithData);
    const partEvolution = analyzePartEvolution(partsWithData);

    return {
      totalParts: partsWithData.length,
      mostCommonParts,
      partsByMood: partsByMoodArray,
      recentParts,
      partRelationships,
      triggerPatterns,
      partEvolution,
    };
  };

  const filterPartsByTimeframe = (parts: PartStats) => {
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const filterRecentParts = (recentParts: PartStats['recentParts']) => {
      switch (selectedTimeframe) {
        case 'week':
          return recentParts.filter(item => new Date(item.checkin.date) >= weekAgo);
        case 'month':
          return recentParts.filter(item => new Date(item.checkin.date) >= monthAgo);
        default:
          return recentParts;
      }
    };

    return {
      ...parts,
      recentParts: filterRecentParts(parts.recentParts),
    };
  };

  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getPartEmoji = (partId: string) => {
    return partEmojis[partId] || '🎭';
  };

  const getMoodEmoji = (mood: string) => {
    return moodEmojis[mood] || '😐';
  };

  // Enhanced analytics functions
  const analyzePartRelationships = (partsWithData: Checkin[]) => {
    const relationships: Array<{ part1: string; part2: string; correlation: number; count: number }> = [];
    
    // Group check-ins by date to find parts that appear together
    const checkinsByDate: Record<string, string[]> = {};
    partsWithData.forEach(checkin => {
      const date = new Date(checkin.date).toDateString();
      if (!checkinsByDate[date]) {
        checkinsByDate[date] = [];
      }
      if (checkin.partId) {
        checkinsByDate[date].push(checkin.partId);
      }
    });
    
    // Find parts that appear together
    const partPairs: Record<string, number> = {};
    Object.values(checkinsByDate).forEach(parts => {
      for (let i = 0; i < parts.length; i++) {
        for (let j = i + 1; j < parts.length; j++) {
          const pair = [parts[i], parts[j]].sort().join('+');
          partPairs[pair] = (partPairs[pair] || 0) + 1;
        }
      }
    });
    
    // Calculate correlations
    Object.entries(partPairs).forEach(([pair, count]) => {
      const [part1, part2] = pair.split('+');
      const part1Total = partsWithData.filter(c => c.partId === part1).length;
      const part2Total = partsWithData.filter(c => c.partId === part2).length;
      
      if (part1Total > 0 && part2Total > 0) {
        const correlation = Math.round((count / Math.min(part1Total, part2Total)) * 100);
        if (correlation >= 30) { // Only show significant correlations
          relationships.push({
            part1,
            part2,
            correlation,
            count,
          });
        }
      }
    });
    
    return relationships.sort((a, b) => b.correlation - a.correlation);
  };

  const analyzeTriggerPatterns = (partsWithData: Checkin[]) => {
    const triggerPatterns: Array<{ partId: string; partName: string; triggers: Array<{ trigger: string; count: number; contexts: string[] }>; timePatterns: { morning: number; afternoon: number; evening: number } }> = [];
    
    // Define common triggers
    const triggerKeywords = {
      'work': ['work', 'job', 'meeting', 'deadline', 'project', 'boss', 'colleague'],
      'social': ['friend', 'family', 'party', 'social', 'people', 'conversation'],
      'stress': ['stress', 'pressure', 'overwhelmed', 'anxious', 'worried'],
      'failure': ['fail', 'mistake', 'error', 'wrong', 'bad', 'stupid'],
      'perfection': ['perfect', 'flawless', 'best', 'excellent', 'outstanding'],
      'approval': ['approval', 'like', 'accept', 'please', 'disappoint'],
      'control': ['control', 'manage', 'organize', 'plan', 'schedule'],
      'safety': ['safe', 'danger', 'threat', 'protect', 'guard'],
      'rejection': ['reject', 'abandon', 'leave', 'alone', 'lonely'],
      'achievement': ['achieve', 'success', 'win', 'accomplish', 'goal'],
    };
    
    // Group by part
    const partsWithTriggers: Record<string, { checkins: Checkin[]; timePatterns: { morning: number; afternoon: number; evening: number } }> = {};
    
    partsWithData.forEach(checkin => {
      if (checkin.partId) {
        if (!partsWithTriggers[checkin.partId]) {
          partsWithTriggers[checkin.partId] = {
            checkins: [],
            timePatterns: { morning: 0, afternoon: 0, evening: 0 },
          };
        }
        partsWithTriggers[checkin.partId].checkins.push(checkin);
        
        // Analyze time patterns
        const hour = new Date(checkin.date).getHours();
        if (hour >= 5 && hour < 12) {
          partsWithTriggers[checkin.partId].timePatterns.morning++;
        } else if (hour >= 12 && hour < 17) {
          partsWithTriggers[checkin.partId].timePatterns.afternoon++;
        } else {
          partsWithTriggers[checkin.partId].timePatterns.evening++;
        }
      }
    });
    
    // Analyze triggers for each part
    Object.entries(partsWithTriggers).forEach(([partId, data]) => {
      const triggers: Array<{ trigger: string; count: number; contexts: string[] }> = [];
      
      Object.entries(triggerKeywords).forEach(([trigger, keywords]) => {
        let count = 0;
        const contexts: string[] = [];
        
        data.checkins.forEach(checkin => {
          const text = `${checkin.reflection || ''} ${checkin.thoughts || ''}`.toLowerCase();
          keywords.forEach(keyword => {
            if (text.includes(keyword)) {
              count++;
              if (contexts.length < 2) {
                const context = text.substring(Math.max(0, text.indexOf(keyword) - 30), text.indexOf(keyword) + keyword.length + 30);
                contexts.push(context);
              }
            }
          });
        });
        
        if (count > 0) {
          triggers.push({ trigger, count, contexts });
        }
      });
      
      if (triggers.length > 0) {
        triggerPatterns.push({
          partId,
          partName: partNames[partId] || partId,
          triggers: triggers.sort((a, b) => b.count - a.count).slice(0, 5),
          timePatterns: data.timePatterns,
        });
      }
    });
    
    return triggerPatterns;
  };

  const analyzePartEvolution = (partsWithData: Checkin[]) => {
    const partEvolution: Array<{ partId: string; partName: string; trend: 'increasing' | 'decreasing' | 'stable'; intensity: number; recentCount: number; previousCount: number; change: number }> = [];
    
    // Split data into recent and previous periods
    const now = new Date();
    const twoWeeksAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
    const fourWeeksAgo = new Date(now.getTime() - 28 * 24 * 60 * 60 * 1000);
    
    const recentCheckins = partsWithData.filter(c => new Date(c.date) >= twoWeeksAgo);
    const previousCheckins = partsWithData.filter(c => new Date(c.date) >= fourWeeksAgo && new Date(c.date) < twoWeeksAgo);
    
    // Count parts in each period
    const recentCounts: Record<string, number> = {};
    const previousCounts: Record<string, number> = {};
    
    recentCheckins.forEach(checkin => {
      if (checkin.partId) {
        recentCounts[checkin.partId] = (recentCounts[checkin.partId] || 0) + 1;
      }
    });
    
    previousCheckins.forEach(checkin => {
      if (checkin.partId) {
        previousCounts[checkin.partId] = (previousCounts[checkin.partId] || 0) + 1;
      }
    });
    
    // Analyze evolution for each part
    const allParts = new Set([...Object.keys(recentCounts), ...Object.keys(previousCounts)]);
    
    allParts.forEach(partId => {
      const recentCount = recentCounts[partId] || 0;
      const previousCount = previousCounts[partId] || 0;
      const change = recentCount - previousCount;
      
      let trend: 'increasing' | 'decreasing' | 'stable';
      if (change > 1) {
        trend = 'increasing';
      } else if (change < -1) {
        trend = 'decreasing';
      } else {
        trend = 'stable';
      }
      
      const intensity = Math.max(recentCount, previousCount);
      
      partEvolution.push({
        partId,
        partName: partNames[partId] || partId,
        trend,
        intensity,
        recentCount,
        previousCount,
        change,
      });
    });
    
    return partEvolution.sort((a, b) => b.intensity - a.intensity);
  };

  const filteredStats = partsStats ? filterPartsByTimeframe(partsStats) : null;

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#3399ff" />
                          <Text style={styles.loadingText}>Loading Internal Family Systems history...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Header */}
        <View style={styles.header}>
                          <Text style={styles.title}>Internal Family Systems History</Text>
          <Text style={styles.subtitle}>
            Your inner parts journey over time
          </Text>
        </View>

        {/* Timeframe Selector */}
        <View style={styles.timeframeContainer}>
          <TouchableOpacity
            style={[
              styles.timeframeButton,
              selectedTimeframe === 'week' && styles.timeframeButtonActive,
            ]}
            onPress={() => setSelectedTimeframe('week')}
          >
            <Text
              style={[
                styles.timeframeText,
                selectedTimeframe === 'week' && styles.timeframeTextActive,
              ]}
            >
              Week
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.timeframeButton,
              selectedTimeframe === 'month' && styles.timeframeButtonActive,
            ]}
            onPress={() => setSelectedTimeframe('month')}
          >
            <Text
              style={[
                styles.timeframeText,
                selectedTimeframe === 'month' && styles.timeframeTextActive,
              ]}
            >
              Month
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.timeframeButton,
              selectedTimeframe === 'all' && styles.timeframeButtonActive,
            ]}
            onPress={() => setSelectedTimeframe('all')}
          >
            <Text
              style={[
                styles.timeframeText,
                selectedTimeframe === 'all' && styles.timeframeTextActive,
              ]}
            >
              All Time
            </Text>
          </TouchableOpacity>
        </View>

        {/* Stats Overview */}
        {filteredStats && (
          <Animatable.View animation="fadeInUp" style={styles.statsContainer}>
            <Text style={styles.statsTitle}>Overview</Text>
            <View style={styles.statsGrid}>
              <View style={styles.statCard}>
                <Text style={styles.statNumber}>{filteredStats.recentParts.length}</Text>
                <Text style={styles.statLabel}>Internal Family Systems</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statNumber}>{filteredStats.totalParts}</Text>
                <Text style={styles.statLabel}>Total Parts</Text>
              </View>
            </View>
          </Animatable.View>
        )}

        {/* Most Common Parts */}
        {filteredStats && filteredStats.mostCommonParts.length > 0 && (
          <Animatable.View animation="fadeInUp" delay={200} style={styles.section}>
            <Text style={styles.sectionTitle}>Most Active Parts</Text>
            <View style={styles.partsContainer}>
              {filteredStats.mostCommonParts.slice(0, 4).map((part, index) => (
                <View key={part.partId} style={styles.partItem}>
                  <View style={styles.partHeader}>
                    <Text style={styles.partEmoji}>
                      {getPartEmoji(part.partId)}
                    </Text>
                    <Text style={styles.partName}>
                      {part.name}
                    </Text>
                  </View>
                  <Text style={styles.partCount}>{part.count} times</Text>
                </View>
              ))}
            </View>
          </Animatable.View>
        )}

        {/* Parts by Mood */}
        {filteredStats && filteredStats.partsByMood.length > 0 && (
          <Animatable.View animation="fadeInUp" delay={300} style={styles.section}>
            <Text style={styles.sectionTitle}>Parts by Emotional State</Text>
            <View style={styles.moodPartsContainer}>
              {filteredStats.partsByMood.slice(0, 3).map((moodData, index) => (
                <View key={moodData.mood} style={styles.moodPartCard}>
                  <View style={styles.moodPartHeader}>
                    <Text style={styles.moodEmoji}>
                      {getMoodEmoji(moodData.mood)}
                    </Text>
                    <Text style={styles.moodName}>
                      {moodData.mood.charAt(0).toUpperCase() + moodData.mood.slice(1)}
                    </Text>
                  </View>
                  <View style={styles.moodPartsList}>
                    {moodData.parts.slice(0, 2).map((part) => (
                      <View key={part.partId} style={styles.moodPartItem}>
                        <Text style={styles.moodPartEmoji}>
                          {getPartEmoji(part.partId)}
                        </Text>
                        <Text style={styles.moodPartName}>
                          {part.name}
                        </Text>
                        <Text style={styles.moodPartCount}>
                          {part.count}
                        </Text>
                      </View>
                    ))}
                  </View>
                </View>
              ))}
            </View>
          </Animatable.View>
        )}

        {/* Timeline */}
        <Animatable.View animation="fadeInUp" delay={400} style={styles.section}>
                          <Text style={styles.sectionTitle}>Recent Internal Family Systems</Text>
          {!filteredStats || filteredStats.recentParts.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateEmoji}>🎭</Text>
                              <Text style={styles.emptyStateTitle}>No Internal Family Systems yet</Text>
              <Text style={styles.emptyStateText}>
                Start identifying your inner parts during check-ins to see patterns here.
              </Text>
            </View>
          ) : (
            <View style={styles.timelineContainer}>
              {filteredStats.recentParts.slice(0, 10).map((item, index) => (
                <Animatable.View
                  key={`${item.checkin.id}-${item.partId}`}
                  animation="fadeInLeft"
                  delay={index * 100}
                  style={styles.timelineItem}
                >
                  <View style={styles.timelineHeader}>
                    <Text style={styles.timelineDate}>{formatDate(item.checkin.date)}</Text>
                    <View style={styles.timelineMood}>
                      <Text style={styles.timelineMoodEmoji}>
                        {getMoodEmoji(item.checkin.mood)}
                      </Text>
                      <Text style={styles.timelineMoodText}>
                        {item.checkin.mood}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.timelineContent}>
                    <View style={styles.timelinePart}>
                      <Text style={styles.timelinePartEmoji}>
                        {getPartEmoji(item.partId)}
                      </Text>
                      <Text style={styles.timelinePartText}>
                        {item.partName}
                      </Text>
                    </View>
                    {item.checkin.reflection && (
                      <Text style={styles.timelineReflection}>
                        "{item.checkin.reflection.substring(0, 100)}..."
                      </Text>
                    )}
                  </View>
                </Animatable.View>
              ))}
            </View>
          )}
        </Animatable.View>

        {/* Insights */}
        {filteredStats && filteredStats.recentParts.length > 0 && (
          <Animatable.View animation="fadeInUp" delay={500} style={styles.section}>
            <Text style={styles.sectionTitle}>Patterns & Insights</Text>
            <View style={styles.insightsContainer}>
              {filteredStats.mostCommonParts[0] && (
                <View style={styles.insightCard}>
                  <Text style={styles.insightEmoji}>🎯</Text>
                  <Text style={styles.insightText}>
                    Your most active part is{' '}
                    <Text style={styles.insightHighlight}>
                      {filteredStats.mostCommonParts[0].name}
                    </Text>
                  </Text>
                </View>
              )}
              {filteredStats.partsByMood[0] && (
                <View style={styles.insightCard}>
                  <Text style={styles.insightEmoji}>💭</Text>
                  <Text style={styles.insightText}>
                    When you feel{' '}
                    <Text style={styles.insightHighlight}>
                      {filteredStats.partsByMood[0].mood}
                    </Text>
                    , your{' '}
                    <Text style={styles.insightHighlight}>
                      {filteredStats.partsByMood[0].parts[0]?.name}
                    </Text>{' '}
                    part is most active
                  </Text>
                </View>
              )}
            </View>
          </Animatable.View>
        )}

        {/* Part Relationships */}
        {filteredStats && filteredStats.partRelationships.length > 0 && (
          <Animatable.View animation="fadeInUp" delay={600} style={styles.section}>
            <Text style={styles.sectionTitle}>Part Relationships</Text>
            <View style={styles.relationshipsContainer}>
              {filteredStats.partRelationships.slice(0, 4).map((relationship, index) => (
                <View key={index} style={styles.relationshipCard}>
                  <View style={styles.relationshipHeader}>
                    <View style={styles.relationshipPart}>
                      <Text style={styles.relationshipEmoji}>
                        {getPartEmoji(relationship.part1)}
                      </Text>
                      <Text style={styles.relationshipName}>
                        {partNames[relationship.part1] || relationship.part1}
                      </Text>
                    </View>
                    <Text style={styles.relationshipArrow}>+</Text>
                    <View style={styles.relationshipPart}>
                      <Text style={styles.relationshipEmoji}>
                        {getPartEmoji(relationship.part2)}
                      </Text>
                      <Text style={styles.relationshipName}>
                        {partNames[relationship.part2] || relationship.part2}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.relationshipBar}>
                    <View 
                      style={[
                        styles.relationshipFill,
                        { width: `${relationship.correlation}%` }
                      ]} 
                    />
                  </View>
                  <Text style={styles.relationshipPercentage}>
                    {relationship.correlation}% correlation ({relationship.count} times together)
                  </Text>
                </View>
              ))}
            </View>
          </Animatable.View>
        )}

        {/* Trigger Patterns */}
        {filteredStats && filteredStats.triggerPatterns.length > 0 && (
          <Animatable.View animation="fadeInUp" delay={700} style={styles.section}>
            <Text style={styles.sectionTitle}>Trigger Patterns</Text>
            <View style={styles.triggersContainer}>
              {filteredStats.triggerPatterns.slice(0, 3).map((pattern, index) => (
                <View key={index} style={styles.triggerCard}>
                  <View style={styles.triggerHeader}>
                    <Text style={styles.triggerEmoji}>
                      {getPartEmoji(pattern.partId)}
                    </Text>
                    <Text style={styles.triggerPartName}>
                      {pattern.partName}
                    </Text>
                  </View>
                  
                  {/* Time Patterns */}
                  <View style={styles.timePatternsContainer}>
                    <Text style={styles.timePatternsTitle}>Time of Day:</Text>
                    <View style={styles.timePatternsBars}>
                      <View style={styles.timeBar}>
                        <Text style={styles.timeBarLabel}>AM</Text>
                        <View style={styles.timeBarContainer}>
                          <View style={[styles.timeBarFill, { width: `${(pattern.timePatterns.morning / Math.max(pattern.timePatterns.morning, pattern.timePatterns.afternoon, pattern.timePatterns.evening)) * 100}%` }]} />
                        </View>
                        <Text style={styles.timeBarCount}>{pattern.timePatterns.morning}</Text>
                      </View>
                      <View style={styles.timeBar}>
                        <Text style={styles.timeBarLabel}>PM</Text>
                        <View style={styles.timeBarContainer}>
                          <View style={[styles.timeBarFill, { width: `${(pattern.timePatterns.afternoon / Math.max(pattern.timePatterns.morning, pattern.timePatterns.afternoon, pattern.timePatterns.evening)) * 100}%` }]} />
                        </View>
                        <Text style={styles.timeBarCount}>{pattern.timePatterns.afternoon}</Text>
                      </View>
                      <View style={styles.timeBar}>
                        <Text style={styles.timeBarLabel}>Eve</Text>
                        <View style={styles.timeBarContainer}>
                          <View style={[styles.timeBarFill, { width: `${(pattern.timePatterns.evening / Math.max(pattern.timePatterns.morning, pattern.timePatterns.afternoon, pattern.timePatterns.evening)) * 100}%` }]} />
                        </View>
                        <Text style={styles.timeBarCount}>{pattern.timePatterns.evening}</Text>
                      </View>
                    </View>
                  </View>

                  {/* Triggers */}
                  <View style={styles.triggersList}>
                    <Text style={styles.triggersTitle}>Common Triggers:</Text>
                    {pattern.triggers.slice(0, 3).map((trigger, triggerIndex) => (
                      <View key={triggerIndex} style={styles.triggerItem}>
                        <Text style={styles.triggerName}>
                          {trigger.trigger.charAt(0).toUpperCase() + trigger.trigger.slice(1)}
                        </Text>
                        <Text style={styles.triggerCount}>
                          {trigger.count} times
                        </Text>
                      </View>
                    ))}
                  </View>
                </View>
              ))}
            </View>
          </Animatable.View>
        )}

        {/* Part Evolution */}
        {filteredStats && filteredStats.partEvolution.length > 0 && (
          <Animatable.View animation="fadeInUp" delay={800} style={styles.section}>
            <Text style={styles.sectionTitle}>Part Evolution</Text>
            <View style={styles.evolutionContainer}>
              {filteredStats.partEvolution.slice(0, 5).map((evolution, index) => (
                <View key={index} style={styles.evolutionCard}>
                  <View style={styles.evolutionHeader}>
                    <Text style={styles.evolutionEmoji}>
                      {getPartEmoji(evolution.partId)}
                    </Text>
                    <Text style={styles.evolutionPartName}>
                      {evolution.partName}
                    </Text>
                    <View style={[
                      styles.evolutionTrend,
                      evolution.trend === 'increasing' ? styles.trendIncreasing :
                      evolution.trend === 'decreasing' ? styles.trendDecreasing :
                      styles.trendStable
                    ]}>
                      <Text style={styles.evolutionTrendText}>
                        {evolution.trend === 'increasing' ? '↗️' : 
                         evolution.trend === 'decreasing' ? '↘️' : '→'}
                      </Text>
                    </View>
                  </View>
                  
                  <View style={styles.evolutionStats}>
                    <View style={styles.evolutionStat}>
                      <Text style={styles.evolutionStatLabel}>Recent</Text>
                      <Text style={styles.evolutionStatValue}>{evolution.recentCount}</Text>
                    </View>
                    <View style={styles.evolutionStat}>
                      <Text style={styles.evolutionStatLabel}>Previous</Text>
                      <Text style={styles.evolutionStatValue}>{evolution.previousCount}</Text>
                    </View>
                    <View style={styles.evolutionStat}>
                      <Text style={styles.evolutionStatLabel}>Change</Text>
                      <Text style={[
                        styles.evolutionStatValue,
                        evolution.change > 0 ? styles.changePositive :
                        evolution.change < 0 ? styles.changeNegative :
                        styles.changeNeutral
                      ]}>
                        {evolution.change > 0 ? '+' : ''}{evolution.change}
                      </Text>
                    </View>
                  </View>
                  
                  <View style={styles.evolutionIntensity}>
                    <Text style={styles.evolutionIntensityLabel}>Intensity</Text>
                    <View style={styles.evolutionIntensityBar}>
                      <View 
                        style={[
                          styles.evolutionIntensityFill,
                          { width: `${(evolution.intensity / Math.max(...filteredStats.partEvolution.map(e => e.intensity))) * 100}%` }
                        ]} 
                      />
                    </View>
                  </View>
                </View>
              ))}
            </View>
          </Animatable.View>
        )}

        {/* Enhanced Parts Work Insights */}
        {partsWorkInsights && filteredStats && filteredStats.recentParts.length > 0 && (
          <Animatable.View animation="fadeInUp" delay={800} style={styles.section}>
            <Text style={styles.sectionTitle}>Your Inner Wisdom</Text>
            
            {/* Parts Harmony Score */}
            <View style={styles.harmonyScoreContainer}>
              <Text style={styles.harmonyScoreTitle}>Parts Harmony Score</Text>
              <View style={styles.harmonyScoreDisplay}>
                <Text style={styles.harmonyScoreNumber}>
                  {partsWorkInsights.harmonyScore.overall}/10
                </Text>
                <Text style={styles.harmonyScoreDescription}>
                  {partsWorkInsights.harmonyScore.description}
                </Text>
              </View>
              <Text style={styles.harmonyNarrative}>
                {partsWorkInsights.harmonyScore.harmonyNarrative}
              </Text>
              <View style={styles.harmonyEvidence}>
                {partsWorkInsights.harmonyScore.evidence.map((evidence, index) => (
                  <Text key={index} style={styles.harmonyEvidenceText}>• {evidence}</Text>
                ))}
              </View>
            </View>

            {/* Part Evolution Stories */}
            {partsWorkInsights.partEvolutions.length > 0 && (
              <View style={styles.evolutionStoriesContainer}>
                <Text style={styles.evolutionStoriesTitle}>Part Evolution Stories</Text>
                {partsWorkInsights.partEvolutions.slice(0, 3).map((evolution, index) => (
                  <View key={index} style={styles.evolutionStoryCard}>
                    <View style={styles.evolutionStoryHeader}>
                      <Text style={styles.evolutionStoryPart}>{evolution.partName}</Text>
                      <Text style={styles.evolutionStoryHarmony}>{evolution.harmonyScore}/10</Text>
                    </View>
                    <Text style={styles.evolutionStory}>{evolution.evolutionStory}</Text>
                    <Text style={styles.evolutionGrowth}>{evolution.growthNarrative}</Text>
                    {evolution.breakthroughMoments.length > 0 && (
                      <View style={styles.breakthroughContainer}>
                        <Text style={styles.breakthroughTitle}>Breakthrough Moments:</Text>
                        {evolution.breakthroughMoments.map((moment, momentIndex) => (
                          <Text key={momentIndex} style={styles.breakthroughText}>• {moment}</Text>
                        ))}
                      </View>
                    )}
                  </View>
                ))}
              </View>
            )}

            {/* Part Relationships */}
            {partsWorkInsights.relationships.length > 0 && (
              <View style={styles.relationshipsContainer}>
                <Text style={styles.sectionTitle}>Part Relationships</Text>
                {partsWorkInsights.relationships.slice(0, 3).map((relationship, index) => (
                  <View key={index} style={styles.relationshipCard}>
                    <View style={styles.relationshipHeader}>
                      <View style={styles.relationshipPart}>
                        <Text style={styles.relationshipEmoji}>
                          {getPartEmoji(relationship.part1)}
                        </Text>
                        <Text style={styles.relationshipName}>
                          {partNames[relationship.part1] || relationship.part1}
                        </Text>
                      </View>
                      <Text style={styles.relationshipArrow}>↔</Text>
                      <View style={styles.relationshipPart}>
                        <Text style={styles.relationshipEmoji}>
                          {getPartEmoji(relationship.part2)}
                        </Text>
                        <Text style={styles.relationshipName}>
                          {partNames[relationship.part2] || relationship.part2}
                        </Text>
                      </View>
                    </View>
                    <Text style={styles.relationshipPercentage}>{relationship.description}</Text>
                    <Text style={styles.relationshipPercentage}>{relationship.impact}</Text>
                    <Text style={styles.relationshipPercentage}>{relationship.growthOpportunity}</Text>
                  </View>
                ))}
              </View>
            )}

            {/* Growth Narratives */}
            {partsWorkInsights.growthNarratives.length > 0 && (
              <View style={styles.growthNarrativesContainer}>
                <Text style={styles.growthNarrativesTitle}>Growth Narratives</Text>
                {partsWorkInsights.growthNarratives.map((narrative, index) => (
                  <Text key={index} style={styles.growthNarrativeText}>• {narrative}</Text>
                ))}
              </View>
            )}
          </Animatable.View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollView: {
    flex: 1,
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
    padding: 24,
    paddingBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#333',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  timeframeContainer: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  timeframeButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginHorizontal: 4,
    borderRadius: 12,
    backgroundColor: '#f5f5f5',
    alignItems: 'center',
  },
  timeframeButtonActive: {
    backgroundColor: '#3399ff',
  },
  timeframeText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  timeframeTextActive: {
    color: '#fff',
  },
  statsContainer: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  statsTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: '#3399ff',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
  },
  section: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  partsContainer: {
    gap: 12,
  },
  partItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 12,
  },
  partHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  partEmoji: {
    fontSize: 20,
    marginRight: 12,
  },
  partName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  partCount: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  moodPartsContainer: {
    gap: 12,
  },
  moodPartCard: {
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 12,
  },
  moodPartHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  moodEmoji: {
    fontSize: 20,
    marginRight: 8,
  },
  moodName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  moodPartsList: {
    gap: 8,
  },
  moodPartItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  moodPartEmoji: {
    fontSize: 16,
    marginRight: 8,
  },
  moodPartName: {
    flex: 1,
    fontSize: 14,
    color: '#666',
  },
  moodPartCount: {
    fontSize: 12,
    color: '#999',
    fontWeight: '500',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyStateEmoji: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
  timelineContainer: {
    gap: 16,
  },
  timelineItem: {
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 12,
  },
  timelineHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  timelineDate: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  timelineMood: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e9ecef',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  timelineMoodEmoji: {
    fontSize: 14,
    marginRight: 4,
  },
  timelineMoodText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  timelineContent: {
    gap: 8,
  },
  timelinePart: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timelinePartEmoji: {
    fontSize: 16,
    marginRight: 8,
  },
  timelinePartText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
  },
  timelineReflection: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
    lineHeight: 18,
  },
  insightsContainer: {
    gap: 12,
  },
  insightCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#f0f8ff',
    padding: 16,
    borderRadius: 12,
  },
  insightEmoji: {
    fontSize: 20,
    marginRight: 12,
    marginTop: 2,
  },
  insightText: {
    flex: 1,
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  insightHighlight: {
    fontWeight: '600',
    color: '#3399ff',
  },
  
  // Enhanced analytics styles
  relationshipsContainer: {
    gap: 12,
  },
  relationshipCard: {
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 12,
  },
  relationshipHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  relationshipPart: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  relationshipEmoji: {
    fontSize: 20,
    marginRight: 8,
  },
  relationshipName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  relationshipArrow: {
    fontSize: 18,
    color: '#666',
    marginHorizontal: 12,
  },
  relationshipBar: {
    height: 6,
    backgroundColor: '#e0e0e0',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 4,
  },
  relationshipFill: {
    height: '100%',
    backgroundColor: '#3399ff',
    borderRadius: 3,
  },
  relationshipPercentage: {
    fontSize: 12,
    color: '#666',
  },
  triggersContainer: {
    gap: 12,
  },
  triggerCard: {
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 12,
  },
  triggerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  triggerEmoji: {
    fontSize: 20,
    marginRight: 8,
  },
  triggerPartName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  timePatternsContainer: {
    marginBottom: 12,
  },
  timePatternsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  timePatternsBars: {
    flexDirection: 'row',
    gap: 8,
  },
  timeBar: {
    flex: 1,
    alignItems: 'center',
  },
  timeBarLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  timeBarContainer: {
    width: '100%',
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  timeBarFill: {
    height: '100%',
    backgroundColor: '#3399ff',
    borderRadius: 4,
  },
  timeBarCount: {
    fontSize: 10,
    color: '#666',
    marginTop: 2,
  },
  triggersList: {
    gap: 8,
  },
  triggersTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  triggerItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  triggerName: {
    fontSize: 13,
    color: '#333',
  },
  triggerCount: {
    fontSize: 12,
    color: '#666',
  },
  evolutionContainer: {
    gap: 12,
  },
  evolutionCard: {
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 12,
  },
  evolutionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  evolutionEmoji: {
    fontSize: 20,
    marginRight: 8,
  },
  evolutionPartName: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  evolutionTrend: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  trendIncreasing: {
    backgroundColor: '#e8f5e8',
  },
  trendDecreasing: {
    backgroundColor: '#ffe8e8',
  },
  trendStable: {
    backgroundColor: '#f0f0f0',
  },
  evolutionTrendText: {
    fontSize: 16,
  },
  evolutionStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  evolutionStat: {
    alignItems: 'center',
    flex: 1,
  },
  evolutionStatLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
  },
  evolutionStatValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  changePositive: {
    color: '#27ae60',
  },
  changeNegative: {
    color: '#e74c3c',
  },
  changeNeutral: {
    color: '#666',
  },
  evolutionIntensity: {
    gap: 4,
  },
  evolutionIntensityLabel: {
    fontSize: 12,
    color: '#666',
  },
  evolutionIntensityBar: {
    height: 6,
    backgroundColor: '#e0e0e0',
    borderRadius: 3,
    overflow: 'hidden',
  },
  evolutionIntensityFill: {
    height: '100%',
    backgroundColor: '#3399ff',
    borderRadius: 3,
  },
  
  // Enhanced insights styles
  harmonyScoreContainer: {
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  harmonyScoreTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  harmonyScoreDisplay: {
    alignItems: 'center',
    marginBottom: 12,
  },
  harmonyScoreNumber: {
    fontSize: 32,
    fontWeight: '700',
    color: '#3399ff',
    marginBottom: 4,
  },
  harmonyScoreDescription: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  harmonyNarrative: {
    fontSize: 14,
    color: '#333',
    fontStyle: 'italic',
    textAlign: 'center',
    marginBottom: 12,
  },
  harmonyEvidence: {
    marginTop: 8,
  },
  harmonyEvidenceText: {
    fontSize: 13,
    color: '#666',
    marginBottom: 2,
  },
  evolutionStoriesContainer: {
    marginBottom: 16,
  },
  evolutionStoriesTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  evolutionStoryCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#FFB3BA',
  },
  evolutionStoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  evolutionStoryPart: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  evolutionStoryHarmony: {
    fontSize: 14,
    fontWeight: '600',
    color: '#3399ff',
  },
  evolutionStory: {
    fontSize: 14,
    color: '#333',
    marginBottom: 6,
  },
  evolutionGrowth: {
    fontSize: 13,
    color: '#666',
    fontStyle: 'italic',
    marginBottom: 8,
  },
  breakthroughContainer: {
    marginTop: 8,
  },
  breakthroughTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
    marginBottom: 4,
  },
  breakthroughText: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
  },

  growthNarrativesContainer: {
    marginBottom: 16,
  },
  growthNarrativesTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  growthNarrativeText: {
    fontSize: 14,
    color: '#333',
    marginBottom: 6,
  },
}); 