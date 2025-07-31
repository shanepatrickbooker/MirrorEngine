import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

interface VoiceOptionsModalProps {
  visible: boolean;
  duration: number;
  onSaveVoiceOnly: () => void;
  onTranscribe: () => void;
  onRerecord: () => void;
  onClose: () => void;
  isRestMode?: boolean;
}

export default function VoiceOptionsModal({
  visible,
  duration,
  onSaveVoiceOnly,
  onTranscribe,
  onRerecord,
  onClose,
  isRestMode = false
}: VoiceOptionsModalProps) {
  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={[styles.overlay, isRestMode && styles.overlayRestMode]}>
        <SafeAreaView style={styles.safeArea}>
          <View style={[styles.content, isRestMode && styles.contentRestMode]}>
            <View style={styles.header}>
              <Ionicons 
                name="mic" 
                size={48} 
                color={isRestMode ? '#9b88a5' : '#3399ff'} 
              />
              <Text style={[styles.title, isRestMode && styles.titleRestMode]}>
                Voice Recording Complete
              </Text>
              <Text style={[styles.duration, isRestMode && styles.durationRestMode]}>
                {formatDuration(duration)}
              </Text>
            </View>

            <View style={styles.options}>
              <TouchableOpacity 
                style={[styles.optionButton, styles.primaryButton, isRestMode && styles.primaryButtonRestMode]}
                onPress={onSaveVoiceOnly}
              >
                <Ionicons name="save-outline" size={20} color="#fff" />
                <Text style={styles.primaryButtonText}>Save Voice Only</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={[styles.optionButton, styles.secondaryButton, isRestMode && styles.secondaryButtonRestMode]}
                onPress={onTranscribe}
              >
                <Ionicons name="text-outline" size={20} color={isRestMode ? '#9b88a5' : '#3399ff'} />
                <Text style={[styles.secondaryButtonText, isRestMode && styles.secondaryButtonTextRestMode]}>
                  Transcribe to Text
                </Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={[styles.optionButton, styles.tertiaryButton]}
                onPress={onRerecord}
              >
                <Ionicons name="refresh-outline" size={20} color="#666" />
                <Text style={styles.tertiaryButtonText}>Re-record</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
              <Text style={[styles.cancelText, isRestMode && styles.cancelTextRestMode]}>
                Cancel
              </Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  overlayRestMode: {
    backgroundColor: 'rgba(26, 22, 33, 0.8)',
  },
  safeArea: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  content: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    paddingBottom: 34,
  },
  contentRestMode: {
    backgroundColor: '#1a1621',
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginTop: 12,
  },
  titleRestMode: {
    color: '#d4c5e8',
  },
  duration: {
    fontSize: 16,
    color: '#666',
    marginTop: 4,
  },
  durationRestMode: {
    color: '#9b88a5',
  },
  options: {
    gap: 12,
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    borderRadius: 12,
  },
  primaryButton: {
    backgroundColor: '#3399ff',
  },
  primaryButtonRestMode: {
    backgroundColor: '#6b4c7a',
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryButton: {
    backgroundColor: '#f0f7ff',
    borderWidth: 1,
    borderColor: '#3399ff',
  },
  secondaryButtonRestMode: {
    backgroundColor: '#2a2331',
    borderColor: '#9b88a5',
  },
  secondaryButtonText: {
    color: '#3399ff',
    fontSize: 16,
    fontWeight: '500',
  },
  secondaryButtonTextRestMode: {
    color: '#9b88a5',
  },
  tertiaryButton: {
    backgroundColor: '#f5f5f5',
  },
  tertiaryButtonText: {
    color: '#666',
    fontSize: 16,
  },
  cancelButton: {
    marginTop: 16,
    paddingVertical: 12,
    alignItems: 'center',
  },
  cancelText: {
    fontSize: 16,
    color: '#666',
  },
  cancelTextRestMode: {
    color: '#9b88a5',
  },
});