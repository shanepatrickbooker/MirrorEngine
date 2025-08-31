import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Alert,
  SafeAreaView,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Svg, { Path, Defs, LinearGradient, Stop, Circle, Text as SvgText } from 'react-native-svg';
import { useNavigation } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import * as Animatable from 'react-native-animatable';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

interface EnergyDataPoint {
  date: string;
  energyScore: number;
  mood: string;
  moodColor: string;
  checkins: number;
  reflectionLength: number;
  timeOfDay: string;
  dailyCheckins?: any[]; // Add daily check-ins data
}

interface EnergyTopologyScreenProps {
  route?: {
    params?: {
      selectedDate?: string;
    };
  };
}

export default function EnergyTopologyScreen({ route }: EnergyTopologyScreenProps) {
  const navigation = useNavigation();
  const [energyData, setEnergyData] = useState<EnergyDataPoint[]>([]);
  const [selectedPoint, setSelectedPoint] = useState<EnergyDataPoint | null>(null);
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'year'>('month');
  const [isLoading, setIsLoading] = useState(true);

  // Redesigned energy scoring system - more meaningful and intuitive
  const moodEnergyMap: { [key: string]: number } = {
    // High Energy (7-10): Peak performance and positive states
    excited: 9.5,    // Very high energy, enthusiasm
    happy: 8.5,      // High energy, positive mood
    grateful: 8.0,   // High energy, contentment
    
    // Moderate Energy (4-6.9): Balanced, functional states
    calm: 6.5,       // Moderate energy, peaceful
    content: 6.0,    // Moderate energy, satisfied
    neutral: 5.0,    // Baseline energy, normal functioning
    
    // Low Energy (1-3.9): Challenging or depleted states
    tired: 3.5,      // Low energy, needs rest
    sad: 3.0,        // Low energy, emotional depletion
    anxious: 2.5,    // Low energy, mental drain
    stressed: 2.0,   // Very low energy, overwhelmed
    angry: 1.5,      // Very low energy, emotional drain
    overwhelmed: 1.0 // Extremely low energy, burnout
  };

  // Enhanced color mapping with better visual hierarchy
  const moodColorMap: { [key: string]: string } = {
    // High Energy - Warm, vibrant colors
    excited: '#FF6B6B',    // Bright coral
    happy: '#4ECDC4',      // Bright teal
    grateful: '#45B7D1',   // Bright blue
    
    // Moderate Energy - Balanced, calming colors
    calm: '#96CEB4',       // Soft green
    content: '#FFEAA7',    // Soft yellow
    neutral: '#DDA0DD',    // Soft purple
    
    // Low Energy - Cool, muted colors
    tired: '#A8E6CF',      // Muted green
    sad: '#6C5CE7',        // Deep purple
    anxious: '#FF8B94',    // Muted red
    stressed: '#FDCB6E',   // Muted orange
    angry: '#E17055',      // Muted red-orange
    overwhelmed: '#B2BEC3' // Muted gray
  };

  useEffect(() => {
    loadEnergyData();
  }, [timeRange]);

  const loadEnergyData = async () => {
    try {
      setIsLoading(true);
      
      // Get check-ins from AsyncStorage
      const checkinsRaw = await AsyncStorage.getItem('checkins');
      if (!checkinsRaw) {
        setEnergyData([]);
        setIsLoading(false);
        return;
      }

      const checkins = JSON.parse(checkinsRaw);
      
      // If we have less than 2 check-ins, show a message or adjust the view
      if (checkins.length < 2) {
        setEnergyData([]);
        setIsLoading(false);
        return;
      }
      
      // Calculate date range based on timeRange and available data
      const now = new Date();
      let daysToLookBack = timeRange === 'week' ? 7 : timeRange === 'month' ? 30 : 365;
      
      // For new users with limited data, adjust the time range
      if (checkins.length < 7) {
        // If less than 7 entries, show all available days plus some padding
        const firstCheckinDate = new Date(Math.min(...checkins.map((c: any) => new Date(c.date).getTime())));
        const lastCheckinDate = new Date(Math.max(...checkins.map((c: any) => new Date(c.date).getTime())));
        const daysBetween = Math.ceil((lastCheckinDate.getTime() - firstCheckinDate.getTime()) / (1000 * 60 * 60 * 24));
        daysToLookBack = Math.max(daysBetween + 2, 3); // At least 3 days, plus 2 days padding
      }
      
      const startDate = new Date(now.getTime() - (daysToLookBack * 24 * 60 * 60 * 1000));
      
      // Group check-ins by date
      const dailyData: { [key: string]: any[] } = {};
      
      checkins.forEach((checkin: any) => {
        const checkinDate = new Date(checkin.date);
        if (checkinDate >= startDate) {
          const dateKey = checkinDate.toISOString().split('T')[0];
          if (!dailyData[dateKey]) {
            dailyData[dateKey] = [];
          }
          dailyData[dateKey].push(checkin);
        }
      });

      // Calculate energy data for each day
      const energyDataPoints: EnergyDataPoint[] = [];
      
      for (let i = 0; i < daysToLookBack; i++) {
        const date = new Date(now.getTime() - (i * 24 * 60 * 60 * 1000));
        const dateKey = date.toISOString().split('T')[0];
        const dayCheckins = dailyData[dateKey] || [];
        
        if (dayCheckins.length > 0) {
          // Enhanced energy calculation with multiple factors
          const moodScores = dayCheckins.map((c: any) => moodEnergyMap[c.mood] || 5);
          const avgMoodScore = moodScores.reduce((a: number, b: number) => a + b, 0) / moodScores.length;
          
          // Check-in frequency bonus (more check-ins = higher engagement)
          const checkinFrequency = Math.min(dayCheckins.length / 2, 1); // Normalize to 0-1
          const frequencyBonus = checkinFrequency * 0.5; // Up to 0.5 bonus
          
          // Reflection depth bonus (longer reflections = more engagement)
          const reflectionLength = dayCheckins.reduce((total: number, c: any) => {
            return total + (c.reflection?.length || 0);
          }, 0) / Math.max(dayCheckins.length, 1);
          const reflectionBonus = Math.min(reflectionLength / 200, 0.3); // Up to 0.3 bonus
          
          // Time of day bonus (morning check-ins get bonus, evening gets small bonus)
          const timeBonus = dayCheckins.some((c: any) => {
            const hour = new Date(c.date).getHours();
            return hour >= 6 && hour <= 10; // Morning check-ins
          }) ? 0.4 : dayCheckins.some((c: any) => {
            const hour = new Date(c.date).getHours();
            return hour >= 18 && hour <= 22; // Evening check-ins
          }) ? 0.2 : 0;
          
          // Calculate final energy score with meaningful weighting
          const energyScore = Math.min(
            (avgMoodScore * 0.6 + frequencyBonus + reflectionBonus + timeBonus),
            10
          );
          
          // Get dominant mood for the day
          const moodCounts: { [key: string]: number } = {};
          dayCheckins.forEach((c: any) => {
            moodCounts[c.mood] = (moodCounts[c.mood] || 0) + 1;
          });
          const dominantMood = Object.keys(moodCounts).reduce((a, b) => 
            moodCounts[a] > moodCounts[b] ? a : b
          );
          
          energyDataPoints.push({
            date: dateKey,
            energyScore: Math.round(energyScore * 10) / 10,
            mood: dominantMood,
            moodColor: moodColorMap[dominantMood] || '#FFEAA7',
            checkins: dayCheckins.length,
            reflectionLength: Math.round(reflectionLength),
            timeOfDay: dayCheckins[0] ? new Date(dayCheckins[0].date).getHours() + ':00' : 'N/A',
            dailyCheckins: dayCheckins, // Store daily check-ins
          });
        } else {
          // No check-ins for this day - show as no data
          energyDataPoints.push({
            date: dateKey,
            energyScore: 0,
            mood: 'neutral',
            moodColor: '#E0E0E0',
            checkins: 0,
            reflectionLength: 0,
            timeOfDay: 'N/A',
            dailyCheckins: [], // Store empty array for days with no check-ins
          });
        }
      }
      
      // Reverse to show past to present (left to right)
      setEnergyData(energyDataPoints.reverse());
    } catch (error) {
      console.error('Error loading energy data:', error);
      Alert.alert('Error', 'Failed to load energy data');
    } finally {
      setIsLoading(false);
    }
  };

  const generateLandscapePath = (data: EnergyDataPoint[]) => {
    if (data.length === 0) return '';
    
    const width = screenWidth - 40;
    const height = 200;
    const padding = 20;
    const usableWidth = width - (padding * 2);
    const usableHeight = height - (padding * 2);
    
    const stepX = usableWidth / (data.length - 1);
    const maxEnergy = Math.max(...data.map(d => d.energyScore));
    const minEnergy = Math.min(...data.map(d => d.energyScore));
    const energyRange = maxEnergy - minEnergy || 1;
    
    // Create a smoother, more natural landscape curve
    let path = `M ${padding} ${height - padding - ((data[0].energyScore - minEnergy) / energyRange) * usableHeight}`;
    
    if (data.length === 1) {
      // Single point - create a beautiful mountain peak
      const x = padding + (usableWidth / 2);
      const y = height - padding - ((data[0].energyScore - minEnergy) / energyRange) * usableHeight;
      path = `M ${padding} ${height - padding} Q ${x} ${y} ${width - padding} ${height - padding}`;
    } else if (data.length === 2) {
      // Two points - create a smooth hill
      const x1 = padding + stepX;
      const y1 = height - padding - ((data[1].energyScore - minEnergy) / energyRange) * usableHeight;
      path += ` Q ${x1} ${y1} ${width - padding} ${height - padding - ((data[1].energyScore - minEnergy) / energyRange) * usableHeight}`;
    } else {
      // Multiple points - create smooth curves between points for more natural landscape
      for (let i = 1; i < data.length; i++) {
        const x = padding + (i * stepX);
        const y = height - padding - ((data[i].energyScore - minEnergy) / energyRange) * usableHeight;
        
        if (i === 1) {
          // First curve - smooth transition from start
          const controlX = padding + (stepX * 0.5);
          const startY = height - padding - ((data[0].energyScore - minEnergy) / energyRange) * usableHeight;
          const controlY = (startY + y) / 2;
          path += ` Q ${controlX} ${controlY} ${x} ${y}`;
        } else if (i === data.length - 1) {
          // Last curve - smooth transition to end
          const prevY = height - padding - ((data[i-1].energyScore - minEnergy) / energyRange) * usableHeight;
          const controlX = padding + (stepX * (i - 0.5));
          const controlY = (prevY + y) / 2;
          path += ` Q ${controlX} ${controlY} ${x} ${y}`;
        } else {
          // Middle curves - smooth transitions
          const prevY = height - padding - ((data[i-1].energyScore - minEnergy) / energyRange) * usableHeight;
          const controlX = padding + (stepX * (i - 0.5));
          const controlY = (prevY + y) / 2;
          path += ` Q ${controlX} ${controlY} ${x} ${y}`;
        }
      }
    }
    
    return path;
  };

  const generateFillPath = (data: EnergyDataPoint[]) => {
    const landscapePath = generateLandscapePath(data);
    if (!landscapePath) return '';
    
    const width = screenWidth - 40;
    const height = 200;
    const padding = 20;
    
    // Close the path to create a fill area
    return landscapePath + ` L ${width - padding} ${height - padding} L ${padding} ${height - padding} Z`;
  };

  // Generate a shadow path for 3D effect
  const generateShadowPath = (data: EnergyDataPoint[]) => {
    if (data.length === 0) return '';
    
    const width = screenWidth - 40;
    const height = 200;
    const padding = 20;
    const usableWidth = width - (padding * 2);
    const usableHeight = height - (padding * 2);
    
    const stepX = usableWidth / (data.length - 1);
    const maxEnergy = Math.max(...data.map(d => d.energyScore));
    const minEnergy = Math.min(...data.map(d => d.energyScore));
    const energyRange = maxEnergy - minEnergy || 1;
    
    // Create shadow by offsetting the landscape path
    let shadowPath = `M ${padding + 3} ${height - padding - ((data[0].energyScore - minEnergy) / energyRange) * usableHeight + 3}`;
    
    for (let i = 1; i < data.length; i++) {
      const x = padding + (i * stepX) + 3;
      const y = height - padding - ((data[i].energyScore - minEnergy) / energyRange) * usableHeight + 3;
      shadowPath += ` L ${x} ${y}`;
    }
    
    shadowPath += ` L ${width - padding + 3} ${height - padding + 3} L ${padding + 3} ${height - padding + 3} Z`;
    
    return shadowPath;
  };

  const handlePointPress = (point: EnergyDataPoint) => {
    setSelectedPoint(point);
  };

  const getEnergyLevel = (score: number) => {
    if (score >= 8) return 'Peak Energy';
    if (score >= 6) return 'High Energy';
    if (score >= 4) return 'Moderate Energy';
    if (score >= 2) return 'Low Energy';
    return 'No Data';
  };

  const getEnergyEmoji = (score: number) => {
    if (score >= 8) return '⚡';
    if (score >= 6) return '🔥';
    if (score >= 4) return '💪';
    if (score >= 2) return '😴';
    return '📊';
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.title}>Energy Topology</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Animatable.View animation="fadeIn" duration={1000} style={styles.landscapeContainer}>
          <Text style={styles.subtitle}>Your Energy Landscape</Text>
          
          {/* Show message for insufficient data */}
          {energyData.length === 0 && !isLoading && (
            <Animatable.View animation="fadeIn" style={styles.noDataContainer}>
              <Text style={styles.noDataEmoji}>🏔️</Text>
              <Text style={styles.noDataTitle}>Your Energy Landscape Awaits</Text>
              <Text style={styles.noDataMessage}>
                Complete at least 2 check-ins to see your energy patterns visualized as a beautiful landscape.
              </Text>
              <Text style={styles.noDataSubtitle}>
                Each peak represents high energy days, valleys show low energy periods, and colors reflect your moods.
              </Text>
            </Animatable.View>
          )}
          
          {/* Show content only if we have data */}
          {energyData.length > 0 && (
            <>
              {/* Time Range Selector */}
              <View style={styles.timeRangeContainer}>
                {(['week', 'month', 'year'] as const).map((range) => (
                  <TouchableOpacity
                    key={range}
                    style={[styles.timeRangeButton, timeRange === range && styles.timeRangeButtonActive]}
                    onPress={() => setTimeRange(range)}
                  >
                    <Text style={[styles.timeRangeText, timeRange === range && styles.timeRangeTextActive]}>
                      {range.charAt(0).toUpperCase() + range.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Enhanced 3D Energy Landscape Visualization */}
              <View style={styles.landscapeWrapper}>
                <Svg width={screenWidth - 40} height={200} style={styles.landscape}>
                  <Defs>
                    {/* Enhanced gradient for more beautiful 3D effect */}
                    <LinearGradient id="landscapeGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                      <Stop offset="0%" stopColor="#4facfe" stopOpacity={0.9} />
                      <Stop offset="30%" stopColor="#00f2fe" stopOpacity={0.7} />
                      <Stop offset="60%" stopColor="#667eea" stopOpacity={0.6} />
                      <Stop offset="100%" stopColor="#764ba2" stopOpacity={0.4} />
                    </LinearGradient>
                    
                    {/* Shadow gradient */}
                    <LinearGradient id="shadowGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                      <Stop offset="0%" stopColor="#000000" stopOpacity={0.1} />
                      <Stop offset="100%" stopColor="#000000" stopOpacity={0.05} />
                    </LinearGradient>
                    
                    {/* Peak gradient for high energy points */}
                    <LinearGradient id="peakGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                      <Stop offset="0%" stopColor="#ffecd2" stopOpacity={0.8} />
                      <Stop offset="100%" stopColor="#fcb69f" stopOpacity={0.6} />
                    </LinearGradient>
                  </Defs>
                  
                  {/* Shadow for 3D effect */}
                  <Path
                    d={generateShadowPath(energyData)}
                    fill="url(#shadowGradient)"
                    opacity={0.3}
                  />
                  
                  {/* Enhanced landscape fill with better gradient */}
                  <Path
                    d={generateFillPath(energyData)}
                    fill="url(#landscapeGradient)"
                    opacity={0.4}
                  />
                  
                  {/* Enhanced landscape line with gradient stroke */}
                  <Path
                    d={generateLandscapePath(energyData)}
                    stroke="url(#landscapeGradient)"
                    strokeWidth={4}
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  
                  {/* Enhanced data points with 3D effect */}
                  {energyData.map((point, index) => {
                    if (point.energyScore === 0) return null;
                    
                    const width = screenWidth - 40;
                    const height = 200;
                    const padding = 20;
                    const usableWidth = width - (padding * 2);
                    const usableHeight = height - (padding * 2);
                    const stepX = usableWidth / (energyData.length - 1);
                    const maxEnergy = Math.max(...energyData.map(d => d.energyScore));
                    const minEnergy = Math.min(...energyData.map(d => d.energyScore));
                    const energyRange = maxEnergy - minEnergy || 1;
                    
                    const x = padding + (index * stepX);
                    const y = height - padding - ((point.energyScore - minEnergy) / energyRange) * usableHeight;
                    
                    // Enhanced point size based on energy level
                    const pointSize = point.energyScore >= 8 ? 8 : point.energyScore >= 6 ? 7 : 6;
                    
                    return (
                      <Circle
                        key={index}
                        cx={x}
                        cy={y}
                        r={pointSize}
                        fill={point.energyScore >= 8 ? "url(#peakGradient)" : point.moodColor}
                        stroke="#fff"
                        strokeWidth={2}
                        onPress={() => handlePointPress(point)}
                      />
                    );
                  })}
                </Svg>
              </View>

              {/* Energy Levels Legend */}
              <Animatable.View animation="fadeInUp" delay={600} style={styles.legendCard}>
                <Text style={styles.legendTitle}>Energy Levels</Text>
                <View style={styles.legendGrid}>
                  <View style={styles.legendItem}>
                    <View style={[styles.legendColor, { backgroundColor: '#FF6B6B' }]} />
                    <Text style={styles.legendText}>Peak Energy</Text>
                    <Text style={styles.legendScore}>8-10</Text>
                    <Text style={styles.legendDesc}>High performance, enthusiasm</Text>
                  </View>
                  <View style={styles.legendItem}>
                    <View style={[styles.legendColor, { backgroundColor: '#4ECDC4' }]} />
                    <Text style={styles.legendText}>High Energy</Text>
                    <Text style={styles.legendScore}>6-7.9</Text>
                    <Text style={styles.legendDesc}>Positive, productive</Text>
                  </View>
                  <View style={styles.legendItem}>
                    <View style={[styles.legendColor, { backgroundColor: '#96CEB4' }]} />
                    <Text style={styles.legendText}>Moderate Energy</Text>
                    <Text style={styles.legendScore}>4-5.9</Text>
                    <Text style={styles.legendDesc}>Balanced, functional</Text>
                  </View>
                  <View style={styles.legendItem}>
                    <View style={[styles.legendColor, { backgroundColor: '#6C5CE7' }]} />
                    <Text style={styles.legendText}>Low Energy</Text>
                    <Text style={styles.legendScore}>2-3.9</Text>
                    <Text style={styles.legendDesc}>Challenging, needs support</Text>
                  </View>
                  <View style={styles.legendItem}>
                    <View style={[styles.legendColor, { backgroundColor: '#E0E0E0' }]} />
                    <Text style={styles.legendText}>No Data</Text>
                    <Text style={styles.legendScore}>0-1.9</Text>
                    <Text style={styles.legendDesc}>No check-ins recorded</Text>
                  </View>
                </View>
              </Animatable.View>

              {/* Selected Point Details */}
              {selectedPoint && (
                <Animatable.View animation="slideInUp" style={styles.detailCard}>
                  <View style={styles.detailHeader}>
                    <Text style={styles.detailDate}>
                      {new Date(selectedPoint.date).toLocaleDateString('en-US', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </Text>
                    <TouchableOpacity onPress={() => setSelectedPoint(null)}>
                      <Ionicons name="close" size={20} color="#666" />
                    </TouchableOpacity>
                  </View>
                  
                  <View style={styles.detailContent}>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Energy Level:</Text>
                      <Text style={styles.detailValue}>
                        {getEnergyEmoji(selectedPoint.energyScore)} {getEnergyLevel(selectedPoint.energyScore)}
                      </Text>
                    </View>
                    
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Score:</Text>
                      <Text style={styles.detailValue}>{selectedPoint.energyScore}/10</Text>
                    </View>
                    
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Mood:</Text>
                      <Text style={styles.detailValue}>{selectedPoint.mood}</Text>
                    </View>
                    
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Check-ins:</Text>
                      <Text style={styles.detailValue}>{selectedPoint.checkins}</Text>
                    </View>
                    
                    {selectedPoint.reflectionLength > 0 && (
                      <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Reflection:</Text>
                        <Text style={styles.detailValue}>{selectedPoint.reflectionLength} chars</Text>
                      </View>
                    )}

                    {/* Daily Check-ins for the selected day */}
                    {selectedPoint.dailyCheckins && selectedPoint.dailyCheckins.length > 0 && (
                      <>
                        <View style={styles.dailySummaryRow}>
                          <Text style={styles.dailySummaryLabel}>Daily Summary:</Text>
                          <Text style={styles.dailySummaryValue}>
                            {selectedPoint.dailyCheckins.length} check-in{selectedPoint.dailyCheckins.length !== 1 ? 's' : ''}
                          </Text>
                        </View>
                        
                        <Text style={styles.detailSubtitle}>All check-ins for this day:</Text>
                        
                        {/* Daily Energy Timeline */}
                        {selectedPoint.dailyCheckins && selectedPoint.dailyCheckins.length > 1 && (
                          <View style={styles.dailyTimelineContainer}>
                            <Text style={styles.dailyTimelineTitle}>Energy throughout the day:</Text>
                            <View style={styles.dailyTimeline}>
                              {selectedPoint.dailyCheckins.map((checkin, index) => {
                                const hour = new Date(checkin.date).getHours();
                                const energyScore = moodEnergyMap[checkin.mood] || 5;
                                const timelinePosition = (hour / 24) * 100; // Position based on hour of day
                                
                                return (
                                  <View key={index} style={styles.timelinePoint}>
                                    <View 
                                      style={[
                                        styles.timelineDot, 
                                        { 
                                          backgroundColor: moodColorMap[checkin.mood] || '#FFEAA7',
                                          left: `${timelinePosition}%`,
                                          top: `${100 - (energyScore * 10)}%`
                                        }
                                      ]} 
                                    />
                                    <Text style={styles.timelineTime}>
                                      {hour}:00
                                    </Text>
                                  </View>
                                );
                              })}
                            </View>
                          </View>
                        )}
                        
                        <View style={styles.dailyCheckinsList}>
                          {selectedPoint.dailyCheckins.map((checkin, checkinIndex) => (
                            <View key={checkinIndex} style={styles.dailyCheckinItem}>
                              <View style={styles.dailyCheckinHeader}>
                                <View style={styles.dailyCheckinTimeContainer}>
                                  <Ionicons name="time-outline" size={14} color="#666" />
                                  <Text style={styles.dailyCheckinTime}>
                                    {new Date(checkin.date).toLocaleTimeString('en-US', { 
                                      hour: 'numeric', 
                                      minute: '2-digit',
                                      hour12: true 
                                    })}
                                  </Text>
                                </View>
                                <View style={styles.dailyCheckinMoodContainer}>
                                  <Text style={styles.dailyCheckinMood}>
                                    {checkin.mood}
                                  </Text>
                                  <View style={[styles.dailyCheckinMoodIndicator, { backgroundColor: moodColorMap[checkin.mood] || '#FFEAA7' }]} />
                                </View>
                              </View>
                              {checkin.thoughts && checkin.thoughts.trim() && (
                                <Text style={styles.dailyCheckinThoughts}>
                                  "{checkin.thoughts}"
                                </Text>
                              )}
                              {checkin.entryType === 'voice' && (
                                <View style={styles.dailyCheckinVoiceIndicator}>
                                  <Ionicons name="mic" size={12} color="#3399ff" />
                                  <Text style={styles.dailyCheckinVoiceText}>Voice recording</Text>
                                </View>
                              )}
                              {checkin.photos && checkin.photos.length > 0 && (
                                <View style={styles.dailyCheckinPhotoIndicator}>
                                  <Ionicons name="camera" size={12} color="#4CAF50" />
                                  <Text style={styles.dailyCheckinPhotoText}>{checkin.photos.length} photo{checkin.photos.length !== 1 ? 's' : ''}</Text>
                                </View>
                              )}
                            </View>
                          ))}
                        </View>
                      </>
                    )}
                  </View>
                </Animatable.View>
              )}
            </>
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
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  backButton: {
    padding: 5,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
  },
  placeholder: {
    width: 34,
  },
  content: {
    flex: 1,
  },
  landscapeContainer: {
    padding: 20,
  },
  subtitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
    marginBottom: 20,
  },
  timeRangeContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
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
  timeRangeButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  timeRangeButtonActive: {
    backgroundColor: '#667eea',
  },
  timeRangeText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  timeRangeTextActive: {
    color: '#fff',
  },
  landscapeWrapper: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  landscape: {
    alignSelf: 'center',
  },
  legend: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  legendTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 15,
    textAlign: 'center',
  },
  legendItems: {
    gap: 12,
  },
  legendCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  legendGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    flexWrap: 'wrap',
    gap: 15,
  },
  legendItem: {
    alignItems: 'center',
    width: '30%', // Adjust as needed for grid layout
  },
  legendColor: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginBottom: 8,
  },
  legendText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
    marginBottom: 5,
  },
  legendScore: {
    fontSize: 16,
    fontWeight: '700',
    color: '#667eea',
    marginBottom: 5,
  },
  legendDesc: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  detailCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  detailHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  detailDate: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  detailContent: {
    gap: 12,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  noDataContainer: {
    alignItems: 'center',
    paddingVertical: 50,
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  noDataEmoji: {
    fontSize: 50,
    marginBottom: 10,
  },
  noDataTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 5,
  },
  noDataMessage: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 10,
    paddingHorizontal: 20,
  },
  noDataSubtitle: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  detailSubtitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginTop: 15,
    marginBottom: 10,
  },
  dailyCheckinsList: {
    backgroundColor: '#f0f0f0',
    borderRadius: 12,
    padding: 15,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  dailyCheckinItem: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  dailyCheckinHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  dailyCheckinTimeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dailyCheckinTime: {
    fontSize: 14,
    fontWeight: '500',
    color: '#555',
    marginLeft: 5,
  },
  dailyCheckinMoodContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dailyCheckinMood: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  dailyCheckinMoodIndicator: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginLeft: 8,
  },
  dailyCheckinThoughts: {
    fontSize: 13,
    color: '#666',
    lineHeight: 18,
    marginTop: 5,
  },
  dailyCheckinVoiceIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 5,
  },
  dailyCheckinVoiceText: {
    fontSize: 13,
    color: '#3399ff',
    marginLeft: 5,
  },
  dailyCheckinPhotoIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 5,
  },
  dailyCheckinPhotoText: {
    fontSize: 13,
    color: '#4CAF50',
    marginLeft: 5,
  },
  dailySummaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  dailySummaryLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  dailySummaryValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  dailyTimelineContainer: {
    marginTop: 20,
    marginBottom: 15,
    backgroundColor: '#f0f0f0',
    borderRadius: 12,
    padding: 15,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  dailyTimelineTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
    textAlign: 'center',
  },
  dailyTimeline: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    height: 50,
  },
  timelinePoint: {
    alignItems: 'center',
    position: 'absolute',
  },
  timelineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    position: 'absolute',
  },
  timelineTime: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
  },
}); 