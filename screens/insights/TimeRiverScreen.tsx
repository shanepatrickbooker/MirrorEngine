import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Animated,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import * as Animatable from 'react-native-animatable';
import Svg, { Path, Circle, G, Defs, LinearGradient, Stop, Text as SvgText } from 'react-native-svg';
import { calculateTimeRiverData, TimeRiverData, TimeRiverSegment } from '../../utils/timeRiverCalculator';
import AsyncStorage from '@react-native-async-storage/async-storage';
import HelpButton from '../../components/HelpButton';
import { getHelpContent } from '../../utils/helpContent';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');
const RIVER_HEIGHT = 200;
const SEGMENT_WIDTH = 120;

export default function TimeRiverScreen({ navigation }: any) {
  const [riverData, setRiverData] = useState<TimeRiverData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedSegment, setSelectedSegment] = useState<TimeRiverSegment | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const [zoomLevel, setZoomLevel] = useState<'week' | 'month' | 'year'>('week');
  const scrollViewRef = useRef<ScrollView>(null);
  
  // Animation values
  const flowAnimation = useRef(new Animated.Value(0)).current;
  const leafAnimation = useRef(new Animated.Value(0)).current;
  const pulseAnimation = useRef(new Animated.Value(1)).current;

  useFocusEffect(
    useCallback(() => {
      loadRiverData();
      startAnimations();
    }, [])
  );

  const loadRiverData = async () => {
    setLoading(true);
    try {
      const data = await calculateTimeRiverData();
      setRiverData(data);
    } catch (error) {
      console.error('Error loading river data:', error);
    }
    setLoading(false);
  };

  const startAnimations = () => {
    // Flowing water animation
    Animated.loop(
      Animated.timing(flowAnimation, {
        toValue: 1,
        duration: 3000,
        useNativeDriver: false,
      })
    ).start();

    // Floating leaf animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(leafAnimation, {
          toValue: 1,
          duration: 4000,
          useNativeDriver: false,
        }),
        Animated.timing(leafAnimation, {
          toValue: 0,
          duration: 4000,
          useNativeDriver: false,
        }),
      ])
    ).start();

    // Pulse animation for current position
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnimation, {
          toValue: 1.2,
          duration: 2000,
          useNativeDriver: false,
        }),
        Animated.timing(pulseAnimation, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: false,
        }),
      ])
    ).start();
  };

  const handleSegmentPress = (segment: TimeRiverSegment) => {
    setSelectedSegment(segment);
    setShowDetails(true);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  };

  const getRiverPath = (segments: TimeRiverSegment[]) => {
    if (segments.length === 0) return '';

    const centerY = RIVER_HEIGHT / 2;
    let path = `M 0 ${centerY}`;
    
    segments.forEach((segment, index) => {
      const x = index * SEGMENT_WIDTH + SEGMENT_WIDTH / 2;
      const width = (segment.emotionalRangeScore / 10) * 60 + 20; // River width based on emotional range
      const y = centerY + (segment.flowRate - 5) * 10; // River position based on flow rate
      
      if (index === 0) {
        path += ` L ${x} ${y}`;
      } else {
        // Create smooth curve
        const prevX = (index - 1) * SEGMENT_WIDTH + SEGMENT_WIDTH / 2;
        const prevY = centerY + (segments[index - 1].flowRate - 5) * 10;
        const controlX1 = prevX + (x - prevX) * 0.5;
        const controlX2 = x - (x - prevX) * 0.5;
        
        path += ` C ${controlX1} ${prevY} ${controlX2} ${y} ${x} ${y}`;
      }
    });
    
    return path;
  };

  const getRiverWidth = (segment: TimeRiverSegment) => {
    return (segment.emotionalRangeScore / 10) * 60 + 20;
  };

  const getFlowParticles = () => {
    if (!riverData?.segments) return [];
    
    const particles: Array<{
      id: string;
      x: number;
      y: number;
      opacity: number;
    }> = [];
    
    riverData.segments.forEach((segment, index) => {
      const x = index * SEGMENT_WIDTH + SEGMENT_WIDTH / 2;
      const y = RIVER_HEIGHT / 2 + (segment.flowRate - 5) * 10;
      
      // Add multiple particles per segment based on flow rate
      const particleCount = Math.floor(segment.flowRate / 2) + 1;
      for (let i = 0; i < particleCount; i++) {
        particles.push({
          id: `${index}_${i}`,
          x: x + (i * 20) - (particleCount * 10),
          y: y + (Math.sin(i) * 10),
          opacity: 0.6 - (i * 0.1),
        });
      }
    });
    
    return particles;
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Animatable.View animation="pulse" iterationCount="infinite">
            <Text style={styles.loadingEmoji}>🌊</Text>
          </Animatable.View>
          <Text style={styles.loadingText}>Flowing your journey...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!riverData || riverData.segments.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color="#3399ff" />
          </TouchableOpacity>
          <Text style={styles.title}>Time River</Text>
        </View>
        
        <View style={styles.emptyState}>
          <Text style={styles.emptyEmoji}>🌊</Text>
          <Text style={styles.emptyTitle}>Your river awaits</Text>
          <Text style={styles.emptySubtitle}>
            Start your emotional journey with your first check-in to see your Time River flow
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#3399ff" />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.title}>Time River</Text>
          <Text style={styles.subtitle}>Your emotional journey flows forward</Text>
        </View>
        <View style={styles.headerActions}>
          <HelpButton
            content={getHelpContent('time_river')?.content || 'Get help with Time River'}
            size={20}
            style={styles.helpButton}
          />
          <TouchableOpacity 
            style={styles.zoomButton}
            onPress={() => {
              const levels: ('week' | 'month' | 'year')[] = ['week', 'month', 'year'];
              const currentIndex = levels.indexOf(zoomLevel);
              const nextIndex = (currentIndex + 1) % levels.length;
              setZoomLevel(levels[nextIndex]);
            }}
          >
            <Ionicons name="resize" size={20} color="#3399ff" />
          </TouchableOpacity>
        </View>
      </View>

      {/* River Visualization */}
      <View style={styles.riverContainer}>
        <ScrollView
          ref={scrollViewRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.riverScrollContent}
          onScrollEndDrag={() => {
            // Auto-scroll to current position
            setTimeout(() => {
              scrollViewRef.current?.scrollToEnd({ animated: true });
            }, 1000);
          }}
        >
          <Svg width={riverData.segments.length * SEGMENT_WIDTH} height={RIVER_HEIGHT}>
            <Defs>
              <LinearGradient id="riverGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <Stop offset="0%" stopColor="#87CEEB" stopOpacity="0.8" />
                <Stop offset="50%" stopColor="#4ECDC4" stopOpacity="0.9" />
                <Stop offset="100%" stopColor="#87CEEB" stopOpacity="0.8" />
              </LinearGradient>
            </Defs>
            
            {/* River Path */}
            <Path
              d={getRiverPath(riverData.segments)}
              stroke="url(#riverGradient)"
              strokeWidth={40}
              fill="none"
              strokeLinecap="round"
            />
            
            {/* Flow Particles */}
            {getFlowParticles().map((particle) => (
              <Circle
                key={particle.id}
                cx={particle.x}
                cy={particle.y}
                r="2"
                fill="#fff"
                opacity={particle.opacity}
              />
            ))}
            
            {/* River Segments */}
            {riverData.segments.map((segment, index) => (
              <G key={segment.id}>
                {/* Segment Background */}
                <Circle
                  cx={index * SEGMENT_WIDTH + SEGMENT_WIDTH / 2}
                  cy={RIVER_HEIGHT / 2 + (segment.flowRate - 5) * 10}
                  r={getRiverWidth(segment) / 2}
                  fill={segment.moodColor}
                  opacity="0.3"
                />
                
                {/* Segment Center */}
                <Circle
                  cx={index * SEGMENT_WIDTH + SEGMENT_WIDTH / 2}
                  cy={RIVER_HEIGHT / 2 + (segment.flowRate - 5) * 10}
                  r="8"
                  fill={segment.moodColor}
                  opacity="0.8"
                />
                
                {/* Tributaries */}
                {segment.tributaries.length > 0 && (
                  <Circle
                    cx={index * SEGMENT_WIDTH + SEGMENT_WIDTH / 2 - 15}
                    cy={RIVER_HEIGHT / 2 + (segment.flowRate - 5) * 10 - 15}
                    r="4"
                    fill="#4ECDC4"
                    opacity="0.7"
                  />
                )}
                
                {/* Pools */}
                {segment.pools.length > 0 && (
                  <Circle
                    cx={index * SEGMENT_WIDTH + SEGMENT_WIDTH / 2 + 15}
                    cy={RIVER_HEIGHT / 2 + (segment.flowRate - 5) * 10 + 15}
                    r="6"
                    fill="#87CEEB"
                    opacity="0.6"
                  />
                )}
                
                {/* Rapids */}
                {segment.rapids.length > 0 && (
                  <Circle
                    cx={index * SEGMENT_WIDTH + SEGMENT_WIDTH / 2}
                    cy={RIVER_HEIGHT / 2 + (segment.flowRate - 5) * 10 - 20}
                    r="3"
                    fill="#FF6B6B"
                    opacity="0.8"
                  />
                )}
              </G>
            ))}
            
            {/* Current Position Leaf */}
            <G>
              <Circle
                cx={riverData.segments.length * SEGMENT_WIDTH - 20}
                cy={RIVER_HEIGHT / 2 + (riverData.segments[riverData.segments.length - 1]?.flowRate - 5) * 10}
                r="12"
                fill="#4CAF50"
                opacity="0.3"
              />
              <SvgText
                x={riverData.segments.length * SEGMENT_WIDTH - 20}
                y={RIVER_HEIGHT / 2 + (riverData.segments[riverData.segments.length - 1]?.flowRate - 5) * 10 + 5}
                fontSize="16"
                textAnchor="middle"
                fill="#4CAF50"
              >
                🍃
              </SvgText>
            </G>
          </Svg>
        </ScrollView>
      </View>

      {/* River Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{Math.round(riverData.totalDistance)}</Text>
          <Text style={styles.statLabel}>Emotional Miles</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{Math.round(riverData.riverWidth)}%</Text>
          <Text style={styles.statLabel}>River Width</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{Math.round(riverData.flowSpeed)}%</Text>
          <Text style={styles.statLabel}>Flow Speed</Text>
        </View>
      </View>

      {/* Growth Insights */}
      {riverData.growthObserved.length > 0 && (
        <View style={styles.insightsContainer}>
          <Text style={styles.insightsTitle}>Growth Observed</Text>
          {riverData.growthObserved.map((insight, index) => (
            <View key={index} style={styles.insightItem}>
              <Ionicons name="trending-up" size={16} color="#4CAF50" />
              <Text style={styles.insightText}>{insight}</Text>
            </View>
          ))}
        </View>
      )}

      {/* River Insights */}
      {riverData.insights.length > 0 && (
        <View style={styles.insightsContainer}>
          <Text style={styles.insightsTitle}>River Wisdom</Text>
          {riverData.insights.map((insight, index) => (
            <View key={index} style={styles.insightItem}>
              <Ionicons name="water" size={16} color="#3399ff" />
              <Text style={styles.insightText}>{insight}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Segment Details Modal */}
      {showDetails && selectedSegment && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>River Segment</Text>
              <TouchableOpacity onPress={() => setShowDetails(false)}>
                <Ionicons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>
            
            <View style={styles.segmentDetails}>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Period:</Text>
                <Text style={styles.detailValue}>
                  {formatDate(selectedSegment.startDate)} - {formatDate(selectedSegment.endDate)}
                </Text>
              </View>
              
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Dominant Mood:</Text>
                <Text style={styles.detailValue}>{selectedSegment.dominantMood}</Text>
              </View>
              
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Emotional Range:</Text>
                <Text style={styles.detailValue}>{selectedSegment.emotionalRangeScore}/10</Text>
              </View>
              
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Flow Rate:</Text>
                <Text style={styles.detailValue}>{selectedSegment.flowRate}/10</Text>
              </View>
              
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Depth Score:</Text>
                <Text style={styles.detailValue}>{selectedSegment.depthScore}/10</Text>
              </View>
              
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Check-ins:</Text>
                <Text style={styles.detailValue}>{selectedSegment.checkinCount}</Text>
              </View>
            </View>
            
            {selectedSegment.keyEvents.length > 0 && (
              <View style={styles.eventsContainer}>
                <Text style={styles.eventsTitle}>Key Events</Text>
                {selectedSegment.keyEvents.map((event, index) => (
                  <Text key={index} style={styles.eventItem}>• {event}</Text>
                ))}
              </View>
            )}
            
            {selectedSegment.tributaries.length > 0 && (
              <View style={styles.eventsContainer}>
                <Text style={styles.eventsTitle}>Tributaries (Insights)</Text>
                {selectedSegment.tributaries.map((tributary, index) => (
                  <Text key={index} style={styles.eventItem}>• {tributary}</Text>
                ))}
              </View>
            )}
            
            {selectedSegment.pools.length > 0 && (
              <View style={styles.eventsContainer}>
                <Text style={styles.eventsTitle}>Calm Pools</Text>
                {selectedSegment.pools.map((pool, index) => (
                  <Text key={index} style={styles.eventItem}>• {pool}</Text>
                ))}
              </View>
            )}
            
            {selectedSegment.rapids.length > 0 && (
              <View style={styles.eventsContainer}>
                <Text style={styles.eventsTitle}>Rapids (Intense Periods)</Text>
                {selectedSegment.rapids.map((rapid, index) => (
                  <Text key={index} style={styles.eventItem}>• {rapid}</Text>
                ))}
              </View>
            )}
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingEmoji: {
    fontSize: 48,
    marginBottom: 16,
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  backButton: {
    marginRight: 16,
    padding: 8,
  },
  headerContent: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  zoomButton: {
    padding: 8,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  helpButton: {
    marginRight: 4,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyEmoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
  },
  riverContainer: {
    height: RIVER_HEIGHT + 40,
    backgroundColor: '#fff',
    marginVertical: 20,
  },
  riverScrollContent: {
    paddingHorizontal: 20,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  statCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    minWidth: 80,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#3399ff',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  insightsContainer: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginBottom: 16,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  insightsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  insightItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  insightText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
    flex: 1,
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    margin: 20,
    maxHeight: '80%',
    width: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  segmentDetails: {
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  detailLabel: {
    fontSize: 14,
    color: '#666',
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
  },
  eventsContainer: {
    marginBottom: 16,
  },
  eventsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  eventItem: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
    marginLeft: 8,
  },
}); 