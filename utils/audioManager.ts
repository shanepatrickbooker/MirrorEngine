import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

// Import with type assertion to avoid TypeScript errors
const { AudioRecorder, AudioUtils } = require('react-native-audio') as {
  AudioRecorder: {
    prepareRecordingAtPath: (path: string, options: any) => void;
    startRecording: () => Promise<void>;
    stopRecording: () => Promise<void>;
    pauseRecording: () => Promise<void>;
    resumeRecording: () => Promise<void>;
    onProgress: (callback: (data: any) => void) => void;
    onFinished: (callback: (data: any) => void) => void;
    removeListeners: () => void;
    checkAuthorizationStatus: () => Promise<boolean>;
    requestAuthorization: () => Promise<boolean>;
  };
  AudioUtils: {
    DocumentDirectoryPath: string;
    CachesDirectoryPath: string;
    MainBundlePath: string;
    LibraryDirectoryPath: string;
  };
};

// Import react-native-sound (version 0.11.2)
const Sound = require('react-native-sound') as any;

const AUDIO_STORAGE_KEY = 'voice_recordings';
const MAX_RECORDING_DURATION = 120; // 2 minutes in seconds

export interface VoiceRecording {
  id: string;
  path: string;
  duration: number;
  date: string;
  transcription?: string;
}

class AudioRecorderClass {
  private recordingTimer: ReturnType<typeof setInterval> | null = null;
  private startTime: number = 0;
  private recordingPath: string | null = null;
  private onDurationUpdate?: (duration: number) => void;
  private isRecording: boolean = false;
  private currentSound: any = null;

  constructor() {
    console.log('AudioRecorderClass initialized');
    // Enable playback in silence mode
    Sound.setCategory('Playback');
  }

  async startRecording(onDurationUpdate?: (duration: number) => void): Promise<string> {
    try {
      console.log('Starting recording...');
      this.onDurationUpdate = onDurationUpdate;
      this.startTime = Date.now();
      
      // Generate a unique file path
      const timestamp = Date.now();
      const fileName = `recording_${timestamp}.aac`;
      this.recordingPath = `${AudioUtils.DocumentDirectoryPath}/${fileName}`;
      
      console.log('Recording path:', this.recordingPath);
      
      // Configure recording options
      const audioOptions = {
        SampleRate: 44100,
        Channels: 1,
        AudioQuality: 'High',
        AudioEncoding: 'aac',
        OutputFormat: 'mpeg_4',
        MeteringEnabled: true,
        IncludeBase64: false,
        AudioSource: Platform.OS === 'android' ? 1 : 0 // MIC for Android
      };

      console.log('Audio options:', audioOptions);
      
      // Prepare recording
      AudioRecorder.prepareRecordingAtPath(this.recordingPath, audioOptions);
      
      // Set up event listeners
      AudioRecorder.onProgress = (data: any) => {
        console.log('Recording progress:', data);
        if (this.onDurationUpdate) {
          const duration = Math.floor((Date.now() - this.startTime) / 1000);
          this.onDurationUpdate(duration);
        }
      };

      AudioRecorder.onFinished = (data: any) => {
        console.log('Recording finished:', data);
        this.isRecording = false;
        if (this.recordingTimer) {
          clearInterval(this.recordingTimer);
          this.recordingTimer = null;
        }
      };
      
      // Start recording
      await AudioRecorder.startRecording();
      this.isRecording = true;
      
      // Start duration timer
      this.recordingTimer = setInterval(() => {
        const duration = Math.floor((Date.now() - this.startTime) / 1000);
        
        if (duration >= MAX_RECORDING_DURATION) {
          this.stopRecording();
        } else if (this.onDurationUpdate) {
          this.onDurationUpdate(duration);
        }
      }, 1000);
      
      console.log('Recording started successfully:', this.recordingPath);
      
      return this.recordingPath;
    } catch (error) {
      console.error('Failed to start recording:', error);
      throw error;
    }
  }

  async stopRecording(): Promise<{ path: string; duration: number } | null> {
    try {
      console.log('Stopping recording...');
      
      // Clear timer
      if (this.recordingTimer) {
        clearInterval(this.recordingTimer);
        this.recordingTimer = null;
      }
      
      if (!this.isRecording) {
        console.log('Not currently recording');
        return null;
      }
      
      // Stop recording
      await AudioRecorder.stopRecording();
      this.isRecording = false;
      
      const duration = Math.floor((Date.now() - this.startTime) / 1000);
      
      // Reset state
      this.startTime = 0;
      this.onDurationUpdate = undefined;
      
      console.log('Recording stopped successfully. Duration:', duration, 'Path:', this.recordingPath);
      
      return {
        path: this.recordingPath || '',
        duration,
      };
    } catch (error) {
      console.error('Failed to stop recording:', error);
      return null;
    }
  }

