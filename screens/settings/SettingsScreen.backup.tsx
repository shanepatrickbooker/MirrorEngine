import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, 
  SafeAreaView, Switch, Modal, Platform, ActivityIndicator 
} from 'react-native';
import ErrorBoundary from '../../components/ErrorBoundary';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Ionicons from 'react-native-vector-icons/Ionicons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useFocusEffect } from '@react-navigation/native';
import { exportWithShare } from '../../utils/dataExport';
import { generateTherapistSummary, formatTherapistSummary } from '../../utils/therapeuticExport';
import { getSettings, updateSettings, resetSettings, AppSettings } from '../../utils/settingsManager';
import { getStreakData } from '../../utils/streakManager';
import { PROGRESSIVE_FEATURES, getUnlockProgress, checkFeatureUnlocks } from '../../utils/featureUnlocks';
import { 
  useFeatureAvailability, 
  useUnlockableFeatures, 
  useLockedFeatures, 
  useUnlockedFeatures,
  useUserProfile 
} from '../../utils/stateManager';
import { Share } from 'react-native';
import DiscoveryIcon from '../../components/DiscoveryIcon';
import { 
  shouldShowHint, 
  markHintShown, 
  getDiscoveryEnabled, 
  setDiscoveryEnabled,
  DISCOVERY_HINTS 
} from '../../utils/discoveryHints';
import HelpButton from '../../components/HelpButton';
import { getHelpContent } from '../../utils/helpContent';
import { shouldShowHelpButtons, getOnboardingCompletionDate } from '../../utils/onboardingIntegration';
import * as Animatable from 'react-native-animatable';
import LoadTestButton from '../../components/LoadTestButton';

const CHECKINS_KEY = 'checkins';

