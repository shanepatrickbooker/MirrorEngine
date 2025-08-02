import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import * as Animatable from 'react-native-animatable';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useFocusEffect } from '@react-navigation/native';
import MoodLeaf from '../components/MoodLeaf';
// Removed CircularGrowthMap - using clear summary card instead
import { 
  calculateGrowthMetrics, 
  getPracticeStats, 
  getGrowthTrend 
} from '../utils/emotionalGrowthTracker';
import { getOnboardingState, getOnboardingMessage } from '../utils/onboardingManager';

const CHECKINS_KEY = 'checkins';

const ProgressScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [activeTab, setActiveTab] = useState<'practice' | 'growth'>('practice');
  const [loading, setLoading] = useState(true);
  const [totalCheckins, setTotalCheckins] = useState(0);
  const [onboardingState, setOnboardingState] = useState<any>(null);
  const [showGrowthTab, setShowGrowthTab] = useState(false);
  
  // Practice tab data
  const [practiceStats, setPracticeStats] = useState({
    currentWeekCheckins: 0,
    lastWeekCheckins: 0,
    totalCheckins: 0,
    consistencyMessage: '',
    lastCheckinDate: null as string | null,
    practiceQuality: 'exploring' as 'deepening' | 'building' | 'exploring',
    // Add meaningful progress metrics
    averageMoodScore: 0,
    moodTrend: 'stable' as 'improving' | 'declining' | 'stable',
    reflectionDepth: 0,
    energyPattern: 'balanced' as 'high_energy' | 'low_energy' | 'balanced',
    practiceInsight: '',
    nextStep: ''
  });
  
  // Most frequent mood for leaf symbolism
  const [mostFrequentMood, setMostFrequentMood] = useState<string | null>(null);
  
  // Growth tab data
  const [growthMetrics, setGrowthMetrics] = useState<{
    emotionalHonestyScore: number;
    vocabularyDiversity: number;
    patternRecognitionScore: number;
    reflectionDepthScore: number;
    moodStabilityScore: number;
    themeAwarenessScore: number;
  } | null>(null);
  
  const [growthTrend, setGrowthTrend] = useState({
    trend: 'exploring' as 'growing' | 'integrating' | 'exploring',
    message: '',
    isProgressing: true,
  });

  // Reload data every time the screen comes into focus
  useFocusEffect(
    useCallback(() => {
      loadProgressData();
    }, [])
  );

  const loadProgressData = async () => {
    setLoading(true);
    try {
      // Load onboarding state
      const state = await getOnboardingState();
      setOnboardingState(state);
      setShowGrowthTab(state.growthTabUnlocked || false);
      
      // Load checkins
      const checkinsRaw = await AsyncStorage.getItem(CHECKINS_KEY);
      const checkins = checkinsRaw ? JSON.parse(checkinsRaw) : [];
      setTotalCheckins(checkins.length);
      
      // Load practice stats
      const stats = await getPracticeStats();
      setPracticeStats(stats);
      
      // Calculate most frequent mood
      if (checkins.length > 0) {
        const moodCounts: Record<string, number> = {};
        checkins.forEach((checkin: any) => {
          if (checkin.mood) {
            moodCounts[checkin.mood] = (moodCounts[checkin.mood] || 0) + 1;
          }
        });
        
        const mostFrequent = Object.entries(moodCounts).reduce((a, b) => 
          moodCounts[a[0]] > moodCounts[b[0]] ? a : b
        )[0];
        setMostFrequentMood(mostFrequent);
      }
      
      // Load growth metrics (only if enough entries and growth tab unlocked)
      if (state.growthTabUnlocked) {
        const metrics = await calculateGrowthMetrics(checkins);
        setGrowthMetrics(metrics);
        
        // Load growth trend
        const trend = await getGrowthTrend();
        setGrowthTrend(trend);
      }
    } catch (error) {
      console.error('Error loading progress data:', error);
    }
    setLoading(false);
  };

  const getDaysAgo = (dateString: string | null) => {
    if (!dateString) return 'Never';
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    return `${diffDays} days ago`;
  };

  const getGrowthDimensions = () => {
    if (!growthMetrics) return [];
    
    return [
      {
        label: 'Honesty',
        value: growthMetrics.emotionalHonestyScore,
        color: '#4caf50',
        description: 'Emotional alignment'
      },
      {
        label: 'Vocabulary',
        value: growthMetrics.vocabularyDiversity,
        color: '#2196f3',
        description: 'Emotional range'
      },
      {
        label: 'Patterns',
        value: growthMetrics.patternRecognitionScore,
        color: '#ff9800',
        description: 'Trigger awareness'
      },
      {
        label: 'Depth',
        value: growthMetrics.reflectionDepthScore,
        color: '#9c27b0',
        description: 'Reflection quality'
      },
      {
        label: 'Stability',
        value: growthMetrics.moodStabilityScore,
        color: '#00bcd4',
        description: 'Emotional regulation'
      },
      {
        label: 'Awareness',
        value: growthMetrics.themeAwarenessScore,
        color: '#e91e63',
        description: 'Theme recognition'
      },
    ];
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
        <Text style={styles.title}>Your Progress</Text>
        
        {/* Tab Switcher */}
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'practice' && styles.activeTab]}
            onPress={() => setActiveTab('practice')}
          >
            <Ionicons 
              name="leaf-outline" 
              size={20} 
              color={activeTab === 'practice' ? '#3399ff' : '#666'} 
            />
            <Text style={[styles.tabText, activeTab === 'practice' && styles.activeTabText]}>
              Your Practice
            </Text>
          </TouchableOpacity>
          
          {showGrowthTab && (
            <TouchableOpacity
              style={[styles.tab, activeTab === 'growth' && styles.activeTab]}
              onPress={() => setActiveTab('growth')}
            >
              <Ionicons 
                name="flower-outline" 
                size={20} 
                color={activeTab === 'growth' ? '#3399ff' : '#666'} 
              />
              <Text style={[styles.tabText, activeTab === 'growth' && styles.activeTabText]}>
                Your Growth
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {activeTab === 'practice' ? (
          // Practice Tab - Positive reinforcement without anxiety
          <>
            <Animatable.View animation="fadeIn" style={styles.welcomeCard}>
              <View style={styles.welcomeHeader}>
                <Text style={styles.welcomeTitle}>
                  {practiceStats.consistencyMessage}
                </Text>
                {mostFrequentMood && (
                  <MoodLeaf mood={mostFrequentMood} size={28} />
                )}
              </View>
              <Text style={styles.welcomeSubtitle}>
                Every moment of reflection nurtures your emotional intelligence
              </Text>
            </Animatable.View>

            {/* Weekly Rhythm */}
            <Animatable.View animation="fadeInUp" delay={200} style={styles.card}>
              <View style={styles.cardHeader}>
                <Ionicons name="calendar-outline" size={24} color="#3399ff" />
                <Text style={styles.cardTitle}>Your Weekly Rhythm</Text>
              </View>
              
              <View style={styles.weekGrid}>
                {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, index) => {
                  const today = new Date().getDay();
                  const dayOfWeek = (today - 6 + index + 7) % 7;
                  const hasCheckin = index < practiceStats.currentWeekCheckins;
                  
                  return (
                    <View key={index} style={styles.dayContainer}>
                      <Text style={[styles.dayLabel, { 
                        fontWeight: dayOfWeek === today ? '600' : '400' 
                      }]}>
                        {day}
                      </Text>
                      <View style={[
                        styles.dayCircle, 
                        hasCheckin && styles.dayCircleActive,
                        dayOfWeek === today && styles.dayCircleToday
                      ]}>
                        {hasCheckin && (
                          <Ionicons name="leaf" size={16} color="#fff" />
                        )}
                      </View>
                    </View>
                  );
                })}
              </View>
              
              <View style={styles.practiceQuality}>
                <Ionicons 
                  name={
                    practiceStats.practiceQuality === 'deepening' ? 'water' :
                    practiceStats.practiceQuality === 'building' ? 'flower' : 'sparkles'
                  } 
                  size={20} 
                  color="#3399ff" 
                />
                <Text style={styles.qualityText}>
                  {practiceStats.practiceQuality === 'deepening' 
                    ? "Deep, meaningful reflections"
                    : practiceStats.practiceQuality === 'building'
                    ? "Building your practice"
                    : "Exploring your inner world"}
                </Text>
              </View>
            </Animatable.View>

            {/* Journey Milestones */}
            <Animatable.View animation="fadeInUp" delay={400} style={styles.card}>
              <View style={styles.cardHeader}>
                <Ionicons name="trail-sign-outline" size={24} color="#e91e63" />
                <Text style={styles.cardTitle}>Journey Milestones</Text>
              </View>
              
              <View style={styles.milestoneContainer}>
                {practiceStats.totalCheckins >= 1 && (
                  <View style={styles.milestone}>
                    <Ionicons name="flag" size={20} color="#4caf50" />
                    <Text style={styles.milestoneText}>First reflection</Text>
                  </View>
                )}
                {practiceStats.totalCheckins >= 10 && (
                  <View style={styles.milestone}>
                    <Ionicons name="rose" size={20} color="#e91e63" />
                    <Text style={styles.milestoneText}>Growing awareness</Text>
                  </View>
                )}
                {practiceStats.totalCheckins >= 30 && (
                  <View style={styles.milestone}>
                    <Ionicons name="leaf" size={20} color="#9c27b0" />
                    <Text style={styles.milestoneText}>Deepening practice</Text>
                  </View>
                )}
                {practiceStats.totalCheckins >= 50 && (
                  <View style={styles.milestone}>
                    <Ionicons name="rose" size={20} color="#ff9800" />
                    <Text style={styles.milestoneText}>Blossoming wisdom</Text>
                  </View>
                )}
              </View>
              
              <Text style={styles.journeyStats}>
                {practiceStats.totalCheckins} total reflections • Last check-in {getDaysAgo(practiceStats.lastCheckinDate)}
              </Text>
            </Animatable.View>

            {/* Gentle Wisdom */}
            <Animatable.View animation="fadeInUp" delay={600} style={styles.wisdomCard}>
              <Ionicons name="heart-outline" size={20} color="#ff6b6b" />
              <Text style={styles.wisdomText}>
                {practiceStats.totalCheckins === 0
                  ? "Begin your journey with a single moment of honest reflection"
                  : practiceStats.totalCheckins < 5
                  ? "You're planting seeds of self-awareness. Each reflection helps them grow."
                  : practiceStats.totalCheckins < 20
                  ? "Your emotional intelligence is taking root. Trust the process."
                  : "You're cultivating deep self-knowledge. Honor your unique rhythm."}
              </Text>
            </Animatable.View>
          </>
        ) : (
          // Growth Tab - Natural emotional development visualization
          <>
            {/* Day 4 First View Message */}
            {onboardingState?.currentDay === 4 && onboardingState?.completedSteps?.includes('day4') && (
              <Animatable.View animation="fadeIn" style={styles.onboardingCard}>
                <Ionicons name="sparkles" size={32} color="#3399ff" style={{ alignSelf: 'center', marginBottom: 12 }} />
                <Text style={styles.onboardingCardText}>
                  {getOnboardingMessage(4, 'day4_growth_intro')}
                </Text>
              </Animatable.View>
            )}
            
            {totalCheckins < 5 ? (
              // Not enough data yet
              <Animatable.View animation="fadeIn" style={styles.notEnoughDataCard}>
                <Ionicons name="seedling" size={48} color="#4caf50" />
                <Text style={styles.notEnoughDataTitle}>Your Growth Garden</Text>
                <Text style={styles.notEnoughDataText}>
                  After 5 check-ins, you'll see your emotional growth patterns visualized here.
                  {'\n\n'}
                  {5 - totalCheckins} more reflection{5 - totalCheckins !== 1 ? 's' : ''} to go!
                </Text>
              </Animatable.View>
            ) : (
              <>
                {/* Growth Phase Indicator */}
                <Animatable.View animation="fadeIn" style={styles.growthPhase}>
                  <View style={[styles.phaseBadge, 
                    growthTrend.trend === 'growing' && styles.phaseGrowing,
                    growthTrend.trend === 'integrating' && styles.phaseIntegrating
                  ]}>
                    <Ionicons 
                      name={
                        growthTrend.trend === 'growing' ? 'trending-up' : 
                        growthTrend.trend === 'integrating' ? 'sync-circle' : 'compass'
                      } 
                      size={20} 
                      color="#fff" 
                    />
                    <Text style={styles.phaseText}>
                      {growthTrend.trend === 'growing' ? 'Growing Phase' :
                       growthTrend.trend === 'integrating' ? 'Integration Phase' : 'Exploration Phase'}
                    </Text>
                  </View>
                  <Text style={styles.phaseMessage}>{growthTrend.message}</Text>
                </Animatable.View>

                {/* Growth Summary Card */}
                {growthMetrics && (
                  <Animatable.View animation="fadeInUp" delay={200} style={styles.growthSummaryCard}>
                    <View style={styles.summaryHeader}>
                      <Text style={styles.summaryTitle}>Your Growth Summary</Text>
                      <View style={styles.overallScoreContainer}>
                        <Text style={styles.overallScoreLabel}>Overall Development</Text>
                        <Text style={styles.overallScore}>
                          {Math.round(
                            (growthMetrics.emotionalHonestyScore +
                             growthMetrics.vocabularyDiversity +
                             growthMetrics.patternRecognitionScore +
                             growthMetrics.reflectionDepthScore +
                             growthMetrics.moodStabilityScore +
                             growthMetrics.themeAwarenessScore) / 6
                          )}%
                        </Text>
                      </View>
                    </View>
                    
                    <View style={styles.summaryInsights}>
                      <Text style={styles.insightTitle}>What this means:</Text>
                      {(() => {
                        const avgScore = Math.round(
                          (growthMetrics.emotionalHonestyScore +
                           growthMetrics.vocabularyDiversity +
                           growthMetrics.patternRecognitionScore +
                           growthMetrics.reflectionDepthScore +
                           growthMetrics.moodStabilityScore +
                           growthMetrics.themeAwarenessScore) / 6
                        );
                        
                        if (avgScore < 30) {
                          return (
                            <>
                              <Text style={styles.insightText}>
                                • You're in the early stages of emotional discovery
                              </Text>
                              <Text style={styles.insightText}>
                                • Focus on honestly expressing how you feel
                              </Text>
                              <Text style={styles.insightText}>
                                • Each reflection helps build self-awareness
                              </Text>
                            </>
                          );
                        } else if (avgScore < 60) {
                          return (
                            <>
                              <Text style={styles.insightText}>
                                • You're developing emotional intelligence skills
                              </Text>
                              <Text style={styles.insightText}>
                                • You're starting to recognize patterns in your feelings
                              </Text>
                              <Text style={styles.insightText}>
                                • Keep exploring with curiosity and compassion
                              </Text>
                            </>
                          );
                        } else {
                          return (
                            <>
                              <Text style={styles.insightText}>
                                • You have strong emotional self-awareness
                              </Text>
                              <Text style={styles.insightText}>
                                • You recognize and understand your patterns
                              </Text>
                              <Text style={styles.insightText}>
                                • Continue deepening your practice
                              </Text>
                            </>
                          );
                        }
                      })()}
                    </View>
                    
                    <View style={styles.nextStepsContainer}>
                      <Text style={styles.nextStepsTitle}>Your Next Growth Area:</Text>
                      {(() => {
                        const dimensions = [
                          { name: 'emotional honesty', score: growthMetrics.emotionalHonestyScore },
                          { name: 'emotional vocabulary', score: growthMetrics.vocabularyDiversity },
                          { name: 'pattern recognition', score: growthMetrics.patternRecognitionScore },
                          { name: 'reflection depth', score: growthMetrics.reflectionDepthScore },
                          { name: 'emotional stability', score: growthMetrics.moodStabilityScore },
                          { name: 'theme awareness', score: growthMetrics.themeAwarenessScore },
                        ];
                        const lowestDimension = dimensions.reduce((prev, curr) => 
                          prev.score < curr.score ? prev : curr
                        );
                        
                        return (
                          <Text style={styles.nextStepText}>
                            Try focusing on {lowestDimension.name} in your next few reflections
                          </Text>
                        );
                      })()}
                    </View>
                  </Animatable.View>
                )}

                {/* Named Themes */}
                {onboardingState?.namedThemes && Object.keys(onboardingState.namedThemes).length > 0 && (
                  <Animatable.View animation="fadeInUp" delay={300} style={styles.namedThemesCard}>
                    <Text style={styles.namedThemesTitle}>Your Named Themes</Text>
                    <View style={styles.themeTags}>
                      {Object.entries(onboardingState.namedThemes).map(([key, name]) => (
                        <View key={key} style={styles.themeTag}>
                          <Ionicons name="pricetag-outline" size={14} color="#3399ff" />
                          <Text style={styles.themeTagText}>{name as string}</Text>
                        </View>
                      ))}
                    </View>
                  </Animatable.View>
                )}

                {/* Phrase Anchors */}
                {onboardingState?.phraseAnchors && onboardingState.phraseAnchors.length > 0 && (
                  <Animatable.View animation="fadeInUp" delay={350} style={styles.phraseAnchorsCard}>
                    <Text style={styles.phraseAnchorsTitle}>Your Phrase Anchors</Text>
                    {onboardingState.phraseAnchors.slice(-3).map((anchor: any, index: number) => (
                      <View key={index} style={styles.phraseAnchor}>
                        <Ionicons name="bookmark-outline" size={16} color="#8e44ad" />
                        <Text style={styles.phraseAnchorText}>"{anchor.phrase}"</Text>
                        <Text style={styles.phraseAnchorDate}>
                          {new Date(anchor.date).toLocaleDateString()}
                        </Text>
                      </View>
                    ))}
                  </Animatable.View>
                )}

                {/* Growth Dimensions Explained */}
                <Animatable.View animation="fadeInUp" delay={400}>
                  <Text style={styles.dimensionsTitle}>Your Growth Dimensions</Text>
                  
                  {getGrowthDimensions().map((dim, index) => (
                    <View key={dim.label} style={styles.dimensionCard}>
                      <View style={styles.dimensionHeader}>
                        <View style={styles.dimensionLabelContainer}>
                          <View style={[styles.dimensionDot, { backgroundColor: dim.color }]} />
                          <Text style={styles.dimensionLabel}>{dim.label}</Text>
                        </View>
                        <Text style={styles.dimensionScore}>{dim.value}%</Text>
                      </View>
                      <Text style={styles.dimensionDescription}>
                        {dim.label === 'Honesty' && "How well your emotions and words align"}
                        {dim.label === 'Vocabulary' && "The range of emotions you recognize and express"}
                        {dim.label === 'Patterns' && "Your ability to identify emotional triggers and cycles"}
                        {dim.label === 'Depth' && "The richness and insight in your reflections"}
                        {dim.label === 'Stability' && "Your emotional regulation and balance over time"}
                        {dim.label === 'Awareness' && "Recognition of recurring themes in your life"}
                      </Text>
                      {/* Progress bar for each dimension */}
                      <View style={styles.dimensionProgressContainer}>
                        <View style={styles.dimensionProgressBar}>
                          <View 
                            style={[
                              styles.dimensionProgressFill,
                              { 
                                width: `${dim.value}%`,
                                backgroundColor: dim.color,
                              }
                            ]} 
                          />
                        </View>
                      </View>
                      {/* Natural fluctuation message for lower scores */}
                      {dim.value < 40 && (
                        <Text style={styles.growthEncouragement}>
                          <Ionicons name="information-circle" size={12} color="#666" />{' '}
                          This area is developing naturally - growth isn't always linear
                        </Text>
                      )}
                    </View>
                  ))}
                </Animatable.View>

                {/* Growth Wisdom */}
                <Animatable.View animation="fadeInUp" delay={600} style={styles.growthWisdomCard}>
                  <Ionicons name="infinite" size={20} color="#3399ff" />
                  <Text style={styles.growthWisdomText}>
                    Remember: Emotional growth spirals upward, not in straight lines. 
                    Times of integration are as valuable as times of expansion.
                  </Text>
                </Animatable.View>
              </>
            )}
          </>
        )}

        {/* Body Map History Button */}
        <Animatable.View animation="fadeInUp" delay={600} style={styles.card}>
          <TouchableOpacity
            style={styles.bodyMapHistoryButton}
            onPress={() => navigation.navigate('BodyMapHistory')}
          >
            <View style={styles.bodyMapHistoryContent}>
              <View style={styles.bodyMapHistoryIcon}>
                <Text style={styles.bodyMapHistoryEmoji}>🫀</Text>
              </View>
              <View style={styles.bodyMapHistoryText}>
                <Text style={styles.bodyMapHistoryTitle}>Body Map History</Text>
                <Text style={styles.bodyMapHistorySubtitle}>
                  View your body awareness patterns over time
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#ccc" />
            </View>
          </TouchableOpacity>
        </Animatable.View>

        {/* Parts Work History Button */}
        <Animatable.View animation="fadeInUp" delay={700} style={styles.card}>
          <TouchableOpacity
            style={styles.partsWorkHistoryButton}
            onPress={() => navigation.navigate('PartsWorkHistory')}
          >
            <View style={styles.partsWorkHistoryContent}>
              <View style={styles.partsWorkHistoryIcon}>
                <Text style={styles.partsWorkHistoryEmoji}>🎭</Text>
              </View>
              <View style={styles.partsWorkHistoryText}>
                <Text style={styles.partsWorkHistoryTitle}>Parts Work History</Text>
                <Text style={styles.partsWorkHistorySubtitle}>
                  View your inner parts patterns over time
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#ccc" />
            </View>
          </TouchableOpacity>
        </Animatable.View>

        {/* Visualize Your Journey Section */}
        <Animatable.View animation="fadeInUp" delay={800} style={styles.card}>
          <View style={styles.sectionHeader}>
            <Ionicons name="analytics-outline" size={24} color="#9c27b0" />
            <Text style={styles.sectionTitle}>Visualize Your Journey</Text>
          </View>
          
          {/* Mood Rhythm Button */}
          <TouchableOpacity
            style={styles.moodRhythmButton}
            onPress={() => navigation.navigate('MoodRhythm')}
          >
            <View style={styles.moodRhythmContent}>
              <View style={styles.moodRhythmIcon}>
                <Ionicons name="pulse" size={24} color="#3399ff" />
              </View>
              <View style={styles.moodRhythmText}>
                <Text style={styles.moodRhythmTitle}>Mood Rhythms</Text>
                <Text style={styles.moodRhythmSubtitle}>
                  See your emotional patterns over time
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#ccc" />
            </View>
          </TouchableOpacity>

          {/* Growth Garden Button */}
          <TouchableOpacity
            style={styles.growthGardenButton}
            onPress={() => navigation.navigate('GrowthGarden')}
          >
            <View style={styles.growthGardenContent}>
              <View style={styles.growthGardenIcon}>
                <Text style={styles.growthGardenEmoji}>🌱</Text>
              </View>
              <View style={styles.growthGardenText}>
                <Text style={styles.growthGardenTitle}>Your Growth Garden</Text>
                <Text style={styles.growthGardenSubtitle}>
                  Watch your personal growth bloom
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#ccc" />
            </View>
          </TouchableOpacity>

          {/* Energy Topology Button */}
          <TouchableOpacity
            style={styles.energyTopologyButton}
            onPress={() => navigation.navigate('EnergyTopology')}
          >
            <View style={styles.energyTopologyContent}>
              <View style={styles.energyTopologyIcon}>
                <Text style={styles.energyTopologyEmoji}>🏔️</Text>
              </View>
              <View style={styles.energyTopologyText}>
                <Text style={styles.energyTopologyTitle}>Energy Topology</Text>
                <Text style={styles.energyTopologySubtitle}>
                  Your energy landscape over time
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#ccc" />
            </View>
          </TouchableOpacity>
        </Animatable.View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#f5f7fa' 
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    backgroundColor: '#fff',
    paddingTop: 20,
    paddingHorizontal: 20,
    paddingBottom: 0,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: { 
    fontSize: 28, 
    fontWeight: 'bold', 
    color: '#333',
    marginBottom: 16,
    textAlign: 'center',
  },
  tabContainer: {
    flexDirection: 'row',
    marginTop: 8,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
    gap: 6,
  },
  activeTab: {
    borderBottomColor: '#3399ff',
  },
  tabText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  activeTabText: {
    color: '#3399ff',
    fontWeight: '600',
  },
  content: { 
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 40,
  },
  
  // Practice Tab Styles
  welcomeCard: {
    backgroundColor: '#e8f4fd',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
  },
  welcomeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  welcomeTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1565c0',
    flex: 1,
  },
  welcomeSubtitle: {
    fontSize: 14,
    color: '#0d47a1',
    lineHeight: 20,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 8,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  weekGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  dayContainer: {
    alignItems: 'center',
    gap: 8,
  },
  dayLabel: {
    fontSize: 12,
    color: '#666',
  },
  dayCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dayCircleActive: {
    backgroundColor: '#4caf50',
  },
  dayCircleToday: {
    borderWidth: 2,
    borderColor: '#3399ff',
  },
  practiceQuality: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  qualityText: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
  },
  milestoneContainer: {
    gap: 12,
    marginBottom: 16,
  },
  milestone: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  milestoneText: {
    fontSize: 14,
    color: '#333',
  },
  journeyStats: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    marginTop: 8,
  },
  wisdomCard: {
    backgroundColor: '#fef5e7',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  wisdomText: {
    flex: 1,
    fontSize: 14,
    color: '#795548',
    lineHeight: 20,
  },
  
  // Growth Tab Styles
  notEnoughDataCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 40,
    alignItems: 'center',
    marginTop: 40,
  },
  notEnoughDataTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginTop: 16,
    marginBottom: 12,
  },
  notEnoughDataText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
  growthPhase: {
    alignItems: 'center',
    marginBottom: 24,
  },
  phaseBadge: {
    backgroundColor: '#66bb6a',
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  phaseGrowing: {
    backgroundColor: '#66bb6a',
  },
  phaseIntegrating: {
    backgroundColor: '#ff9800',
  },
  phaseText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  phaseMessage: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  growthSummaryCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  summaryHeader: {
    marginBottom: 16,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  overallScoreContainer: {
    backgroundColor: '#f5f7fa',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  overallScoreLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  overallScore: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#3399ff',
  },
  summaryInsights: {
    marginBottom: 16,
  },
  insightTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  insightText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 4,
  },
  nextStepsContainer: {
    backgroundColor: '#e8f5e9',
    borderRadius: 8,
    padding: 12,
  },
  nextStepsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2e7d32',
    marginBottom: 4,
  },
  nextStepText: {
    fontSize: 14,
    color: '#1b5e20',
    lineHeight: 20,
  },
  dimensionsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  dimensionCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  dimensionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  dimensionLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dimensionDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  dimensionLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  dimensionScore: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  dimensionDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 18,
  },
  growthEncouragement: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
    marginTop: 8,
  },
  growthWisdomCard: {
    backgroundColor: '#e8f5e9',
    borderRadius: 12,
    padding: 16,
    marginTop: 20,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  growthWisdomText: {
    flex: 1,
    fontSize: 14,
    color: '#2e7d32',
    lineHeight: 20,
  },
  dimensionProgressContainer: {
    marginTop: 8,
  },
  dimensionProgressBar: {
    height: 6,
    backgroundColor: '#e0e0e0',
    borderRadius: 3,
    overflow: 'hidden',
  },
  dimensionProgressFill: {
    height: '100%',
    borderRadius: 3,
  },
  
  // Onboarding styles
  onboardingCard: {
    backgroundColor: '#f0f7ff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#cce5ff',
  },
  onboardingCardText: {
    fontSize: 15,
    color: '#1565c0',
    lineHeight: 22,
    textAlign: 'center',
  },
  namedThemesCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  namedThemesTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  themeTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  themeTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f7ff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 4,
  },
  themeTagText: {
    fontSize: 14,
    color: '#3399ff',
    fontWeight: '500',
  },
  phraseAnchorsCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  phraseAnchorsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  phraseAnchor: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
    gap: 8,
  },
  phraseAnchorText: {
    flex: 1,
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
    lineHeight: 20,
  },
  phraseAnchorDate: {
    fontSize: 12,
    color: '#999',
  },
  
  // Body Map History Button Styles
  bodyMapHistoryButton: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  bodyMapHistoryContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bodyMapHistoryIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#f0f8ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  bodyMapHistoryEmoji: {
    fontSize: 24,
  },
  bodyMapHistoryText: {
    flex: 1,
  },
  bodyMapHistoryTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  bodyMapHistorySubtitle: {
    fontSize: 14,
    color: '#666',
  },
  
  // Parts Work History Button Styles
  partsWorkHistoryButton: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  partsWorkHistoryContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  partsWorkHistoryIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#fff0f5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  partsWorkHistoryEmoji: {
    fontSize: 24,
  },
  partsWorkHistoryText: {
    flex: 1,
  },
  partsWorkHistoryTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  partsWorkHistorySubtitle: {
    fontSize: 14,
    color: '#666',
  },
  
  // Visualize Your Journey Section Styles
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  
  // Mood Rhythm Button Styles
  moodRhythmButton: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  moodRhythmContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  moodRhythmIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#f0f8ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  moodRhythmText: {
    flex: 1,
  },
  moodRhythmTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  moodRhythmSubtitle: {
    fontSize: 14,
    color: '#666',
  },
  
  // Growth Garden Button Styles
  growthGardenButton: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginTop: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  growthGardenContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  growthGardenIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#f0fff0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  growthGardenEmoji: {
    fontSize: 24,
  },
  growthGardenText: {
    flex: 1,
  },
  growthGardenTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  growthGardenSubtitle: {
    fontSize: 14,
    color: '#666',
  },

  // Energy Topology Button Styles
  energyTopologyButton: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginTop: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  energyTopologyContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  energyTopologyIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#f0f8ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  energyTopologyEmoji: {
    fontSize: 24,
  },
  energyTopologyText: {
    flex: 1,
  },
  energyTopologyTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  energyTopologySubtitle: {
    fontSize: 14,
    color: '#666',
  },
});

export default ProgressScreen;