  async playRecording(path: string): Promise<void> {
    try {
      console.log('Playing recording:', path);
      
      // Stop any currently playing sound
      await this.stopPlaying();
      
      // Convert file:// URL to proper path if needed
      let audioPath = path;
      if (path.startsWith('file://')) {
        audioPath = path.replace('file://', '');
      }
      
      console.log('Using audio path:', audioPath);
      
      // Create new sound instance (version 0.11.2 API)
      this.currentSound = new Sound(audioPath, '', (error: any) => {
        if (error) {
          console.error('Failed to load sound:', error);
          console.error('Error details:', error.message || error);
          
          // Provide more specific error messages based on error code
          if (error.code === 'ENSOSSTATUSERRORDOMAIN2003334207') {
            throw new Error('Audio file format not supported or file corrupted');
          } else if (error.code === 'ENSOSSTATUSERRORDOMAIN2003334208') {
            throw new Error('Audio file not found or inaccessible');
          } else {
            throw new Error('Failed to load audio file');
          }
        }
        
        console.log('Sound loaded successfully, duration:', this.currentSound.getDuration());
        
        // Play the sound
        this.currentSound.play((success: boolean) => {
          if (success) {
            console.log('Sound played successfully');
          } else {
            console.error('Sound playback failed');
          }
          // Clean up
          this.currentSound.release();
          this.currentSound = null;
        });
      });
      
    } catch (error) {
      console.error('Failed to play recording:', error);
      throw error;
    }
  }

  async stopPlaying(): Promise<void> {
    try {
      console.log('Stopping playback...');
      
      if (this.currentSound) {
        this.currentSound.stop(() => {
          console.log('Playback stopped');
        });
        this.currentSound.release();
        this.currentSound = null;
      }
    } catch (error) {
      console.error('Failed to stop playing:', error);
    }
  }

  isPlaying(): boolean {
    return this.currentSound !== null;
  }

  async deleteRecording(path: string): Promise<void> {
    try {
      console.log('Deleting recording:', path);
      // Note: react-native-audio doesn't have a delete method
      // The file will be cleaned up by the OS or manually
      console.log('Recording file should be deleted manually:', path);
    } catch (error) {
      console.error('Failed to delete recording:', error);
    }
  }

  // Clean up event listeners
  cleanup() {
    console.log('Cleaning up audio recorder...');
    AudioRecorder.removeListeners();
    if (this.recordingTimer) {
      clearInterval(this.recordingTimer);
      this.recordingTimer = null;
    }
    if (this.currentSound) {
      this.currentSound.release();
      this.currentSound = null;
    }
  }
}

export const audioRecorder = new AudioRecorderClass();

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

export async function cleanupInvalidAudioFiles(): Promise<void> {
  try {
    // Only log if we're in development mode or if there are actual issues
    const isDevelopment = __DEV__;
    
    // Get all check-ins
    const checkinsRaw = await AsyncStorage.getItem('checkins');
    if (!checkinsRaw) {
      if (isDevelopment) {
        console.log('No check-ins found for audio cleanup');
      }
      return;
    }
    
    const checkins = JSON.parse(checkinsRaw);
    let hasChanges = false;
    let invalidCount = 0;
    
    // Check each check-in with voice recordings
    for (let i = 0; i < checkins.length; i++) {
      const checkin = checkins[i];
      if (checkin.voiceId && checkin.voiceId !== 'mock_voice_id') {
        // Check if the path looks like a valid file path
        const path = checkin.voiceId;
        
        // Remove files that don't have a valid extension or path structure
        if (!path.includes('.aac') && !path.includes('.m4a') && !path.includes('.mp3')) {
          if (isDevelopment) {
            console.log('Removing invalid audio file reference (no valid extension):', path);
          }
          checkin.voiceId = null;
          checkin.voiceDuration = null;
          hasChanges = true;
          invalidCount++;
          continue;
        }
        
        // Remove files that don't have a proper path structure
        if (!path.includes('/Documents/') && !path.includes('/Library/')) {
          if (isDevelopment) {
            console.log('Removing invalid audio file reference (invalid path):', path);
          }
          checkin.voiceId = null;
          checkin.voiceDuration = null;
          hasChanges = true;
          invalidCount++;
          continue;
        }
      }
    }
    
    // Save updated check-ins if there were changes
    if (hasChanges) {
      await AsyncStorage.setItem('checkins', JSON.stringify(checkins));
      if (isDevelopment) {
        console.log(`Cleaned up ${invalidCount} invalid audio file references`);
      }
    } else if (isDevelopment) {
      // Only log "no invalid files" once per session, not repeatedly
      console.log('Audio cleanup: No invalid files found');
    }
  } catch (error) {
    console.error('Error cleaning up invalid audio files:', error);
  }
}