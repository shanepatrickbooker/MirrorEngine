import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { 
  useAppState, 
  useUserProfile, 
  useCurrentCheckin, 
  useInsightsCache, 
  useFeatureFlags, 
  useAppLoading 
} from './stateManager';

// Example component showing how to use the state manager
export function StateManagerExample() {
  // Get the full app state
  const appState = useAppState();
  
  // Get specific state slices with update functions
  const [userProfile, updateUserProfile] = useUserProfile();
  const [currentCheckin, updateCurrentCheckin] = useCurrentCheckin();
  const [insightsCache, updateInsightsCache] = useInsightsCache();
  const [featureFlags, updateFeatureFlags] = useFeatureFlags();
  const [isLoading, error] = useAppLoading();

  // Example: Update user profile
  const handleUpdateProfile = async () => {
    await updateUserProfile({
      name: 'John Doe',
      stats: {
        ...userProfile.stats,
        totalCheckins: userProfile.stats.totalCheckins + 1,
      },
    });
  };

  // Example: Start a new check-in
  const handleStartCheckin = async () => {
    await updateCurrentCheckin({
      mood: 'happy',
      reflection: 'Feeling great today!',
      date: new Date().toISOString(),
      isComplete: false,
      isSaving: false,
    });
  };

  // Example: Complete the check-in
  const handleCompleteCheckin = async () => {
    await updateCurrentCheckin({
      isComplete: true,
      isSaving: true,
    });
    
    // Simulate saving
    setTimeout(async () => {
      await updateCurrentCheckin({
        isSaving: false,
      });
    }, 1000);
  };

  // Example: Toggle feature flags
  const handleToggleRestMode = async () => {
    await updateFeatureFlags({
      restMode: !featureFlags.restMode,
    });
  };

  // Example: Cache an insight
  const handleCacheInsight = async () => {
    await updateInsightsCache({
      checkinInsights: {
        ...insightsCache.checkinInsights,
        [Date.now().toString()]: {
          type: 'mood_analysis',
          content: 'You seem to be in a positive mood today',
          timestamp: new Date().toISOString(),
        },
      },
    });
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Loading app state...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Error: {error}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>State Manager Example</Text>
      
      {/* User Profile Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>User Profile</Text>
        <Text>Name: {userProfile.name || 'Not set'}</Text>
        <Text>Total Check-ins: {userProfile.stats.totalCheckins}</Text>
        <Text>Current Streak: {userProfile.stats.currentStreak}</Text>
        <TouchableOpacity style={styles.button} onPress={handleUpdateProfile}>
          <Text style={styles.buttonText}>Update Profile</Text>
        </TouchableOpacity>
      </View>

      {/* Current Check-in Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Current Check-in</Text>
        <Text>Mood: {currentCheckin.mood || 'Not set'}</Text>
        <Text>Complete: {currentCheckin.isComplete ? 'Yes' : 'No'}</Text>
        <Text>Saving: {currentCheckin.isSaving ? 'Yes' : 'No'}</Text>
        <View style={styles.buttonRow}>
          <TouchableOpacity style={styles.button} onPress={handleStartCheckin}>
            <Text style={styles.buttonText}>Start Check-in</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.button} onPress={handleCompleteCheckin}>
            <Text style={styles.buttonText}>Complete</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Feature Flags Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Feature Flags</Text>
        <Text>Rest Mode: {featureFlags.restMode ? 'On' : 'Off'}</Text>
        <Text>Enhanced AI: {featureFlags.enhancedAI ? 'On' : 'Off'}</Text>
        <TouchableOpacity style={styles.button} onPress={handleToggleRestMode}>
          <Text style={styles.buttonText}>Toggle Rest Mode</Text>
        </TouchableOpacity>
      </View>

      {/* Insights Cache Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Insights Cache</Text>
        <Text>Cached Insights: {Object.keys(insightsCache.checkinInsights).length}</Text>
        <TouchableOpacity style={styles.button} onPress={handleCacheInsight}>
          <Text style={styles.buttonText}>Cache Insight</Text>
        </TouchableOpacity>
      </View>

      {/* App State Info */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>App State Info</Text>
        <Text>Last Sync: {new Date(appState.lastSync).toLocaleTimeString()}</Text>
        <Text>User ID: {userProfile.id}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#333',
  },
  section: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 10,
    color: '#333',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  button: {
    backgroundColor: '#4CAF50',
    padding: 10,
    borderRadius: 5,
    marginTop: 10,
    minWidth: 100,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
  },
  loadingText: {
    fontSize: 18,
    textAlign: 'center',
    color: '#666',
  },
  errorText: {
    fontSize: 18,
    textAlign: 'center',
    color: '#f44336',
  },
});

export default StateManagerExample; 