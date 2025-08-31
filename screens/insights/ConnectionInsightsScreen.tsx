import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Ionicons from 'react-native-vector-icons/Ionicons';
import * as Animatable from 'react-native-animatable';
import { getOnboardingState } from '../../utils/onboardingManager';

const CHECKINS_KEY = 'checkins';

interface Connection {
  type: 'precedes' | 'cascade' | 'temporal' | 'anchor';
  from: string;
  to: string;
  strength: number;
  occurrences: number;
  description: string;
  examples: Array<{
    date: string;
    sequence: string[];
  }>;
}

interface EmotionalCascade {
  pattern: string[];
  frequency: number;
  averageTimeSpan: number; // hours
  description: string;
}

export default function ConnectionInsightsScreen({ navigation }: any) {
  const [loading, setLoading] = useState(true);
  const [connections, setConnections] = useState<Connection[]>([]);
  const [cascades, setCascades] = useState<EmotionalCascade[]>([]);
  const [temporalInsights, setTemporalInsights] = useState<string[]>([]);
  const [phraseAnchors, setPhraseAnchors] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'connections' | 'cascades' | 'temporal'>('connections');

  useEffect(() => {
    loadConnectionData();
  }, []);

  const loadConnectionData = async () => {
    try {
      const checkinsRaw = await AsyncStorage.getItem(CHECKINS_KEY);
      const checkins = checkinsRaw ? JSON.parse(checkinsRaw) : [];
      
      const onboardingState = await getOnboardingState();
      setPhraseAnchors(onboardingState.phraseAnchors || []);
      
      // Analyze connections
      const connectionData = analyzeConnections(checkins);
      setConnections(connectionData);
      
      // Analyze emotional cascades
      const cascadeData = analyzeEmotionalCascades(checkins);
      setCascades(cascadeData);
      
      // Analyze temporal patterns
      const temporalData = analyzeTemporalPatterns(checkins);
      setTemporalInsights(temporalData);
      
    } catch (error) {
      console.error('Error loading connection data:', error);
    } finally {
      setLoading(false);
    }
  };

  const analyzeConnections = (checkins: any[]): Connection[] => {
    const connections: Connection[] = [];
    const themeSequences = new Map<string, Map<string, number>>();
    
    // Analyze theme sequences
    for (let i = 1; i < checkins.length; i++) {
      const prevThemes = extractThemes(checkins[i - 1]);
      const currThemes = extractThemes(checkins[i]);
      
      prevThemes.forEach(prevTheme => {
        currThemes.forEach(currTheme => {
          if (prevTheme !== currTheme) {
            const key = `${prevTheme}→${currTheme}`;
            if (!themeSequences.has(prevTheme)) {
              themeSequences.set(prevTheme, new Map());
            }
            const themeCounts = themeSequences.get(prevTheme)!;
            themeCounts.set(currTheme, (themeCounts.get(currTheme) || 0) + 1);
          }
        });
      });
    }
    
    // Convert to connections
    themeSequences.forEach((targets, source) => {
      targets.forEach((count, target) => {
        if (count >= 2) {
          const examples = findSequenceExamples(checkins, source, target);
          connections.push({
            type: 'precedes',
            from: source,
            to: target,
            strength: Math.min(count * 25, 100),
            occurrences: count,
            description: `${capitalize(source)} stress often precedes ${target} tension`,
            examples
          });
        }
      });
    });
    
    // Analyze mood-theme connections
    const moodThemeConnections = analyzeMoodThemeConnections(checkins);
    connections.push(...moodThemeConnections);
    
    return connections.sort((a, b) => b.strength - a.strength);
  };

  const analyzeEmotionalCascades = (checkins: any[]): EmotionalCascade[] => {
    const cascades: EmotionalCascade[] = [];
    const moodSequences = new Map<string, number>();
    
    // Track 3-mood sequences
    for (let i = 2; i < checkins.length; i++) {
      const sequence = [
        checkins[i - 2].mood,
        checkins[i - 1].mood,
        checkins[i].mood
      ];
      
      const key = sequence.join('→');
      moodSequences.set(key, (moodSequences.get(key) || 0) + 1);
    }
    
    // Identify significant cascades
    moodSequences.forEach((count, sequenceKey) => {
      if (count >= 2) {
        const pattern = sequenceKey.split('→');
        const timeSpans = calculateAverageTimeSpan(checkins, pattern);
        
        cascades.push({
          pattern,
          frequency: count,
          averageTimeSpan: timeSpans,
          description: generateCascadeDescription(pattern)
        });
      }
    });
    
    // Add predefined common cascades if detected
    const commonCascades = [
      { pattern: ['anxious', 'overwhelmed', 'tired'], desc: 'Anxiety-overwhelm-withdrawal cycle' },
      { pattern: ['stressed', 'angry', 'sad'], desc: 'Stress-frustration-sadness progression' },
      { pattern: ['happy', 'excited', 'anxious'], desc: 'Excitement-to-anxiety pattern' }
    ];
    
    commonCascades.forEach(({ pattern, desc }) => {
      const count = countPatternOccurrences(checkins, pattern);
      if (count > 0 && !cascades.some(c => c.pattern.join('→') === pattern.join('→'))) {
        cascades.push({
          pattern,
          frequency: count,
          averageTimeSpan: calculateAverageTimeSpan(checkins, pattern),
          description: desc
        });
      }
    });
    
    return cascades.sort((a, b) => b.frequency - a.frequency);
  };

  const analyzeTemporalPatterns = (checkins: any[]): string[] => {
    const insights: string[] = [];
    
    // Evening vulnerability analysis
    const eveningEntries = checkins.filter(c => {
      const hour = c.hour || new Date(c.date).getHours();
      return hour >= 18 || hour < 6;
    });
    
    const eveningReflectionLength = eveningEntries.reduce((sum, c) => 
      sum + (c.reflection?.length || 0) + (c.thoughts?.length || 0), 0
    ) / (eveningEntries.length || 1);
    
    const dayReflectionLength = checkins.reduce((sum, c) => 
      sum + (c.reflection?.length || 0) + (c.thoughts?.length || 0), 0
    ) / checkins.length;
    
    if (eveningReflectionLength > dayReflectionLength * 1.3) {
      insights.push('Evening entries show more vulnerability and deeper reflection');
    }
    
    // Weekend pattern
    const weekendEntries = checkins.filter(c => {
      const day = new Date(c.date).getDay();
      return day === 0 || day === 6;
    });
    
    const weekendMoods = weekendEntries.map(c => c.mood);
    const weekdayMoods = checkins.filter(c => {
      const day = new Date(c.date).getDay();
      return day > 0 && day < 6;
    }).map(c => c.mood);
    
    const positiveWeekend = weekendMoods.filter(m => 
      ['happy', 'calm', 'grateful', 'excited'].includes(m)
    ).length / (weekendMoods.length || 1);
    
    const positiveWeekday = weekdayMoods.filter(m => 
      ['happy', 'calm', 'grateful', 'excited'].includes(m)
    ).length / (weekdayMoods.length || 1);
    
    if (positiveWeekend > positiveWeekday * 1.5) {
      insights.push('Weekends bring noticeable emotional relief and positive energy');
    }
    
    // Morning clarity
    const morningEntries = checkins.filter(c => {
      const hour = c.hour || new Date(c.date).getHours();
      return hour >= 6 && hour < 10;
    });
    
    if (morningEntries.length > checkins.length * 0.3) {
      const morningClarity = morningEntries.filter(c => 
        c.mood === 'calm' || c.mood === 'grateful'
      ).length / morningEntries.length;
      
      if (morningClarity > 0.4) {
        insights.push('Morning reflections often bring clarity and gratitude');
      }
    }
    
    return insights;
  };

  const extractThemes = (checkin: any): string[] => {
    const text = `${checkin.reflection || ''} ${checkin.thoughts || ''}`.toLowerCase();
    const themes: string[] = [];
    
    const themeKeywords = {
      work: ['work', 'job', 'boss', 'colleague', 'office', 'career'],
      family: ['family', 'mother', 'father', 'parent', 'sibling'],
      relationship: ['partner', 'relationship', 'love', 'dating'],
      health: ['health', 'sick', 'pain', 'sleep', 'tired'],
      money: ['money', 'financial', 'bills', 'salary', 'debt']
    };
    
    Object.entries(themeKeywords).forEach(([theme, keywords]) => {
      if (keywords.some(keyword => text.includes(keyword))) {
        themes.push(theme);
      }
    });
    
    return themes;
  };

  const findSequenceExamples = (checkins: any[], from: string, to: string): any[] => {
    const examples: any[] = [];
    
    for (let i = 1; i < checkins.length && examples.length < 3; i++) {
      const prevThemes = extractThemes(checkins[i - 1]);
      const currThemes = extractThemes(checkins[i]);
      
      if (prevThemes.includes(from) && currThemes.includes(to)) {
        examples.push({
          date: checkins[i].date,
          sequence: [from, to]
        });
      }
    }
    
    return examples;
  };

  const analyzeMoodThemeConnections = (checkins: any[]): Connection[] => {
    const connections: Connection[] = [];
    const moodThemeMap = new Map<string, Map<string, number>>();
    
    checkins.forEach(checkin => {
      const themes = extractThemes(checkin);
      themes.forEach(theme => {
        const key = `${checkin.mood}→${theme}`;
        if (!moodThemeMap.has(checkin.mood)) {
          moodThemeMap.set(checkin.mood, new Map());
        }
        const themeCounts = moodThemeMap.get(checkin.mood)!;
        themeCounts.set(theme, (themeCounts.get(theme) || 0) + 1);
      });
    });
    
    moodThemeMap.forEach((themes, mood) => {
      themes.forEach((count, theme) => {
        if (count >= 3) {
          connections.push({
            type: 'cascade',
            from: mood,
            to: theme,
            strength: Math.min(count * 20, 100),
            occurrences: count,
            description: `Feeling ${mood} often connects to ${theme} concerns`,
            examples: []
          });
        }
      });
    });
    
    return connections;
  };

  const calculateAverageTimeSpan = (checkins: any[], pattern: string[]): number => {
    let totalHours = 0;
    let count = 0;
    
    for (let i = pattern.length - 1; i < checkins.length; i++) {
      const matches = pattern.every((mood, index) => 
        checkins[i - pattern.length + 1 + index].mood === mood
      );
      
      if (matches) {
        const start = new Date(checkins[i - pattern.length + 1].date);
        const end = new Date(checkins[i].date);
        totalHours += (end.getTime() - start.getTime()) / (1000 * 60 * 60);
        count++;
      }
    }
    
    return count > 0 ? Math.round(totalHours / count) : 0;
  };

  const countPatternOccurrences = (checkins: any[], pattern: string[]): number => {
    let count = 0;
    
    for (let i = pattern.length - 1; i < checkins.length; i++) {
      const matches = pattern.every((mood, index) => 
        checkins[i - pattern.length + 1 + index].mood === mood
      );
      if (matches) count++;
    }
    
    return count;
  };

  const generateCascadeDescription = (pattern: string[]): string => {
    if (pattern.length === 3) {
      return `${capitalize(pattern[0])} → ${capitalize(pattern[1])} → ${capitalize(pattern[2])} progression`;
    }
    return pattern.map(capitalize).join(' → ');
  };

  const capitalize = (str: string): string => {
    return str.charAt(0).toUpperCase() + str.slice(1);
  };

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
        <Text style={styles.title}>Connection Insights</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Tab Selector */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'connections' && styles.activeTab]}
          onPress={() => setActiveTab('connections')}
        >
          <Ionicons name="link-outline" size={20} color={activeTab === 'connections' ? '#3399ff' : '#666'} />
          <Text style={[styles.tabText, activeTab === 'connections' && styles.activeTabText]}>
            Connections
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.tab, activeTab === 'cascades' && styles.activeTab]}
          onPress={() => setActiveTab('cascades')}
        >
          <Ionicons name="water-outline" size={20} color={activeTab === 'cascades' ? '#3399ff' : '#666'} />
          <Text style={[styles.tabText, activeTab === 'cascades' && styles.activeTabText]}>
            Cascades
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.tab, activeTab === 'temporal' && styles.activeTab]}
          onPress={() => setActiveTab('temporal')}
        >
          <Ionicons name="time-outline" size={20} color={activeTab === 'temporal' ? '#3399ff' : '#666'} />
          <Text style={[styles.tabText, activeTab === 'temporal' && styles.activeTabText]}>
            Time-Based
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {activeTab === 'connections' && (
          <>
            {connections.map((connection, index) => (
              <Animatable.View 
                key={index}
                animation="fadeInUp"
                delay={index * 100}
                style={styles.connectionCard}
              >
                <View style={styles.connectionHeader}>
                  <View style={styles.connectionFlow}>
                    <View style={[styles.connectionNode, { backgroundColor: getNodeColor(connection.from) }]}>
                      <Text style={styles.nodeText}>{connection.from}</Text>
                    </View>
                    <Ionicons name="arrow-forward" size={20} color="#999" />
                    <View style={[styles.connectionNode, { backgroundColor: getNodeColor(connection.to) }]}>
                      <Text style={styles.nodeText}>{connection.to}</Text>
                    </View>
                  </View>
                  <View style={styles.strengthIndicator}>
                    <Text style={styles.strengthText}>{connection.occurrences}x</Text>
                  </View>
                </View>
                <Text style={styles.connectionDescription}>{connection.description}</Text>
                {connection.strength > 50 && (
                  <View style={styles.strengthBar}>
                    <View style={[styles.strengthFill, { width: `${connection.strength}%` }]} />
                  </View>
                )}
              </Animatable.View>
            ))}
          </>
        )}

        {activeTab === 'cascades' && (
          <>
            {cascades.map((cascade, index) => (
              <Animatable.View 
                key={index}
                animation="fadeInUp"
                delay={index * 100}
                style={styles.cascadeCard}
              >
                <Text style={styles.cascadeDescription}>{cascade.description}</Text>
                <View style={styles.cascadeFlow}>
                  {cascade.pattern.map((mood, idx) => (
                    <React.Fragment key={idx}>
                      <View style={[styles.cascadeNode, { backgroundColor: getMoodColor(mood) }]}>
                        <Text style={styles.cascadeNodeText}>{mood}</Text>
                      </View>
                      {idx < cascade.pattern.length - 1 && (
                        <Ionicons name="chevron-forward" size={16} color="#999" />
                      )}
                    </React.Fragment>
                  ))}
                </View>
                <View style={styles.cascadeStats}>
                  <Text style={styles.cascadeStat}>
                    Occurs {cascade.frequency} times
                  </Text>
                  <Text style={styles.cascadeStat}>
                    ~{cascade.averageTimeSpan}h cycle
                  </Text>
                </View>
              </Animatable.View>
            ))}
          </>
        )}

        {activeTab === 'temporal' && (
          <>
            {temporalInsights.map((insight, index) => (
              <Animatable.View 
                key={index}
                animation="fadeInUp"
                delay={index * 100}
                style={styles.temporalCard}
              >
                <Ionicons name="bulb-outline" size={24} color="#ff9800" />
                <Text style={styles.temporalText}>{insight}</Text>
              </Animatable.View>
            ))}
            
            {/* Phrase Anchors */}
            {phraseAnchors.length > 0 && (
              <Animatable.View animation="fadeInUp" delay={300} style={styles.anchorCard}>
                <Text style={styles.anchorTitle}>Your Phrase Anchors</Text>
                <Text style={styles.anchorSubtitle}>
                  These moments return when similar patterns emerge
                </Text>
                {phraseAnchors.map((anchor, index) => (
                  <View key={index} style={styles.anchor}>
                    <Ionicons name="bookmark" size={16} color="#8e44ad" />
                    <Text style={styles.anchorText}>"{anchor.phrase}"</Text>
                  </View>
                ))}
              </Animatable.View>
            )}
          </>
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

function getNodeColor(node: string): string {
  if (['happy', 'sad', 'anxious', 'angry', 'calm', 'excited', 'stressed', 'tired', 'grateful', 'overwhelmed'].includes(node)) {
    return getMoodColor(node);
  }
  // Theme colors
  const themeColors: { [key: string]: string } = {
    work: '#2196f3',
    family: '#4caf50',
    relationship: '#e91e63',
    health: '#ff9800',
    money: '#9c27b0'
  };
  return themeColors[node] || '#999';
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
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 6,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: '#3399ff',
  },
  tabText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  activeTabText: {
    color: '#3399ff',
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  connectionCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  connectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  connectionFlow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  connectionNode: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  nodeText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  strengthIndicator: {
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  strengthText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '600',
  },
  connectionDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  strengthBar: {
    height: 4,
    backgroundColor: '#f0f0f0',
    borderRadius: 2,
    marginTop: 8,
    overflow: 'hidden',
  },
  strengthFill: {
    height: '100%',
    backgroundColor: '#3399ff',
    borderRadius: 2,
  },
  cascadeCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  cascadeDescription: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  cascadeFlow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  cascadeNode: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  cascadeNodeText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  cascadeStats: {
    flexDirection: 'row',
    gap: 16,
  },
  cascadeStat: {
    fontSize: 13,
    color: '#999',
  },
  temporalCard: {
    backgroundColor: '#fff8e1',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  temporalText: {
    flex: 1,
    fontSize: 15,
    color: '#f57c00',
    lineHeight: 22,
  },
  anchorCard: {
    backgroundColor: '#f3e5f5',
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
  },
  anchorTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#7b1fa2',
    marginBottom: 4,
  },
  anchorSubtitle: {
    fontSize: 13,
    color: '#8e24aa',
    marginBottom: 12,
  },
  anchor: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  anchorText: {
    fontSize: 14,
    color: '#7b1fa2',
    fontStyle: 'italic',
    flex: 1,
  },
});