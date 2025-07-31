import React, { useState } from 'react';
import { 
  View, Text, TouchableOpacity, StyleSheet, 
  Alert 
} from 'react-native';

interface PermissionsScreenProps {
  onContinue: (skippedPermissions: string[]) => void;
  onSkip: () => void;
}

export default function PermissionsScreen({ onContinue, onSkip }: PermissionsScreenProps) {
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
      'Sometimes speaking is easier than typing. Voice notes stay private on your device.',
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
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>
          Optional Features
        </Text>
        <Text style={styles.subtitle}>
          These help enhance your experience, but aren't required
        </Text>
      </View>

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

      {/* Bottom text */}
      <View style={styles.bottomText}>
        <Text style={styles.bottomTextContent}>
          You can change these anytime in Settings.
        </Text>
      </View>

      {/* Buttons */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity 
          style={styles.continueButton}
          onPress={handleContinue}
          activeOpacity={0.8}
        >
          <Text style={styles.continueButtonText}>Continue</Text>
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
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingHorizontal: 24,
  },
  header: {
    alignItems: 'center',
    marginTop: 60,
    marginBottom: 40,
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
  },
  permissionsContainer: {
    flex: 1,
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
    marginTop: 2,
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
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#3399ff',
  },
  permissionButtonEnabled: {
    backgroundColor: '#e8f5e9',
    borderColor: '#4caf50',
  },
  permissionButtonText: {
    color: '#3399ff',
    fontSize: 16,
    fontWeight: '500',
  },
  permissionButtonTextEnabled: {
    color: '#4caf50',
  },
  bottomText: {
    alignItems: 'center',
    marginBottom: 20,
  },
  bottomTextContent: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
  },
  buttonContainer: {
    paddingBottom: 40,
    gap: 12,
  },
  continueButton: {
    backgroundColor: '#3399ff',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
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