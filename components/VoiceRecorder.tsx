import React, { useEffect, useRef } from 'react';
import {
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
  Animated,
  Platform,
  PermissionsAndroid,
  Alert
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

interface VoiceRecorderProps {
  isRecording: boolean;
  duration: number;
  onStartRecording: () => void;
  onStopRecording: () => void;
  isRestMode?: boolean;
}

export default function VoiceRecorder({
  isRecording,
  duration,
  onStartRecording,
  onStopRecording,
  isRestMode = false
}: VoiceRecorderProps) {
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (isRecording) {
      // Pulsing animation for recording indicator
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.2,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [isRecording, pulseAnim]);

  const requestMicrophonePermission = async () => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
          {
            title: 'Microphone Permission',
            message: 'OWNLY needs access to your microphone to record voice entries.',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          }
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } catch (err) {
        console.warn(err);
        return false;
      }
    }
    return true; // iOS permissions are handled in Info.plist
  };

  const handlePress = async () => {
    // TEMPORARILY DISABLED: Audio recording functionality
    // This is just for testing voice icon display
    if (isRecording) {
      onStopRecording();
    } else {
      // Mock recording start - just call the callback
      onStartRecording();
    }
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.label, isRestMode && styles.labelRestMode]}>
        {isRecording ? 'Recording...' : 'Sometimes it\'s easier to speak'}
      </Text>
      
      <View style={styles.recorderRow}>
        <TouchableOpacity 
          onPress={handlePress}
          style={[
            styles.micButton,
            isRecording && styles.micButtonRecording,
            isRestMode && styles.micButtonRestMode
          ]}
        >
          <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
            <Ionicons 
              name={isRecording ? 'stop' : 'mic'} 
              size={24} 
              color={isRecording ? '#fff' : (isRestMode ? '#9b88a5' : '#3399ff')}
            />
          </Animated.View>
        </TouchableOpacity>

        {isRecording && (
          <View style={styles.recordingInfo}>
            <View style={styles.waveform}>
              {/* Simple waveform visualization */}
              {[...Array(5)].map((_, i) => (
                <Animated.View 
                  key={i}
                  style={[
                    styles.waveBar,
                    { 
                      height: 20 + Math.random() * 20
                    }
                  ]}
                />
              ))}
            </View>
            <Text style={[styles.duration, isRestMode && styles.durationRestMode]}>
              {formatDuration(duration)} / 2:00
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 16,
  },
  label: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
    textAlign: 'center',
  },
  labelRestMode: {
    color: '#9b88a5',
  },
  recorderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  micButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#f0f7ff',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#3399ff',
  },
  micButtonRecording: {
    backgroundColor: '#ff4444',
    borderColor: '#ff4444',
  },
  micButtonRestMode: {
    backgroundColor: '#2a2331',
    borderColor: '#9b88a5',
  },
  recordingInfo: {
    flex: 1,
    alignItems: 'center',
  },
  waveform: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    height: 40,
  },
  waveBar: {
    width: 4,
    backgroundColor: '#ff4444',
    borderRadius: 2,
  },
  duration: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  durationRestMode: {
    color: '#9b88a5',
  },
});