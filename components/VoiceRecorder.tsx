import React, { useEffect, useRef, useState } from 'react';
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
import { audioRecorder } from '../utils/audioManager';
import VoicePlayback from './VoicePlayback';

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
  const [recordingPath, setRecordingPath] = useState<string | null>(null);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [showPlayback, setShowPlayback] = useState(false);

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
    try {
      if (isRecording) {
        console.log('Stopping voice recording via parent...');
        // Let the parent handle the stop recording logic
        onStopRecording();
      } else {
        console.log('Starting voice recording...');
        
        // Request permission first
        const hasPermission = await requestMicrophonePermission();
        if (!hasPermission) {
          Alert.alert('Permission Required', 'Microphone permission is required to record voice entries.');
          return;
        }

        // Reset playback state
        setShowPlayback(false);
        setRecordingPath(null);
        setRecordingDuration(0);

        // Start recording
        const path = await audioRecorder.startRecording((duration) => {
          console.log('Recording duration update:', duration);
          // You can add duration update logic here if needed
        });
        
        console.log('Voice recording started:', path);
        onStartRecording();
      }
    } catch (error) {
      console.error('Voice recording error:', error);
      Alert.alert('Recording Error', 'Failed to record audio. Please try again.');
    }
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Show playback component if we have a recording
  if (showPlayback && recordingPath) {
    return (
      <View style={styles.container}>
        <VoicePlayback
          recordingPath={recordingPath}
          duration={recordingDuration}
          isRestMode={isRestMode}
        />
        <TouchableOpacity 
          onPress={() => {
            setShowPlayback(false);
            setRecordingPath(null);
            setRecordingDuration(0);
          }}
          style={[styles.newRecordingButton, isRestMode && styles.newRecordingButtonRestMode]}
        >
          <Ionicons 
            name="mic" 
            size={16} 
            color={isRestMode ? '#9b88a5' : '#3399ff'}
          />
          <Text style={[styles.newRecordingText, isRestMode && styles.newRecordingTextRestMode]}>
            New Recording
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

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
    backgroundColor: '#f8f5ff',
    borderColor: '#9b88a5',
  },
  recordingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  waveform: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 2,
  },
  waveBar: {
    width: 3,
    backgroundColor: '#3399ff',
    borderRadius: 2,
  },
  duration: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  durationRestMode: {
    color: '#9b88a5',
  },
  newRecordingButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#f0f7ff',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#3399ff',
    marginTop: 12,
  },
  newRecordingButtonRestMode: {
    backgroundColor: '#f8f5ff',
    borderColor: '#9b88a5',
  },
  newRecordingText: {
    fontSize: 14,
    color: '#3399ff',
    fontWeight: '500',
  },
  newRecordingTextRestMode: {
    color: '#9b88a5',
  },
});