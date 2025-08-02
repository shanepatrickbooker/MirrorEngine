import 'react-native-gesture-handler';
import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, TextInput, Button, StyleSheet, Alert, Modal, Pressable, ScrollView, Keyboard, TouchableWithoutFeedback, KeyboardAvoidingView, Platform, SafeAreaView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Sentiment from 'sentiment';
import * as Animatable from 'react-native-animatable';
import { NavigationContainer, useNavigation } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import Ionicons from 'react-native-vector-icons/Ionicons';

// Import your screens (implement these in separate files)
import HomeScreen from './screens/HomeScreen';
import InsightsScreen from './screens/InsightsScreen';
import ProgressScreen from './screens/ProgressScreen';
import SettingsScreen from './screens/SettingsScreen';
import EntryDetailScreen from './screens/EntryDetailScreen';
import CheckinConfirmationScreen from './screens/CheckinConfirmationScreen';
import ThemeDetailScreen from './screens/ThemeDetailScreen';
import PatternViewScreen from './screens/PatternViewScreen';
import ConnectionInsightsScreen from './screens/ConnectionInsightsScreen';
import AdvancedAnalysisScreen from './screens/AdvancedAnalysisScreen';
import QuarterlyReviewScreen from './screens/QuarterlyReviewScreen';
import QuarterlySummaryScreen from './screens/QuarterlySummaryScreen';
import MemoryVaultScreen from './screens/MemoryVaultScreen';
import BodyMapHistoryScreen from './screens/BodyMapHistoryScreen';
import PartsWorkHistoryScreen from './screens/PartsWorkHistoryScreen';
import QuarterlyArchiveScreen from './screens/QuarterlyArchiveScreen';
import WeeklySummaryArchiveScreen from './screens/WeeklySummaryArchiveScreen';
import InsightsHistoryScreen from './screens/InsightsHistoryScreen';
import MoodRhythmScreen from './screens/MoodRhythmScreen';
import GrowthGardenScreen from './screens/GrowthGardenScreen';
import AudioRecordingsHistory from './screens/AudioRecordingsHistory';
import OnboardingScreen from './screens/OnboardingScreen';
import EnergyTopologyScreen from './screens/EnergyTopologyScreen';

// Import voice components
import VoiceRecorder from './components/VoiceRecorder';
import VoiceOptionsModal from './components/VoiceOptionsModal';

// Import photo components
import PhotoPicker from './components/PhotoPicker';

// Import body mapping components
import BodyMapScreen from './components/BodyMapScreen';
import { saveBodyMap, BodyMap } from './utils/bodyMapManager';

// Import parts components
import PartSelector from './components/PartSelector';
import PartsSelectionScreen from './components/PartsSelectionScreen';
import { initializeParts, shouldShowPartsFeature } from './utils/partsManager';

// Import shared utils
import { generatePersonalizedRecommendation, detectThemesByMood, extractPhrases } from './utils/recommendations';
import { updateStreak, getMilestoneMessage, getStreakData } from './utils/streakManager';
import { getInsightPrompt, storeInsightPattern, detectRestModeNeed } from './utils/insightEngine';
import { 
  getOnboardingState, 
  checkOnboardingTriggers, 
  saveNamedTheme, 
  savePhraseAnchor,
  getOnboardingMessage 
} from './utils/onboardingManager';
import { saveStarredInsight } from './utils/insightMemoryVault';
import { 
  shouldShowQuarterlyPrompt, 
  markQuarterlyPromptShown,
  getQuarterlyReviews 
} from './utils/quarterlyReviewManager';
import { getSettings, updateSettings } from './utils/settingsManager';
import DiscoveryIcon from './components/DiscoveryIcon';
import { 
  recordFeatureUsage, 
  shouldShowHint, 
  markHintShown, 
  DISCOVERY_HINTS 
} from './utils/discoveryHints';
import HelpButton from './components/HelpButton';
import { getHelpContent } from './utils/helpContent';
import { 
  getOnboardingSelections, 
  getPrioritizedPromptIds,
  shouldShowDiscoveryHints,
  shouldShowHelpButtons 
} from './utils/onboardingIntegration';
// Audio functionality
import { 
  audioRecorder, 
  saveAudioRecording, 
  transcribeAudio,
  VoiceRecording,
  cleanupInvalidAudioFiles
} from './utils/audioManager';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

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

const reflectionPrompts: Record<string, string> = {
  happy: "What made you feel happy today?",
  sad: "What made today tough?",
  anxious: "What's making you feel anxious?",
  angry: "What triggered your anger?",
  calm: "What helped you feel calm?",
  excited: "What are you excited about?",
  stressed: "What's causing your stress?",
  tired: "Why do you feel tired?",
  grateful: "What are you grateful for today?",
  overwhelmed: "What's making you feel overwhelmed?",
};

const STREAK_KEY = 'streak';
const LAST_CHECKIN_KEY = 'lastCheckIn';
const CHECKINS_KEY = 'checkins';

function isToday(dateString: string) {
  const today = new Date();
  const date = new Date(dateString);
  return (
    date.getFullYear() === today.getFullYear() &&
    date.getMonth() === today.getMonth() &&
    date.getDate() === today.getDate()
  );
}

// Add this mapping for basic paradox detection
const emotionKeywords: Record<string, string[]> = {
  happy: ['sad', 'stressed', 'anxious', 'angry', 'tired', 'overwhelmed', 'upset', 'worried'],
  sad: ['happy', 'excited', 'grateful', 'calm'],
  anxious: ['calm', 'happy', 'excited', 'grateful'],
  angry: ['calm', 'happy', 'grateful'],
  calm: ['stressed', 'anxious', 'angry', 'overwhelmed'],
  excited: ['sad', 'tired', 'stressed', 'anxious'],
  stressed: ['calm', 'happy', 'grateful'],
  tired: ['excited', 'happy', 'energetic'],
  grateful: ['angry', 'sad', 'stressed'],
  overwhelmed: ['calm', 'happy', 'grateful'],
};

// Helper to check for paradox
function hasParadox(mood: string, text: string) {
  if (!text) return false;
  const keywords = emotionKeywords[mood] || [];
  const lowerText = text.toLowerCase();
  return keywords.some(word => lowerText.includes(word));
}

const sentiment = new Sentiment();

