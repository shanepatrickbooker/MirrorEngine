import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { Audio } from 'expo-av';

const AUDIO_STORAGE_KEY = 'voice_recordings';
const MAX_RECORDING_DURATION = 120; // 2 minutes in seconds

export interface VoiceRecording {
  id: string;
  path: string;
  duration: number;
  date: string;
  transcription?: string;
}

export class AudioRecorder {
  private recording: Audio.Recording | null = null;
  private recordingTimer: ReturnType<typeof setInterval> | null = null;
  private startTime: number = 0;
  private recordingPath: string | null = null;
  private onDurationUpdate?: (duration: number) => void;

  async startRecording(onDurationUpdate?: (duration: number) => void): Promise<string> {
    try {
      // Request permissions
      const { status } = await Audio.requestPermissionsAsync();
      if (status !== 'granted') {
        throw new Error('Audio recording permissions not granted');
      }

      // Set audio mode
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      this.onDurationUpdate = onDurationUpdate;
      this.startTime = Date.now();
      
      // Create and start recording
      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      this.recording = recording;
      
      // Get the URI
      const uri = recording.getURI();
      this.recordingPath = uri || `voice_${Date.now()}.m4a`;
      
      // Start duration timer
      this.recordingTimer = setInterval(() => {
        const duration = Math.floor((Date.now() - this.startTime) / 1000);
        
        if (duration >= MAX_RECORDING_DURATION) {
          this.stopRecording();
        } else if (this.onDurationUpdate) {
          this.onDurationUpdate(duration);
        }
      }, 1000);
      
      console.log('Recording started:', this.recordingPath);
      
      return this.recordingPath;
    } catch (error) {
      console.error('Failed to start recording:', error);
      throw error;
    }
  }

  async stopRecording(): Promise<{ path: string; duration: number } | null> {
    if (!this.recording) return null;
    
    try {
      // Clear timer
      if (this.recordingTimer) {
        clearInterval(this.recordingTimer);
        this.recordingTimer = null;
      }
      
      // Stop and unload the recording
      await this.recording.stopAndUnloadAsync();
      
      // Reset audio mode
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
      });
      
      const duration = Math.floor((Date.now() - this.startTime) / 1000);
      const uri = await this.recording.getURI();
      const path = uri || this.recordingPath || '';
      
      // Reset state
      this.recording = null;
      this.recordingPath = null;
      this.startTime = 0;
      this.onDurationUpdate = undefined;
      
      console.log('Recording stopped:', path, 'Duration:', duration);
      
      return { path, duration };
    } catch (error) {
      console.error('Failed to stop recording:', error);
      return null;
    }
  }

  async deleteRecording(path: string): Promise<void> {
    // In production, delete the actual audio file
    console.log('Deleting recording:', path);
  }
}

// Save audio recording reference
export async function saveAudioRecording(recording: VoiceRecording): Promise<void> {
  try {
    const existingRaw = await AsyncStorage.getItem(AUDIO_STORAGE_KEY);
    const existing = existingRaw ? JSON.parse(existingRaw) : [];
    
    existing.push(recording);
    
    await AsyncStorage.setItem(AUDIO_STORAGE_KEY, JSON.stringify(existing));
  } catch (error) {
    console.error('Error saving audio recording:', error);
  }
}

// Get audio recording by ID
export async function getAudioRecording(id: string): Promise<VoiceRecording | null> {
  try {
    const recordingsRaw = await AsyncStorage.getItem(AUDIO_STORAGE_KEY);
    const recordings = recordingsRaw ? JSON.parse(recordingsRaw) : [];
    
    return recordings.find((r: VoiceRecording) => r.id === id) || null;
  } catch (error) {
    console.error('Error getting audio recording:', error);
    return null;
  }
}

// Delete audio recording
export async function deleteAudioRecording(id: string): Promise<void> {
  try {
    const recordingsRaw = await AsyncStorage.getItem(AUDIO_STORAGE_KEY);
    const recordings = recordingsRaw ? JSON.parse(recordingsRaw) : [];
    
    const recording = recordings.find((r: VoiceRecording) => r.id === id);
    if (recording) {
      // Delete the actual audio file
      const recorder = new AudioRecorder();
      await recorder.deleteRecording(recording.path);
      
      // Remove from storage
      const filtered = recordings.filter((r: VoiceRecording) => r.id !== id);
      await AsyncStorage.setItem(AUDIO_STORAGE_KEY, JSON.stringify(filtered));
    }
  } catch (error) {
    console.error('Error deleting audio recording:', error);
  }
}

// Mock speech-to-text function
// In production, you would use react-native-voice or platform APIs
export async function transcribeAudio(path: string): Promise<string> {
  // Simulate transcription delay
  await new Promise<void>(resolve => setTimeout(resolve, 2000));
  
  // Return mock transcription
  const mockTranscriptions = [
    "I'm feeling really overwhelmed today. Work has been incredibly stressful and I don't know how to handle all these deadlines.",
    "Actually feeling pretty good today. Had a great conversation with a friend and realized I've been making progress.",
    "Just tired. Really, really tired. I think I need to take better care of myself.",
    "I noticed I'm getting anxious about the same things again. Maybe there's a pattern here I need to explore.",
  ];
  
  return mockTranscriptions[Math.floor(Math.random() * mockTranscriptions.length)];
}

// Clean up old recordings (older than 30 days)
export async function cleanupOldRecordings(): Promise<void> {
  try {
    const recordingsRaw = await AsyncStorage.getItem(AUDIO_STORAGE_KEY);
    const recordings = recordingsRaw ? JSON.parse(recordingsRaw) : [];
    
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const recorder = new AudioRecorder();
    
    const filtered = recordings.filter((r: VoiceRecording) => {
      const recordingDate = new Date(r.date);
      if (recordingDate < thirtyDaysAgo) {
        // Delete old audio file
        recorder.deleteRecording(r.path);
        return false;
      }
      return true;
    });
    
    await AsyncStorage.setItem(AUDIO_STORAGE_KEY, JSON.stringify(filtered));
  } catch (error) {
    console.error('Error cleaning up old recordings:', error);
  }
}