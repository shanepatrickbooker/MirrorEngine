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
import SensationPicker from './SensationPicker';

export interface BodyMap {
  entryId: string;
  timestamp: string;
  zones: Array<{
    area: 'head' | 'neck' | 'shoulders' | 'chest' | 'stomach' | 'back' | 'leftArm' | 'rightArm' | 'leftLeg' | 'rightLeg';
    sensation: 'activated' | 'heavy' | 'moving' | 'quiet';
  }>;
}

interface BodyPartSelectionScreenProps {
  visible: boolean;
  onClose: () => void;
  onSave: (bodyMap: BodyMap) => void;
  entryId: string;
}

const bodyParts = [
  { id: 'head', name: 'Head', emoji: '🧠', color: '#2196F3' },
  { id: 'neck', name: 'Neck', emoji: '👤', color: '#9C27B0' },
  { id: 'shoulders', name: 'Shoulders', emoji: '💪', color: '#673AB7' },
  { id: 'chest', name: 'Chest', emoji: '❤️', color: '#FF9800' },
  { id: 'stomach', name: 'Stomach', emoji: '🫀', color: '#FFEB3B' },
  { id: 'back', name: 'Back', emoji: '🦴', color: '#4CAF50' },
  { id: 'leftArm', name: 'Left Arm', emoji: '💪', color: '#F44336' },
  { id: 'rightArm', name: 'Right Arm', emoji: '💪', color: '#F44336' },
  { id: 'leftLeg', name: 'Left Leg', emoji: '🦵', color: '#009688' },
  { id: 'rightLeg', name: 'Right Leg', emoji: '🦵', color: '#009688' },
];

