import React, { useState } from 'react';
import { 
  View, Text, TouchableOpacity, StyleSheet, 
  Alert, SafeAreaView, ScrollView 
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

interface PermissionsScreenProps {
  onBack: () => void;
  onContinue: (skippedPermissions: string[]) => void;
  onSkip: () => void;
}

export default function PermissionsScreen({ onBack, onContinue, onSkip }: PermissionsScreenProps) {
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [microphoneEnabled, setMicrophoneEnabled] = useState(false);

  const handleNotifications = () => {
    // For now, just simulate permission request
    Alert.alert(
      'Gentle Reminders',
      'We can remind you to check in, but only if you want.',
      [
        { text: 'Not Now', style: 'cancel' },
        { 
          text: 'Enable Reminders', 
          onPress: () => setNotificationsEnabled(true)
        }
      ]
    );
  };

  const handleMicrophone = () => {
    Alert.alert(
      'Voice Reflections',
      'Sometimes speaking is easier than typing. Voice notes stay private on your device and can be transcribed to text.',
      [
        { text: 'Not Now', style: 'cancel' },
        { 
          text: 'Enable Voice', 
          onPress: () => setMicrophoneEnabled(true)
        }
      ]
    );
  };

  const handleContinue = () => {
    const skippedPermissions: string[] = [];
    if (!notificationsEnabled) skippedPermissions.push('notifications');
    if (!microphoneEnabled) skippedPermissions.push('microphone');
    onContinue(skippedPermissions);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Header with back button */}
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={onBack}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={24} color="#333" />
          </TouchableOpacity>
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>Optional Features</Text>
            <Text style={styles.headerSubtitle}>
              These help enhance your experience, but aren't required
            </Text>
          </View>
          <View style={styles.headerSpacer} />
        </View>

        <ScrollView 
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Permissions */}
          <View style={styles.permissionsContainer}>
            {/* Notifications */}
            <View style={styles.permissionCard}>
              <View style={styles.permissionHeader}>
                <Text style={styles.permissionIcon}>🔔</Text>
                <View style={styles.permissionText}>
                  <Text style={styles.permissionTitle}>Gentle Reminders</Text>
                  <Text style={styles.permissionDescription}>
                    We can remind you to check in, but only if you want.
                  </Text>
                </View>
              </View>
              <TouchableOpacity 
                style={[
                  styles.permissionButton,
                  notificationsEnabled && styles.permissionButtonEnabled
                ]}
                onPress={handleNotifications}
                disabled={notificationsEnabled}
              >
                <Text style={[
                  styles.permissionButtonText,
                  notificationsEnabled && styles.permissionButtonTextEnabled
                ]}>
                  {notificationsEnabled ? 'Enabled' : 'Enable Reminders'}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Microphone */}
            <View style={styles.permissionCard}>
              <View style={styles.permissionHeader}>
                <Text style={styles.permissionIcon}>🎤</Text>
                <View style={styles.permissionText}>
                  <Text style={styles.permissionTitle}>Voice Reflections</Text>
                  <Text style={styles.permissionDescription}>
                    Sometimes speaking is easier than typing. Voice notes stay private on your device.
                  </Text>
                </View>
              </View>
              <TouchableOpacity 
                style={[
                  styles.permissionButton,
                  microphoneEnabled && styles.permissionButtonEnabled
                ]}
                onPress={handleMicrophone}
                disabled={microphoneEnabled}
              >
                <Text style={[
                  styles.permissionButtonText,
                  microphoneEnabled && styles.permissionButtonTextEnabled
                ]}>
                  {microphoneEnabled ? 'Enabled' : 'Enable Voice'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>

        {/* Buttons */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity 
            style={styles.continueButton}
            onPress={handleContinue}
            activeOpacity={0.8}
          >
            <Text style={styles.continueButtonText}>Continue</Text>
            <Ionicons name="arrow-forward" size={20} color="#fff" />
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.skipButton}
            onPress={onSkip}
            activeOpacity={0.6}
          >
            <Text style={styles.skipButtonText}>Skip All</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#fff',
  },
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 20,
    backgroundColor: '#f8f9fa',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  backButton: {
    padding: 10,
    marginRight: 10,
  },
  headerContent: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  headerSpacer: {
    width: 44,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 20,
  },
  permissionsContainer: {
    gap: 20,
  },
  permissionCard: {
    backgroundColor: '#f8f9fa',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  permissionHeader: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  permissionIcon: {
    fontSize: 24,
    marginRight: 16,
    marginTop: 4,
  },
  permissionText: {
    flex: 1,
  },
  permissionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  permissionDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  permissionButton: {
    backgroundColor: '#e9ecef',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  permissionButtonEnabled: {
    backgroundColor: '#4CAF50',
  },
  permissionButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#666',
  },
  permissionButtonTextEnabled: {
    color: '#fff',
  },
  buttonContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    gap: 12,
  },
  continueButton: {
    backgroundColor: '#3399ff',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    shadowColor: '#3399ff',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  continueButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  skipButton: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  skipButtonText: {
    color: '#666',
    fontSize: 16,
    textDecorationLine: 'underline',
  },
}); 