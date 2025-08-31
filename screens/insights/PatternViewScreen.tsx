import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  Dimensions
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Ionicons from 'react-native-vector-icons/Ionicons';
import * as Animatable from 'react-native-animatable';
import { getOnboardingState } from '../../utils/onboardingManager';

const CHECKINS_KEY = 'checkins';
const { width: screenWidth } = Dimensions.get('window');

interface ThemePattern {
  theme: string;
  displayName: string;
  occurrences: Array<{
    date: string;
    mood: string;
    intensity: number;
  }>;
  totalCount: number;
  moodDistribution: { [mood: string]: number };
  timePatterns: {
    morning: number;
    afternoon: number;
    evening: number;
    night: number;
  };
  insights: string[];
}

export default function PatternViewScreen({ navigation }: any) {
  const [loading, setLoading] = useState(true);
  const [themePatterns, setThemePatterns] = useState<ThemePattern[]>([]);
  const [selectedTheme, setSelectedTheme] = useState<string | null>(null);
  const [namedThemes, setNamedThemes] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    loadPatternData();
  }, []);

  const loadPatternData = async () => {
    try {
      const checkinsRaw = await AsyncStorage.getItem(CHECKINS_KEY);
      const checkins = checkinsRaw ? JSON.parse(checkinsRaw) : [];
      
      const onboardingState = await getOnboardingState();
      setNamedThemes(onboardingState.namedThemes || {});
      
      const patterns = analyzeThemePatterns(checkins, onboardingState.namedThemes || {});
      setThemePatterns(patterns);
      
      if (patterns.length > 0) {
        setSelectedTheme(patterns[0].theme);
      }
    } catch (error) {
      console.error('Error loading pattern data:', error);
    } finally {
      setLoading(false);
    }
  };

  const analyzeThemePatterns = (checkins: any[], themes: { [key: string]: string }): ThemePattern[] => {
    const themeMap = new Map<string, ThemePattern>();
    
    // Define theme keywords
    const themeKeywords = {
      work: ['work', 'job', 'boss', 'colleague', 'office', 'career', 'meeting', 'deadline', 'project'],
      relationship: ['partner', 'friend', 'family', 'mother', 'father', 'spouse', 'love', 'relationship'],
      health: ['health', 'sleep', 'tired', 'sick', 'doctor', 'pain', 'energy', 'exercise', 'body'],
      money: ['money', 'bills', 'debt', 'salary', 'financial', 'budget', 'expense', 'income'],
      self: ['myself', 'identity', 'worth', 'confidence', 'growth', 'change', 'fear', 'doubt']
    };
    
    checkins.forEach(checkin => {
      const text = `${checkin.reflection || ''} ${checkin.thoughts || ''}`.toLowerCase();
      const hour = checkin.hour || new Date(checkin.date).getHours();
      
      // Check each theme
      Object.entries(themeKeywords).forEach(([theme, keywords]) => {
        const hasTheme = keywords.some(keyword => text.includes(keyword));
        
        if (hasTheme) {
          if (!themeMap.has(theme)) {
            themeMap.set(theme, {
              theme,
              displayName: themes[theme] || theme.charAt(0).toUpperCase() + theme.slice(1),
              occurrences: [],
              totalCount: 0,
              moodDistribution: {},
              timePatterns: { morning: 0, afternoon: 0, evening: 0, night: 0 },
              insights: []
            });
          }
          
          const pattern = themeMap.get(theme)!;
          
          // Calculate intensity based on keyword frequency
          const intensity = keywords.filter(k => text.includes(k)).length * 20;
          
          pattern.occurrences.push({
            date: checkin.date,
            mood: checkin.mood,
            intensity: Math.min(100, intensity)
          });
          
          pattern.totalCount++;
          pattern.moodDistribution[checkin.mood] = (pattern.moodDistribution[checkin.mood] || 0) + 1;
          
          // Time pattern
          if (hour < 6) pattern.timePatterns.night++;
          else if (hour < 12) pattern.timePatterns.morning++;
          else if (hour < 18) pattern.timePatterns.afternoon++;
          else pattern.timePatterns.evening++;
        }
      });
    });
    
    // Generate insights for each theme
    const patterns = Array.from(themeMap.values());
    
    patterns.forEach(pattern => {
      // Time-based insight
      const timeMax = Math.max(...Object.values(pattern.timePatterns));
      const peakTime = Object.entries(pattern.timePatterns).find(([_, count]) => count === timeMax)?.[0];
      if (peakTime && timeMax > pattern.totalCount * 0.3) {
        pattern.insights.push(`Most often appears in the ${peakTime}`);
      }
      
      // Mood correlation insight
      const moodMax = Math.max(...Object.values(pattern.moodDistribution));
      const dominantMood = Object.entries(pattern.moodDistribution).find(([_, count]) => count === moodMax)?.[0];
      if (dominantMood && moodMax > pattern.totalCount * 0.4) {
        pattern.insights.push(`Often associated with feeling ${dominantMood}`);
      }
      
      // Frequency insight
      if (pattern.totalCount >= 10) {
        pattern.insights.push(`A recurring theme in your reflections`);
      }
      
      // Day pattern insight
      const dayOccurrences = pattern.occurrences.map(o => new Date(o.date).getDay());
      const sundayMonday = dayOccurrences.filter(d => d === 0 || d === 1).length;
      if (sundayMonday > pattern.totalCount * 0.5) {
        pattern.insights.push(`Appears most on Sundays and Mondays`);
      }
    });
    
    return patterns.sort((a, b) => b.totalCount - a.totalCount);
  };

  const getTimeOfDay = (hour: number): string => {
    if (hour < 6) return 'Night';
    if (hour < 12) return 'Morning';
    if (hour < 18) return 'Afternoon';
    return 'Evening';
  };

  const selectedPattern = themePatterns.find(p => p.theme === selectedTheme);

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#3399ff" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.title}>Pattern View</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Theme Selector */}
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.themeSelectorContainer}
        >
          {themePatterns.map(pattern => (
            <TouchableOpacity
              key={pattern.theme}
              style={[
                styles.themeChip,
                selectedTheme === pattern.theme && styles.themeChipActive
              ]}
              onPress={() => setSelectedTheme(pattern.theme)}
            >
              <Text style={[
                styles.themeChipText,
                selectedTheme === pattern.theme && styles.themeChipTextActive
              ]}>
                {pattern.displayName}
              </Text>
              <View style={[
                styles.themeCount,
                selectedTheme === pattern.theme && styles.themeCountActive
              ]}>
                <Text style={[
                  styles.themeCountText,
                  selectedTheme === pattern.theme && styles.themeCountTextActive
                ]}>
                  {pattern.totalCount}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {selectedPattern && (
          <>
            {/* Insights */}
            {selectedPattern.insights.length > 0 && (
              <Animatable.View animation="fadeIn" style={styles.insightsCard}>
                <Ionicons name="bulb-outline" size={20} color="#ff9800" />
                {selectedPattern.insights.map((insight, index) => (
                  <Text key={index} style={styles.insightText}>• {insight}</Text>
                ))}
              </Animatable.View>
            )}

            {/* Timeline */}
            <Animatable.View animation="fadeInUp" delay={200} style={styles.timelineCard}>
              <Text style={styles.sectionTitle}>Timeline</Text>
              <View style={styles.timeline}>
                {selectedPattern.occurrences.slice(-10).map((occurrence, index) => {
                  const date = new Date(occurrence.date);
                  const isLast = index === selectedPattern.occurrences.slice(-10).length - 1;
                  
                  return (
                    <View key={occurrence.date} style={styles.timelineItem}>
                      <View style={styles.timelineLine}>
                        <View style={[styles.timelineDot, { 
                          backgroundColor: getMoodColor(occurrence.mood),
                          opacity: occurrence.intensity / 100
                        }]} />
                        {!isLast && <View style={styles.timelineConnector} />}
                      </View>
                      <View style={styles.timelineContent}>
                        <Text style={styles.timelineDate}>
                          {date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </Text>
                        <Text style={styles.timelineTime}>
                          {getTimeOfDay(date.getHours())}
                        </Text>
                        <Text style={styles.timelineMood}>{occurrence.mood}</Text>
                      </View>
                    </View>
                  );
                })}
              </View>
            </Animatable.View>

            {/* Mood Distribution */}
            <Animatable.View animation="fadeInUp" delay={300} style={styles.distributionCard}>
              <Text style={styles.sectionTitle}>Emotional Context</Text>
              <View style={styles.moodBars}>
                {Object.entries(selectedPattern.moodDistribution)
                  .sort((a, b) => b[1] - a[1])
                  .slice(0, 5)
                  .map(([mood, count]) => {
                    const percentage = (count / selectedPattern.totalCount) * 100;
                    return (
                      <View key={mood} style={styles.moodBar}>
                        <Text style={styles.moodBarLabel}>{mood}</Text>
                        <View style={styles.moodBarContainer}>
                          <View 
                            style={[
                              styles.moodBarFill,
                              { 
                                width: `${percentage}%`,
                                backgroundColor: getMoodColor(mood)
                              }
                            ]} 
                          />
                        </View>
                        <Text style={styles.moodBarCount}>{count}</Text>
                      </View>
                    );
                  })}
              </View>
            </Animatable.View>

            {/* Time Patterns */}
            <Animatable.View animation="fadeInUp" delay={400} style={styles.timePatternCard}>
              <Text style={styles.sectionTitle}>Time Patterns</Text>
              <View style={styles.timeGrid}>
                {Object.entries(selectedPattern.timePatterns).map(([time, count]) => {
                  const percentage = selectedPattern.totalCount > 0 
                    ? Math.round((count / selectedPattern.totalCount) * 100)
                    : 0;
                  
                  return (
                    <View key={time} style={styles.timeBlock}>
                      <Ionicons 
                        name={
                          time === 'morning' ? 'sunny-outline' :
                          time === 'afternoon' ? 'partly-sunny-outline' :
                          time === 'evening' ? 'moon-outline' : 'cloudy-night-outline'
                        }
                        size={24}
                        color="#3399ff"
                      />
                      <Text style={styles.timeBlockLabel}>
                        {time.charAt(0).toUpperCase() + time.slice(1)}
                      </Text>
                      <Text style={styles.timeBlockValue}>{percentage}%</Text>
                    </View>
                  );
                })}
              </View>
            </Animatable.View>
          </>
        )}

        {themePatterns.length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="search-outline" size={48} color="#ccc" />
            <Text style={styles.emptyStateText}>
              No patterns detected yet. Keep reflecting to discover your themes.
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function getMoodColor(mood: string): string {
  const colors: { [key: string]: string } = {
    happy: '#4caf50',
    excited: '#ffc107',
    grateful: '#e91e63',
    calm: '#00bcd4',
    sad: '#9c27b0',
    anxious: '#ff5722',
    angry: '#f44336',
    stressed: '#ff9800',
    tired: '#607d8b',
    overwhelmed: '#795548'
  };
  return colors[mood] || '#999';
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    paddingTop: 12,
    paddingBottom: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  backButton: {
    padding: 4,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
  },
  content: {
    flex: 1,
  },
  themeSelectorContainer: {
    backgroundColor: '#fff',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  themeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 12,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  themeChipActive: {
    backgroundColor: '#e8f4fd',
    borderColor: '#3399ff',
  },
  themeChipText: {
    fontSize: 15,
    color: '#666',
    fontWeight: '500',
  },
  themeChipTextActive: {
    color: '#3399ff',
  },
  themeCount: {
    backgroundColor: '#e0e0e0',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    marginLeft: 8,
  },
  themeCountActive: {
    backgroundColor: '#3399ff',
  },
  themeCountText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '600',
  },
  themeCountTextActive: {
    color: '#fff',
  },
  insightsCard: {
    backgroundColor: '#fff8e1',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    gap: 8,
  },
  insightText: {
    fontSize: 14,
    color: '#f57c00',
    lineHeight: 20,
    flex: 1,
  },
  timelineCard: {
    backgroundColor: '#fff',
    margin: 16,
    marginTop: 0,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  timeline: {
    paddingLeft: 20,
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  timelineLine: {
    width: 40,
    alignItems: 'center',
  },
  timelineDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#3399ff',
  },
  timelineConnector: {
    position: 'absolute',
    top: 12,
    width: 2,
    height: 40,
    backgroundColor: '#e0e0e0',
  },
  timelineContent: {
    flex: 1,
    marginLeft: 12,
  },
  timelineDate: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  timelineTime: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  timelineMood: {
    fontSize: 13,
    color: '#3399ff',
    marginTop: 2,
    fontStyle: 'italic',
  },
  distributionCard: {
    backgroundColor: '#fff',
    margin: 16,
    marginTop: 0,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  moodBars: {
    gap: 12,
  },
  moodBar: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  moodBarLabel: {
    width: 80,
    fontSize: 14,
    color: '#666',
  },
  moodBarContainer: {
    flex: 1,
    height: 20,
    backgroundColor: '#f0f0f0',
    borderRadius: 10,
    overflow: 'hidden',
  },
  moodBarFill: {
    height: '100%',
    borderRadius: 10,
  },
  moodBarCount: {
    width: 30,
    textAlign: 'right',
    fontSize: 14,
    color: '#999',
    marginLeft: 8,
  },
  timePatternCard: {
    backgroundColor: '#fff',
    margin: 16,
    marginTop: 0,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  timeGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  timeBlock: {
    alignItems: 'center',
    gap: 4,
  },
  timeBlockLabel: {
    fontSize: 12,
    color: '#666',
  },
  timeBlockValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
    marginTop: 60,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
    marginTop: 16,
    lineHeight: 24,
  },
});