function MainTabs() {
  const [isRestMode, setIsRestMode] = useState(false);
  
  useEffect(() => {
    const checkRestMode = async () => {
      const settings = await getSettings();
      setIsRestMode(settings.restMode || false);
    };
    checkRestMode();
  }, []);
  
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: isRestMode ? '#9b88a5' : '#3399ff',
        tabBarInactiveTintColor: isRestMode ? '#4a4557' : '#888',
        tabBarStyle: { 
          paddingBottom: 4, 
          height: 60,
          backgroundColor: isRestMode ? '#1a1621' : '#fff',
          borderTopColor: isRestMode ? '#2a2331' : '#e0e0e0'
        },
        tabBarIcon: ({ color, size }) => {
          let iconName: React.ComponentProps<typeof Ionicons>['name'] = 'ellipse';
          if (route.name === 'Home') iconName = 'home-outline';
          if (route.name === 'Insights') iconName = 'bar-chart-outline';
          if (route.name === 'Progress') iconName = 'trending-up-outline';
          if (route.name === 'Settings') iconName = 'settings-outline';
          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      {!isRestMode && <Tab.Screen name="Insights" component={InsightsScreen} />}
      {!isRestMode && <Tab.Screen name="Progress" component={ProgressScreen} />}
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
}

function RootNavigator() {
  const [isLoading, setIsLoading] = useState(true);
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);

  useEffect(() => {
    checkOnboardingStatus();
    
    // Listen for changes to onboarding state
    const interval = setInterval(checkOnboardingStatus, 1000);
    return () => clearInterval(interval);
  }, []);

  const checkOnboardingStatus = async () => {
    try {
      const onboardingState = await AsyncStorage.getItem('@MirrorEngine:onboardingState');
      console.log('RootNavigator: Raw onboarding state:', onboardingState);
      
      if (onboardingState) {
        const parsed = JSON.parse(onboardingState);
        console.log('RootNavigator: Parsed onboarding state:', parsed);
        const isCompleted = parsed.completed || false;
        console.log('RootNavigator: Is onboarding completed?', isCompleted);
        setHasCompletedOnboarding(isCompleted);
      } else {
        console.log('RootNavigator: No onboarding state found, setting to false');
        setHasCompletedOnboarding(false);
      }
      
      // Removed audio cleanup from startup to prevent performance issues
      // Audio cleanup will be handled when needed during app usage
    } catch (error) {
      console.error('RootNavigator: Error checking onboarding status:', error);
      setHasCompletedOnboarding(false);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' }}>
        <Text style={{ fontSize: 18, color: '#666' }}>Loading...</Text>
      </View>
    );
  }

  return (
    <Stack.Navigator 
      screenOptions={({ route }) => ({
        headerShown: route.name !== 'MainTabs' && route.name !== 'Onboarding',
        headerStyle: {
          backgroundColor: '#fff',
          elevation: 0,
          shadowOpacity: 0,
        },
        headerTintColor: '#333',
        headerTitleStyle: {
          fontWeight: '600',
          fontSize: 18,
        },
        headerBackTitle: 'Back',
      })}
    >
      {!hasCompletedOnboarding ? (
        <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      ) : (
        <>
          <Stack.Screen name="MainTabs" component={MainTabs} />
          <Stack.Screen name="Onboarding" component={OnboardingScreen} />
          <Stack.Screen 
            name="EntryDetail" 
            component={EntryDetailScreen}
            options={{ title: 'Entry Details' }}
          />
          <Stack.Screen 
            name="ThemeDetail" 
            component={ThemeDetailScreen}
            options={{ title: 'Theme Analysis' }}
          />
          <Stack.Screen 
            name="CheckinConfirmation" 
            component={CheckinConfirmationScreen}
            options={{ title: 'Check-in Complete' }}
          />
          <Stack.Screen 
            name="PatternView" 
            component={PatternViewScreen}
            options={{ title: 'Patterns' }}
          />
          <Stack.Screen 
            name="ConnectionInsights" 
            component={ConnectionInsightsScreen}
            options={{ title: 'Connection Insights' }}
          />
          <Stack.Screen 
            name="AdvancedAnalysis" 
            component={AdvancedAnalysisScreen}
            options={{ title: 'Advanced Analysis' }}
          />
          <Stack.Screen 
            name="QuarterlyReview" 
            component={QuarterlyReviewScreen}
            options={{ title: 'Quarterly Review' }}
          />
          <Stack.Screen 
            name="QuarterlySummary" 
            component={QuarterlySummaryScreen}
            options={{ title: 'Review Summary' }}
          />
          <Stack.Screen 
            name="MemoryVault" 
            component={MemoryVaultScreen}
            options={{ title: 'Memory Vault' }}
          />
          <Stack.Screen 
            name="BodyMapHistory" 
            component={BodyMapHistoryScreen}
            options={{ title: 'Body Map History' }}
          />
          <Stack.Screen 
            name="PartsWorkHistory" 
            component={PartsWorkHistoryScreen}
            options={{ title: 'Parts Work History' }}
          />
          <Stack.Screen 
            name="QuarterlyArchive" 
            component={QuarterlyArchiveScreen}
            options={{ title: 'Quarterly Review Archive' }}
          />
          <Stack.Screen 
            name="WeeklySummaryArchive" 
            component={WeeklySummaryArchiveScreen}
            options={{ title: 'Weekly Summary Archive' }}
          />
          <Stack.Screen 
            name="InsightsHistory" 
            component={InsightsHistoryScreen}
            options={{ title: 'Reflection History' }}
          />
          <Stack.Screen 
            name="MoodRhythm" 
            component={MoodRhythmScreen}
            options={{ title: 'Mood Rhythm' }}
          />
          <Stack.Screen 
            name="GrowthGarden" 
            component={GrowthGardenScreen}
            options={{ title: 'Growth Garden' }}
          />
          <Stack.Screen 
            name="AudioRecordingsHistory" 
            component={AudioRecordingsHistory}
            options={{ title: 'Voice Reflections' }}
          />
          <Stack.Screen 
            name="EnergyTopology" 
            component={EnergyTopologyScreen}
            options={{ title: 'Energy Topology' }}
          />
        </>
      )}
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <RootNavigator />
    </NavigationContainer>
  );
}

