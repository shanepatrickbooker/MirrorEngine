import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  SafeAreaView,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import * as Animatable from 'react-native-animatable';
import AsyncStorage from '@react-native-async-storage/async-storage';
import VoicePlayback from '../components/VoicePlayback';

interface VoiceRecording {
  id: string;
  date: string;
  time: string;
  duration: number;
  mood: string;
  voiceId: string;
  audioPath: string;
}

const AudioRecordingsHistory: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [recordings, setRecordings] = useState<VoiceRecording[]>([]);
  const [loading, setLoading] = useState(true);
  const [playingId, setPlayingId] = useState<string | null>(null);

  useEffect(() => {
    loadVoiceRecordings();
  }, []);

  const loadVoiceRecordings = async () => {
    try {
      setLoading(true);
      
      // Load all check-ins from AsyncStorage
      const checkinsData = await AsyncStorage.getItem('checkins');
      if (!checkinsData) {
        setRecordings([]);
        setLoading(false);
        return;
      }

      const allCheckins = JSON.parse(checkinsData);
      
      // Filter check-ins that have voice recordings
      const voiceCheckins = allCheckins.filter((checkin: any) => 
        checkin.voiceId && checkin.voiceId !== 'mock_voice_id'
      );

      // Transform into VoiceRecording objects
      const voiceRecordings: VoiceRecording[] = voiceCheckins.map((checkin: any) => {
        const date = new Date(checkin.timestamp);
        return {
          id: checkin.id || `recording_${checkin.timestamp}`,
          date: date.toLocaleDateString(),
          time: date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          duration: checkin.voiceDuration || 30, // Default duration if not stored
          mood: checkin.mood || 'neutral',
          voiceId: checkin.voiceId,
          audioPath: checkin.voiceId, // The voiceId is the audio file path
        };
      });

      // Sort by date (newest first)
      voiceRecordings.sort((a, b) => new Date(b.date + ' ' + b.time).getTime() - new Date(a.date + ' ' + a.time).getTime());
      
      setRecordings(voiceRecordings);
    } catch (error) {
      console.error('Error loading voice recordings:', error);
      Alert.alert('Error', 'Failed to load voice recordings');
    } finally {
      setLoading(false);
    }
  };

  const getMoodEmoji = (mood: string) => {
    const moodEmojis: { [key: string]: string } = {
      'happy': '😊',
      'excited': '🤩',
      'grateful': '🙏',
      'peaceful': '😌',
      'neutral': '😐',
      'sad': '😔',
      'anxious': '😰',
      'angry': '😠',
      'frustrated': '😤',
      'overwhelmed': '😵',
    };
    return moodEmojis[mood] || '😐';
  };

  const formatDuration = (seconds: number) => {
    if (seconds < 60) {
      return `${seconds} second${seconds !== 1 ? 's' : ''}`;
    }
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    if (remainingSeconds === 0) {
      return `${minutes} minute${minutes !== 1 ? 's' : ''}`;
    }
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const handlePlaybackStart = (recordingId: string) => {
    setPlayingId(recordingId);
  };

  const handlePlaybackStop = () => {
    setPlayingId(null);
  };

  const renderRecordingItem = ({ item }: { item: VoiceRecording }) => (
    <Animatable.View 
      animation="fadeInUp" 
      delay={100}
      style={styles.recordingCard}
    >
      <View style={styles.recordingHeader}>
        <View style={styles.dateTimeContainer}>
          <Text style={styles.dateText}>{item.date}</Text>
          <Text style={styles.timeText}>{item.time}</Text>
        </View>
        <View style={styles.moodContainer}>
          <Text style={styles.moodEmoji}>{getMoodEmoji(item.mood)}</Text>
          <Text style={styles.moodText}>{item.mood}</Text>
        </View>
      </View>

      <View style={styles.recordingDetails}>
        <View style={styles.durationContainer}>
          <Ionicons name="time-outline" size={16} color="#666" />
          <Text style={styles.durationText}>{formatDuration(item.duration)}</Text>
        </View>
        
        <View style={styles.playbackContainer}>
          {playingId === item.id ? (
            <VoicePlayback
              recordingPath={item.audioPath}
              duration={item.duration}
              isRestMode={false}
            />
          ) : (
            <TouchableOpacity
              style={styles.playButton}
              onPress={() => {
                console.log('Starting playback for recording:', item.id);
                console.log('Audio path:', item.audioPath);
                console.log('Duration:', item.duration);
                handlePlaybackStart(item.id);
              }}
            >
              <Ionicons name="play" size={20} color="#3399ff" />
              <Text style={styles.playButtonText}>Play</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </Animatable.View>
  );

  const renderEmptyState = () => (
    <Animatable.View 
      animation="fadeIn" 
      style={styles.emptyStateContainer}
    >
      <Ionicons name="mic-outline" size={64} color="#ccc" />
      <Text style={styles.emptyStateTitle}>No Voice Recordings Yet</Text>
      <Text style={styles.emptyStateText}>
        Record your first reflection during check-in to see it here.
      </Text>
      <TouchableOpacity
        style={styles.startRecordingButton}
        onPress={() => navigation.navigate('MainTabs')}
      >
        <Ionicons name="mic" size={20} color="#fff" />
        <Text style={styles.startRecordingButtonText}>Start Recording</Text>
      </TouchableOpacity>
    </Animatable.View>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#3399ff" />
          <Text style={styles.loadingText}>Loading voice recordings...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Voice Reflections</Text>
        <TouchableOpacity
          style={styles.refreshButton}
          onPress={loadVoiceRecordings}
        >
          <Ionicons name="refresh" size={24} color="#3399ff" />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        {recordings.length === 0 ? (
          renderEmptyState()
        ) : (
          <>
            <View style={styles.statsContainer}>
              <Text style={styles.statsText}>
                {recordings.length} voice reflection{recordings.length !== 1 ? 's' : ''}
              </Text>
            </View>
            
            <FlatList
              data={recordings}
              renderItem={renderRecordingItem}
              keyExtractor={(item) => item.id}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.listContainer}
            />
          </>
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
  },
  refreshButton: {
    padding: 8,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  statsContainer: {
    paddingVertical: 16,
  },
  statsText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  listContainer: {
    paddingBottom: 20,
  },
  recordingCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  recordingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  dateTimeContainer: {
    flex: 1,
  },
  dateText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  timeText: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  moodContainer: {
    alignItems: 'center',
  },
  moodEmoji: {
    fontSize: 24,
    marginBottom: 4,
  },
  moodText: {
    fontSize: 12,
    color: '#666',
    textTransform: 'capitalize',
  },
  recordingDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  durationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  durationText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 4,
  },
  playbackContainer: {
    minWidth: 80,
  },
  playButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f7ff',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#3399ff',
  },
  playButtonText: {
    fontSize: 14,
    color: '#3399ff',
    fontWeight: '500',
    marginLeft: 4,
  },
  emptyStateContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  startRecordingButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#3399ff',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
  },
  startRecordingButtonText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '500',
    marginLeft: 8,
  },
});

export default AudioRecordingsHistory; 