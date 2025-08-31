import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { 
  useFeatureAvailability,
  useUnlockableFeatures,
  useLockedFeatures,
  useUnlockedFeatures,
  useFeatureUnlock,
  useUpdateFeatureProgress,
  useUserProfile
} from './stateManager';

// Example component showing the feature flags system
export function FeatureFlagsExample() {
  const [userProfile, updateUserProfile] = useUserProfile();
  const unlockFeature = useFeatureUnlock();
  const updateFeatureProgress = useUpdateFeatureProgress();
  
  const unlockableFeatures = useUnlockableFeatures();
  const lockedFeatures = useLockedFeatures();
  const unlockedFeatures = useUnlockedFeatures();

  // Example: Simulate completing a check-in
  const handleCompleteCheckin = async () => {
    await updateUserProfile({
      stats: {
        ...userProfile.stats,
        totalCheckins: userProfile.stats.totalCheckins + 1,
        currentStreak: userProfile.stats.currentStreak + 1,
      },
    });
    
    // Update feature progress after check-in
    await updateFeatureProgress();
  };

  // Example: Unlock a feature
  const handleUnlockFeature = async (featureId: string) => {
    const result = await unlockFeature(featureId);
    };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Feature Flags System</Text>
      
      {/* User Stats */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Your Progress</Text>
        <Text>Total Check-ins: {userProfile.stats.totalCheckins}</Text>
        <Text>Current Streak: {userProfile.stats.currentStreak} days</Text>
        <Text>Longest Streak: {userProfile.stats.longestStreak} days</Text>
        <TouchableOpacity style={styles.button} onPress={handleCompleteCheckin}>
          <Text style={styles.buttonText}>Complete Check-in</Text>
        </TouchableOpacity>
      </View>

      {/* Unlockable Features */}
      {unlockableFeatures.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Ready to Unlock! 🎉</Text>
          {unlockableFeatures.map(feature => (
            <View key={feature.id} style={styles.featureCard}>
              <View style={styles.featureHeader}>
                <Text style={styles.featureIcon}>{feature.icon}</Text>
                <View style={styles.featureInfo}>
                  <Text style={styles.featureName}>{feature.name}</Text>
                  <Text style={styles.featureDescription}>{feature.description}</Text>
                </View>
              </View>
              <TouchableOpacity 
                style={styles.unlockButton} 
                onPress={() => handleUnlockFeature(feature.id)}
              >
                <Text style={styles.unlockButtonText}>Unlock Now</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}

      {/* Locked Features */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Coming Soon 🔒</Text>
        {lockedFeatures.map(feature => {
          const availability = useFeatureAvailability(feature.id);
          return (
            <View key={feature.id} style={styles.featureCard}>
              <View style={styles.featureHeader}>
                <Text style={styles.featureIcon}>{feature.icon}</Text>
                <View style={styles.featureInfo}>
                  <Text style={styles.featureName}>{feature.name}</Text>
                  <Text style={styles.featureDescription}>{feature.description}</Text>
                </View>
              </View>
              <View style={styles.progressContainer}>
                <View style={styles.progressBar}>
                  <View 
                    style={[
                      styles.progressFill, 
                      { width: `${feature.progress.percentage}%` }
                    ]} 
                  />
                </View>
                <Text style={styles.progressText}>
                  {feature.progress.current}/{feature.progress.required} 
                  ({Math.round(feature.progress.percentage)}%)
                </Text>
              </View>
              <Text style={styles.requirementText}>{availability.progress}</Text>
            </View>
          );
        })}
      </View>

      {/* Unlocked Features */}
      {unlockedFeatures.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Unlocked Features ✅</Text>
          {unlockedFeatures.map(feature => (
            <View key={feature.id} style={styles.featureCard}>
              <View style={styles.featureHeader}>
                <Text style={styles.featureIcon}>{feature.icon}</Text>
                <View style={styles.featureInfo}>
                  <Text style={styles.featureName}>{feature.name}</Text>
                  <Text style={styles.featureDescription}>{feature.description}</Text>
                </View>
              </View>
              <Text style={styles.unlockedText}>
                Unlocked on {new Date(feature.unlockedAt!).toLocaleDateString()}
              </Text>
            </View>
          ))}
        </View>
      )}

      {/* Feature Requirements Summary */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Feature Requirements</Text>
        <Text style={styles.requirementSummary}>
          • Body Mapping: 3 check-ins{'\n'}
          • Voice Recording: 5 check-ins{'\n'}
          • Parts Work: 7 check-ins{'\n'}
          • Smart Recommendations: 8 check-ins{'\n'}
          • Enhanced AI: 10 check-ins{'\n'}
          • Rest Mode: 5-day streak{'\n'}
          • Quarterly Reviews: 30 days
        </Text>
      </View>
    </ScrollView>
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
    marginBottom: 15,
    color: '#333',
  },
  featureCard: {
    backgroundColor: '#f8f9fa',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
  },
  featureHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  featureIcon: {
    fontSize: 24,
    marginRight: 10,
  },
  featureInfo: {
    flex: 1,
  },
  featureName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  featureDescription: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  progressContainer: {
    marginBottom: 8,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 5,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4CAF50',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  requirementText: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
  },
  unlockButton: {
    backgroundColor: '#4CAF50',
    padding: 8,
    borderRadius: 5,
    alignItems: 'center',
    marginTop: 5,
  },
  unlockButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  unlockedText: {
    fontSize: 12,
    color: '#4CAF50',
    fontStyle: 'italic',
    marginTop: 5,
  },
  button: {
    backgroundColor: '#2196F3',
    padding: 10,
    borderRadius: 5,
    marginTop: 10,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
  },
  requirementSummary: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
});

export default FeatureFlagsExample; 