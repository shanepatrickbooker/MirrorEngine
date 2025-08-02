import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import * as Animatable from 'react-native-animatable';

interface PartsSelectionScreenProps {
  visible: boolean;
  onClose: () => void;
  onSave: (partId: string | null) => void;
  selectedMood?: string | null;
}

const parts = [
  { id: 'inner-critic', name: 'Inner Critic', emoji: '🗣️', description: 'The voice that judges and criticizes' },
  { id: 'inner-child', name: 'Inner Child', emoji: '👶', description: 'The vulnerable, playful part' },
  { id: 'perfectionist', name: 'Perfectionist', emoji: '✨', description: 'The part that demands excellence' },
  { id: 'protector', name: 'Protector', emoji: '🛡️', description: 'The part that keeps you safe' },
  { id: 'people-pleaser', name: 'People Pleaser', emoji: '🤝', description: 'The part that seeks approval' },
  { id: 'rebel', name: 'Inner Rebel', emoji: '🔥', description: 'The part that resists and pushes back' },
  { id: 'manager', name: 'Manager', emoji: '📋', description: 'The part that organizes and controls' },
  { id: 'firefighter', name: 'Firefighter', emoji: '🚒', description: 'The part that distracts from pain' },
  { id: 'exile', name: 'Exile', emoji: '😔', description: 'The wounded, hidden part' },
  { id: 'self', name: 'True Self', emoji: '🌟', description: 'Your authentic, centered self' },
];

export default function PartsSelectionScreen({
  visible,
  onClose,
  onSave,
  selectedMood,
}: PartsSelectionScreenProps) {
  const [selectedPartId, setSelectedPartId] = useState<string | null>(null);

  const handlePartSelect = (partId: string) => {
    setSelectedPartId(selectedPartId === partId ? null : partId);
  };

  const handleSave = () => {
    onSave(selectedPartId);
    setSelectedPartId(null);
  };

  const handleSkip = () => {
    onSave(null);
    setSelectedPartId(null);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Which part is present?</Text>
          <Text style={styles.subtitle}>
            Notice which part of you is most active right now
          </Text>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.partsGrid}>
            {parts.map((part) => (
              <TouchableOpacity
                key={part.id}
                style={[
                  styles.partCard,
                  selectedPartId === part.id && styles.selectedPartCard,
                ]}
                onPress={() => handlePartSelect(part.id)}
              >
                <Text style={styles.partEmoji}>{part.emoji}</Text>
                <Text style={[
                  styles.partName,
                  selectedPartId === part.id && styles.selectedPartName,
                ]}>
                  {part.name}
                </Text>
                <Text style={[
                  styles.partDescription,
                  selectedPartId === part.id && styles.selectedPartDescription,
                ]}>
                  {part.description}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
            <Text style={styles.skipButtonText}>Skip</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[
              styles.saveButton,
              !selectedPartId && styles.saveButtonDisabled,
            ]}
            onPress={handleSave}
            disabled={!selectedPartId}
          >
            <Text style={[
              styles.saveButtonText,
              !selectedPartId && styles.saveButtonTextDisabled,
            ]}>
              Continue
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    padding: 20,
    paddingBottom: 10,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    color: '#212529',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6c757d',
    textAlign: 'center',
    lineHeight: 22,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  partsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingBottom: 20,
  },
  partCard: {
    width: '48%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedPartCard: {
    borderColor: '#3399ff',
    backgroundColor: '#f0f8ff',
    shadowColor: '#3399ff',
    shadowOpacity: 0.2,
  },
  partEmoji: {
    fontSize: 32,
    marginBottom: 8,
  },
  partName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#212529',
    textAlign: 'center',
    marginBottom: 4,
  },
  selectedPartName: {
    color: '#3399ff',
  },
  partDescription: {
    fontSize: 12,
    color: '#6c757d',
    textAlign: 'center',
    lineHeight: 16,
  },
  selectedPartDescription: {
    color: '#3399ff',
  },
  footer: {
    flexDirection: 'row',
    padding: 20,
    paddingTop: 10,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e9ecef',
  },
  skipButton: {
    flex: 1,
    paddingVertical: 12,
    marginRight: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#dee2e6',
    alignItems: 'center',
  },
  skipButtonText: {
    fontSize: 16,
    color: '#6c757d',
    fontWeight: '500',
  },
  saveButton: {
    flex: 2,
    paddingVertical: 12,
    marginLeft: 8,
    borderRadius: 8,
    backgroundColor: '#3399ff',
    alignItems: 'center',
  },
  saveButtonDisabled: {
    backgroundColor: '#e9ecef',
  },
  saveButtonText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '600',
  },
  saveButtonTextDisabled: {
    color: '#adb5bd',
  },
}); 