export default function BodyPartSelectionScreen({
  visible,
  onClose,
  onSave,
  entryId,
}: BodyPartSelectionScreenProps) {
  const [selectedZones, setSelectedZones] = useState<BodyMap['zones']>([]);
  const [showSensationPicker, setShowSensationPicker] = useState(false);
  const [currentZone, setCurrentZone] = useState<'head' | 'neck' | 'shoulders' | 'chest' | 'stomach' | 'back' | 'leftArm' | 'rightArm' | 'leftLeg' | 'rightLeg' | null>(null);

  const handleZonePress = (zone: 'head' | 'neck' | 'shoulders' | 'chest' | 'stomach' | 'back' | 'leftArm' | 'rightArm' | 'leftLeg' | 'rightLeg') => {
    // Check if zone is already selected
    const existingZone = selectedZones.find(z => z.area === zone);
    if (existingZone) {
      // Remove zone if already selected
      setSelectedZones(selectedZones.filter(z => z.area !== zone));
    } else {
      // Add new zone (max 2 zones)
      if (selectedZones.length < 2) {
        setCurrentZone(zone);
        setShowSensationPicker(true);
      } else {
        // Show alert for max zones
        alert('You can map up to 2 areas at a time. Tap an existing area to remove it first.');
      }
    }
  };

  const handleSensationSelect = (sensation: 'activated' | 'heavy' | 'moving' | 'quiet') => {
    if (currentZone) {
      setSelectedZones([...selectedZones, { area: currentZone, sensation }]);
      setCurrentZone(null);
      setShowSensationPicker(false);
    }
  };

  const handleSave = () => {
    const bodyMap: BodyMap = {
      entryId: entryId,
      timestamp: new Date().toISOString(),
      zones: selectedZones,
    };
    onSave(bodyMap);
    setSelectedZones([]);
  };

  const handleSkip = () => {
    // Create empty body map
    const bodyMap: BodyMap = {
      entryId: entryId,
      timestamp: new Date().toISOString(),
      zones: [],
    };
    onSave(bodyMap);
    setSelectedZones([]);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Body Map</Text>
                      <Text style={styles.subtitle}>
              Select body areas and sensations
            </Text>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.instructions}>
            <Text style={styles.instructionText}>
              Tap 1-2 areas that feel most present
            </Text>
            <Text style={styles.instructionText}>
              {selectedZones.length}/2 areas selected
            </Text>
          </View>

          <View style={styles.bodyPartsGrid}>
            {bodyParts.map((part) => {
              const isSelected = selectedZones.some(z => z.area === part.id);
              const selectedZone = selectedZones.find(z => z.area === part.id);
              
              return (
                <TouchableOpacity
                  key={part.id}
                  style={[
                    styles.bodyPartCard,
                    { backgroundColor: isSelected ? '#333' : part.color },
                    isSelected && styles.selectedBodyPartCard,
                  ]}
                  onPress={() => handleZonePress(part.id as any)}
                >
                  <Text style={styles.bodyPartEmoji}>{part.emoji}</Text>
                  <Text style={[
                    styles.bodyPartName,
                    isSelected && styles.selectedBodyPartName,
                  ]}>
                    {part.name}
                  </Text>
                  {isSelected && selectedZone && (
                    <Text style={styles.sensationLabel}>
                      {selectedZone.sensation}
                    </Text>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Sensation Meanings */}
          <View style={styles.sensationSection}>
            <Text style={styles.sensationTitle}>What Your Sensations Mean</Text>
            <View style={styles.sensationGrid}>
              <View style={styles.sensationCard}>
                <Text style={styles.sensationName}>Activated:</Text>
                <Text style={styles.sensationMeaning}>Energy, tension, heat</Text>
              </View>
              <View style={styles.sensationCard}>
                <Text style={styles.sensationName}>Heavy:</Text>
                <Text style={styles.sensationMeaning}>Weight, pressure, fatigue</Text>
              </View>
              <View style={styles.sensationCard}>
                <Text style={styles.sensationName}>Moving:</Text>
                <Text style={styles.sensationMeaning}>Shifting, flowing, changing</Text>
              </View>
              <View style={styles.sensationCard}>
                <Text style={styles.sensationName}>Quiet:</Text>
                <Text style={styles.sensationMeaning}>Numb, absent, still</Text>
              </View>
            </View>
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
            <Text style={styles.skipButtonText}>Skip</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[
              styles.saveButton,
              selectedZones.length === 0 && styles.saveButtonDisabled
            ]} 
            onPress={handleSave}
          >
            <Text style={styles.saveButtonText}>
              {selectedZones.length === 0 ? 'Skip' : 'Save Body Map'}
            </Text>
          </TouchableOpacity>
        </View>

        <SensationPicker
          visible={showSensationPicker}
          onSelect={handleSensationSelect}
          onCancel={() => setShowSensationPicker(false)}
        />
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    alignItems: 'center',
    padding: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  instructions: {
    alignItems: 'center',
    marginBottom: 24,
  },
  instructionText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 4,
  },
  bodyPartsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  bodyPartCard: {
    width: '48%',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  selectedBodyPartCard: {
    borderWidth: 2,
    borderColor: '#fff',
  },
  bodyPartEmoji: {
    fontSize: 24,
    marginBottom: 8,
  },
  bodyPartName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
    textAlign: 'center',
  },
  selectedBodyPartName: {
    color: '#fff',
  },
  sensationLabel: {
    fontSize: 12,
    color: '#fff',
    marginTop: 4,
    fontStyle: 'italic',
  },
  sensationSection: {
    marginTop: 20,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  sensationTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
    textAlign: 'center',
  },
  sensationGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  sensationCard: {
    width: '48%',
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  sensationName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  sensationMeaning: {
    fontSize: 12,
    color: '#666',
    lineHeight: 16,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    gap: 12,
  },
  skipButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: '#f5f5f5',
    alignItems: 'center',
  },
  skipButtonText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  saveButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: '#339966',
    alignItems: 'center',
  },
  saveButtonDisabled: {
    backgroundColor: '#ccc',
  },
  saveButtonText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '600',
  },
}); 