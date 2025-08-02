import React, { useState, useEffect } from 'react';
import {
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
  Animated,
  Alert,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { audioRecorder } from '../utils/audioManager';

interface VoicePlaybackProps {
  recordingPath: string;
  duration: number;
  isRestMode?: boolean;
}

export default function VoicePlayback({
  recordingPath,
  duration,
  isRestMode = false
}: VoicePlaybackProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const pulseAnim = new Animated.Value(1);

  useEffect(() => {
    if (isPlaying) {
      // Pulsing animation for playing indicator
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
  }, [isPlaying, pulseAnim]);

  const handlePlayPress = async () => {
    try {
      if (isPlaying) {
        console.log('Stopping playback...');
        await audioRecorder.stopPlaying();
        setIsPlaying(false);
        setCurrentTime(0);
      } else {
        console.log('Starting playback...');
        setIsPlaying(true);
        setCurrentTime(0);
        
        try {
          await audioRecorder.playRecording(recordingPath);
          
          // Reset state after playback completes
          setTimeout(() => {
            setIsPlaying(false);
            setCurrentTime(0);
          }, duration * 1000);
        } catch (audioError: any) {
          console.error('Audio playback error:', audioError);
          setIsPlaying(false);
          setCurrentTime(0);
          
          // Provide more specific error messages
          let errorMessage = 'Failed to play recording. Please try again.';
          if (audioError.message?.includes('not found')) {
            errorMessage = 'Audio file not found. The recording may have been deleted.';
          } else if (audioError.message?.includes('format not supported')) {
            errorMessage = 'Audio file format not supported. Please record a new reflection.';
          } else if (audioError.message?.includes('corrupted')) {
            errorMessage = 'Audio file is corrupted. Please record a new reflection.';
          }
          
          Alert.alert('Playback Error', errorMessage);
        }
      }
    } catch (error) {
      console.error('Playback error:', error);
      Alert.alert('Playback Error', 'Failed to play recording. Please try again.');
      setIsPlaying(false);
      setCurrentTime(0);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.label, isRestMode && styles.labelRestMode]}>
        {isPlaying ? 'Playing your reflection...' : 'Listen to your reflection'}
      </Text>
      
      <View style={styles.playbackRow}>
        <TouchableOpacity 
          onPress={handlePlayPress}
          style={[
            styles.playButton,
            isPlaying && styles.playButtonPlaying,
            isRestMode && styles.playButtonRestMode
          ]}
        >
          <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
            <Ionicons 
              name={isPlaying ? 'stop' : 'play'} 
              size={24} 
              color={isPlaying ? '#fff' : (isRestMode ? '#9b88a5' : '#3399ff')}
            />
          </Animated.View>
        </TouchableOpacity>

        <View style={styles.playbackInfo}>
          <View style={styles.progressBar}>
            <View 
              style={[
                styles.progressFill,
                { 
                  width: `${isPlaying ? (currentTime / duration) * 100 : 0}%`,
                  backgroundColor: isRestMode ? '#9b88a5' : '#3399ff'
                }
              ]} 
            />
          </View>
          <Text style={[styles.duration, isRestMode && styles.durationRestMode]}>
            {formatTime(currentTime)} / {formatTime(duration)}
          </Text>
        </View>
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
  playbackRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  playButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#f0f7ff',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#3399ff',
  },
  playButtonPlaying: {
    backgroundColor: '#ff4444',
    borderColor: '#ff4444',
  },
  playButtonRestMode: {
    backgroundColor: '#f8f5ff',
    borderColor: '#9b88a5',
  },
  playbackInfo: {
    flex: 1,
    maxWidth: 200,
  },
  progressBar: {
    height: 4,
    backgroundColor: '#e0e0e0',
    borderRadius: 2,
    marginBottom: 4,
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  duration: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  durationRestMode: {
    color: '#9b88a5',
  },
}); 