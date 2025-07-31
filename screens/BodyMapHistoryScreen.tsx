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
import { getBodyMaps, getBodyMapStats, BodyMap } from '../utils/bodyMapManager';
import { getBodyMapByEntryId } from '../utils/bodyMapManager';

const zoneLabels = {
  head: 'Head',
  heart: 'Heart',
  core: 'Core',
  ground: 'Ground',
};

const sensationLabels = {
  activated: 'Activated',
  heavy: 'Heavy',
  moving: 'Moving',
  quiet: 'Quiet',
};

const zoneColors = {
  head: '#FF6B6B',
  heart: '#4ECDC4',
  core: '#45B7D1',
  ground: '#96CEB4',
};

const sensationColors = {
  activated: '#FFD93D',
  heavy: '#6C5CE7',
  moving: '#A8E6CF',
  quiet: '#FF8B94',
};

export default function BodyMapHistoryScreen({ navigation }: any) {
  const [bodyMaps, setBodyMaps] = useState<BodyMap[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedTimeframe, setSelectedTimeframe] = useState<'week' | 'month' | 'all'>('month');

  useFocusEffect(
    useCallback(() => {
      loadBodyMapData();
    }, [])
  );

  const loadBodyMapData = async () => {
    setLoading(true);
    try {
      const maps = await getBodyMaps();
      const bodyStats = await getBodyMapStats();
      
      setBodyMaps(maps);
      setStats(bodyStats);
    } catch (error) {
      console.error('Error loading body map data:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterMapsByTimeframe = (maps: BodyMap[]) => {
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    switch (selectedTimeframe) {
      case 'week':
        return maps.filter(map => new Date(map.timestamp) >= weekAgo);
      case 'month':
        return maps.filter(map => new Date(map.timestamp) >= monthAgo);
      default:
        return maps;
    }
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

  const getZoneEmoji = (zone: string) => {
    const emojis = {
      head: '🧠',
      heart: '💝',
      core: '🫀',
      ground: '🦶',
    };
    return emojis[zone as keyof typeof emojis] || '📍';
  };

  const getSensationEmoji = (sensation: string) => {
    const emojis = {
      activated: '⚡',
      heavy: '⚖️',
      moving: '🌊',
      quiet: '🤫',
    };
    return emojis[sensation as keyof typeof emojis] || '💭';
  };

  const filteredMaps = filterMapsByTimeframe(bodyMaps);

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#3399ff" />
          <Text style={styles.loadingText}>Loading body map history...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Body Map History</Text>
          <Text style={styles.subtitle}>
            Your body awareness journey over time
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
        {stats && (
          <Animatable.View animation="fadeInUp" style={styles.statsContainer}>
            <Text style={styles.statsTitle}>Overview</Text>
            <View style={styles.statsGrid}>
              <View style={styles.statCard}>
                <Text style={styles.statNumber}>{filteredMaps.length}</Text>
                <Text style={styles.statLabel}>Body Maps</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statNumber}>{stats.totalMaps}</Text>
                <Text style={styles.statLabel}>Total Maps</Text>
              </View>
            </View>
          </Animatable.View>
        )}

        {/* Most Common Zones */}
        {stats && stats.mostCommonZones.length > 0 && (
          <Animatable.View animation="fadeInUp" delay={200} style={styles.section}>
            <Text style={styles.sectionTitle}>Most Activated Areas</Text>
            <View style={styles.zonesContainer}>
              {stats.mostCommonZones.slice(0, 4).map((zone: any, index: number) => (
                <View key={zone.zone} style={styles.zoneItem}>
                  <View style={styles.zoneHeader}>
                    <Text style={styles.zoneEmoji}>
                      {getZoneEmoji(zone.zone)}
                    </Text>
                    <Text style={styles.zoneName}>
                      {zoneLabels[zone.zone as keyof typeof zoneLabels]}
                    </Text>
                  </View>
                  <Text style={styles.zoneCount}>{zone.count} times</Text>
                </View>
              ))}
            </View>
          </Animatable.View>
        )}

        {/* Most Common Sensations */}
        {stats && stats.mostCommonSensations.length > 0 && (
          <Animatable.View animation="fadeInUp" delay={300} style={styles.section}>
            <Text style={styles.sectionTitle}>Most Common Sensations</Text>
            <View style={styles.sensationsContainer}>
              {stats.mostCommonSensations.slice(0, 4).map((sensation: any, index: number) => (
                <View key={sensation.sensation} style={styles.sensationItem}>
                  <View style={styles.sensationHeader}>
                    <Text style={styles.sensationEmoji}>
                      {getSensationEmoji(sensation.sensation)}
                    </Text>
                    <Text style={styles.sensationName}>
                      {sensationLabels[sensation.sensation as keyof typeof sensationLabels]}
                    </Text>
                  </View>
                  <Text style={styles.sensationCount}>{sensation.count} times</Text>
                </View>
              ))}
            </View>
          </Animatable.View>
        )}

        {/* Timeline */}
        <Animatable.View animation="fadeInUp" delay={400} style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Body Maps</Text>
          {filteredMaps.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateEmoji}>🫀</Text>
              <Text style={styles.emptyStateTitle}>No body maps yet</Text>
              <Text style={styles.emptyStateText}>
                Start mapping your body awareness during check-ins to see patterns here.
              </Text>
            </View>
          ) : (
            <View style={styles.timelineContainer}>
              {filteredMaps.slice(0, 10).map((map, index) => (
                <Animatable.View
                  key={map.entryId}
                  animation="fadeInLeft"
                  delay={index * 100}
                  style={styles.timelineItem}
                >
                  <View style={styles.timelineHeader}>
                    <Text style={styles.timelineDate}>{formatDate(map.timestamp)}</Text>
                    <Text style={styles.timelineCount}>
                      {map.zones.length} area{map.zones.length !== 1 ? 's' : ''}
                    </Text>
                  </View>
                  <View style={styles.timelineZones}>
                    {map.zones.map((zone, zoneIndex) => (
                      <View key={zoneIndex} style={styles.timelineZone}>
                        <Text style={styles.timelineZoneEmoji}>
                          {getZoneEmoji(zone.area)}
                        </Text>
                        <Text style={styles.timelineZoneText}>
                          {zoneLabels[zone.area]} - {sensationLabels[zone.sensation]}
                        </Text>
                      </View>
                    ))}
                  </View>
                </Animatable.View>
              ))}
            </View>
          )}
        </Animatable.View>

        {/* Insights */}
        {filteredMaps.length > 0 && (
          <Animatable.View animation="fadeInUp" delay={500} style={styles.section}>
            <Text style={styles.sectionTitle}>Patterns & Insights</Text>
            <View style={styles.insightsContainer}>
              {stats?.mostCommonZones[0] && (
                <View style={styles.insightCard}>
                  <Text style={styles.insightEmoji}>🎯</Text>
                  <Text style={styles.insightText}>
                    You most often notice sensations in your{' '}
                    <Text style={styles.insightHighlight}>
                      {zoneLabels[stats.mostCommonZones[0].zone as keyof typeof zoneLabels]}
                    </Text>
                  </Text>
                </View>
              )}
              {stats?.mostCommonSensations[0] && (
                <View style={styles.insightCard}>
                  <Text style={styles.insightEmoji}>💭</Text>
                  <Text style={styles.insightText}>
                    Your most common sensation is{' '}
                    <Text style={styles.insightHighlight}>
                      {sensationLabels[stats.mostCommonSensations[0].sensation as keyof typeof sensationLabels]}
                    </Text>
                  </Text>
                </View>
              )}
            </View>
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
  zonesContainer: {
    gap: 12,
  },
  zoneItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 12,
  },
  zoneHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  zoneEmoji: {
    fontSize: 20,
    marginRight: 12,
  },
  zoneName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  zoneCount: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  sensationsContainer: {
    gap: 12,
  },
  sensationItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 12,
  },
  sensationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sensationEmoji: {
    fontSize: 20,
    marginRight: 12,
  },
  sensationName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  sensationCount: {
    fontSize: 14,
    color: '#666',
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
  timelineCount: {
    fontSize: 12,
    color: '#666',
    backgroundColor: '#e9ecef',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  timelineZones: {
    gap: 8,
  },
  timelineZone: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timelineZoneEmoji: {
    fontSize: 16,
    marginRight: 8,
  },
  timelineZoneText: {
    fontSize: 14,
    color: '#666',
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
}); 