// Move the old App content to a separate component that we'll use in HomeScreen
export function CheckinFlow({ mode, onComplete }: { mode?: 'quick' | 'full' | null; onComplete?: () => void }) {
  const navigation = useNavigation<any>();
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [currentMode, setCurrentMode] = useState<'quick' | 'full'>(mode || 'full');
  const [thoughts, setThoughts] = useState('');
  const [reflection, setReflection] = useState('');
  const [showReflection, setShowReflection] = useState(false);
  const [saved, setSaved] = useState(false);
  const [insight, setInsight] = useState<string | null>(null);
  const [todayCheckins, setTodayCheckins] = useState<any[]>([]);
  const [showTodayLog, setShowTodayLog] = useState(false);
  const [showWeeklySummary, setShowWeeklySummary] = useState(false);
  const [weeklyData, setWeeklyData] = useState<any[]>([]);
  const [semanticThemeInsight, setSemanticThemeInsight] = useState<string | null>(null);
  const [recommendation, setRecommendation] = useState<string | null>(null);
  const [currentStreak, setCurrentStreak] = useState(0);
  // Removed streakStatus - no anxiety-inducing warnings
  const [showMilestone, setShowMilestone] = useState<string | null>(null);
  const [insightPrompt, setInsightPrompt] = useState<{ prompt: string; promptId: string; insightTag: string; } | null>(null);
  const [onboardingState, setOnboardingState] = useState<any>(null);
  const [showOnboardingPrompt, setShowOnboardingPrompt] = useState<any>(null);
  const [showContinuityPrompt, setShowContinuityPrompt] = useState(false);
  const [previousTopic, setPreviousTopic] = useState('');
  const [showThemeNaming, setShowThemeNaming] = useState(false);
  const [patternToName, setPatternToName] = useState<any>(null);
  const [themeName, setThemeName] = useState('');
  const [showPhrasePrompt, setShowPhrasePrompt] = useState(false);
  const [phraseAnchor, setPhraseAnchor] = useState('');
  const [showQuarterlyPrompt, setShowQuarterlyPrompt] = useState(false);
  const [isRestMode, setIsRestMode] = useState(false);
  
  // Discovery hints states
  const [showVoiceHint, setShowVoiceHint] = useState(false);
  const [showThemesHint, setShowThemesHint] = useState(false);
  const [showRestModeHint, setShowRestModeHint] = useState(false);
  const [showInsightHint, setShowInsightHint] = useState(false);
  
  // Onboarding integration states
  const [showHelpButtons, setShowHelpButtons] = useState(false);
  const [showDiscoveryHints, setShowDiscoveryHints] = useState(false);
  
  // Voice recording states
  const [isRecording, setIsRecording] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [audioPath, setAudioPath] = useState<string | null>(null);
  const [showVoiceOptions, setShowVoiceOptions] = useState(false);
  const [transcribedText, setTranscribedText] = useState('');
  
  // Photo states
  const [photos, setPhotos] = useState<string[]>([]);
  
  // TEMPORARILY DISABLED: Audio recorder instance
  // const audioRecorder = useRef(new AudioRecorder()).current;

  // Body mapping states
  const [showBodyMap, setShowBodyMap] = useState(false);
  const [currentEntryId, setCurrentEntryId] = useState<string | null>(null);

  // Parts states
  const [showPartSelector, setShowPartSelector] = useState(false);
  const [showPartsFeature, setShowPartsFeature] = useState(false);
  const [showPartsSelection, setShowPartsSelection] = useState(false);
  const [selectedPartId, setSelectedPartId] = useState<string | null>(null);

  // Helper to extract topic from entry
  function extractTopic(entry: any): string {
    const text = `${entry.reflection || ''} ${entry.thoughts || ''}`.toLowerCase();
    const themes = ['work', 'relationship', 'health', 'family', 'stress', 'anxiety'];
    
    for (const theme of themes) {
      if (text.includes(theme)) return theme;
    }
    
    return entry.mood || 'your feelings';
  }

  // Load check-ins and compute insights
  // Helper to generate semantic theme insight (stub implementation)
  function generateSemanticThemeInsight(checkins: any[]): string | null {
    if (!checkins.length) return null;
    // Example: Detect most common mood and return a theme insight
    const moodCounts: Record<string, number> = {};
    checkins.forEach(c => {
      moodCounts[c.mood] = (moodCounts[c.mood] || 0) + 1;
    });
    const mostCommonMood = Object.entries(moodCounts).sort((a, b) => b[1] - a[1])[0]?.[0];
    if (mostCommonMood) {
      return `A recurring theme this week: feeling ${mostCommonMood}.`;
    }
    return null;
  }

  useEffect(() => {
    const loadData = async () => {
      // Check Rest Mode setting
      const settings = await getSettings();
      setIsRestMode(settings.restMode || false);
      
      const checkinsRaw = await AsyncStorage.getItem(CHECKINS_KEY);
      const checkins = checkinsRaw ? JSON.parse(checkinsRaw) : [];
      setInsight(generateTimeInsight(checkins));
      const todaysEntries = checkins.filter((c: any) => isToday(c.date));
      console.log('Loading today entries:', todaysEntries.length, 'voice entries:', 
        todaysEntries.filter((c: any) => c.entryType === 'voice').length);
      setTodayCheckins(todaysEntries);
      setSemanticThemeInsight(generateSemanticThemeInsight(checkins));
      
      // Load streak data
      const streakData = await getStreakData();
      setCurrentStreak(streakData.currentStreak);
      
      // Load onboarding state
      const state = await getOnboardingState();
      setOnboardingState(state);
      
      // Check for Day 1 continuity prompt
      if (state.currentDay >= 1 && checkins.length === 1 && !state.completedSteps.includes('day1_prompt')) {
        const lastEntry = checkins[checkins.length - 1];
        const topic = extractTopic(lastEntry);
        setPreviousTopic(topic);
        setShowContinuityPrompt(true);
      }
      
      // Check for quarterly review prompt
      const shouldShowQuarterly = await shouldShowQuarterlyPrompt();
      if (shouldShowQuarterly) {
        setShowQuarterlyPrompt(true);
      }
      
      // Check for discovery hints and help buttons based on onboarding
      const shouldShowDiscovery = await shouldShowDiscoveryHints();
      const shouldShowHelp = await shouldShowHelpButtons();
      
      setShowDiscoveryHints(shouldShowDiscovery);
      setShowHelpButtons(shouldShowHelp);
      
      if (shouldShowDiscovery) {
        const voiceHintShouldShow = await shouldShowHint('voice_recording');
        const themesHintShouldShow = await shouldShowHint('themes');
        const restModeHintShouldShow = await shouldShowHint('rest_mode');
        const insightHintShouldShow = await shouldShowHint('insight_engine');
        
        setShowVoiceHint(voiceHintShouldShow);
        setShowThemesHint(themesHintShouldShow);
        setShowRestModeHint(restModeHintShouldShow);
        setShowInsightHint(insightHintShouldShow);
      }

      // Initialize parts system and check if feature should be shown
      await initializeParts();
      const shouldShowParts = await shouldShowPartsFeature();
      setShowPartsFeature(shouldShowParts);
    };
    loadData();
  }, [saved]);

  useEffect(() => {
    const loadWeekly = async () => {
      const checkinsRaw = await AsyncStorage.getItem(CHECKINS_KEY);
      const checkins = checkinsRaw ? JSON.parse(checkinsRaw) : [];
      // Get last 7 days, sorted oldest to newest
      const sorted = [...checkins].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
      setWeeklyData(sorted.slice(-7));
    };
    if (showWeeklySummary) loadWeekly();
  }, [showWeeklySummary, saved]);

  const handleMoodSelect = async (mood: string) => {
    setSelectedMood(mood);
    setShowReflection(true);
    setReflection('');
    
    // Show insight prompts after onboarding completion
    const onboardingSelections = await getOnboardingSelections();
    if (onboardingSelections) {
      try {
        const prompt = await getInsightPrompt();
        setInsightPrompt(prompt);
        // Record feature usage for discovery hints
        await recordFeatureUsage('insight_engine');
      } catch (error) {
        console.log('Error getting insight prompt:', error);
        setInsightPrompt(null);
      }
    }
  };

  const handleSkip = () => {
    setShowReflection(false);
    setReflection('');
    setInsightPrompt(null);
  };
  
  // TEMPORARILY DISABLED: Voice recording handlers
  const handleStartRecording = async () => {
    try {
      console.log('Starting voice recording...');
      setIsRecording(true);
      setRecordingDuration(0);
      
      // Record feature usage for discovery hints
      await recordFeatureUsage('voice_recording');
      
      // Start real recording
      const audioPath = await audioRecorder.startRecording((duration) => {
        setRecordingDuration(duration);
      });
      setAudioPath(audioPath);
      
      console.log('Voice recording started:', audioPath);
    } catch (error) {
      console.error('Failed to start recording:', error);
      Alert.alert('Recording Error', 'Failed to start voice recording. Please try again.');
      setIsRecording(false);
    }
  };
  
  const handleStopRecording = async () => {
    try {
      console.log('Stopping voice recording...');
      setIsRecording(false);
      
      // Stop real recording
      const result = await audioRecorder.stopRecording();
      if (result) {
        console.log('Voice recording stopped:', result);
        setAudioPath(result.path);
        setRecordingDuration(result.duration);
        setShowVoiceOptions(true);
      } else {
        console.error('Failed to stop recording');
        Alert.alert('Recording Error', 'Failed to stop recording. Please try again.');
      }
    } catch (error) {
      console.error('Failed to stop recording:', error);
      Alert.alert('Recording Error', 'Failed to stop recording. Please try again.');
      setIsRecording(false);
    }
  };
  
  const handleSaveVoiceOnly = async () => {
    try {
      console.log('Saving voice-only recording...');
      setShowVoiceOptions(false);
      
      // Save the check-in with real voice reference
      if (audioPath) {
        handleSave(audioPath);
      } else {
        Alert.alert('Error', 'No audio recording found. Please try recording again.');
      }
    } catch (error) {
      console.error('Failed to save voice recording:', error);
      Alert.alert('Error', 'Failed to save voice recording. Please try again.');
    }
  };
  
  const handleTranscribe = async () => {
    // Mock transcription
    setShowVoiceOptions(false);
    Alert.alert('Transcribing...', 'Converting your voice to text...');
    
    // Simulate transcription delay
    setTimeout(() => {
      const mockTranscription = "This is a mock transcription for testing voice icon display.";
      setReflection(mockTranscription);
      setTranscribedText(mockTranscription);
      setShowVoiceOptions(false);
      
      // Save the check-in with mock voice reference
      setTimeout(() => {
        handleSave('mock_voice_id');
      }, 100);
    }, 2000);
  };
  
  const handleRerecord = async () => {
    try {
      console.log('Starting new recording...');
      setShowVoiceOptions(false);
      setAudioPath(null);
      setRecordingDuration(0);
      setTranscribedText('');
      
      // Start recording again
      await handleStartRecording();
    } catch (error) {
      console.error('Failed to start new recording:', error);
      Alert.alert('Recording Error', 'Failed to start new recording. Please try again.');
    }
  };

  // Body mapping handlers
  const handleBodyMapPress = () => {
    if (currentEntryId) {
      setShowBodyMap(true);
      // Record body mapping usage for discovery hints
      recordFeatureUsage('body_mapping');
    }
  };

  const handleBodyMapSave = async (bodyMap: BodyMap) => {
    try {
      await saveBodyMap(bodyMap);
      // After body map, save the check-in with all data
      handleSave();
    } catch (error) {
      console.error('Failed to save body map:', error);
      // Don't show error to user - body mapping is optional
    }
  };

  const handleBodyMapClose = () => {
    setShowBodyMap(false);
  };

  // Parts handlers
  const handlePartSelectorPress = () => {
    if (currentEntryId) {
      setShowPartSelector(true);
      // Record parts usage for discovery hints
      recordFeatureUsage('parts_recognition');
    }
  };

  const handlePartSelect = async (partId: string | null) => {
    if (partId && currentEntryId) {
      try {
        // Update the check-in entry with the part ID
        const checkinsRaw = await AsyncStorage.getItem(CHECKINS_KEY);
        const checkins = checkinsRaw ? JSON.parse(checkinsRaw) : [];
        
        const updatedCheckins = checkins.map((checkin: any) => {
          if (checkin.id === currentEntryId) {
            return { ...checkin, partId };
          }
          return checkin;
        });
        
        await AsyncStorage.setItem(CHECKINS_KEY, JSON.stringify(updatedCheckins));
        
        if (partId) {
          Alert.alert('🎭 Part Tagged', 'Your reflection has been tagged with this part.');
        }
      } catch (error) {
        console.error('Failed to update check-in with part:', error);
        // Don't show error to user - parts are optional
      }
    }
  };

  const handlePartSelectorClose = () => {
    setShowPartSelector(false);
  };

  const handlePartsSelectionSave = (partId: string | null) => {
    setSelectedPartId(partId);
    setShowPartsSelection(false);
    // After parts selection, show body map
    setShowBodyMap(true);
  };

  // Save check-in (always add, never overwrite)
  const handleSave = async (voiceId?: string) => {
    const combinedText = `${reflection} ${thoughts}`.trim();

    // Paradox detection (keywords)
    if (
      selectedMood &&
      combinedText.length > 0 &&
      hasParadox(selectedMood, combinedText)
    ) {
      Alert.alert(
        "Just checking in…",
        `Your message sounds a bit different from "${moods.find(m => m.value === selectedMood)?.label}". Would you like to reconsider your emotion selection?`,
        [
          { text: "Keep as is", style: "cancel", onPress: () => actuallySave(voiceId) },
          { text: "Change emotion", style: "default" }
        ]
      );
      return;
    }

    // Sentiment analysis for emotional self-deception
    if (selectedMood && combinedText.length > 0) {
      const sentimentResult = analyzeSentiment(combinedText);
      const moodSentiment: Record<string, 'positive' | 'negative' | 'neutral'> = {
        happy: 'positive',
        excited: 'positive',
        grateful: 'positive',
        calm: 'positive',
        sad: 'negative',
        angry: 'negative',
        stressed: 'negative',
        anxious: 'negative',
        tired: 'negative',
        overwhelmed: 'negative',
      };
      const expected = moodSentiment[selectedMood];
      if (
        (expected === 'positive' && sentimentResult === 'negative') ||
        (expected === 'negative' && sentimentResult === 'positive')
      ) {
        Alert.alert(
          "Gentle check-in",
          `We noticed your words express something a little different from "${moods.find(m => m.value === selectedMood)?.label}". It's completely normal to feel mixed emotions. Would you like to adjust your emotion selection, or keep it as is?`,
          [
            { text: "Keep as is", style: "cancel", onPress: () => actuallySave(voiceId) },
            { text: "Change emotion", style: "default" }
          ]
        );
        return;
      }
      // Special case: calm but text is chaotic
      if (
        selectedMood === 'calm' &&
        /chaos|overwhelm|busy|frantic|hectic/.test(combinedText.toLowerCase())
      ) {
        Alert.alert(
          "Gentle check-in",
          `You chose "Calm", but your message mentions chaos or overwhelm. If that's not quite right, feel free to update your emotion. If it is, that's okay too!`,
          [
            { text: "Keep as is", style: "cancel", onPress: () => actuallySave(voiceId) },
            { text: "Change emotion", style: "default" }
          ]
        );
        return;
      }
    }

    actuallySave(voiceId);
  };

  const actuallySave = async (voiceId?: string) => {
    const now = new Date();
    const nowStr = now.toISOString();

    // Save check-in history
    const checkinsRaw = await AsyncStorage.getItem(CHECKINS_KEY);
    const checkins = checkinsRaw ? JSON.parse(checkinsRaw) : [];
    
    // Get quarterly metadata
    const quarterlyReviews = await getQuarterlyReviews();
    const currentQuarterReview = quarterlyReviews[quarterlyReviews.length - 1];
    const currentQuarter = Math.floor((now.getMonth() / 3)) + 1;
    
    const entryId = `entry_${nowStr}_${Math.random().toString(36).substr(2, 9)}`;
    
    const newCheckin = {
      id: entryId,
      date: nowStr,
      mood: selectedMood,
      hour: now.getHours(),
      minute: now.getMinutes(),
      reflection,
      thoughts,
      promptUsed: insightPrompt?.promptId,
      insightTags: insightPrompt ? [insightPrompt.insightTag] : [],
      // Add parts work metadata
      partId: selectedPartId,
      // Add quarterly metadata
      quarterMetadata: {
        currentQuarter,
        currentYear: now.getFullYear(),
        growthFocus: currentQuarterReview?.sections?.nextSeasonCompass?.growthWords?.[0] || null,
        quarterReviewCompleted: currentQuarterReview?.date || null,
        daysSinceQuarterReview: currentQuarterReview ? 
          Math.floor((now.getTime() - new Date(currentQuarterReview.date).getTime()) / (1000 * 60 * 60 * 24)) : null
      },
      // Add Rest Mode metadata
      restMode: isRestMode,
      // Add voice metadata
      entryType: voiceId ? 'voice' : 'text',
      voiceId: voiceId || null,
      voiceDuration: voiceId ? recordingDuration : null,
      // Add photo metadata
      photos: photos.length > 0 ? photos : null
    };
    checkins.push(newCheckin);
    await AsyncStorage.setItem(CHECKINS_KEY, JSON.stringify(checkins));
    
    console.log('Check-in saved:', {
      mood: newCheckin.mood,
      entryType: newCheckin.entryType,
      voiceId: newCheckin.voiceId,
      reflection: newCheckin.reflection?.substring(0, 50) + '...',
      totalCheckins: checkins.length
    });
    
    // Track insight prompt usage
    if (insightPrompt) {
      await storeInsightPattern(insightPrompt.promptId, reflection);
    }
    setInsight(generateTimeInsight(checkins));
    setTodayCheckins(checkins.filter((c: any) => isToday(c.date)));
    setRecommendation(generatePersonalizedRecommendation(checkins));

    // Update streak
    const { newStreak, milestone } = await updateStreak();
    setCurrentStreak(newStreak);
    
    // Show milestone celebration if achieved
    if (milestone) {
      const message = getMilestoneMessage(milestone);
      if (message) {
        setShowMilestone(message);
        setTimeout(() => setShowMilestone(null), 15000); // Extended to 15 seconds
      }
    }
    
    // No longer updating streak status - removed anxiety elements
    
    // Check if Rest Mode should be suggested
    const needsRestMode = await detectRestModeNeed(checkins);
    if (needsRestMode && !isRestMode) {
      setTimeout(() => {
        Alert.alert(
          '🌙 Rest Mode Available',
          'It seems like you\'ve been going through a challenging time. Rest Mode offers a gentler, non-evaluative space for your reflections - no growth metrics or pattern analysis.\n\nWould you like to enable Rest Mode?',
          [
            { text: 'Not Now', style: 'cancel' },
            { 
              text: 'Enable Rest Mode', 
              onPress: async () => {
                await updateSettings({ restMode: true });
                setIsRestMode(true);
                Alert.alert(
                  'Rest Mode Enabled',
                  'You\'re now in a gentle space for reflection. You can turn this off anytime in Settings when you\'re ready.',
                  [{ text: 'OK' }]
                );
                // Record Rest Mode usage for discovery hints
                await recordFeatureUsage('rest_mode');
              }
            }
          ]
        );
      }, 2000); // Delay to not overwhelm after saving
    }

    setSelectedMood(null);
    setThoughts('');
    setReflection('');
    setShowReflection(false);
    setInsightPrompt(null);
    setSaved(true);
    setCurrentEntryId(entryId); // Set entry ID for body mapping
    setTimeout(() => {
      setSaved(false);
      setCurrentEntryId(null); // Clear entry ID when saved state is cleared
    }, 15000); // Extended to 15 seconds to give more time for interactions
    
    // Reset voice states
    setAudioPath(null);
    setRecordingDuration(0);
    setTranscribedText('');
    
    // Check onboarding triggers
    const onboardingCheck = await checkOnboardingTriggers(checkins);
    if (onboardingCheck.shouldShowPrompt) {
      setShowOnboardingPrompt(onboardingCheck);
      
      // Handle specific prompt types
      if (onboardingCheck.promptType === 'day2_pattern' && onboardingCheck.promptData?.pattern) {
        setPatternToName(onboardingCheck.promptData.pattern);
        setShowThemeNaming(true);
      } else if (onboardingCheck.promptType === 'day3_phrase') {
        setShowPhrasePrompt(true);
      }
    }

    // If in quick mode, call onComplete callback
    if (currentMode === 'quick' && onComplete) {
      onComplete();
    }
  };

  // --- UI ---
  return (
    <SafeAreaView style={[styles.container, isRestMode && styles.containerRestMode]}>
      <KeyboardAvoidingView 
        style={{ flex: 1 }} 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <ScrollView contentContainerStyle={[styles.scrollContent, isRestMode && styles.scrollContentRestMode]} keyboardShouldPersistTaps="handled">
            {/* Gentle Practice Reminder - No streak pressure - Hidden in Rest Mode */}
            {currentStreak > 0 && !isRestMode && (
              <View style={styles.streakContainer}>
                <Text style={styles.streakEmoji}>✨</Text>
                <View style={styles.streakInfo}>
                  <Text style={styles.streakNumber}>{currentStreak}</Text>
                  <Text style={styles.streakLabel}>days of practice</Text>
                </View>
              </View>
            )}

            {/* Milestone Celebration - Hidden in Rest Mode */}
            {showMilestone && !isRestMode && (
              <Animatable.View 
                animation="bounceIn" 
                style={styles.milestoneContainer}
              >
                <Text style={styles.milestoneText}>{showMilestone}</Text>
              </Animatable.View>
            )}

            {/* Day 1 Continuity Prompt */}
            {showContinuityPrompt && (
              <View style={styles.continuityPrompt}>
                <Text style={styles.continuityText}>
                  Welcome back. Would you like to continue what you reflected on yesterday, or start something new?
                </Text>
                <View style={styles.continuityButtons}>
                  <TouchableOpacity 
                    style={[styles.continuityButton, styles.continuePrevious]}
                    onPress={() => {
                      setShowContinuityPrompt(false);
                      // Pre-fill with previous topic hint
                      setReflection(`Continuing my thoughts about ${previousTopic}...`);
                    }}
                  >
                    <Text style={styles.continueButtonText}>Continue previous topic</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.continuityButton, styles.startFresh]}
                    onPress={() => setShowContinuityPrompt(false)}
                  >
                    <Text style={styles.freshButtonText}>Start fresh today</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            <Text style={[styles.title, isRestMode && styles.titleRestMode]}>
              {isRestMode ? 'Take a moment to check in' : 'How are you feeling right now?'}
            </Text>

            {/* Check-in Type Toggle */}
            <Animatable.View animation="fadeInUp" delay={100} style={styles.checkinTypeContainer}>
              <Text style={styles.checkinTypeLabel}>Check-in Type:</Text>
              <View style={styles.checkinTypeToggle}>
                <TouchableOpacity
                  style={[
                    styles.checkinTypeButton,
                    currentMode === 'quick' && styles.checkinTypeButtonActive
                  ]}
                  onPress={() => setCurrentMode('quick')}
                >
                  <Ionicons 
                    name="flash" 
                    size={16} 
                    color={currentMode === 'quick' ? '#fff' : '#666'} 
                  />
                  <Text style={[
                    styles.checkinTypeButtonText,
                    currentMode === 'quick' && styles.checkinTypeButtonTextActive
                  ]}>
                    Quick
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.checkinTypeButton,
                    currentMode === 'full' && styles.checkinTypeButtonActive
                  ]}
                  onPress={() => setCurrentMode('full')}
                >
                  <Ionicons 
                    name="compass" 
                    size={16} 
                    color={currentMode === 'full' ? '#fff' : '#666'} 
                  />
                  <Text style={[
                    styles.checkinTypeButtonText,
                    currentMode === 'full' && styles.checkinTypeButtonTextActive
                  ]}>
                    Full
                  </Text>
                </TouchableOpacity>
              </View>
              <Text style={styles.checkinTypeDescription}>
                {currentMode === 'quick' 
                  ? 'Just mood + optional note (30 seconds)' 
                  : 'Complete reflection with Parts Work & Body Map (3-5 minutes)'
                }
              </Text>
            </Animatable.View>
          {insight && !isRestMode && (
            <View style={styles.insightContainer}>
              <Text style={styles.insightText}>{insight}</Text>
              <View style={styles.insightActions}>
                <TouchableOpacity
                  style={styles.starButton}
                  onPress={async () => {
                    try {
                      await saveStarredInsight({
                        date: new Date().toISOString(),
                        insight: insight,
                        emotion: selectedMood || 'unknown',
                        context: 'Time-based insight from daily check-in',
                        source: 'insight_engine',
                        sourceId: 'time_insight'
                      });
                      Alert.alert('⭐ Saved to Memory Vault', 'This insight has been added to your memory vault.');
                    } catch (error) {
                      Alert.alert('Error', 'Failed to save insight to memory vault');
                    }
                  }}
                >
                  <Text style={styles.starIcon}>⭐</Text>
                </TouchableOpacity>
                {showDiscoveryHints && showInsightHint && (
                  <DiscoveryIcon
                    hint={DISCOVERY_HINTS.insight_engine}
                    onPress={() => {
                      markHintShown('insight_engine');
                      setShowInsightHint(false);
                    }}
                    size={18}
                    style={styles.discoveryIcon}
                  />
                )}
              </View>
            </View>
          )}
          {semanticThemeInsight && onboardingState?.currentDay >= 5 && !isRestMode && (
            <View style={styles.insightContainer}>
              <Text style={styles.themeInsightText}>{semanticThemeInsight}</Text>
              <TouchableOpacity
                style={styles.starButton}
                onPress={async () => {
                  try {
                    await saveStarredInsight({
                      date: new Date().toISOString(),
                      insight: semanticThemeInsight,
                      emotion: selectedMood || 'unknown',
                      context: 'Semantic theme insight from weekly patterns',
                      source: 'insight_engine',
                      sourceId: 'semantic_theme'
                    });
                    Alert.alert('⭐ Saved to Memory Vault', 'This insight has been added to your memory vault.');
                  } catch (error) {
                    Alert.alert('Error', 'Failed to save insight to memory vault');
                  }
                }}
              >
                <Text style={styles.starIcon}>⭐</Text>
              </TouchableOpacity>
            </View>
          )}

        {/* Mood Grid */}
        <View style={styles.moodGrid}>
          {moods.map((mood) => (
            <TouchableOpacity
              key={mood.value}
              style={[
                styles.moodGridButton,
                selectedMood === mood.value && styles.selectedMoodButton,
              ]}
              onPress={() => handleMoodSelect(mood.value)}
              accessibilityLabel={mood.label}
            >
              <Text style={styles.moodEmoji}>{mood.emoji}</Text>
              <Text style={styles.moodLabel}>{mood.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
        
        {/* Help for emotion selection */}
        {showHelpButtons && (
          <View style={styles.helpContainer}>
            <HelpButton
              helpContent={getHelpContent('emotion_selection')!}
              isRestMode={isRestMode}
              size={20}
              style={styles.helpButton}
            />
            <Text style={[styles.helpText, isRestMode && styles.helpTextRestMode]}>
              Need guidance?
            </Text>
          </View>
        )}

        {selectedMood && showReflection && (
          <View style={styles.reflectionContainer}>
            <Text style={styles.reflectionPrompt}>
              {insightPrompt ? insightPrompt.prompt : reflectionPrompts[selectedMood]}
            </Text>
            {insightPrompt && (
              <Text style={styles.insightPromptLabel}>
                Personalized prompt based on your patterns
              </Text>
            )}
            <TextInput
              style={styles.reflectionInput}
              placeholder="(Optional) Write a brief reflection..."
              value={reflection}
              onChangeText={setReflection}
              multiline
              placeholderTextColor="#aaa"
              returnKeyType="done"
              onSubmitEditing={Keyboard.dismiss}
            />
            
            {/* Voice Recording Option */}
            <View style={styles.voiceSection}>
              <VoiceRecorder
                isRecording={isRecording}
                duration={recordingDuration}
                onStartRecording={handleStartRecording}
                onStopRecording={handleStopRecording}
                isRestMode={isRestMode}
              />
              {showHelpButtons && (
                <HelpButton
                  helpContent={getHelpContent('voice_recording')!}
                  isRestMode={isRestMode}
                  size={20}
                  style={styles.helpButton}
                />
              )}
              {showDiscoveryHints && showVoiceHint && (
                <DiscoveryIcon
                  hint={DISCOVERY_HINTS.voice_recording}
                  onPress={() => {
                    markHintShown('voice_recording');
                    setShowVoiceHint(false);
                  }}
                  size={20}
                  style={styles.discoveryIcon}
                />
              )}
            </View>
            
            {/* Photo Picker Option */}
            <PhotoPicker
              photos={photos}
              onPhotosChange={setPhotos}
              maxPhotos={3}
              isRestMode={isRestMode}
            />
            
            {insightPrompt ? (
              <View style={styles.whisperOptions}>
                <TouchableOpacity 
                  style={[styles.whisperButton, styles.reflectButton]}
                  onPress={() => {
                    // Keep the prompt and let user reflect
                  }}
                >
                  <Text style={styles.reflectButtonText}>Reflect Now</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.whisperButton, styles.remindButton]}
                  onPress={async () => {
                    // Store for later reminder
                    await storeInsightPattern(insightPrompt.promptId, '[Remind Later]');
                    handleSkip();
                  }}
                >
                  <Text style={styles.remindButtonText}>Remind Me Later</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.whisperButton, styles.skipButton]}
                  onPress={async () => {
                    await storeInsightPattern(insightPrompt.promptId, '[Skipped]');
                    handleSkip();
                  }}
                >
                  <Text style={styles.skipButtonText}>Skip This Whisper</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity onPress={handleSkip}>
                <Text style={styles.skipText}>Skip</Text>
              </TouchableOpacity>
            )}
            
            {showHelpButtons && (
              <HelpButton
                helpContent={getHelpContent('text_reflection')!}
                isRestMode={isRestMode}
                size={20}
                style={styles.helpButton}
              />
            )}
          </View>
        )}

        <View style={styles.textInputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Quick thoughts..."
            value={thoughts}
            onChangeText={setThoughts}
            multiline
            placeholderTextColor="#aaa"
            returnKeyType="done"
            onSubmitEditing={Keyboard.dismiss}
          />
        </View>

        {/* Show different buttons based on flow state and mode */}
        {selectedMood && showReflection && !isRestMode && currentMode !== 'quick' ? (
          <TouchableOpacity
            style={styles.continueButton}
            onPress={() => setShowPartsSelection(true)}
          >
            <Text style={styles.continueButtonText}>Continue to Parts Work</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[styles.saveButton, !selectedMood && styles.saveButtonDisabled]}
            onPress={() => handleSave()}
            disabled={!selectedMood}
          >
            <Text style={[styles.saveButtonText, !selectedMood && styles.saveButtonTextDisabled]}>
              {currentMode === 'quick' ? 'Save Quick Check-in' : 'Save Check-in'}
            </Text>
          </TouchableOpacity>
        )}
        {saved && (
          <Animatable.View
            animation="fadeInDown"
            duration={600}
          >
            <Text style={styles.savedText}>Check-in saved!</Text>
            
            {/* Options after saving */}
            <View style={styles.afterSaveOptions}>
              <TouchableOpacity
                style={styles.starAfterSaveButton}
                onPress={async () => {
                  try {
                    const insightText = reflection.trim() || thoughts.trim() || `Check-in on ${new Date().toLocaleDateString()}`;
                    await saveStarredInsight({
                      date: new Date().toISOString(),
                      insight: insightText,
                      emotion: selectedMood || 'unknown',
                      context: 'Personal check-in reflection',
                      source: 'journal_entry',
                      sourceId: 'main_checkin'
                    });
                    Alert.alert('⭐ Saved to Memory Vault', 'Your check-in has been added to your memory vault.');
                  } catch (error) {
                    Alert.alert('Error', 'Failed to save check-in to memory vault');
                  }
                }}
              >
                <Text style={styles.starAfterSaveText}>⭐ Save to Memory Vault</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.bodyMapAfterSaveButton}
                onPress={handleBodyMapPress}
              >
                <Text style={styles.bodyMapAfterSaveText}>🫀 Body Map</Text>
              </TouchableOpacity>

              {showPartsFeature && !isRestMode && (
                <TouchableOpacity
                  style={styles.partsAfterSaveButton}
                  onPress={handlePartSelectorPress}
                >
                  <Text style={styles.partsAfterSaveText}>🎭 Tag Part</Text>
                </TouchableOpacity>
              )}
            </View>
            
            {showOnboardingPrompt && showOnboardingPrompt.promptType === 'day0_complete' && (
              <Text style={styles.onboardingMessage}>
                {showOnboardingPrompt.promptData.message}
              </Text>
            )}
            {showOnboardingPrompt && showOnboardingPrompt.promptType === 'day1_continuity' && (
              <Text style={styles.onboardingMessage}>
                {getOnboardingMessage(1, 'day1_after')}
              </Text>
            )}
          </Animatable.View>
        )}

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
                <Text style={{ color: '#888', textAlign: 'center', marginTop: 24 }}>No check-ins yet today.</Text>
              )}
              {todayCheckins.map((c, i) => {
                console.log('Rendering checkin:', { 
                  entryType: c.entryType, 
                  reflection: c.reflection?.substring(0, 30),
                  hasVoiceId: !!c.voiceId 
                });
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
                    {c.photos && c.photos.length > 0 && (
                      <View style={{ width: 20, alignItems: 'center' }}>
                        <Text style={{ fontSize: 14 }}>📷</Text>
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

        {/* Weekly Summary Modal */}
        <Modal
          visible={showWeeklySummary}
          animationType="slide"
          onRequestClose={() => setShowWeeklySummary(false)}
        >
          <SafeAreaView style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Weekly Mood Summary</Text>
            <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 32 }}>
              {/* Timeline */}
              <View style={styles.timelineRow}>
                {weeklyData.map((d, i) => (
                  <View key={i} style={styles.timelineItem}>
                    <Text style={styles.timelineEmoji}>{moods.find(m => m.value === d.mood)?.emoji}</Text>
                    <Text style={styles.timelineDay}>{new Date(d.date).toLocaleDateString(undefined, { weekday: 'short' })}</Text>
                  </View>
                ))}
              </View>
              {/* Mood counts */}
              <View style={styles.countsRow}>
                {moods.map(mood => (
                  <View key={mood.value} style={{ alignItems: 'center', marginHorizontal: 4 }}>
                    <Text style={{ fontSize: 20 }}>{mood.emoji}</Text>
                    <Text style={styles.countText}>
                      {weeklyData.filter(d => d.mood === mood.value).length} {mood.label}
                    </Text>
                  </View>
                ))}
              </View>
              {/* Insight */}
              {/* Example: Best day */}
              {weeklyData.length > 0 && (
                <Text style={styles.summaryInsight}>
                  Your best day was {
                    (() => {
                      const moodScore: Record<string, number> = { happy: 2, calm: 2, excited: 2, grateful: 2, neutral: 1, sad: 0, anxious: 0, angry: 0, stressed: 0, tired: 0, overwhelmed: 0 };
                      const best = weeklyData.reduce((a, b) => (moodScore[a?.mood || 'neutral'] > moodScore[b?.mood || 'neutral'] ? a : b));
                      return new Date(best.date).toLocaleDateString(undefined, { weekday: 'long' });
                    })()
                  }.
                </Text>
              )}
            </ScrollView>
            <Pressable style={styles.closeButton} onPress={() => setShowWeeklySummary(false)}>
              <Text style={styles.closeButtonText}>Close</Text>
            </Pressable>
          </SafeAreaView>
        </Modal>

        {recommendation && onboardingState?.currentDay >= 5 && !isRestMode && (
          <Text style={styles.recommendationText}>{recommendation}</Text>
        )}

        {/* Theme Naming Modal (Day 2) */}
        <Modal
          visible={showThemeNaming}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setShowThemeNaming(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.onboardingModal}>
              <Text style={styles.modalTitle}>Name Your Theme</Text>
              <Text style={styles.modalDescription}>
                You've reflected on {patternToName?.value} {patternToName?.count} times this week.
                Would you like to give this theme a name so you can track it over time?
              </Text>
              <TextInput
                style={styles.themeInput}
                placeholder="Give this theme a name..."
                value={themeName}
                onChangeText={setThemeName}
                autoFocus
              />
              <View style={styles.modalButtons}>
                <TouchableOpacity 
                  style={[styles.modalButton, styles.primaryButton]}
                  onPress={async () => {
                    if (themeName.trim()) {
                      await saveNamedTheme(patternToName.value, themeName);
                      setShowThemeNaming(false);
                      setThemeName('');
                      Alert.alert('Theme Named', getOnboardingMessage(2, 'day2_named'));
                    }
                  }}
                >
                  <Text style={styles.primaryButtonText}>Name it</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.modalButton, styles.secondaryButton]}
                  onPress={() => {
                    setShowThemeNaming(false);
                    setThemeName('');
                  }}
                >
                  <Text style={styles.secondaryButtonText}>Remind me later</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        {/* Phrase Anchor Modal (Day 3) */}
        <Modal
          visible={showPhrasePrompt}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setShowPhrasePrompt(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.onboardingModal}>
              <Text style={styles.modalTitle}>Capture This Moment</Text>
              <Text style={styles.modalDescription}>
                Would you like to add a phrase to remember how this moment feels?
                You can return to it later as part of your emotional growth.
              </Text>
              <TextInput
                style={styles.themeInput}
                placeholder="A phrase to remember this feeling..."
                value={phraseAnchor}
                onChangeText={setPhraseAnchor}
                autoFocus
                multiline
              />
              <View style={styles.modalButtons}>
                <TouchableOpacity 
                  style={[styles.modalButton, styles.primaryButton]}
                  onPress={async () => {
                    if (phraseAnchor.trim()) {
                      await savePhraseAnchor(phraseAnchor, selectedMood || undefined);
                      setShowPhrasePrompt(false);
                      setPhraseAnchor('');
                      const message = showOnboardingPrompt?.promptData?.toneDropped 
                        ? getOnboardingMessage(3, 'day3_tone_drop')
                        : getOnboardingMessage(3, 'day3_normal');
                      Alert.alert('Moment Captured', message);
                    }
                  }}
                >
                  <Text style={styles.primaryButtonText}>Add phrase</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.modalButton, styles.secondaryButton]}
                  onPress={() => {
                    setShowPhrasePrompt(false);
                    setPhraseAnchor('');
                  }}
                >
                  <Text style={styles.secondaryButtonText}>Skip</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        {/* Day 4 Growth Tab Unlock Modal */}
        {showOnboardingPrompt?.promptType === 'day4_growth' && (
          <Modal
            visible={true}
            animationType="fade"
            transparent={true}
            onRequestClose={() => setShowOnboardingPrompt(null)}
          >
            <View style={styles.modalOverlay}>
              <View style={styles.onboardingModal}>
                <Ionicons name="sparkles" size={48} color="#3399ff" style={{ alignSelf: 'center', marginBottom: 16 }} />
                <Text style={styles.modalTitle}>Your Growth Journey</Text>
                <Text style={styles.modalDescription}>
                  You've shown up for yourself consistently, and your reflections are beginning to form meaningful patterns.
                  {'\n\n'}
                  Would you like to view a simple overview of how your emotional landscape has begun to take shape?
                </Text>
                <View style={styles.modalButtons}>
                  <TouchableOpacity 
                    style={[styles.modalButton, styles.primaryButton]}
                    onPress={() => {
                      setShowOnboardingPrompt(null);
                      navigation.navigate('Progress');
                    }}
                  >
                    <Text style={styles.primaryButtonText}>View Your Growth</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.modalButton, styles.secondaryButton]}
                    onPress={() => setShowOnboardingPrompt(null)}
                  >
                    <Text style={styles.secondaryButtonText}>Maybe later</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Modal>
        )}

        {/* Day 5 First Insight Modal */}
        {showOnboardingPrompt?.promptType === 'day5_insight' && (
          <Modal
            visible={true}
            animationType="fade"
            transparent={true}
            onRequestClose={() => setShowOnboardingPrompt(null)}
          >
            <View style={styles.modalOverlay}>
              <View style={styles.onboardingModal}>
                <Text style={styles.modalTitle}>Deeper Reflection Available</Text>
                <Text style={styles.modalDescription}>
                  You've reflected on {showOnboardingPrompt.promptData?.pattern?.value} a few times now.
                  {'\n\n'}
                  Would you like to explore what might be underneath it — at your own pace?
                </Text>
                <View style={styles.modalButtons}>
                  <TouchableOpacity 
                    style={[styles.modalButton, styles.primaryButton]}
                    onPress={() => {
                      setShowOnboardingPrompt(null);
                      // Trigger the insight prompt
                      setInsightPrompt({
                        prompt: "What keeps bringing you back to this feeling?",
                        promptId: 'onboarding_day5',
                        insightTag: 'first-deep-reflection'
                      });
                    }}
                  >
                    <Text style={styles.primaryButtonText}>Yes, reflect more deeply</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.modalButton, styles.secondaryButton]}
                    onPress={() => setShowOnboardingPrompt(null)}
                  >
                    <Text style={styles.secondaryButtonText}>Remind me later</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.modalButton, styles.tertiaryButton]}
                    onPress={() => setShowOnboardingPrompt(null)}
                  >
                    <Text style={styles.tertiaryButtonText}>Not today</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Modal>
        )}
        {/* Quarterly Review Prompt */}
        {showQuarterlyPrompt && (
          <Modal
            visible={true}
            animationType="fade"
            transparent={true}
            onRequestClose={() => setShowQuarterlyPrompt(false)}
          >
            <View style={styles.modalOverlay}>
              <View style={styles.onboardingModal}>
                <Text style={styles.modalEmoji}>🌿</Text>
                <Text style={styles.modalTitle}>Time for Reflection</Text>
                <Text style={styles.modalDescription}>
                  You've been reflecting for 3 months now — even if just in small ways.
                  {'\n\n'}
                  Ready to reflect on your growth from the past season?
                </Text>
                <View style={styles.modalButtons}>
                  <TouchableOpacity 
                    style={[styles.modalButton, styles.primaryButton]}
                    onPress={async () => {
                      setShowQuarterlyPrompt(false);
                      await markQuarterlyPromptShown();
                      navigation.navigate('QuarterlyReview');
                    }}
                  >
                    <Text style={styles.primaryButtonText}>Begin Quarterly Reflection</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.modalButton, styles.secondaryButton]}
                    onPress={async () => {
                      setShowQuarterlyPrompt(false);
                      await markQuarterlyPromptShown();
                    }}
                  >
                    <Text style={styles.secondaryButtonText}>Remind me in a week</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Modal>
        )}
        
        {/* Voice Options Modal */}
        <VoiceOptionsModal
          visible={showVoiceOptions}
          duration={recordingDuration}
          onSaveVoiceOnly={handleSaveVoiceOnly}
          onTranscribe={handleTranscribe}
          onRerecord={handleRerecord}
          onClose={() => setShowVoiceOptions(false)}
          isRestMode={isRestMode}
        />

        {/* Body Map Screen */}
        <BodyMapScreen
          visible={showBodyMap}
          onClose={handleBodyMapClose}
          onSave={handleBodyMapSave}
          entryId={currentEntryId || ''}
        />

        {/* Part Selector */}
        <PartSelector
          visible={showPartSelector}
          onSelect={handlePartSelect}
          onClose={handlePartSelectorClose}
        />

        {/* Parts Selection Screen */}
        <PartsSelectionScreen
          visible={showPartsSelection}
          onClose={() => setShowPartsSelection(false)}
          onSave={handlePartsSelectionSave}
          selectedMood={selectedMood}
        />
        </ScrollView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// --- Insights logic ---
