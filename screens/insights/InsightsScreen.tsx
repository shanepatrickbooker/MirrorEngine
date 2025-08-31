import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, Pressable, SafeAreaView, Alert, FlatList, ActivityIndicator, RefreshControl } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { saveStarredInsight } from '../../utils/insightMemoryVault';
import * as Animatable from 'react-native-animatable';
import { 
  generateRecommendations,
  generateMeaningfulInsights,
  getPersonalizedInsight
} from '../../utils/unifiedInsights';
import insightCache from '../../utils/insightCache';
import { OptimizedFlatList } from '../../utils/performanceOptimizer.tsx';
import ErrorBoundary from '../../components/ErrorBoundary';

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

function InsightsScreen() {  const navigation = useNavigation<any>();
  const [recommendation, setRecommendation] = useState<string | null>(null);
  const [todayCheckins, setTodayCheckins] = useState<any[]>([]);
  const [thisWeekData, setThisWeekData] = useState<any[]>([]);
  const [showTodayLog, setShowTodayLog] = useState(false);
  const [weeklyInsights, setWeeklyInsights] = useState<any>(null);
  const [wellbeingTrajectory, setWellbeingTrajectory] = useState<any>(null);
  const [patternRevelations, setPatternRevelations] = useState<any[]>([]);
  const [personalizedRecommendations, setPersonalizedRecommendations] = useState<any[]>([]);
  
  // Pagination state
  const [allCheckins, setAllCheckins] = useState<any[]>([]);
  const [displayedCheckins, setDisplayedCheckins] = useState<any[]>([]);
  const [pagination, setPagination] = useState({
    loading: false,
    refreshing: false,
    loadingMore: false,
    hasMore: true,
    currentPage: 0,
    totalItems: 0
  });
  
  const ITEMS_PER_PAGE = 30;

  // Reload data every time the screen comes into focus
  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = async (isRefresh = false) => {
    if (isRefresh) {
      setPagination(prev => ({ ...prev, refreshing: true }));
    } else {
      setPagination(prev => ({ ...prev, loading: true }));
    }
    
    try {
      const checkinsRaw = await AsyncStorage.getItem(CHECKINS_KEY);
      const checkins = checkinsRaw ? JSON.parse(checkinsRaw) : [];
      
      // Ensure checkins is always an array
      const safeCheckins = Array.isArray(checkins) ? checkins : [];
      
      setAllCheckins(safeCheckins);
      setPagination(prev => ({ 
        ...prev, 
        totalItems: safeCheckins.length,
        loading: false,
        refreshing: false
      }));
      
      // Load first page of data
      await loadPage(0, safeCheckins);
      
      // Use cached insights when possible
      const [recommendation, weeklyInsights, recommendations] = await Promise.all([
        insightCache.get('personalized', safeCheckins) || getPersonalizedInsight(safeCheckins),
        insightCache.get('weekly', safeCheckins.filter((c: any) => isThisWeek(c.date))) || 
          (safeCheckins.filter((c: any) => isThisWeek(c.date)).length > 0 ? 
            generateMeaningfulInsights(safeCheckins.filter((c: any) => isThisWeek(c.date))) : null),
        insightCache.get('recommendations', safeCheckins) || generateRecommendations(safeCheckins)
      ]);

      setRecommendation(recommendation);
      setTodayCheckins(safeCheckins.filter((c: any) => isToday(c.date)));
      
      // Get this week's data
      const thisWeek = safeCheckins.filter((c: any) => isThisWeek(c.date));
      setThisWeekData(thisWeek);
      
      // Set insights
      setWeeklyInsights(weeklyInsights);
      setPersonalizedRecommendations(recommendations);

      // Cache the results for future use
      await Promise.all([
        insightCache.set('personalized', safeCheckins, recommendation),
        weeklyInsights && insightCache.set('weekly', thisWeek, weeklyInsights),
        insightCache.set('recommendations', safeCheckins, recommendations)
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to load insights data');
      setPagination(prev => ({ ...prev, loading: false, refreshing: false }));
    }
  };

  const loadPage = async (page: number, checkins?: any[]) => {
    const checkinsToUse = checkins || allCheckins;
    const startIndex = page * ITEMS_PER_PAGE;
    const endIndex = startIndex + ITEMS_PER_PAGE;
    
    // Get paginated data (last 30 days initially)
    const sortedCheckins = [...checkinsToUse].sort((a, b) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    );
    
    const pageData = sortedCheckins.slice(startIndex, endIndex);
    
    if (page === 0) {
      setDisplayedCheckins(pageData);
    } else {
      setDisplayedCheckins(prev => [...prev, ...pageData]);
    }
    
    // Update pagination state
    setPagination(prev => ({
      ...prev,
      currentPage: page,
      hasMore: endIndex < sortedCheckins.length,
      loadingMore: false
    }));
  };

  const loadMoreData = async () => {
    if (pagination.loadingMore || !pagination.hasMore) return;
    
    setPagination(prev => ({ ...prev, loadingMore: true }));
    
    try {
      const nextPage = pagination.currentPage + 1;
      await loadPage(nextPage);
    } catch (error) {
      Alert.alert('Error', 'Failed to load more data');
      setPagination(prev => ({ ...prev, loadingMore: false }));
    }
  };

  const onRefresh = async () => {
    await loadData(true);
  };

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

  // Generate meaningful weekly insight
  const generateWeeklyInsight = (insights: any, weekData: any[]) => {
    if (weekData.length === 0) return "Start your journey with your first reflection.";
    
    const totalCheckins = insights.totalCheckins;
    const dominantMood = insights.mostCommonMood?.mood;
    const bodyMaps = insights.bodyMapCount;
    const voiceEntries = insights.voiceCount;
    
    if (totalCheckins >= 5) {
      return `You've been deeply engaged with ${totalCheckins} reflections this week. Your consistent practice is building self-awareness.`;
    } else if (totalCheckins >= 3) {
      return `You're developing a regular reflection practice with ${totalCheckins} entries this week. Each reflection builds understanding.`;
    } else {
      return `You've started your reflection journey with ${totalCheckins} entries this week. Every reflection matters.`;
    }
  };

  // Generate simple mood journey chart
  const generateMoodJourneyChart = (weekData: any[]) => {
    if (weekData.length < 2) return null;
    
    const moodScores = weekData.map(checkin => {
      const mood = checkin.mood;
      const score = moods.find(m => m.value === mood) ? 
        moods.findIndex(m => m.value === mood) + 1 : 5;
      return score;
    });
    
    const maxScore = Math.max(...moodScores);
    const minScore = Math.min(...moodScores);
    
    return (
      <View style={styles.moodChartContainer}>
        <View style={styles.moodChartLine}>
          {moodScores.map((score, index) => (
            <View key={index} style={styles.moodChartPoint}>
              <View 
                style={[
                  styles.moodChartDot,
                  { 
                    backgroundColor: score >= 7 ? '#4CAF50' : 
                                   score >= 5 ? '#FF9800' : '#F44336',
                    height: (score / maxScore) * 30
                  }
                ]} 
              />
            </View>
          ))}
        </View>
      </View>
    );
  };

  // Extract weekly themes from reflections
  const extractWeeklyThemes = (weekData: any[]) => {
    const themes: string[] = [];
    const reflections = weekData
      .filter(checkin => checkin.reflection && checkin.reflection.length > 10)
      .map(checkin => checkin.reflection.toLowerCase());
    
    if (reflections.length === 0) return ["No themes yet"];
    
    // Simple theme extraction based on common words
    const commonWords = ['work', 'family', 'stress', 'joy', 'growth', 'challenge', 'gratitude', 'anxiety'];
    const foundThemes = commonWords.filter(word => 
      reflections.some(reflection => reflection.includes(word))
    );
    
    if (foundThemes.length > 0) {
      return foundThemes.slice(0, 3).map(theme => 
        theme.charAt(0).toUpperCase() + theme.slice(1)
      );
    }
    
    return ["Personal growth", "Self-reflection", "Emotional awareness"];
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

        {/* Enhanced Weekly Summary */}
        {weeklyInsights && (
          <Animatable.View animation="fadeInUp" delay={200} style={styles.weeklyCard}>
            <Text style={styles.cardTitle}>🌱 Your Week's Journey</Text>
            
            {/* Meaningful Weekly Insight */}
            <View style={styles.weeklyInsightContainer}>
              <Text style={styles.weeklyInsightText}>
                {generateWeeklyInsight(weeklyInsights, thisWeekData)}
              </Text>
            </View>

            {/* Mood Journey Summary */}
            <View style={styles.moodJourneyContainer}>
              <Text style={styles.moodJourneyTitle}>Mood Flow This Week</Text>
              <View style={styles.moodJourneyChart}>
                {generateMoodJourneyChart(thisWeekData)}
              </View>
              {weeklyInsights.mostCommonMood && (
                <Text style={styles.moodJourneyInsight}>
                  You were most often feeling {moods.find(m => m.value === weeklyInsights.mostCommonMood.mood)?.label.toLowerCase()}
                </Text>
              )}
            </View>

            {/* Key Themes */}
            <View style={styles.themesContainer}>
              <Text style={styles.themesTitle}>Key Themes</Text>
              <View style={styles.themesList}>
                {extractWeeklyThemes(thisWeekData).slice(0, 3).map((theme, index) => (
                  <View key={index} style={styles.themeItem}>
                    <Text style={styles.themeBullet}>•</Text>
                    <Text style={styles.themeText}>{theme}</Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Check-ins Summary */}
            <View style={styles.summaryStatsContainer}>
              <View style={styles.summaryStat}>
                <Text style={styles.summaryStatNumber}>{weeklyInsights.totalCheckins}</Text>
                <Text style={styles.summaryStatLabel}>Check-ins This Week</Text>
              </View>
              
              {/* STREAMLINE: Body map and voice tracking removed for launch
              {weeklyInsights.bodyMapCount > 0 && (
                <View style={styles.summaryStat}>
                  <Text style={styles.summaryStatNumber}>{weeklyInsights.bodyMapCount}</Text>
                  <Text style={styles.summaryStatLabel}>Body Maps</Text>
                </View>
              )}
              
              {weeklyInsights.voiceCount > 0 && (
                <View style={styles.summaryStat}>
                  <Text style={styles.summaryStatNumber}>{weeklyInsights.voiceCount}</Text>
                  <Text style={styles.summaryStatLabel}>Voice Entries</Text>
                </View>
              )}

              {weeklyInsights.mostCommonPart && (
                <View style={styles.summaryStat}>
                  <Text style={styles.summaryStatText}>
                    {getPartName(weeklyInsights.mostCommonPart.partId)}
                  </Text>
                  <Text style={styles.summaryStatLabel}>Most Active</Text>
                </View>
              )}
              */}
            </View>
          </Animatable.View>
        )}

        {/* Well-being Trajectory */}
        {wellbeingTrajectory && (
          <Animatable.View animation="fadeInUp" delay={400} style={styles.trajectoryCard}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>📈 Your Well-being Journey</Text>
              <View style={styles.scoreContainer}>
                <Text style={styles.scoreNumber}>{wellbeingTrajectory.currentScore}/10</Text>
                <Text style={styles.scoreLabel}>Current Well-being</Text>
              </View>
            </View>
            <Text style={styles.trajectoryDescription}>{wellbeingTrajectory.description}</Text>
            <Text style={styles.trajectoryInterpretation}>{wellbeingTrajectory.interpretation}</Text>
            
            <View style={styles.momentumContainer}>
              <Text style={styles.momentumLabel}>Momentum: {wellbeingTrajectory.momentum}/10</Text>
              <View style={styles.momentumBar}>
                <View style={[styles.momentumFill, { width: `${wellbeingTrajectory.momentum * 10}%` }]} />
              </View>
            </View>

            <View style={styles.nextStepsContainer}>
              <Text style={styles.nextStepsTitle}>Next Steps:</Text>
              {wellbeingTrajectory.nextSteps.map((step: string, index: number) => (
                <Text key={index} style={styles.nextStep}>• {step}</Text>
              ))}
            </View>
          </Animatable.View>
        )}

        {/* Pattern Revelations */}
        {patternRevelations.length > 0 && (
          <Animatable.View animation="fadeInUp" delay={500} style={styles.patternsCard}>
            <Text style={styles.cardTitle}>🔍 What Your Patterns Reveal</Text>
            {patternRevelations.map((pattern, index) => (
              <View key={index} style={styles.patternItem}>
                <View style={styles.patternHeader}>
                  <Text style={styles.patternTitle}>{pattern.pattern}</Text>
                  <View style={styles.impactScore}>
                    <Text style={styles.impactNumber}>{pattern.impact}/10</Text>
                    <Text style={styles.impactLabel}>Impact</Text>
                  </View>
                </View>
                <Text style={styles.patternDescription}>{pattern.description}</Text>
                <Text style={styles.patternSignificance}>{pattern.significance}</Text>
                
                <View style={styles.guidanceContainer}>
                  <Text style={styles.guidanceTitle}>Guidance:</Text>
                  {pattern.guidance.map((guide: string, guideIndex: number) => (
                    <Text key={guideIndex} style={styles.guidanceItem}>💡 {guide}</Text>
                  ))}
                </View>
                
                <Text style={styles.growthOpportunity}>
                  Growth Opportunity: {pattern.growthOpportunity}
                </Text>
              </View>
            ))}
          </Animatable.View>
        )}

        {/* Personalized Recommendations */}
        {personalizedRecommendations.length > 0 && (
          <Animatable.View animation="fadeInUp" delay={600} style={styles.recommendationsCard}>
            <Text style={styles.cardTitle}>🎯 Personalized Recommendations</Text>
            {personalizedRecommendations.map((rec, index) => (
              <View key={index} style={styles.recommendationItem}>
                <View style={styles.recommendationHeader}>
                  <Text style={styles.recommendationTitle}>{rec.title}</Text>
                  <View style={styles.priorityScore}>
                    <Text style={styles.priorityNumber}>{rec.priority}/10</Text>
                    <Text style={styles.priorityLabel}>Priority</Text>
                  </View>
                </View>
                <Text style={styles.recommendationDescription}>{rec.description}</Text>
                <Text style={styles.recommendationReasoning}>{rec.reasoning}</Text>
                
                <View style={styles.actionStepsContainer}>
                  <Text style={styles.actionStepsTitle}>Action Steps:</Text>
                  {rec.actionSteps.map((step: string, stepIndex: number) => (
                    <Text key={stepIndex} style={styles.actionStep}>• {step}</Text>
                  ))}
                </View>
                
                <Text style={styles.expectedOutcome}>
                  Expected Outcome: {rec.expectedOutcome}
                </Text>
              </View>
            ))}
          </Animatable.View>
        )}

        {/* Legacy Personalized Recommendation */}
        {recommendation ? (
          <Animatable.View animation="fadeInUp" delay={700} style={styles.recommendationCard}>
            <Text style={styles.cardTitle}>💡 Additional Insight</Text>
            <Text style={styles.recommendationText}>{recommendation}</Text>
          </Animatable.View>
        ) : (
          <Animatable.View animation="fadeInUp" delay={700} style={styles.placeholderCard}>
            <Text style={styles.placeholderText}>Start journaling to receive personalized insights!</Text>
          </Animatable.View>
        )}

        {/* View History Button */}
        <Animatable.View animation="fadeInUp" delay={600}>
          <TouchableOpacity 
            style={styles.historyButton}
            onPress={() => navigation.navigate('CheckinHistory')}
          >
            <Ionicons name="archive-outline" size={20} color="#fff" />
            <Text style={styles.historyButtonText}>View Full History</Text>
          </TouchableOpacity>
        </Animatable.View>

        {/* STREAMLINE: Complex feature navigation buttons removed for launch
        <Animatable.View animation="fadeInUp" delay={700}>
          <TouchableOpacity 
            style={styles.voiceHistoryButton}
            onPress={() => navigation.navigate('AudioRecordingsHistory')}
          >
            <Ionicons name="mic-outline" size={20} color="#fff" />
            <Text style={styles.voiceHistoryButtonText}>Voice Reflections 🎤</Text>
          </TouchableOpacity>
        </Animatable.View>

        <Animatable.View animation="fadeInUp" delay={800}>
          <TouchableOpacity 
            style={styles.connectionWebButton}
            onPress={() => navigation.navigate('ConnectionWeb')}
          >
            <Ionicons name="git-network-outline" size={20} color="#fff" />
            <Text style={styles.connectionWebButtonText}>Connection Web 🕸️</Text>
          </TouchableOpacity>
        </Animatable.View>
        */}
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
  connectionWebButton: {
    backgroundColor: '#FF6B6B',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 30,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 10,
  },
  connectionWebButtonText: {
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
  // Enhanced weekly summary styles
  weeklyInsightContainer: {
    marginBottom: 16,
  },
  weeklyInsightText: {
    fontSize: 15,
    color: '#444',
    lineHeight: 22,
    fontStyle: 'italic',
  },
  moodJourneyContainer: {
    marginBottom: 16,
  },
  moodJourneyTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#444',
    marginBottom: 8,
  },
  moodJourneyChart: {
    marginBottom: 8,
  },
  moodJourneyInsight: {
    fontSize: 13,
  },
  // Enhanced Insights Styles
  trajectoryCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  scoreContainer: {
    alignItems: 'center',
  },
  scoreNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: '#3399ff',
  },
  scoreLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  trajectoryDescription: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
    marginBottom: 8,
  },
  trajectoryInterpretation: {
    fontSize: 14,
    color: '#555',
    lineHeight: 20,
    marginBottom: 12,
  },
  momentumContainer: {
    marginBottom: 12,
  },
  momentumLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 6,
  },
  momentumBar: {
    height: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  momentumFill: {
    height: '100%',
    backgroundColor: '#4CAF50',
    borderRadius: 4,
  },
  nextStepsContainer: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 12,
  },
  nextStepsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  nextStep: {
    fontSize: 13,
    color: '#555',
    marginBottom: 4,
    lineHeight: 18,
  },
  patternsCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  patternItem: {
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  patternHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  patternTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  impactScore: {
    alignItems: 'center',
  },
  impactNumber: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FF9800',
  },
  impactLabel: {
    fontSize: 11,
    color: '#666',
  },
  patternDescription: {
    fontSize: 14,
    color: '#555',
    lineHeight: 20,
    marginBottom: 6,
  },
  patternSignificance: {
    fontSize: 13,
    color: '#666',
    fontStyle: 'italic',
    marginBottom: 8,
  },
  guidanceContainer: {
    backgroundColor: '#f8f9fa',
    borderRadius: 6,
    padding: 8,
    marginBottom: 8,
  },
  guidanceTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  guidanceItem: {
    fontSize: 12,
    color: '#555',
    marginBottom: 2,
    lineHeight: 16,
  },
  growthOpportunity: {
    fontSize: 13,
    color: '#4CAF50',
    fontWeight: '500',
  },
  recommendationsCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  recommendationItem: {
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  recommendationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  recommendationTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  priorityScore: {
    alignItems: 'center',
  },
  priorityNumber: {
    fontSize: 18,
    fontWeight: '700',
    color: '#E91E63',
  },
  priorityLabel: {
    fontSize: 11,
    color: '#666',
  },
  recommendationDescription: {
    fontSize: 14,
    color: '#555',
    lineHeight: 20,
    marginBottom: 6,
  },
  recommendationReasoning: {
    fontSize: 13,
    color: '#666',
    fontStyle: 'italic',
    marginBottom: 8,
  },
  actionStepsContainer: {
    backgroundColor: '#f8f9fa',
    borderRadius: 6,
    padding: 8,
    marginBottom: 8,
  },
  actionStepsTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  actionStep: {
    fontSize: 12,
    color: '#555',
    marginBottom: 2,
    lineHeight: 16,
  },
  expectedOutcome: {
    fontSize: 13,
    color: '#4CAF50',
    fontWeight: '500',
  },
  moodChartContainer: {
    height: 40,
    marginVertical: 8,
  },
  moodChartLine: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 30,
    paddingHorizontal: 10,
  },
  moodChartPoint: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  moodChartDot: {
    width: 8,
    borderRadius: 4,
    minHeight: 4,
  },
  themesContainer: {
    marginBottom: 16,
  },
  themesTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#444',
    marginBottom: 8,
  },
  themesList: {
    marginLeft: 8,
  },
  themeItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  themeBullet: {
    fontSize: 14,
    color: '#3399ff',
    marginRight: 8,
    marginTop: 1,
  },
  themeText: {
    fontSize: 13,
    color: '#666',
    flex: 1,
  },
  summaryStatsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    marginTop: 8,
  },
  summaryStat: {
    alignItems: 'center',
    marginHorizontal: 8,
    marginVertical: 6,
  },
  summaryStatNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#3399ff',
  },
  summaryStatText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1abc9c',
  },
  summaryStatLabel: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
    textAlign: 'center',
  },
});

// Wrap InsightsScreen with Error Boundary
function InsightsScreenWithErrorBoundary() {
  return (
    <ErrorBoundary componentName="InsightsScreen">
      <InsightsScreen />
    </ErrorBoundary>
  );
}

export default InsightsScreenWithErrorBoundary;