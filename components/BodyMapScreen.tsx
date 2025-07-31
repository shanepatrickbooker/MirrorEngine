import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  SafeAreaView,
  Alert,
} from 'react-native';
import * as Animatable from 'react-native-animatable';
import BodyZoneView from './BodyZoneView';
import SensationPicker from './SensationPicker';

export interface BodyMap {
  entryId: string;
  timestamp: string;
  zones: Array<{
    area: 'head' | 'heart' | 'core' | 'ground';
    sensation: 'activated' | 'heavy' | 'moving' | 'quiet';
  }>;
}

interface BodyMapScreenProps {
  visible: boolean;
  onClose: () => void;
  onSave: (bodyMap: BodyMap) => void;
  entryId: string;
}

const BodyMapScreen: React.FC<BodyMapScreenProps> = ({
  visible,
  onClose,
  onSave,
  entryId,
}) => {
  const [selectedZones, setSelectedZones] = useState<BodyMap['zones']>([]);
  const [showSensationPicker, setShowSensationPicker] = useState(false);
  const [currentZone, setCurrentZone] = useState<'head' | 'heart' | 'core' | 'ground' | null>(null);

  const handleZonePress = (zone: 'head' | 'heart' | 'core' | 'ground') => {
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
        Alert.alert(
          'Gentle Reminder',
          'You can map up to 2 areas at a time. Tap an existing area to remove it first.',
          [{ text: 'OK' }]
        );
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
    if (selectedZones.length === 0) {
      Alert.alert(
        'Optional Mapping',
        'Body mapping is completely optional. You can skip this step.',
        [
          { text: 'Skip', onPress: onClose },
          { text: 'Map Something', style: 'default' }
        ]
      );
      return;
    }

    const bodyMap: BodyMap = {
      entryId,
      timestamp: new Date().toISOString(),
      zones: selectedZones,
    };

    onSave(bodyMap);
    onClose();
  };

  const handleSkip = () => {
    Alert.alert(
      'Skip Body Mapping',
      'This is completely optional. Your check-in is already saved.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Skip', onPress: onClose }
      ]
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent={true}
      onRequestClose={handleSkip}
    >
      <SafeAreaView style={styles.container}>
        <Animatable.View 
          animation="fadeIn" 
          duration={600}
          style={styles.content}
        >
          <View style={styles.header}>
            <Text style={styles.title}>Where did that live?</Text>
            <Text style={styles.subtitle}>
              A gentle check-in with your felt sense
            </Text>
          </View>

          <View style={styles.bodyMapContainer}>
            <BodyZoneView
              selectedZones={selectedZones}
              onZonePress={handleZonePress}
            />
          </View>

          <View style={styles.instructions}>
            <Text style={styles.instructionText}>
              Tap 1-2 areas that feel most present
            </Text>
            <Text style={styles.instructionText}>
              {selectedZones.length}/2 areas selected
            </Text>
          </View>

          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.skipButton}
              onPress={handleSkip}
            >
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
                {selectedZones.length === 0 ? 'Skip' : 'Save'}
              </Text>
            </TouchableOpacity>
          </View>
        </Animatable.View>

        <SensationPicker
          visible={showSensationPicker}
          onSelect={handleSensationSelect}
          onCancel={() => {
            setShowSensationPicker(false);
            setCurrentZone(null);
          }}
        />
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    margin: 20,
    width: '90%',
    maxWidth: 400,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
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
  bodyMapContainer: {
    width: '100%',
    height: 300,
    marginBottom: 20,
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
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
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

export default BodyMapScreen; 