function generateTimeInsight(checkins: any[]): string | null {
  if (!checkins.length) return null;

  // Group by hour
  const hourStats: Record<number, { happy: number; total: number }> = {};
  checkins.forEach(c => {
    if (!c || typeof c.hour === 'undefined' || !c.mood) return;
    if (!hourStats[c.hour]) hourStats[c.hour] = { happy: 0, total: 0 };
    if (c.mood === 'happy' || c.mood === 'calm' || c.mood === 'excited' || c.mood === 'grateful') hourStats[c.hour].happy++;
    hourStats[c.hour].total++;
  });

  // Find best and worst hour
  let bestHour = null, bestRatio = 0, worstHour = null, worstRatio = 1;
  for (const hour in hourStats) {
    const stat = hourStats[hour];
    const ratio = stat.happy / stat.total;
    if (stat.total >= 2 && ratio > bestRatio) {
      bestRatio = ratio;
      bestHour = hour;
    }
    if (stat.total >= 2 && ratio < worstRatio) {
      worstRatio = ratio;
      worstHour = hour;
    }
  }

  if (bestHour && bestRatio > 0.6) {
    const period = getPeriodLabel(Number(bestHour));
    return `You usually feel better in the ${period}.`;
  }
  if (worstHour && worstRatio < 0.5) {
    return `Your mood tends to dip around ${formatHour(Number(worstHour))}.`;
  }
  return null;
}

