import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  Modal,
  Dimensions,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import * as Animatable from 'react-native-animatable';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Svg, { Path, Circle, Line, G, Defs, LinearGradient, Stop, Rect } from 'react-native-svg';

const CHECKINS_KEY = 'checkins';

interface Checkin {
  id: string;
  date: string;
  mood: string;
  reflection?: string;
  thoughts?: string;
  partId?: string;
}

interface WeeklySummary {
  weekStart: string;
  weekEnd: string;
  totalCheckins: number;
  moodBreakdown: Record<string, number>;
  dominantMood: string;
  reflectionLength: number;
  commonThemes: string[];
  growthInsights: string[];
  weekNumber: number;
  year: number;
  // Enhanced data
  moodFlow: Array<{date: string, time: string, mood: string, hour: number}>;
  timeOfDayPatterns: Record<string, {morning: number, afternoon: number, evening: number}>;
  keyWords: Array<{word: string, count: number, context: string[]}>;
  bodyPatterns: Array<{zone: string, count: number, sensations: string[]}>;
  partsActivity: Array<{part: string, count: number, contexts: string[]}>;
  actionableInsights: Array<{insight: string, type: 'pattern' | 'suggestion' | 'breakthrough'}>;
  moodCorrelations: Array<{trigger: string, mood: string, frequency: number}>;
}

