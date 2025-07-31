import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  SafeAreaView,
} from 'react-native';
import * as Animatable from 'react-native-animatable';

interface SensationPickerProps {
  visible: boolean;
  onSelect: (sensation: 'activated' | 'heavy' | 'moving' | 'quiet') => void;
  onCancel: () => void;
}

const sensations = [
  {
    id: 'activated' as const,
    emoji: '🟡',
    label: 'Activated',
    description: 'Energy, tension, heat',
    color: '#FFD700',
  },
  {
    id: 'heavy' as const,
    emoji: '🔵',
    label: 'Heavy',
    description: 'Weight, pressure, fatigue',
    color: '#4682B4',
  },
  {
    id: 'moving' as const,
    emoji: '🟣',
    label: 'Moving',
    description: 'Shifting, flowing, changing',
    color: '#9370DB',
  },
  {
    id: 'quiet' as const,
    emoji: '⚪',
    label: 'Quiet',
    description: 'Numb, absent, still',
    color: '#F5F5F5',
  },
];

const SensationPicker: React.FC<SensationPickerProps> = ({
  visible,
  onSelect,
  onCancel,
}) => {
  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent={true}
      onRequestClose={onCancel}
    >
      <SafeAreaView style={styles.container}>
        <Animatable.View
          animation="slideInUp"
          duration={400}
          style={styles.content}
        >
          <View style={styles.header}>
            <Text style={styles.title}>What does it feel like?</Text>
            <Text style={styles.subtitle}>
              Choose the sensation that best describes this area
            </Text>
          </View>

          <View style={styles.sensationsGrid}>
            {sensations.map((sensation, index) => (
              <Animatable.View
                key={sensation.id}
                animation="fadeInUp"
                delay={index * 100}
                style={styles.sensationContainer}
              >
                <TouchableOpacity
                  style={[
                    styles.sensationButton,
                    { borderColor: sensation.color },
                  ]}
                  onPress={() => onSelect(sensation.id)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.sensationEmoji}>{sensation.emoji}</Text>
                  <Text style={styles.sensationLabel}>{sensation.label}</Text>
                  <Text style={styles.sensationDescription}>
                    {sensation.description}
                  </Text>
                </TouchableOpacity>
              </Animatable.View>
            ))}
          </View>

          <TouchableOpacity
            style={styles.cancelButton}
            onPress={onCancel}
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
        </Animatable.View>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  content: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  sensationsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  sensationContainer: {
    width: '48%',
    marginBottom: 12,
  },
  sensationButton: {
    backgroundColor: '#fff',
    borderWidth: 2,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sensationEmoji: {
    fontSize: 24,
    marginBottom: 8,
  },
  sensationLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  sensationDescription: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    lineHeight: 16,
  },
  cancelButton: {
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
});

export default SensationPicker; 