function getPeriodLabel(hour: number) {
  if (hour < 12) return 'morning';
  if (hour < 18) return 'afternoon';
  return 'evening';
}
function formatHour(hour: number) {
  const h = hour % 12 || 12;
  const ampm = hour < 12 ? 'am' : 'pm';
  return `${h}${ampm}`;
}

// --- Styles additions ---
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContent: {
    flexGrow: 1,
    padding: 24,
    paddingBottom: 100,
  },
  title: {
    fontSize: 22,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 12,
    textAlign: 'center',
  },
  insightText: {
    fontSize: 15,
    color: '#3399ff',
    textAlign: 'center',
    marginBottom: 18, // More space below insight
    marginTop: 2,
  },
  themeInsightText: {
    fontSize: 15,
    color: '#8e44ad',
    textAlign: 'center',
    marginBottom: 18,
    marginTop: 2,
  },
  insightContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#f0f7ff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: '#e0e9f5',
  },
  starButton: {
    padding: 8,
    marginLeft: 12,
  },
  starIcon: {
    fontSize: 20,
  },
  moodGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginBottom: 24,
    gap: 8,
  },
  moodGridButton: {
    width: '28%',
    aspectRatio: 1,
    margin: 6,
    backgroundColor: '#f2f6fa',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
    elevation: 1,
  },
  selectedMoodButton: {
    backgroundColor: '#cce5ff',
    borderColor: '#3399ff',
  },
  moodEmoji: {
    fontSize: 32,
  },
  moodLabel: {
    fontSize: 13,
    color: '#444',
    marginTop: 4,
  },
  reflectionContainer: {
    marginBottom: 16,
    backgroundColor: '#f0f7ff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e0e9f5',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  reflectionPrompt: {
    fontSize: 16,
    marginBottom: 8,
    color: '#333',
  },
  reflectionInput: {
    borderColor: '#ddd',
    borderWidth: 1.5,
    borderRadius: 8,
    padding: 10,
    minHeight: 60,
    fontSize: 15,
    backgroundColor: '#fff',
    marginBottom: 8,
    color: '#333',
    textAlignVertical: 'top',
  },
  skipText: {
    color: '#3399ff',
    textAlign: 'right',
    fontSize: 15,
    textDecorationLine: 'underline',
  },
  insightPromptLabel: {
    fontSize: 12,
    color: '#8e44ad',
    fontStyle: 'italic',
    marginTop: -4,
    marginBottom: 8,
  },
  whisperOptions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
    gap: 8,
  },
  whisperButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  reflectButton: {
    backgroundColor: '#3399ff',
  },
  reflectButtonText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  remindButton: {
    backgroundColor: '#f0f7ff',
    borderWidth: 1,
    borderColor: '#3399ff',
  },
  remindButtonText: {
    color: '#3399ff',
    fontSize: 13,
    fontWeight: '500',
  },
  skipButton: {
    backgroundColor: '#f5f5f5',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  skipButtonText: {
    color: '#666',
    fontSize: 13,
  },
  input: {
    borderColor: '#eee',
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    minHeight: 48,
    marginBottom: 24,
    fontSize: 16,
    backgroundColor: '#fafbfc',
  },
  savedText: {
    marginTop: 16,
    color: '#339966',
    textAlign: 'center',
    fontSize: 16,
  },
  // Modal styles
  modalContainer: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 24,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#3399ff',
    marginBottom: 18,
    textAlign: 'center',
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
  // Weekly summary timeline
  timelineRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    width: '100%',
  },
  timelineItem: {
    alignItems: 'center',
    flex: 1,
  },
  timelineEmoji: {
    fontSize: 28,
  },
  timelineDay: {
    fontSize: 13,
    color: '#888',
    marginTop: 2,
  },
  countsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginBottom: 12,
  },
  countText: {
    fontSize: 15,
    color: '#333',
    fontWeight: '500',
  },
  summaryInsight: {
    fontSize: 15,
    color: '#339966',
    textAlign: 'center',
    marginBottom: 10,
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '600',
    marginTop: 18,
    marginBottom: 6,
    color: '#3399ff',
    textAlign: 'left',
  },
  checkinRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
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

  afterSaveOptions: {
    marginTop: 16,
    alignItems: 'center',
  },
  starAfterSaveButton: {
    backgroundColor: '#F0D4B8',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E6C4A8',
    minWidth: 200,
  },
  starAfterSaveText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#8B4513',
  },
  bodyMapAfterSaveButton: {
    backgroundColor: '#E8F4FD',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D1E7DD',
    minWidth: 200,
    marginTop: 8,
  },
  bodyMapAfterSaveText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#339966',
  },
  partsAfterSaveButton: {
    backgroundColor: '#FFF3E0',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FFE0B2',
    minWidth: 200,
    marginTop: 8,
  },
  partsAfterSaveText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#E65100',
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
  recommendationText: {
    fontSize: 15,
  },
  // Parts selection styles
  partsSelectionContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e9ecef',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  partsSelectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#212529',
    textAlign: 'center',
    marginBottom: 8,
  },
  partsSelectionSubtitle: {
    fontSize: 14,
    color: '#6c757d',
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 20,
  },
  partsSelectionButton: {
    backgroundColor: '#3399ff',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  partsSelectionButtonText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '600',
  },
  continueButton: {
    backgroundColor: '#3399ff',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 24,
    alignItems: 'center',
    marginBottom: 16,
  },
  saveButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 24,
    alignItems: 'center',
    marginBottom: 16,
  },
  saveButtonDisabled: {
    backgroundColor: '#ccc',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  saveButtonTextDisabled: {
    color: '#999',
  },

  // Check-in Type Toggle styles
  checkinTypeContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  checkinTypeLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
    textAlign: 'center',
  },
  checkinTypeToggle: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  checkinTypeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#f8f9fa',
    gap: 6,
  },
  checkinTypeButtonActive: {
    backgroundColor: '#4CAF50',
    borderColor: '#4CAF50',
  },
  checkinTypeButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  checkinTypeButtonTextActive: {
    color: '#fff',
  },
  checkinTypeDescription: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    lineHeight: 16,
  },

  // Streak styles
  streakContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f0f7ff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#cce5ff',
  },
  streakEmoji: {
    fontSize: 32,
    marginRight: 12,
  },
  streakInfo: {
    alignItems: 'center',
  },
  streakNumber: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#3399ff',
  },
  streakLabel: {
    fontSize: 14,
    color: '#666',
  },
  // Removed streakWarning style - no longer showing pressure messages
  milestoneContainer: {
    backgroundColor: '#4caf50',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  milestoneText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  // Onboarding styles
  continuityPrompt: {
    backgroundColor: '#f0f7ff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#cce5ff',
  },
  continuityText: {
    fontSize: 16,
    color: '#333',
    marginBottom: 16,
    textAlign: 'center',
  },
  continuityButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  continuityButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  continuePrevious: {
    backgroundColor: '#3399ff',
  },
  continueButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  startFresh: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#3399ff',
  },
  freshButtonText: {
    color: '#3399ff',
    fontSize: 14,
    fontWeight: '600',
  },
  onboardingMessage: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  onboardingModal: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    margin: 20,
    maxWidth: 400,
    width: '90%',
  },
  modalDescription: {
    fontSize: 15,
    color: '#666',
    marginBottom: 20,
    lineHeight: 22,
    textAlign: 'center',
  },
  modalEmoji: {
    fontSize: 48,
    textAlign: 'center',
    marginBottom: 16,
  },
  themeInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 20,
  },
  modalButtons: {
    gap: 12,
  },
  modalButton: {
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  primaryButton: {
    backgroundColor: '#3399ff',
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryButton: {
    backgroundColor: '#f0f7ff',
    borderWidth: 1,
    borderColor: '#3399ff',
  },
  secondaryButtonText: {
    color: '#3399ff',
    fontSize: 16,
    fontWeight: '500',
  },
  tertiaryButton: {
    backgroundColor: '#f5f5f5',
  },
  tertiaryButtonText: {
    color: '#666',
    fontSize: 16,
  },
  // Rest Mode styles - dusk palette
  containerRestMode: {
    backgroundColor: '#1a1621', // Deep dusk purple-black
  },
  scrollContentRestMode: {
    backgroundColor: '#1a1621',
  },
  titleRestMode: {
    color: '#d4c5e8', // Soft lavender
    fontSize: 20,
    fontWeight: '400',
  },
  voiceSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  discoveryIcon: {
    marginLeft: 8,
  },
  insightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  helpButton: {
    marginLeft: 8,
  },
  textInputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  helpContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    marginBottom: 16,
    gap: 8,
  },
  helpText: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
  },
  helpTextRestMode: {
    color: '#9b88a5',
  },
});

// Sentiment analysis function
function analyzeSentiment(text: string): 'positive' | 'negative' | 'neutral' {
  if (!text) return 'neutral';
  const result = sentiment.analyze(text);
  if (result.score > 1) return 'positive';
  if (result.score < -1) return 'negative';
  return 'neutral';
}

