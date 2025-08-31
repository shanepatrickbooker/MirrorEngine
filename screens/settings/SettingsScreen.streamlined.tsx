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
import { Share } from 'react-native';
import LoadTestButton from '../../components/LoadTestButton';

const CHECKINS_KEY = 'checkins';

function SettingsScreen({ navigation }: any) {
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [showReflectionModal, setShowReflectionModal] = useState(false);
  const [showAdvancedSettings, setShowAdvancedSettings] = useState(false);
  const [stats, setStats] = useState({ 
    totalCheckins: 0, 
    currentStreak: 0
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadSettings();
    loadStats();
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      loadSettings();
    }, [])
  );

  const loadSettings = async () => {
    const appSettings = await getSettings();
    setSettings(appSettings);
  };

  const loadStats = async () => {
    const checkinsRaw = await AsyncStorage.getItem(CHECKINS_KEY);
    const checkins = checkinsRaw ? JSON.parse(checkinsRaw) : [];
    
    setStats({
      totalCheckins: checkins.length,
      currentStreak: 0 // Simplified for now
    });
  };

  const handleSettingChange = async (key: keyof AppSettings, value: any) => {
    if (!settings) return;
    
    const updatedSettings = { ...settings, [key]: value };
    setSettings(updatedSettings);
    
    try {
      await updateSettings(updatedSettings);
    } catch (error) {
      console.error(`SettingsScreen: Failed to save ${key} = ${value}:`, error);
      throw error;
    }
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
              AsyncStorage.multiRemove([
                'checkins',
                '@OWNLY:starredInsights'
              ]).then(() => {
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
            </View>

            {/* Testing & Development */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Testing & Development</Text>
              <LoadTestButton onDataGenerated={() => {
                loadSettings();
                loadStats();
              }} />
              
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

            {/* About */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>About</Text>
              
              <View style={styles.option}>
                <View style={styles.optionContent}>
                  <Ionicons name="information-circle-outline" size={24} color="#3399ff" />
                  <View style={styles.optionText}>
                    <Text style={styles.optionTitle}>OWNLY</Text>
                    <Text style={styles.optionDescription}>
                      Version 0.0.1 • Simple mood tracking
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
                      Learn about OWNLY features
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
                  await handleSettingChange('reflectionMode', 'private');
                  await handleSettingChange('privacyMode', 'privacy');
                  setShowReflectionModal(false);
                  Alert.alert(
                    'Privacy Mode Enabled',
                    'Complete Privacy mode has been activated. All data will stay on your device with no AI analysis.',
                    [{ text: 'OK' }]
                  );
                } catch (error) {
                  console.error('Error saving Privacy Mode:', error);
                  Alert.alert('Error', 'Failed to save Privacy Mode settings. Please try again.', [{ text: 'OK' }]);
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
                  await handleSettingChange('reflectionMode', 'deeper');
                  await handleSettingChange('privacyMode', 'enhanced');
                  setShowReflectionModal(false);
                  Alert.alert(
                    'Enhanced AI Mode Enabled',
                    'Deeper AI Reflection has been activated. You\'ll now receive enhanced insights and pattern detection.',
                    [{ text: 'OK' }]
                  );
                } catch (error) {
                  console.error('Error saving Enhanced AI Mode:', error);
                  Alert.alert('Error', 'Failed to save Enhanced AI Mode settings. Please try again.', [{ text: 'OK' }]);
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

      {/* Time Picker */}
      {showTimePicker && (
        <DateTimePicker
          value={(() => {
            try {
              const timeString = settings.reminderTime || '12:00 PM';
              const dateString = `2000-01-01T${timeString}`;
              const date = new Date(dateString);
              
              if (isNaN(date.getTime())) {
                return new Date();
              }
              
              return date;
            } catch (error) {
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
