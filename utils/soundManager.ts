import { Platform, Vibration } from 'react-native';
import { getSettings } from './settingsManager';

export class SoundManager {
  private static instance: SoundManager;
  private sounds: Map<string, any> = new Map();
  private ambientLoop: any = null;
  
  static getInstance(): SoundManager {
    if (!SoundManager.instance) {
      SoundManager.instance = new SoundManager();
    }
    return SoundManager.instance;
  }
  
  constructor() {
    this.loadSounds();
  }
  
  private async loadSounds() {
    // In production, load actual sound files here
    // For now, we'll use console logs to indicate sound playback
    const soundFiles = {
      // Mood selection sounds (100-200ms each)
      'mood_happy': 'happy-chime.mp3',
      'mood_sad': 'sad-chime.mp3',
      'mood_anxious': 'anxious-chime.mp3',
      'mood_angry': 'angry-chime.mp3',
      'mood_calm': 'calm-chime.mp3',
      'mood_excited': 'excited-chime.mp3',
      'mood_stressed': 'stressed-chime.mp3',
      'mood_tired': 'tired-chime.mp3',
      'mood_grateful': 'grateful-chime.mp3',
      'mood_overwhelmed': 'overwhelmed-chime.mp3',
      
      // Interaction sounds
      'leaf_rustle': 'leaf-rustle.mp3',
      'bloom': 'bloom.mp3',
      'save': 'save-whoosh.mp3',
      'voice_start': 'voice-start.mp3',
      'voice_stop': 'voice-stop.mp3',
      
      // Ambient sounds (30-second loops)
      'ambient_happy': 'ambient-happy-loop.mp3',
      'ambient_sad': 'ambient-sad-loop.mp3',
      'ambient_calm': 'ambient-calm-loop.mp3',
      'ambient_stressed': 'ambient-stressed-loop.mp3',
    };
    
    // Mock loading
    Object.entries(soundFiles).forEach(([key, file]) => {
      this.sounds.set(key, { file, loaded: true });
    });
  }
  
  async playMoodSound(mood: string) {
    const settings = await getSettings();
    if (!settings.soundEnabled || !settings.interactionSounds) return;
    
    const soundKey = `mood_${mood}`;
    console.log(`🔊 Playing mood sound: ${soundKey}`);
    
    // In production, play actual sound at volume * settings.soundVolume
    this.playHaptic('selection');
  }
  
  async playInteractionSound(interaction: 'leaf_rustle' | 'bloom' | 'save' | 'voice_start' | 'voice_stop') {
    const settings = await getSettings();
    if (!settings.soundEnabled || !settings.interactionSounds) return;
    
    console.log(`🔊 Playing interaction sound: ${interaction}`);
    
    // Special haptic patterns for different interactions
    if (interaction === 'bloom') {
      this.playHaptic('success');
    } else if (interaction === 'save') {
      this.playHaptic('impact');
    }
  }
  
  async startAmbientSound(mood: string) {
    const settings = await getSettings();
    if (!settings.soundEnabled || !settings.ambientSounds) return;
    
    // Stop current ambient sound
    this.stopAmbientSound();
    
    const soundKey = `ambient_${mood}`;
    if (this.sounds.has(soundKey)) {
      console.log(`🎵 Starting ambient sound: ${soundKey} at volume ${settings.soundVolume}`);
      // In production, start looping ambient sound
      this.ambientLoop = { key: soundKey, playing: true };
    }
  }
  
  stopAmbientSound() {
    if (this.ambientLoop) {
      console.log(`🔇 Stopping ambient sound: ${this.ambientLoop.key}`);
      // In production, stop the actual sound
      this.ambientLoop = null;
    }
  }
  
  async playHaptic(type: 'selection' | 'impact' | 'success' | 'warning' | 'error' = 'selection') {
    const settings = await getSettings();
    if (!settings.hapticEnabled) return;
    
    if (Platform.OS === 'ios') {
      // iOS has more haptic options
      switch (type) {
        case 'selection':
          Vibration.vibrate(10);
          break;
        case 'impact':
          Vibration.vibrate(20);
          break;
        case 'success':
          Vibration.vibrate([0, 10, 50, 10]);
          break;
        case 'warning':
          Vibration.vibrate([0, 20, 100, 20]);
          break;
        case 'error':
          Vibration.vibrate([0, 30, 50, 30, 50, 30]);
          break;
      }
    } else {
      // Android - simple vibration patterns
      switch (type) {
        case 'selection':
          Vibration.vibrate(10);
          break;
        case 'impact':
          Vibration.vibrate(30);
          break;
        case 'success':
          Vibration.vibrate(50);
          break;
        case 'warning':
        case 'error':
          Vibration.vibrate(100);
          break;
      }
    }
  }
  
  updateVolume(volume: number) {
    // In production, update all playing sounds' volume
    console.log(`🔊 Sound volume updated to: ${Math.round(volume * 100)}%`);
  }
}

// Export singleton instance
export const soundManager = SoundManager.getInstance();