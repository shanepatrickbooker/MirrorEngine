import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import AudioRecorderPlayer, {
  AVEncoderAudioQualityIOSType,
  AVEncodingOption,
  AudioEncoderAndroidType,
  AudioSourceAndroidType,
  OutputFormatAndroidType,
} from 'react-native-audio-recorder-player';

const AUDIO_STORAGE_KEY = 'voice_recordings';
const MAX_RECORDING_DURATION = 120; // 2 minutes in seconds

export interface VoiceRecording {
  id: string;
  path: string;
  duration: number;
  date: string;
  transcription?: string;
}

class AudioRecorder {
  private audioRecorderPlayer: any;
  private recordingTimer: ReturnType<typeof setInterval> | null = null;
  private startTime: number = 0;
  private recordingPath: string | null = null;
  private onDurationUpdate?: (duration: number) => void;

  constructor() {
    this.audioRecorderPlayer = new (AudioRecorderPlayer as any)();
  }

  async startRecording(onDurationUpdate?: (duration: number) => void): Promise<string> {
    try {
      this.onDurationUpdate = onDurationUpdate;
      this.startTime = Date.now();
      
      // Configure recording options
      const audioSet = {
        AudioEncoderAndroid: AudioEncoderAndroidType.AAC,
        AudioSourceAndroid: AudioSourceAndroidType.MIC,
        AVEncoderAudioQualityKeyIOS: AVEncoderAudioQualityIOSType.high,
        AVNumberOfChannelsKeyIOS: 2,
        AVFormatIDKeyIOS: 'aac' as any,
        OutputFormatAndroid: OutputFormatAndroidType.AAC_ADTS,
      };

      // Start recording
      const uri = await this.audioRecorderPlayer.startRecorder(undefined, audioSet);
      this.recordingPath = uri;
      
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
    try {
      // Clear timer
      if (this.recordingTimer) {
        clearInterval(this.recordingTimer);
        this.recordingTimer = null;
      }
      
      // Stop recording
      const result = await this.audioRecorderPlayer.stopRecorder();
      const duration = Math.floor((Date.now() - this.startTime) / 1000);
      
      // Reset state
      this.startTime = 0;
      this.onDurationUpdate = undefined;
      
      console.log('Recording stopped:', result, 'Duration:', duration);
      
      return {
        path: result || '',
        duration,
      };
    } catch (error) {
      console.error('Failed to stop recording:', error);
      return null;
    }
  }

  async playRecording(path: string): Promise<void> {
    try {
      await this.audioRecorderPlayer.startPlayer(path);
    } catch (error) {
      console.error('Failed to play recording:', error);
      throw error;
    }
  }

  async stopPlaying(): Promise<void> {
    try {
      await this.audioRecorderPlayer.stopPlayer();
    } catch (error) {
      console.error('Failed to stop playing:', error);
    }
  }

  async deleteRecording(path: string): Promise<void> {
    try {
      // Note: react-native-audio-recorder-player doesn't have a delete method
      // The file will be cleaned up by the OS or manually
      console.log('Recording file should be deleted:', path);
    } catch (error) {
      console.error('Failed to delete recording:', error);
    }
  }
}

export const audioRecorder = new AudioRecorder();

export async function saveAudioRecording(recording: VoiceRecording): Promise<void> {
  try {
    const existingRaw = await AsyncStorage.getItem(AUDIO_STORAGE_KEY);
    const existing = existingRaw ? JSON.parse(existingRaw) : [];
    
    existing.push(recording);
    
    await AsyncStorage.setItem(AUDIO_STORAGE_KEY, JSON.stringify(existing));
  } catch (error) {
    console.error('Failed to save audio recording:', error);
    throw new Error('Failed to save audio recording');
  }
}

export async function getAudioRecording(id: string): Promise<VoiceRecording | null> {
  try {
    const recordingsRaw = await AsyncStorage.getItem(AUDIO_STORAGE_KEY);
    const recordings = recordingsRaw ? JSON.parse(recordingsRaw) : [];
    
    return recordings.find((r: VoiceRecording) => r.id === id) || null;
  } catch (error) {
    console.error('Failed to get audio recording:', error);
    return null;
  }
}

export async function deleteAudioRecording(id: string): Promise<void> {
  try {
    const recordingsRaw = await AsyncStorage.getItem(AUDIO_STORAGE_KEY);
    const recordings = recordingsRaw ? JSON.parse(recordingsRaw) : [];
    
    const filtered = recordings.filter((r: VoiceRecording) => r.id !== id);
    
    await AsyncStorage.setItem(AUDIO_STORAGE_KEY, JSON.stringify(filtered));
  } catch (error) {
    console.error('Failed to delete audio recording:', error);
    throw new Error('Failed to delete audio recording');
  }
}

export async function getAllAudioRecordings(): Promise<VoiceRecording[]> {
  try {
    const recordingsRaw = await AsyncStorage.getItem(AUDIO_STORAGE_KEY);
    return recordingsRaw ? JSON.parse(recordingsRaw) : [];
  } catch (error) {
    console.error('Failed to get all audio recordings:', error);
    return [];
  }
}

export async function transcribeAudio(path: string): Promise<string> {
  try {
    // Note: This is a placeholder for actual transcription
    // In a real app, you would integrate with a speech-to-text service
    // like Google Speech-to-Text, AWS Transcribe, or similar
    console.log('Transcribing audio:', path);
    
    // For now, return a placeholder
    return 'Audio transcription would appear here. This feature requires integration with a speech-to-text service.';
  } catch (error) {
    console.error('Failed to transcribe audio:', error);
    throw new Error('Failed to transcribe audio');
  }
}

export async function cleanupOldRecordings(): Promise<void> {
  try {
    const recordings = await getAllAudioRecordings();
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    
    const recentRecordings = recordings.filter((recording: VoiceRecording) => {
      const recordingDate = new Date(recording.date);
      return recordingDate > thirtyDaysAgo;
    });
    
    await AsyncStorage.setItem(AUDIO_STORAGE_KEY, JSON.stringify(recentRecordings));
  } catch (error) {
    console.error('Failed to cleanup old recordings:', error);
  }
}