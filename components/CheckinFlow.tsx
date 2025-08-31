import React, { useState, useEffect } from 'react';
import { 
  View, Text, TouchableOpacity, TextInput, StyleSheet, Alert, 
  ScrollView, KeyboardAvoidingView, Platform, SafeAreaView 
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Ionicons from 'react-native-vector-icons/Ionicons';
import * as Animatable from 'react-native-animatable';

const moods = [
  { emoji: '😊', value: 'happy', label: 'Happy' },
  { emoji: '😔', value: 'sad', label: 'Sad' },
  { emoji: '😰', value: 'anxious', label: 'Anxious' },
  { emoji: '😡', value: 'angry', label: 'Angry' },
  { emoji: '😌', value: 'calm', label: 'Calm' },
  { emoji: '🤩', value: 'excited', label: 'Excited' },
  { emoji: '😣', value: 'stressed', label: 'Stressed' },
  { emoji: '😴', value: 'tired', label: 'Tired' },
  { emoji: '🙏', value: 'grateful', label: 'Grateful' },
  { emoji: '🥵', value: 'overwhelmed', label: 'Overwhelmed' },
];

const CHECKINS_KEY = 'checkins';

export default function CheckinFlow({ mode, onComplete }: { 
  mode?: 'quick' | 'full' | null; 
  onComplete?: (checkinData?: any) => void 
}) {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  
  // Get parameters from navigation route
  const routeParams = route.params || {};
  const routeMode = routeParams.mode || mode;
  const routeOnComplete = routeParams.onComplete || onComplete;
  
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [currentMode, setCurrentMode] = useState<'quick' | 'full'>(routeMode || 'full');
  const [reflection, setReflection] = useState('');
  const [showReflection, setShowReflection] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleMoodSelect = (mood: string) => {
    setSelectedMood(mood);
    setShowReflection(true);
    setReflection('');
  };

  const handleSkip = () => {
    setShowReflection(false);
    setReflection('');
  };

  const handleSave = async () => {
    if (!selectedMood) {
      Alert.alert('Please select a mood');
      return;
    }

    try {
      const checkinData = {
        id: `checkin_${Date.now()}`,
        date: new Date().toISOString(),
        mood: selectedMood,
        reflection: reflection,
        entryType: 'text',
        voiceId: null,
        voiceDuration: null,
        bodyMap: null,
        partId: null,
        restMode: false
      };

      // Save to AsyncStorage
      const existingCheckinsRaw = await AsyncStorage.getItem(CHECKINS_KEY);
      const existingCheckins = existingCheckinsRaw ? JSON.parse(existingCheckinsRaw) : [];
      existingCheckins.push(checkinData);
      await AsyncStorage.setItem(CHECKINS_KEY, JSON.stringify(existingCheckins));

      setSaved(true);
      
      // Call onComplete callback
      if (routeOnComplete) {
        routeOnComplete(checkinData);
      }
      
      // Navigate to MainTabs home screen instead of just going back
      // STREAMLINE: Ensure users always return to home screen
      navigation.reset({
        index: 0,
        routes: [{ name: 'MainTabs' }],
      });
      
    } catch (error) {
      console.error('Error saving check-in:', error);
      Alert.alert('Error', 'Failed to save check-in. Please try again.');
    }
  };

  const handleBack = () => {
    if (showReflection) {
      setShowReflection(false);
      setReflection('');
    } else {
      navigation.goBack();
    }
  };

  if (saved) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.content}>
          <Animatable.View animation="zoomIn" style={styles.successContainer}>
            <Ionicons name="checkmark-circle" size={80} color="#4CAF50" />
            <Text style={styles.successTitle}>Check-in Saved!</Text>
            <Text style={styles.successMessage}>Your reflection has been recorded.</Text>
            {/* STREAMLINE: Add manual dismiss button so users aren't trapped */}
            <TouchableOpacity 
              style={styles.successButton} 
              onPress={() => {
                navigation.reset({
                  index: 0,
                  routes: [{ name: 'MainTabs' }],
                });
              }}
            >
              <Text style={styles.successButtonText}>Continue</Text>
            </TouchableOpacity>
          </Animatable.View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        style={{ flex: 1 }} 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBack} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>
            {currentMode === 'quick' ? 'Quick Check-in' : 'Full Check-in'}
          </Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView contentContainerStyle={styles.content}>
          {!showReflection ? (
            <Animatable.View animation="fadeInUp">
              <Text style={styles.title}>How are you feeling right now?</Text>
              <View style={styles.moodGrid}>
                {moods.map((mood) => (
                  <TouchableOpacity
                    key={mood.value}
                    style={[
                      styles.moodButton,
                      selectedMood === mood.value && styles.selectedMoodButton
                    ]}
                    onPress={() => handleMoodSelect(mood.value)}
                  >
                    <Text style={styles.moodEmoji}>{mood.emoji}</Text>
                    <Text style={[
                      styles.moodLabel,
                      selectedMood === mood.value && styles.selectedMoodLabel
                    ]}>
                      {mood.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </Animatable.View>
          ) : (
            <Animatable.View animation="fadeInUp">
              <Text style={styles.title}>What's on your mind?</Text>
              <TextInput
                style={styles.reflectionInput}
                placeholder="Share your thoughts, feelings, or experiences..."
                value={reflection}
                onChangeText={setReflection}
                multiline
                textAlignVertical="top"
                numberOfLines={6}
              />
              <View style={styles.buttonContainer}>
                <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
                  <Text style={styles.skipButtonText}>Skip</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.saveButton, !reflection.trim() && styles.disabledButton]} 
                  onPress={handleSave}
                  disabled={!reflection.trim()}
                >
                  <Text style={styles.saveButtonText}>Save</Text>
                </TouchableOpacity>
              </View>
            </Animatable.View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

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
    paddingVertical: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  backButton: {
    padding: 5,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  placeholder: {
    width: 34,
  },
  content: {
    flexGrow: 1,
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
    marginBottom: 30,
  },
  moodGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 15,
  },
  moodButton: {
    width: '30%',
    aspectRatio: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  selectedMoodButton: {
    backgroundColor: '#4CAF50',
    borderWidth: 2,
    borderColor: '#4CAF50',
  },
  moodEmoji: {
    fontSize: 32,
    marginBottom: 8,
  },
  moodLabel: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  selectedMoodLabel: {
    color: '#fff',
    fontWeight: '600',
  },
  reflectionInput: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    minHeight: 120,
    textAlignVertical: 'top',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
    gap: 15,
  },
  skipButton: {
    flex: 1,
    backgroundColor: '#f0f0f0',
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  skipButtonText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '600',
  },
  saveButton: {
    flex: 1,
    backgroundColor: '#4CAF50',
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  disabledButton: {
    backgroundColor: '#ccc',
  },
  saveButtonText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '600',
  },
  successContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  successTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#333',
    marginTop: 20,
    marginBottom: 10,
  },
  successMessage: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  successButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 10,
    marginTop: 20,
  },
  successButtonText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '600',
  },
}); 