function SettingsScreen({ navigation }: any) {
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [showReflectionModal, setShowReflectionModal] = useState(false);
  const [showFeatureModal, setShowFeatureModal] = useState(false);
  const [selectedFeature, setSelectedFeature] = useState<any>(null);
  const [showAdvancedSettings, setShowAdvancedSettings] = useState(false);
  const [stats, setStats] = useState({ 
    totalCheckins: 0, 
    currentStreak: 0,
    reflectionDepth: 0,
    consistentDays: 0,
    growthScore: 0
  });
  const [loading, setLoading] = useState(false);
  const [showDiscoveryHint, setShowDiscoveryHint] = useState(false);
  const [discoveryEnabled, setDiscoveryEnabledState] = useState(true);
  const [showHelpButtons, setShowHelpButtons] = useState(false);
  const [onboardingCompletionDate, setOnboardingCompletionDate] = useState<string | null>(null);

  // Feature flags state
  const [userProfile] = useUserProfile();
  const unlockableFeatures = useUnlockableFeatures();
  const lockedFeatures = useLockedFeatures();
  const unlockedFeatures = useUnlockedFeatures();

  useEffect(() => {
    loadSettings();
    loadStats();
    checkForUnlocks();
  }, []);

  // Add focus effect to re-check onboarding status when returning to settings
  useFocusEffect(
    React.useCallback(() => {
      loadSettings();
    }, [])
  );

  const loadSettings = async () => {
    const appSettings = await getSettings();
    setSettings(appSettings);
    
    // Check for discovery hints and help buttons
    const discoveryHintShouldShow = await shouldShowHint('settings_exploration');
    const isDiscoveryEnabled = await getDiscoveryEnabled();
    const shouldShowHelp = await shouldShowHelpButtons();
    
    setShowDiscoveryHint(discoveryHintShouldShow);
    setDiscoveryEnabledState(isDiscoveryEnabled);
    setShowHelpButtons(shouldShowHelp);
    
    // Get onboarding completion date
    const completionDate = await getOnboardingCompletionDate();
    setOnboardingCompletionDate(completionDate);
  };

  const loadStats = async () => {
    const checkinsRaw = await AsyncStorage.getItem(CHECKINS_KEY);
    const checkins = checkinsRaw ? JSON.parse(checkinsRaw) : [];
    const streakData = await getStreakData();
    
    // Calculate reflection depth
    const totalLength = checkins.reduce((sum: number, c: any) => {
      const text = `${c.reflection || ''} ${c.thoughts || ''}`;
      return sum + text.length;
    }, 0);
    const avgLength = checkins.length > 0 ? totalLength / checkins.length : 0;
    const reflectionDepth = Math.min(100, Math.round(avgLength / 2));
    
    // Get growth score
    const metricsRaw = await AsyncStorage.getItem('growthMetrics');
    let growthScore = 0;
    if (metricsRaw) {
      const metrics = JSON.parse(metricsRaw);
      const scores = Object.values(metrics).filter(v => typeof v === 'number') as number[];
      growthScore = scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
    }
    
    setStats({
      totalCheckins: checkins.length,
      currentStreak: streakData.currentStreak,
      reflectionDepth,
      consistentDays: streakData.currentStreak, // Simplified for now
      growthScore
    });
  };

  const checkForUnlocks = async () => {
    if (settings) {
      await checkFeatureUnlocks();
    }
  };

  const handleSettingChange = async (key: keyof AppSettings, value: any) => {
    if (!settings) return;
    
    const updatedSettings = { ...settings, [key]: value };
    setSettings(updatedSettings);
    
    try {
      await updateSettings(updatedSettings);
      } catch (error) {
      console.error(`SettingsScreen: Failed to save ${key} = ${value}:`, error);
      throw error; // Re-throw to be caught by the calling function
    }
    
    // Check for new unlocks after setting changes
    await checkForUnlocks();
  };

  const clearAllData = async () => {
    Alert.alert(
      'Clear All Data',
      'This will permanently delete all your check-ins, settings, and progress. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear Everything',
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.clear();
              await resetSettings();
              Alert.alert(
                'Data Cleared',
                'All data has been cleared. The app will restart.',
                [{ text: 'OK', onPress: () => navigation.reset({ index: 0, routes: [{ name: 'MainTabs' }] }) }]
              );
            } catch (error) {
              Alert.alert('Error', 'Failed to clear data.');
            }
          }
        }
      ]
    );
  };

  const resetOnboarding = async () => {
    try {
      // Set onboarding state to incomplete
      const resetState = {
        completed: false,
        currentStep: 1
      };
      
      await AsyncStorage.setItem('@MirrorEngine:onboardingState', JSON.stringify(resetState));
      
      Alert.alert(
        'Onboarding Reset',
        'Onboarding has been reset. The app will restart and show the onboarding flow again.',
        [
          {
            text: 'OK',
            onPress: () => {
              // Clear user data
              AsyncStorage.multiRemove([
                'checkins',
                '@OWNLY:starredInsights'
              ]).then(() => {
                // Navigate to a different tab and back to trigger the focus listener
                navigation.navigate('Home' as any);
                setTimeout(() => {
                  navigation.navigate('Settings' as any);
                }, 100);
              });
            }
          }
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to reset onboarding.');
    }
  };

  const forceCompleteOnboarding = async () => {
    try {
      const completedState = {
        completed: true,
        completedAt: new Date().toISOString(),
        currentStep: 6,
        selections: ['test'],
        skippedPermissions: []
      };
      
      await AsyncStorage.setItem('@MirrorEngine:onboardingState', JSON.stringify(completedState));
      Alert.alert(
        'Onboarding Completed',
        'Onboarding has been marked as completed. The app should now show the main interface.',
        [{ text: 'OK' }]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to complete onboarding.');
    }
  };

  const forceUnlockAdvancedAnalysis = async () => {
    try {
      await updateSettings({ 
        deeperInsightsUnlocked: true,
        enhancedAIMode: true 
      });
      Alert.alert(
        'Advanced Analysis Unlocked',
        'Advanced Analysis and Enhanced AI Mode have been unlocked for testing.',
        [{ text: 'OK' }]
      );
      // Reload settings to reflect changes
      await loadSettings();
    } catch (error) {
      Alert.alert('Error', 'Failed to unlock Advanced Analysis.');
    }
  };

  const exportData = async (format: 'raw' | 'therapeutic') => {
    setLoading(true);
    try {
      const checkinsRaw = await AsyncStorage.getItem(CHECKINS_KEY);
      const checkins = checkinsRaw ? JSON.parse(checkinsRaw) : [];
      
      if (format === 'raw') {
        Alert.alert(
          'Export Format',
          'Choose your export format:',
          [
            {
              text: 'JSON',
              onPress: async () => await exportWithShare(checkins, 'json'),
            },
            {
              text: 'CSV',
              onPress: async () => await exportWithShare(checkins, 'csv'),
            },
            { text: 'Cancel', style: 'cancel' },
          ]
        );
      } else {
        // Generate therapeutic summary
        const summary = await generateTherapistSummary(checkins);
        const formatted = formatTherapistSummary(summary);
        
        await Share.share({
          message: formatted,
          title: 'Therapeutic Summary Report',
        });
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to export data.');
    } finally {
      setLoading(false);
    }
  };

  if (!settings) {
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
      <ScrollView style={{ flex: 1 }}>
        <View style={styles.header}>
          <Text style={styles.title}>Settings</Text>
        </View>

        {/* Essential Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Essential Settings</Text>
          
          {/* Daily Reminder */}
          <View style={styles.option}>
            <View style={styles.optionContent}>
              <Ionicons name="notifications-outline" size={24} color="#3399ff" />
              <View style={styles.optionText}>
                <Text style={styles.optionTitle}>Daily Check-in</Text>
                <Text style={styles.optionDescription}>
                  {settings.dailyReminderEnabled ? `Daily at ${settings.reminderTime}` : 'Off'}
                </Text>
              </View>
            </View>
            <Switch
              value={settings.dailyReminderEnabled}
              onValueChange={(value) => handleSettingChange('dailyReminderEnabled', value)}
              trackColor={{ false: '#ccc', true: '#81c784' }}
              thumbColor={settings.dailyReminderEnabled ? '#4caf50' : '#f4f3f4'}
            />
          </View>

          {/* Reminder Time Picker */}
          {settings.dailyReminderEnabled && (
            <TouchableOpacity 
              style={styles.option} 
              onPress={() => setShowTimePicker(true)}
            >
              <View style={styles.optionContent}>
                <Ionicons name="time-outline" size={24} color="#3399ff" />
                <View style={styles.optionText}>
                  <Text style={styles.optionTitle}>Reminder Time</Text>
                  <Text style={styles.optionDescription}>{settings.reminderTime}</Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#ccc" />
            </TouchableOpacity>
          )}

          {/* Privacy Mode */}
          <View style={styles.option}>
            <View style={styles.optionContent}>
              <Ionicons name="lock-closed-outline" size={24} color="#4caf50" />
              <View style={styles.optionText}>
                <Text style={styles.optionTitle}>Privacy Mode</Text>
                <Text style={styles.optionDescription}>
                  {settings.reflectionMode === 'private' ? 'Complete privacy' : 'AI-enhanced insights'}
                </Text>
              </View>
            </View>
            <TouchableOpacity onPress={() => setShowReflectionModal(true)}>
              <Ionicons name="chevron-forward" size={20} color="#ccc" />
            </TouchableOpacity>
          </View>

          {/* Theme */}
          <View style={styles.option}>
            <View style={styles.optionContent}>
              <Ionicons name="color-palette-outline" size={24} color="#9c27b0" />
              <View style={styles.optionText}>
                <Text style={styles.optionTitle}>Theme</Text>
                <Text style={styles.optionDescription}>
                  {settings.restMode ? 'Rest Mode (Gentle)' : 'Standard'}
                </Text>
              </View>
            </View>
            <Switch
              value={settings.restMode || false}
              onValueChange={(value) => {
                if (value) {
                  Alert.alert(
                    '🌙 Rest Mode',
                    'Rest Mode creates a gentle space for difficult times. Your entries won\'t show growth metrics or patterns - just pure witnessing without evaluation.\n\nYou can turn this off anytime when you\'re ready.',
                    [
                      { text: 'Cancel', style: 'cancel' },
                      { 
                        text: 'Enable Rest Mode', 
                        onPress: () => handleSettingChange('restMode', true)
                      }
                    ]
                  );
                } else {
                  handleSettingChange('restMode', false);
                }
              }}
              trackColor={{ false: '#ccc', true: '#9b88a5' }}
              thumbColor={settings.restMode ? '#6b4c7a' : '#f4f3f4'}
            />
          </View>
        </View>

        {/* STREAMLINE: Feature Progress section removed for launch - complex feature unlocking system */}

        {/* STREAMLINE: Understanding OWNLY section removed for launch
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Understanding OWNLY</Text>
          
          <TouchableOpacity 
            style={styles.option} 
            onPress={() => navigation.navigate('TherapeuticGuide')}
          >
            <View style={styles.optionContent}>
              <Ionicons name="book-outline" size={24} color="#9c27b0" />
              <View style={styles.optionText}>
                <Text style={styles.optionTitle}>Therapeutic Guide</Text>
                <Text style={styles.optionDescription}>
                  Learn about the concepts behind OWNLY
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#ccc" />
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.option} 
            onPress={() => navigation.navigate('GuidedJourney')}
          >
            <View style={styles.optionContent}>
              <Ionicons name="compass-outline" size={24} color="#ff9800" />
              <View style={styles.optionText}>
                <Text style={styles.optionTitle}>Guided Journey</Text>
                <Text style={styles.optionDescription}>
                  Your first week of emotional awareness
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#ccc" />
          </TouchableOpacity>
        </View>
        */}

        {/* Advanced Settings Toggle */}
        <View>
          <TouchableOpacity 
            style={styles.advancedToggle}
            onPress={() => setShowAdvancedSettings(!showAdvancedSettings)}
          >
            <View style={styles.advancedToggleContent}>
              <Ionicons 
                name={showAdvancedSettings ? 'chevron-up' : 'chevron-down'} 
                size={20} 
                color="#666" 
              />
              <Text style={styles.advancedToggleText}>
                {showAdvancedSettings ? 'Hide Advanced Settings' : 'Show Advanced Settings'}
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Advanced Settings */}
        {showAdvancedSettings && (
          <View>
            {/* Data Management */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Data Management</Text>
              
              <TouchableOpacity style={styles.option} onPress={() => exportData('raw')}>
                <View style={styles.optionContent}>
                  <Ionicons name="download-outline" size={24} color="#3399ff" />
                  <View style={styles.optionText}>
                    <Text style={styles.optionTitle}>Export Raw Data</Text>
                    <Text style={styles.optionDescription}>
                      {stats.totalCheckins} entries • JSON or CSV format
                    </Text>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#ccc" />
              </TouchableOpacity>

              <TouchableOpacity style={styles.option} onPress={() => exportData('therapeutic')}>
                <View style={styles.optionContent}>
                  <Ionicons name="document-text-outline" size={24} color="#9c27b0" />
                  <View style={styles.optionText}>
                    <Text style={styles.optionTitle}>Therapist Summary</Text>
                    <Text style={styles.optionDescription}>
                      Pattern arcs & growth themes report
                    </Text>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#ccc" />
              </TouchableOpacity>

              {/* STREAMLINE: Memory Vault navigation removed for launch */}

              <View style={styles.option}>
                <View style={styles.optionContent}>
                  <Ionicons name="eye-off-outline" size={24} color="#666" />
                  <View style={styles.optionText}>
                    <Text style={styles.optionTitle}>Default Entry Privacy</Text>
                    <Text style={styles.optionDescription}>
                      New entries are {settings.defaultEntryPrivacy === 'private' ? 'private' : 'open'}
                    </Text>
                  </View>
                </View>
                <Switch
                  value={settings.defaultEntryPrivacy === 'private'}
                  onValueChange={(value) => 
                    handleSettingChange('defaultEntryPrivacy', value ? 'private' : 'open')
                  }
                  trackColor={{ false: '#ccc', true: '#81c784' }}
                  thumbColor={settings.defaultEntryPrivacy === 'private' ? '#4caf50' : '#f4f3f4'}
                />
              </View>

              <TouchableOpacity style={styles.option} onPress={clearAllData}>
                <View style={styles.optionContent}>
                  <Ionicons name="trash-outline" size={24} color="#ff3333" />
                  <View style={styles.optionText}>
                    <Text style={[styles.optionTitle, { color: '#ff3333' }]}>Clear All Data</Text>
                    <Text style={styles.optionDescription}>Permanently delete everything</Text>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#ccc" />
              </TouchableOpacity>

              {/* Load Test Data Section */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Testing & Development</Text>
                <LoadTestButton onDataGenerated={() => {
                  loadSettings();
                  loadStats();
                  checkForUnlocks();
                }} />
                
                {/* Onboarding Debug Buttons */}
                <TouchableOpacity style={styles.option} onPress={resetOnboarding}>
                  <View style={styles.optionContent}>
                    <Ionicons name="refresh-outline" size={24} color="#ff9800" />
                    <View style={styles.optionText}>
                      <Text style={styles.optionTitle}>Reset Onboarding</Text>
                      <Text style={styles.optionDescription}>Start onboarding flow again</Text>
                    </View>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color="#ccc" />
                </TouchableOpacity>
                
                <TouchableOpacity style={styles.option} onPress={forceCompleteOnboarding}>
                  <View style={styles.optionContent}>
                    <Ionicons name="checkmark-circle-outline" size={24} color="#4caf50" />
                    <View style={styles.optionText}>
                      <Text style={styles.optionTitle}>Force Complete Onboarding</Text>
                      <Text style={styles.optionDescription}>Skip to main app</Text>
                    </View>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color="#ccc" />
                </TouchableOpacity>

                <TouchableOpacity style={styles.option} onPress={forceUnlockAdvancedAnalysis}>
                  <View style={styles.optionContent}>
                    <Ionicons name="unlock-outline" size={24} color="#3399ff" />
                    <View style={styles.optionText}>
                      <Text style={styles.optionTitle}>Force Unlock Advanced Analysis</Text>
                      <Text style={styles.optionDescription}>Unlock Enhanced AI Mode</Text>
                    </View>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color="#ccc" />
                </TouchableOpacity>
              </View>
            </View>

            {/* Additional Notifications */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Additional Notifications</Text>
              
              <View style={styles.option}>
                <View style={styles.optionContent}>
                  <Ionicons name="leaf-outline" size={24} color="#66bb6a" />
                  <View style={styles.optionText}>
                    <Text style={styles.optionTitle}>Gentle Nudges</Text>
                    <Text style={styles.optionDescription}>
                      When reflection depth decreases
                    </Text>
                  </View>
                </View>
                <Switch
                  value={settings.gentleNudgeEnabled}
                  onValueChange={(value) => handleSettingChange('gentleNudgeEnabled', value)}
                  trackColor={{ false: '#ccc', true: '#81c784' }}
                  thumbColor={settings.gentleNudgeEnabled ? '#4caf50' : '#f4f3f4'}
                />
              </View>

              <View style={styles.option}>
                <View style={styles.optionContent}>
                  <Ionicons name="heart-outline" size={24} color="#e91e63" />
                  <View style={styles.optionText}>
                    <Text style={styles.optionTitle}>Emotional Check-ins</Text>
                    <Text style={styles.optionDescription}>
                      Context-aware wellness reminders
                    </Text>
                  </View>
                </View>
                <Switch
                  value={settings.emotionalCheckInEnabled}
                  onValueChange={(value) => handleSettingChange('emotionalCheckInEnabled', value)}
                  trackColor={{ false: '#ccc', true: '#81c784' }}
                  thumbColor={settings.emotionalCheckInEnabled ? '#4caf50' : '#f4f3f4'}
                />
              </View>

              {(settings.dailyReminderEnabled || settings.gentleNudgeEnabled || settings.emotionalCheckInEnabled) && (
                <TouchableOpacity style={styles.option} onPress={() => {
                  Alert.alert(
                    'Notification Tone',
                    'Choose your reminder style:',
                    [
                      { text: 'Gentle', onPress: () => handleSettingChange('notificationTone', 'gentle') },
                      { text: 'Mindful', onPress: () => handleSettingChange('notificationTone', 'mindful') },
                      { text: 'Silent', onPress: () => handleSettingChange('notificationTone', 'silent') },
                      { text: 'Cancel', style: 'cancel' }
                    ]
                  );
                }}>
                  <View style={styles.optionContent}>
                    <Ionicons name="musical-notes-outline" size={24} color="#3399ff" />
                    <View style={styles.optionText}>
                      <Text style={styles.optionTitle}>Notification Tone</Text>
                      <Text style={styles.optionDescription}>
                        {settings.notificationTone.charAt(0).toUpperCase() + settings.notificationTone.slice(1)}
                      </Text>
                    </View>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color="#ccc" />
                </TouchableOpacity>
              )}
            </View>

            {/* Progressive Features */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Progressive Features</Text>
              
              <TouchableOpacity 
                style={styles.option} 
                onPress={() => setShowFeatureModal(true)}
              >
                <View style={styles.optionContent}>
                  <Ionicons name="lock-open-outline" size={24} color="#ff9800" />
                  <View style={styles.optionText}>
                    <Text style={styles.optionTitle}>Feature Unlocks</Text>
                    <Text style={styles.optionDescription}>
                      Discover new ways to explore
                    </Text>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#ccc" />
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.option} 
                onPress={() => {
                  Alert.alert(
                    '🌱 Growth Progress',
                    'This feature is emerging as you continue your practice. It will reveal your unique growth trajectory through beautiful visualizations and personalized insights.\n\nKeep reflecting to unlock this experience.',
                    [{ text: 'I\'m Excited!', style: 'default' }]
                  );
                }}
              >
                <View style={styles.optionContent}>
                  <Ionicons name="trending-up-outline" size={24} color="#e0e0e0" />
                  <View style={styles.optionText}>
                    <Text style={[styles.optionTitle, { color: '#999' }]}>Growth Progress</Text>
                    <Text style={styles.optionDescription}>
                      Visualize your emotional journey over time
                    </Text>
                  </View>
                </View>
                <View style={styles.comingSoonBadge}>
                  <Text style={styles.comingSoonText}>Emerging</Text>
                </View>
              </TouchableOpacity>
            </View>

              {(settings.reflectionMode === 'deeper' || settings.deeperInsightsUnlocked) && (
                <>
                  <View style={styles.option}>
                    <View style={styles.optionContent}>
                      <Ionicons name="eye-outline" size={24} color="#3399ff" />
                      <View style={styles.optionText}>
                        <Text style={styles.optionTitle}>Paradox Detection</Text>
                        <Text style={styles.optionDescription}>
                          Notice emotional contradictions
                        </Text>
                      </View>
                    </View>
                    <Switch
                      value={settings.paradoxDetectionEnabled}
                      onValueChange={(value) => handleSettingChange('paradoxDetectionEnabled', value)}
                      trackColor={{ false: '#ccc', true: '#81c784' }}
                      thumbColor={settings.paradoxDetectionEnabled ? '#4caf50' : '#f4f3f4'}
                    />
                  </View>

                  <View style={styles.option}>
                    <View style={styles.optionContent}>
                      <Ionicons name="analytics-outline" size={24} color="#3399ff" />
                      <View style={styles.optionText}>
                        <Text style={styles.optionTitle}>Pattern Recognition</Text>
                        <Text style={styles.optionDescription}>
                          Discover recurring themes
                        </Text>
                      </View>
                    </View>
                    <Switch
                      value={settings.themeDetectionEnabled}
                      onValueChange={(value) => handleSettingChange('themeDetectionEnabled', value)}
                      trackColor={{ false: '#ccc', true: '#81c784' }}
                      thumbColor={settings.themeDetectionEnabled ? '#4caf50' : '#f4f3f4'}
                    />
                  </View>

                  <View style={styles.option}>
                    <View style={styles.optionContent}>
                      <Ionicons name="rocket-outline" size={24} color="#9c27b0" />
                      <View style={styles.optionText}>
                        <Text style={styles.optionTitle}>Enhanced AI Mode</Text>
                        <Text style={styles.optionDescription}>
                          Deeper insights & predictive analysis
                        </Text>
                      </View>
                    </View>
                    <Switch
                      value={settings.enhancedAIMode}
                      onValueChange={(value) => handleSettingChange('enhancedAIMode', value)}
                      trackColor={{ false: '#ccc', true: '#81c784' }}
                      thumbColor={settings.enhancedAIMode ? '#4caf50' : '#f4f3f4'}
                    />
                  </View>
                </>
              )}
            </View>

            {/* Sound & Haptics */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Sound & Haptics</Text>
              
              <View style={styles.option}>
                <View style={styles.optionContent}>
                  <Ionicons name="volume-medium-outline" size={24} color="#ff9800" />
                  <View style={styles.optionText}>
                    <Text style={styles.optionTitle}>Sound Effects</Text>
                    <Text style={styles.optionDescription}>
                      {settings.soundEnabled ? 'Gentle ambient sounds' : 'All sounds disabled'}
                    </Text>
                  </View>
                </View>
                <Switch
                  value={settings.soundEnabled || false}
                  onValueChange={(value) => handleSettingChange('soundEnabled', value)}
                  trackColor={{ false: '#ccc', true: '#ffb74d' }}
                  thumbColor={settings.soundEnabled ? '#ff9800' : '#f4f3f4'}
                />
              </View>

              {settings.soundEnabled && (
                <>
                  <View style={styles.option}>
                    <View style={styles.optionContent}>
                      <Ionicons name="musical-note-outline" size={24} color="#ff9800" />
                      <View style={styles.optionText}>
                        <Text style={styles.optionTitle}>Interaction Sounds</Text>
                        <Text style={styles.optionDescription}>
                          Soft chimes for mood selection
                        </Text>
                      </View>
                    </View>
                    <Switch
                      value={settings.interactionSounds || false}
                      onValueChange={(value) => handleSettingChange('interactionSounds', value)}
                      trackColor={{ false: '#ccc', true: '#ffb74d' }}
                      thumbColor={settings.interactionSounds ? '#ff9800' : '#f4f3f4'}
                    />
                  </View>

                  <View style={styles.option}>
                    <View style={styles.optionContent}>
                      <Ionicons name="water-outline" size={24} color="#ff9800" />
                      <View style={styles.optionText}>
                        <Text style={styles.optionTitle}>Ambient Sounds</Text>
                        <Text style={styles.optionDescription}>
                          Mood-responsive background audio
                        </Text>
                      </View>
                    </View>
                    <Switch
                      value={settings.ambientSounds || false}
                      onValueChange={(value) => handleSettingChange('ambientSounds', value)}
                      trackColor={{ false: '#ccc', true: '#ffb74d' }}
                      thumbColor={settings.ambientSounds ? '#ff9800' : '#f4f3f4'}
                    />
                  </View>

                  <TouchableOpacity 
                    style={styles.option} 
                    onPress={() => {
                      Alert.alert('Volume Control', 'Volume control is available in your device settings');
                    }}
                  >
                    <View style={styles.optionContent}>
                      <Ionicons name="volume-low-outline" size={24} color="#ff9800" />
                      <View style={styles.optionText}>
                        <Text style={styles.optionTitle}>Sound Volume</Text>
                        <Text style={styles.optionDescription}>
                          {Math.round((settings.soundVolume || 0.3) * 100)}%
                        </Text>
                      </View>
                    </View>
                    <Ionicons name="chevron-forward" size={20} color="#ccc" />
                  </TouchableOpacity>
                </>
              )}

              <View style={styles.option}>
                <View style={styles.optionContent}>
                  <Ionicons name="phone-portrait-outline" size={24} color="#ff9800" />
                  <View style={styles.optionText}>
                    <Text style={styles.optionTitle}>Haptic Feedback</Text>
                    <Text style={styles.optionDescription}>
                      Gentle vibrations on interactions
                    </Text>
                  </View>
                </View>
                <Switch
                  value={settings.hapticEnabled || false}
                  onValueChange={(value) => handleSettingChange('hapticEnabled', value)}
                  trackColor={{ false: '#ccc', true: '#ffb74d' }}
                  thumbColor={settings.hapticEnabled ? '#ff9800' : '#f4f3f4'}
                />
              </View>
            </View>

            {/* Feature Insights */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Feature Insights</Text>
              
              <View style={styles.option}>
                <View style={styles.optionContent}>
                  <Ionicons name="bulb-outline" size={24} color="#ffc107" />
                  <View style={styles.optionText}>
                    <Text style={styles.optionTitle}>Discovery Hints</Text>
                    <Text style={styles.optionDescription}>
                      {discoveryEnabled ? 'Discover hidden features and tips' : 'Insights disabled'}
                    </Text>
                  </View>
                  {showDiscoveryHint && (
                    <DiscoveryIcon
                      hint={DISCOVERY_HINTS.settings_exploration}
                      onPress={() => {
                        markHintShown('settings_exploration');
                        setShowDiscoveryHint(false);
                      }}
                      size={18}
                      style={styles.discoveryIcon}
                    />
                  )}
                </View>
                <Switch
                  value={discoveryEnabled}
                  onValueChange={async (value) => {
                    setDiscoveryEnabledState(value);
                    await setDiscoveryEnabled(value);
                  }}
                  trackColor={{ false: '#ccc', true: '#ffd54f' }}
                  thumbColor={discoveryEnabled ? '#ffc107' : '#f4f3f4'}
                />
              </View>
            </View>

            {/* About */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>About</Text>
              
              <View style={styles.option}>
                <View style={styles.optionContent}>
                  <Ionicons name="information-circle-outline" size={24} color="#3399ff" />
                  <View style={styles.optionText}>
                    <Text style={styles.optionTitle}>OWNLY</Text>
                    <Text style={styles.optionDescription}>
                      Version 0.0.1 • {stats.currentStreak} day practice
                    </Text>
                  </View>
                </View>
              </View>

              <TouchableOpacity style={styles.option} onPress={resetOnboarding}>
                <View style={styles.optionContent}>
                  <Ionicons name="school-outline" size={24} color="#3399ff" />
                  <View style={styles.optionText}>
                    <Text style={styles.optionTitle}>Revisit Onboarding</Text>
                    <Text style={styles.optionDescription}>
                      {onboardingCompletionDate 
                        ? `Completed ${new Date(onboardingCompletionDate).toLocaleDateString()}`
                        : 'Learn about OWNLY features'
                      }
                    </Text>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#ccc" />
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Loading Overlay */}
        {loading && (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="large" color="#3399ff" />
            <Text style={styles.loadingText}>Processing...</Text>
          </View>
        )}
      </ScrollView>

      {/* Reflection Mode Modal */}
      <Modal
        visible={showReflectionModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowReflectionModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Choose Your Experience</Text>
            
            <TouchableOpacity 
              style={[styles.modeCard, settings.reflectionMode === 'private' && styles.modeCardActive]}
              onPress={async () => {
                try {
                  // Save both settings
                  await handleSettingChange('reflectionMode', 'private');
                  await handleSettingChange('privacyMode', 'privacy');
                  
                  // Close modal
                  setShowReflectionModal(false);
                  
                  // Show confirmation
                  Alert.alert(
                    'Privacy Mode Enabled',
                    'Complete Privacy mode has been activated. All data will stay on your device with no AI analysis.',
                    [{ text: 'OK' }]
                  );
                } catch (error) {
                  console.error('Error saving Privacy Mode:', error);
                  Alert.alert(
                    'Error',
                    'Failed to save Privacy Mode settings. Please try again.',
                    [{ text: 'OK' }]
                  );
                }
              }}
            >
              <Ionicons name="lock-closed" size={32} color="#4caf50" />
              <Text style={styles.modeTitle}>Complete Privacy</Text>
              <Text style={styles.modeDescription}>
                • All data stays on your device{'\n'}
                • No AI analysis or patterns{'\n'}
                • Pure personal reflection{'\n'}
                • Export your raw data anytime
              </Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.modeCard, settings.reflectionMode === 'deeper' && styles.modeCardActive]}
              onPress={async () => {
                try {
                  // Save both settings
                  await handleSettingChange('reflectionMode', 'deeper');
                  await handleSettingChange('privacyMode', 'enhanced');
                  
                  // Close modal
                  setShowReflectionModal(false);
                  
                  // Show confirmation
                  Alert.alert(
                    'Enhanced AI Mode Enabled',
                    'Deeper AI Reflection has been activated. You\'ll now receive enhanced insights and pattern detection.',
                    [{ text: 'OK' }]
                  );
                } catch (error) {
                  console.error('Error saving Enhanced AI Mode:', error);
                  Alert.alert(
                    'Error',
                    'Failed to save Enhanced AI Mode settings. Please try again.',
                    [{ text: 'OK' }]
                  );
                }
              }}
            >
              <Ionicons name="sparkles" size={32} color="#3399ff" />
              <Text style={styles.modeTitle}>Deeper AI Reflection</Text>
              <Text style={styles.modeDescription}>
                • Discover hidden patterns{'\n'}
                • Emotional paradox detection{'\n'}
                • Growth insights & themes{'\n'}
                • Therapeutic summaries
              </Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.modalCloseButton}
              onPress={() => setShowReflectionModal(false)}
            >
              <Text style={styles.modalCloseText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Feature Unlocks Modal */}
      <Modal
        visible={showFeatureModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowFeatureModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { maxHeight: '80%' }]}>
            <Text style={styles.modalTitle}>Progressive Features</Text>
            <ScrollView style={{ maxHeight: 400 }}>
              {PROGRESSIVE_FEATURES.map((feature) => {
                const progress = getUnlockProgress(feature, {
                  totalEntries: stats.totalCheckins,
                  reflectionDepth: stats.reflectionDepth,
                  consistentDays: stats.consistentDays,
                  growthScore: stats.growthScore
                });
                const isUnlocked = settings[feature.settingKey];
                
                return (
                  <TouchableOpacity
                    key={feature.id}
                    style={[styles.featureCard, isUnlocked && styles.featureCardUnlocked]}
                    onPress={() => {
                      if (!isUnlocked) {
                        Alert.alert(
                          feature.name,
                          `${feature.description}\n\nProgress: ${progress}%`,
                          [{ text: 'OK' }]
                        );
                      } else {
                        // Navigate to the unlocked feature
                        setShowFeatureModal(false);
                        if (feature.id === 'patternView') {
                          navigation.navigate('PatternView');
                        } else if (feature.id === 'connectionInsights') {
                          navigation.navigate('ConnectionInsights');
                        } else if (feature.id === 'advancedAnalysis') {
                          navigation.navigate('AdvancedAnalysis');
                        }
                      }
                    }}
                  >
                    <View style={styles.featureHeader}>
                      <Ionicons 
                        name={isUnlocked ? 'checkmark-circle' : 'lock-closed'} 
                        size={24} 
                        color={isUnlocked ? '#4caf50' : '#ccc'} 
                      />
                      <Text style={[styles.featureTitle, isUnlocked && styles.featureTitleUnlocked]}>
                        {feature.name}
                      </Text>
                    </View>
                    <Text style={styles.featureDescription}>{feature.description}</Text>
                    {!isUnlocked && (
                      <View style={styles.progressBar}>
                        <View style={[styles.progressFill, { width: `${progress}%` }]} />
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
            <TouchableOpacity 
              style={styles.modalCloseButton}
              onPress={() => setShowFeatureModal(false)}
            >
              <Text style={styles.modalCloseText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Time Picker */}
      {showTimePicker && (
        <DateTimePicker
          value={(() => {
            try {
              // Ensure we have a valid time string, default to current time if invalid
              const timeString = settings.reminderTime || '12:00 PM';
              const dateString = `2000-01-01T${timeString}`;
              const date = new Date(dateString);
              
              // Check if the date is valid
              if (isNaN(date.getTime())) {
                // If invalid, use current time
                return new Date();
              }
              
              return date;
            } catch (error) {
              // Fallback to current time if any error occurs
              return new Date();
            }
          })()}
          mode="time"
          is24Hour={false}
          display="default"
          onChange={(event, selectedDate) => {
            setShowTimePicker(false);
            if (selectedDate) {
              const timeString = selectedDate.toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit',
                hour12: true
              });
              handleSettingChange('reminderTime', timeString);
            }
          }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    backgroundColor: '#fff',
    paddingTop: 48,
    paddingBottom: 16,
    paddingHorizontal: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  advancedToggle: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginVertical: 10,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  advancedToggleContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  advancedToggleText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
    marginLeft: 8,
  },
  reflectionBanner: {
    backgroundColor: '#fff',
    margin: 16,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  bannerTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginBottom: 12,
    textTransform: 'uppercase',
  },
  reflectionChoice: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  choiceContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  choiceText: {
    marginLeft: 12,
    flex: 1,
  },
  choiceTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  choiceDescription: {
    fontSize: 13,
    color: '#666',
  },
  section: {
    marginTop: 24,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#eee',
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
    textTransform: 'uppercase',
    marginTop: 16,
    marginBottom: 8,
    marginHorizontal: 24,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  optionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  optionText: {
    marginLeft: 16,
    flex: 1,
  },
  optionTitle: {
    fontSize: 16,
    color: '#333',
    marginBottom: 2,
  },
  optionDescription: {
    fontSize: 13,
    color: '#666',
  },
  memoryVaultIcon: {
    fontSize: 24,
    width: 24,
    textAlign: 'center',
  },
  quarterlyArchiveIcon: {
    fontSize: 24,
    width: 24,
    textAlign: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    margin: 20,
    width: '90%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
    textAlign: 'center',
  },
  modeCard: {
    borderWidth: 2,
    borderColor: '#e0e0e0',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  modeCardActive: {
    borderColor: '#3399ff',
    backgroundColor: '#f0f7ff',
  },
  modeTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginTop: 8,
    marginBottom: 8,
  },
  modeDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  modalCloseButton: {
    marginTop: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  modalCloseText: {
    fontSize: 16,
    color: '#3399ff',
    fontWeight: '500',
  },
  featureCard: {
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
  },
  featureCardUnlocked: {
    backgroundColor: '#e8f5e9',
  },
  featureHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginLeft: 8,
  },
  featureTitleUnlocked: {
    color: '#2e7d32',
  },
  featureDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  progressBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  progressFill: {
    height: 4,
    backgroundColor: '#3399ff',
  },
  progressText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 8,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  comingSoonBadge: {
    backgroundColor: '#f3e5f5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  comingSoonText: {
    fontSize: 11,
    color: '#9c27b0',
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  discoveryIcon: {
    marginLeft: 8,
  },
  helpButton: {
    marginLeft: 8,
  },
  optionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  // Feature Progress Styles
  featureProgressSection: {
    marginBottom: 20,
  },
  featureProgressTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
    marginHorizontal: 24,
  },
  featureProgressCard: {
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    marginHorizontal: 24,
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  featureProgressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  featureIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  featureProgressInfo: {
    flex: 1,
  },
  featureName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  progressContainer: {
    marginBottom: 8,
  },

  requirementText: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
  },
  unlockedText: {
    fontSize: 12,
    color: '#4CAF50',
    fontStyle: 'italic',
    marginTop: 5,
  },
  encouragementCard: {
    backgroundColor: '#e8f5e9',
    padding: 16,
    borderRadius: 12,
    marginHorizontal: 24,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
  },
  encouragementTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2e7d32',
    marginBottom: 8,
  },
  encouragementText: {
    fontSize: 14,
    color: '#2e7d32',
    lineHeight: 20,
    marginBottom: 8,
  },
  encouragementStats: {
    fontSize: 12,
    color: '#4CAF50',
    fontWeight: '500',
  },

});

// Wrap SettingsScreen with Error Boundary
function SettingsScreenWithErrorBoundary(props: any) {
  return (
    <ErrorBoundary componentName="SettingsScreen">
      <SettingsScreen {...props} />
    </ErrorBoundary>
  );
}

export default SettingsScreenWithErrorBoundary;