export default function WeeklySummaryArchiveScreen({ navigation }: any) {
  const [weeklySummaries, setWeeklySummaries] = useState<WeeklySummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSummary, setSelectedSummary] = useState<WeeklySummary | null>(null);
  const [showModal, setShowModal] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadWeeklySummaries();
    }, [])
  );

  const loadWeeklySummaries = async () => {
    setLoading(true);
    try {
      const checkinsRaw = await AsyncStorage.getItem(CHECKINS_KEY);
      const checkins: Checkin[] = checkinsRaw ? JSON.parse(checkinsRaw) : [];
      
      const summaries = generateWeeklySummaries(checkins);
      setWeeklySummaries(summaries);
    } catch (error) {
      console.error('Error loading weekly summaries:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateWeeklySummaries = (checkins: Checkin[]): WeeklySummary[] => {
    if (checkins.length === 0) return [];

    // Group check-ins by week
    const weeklyGroups: Record<string, Checkin[]> = {};
    
    checkins.forEach(checkin => {
      const date = new Date(checkin.date);
      const weekStart = getWeekStart(date);
      const weekKey = weekStart.toISOString().split('T')[0];
      
      if (!weeklyGroups[weekKey]) {
        weeklyGroups[weekKey] = [];
      }
      weeklyGroups[weekKey].push(checkin);
    });

    // Generate summaries for each week
    const summaries: WeeklySummary[] = Object.entries(weeklyGroups)
      .map(([weekKey, weekCheckins]) => {
        const weekStart = new Date(weekKey);
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekEnd.getDate() + 6);
        
        // Calculate mood breakdown
        const moodBreakdown: Record<string, number> = {};
        weekCheckins.forEach(checkin => {
          moodBreakdown[checkin.mood] = (moodBreakdown[checkin.mood] || 0) + 1;
        });

        // Find dominant mood
        const dominantMood = Object.entries(moodBreakdown)
          .sort(([,a], [,b]) => b - a)[0]?.[0] || 'unknown';

        // Calculate average reflection length
        const totalLength = weekCheckins.reduce((sum, checkin) => {
          const text = `${checkin.reflection || ''} ${checkin.thoughts || ''}`;
          return sum + text.length;
        }, 0);
        const reflectionLength = weekCheckins.length > 0 ? Math.round(totalLength / weekCheckins.length) : 0;

        // Extract common themes (simplified)
        const allText = weekCheckins
          .map(c => `${c.reflection || ''} ${c.thoughts || ''}`)
          .join(' ')
          .toLowerCase();
        
        const commonThemes = extractThemes(allText);
        const growthInsights = generateGrowthInsights(weekCheckins, moodBreakdown);

        // Enhanced analytics
        const moodFlow = generateMoodFlow(weekCheckins);
        const timeOfDayPatterns = analyzeTimeOfDayPatterns(weekCheckins);
        const keyWords = extractKeyWords(weekCheckins);
        const bodyPatterns = analyzeBodyPatterns(weekCheckins);
        const partsActivity = analyzePartsActivity(weekCheckins);
        const actionableInsights = generateActionableInsights(weekCheckins, moodBreakdown, keyWords);
        const moodCorrelations = analyzeMoodCorrelations(weekCheckins);

        // Get week number and year
        const weekNumber = getWeekNumber(weekStart);
        const year = weekStart.getFullYear();

        return {
          weekStart: weekStart.toISOString(),
          weekEnd: weekEnd.toISOString(),
          totalCheckins: weekCheckins.length,
          moodBreakdown,
          dominantMood,
          reflectionLength,
          commonThemes,
          growthInsights,
          weekNumber,
          year,
          moodFlow,
          timeOfDayPatterns,
          keyWords,
          bodyPatterns,
          partsActivity,
          actionableInsights,
          moodCorrelations,
        };
      })
      .sort((a, b) => new Date(b.weekStart).getTime() - new Date(a.weekStart).getTime());

    return summaries;
  };

  const getWeekStart = (date: Date): Date => {
    const day = date.getDay();
    const diff = date.getDate() - day + (day === 0 ? -6 : 1); // Adjust when day is Sunday
    return new Date(date.setDate(diff));
  };

  const getWeekNumber = (date: Date): number => {
    const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
    const pastDaysOfYear = (date.getTime() - firstDayOfYear.getTime()) / 86400000;
    return Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
  };

  const extractThemes = (text: string): string[] => {
    const themes = [];
    const words = text.split(/\s+/);
    const wordCount: Record<string, number> = {};
    
    words.forEach(word => {
      const cleanWord = word.replace(/[^\w]/g, '').toLowerCase();
      if (cleanWord.length > 3) {
        wordCount[cleanWord] = (wordCount[cleanWord] || 0) + 1;
      }
    });

    const sortedWords = Object.entries(wordCount)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([word]) => word);

    if (sortedWords.length > 0) {
      themes.push(`Frequent words: ${sortedWords.slice(0, 3).join(', ')}`);
    }

    return themes;
  };

  const generateGrowthInsights = (checkins: Checkin[], moodBreakdown: Record<string, number>): string[] => {
    const insights = [];
    
    // Mood variety insight
    const uniqueMoods = Object.keys(moodBreakdown).length;
    if (uniqueMoods >= 4) {
      insights.push('High emotional variety this week');
    } else if (uniqueMoods <= 2) {
      insights.push('Focused emotional state');
    }

    // Consistency insight
    if (checkins.length >= 5) {
      insights.push('Strong check-in consistency');
    } else if (checkins.length <= 2) {
      insights.push('Light reflection week');
    }

    // Reflection depth insight
    const avgLength = checkins.reduce((sum, c) => {
      const text = `${c.reflection || ''} ${c.thoughts || ''}`;
      return sum + text.length;
    }, 0) / checkins.length;

    if (avgLength > 100) {
      insights.push('Deep reflection patterns');
    } else if (avgLength < 50) {
      insights.push('Concise reflection style');
    }

    return insights;
  };

  // Enhanced analytics functions
  const generateMoodFlow = (checkins: Checkin[]) => {
    return checkins
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .map(checkin => {
        const date = new Date(checkin.date);
        return {
          date: date.toISOString().split('T')[0],
          time: date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          mood: checkin.mood,
          hour: date.getHours(),
        };
      });
  };

  const analyzeTimeOfDayPatterns = (checkins: Checkin[]) => {
    const patterns: Record<string, {morning: number, afternoon: number, evening: number}> = {};
    
    checkins.forEach(checkin => {
      const hour = new Date(checkin.date).getHours();
      const mood = checkin.mood;
      
      if (!patterns[mood]) {
        patterns[mood] = { morning: 0, afternoon: 0, evening: 0 };
      }
      
      if (hour >= 5 && hour < 12) {
        patterns[mood].morning++;
      } else if (hour >= 12 && hour < 17) {
        patterns[mood].afternoon++;
      } else {
        patterns[mood].evening++;
      }
    });
    
    return patterns;
  };

  const extractKeyWords = (checkins: Checkin[]) => {
    const wordCount: Record<string, {count: number, contexts: string[]}> = {};
    
    checkins.forEach(checkin => {
      const text = `${checkin.reflection || ''} ${checkin.thoughts || ''}`.toLowerCase();
      const words = text.split(/\s+/);
      
      words.forEach(word => {
        const cleanWord = word.replace(/[^\w]/g, '');
        if (cleanWord.length > 3 && !['this', 'that', 'with', 'have', 'been', 'they', 'from', 'will', 'your', 'said', 'each', 'which', 'their', 'time', 'would', 'there', 'could', 'other', 'about', 'many', 'then', 'them', 'these', 'some', 'very', 'when', 'were', 'word', 'said', 'each', 'which', 'she', 'will', 'up', 'more', 'out', 'many', 'then', 'them', 'these', 'so', 'some', 'her', 'would', 'make', 'like', 'into', 'him', 'time', 'two', 'has', 'look', 'more', 'go', 'no', 'way', 'could', 'my', 'than', 'first', 'been', 'call', 'who', 'its', 'now', 'find', 'long', 'down', 'day', 'did', 'get', 'come', 'made', 'may', 'part'].includes(cleanWord)) {
          if (!wordCount[cleanWord]) {
            wordCount[cleanWord] = { count: 0, contexts: [] };
          }
          wordCount[cleanWord].count++;
          if (wordCount[cleanWord].contexts.length < 3) {
            const context = text.substring(Math.max(0, text.indexOf(word) - 20), text.indexOf(word) + word.length + 20);
            wordCount[cleanWord].contexts.push(context);
          }
        }
      });
    });
    
    return Object.entries(wordCount)
      .filter(([, data]) => data.count >= 2)
      .sort(([,a], [,b]) => b.count - a.count)
      .slice(0, 10)
      .map(([word, data]) => ({
        word,
        count: data.count,
        context: data.contexts,
      }));
  };

  const analyzeBodyPatterns = (checkins: Checkin[]) => {
    // This would integrate with body map data if available
    // For now, we'll look for body-related words in reflections
    const bodyZones = ['head', 'neck', 'shoulders', 'chest', 'stomach', 'back', 'arms', 'hands', 'legs', 'feet'];
    const bodyPatterns: Record<string, {count: number, sensations: string[]}> = {};
    
    checkins.forEach(checkin => {
      const text = `${checkin.reflection || ''} ${checkin.thoughts || ''}`.toLowerCase();
      
      bodyZones.forEach(zone => {
        if (text.includes(zone)) {
          if (!bodyPatterns[zone]) {
            bodyPatterns[zone] = { count: 0, sensations: [] };
          }
          bodyPatterns[zone].count++;
          
          // Extract sensation words near the body zone
          const sensationWords = ['tension', 'pain', 'tight', 'sore', 'relaxed', 'warm', 'cold', 'tingling', 'numb', 'heavy', 'light'];
          sensationWords.forEach(sensation => {
            if (text.includes(sensation) && !bodyPatterns[zone].sensations.includes(sensation)) {
              bodyPatterns[zone].sensations.push(sensation);
            }
          });
        }
      });
    });
    
    return Object.entries(bodyPatterns)
      .map(([zone, data]) => ({
        zone,
        count: data.count,
        sensations: data.sensations,
      }))
      .sort((a, b) => b.count - a.count);
  };

  const analyzePartsActivity = (checkins: Checkin[]) => {
    const partsKeywords = {
      'Inner Critic': ['critic', 'judge', 'should', 'must', 'failure', 'not good enough', 'stupid', 'lazy'],
      'Protector': ['protect', 'defend', 'guard', 'shield', 'safe', 'danger', 'threat'],
      'Perfectionist': ['perfect', 'perfectly', 'flawless', 'mistake', 'error', 'imperfect'],
      'Pleaser': ['please', 'people-pleaser', 'approval', 'like me', 'disappoint'],
      'Inner Child': ['child', 'play', 'fun', 'innocent', 'curious', 'wonder'],
      'Sage': ['wise', 'wisdom', 'insight', 'understanding', 'clarity'],
      'Warrior': ['fight', 'battle', 'strength', 'courage', 'brave', 'warrior'],
    };
    
    const partsActivity: Record<string, {count: number, contexts: string[]}> = {};
    
    checkins.forEach(checkin => {
      const text = `${checkin.reflection || ''} ${checkin.thoughts || ''}`.toLowerCase();
      
      Object.entries(partsKeywords).forEach(([part, keywords]) => {
        keywords.forEach(keyword => {
          if (text.includes(keyword)) {
            if (!partsActivity[part]) {
              partsActivity[part] = { count: 0, contexts: [] };
            }
            partsActivity[part].count++;
            if (partsActivity[part].contexts.length < 2) {
              const context = text.substring(Math.max(0, text.indexOf(keyword) - 30), text.indexOf(keyword) + keyword.length + 30);
              partsActivity[part].contexts.push(context);
            }
          }
        });
      });
    });
    
    return Object.entries(partsActivity)
      .map(([part, data]) => ({
        part,
        count: data.count,
        contexts: data.contexts,
      }))
      .sort((a, b) => b.count - a.count);
  };

  const generateActionableInsights = (checkins: Checkin[], moodBreakdown: Record<string, number>, keyWords: any[]) => {
    const insights: Array<{insight: string, type: 'pattern' | 'suggestion' | 'breakthrough'}> = [];
    
    // Mood improvement patterns
    const moodFlow = generateMoodFlow(checkins);
    for (let i = 1; i < moodFlow.length; i++) {
      const prevMood = moodFlow[i-1].mood;
      const currentMood = moodFlow[i].mood;
      const positiveMoods = ['happy', 'excited', 'grateful', 'calm'];
      
      if (positiveMoods.includes(currentMood) && !positiveMoods.includes(prevMood)) {
        const checkin = checkins[i];
        const text = `${checkin.reflection || ''} ${checkin.thoughts || ''}`.toLowerCase();
        
        // Look for activities that might have caused improvement
        const activities = ['walk', 'exercise', 'music', 'friend', 'family', 'workout', 'meditation', 'nature', 'reading', 'cooking'];
        activities.forEach(activity => {
          if (text.includes(activity)) {
            insights.push({
              insight: `Your mood improved after mentioning "${activity}" - consider incorporating this more regularly`,
              type: 'pattern'
            });
          }
        });
      }
    }
    
    // Time-based patterns
    const timePatterns = analyzeTimeOfDayPatterns(checkins);
    Object.entries(timePatterns).forEach(([mood, patterns]) => {
      if (patterns.evening > patterns.morning && patterns.evening > patterns.afternoon) {
        insights.push({
          insight: `"${mood}" appears most in the evening - consider what might be causing this pattern`,
          type: 'pattern'
        });
      }
    });
    
    // Word frequency insights
    keyWords.slice(0, 3).forEach(({word, count}) => {
      if (count >= 3) {
        insights.push({
          insight: `You mentioned "${word}" ${count} times this week - this seems to be on your mind`,
          type: 'breakthrough'
        });
      }
    });
    
    // Energy dip suggestions
    const afternoonCheckins = checkins.filter(c => {
      const hour = new Date(c.date).getHours();
      return hour >= 14 && hour <= 16;
    });
    
    if (afternoonCheckins.length > 0) {
      const negativeMoods = ['tired', 'stressed', 'overwhelmed'];
      const negativeCount = afternoonCheckins.filter(c => negativeMoods.includes(c.mood)).length;
      
      if (negativeCount > afternoonCheckins.length * 0.5) {
        insights.push({
          insight: 'Your energy tends to dip in the afternoon - consider scheduling breaks around 3pm',
          type: 'suggestion'
        });
      }
    }
    
    return insights;
  };

  const analyzeMoodCorrelations = (checkins: Checkin[]) => {
    const correlations: Array<{trigger: string, mood: string, frequency: number}> = [];
    
    // Look for common triggers in reflections
    const triggers = ['work', 'meeting', 'deadline', 'family', 'friend', 'exercise', 'sleep', 'food', 'weather', 'social'];
    
    triggers.forEach(trigger => {
      const triggerCheckins = checkins.filter(c => {
        const text = `${c.reflection || ''} ${c.thoughts || ''}`.toLowerCase();
        return text.includes(trigger);
      });
      
      if (triggerCheckins.length > 0) {
        const moodCounts: Record<string, number> = {};
        triggerCheckins.forEach(c => {
          moodCounts[c.mood] = (moodCounts[c.mood] || 0) + 1;
        });
        
        const dominantMood = Object.entries(moodCounts)
          .sort(([,a], [,b]) => b - a)[0];
        
        if (dominantMood) {
          correlations.push({
            trigger,
            mood: dominantMood[0],
            frequency: dominantMood[1],
          });
        }
      }
    });
    
    return correlations.sort((a, b) => b.frequency - a.frequency);
  };

  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  };

  const formatWeekRange = (weekStart: string, weekEnd: string) => {
    const start = new Date(weekStart);
    const end = new Date(weekEnd);
    return `${start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${end.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
  };

  const getMoodEmoji = (mood: string) => {
    const emojis: Record<string, string> = {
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
    return emojis[mood] || '😐';
  };

  const getMoodScore = (mood: string) => {
    const scores: Record<string, number> = {
      happy: 9,
      excited: 10,
      grateful: 8,
      calm: 7,
      sad: 2,
      angry: 1,
      stressed: 3,
      anxious: 2,
      tired: 4,
      overwhelmed: 1,
    };
    return scores[mood] || 5;
  };

  const getMoodColor = (mood: string) => {
    const colors: Record<string, string> = {
      happy: '#4CAF50',
      excited: '#FF9800',
      grateful: '#9C27B0',
      calm: '#2196F3',
      sad: '#607D8B',
      angry: '#F44336',
      stressed: '#FF5722',
      anxious: '#795548',
      tired: '#9E9E9E',
      overwhelmed: '#E91E63',
    };
    return colors[mood] || '#666';
  };

  // Mood Journey Line Chart Component
  const MoodJourneyChart = ({ moodFlow }: { moodFlow: Array<{date: string, time: string, mood: string, hour: number}> }) => {
    if (moodFlow.length < 2) return null;

    const width = Dimensions.get('window').width - 48;
    const height = 200;
    const padding = 40;
    const chartWidth = width - (padding * 2);
    const chartHeight = height - (padding * 2);

    const points = moodFlow.map((flow, index) => {
      const x = padding + (index / (moodFlow.length - 1)) * chartWidth;
      const score = getMoodScore(flow.mood);
      const y = padding + chartHeight - (score / 10) * chartHeight;
      return { x, y, mood: flow.mood, time: flow.time, date: flow.date };
    });

    const pathData = points.map((point, index) => {
      if (index === 0) return `M ${point.x} ${point.y}`;
      return `L ${point.x} ${point.y}`;
    }).join(' ');

    return (
      <View style={styles.chartContainer}>
        <Svg width={width} height={height}>
          <Defs>
            <LinearGradient id="moodGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <Stop offset="0%" stopColor="#4CAF50" stopOpacity={0.3} />
              <Stop offset="100%" stopColor="#2196F3" stopOpacity={0.1} />
            </LinearGradient>
          </Defs>
          
          {/* Grid lines */}
          {[0, 2, 4, 6, 8, 10].map(score => {
            const y = padding + chartHeight - (score / 10) * chartHeight;
            return (
              <Line
                key={score}
                x1={padding}
                y1={y}
                x2={width - padding}
                y2={y}
                stroke="#e0e0e0"
                strokeWidth={1}
                opacity={0.5}
              />
            );
          })}

          {/* Mood line */}
          <Path
            d={pathData}
            stroke="#3399ff"
            strokeWidth={3}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Data points */}
          {points.map((point, index) => (
            <Circle
              key={index}
              cx={point.x}
              cy={point.y}
              r={6}
              fill={getMoodColor(point.mood)}
              stroke="#fff"
              strokeWidth={2}
            />
          ))}

          {/* Y-axis labels */}
          {[0, 2, 4, 6, 8, 10].map(score => {
            const y = padding + chartHeight - (score / 10) * chartHeight;
            return (
              <Text key={score} style={[styles.chartLabel, { position: 'absolute', left: 8, top: y - 8 }]}>
                {score}
              </Text>
            );
          })}
        </Svg>
        
        {/* X-axis labels */}
        <View style={styles.chartXAxis}>
          {points.map((point, index) => (
            <Text key={index} style={styles.chartXLabel}>
              {new Date(point.date).toLocaleDateString('en-US', { weekday: 'short' })}
            </Text>
          ))}
        </View>
      </View>
    );
  };

  // Body Heat Map Component
  const BodyHeatMap = ({ bodyPatterns }: { bodyPatterns: Array<{zone: string, count: number, sensations: string[]}> }) => {
    const bodyZones = {
      head: { x: 50, y: 20, width: 20, height: 15 },
      neck: { x: 45, y: 35, width: 30, height: 10 },
      shoulders: { x: 35, y: 45, width: 50, height: 15 },
      chest: { x: 40, y: 60, width: 40, height: 20 },
      stomach: { x: 40, y: 80, width: 40, height: 15 },
      arms: { x: 25, y: 45, width: 15, height: 40 },
      legs: { x: 40, y: 95, width: 40, height: 25 },
    };

    const maxCount = Math.max(...bodyPatterns.map(p => p.count), 1);

    return (
      <View style={styles.bodyHeatMapContainer}>
        <Svg width={100} height={120}>
          {Object.entries(bodyZones).map(([zone, coords]) => {
            const pattern = bodyPatterns.find(p => p.zone === zone);
            const intensity = pattern ? (pattern.count / maxCount) : 0;
            const opacity = 0.3 + (intensity * 0.7);
            
            return (
              <Rect
                key={zone}
                x={coords.x}
                y={coords.y}
                width={coords.width}
                height={coords.height}
                fill={intensity > 0 ? '#FF6B6B' : '#e0e0e0'}
                opacity={opacity}
                rx={4}
              />
            );
          })}
        </Svg>
        <Text style={styles.bodyHeatMapLabel}>Body Awareness This Week</Text>
      </View>
    );
  };

  const handleSummaryPress = (summary: WeeklySummary) => {
    setSelectedSummary(summary);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedSummary(null);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#3399ff" />
          <Text style={styles.loadingText}>Loading weekly summaries...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Weekly Summary Archive</Text>
          <Text style={styles.subtitle}>
            Your weekly reflection patterns and insights
          </Text>
        </View>

        {/* Stats Overview */}
        <Animatable.View animation="fadeInUp" style={styles.statsContainer}>
          <Text style={styles.statsTitle}>Overview</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{weeklySummaries.length}</Text>
              <Text style={styles.statLabel}>Weeks</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>
                {weeklySummaries.reduce((sum, s) => sum + s.totalCheckins, 0)}
              </Text>
              <Text style={styles.statLabel}>Total Check-ins</Text>
            </View>
          </View>
        </Animatable.View>

        {/* Weekly Summaries List */}
        <Animatable.View animation="fadeInUp" delay={200} style={styles.section}>
          <Text style={styles.sectionTitle}>Your Weekly Summaries</Text>
          {weeklySummaries.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateEmoji}>📅</Text>
              <Text style={styles.emptyStateTitle}>No weekly summaries yet</Text>
              <Text style={styles.emptyStateText}>
                Complete more check-ins to see your weekly patterns and insights.
              </Text>
            </View>
          ) : (
            <View style={styles.summariesContainer}>
              {weeklySummaries.map((summary, index) => (
                <Animatable.View
                  key={`${summary.weekStart}-${index}`}
                  animation="fadeInLeft"
                  delay={index * 100}
                  style={styles.summaryCard}
                >
                  <TouchableOpacity
                    style={styles.summaryContent}
                    onPress={() => handleSummaryPress(summary)}
                  >
                    <View style={styles.summaryHeader}>
                      <View style={styles.summaryWeek}>
                        <Text style={styles.summaryWeekLabel}>
                          Week {summary.weekNumber}
                        </Text>
                        <Text style={styles.summaryYear}>
                          {summary.year}
                        </Text>
                      </View>
                      <View style={styles.summaryDate}>
                        <Text style={styles.summaryDateText}>
                          {formatWeekRange(summary.weekStart, summary.weekEnd)}
                        </Text>
                      </View>
                    </View>
                    
                    <View style={styles.summaryStats}>
                      <View style={styles.summaryStat}>
                        <Text style={styles.summaryStatNumber}>
                          {summary.totalCheckins}
                        </Text>
                        <Text style={styles.summaryStatLabel}>Check-ins</Text>
                      </View>
                      <View style={styles.summaryStat}>
                        <Text style={styles.summaryStatEmoji}>
                          {getMoodEmoji(summary.dominantMood)}
                        </Text>
                        <Text style={styles.summaryStatLabel}>
                          {summary.dominantMood}
                        </Text>
                      </View>
                      <View style={styles.summaryStat}>
                        <Text style={styles.summaryStatNumber}>
                          {summary.reflectionLength}
                        </Text>
                        <Text style={styles.summaryStatLabel}>Avg length</Text>
                      </View>
                    </View>

                    {summary.keyWords.length > 0 && (
                      <View style={styles.summaryThemes}>
                        <Text style={styles.summaryThemesTitle}>Key Words:</Text>
                        <Text style={styles.summaryThemesText}>
                          {summary.keyWords.slice(0, 2).map(kw => `"${kw.word}" (${kw.count})`).join(', ')}
                        </Text>
                      </View>
                    )}

                    {summary.actionableInsights.length > 0 && (
                      <View style={styles.summaryInsights}>
                        <Text style={styles.summaryInsightsTitle}>Insight:</Text>
                        <Text style={styles.summaryInsightsText}>
                          {summary.actionableInsights[0].insight}
                        </Text>
                      </View>
                    )}
                  </TouchableOpacity>
                </Animatable.View>
              ))}
            </View>
          )}
        </Animatable.View>
      </ScrollView>

      {/* Summary Detail Modal */}
      <Modal
        visible={showModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={closeModal}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={closeModal} style={styles.closeButton}>
              <Ionicons name="close" size={24} color="#333" />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Weekly Summary</Text>
            <View style={{ width: 24 }} />
          </View>
          
          {selectedSummary && (
            <ScrollView style={styles.modalContent}>
              <View style={styles.modalSummaryHeader}>
                <Text style={styles.modalWeekLabel}>
                  Week {selectedSummary.weekNumber}, {selectedSummary.year}
                </Text>
                <Text style={styles.modalDateRange}>
                  {formatWeekRange(selectedSummary.weekStart, selectedSummary.weekEnd)}
                </Text>
              </View>

              {/* Overview Stats */}
              <View style={styles.modalSection}>
                <Text style={styles.modalSectionTitle}>Overview</Text>
                <View style={styles.modalStatsGrid}>
                  <View style={styles.modalStatCard}>
                    <Text style={styles.modalStatNumber}>{selectedSummary.totalCheckins}</Text>
                    <Text style={styles.modalStatLabel}>Total Check-ins</Text>
                  </View>
                  <View style={styles.modalStatCard}>
                    <Text style={styles.modalStatEmoji}>
                      {getMoodEmoji(selectedSummary.dominantMood)}
                    </Text>
                    <Text style={styles.modalStatLabel}>Dominant Mood</Text>
                  </View>
                  <View style={styles.modalStatCard}>
                    <Text style={styles.modalStatNumber}>{selectedSummary.reflectionLength}</Text>
                    <Text style={styles.modalStatLabel}>Avg Reflection Length</Text>
                  </View>
                </View>
              </View>

              {/* Mood Breakdown */}
              <View style={styles.modalSection}>
                <Text style={styles.modalSectionTitle}>Mood Breakdown</Text>
                <View style={styles.moodBreakdownContainer}>
                  {Object.entries(selectedSummary.moodBreakdown)
                    .sort(([,a], [,b]) => b - a)
                    .map(([mood, count]) => (
                      <View key={mood} style={styles.moodBreakdownItem}>
                        <View style={styles.moodBreakdownHeader}>
                          <Text style={styles.moodBreakdownEmoji}>
                            {getMoodEmoji(mood)}
                          </Text>
                          <Text style={styles.moodBreakdownMood}>
                            {mood.charAt(0).toUpperCase() + mood.slice(1)}
                          </Text>
                          <Text style={styles.moodBreakdownCount}>
                            {count}
                          </Text>
                        </View>
                        <View style={styles.moodBreakdownBar}>
                          <View 
                            style={[
                              styles.moodBreakdownFill,
                              { 
                                width: `${(count / selectedSummary.totalCheckins) * 100}%`,
                                backgroundColor: mood === selectedSummary.dominantMood ? '#3399ff' : '#e0e0e0'
                              }
                            ]} 
                          />
                        </View>
                      </View>
                    ))}
                </View>
              </View>

              {/* Common Themes */}
              {selectedSummary.commonThemes.length > 0 && (
                <View style={styles.modalSection}>
                  <Text style={styles.modalSectionTitle}>Common Themes</Text>
                  {selectedSummary.commonThemes.map((theme, index) => (
                    <View key={index} style={styles.modalListItem}>
                      <Text style={styles.modalBullet}>•</Text>
                      <Text style={styles.modalListText}>{theme}</Text>
                    </View>
                  ))}
                </View>
              )}

              {/* Mood Journey Line Chart */}
              {selectedSummary.moodFlow.length > 1 && (
                <View style={styles.modalSection}>
                  <Text style={styles.modalSectionTitle}>Your Mood Journey This Week</Text>
                  <Text style={styles.modalSectionSubtitle}>
                    Track your emotional patterns and see how your mood evolved
                  </Text>
                  <MoodJourneyChart moodFlow={selectedSummary.moodFlow} />
                </View>
              )}

              {/* Key Patterns Section */}
              {selectedSummary.actionableInsights.length > 0 && (
                <View style={styles.modalSection}>
                  <Text style={styles.modalSectionTitle}>Key Patterns This Week</Text>
                  <View style={styles.patternsContainer}>
                    {selectedSummary.actionableInsights.slice(0, 3).map((insight, index) => (
                      <View key={index} style={styles.patternCard}>
                        <Ionicons 
                          name={insight.type === 'pattern' ? 'trending-up' : 
                                insight.type === 'suggestion' ? 'bulb' : 'star'} 
                          size={20} 
                          color="#3399ff" 
                        />
                        <Text style={styles.patternText}>{insight.insight}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}

              {/* Body Awareness Summary */}
              {selectedSummary.bodyPatterns.length > 0 && (
                <View style={styles.modalSection}>
                  <Text style={styles.modalSectionTitle}>Body Awareness Summary</Text>
                  <View style={styles.bodySummaryContainer}>
                    <BodyHeatMap bodyPatterns={selectedSummary.bodyPatterns} />
                    <View style={styles.bodySummaryStats}>
                      {selectedSummary.bodyPatterns.slice(0, 3).map((pattern, index) => (
                        <View key={index} style={styles.bodyStatItem}>
                          <Text style={styles.bodyStatZone}>{pattern.zone}</Text>
                          <Text style={styles.bodyStatCount}>{pattern.count} mentions</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                </View>
              )}

              {/* Reflection Themes */}
              {selectedSummary.keyWords.length > 0 && (
                <View style={styles.modalSection}>
                  <Text style={styles.modalSectionTitle}>Reflection Themes</Text>
                  <Text style={styles.modalSectionSubtitle}>
                    Words that appeared most in your reflections this week
                  </Text>
                  <View style={styles.themesContainer}>
                    {selectedSummary.keyWords.slice(0, 5).map((keyword, index) => (
                      <View key={index} style={styles.themeCard}>
                        <Text style={styles.themeWord}>"{keyword.word}"</Text>
                        <Text style={styles.themeCount}>{keyword.count} times</Text>
                        {keyword.context.length > 0 && (
                          <Text style={styles.themeContext}>
                            "{keyword.context[0].substring(0, 50)}..."
                          </Text>
                        )}
                      </View>
                    ))}
                  </View>
                </View>
              )}

              {/* Weekly Stats Grid */}
              <View style={styles.modalSection}>
                <Text style={styles.modalSectionTitle}>Weekly Stats</Text>
                <View style={styles.weeklyStatsGrid}>
                  <View style={styles.weeklyStatCard}>
                    <Text style={styles.weeklyStatNumber}>{selectedSummary.totalCheckins}</Text>
                    <Text style={styles.weeklyStatLabel}>Check-ins</Text>
                    <Text style={styles.weeklyStatSubtext}>out of 7 days</Text>
                  </View>
                  <View style={styles.weeklyStatCard}>
                    <Text style={styles.weeklyStatEmoji}>
                      {getMoodEmoji(selectedSummary.dominantMood)}
                    </Text>
                    <Text style={styles.weeklyStatLabel}>Dominant Mood</Text>
                    <Text style={styles.weeklyStatSubtext}>{selectedSummary.dominantMood}</Text>
                  </View>
                  <View style={styles.weeklyStatCard}>
                    <Text style={styles.weeklyStatNumber}>{selectedSummary.reflectionLength}</Text>
                    <Text style={styles.weeklyStatLabel}>Avg Length</Text>
                    <Text style={styles.weeklyStatSubtext}>characters</Text>
                  </View>
                  <View style={styles.weeklyStatCard}>
                    <Text style={styles.weeklyStatNumber}>
                      {Object.keys(selectedSummary.moodBreakdown).length}
                    </Text>
                    <Text style={styles.weeklyStatLabel}>Mood Variety</Text>
                    <Text style={styles.weeklyStatSubtext}>different moods</Text>
                  </View>
                </View>
              </View>

              {/* Time of Day Patterns */}
              {Object.keys(selectedSummary.timeOfDayPatterns).length > 0 && (
                <View style={styles.modalSection}>
                  <Text style={styles.modalSectionTitle}>Time of Day Patterns</Text>
                  {Object.entries(selectedSummary.timeOfDayPatterns).map(([mood, patterns]) => (
                    <View key={mood} style={styles.timePatternItem}>
                      <View style={styles.timePatternHeader}>
                        <Text style={styles.timePatternEmoji}>{getMoodEmoji(mood)}</Text>
                        <Text style={styles.timePatternMood}>{mood}</Text>
                      </View>
                      <View style={styles.timePatternBars}>
                        <View style={styles.timeBar}>
                          <Text style={styles.timeBarLabel}>AM</Text>
                          <View style={styles.timeBarContainer}>
                            <View style={[styles.timeBarFill, { width: `${(patterns.morning / Math.max(patterns.morning, patterns.afternoon, patterns.evening)) * 100}%` }]} />
                          </View>
                          <Text style={styles.timeBarCount}>{patterns.morning}</Text>
                        </View>
                        <View style={styles.timeBar}>
                          <Text style={styles.timeBarLabel}>PM</Text>
                          <View style={styles.timeBarContainer}>
                            <View style={[styles.timeBarFill, { width: `${(patterns.afternoon / Math.max(patterns.morning, patterns.afternoon, patterns.evening)) * 100}%` }]} />
                          </View>
                          <Text style={styles.timeBarCount}>{patterns.afternoon}</Text>
                        </View>
                        <View style={styles.timeBar}>
                          <Text style={styles.timeBarLabel}>Eve</Text>
                          <View style={styles.timeBarContainer}>
                            <View style={[styles.timeBarFill, { width: `${(patterns.evening / Math.max(patterns.morning, patterns.afternoon, patterns.evening)) * 100}%` }]} />
                          </View>
                          <Text style={styles.timeBarCount}>{patterns.evening}</Text>
                        </View>
                      </View>
                    </View>
                  ))}
                </View>
              )}

              {/* Key Words from Reflections */}
              {selectedSummary.keyWords.length > 0 && (
                <View style={styles.modalSection}>
                  <Text style={styles.modalSectionTitle}>Key Words from Your Reflections</Text>
                  {selectedSummary.keyWords.slice(0, 5).map((keyword, index) => (
                    <View key={index} style={styles.keywordItem}>
                      <View style={styles.keywordHeader}>
                        <Text style={styles.keywordWord}>"{keyword.word}"</Text>
                        <Text style={styles.keywordCount}>{keyword.count} times</Text>
                      </View>
                      {keyword.context.length > 0 && (
                        <Text style={styles.keywordContext}>
                          "{keyword.context[0]}..."
                        </Text>
                      )}
                    </View>
                  ))}
                </View>
              )}

              {/* Body Patterns */}
              {selectedSummary.bodyPatterns.length > 0 && (
                <View style={styles.modalSection}>
                  <Text style={styles.modalSectionTitle}>Body Awareness Patterns</Text>
                  {selectedSummary.bodyPatterns.map((pattern, index) => (
                    <View key={index} style={styles.bodyPatternItem}>
                      <View style={styles.bodyPatternHeader}>
                        <Text style={styles.bodyPatternZone}>{pattern.zone}</Text>
                        <Text style={styles.bodyPatternCount}>{pattern.count} mentions</Text>
                      </View>
                      {pattern.sensations.length > 0 && (
                        <Text style={styles.bodyPatternSensations}>
                          Sensations: {pattern.sensations.join(', ')}
                        </Text>
                      )}
                    </View>
                  ))}
                </View>
              )}

              {/* Parts Activity */}
              {selectedSummary.partsActivity.length > 0 && (
                <View style={styles.modalSection}>
                  <Text style={styles.modalSectionTitle}>Inner Parts Activity</Text>
                  {selectedSummary.partsActivity.map((part, index) => (
                    <View key={index} style={styles.partActivityItem}>
                      <View style={styles.partActivityHeader}>
                        <Text style={styles.partActivityName}>{part.part}</Text>
                        <Text style={styles.partActivityCount}>{part.count} appearances</Text>
                      </View>
                      {part.contexts.length > 0 && (
                        <Text style={styles.partActivityContext}>
                          "{part.contexts[0]}..."
                        </Text>
                      )}
                    </View>
                  ))}
                </View>
              )}

              {/* Mood Correlations */}
              {selectedSummary.moodCorrelations.length > 0 && (
                <View style={styles.modalSection}>
                  <Text style={styles.modalSectionTitle}>Mood Triggers</Text>
                  {selectedSummary.moodCorrelations.slice(0, 3).map((correlation, index) => (
                    <View key={index} style={styles.correlationItem}>
                      <Text style={styles.correlationText}>
                        <Text style={styles.correlationTrigger}>{correlation.trigger}</Text> tends to make you feel{' '}
                        <Text style={styles.correlationMood}>{correlation.mood}</Text> ({correlation.frequency} times)
                      </Text>
                    </View>
                  ))}
                </View>
              )}

              {/* Actionable Insights */}
              {selectedSummary.actionableInsights.length > 0 && (
                <View style={styles.modalSection}>
                  <Text style={styles.modalSectionTitle}>Actionable Insights</Text>
                  {selectedSummary.actionableInsights.map((insight, index) => (
                    <View key={index} style={[
                      styles.insightItem, 
                      insight.type === 'pattern' ? styles.insightPattern :
                      insight.type === 'suggestion' ? styles.insightSuggestion :
                      styles.insightBreakthrough
                    ]}>
                      <Text style={styles.insightText}>{insight.insight}</Text>
                    </View>
                  ))}
                </View>
              )}
            </ScrollView>
          )}
        </SafeAreaView>
      </Modal>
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
  summariesContainer: {
    gap: 16,
  },
  summaryCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  summaryContent: {
    padding: 20,
  },
  summaryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  summaryWeek: {
    flex: 1,
  },
  summaryWeekLabel: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  summaryYear: {
    fontSize: 14,
    color: '#666',
  },
  summaryDate: {
    alignItems: 'flex-end',
  },
  summaryDateText: {
    fontSize: 12,
    color: '#999',
  },
  summaryStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  summaryStat: {
    alignItems: 'center',
    flex: 1,
  },
  summaryStatNumber: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  summaryStatEmoji: {
    fontSize: 16,
  },
  summaryStatLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  summaryThemes: {
    marginBottom: 12,
  },
  summaryThemesTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  summaryThemesText: {
    fontSize: 13,
    color: '#666',
    lineHeight: 18,
  },
  summaryInsights: {
    marginBottom: 8,
  },
  summaryInsightsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  summaryInsightsText: {
    fontSize: 13,
    color: '#666',
    lineHeight: 18,
  },
  
  // Modal Styles
  modalContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  closeButton: {
    padding: 8,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  modalSummaryHeader: {
    alignItems: 'center',
    marginBottom: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  modalWeekLabel: {
    fontSize: 24,
    fontWeight: '700',
    color: '#333',
    marginBottom: 4,
  },
  modalDateRange: {
    fontSize: 16,
    color: '#666',
  },
  modalSection: {
    marginBottom: 24,
  },
  modalSectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  modalStatsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  modalStatCard: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  modalStatNumber: {
    fontSize: 20,
    fontWeight: '700',
    color: '#3399ff',
    marginBottom: 4,
  },
  modalStatEmoji: {
    fontSize: 20,
    marginBottom: 4,
  },
  modalStatLabel: {
    fontSize: 12,
    color: '#666',
  },
  moodBreakdownContainer: {
    gap: 12,
  },
  moodBreakdownItem: {
    gap: 8,
  },
  moodBreakdownHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  moodBreakdownEmoji: {
    fontSize: 16,
    marginRight: 8,
  },
  moodBreakdownMood: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
  },
  moodBreakdownCount: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  moodBreakdownBar: {
    height: 6,
    backgroundColor: '#f0f0f0',
    borderRadius: 3,
    overflow: 'hidden',
  },
  moodBreakdownFill: {
    height: '100%',
    borderRadius: 3,
  },
  modalListItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  modalBullet: {
    fontSize: 16,
    color: '#3399ff',
    marginRight: 8,
    marginTop: 2,
  },
  modalListText: {
    flex: 1,
    fontSize: 16,
    color: '#666',
    lineHeight: 22,
  },
  
  // Enhanced analytics styles
  moodFlowContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 12,
  },
  moodFlowItem: {
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 12,
    minWidth: 60,
  },
  moodFlowEmoji: {
    fontSize: 24,
    marginBottom: 4,
  },
  moodFlowTime: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  moodFlowDate: {
    fontSize: 10,
    color: '#999',
  },
  timePatternItem: {
    marginBottom: 16,
  },
  timePatternHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  timePatternEmoji: {
    fontSize: 20,
    marginRight: 8,
  },
  timePatternMood: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  timePatternBars: {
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
    backgroundColor: '#f0f0f0',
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
  keywordItem: {
    marginBottom: 16,
    padding: 12,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
  },
  keywordHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  keywordWord: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  keywordCount: {
    fontSize: 14,
    color: '#666',
  },
  keywordContext: {
    fontSize: 13,
    color: '#666',
    fontStyle: 'italic',
  },
  bodyPatternItem: {
    marginBottom: 12,
    padding: 12,
    backgroundColor: '#f0f8ff',
    borderRadius: 8,
  },
  bodyPatternHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  bodyPatternZone: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    textTransform: 'capitalize',
  },
  bodyPatternCount: {
    fontSize: 14,
    color: '#666',
  },
  bodyPatternSensations: {
    fontSize: 13,
    color: '#666',
  },
  partActivityItem: {
    marginBottom: 12,
    padding: 12,
    backgroundColor: '#fff0f5',
    borderRadius: 8,
  },
  partActivityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  partActivityName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  partActivityCount: {
    fontSize: 14,
    color: '#666',
  },
  partActivityContext: {
    fontSize: 13,
    color: '#666',
    fontStyle: 'italic',
  },
  correlationItem: {
    marginBottom: 8,
    padding: 12,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
  },
  correlationText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  correlationTrigger: {
    fontWeight: '600',
    color: '#3399ff',
  },
  correlationMood: {
    fontWeight: '600',
    color: '#e74c3c',
  },
  insightItem: {
    marginBottom: 12,
    padding: 12,
    borderRadius: 8,
  },
  insightPattern: {
    backgroundColor: '#e3f2fd',
    borderLeftWidth: 4,
    borderLeftColor: '#2196f3',
  },
  insightSuggestion: {
    backgroundColor: '#f3e5f5',
    borderLeftWidth: 4,
    borderLeftColor: '#9c27b0',
  },
  insightBreakthrough: {
    backgroundColor: '#e8f5e8',
    borderLeftWidth: 4,
    borderLeftColor: '#4caf50',
  },
  insightText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  // Chart styles
  chartContainer: {
    marginVertical: 16,
    alignItems: 'center',
  },
  chartLabel: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  chartXAxis: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 8,
  },
  chartXLabel: {
    fontSize: 10,
    color: '#666',
    textAlign: 'center',
  },
  // Body heat map styles
  bodyHeatMapContainer: {
    alignItems: 'center',
    marginVertical: 16,
  },
  bodyHeatMapLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 8,
    textAlign: 'center',
  },
  // Enhanced modal styles
  modalSectionSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
    lineHeight: 20,
  },
  patternsContainer: {
    gap: 12,
  },
  patternCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 12,
    gap: 12,
  },
  patternText: {
    flex: 1,
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  bodySummaryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },
  bodySummaryStats: {
    flex: 1,
    gap: 8,
  },
  bodyStatItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  bodyStatZone: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    textTransform: 'capitalize',
  },
  bodyStatCount: {
    fontSize: 12,
    color: '#666',
  },
  themesContainer: {
    gap: 12,
  },
  themeCard: {
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 12,
  },
  themeWord: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  themeCount: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  themeContext: {
    fontSize: 13,
    color: '#666',
    fontStyle: 'italic',
  },
  weeklyStatsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  weeklyStatCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  weeklyStatNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: '#3399ff',
    marginBottom: 4,
  },
  weeklyStatEmoji: {
    fontSize: 24,
    marginBottom: 4,
  },
  weeklyStatLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  weeklyStatSubtext: {
    fontSize: 12,
    color: '#666',
  },
}); 