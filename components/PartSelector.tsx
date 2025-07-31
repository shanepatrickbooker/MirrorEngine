import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  SafeAreaView,
  TextInput,
  Alert,
  ScrollView,
} from 'react-native';
import * as Animatable from 'react-native-animatable';
import { getUserParts, addCustomPart, Part } from '../utils/partsManager';

interface PartSelectorProps {
  visible: boolean;
  onSelect: (partId: string | null) => void;
  onClose: () => void;
}

const PartSelector: React.FC<PartSelectorProps> = ({
  visible,
  onSelect,
  onClose,
}) => {
  const [parts, setParts] = useState<Part[]>([]);
  const [showCreatePart, setShowCreatePart] = useState(false);
  const [newPartName, setNewPartName] = useState('');
  const [newPartEmoji, setNewPartEmoji] = useState('');

  useEffect(() => {
    if (visible) {
      loadParts();
    }
  }, [visible]);

  const loadParts = async () => {
    try {
      const userParts = await getUserParts();
      setParts(userParts);
    } catch (error) {
      console.error('Failed to load parts:', error);
    }
  };

  const handlePartSelect = (partId: string) => {
    onSelect(partId);
    onClose();
  };

  const handleCreatePart = async () => {
    if (!newPartName.trim() || !newPartEmoji.trim()) {
      Alert.alert('Missing Information', 'Please provide both a name and emoji for your part.');
      return;
    }

    try {
      const newPart = await addCustomPart({
        name: newPartName.trim(),
        emoji: newPartEmoji.trim(),
      });

      if (newPart) {
        setParts([...parts, newPart]);
        setNewPartName('');
        setNewPartEmoji('');
        setShowCreatePart(false);
        Alert.alert('Part Created', `${newPart.emoji} ${newPart.name} has been added to your parts.`);
      } else {
        Alert.alert('Error', 'Failed to create part. You may have reached the maximum number of parts.');
      }
    } catch (error) {
      console.error('Failed to create part:', error);
      Alert.alert('Error', 'Failed to create part. Please try again.');
    }
  };

  const handleSkip = () => {
    onSelect(null);
    onClose();
  };

  const handleNotSure = () => {
    Alert.alert(
      'Not Sure?',
      'That\'s completely fine! You can always tag parts later, or never use this feature at all. It\'s just a way to notice different voices within yourself.',
      [
        { text: 'Skip', onPress: handleSkip },
        { text: 'Try Again', style: 'default' }
      ]
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent={true}
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.container}>
        <Animatable.View
          animation="slideInUp"
          duration={400}
          style={styles.content}
        >
          <View style={styles.header}>
            <Text style={styles.title}>Which part of you wrote this?</Text>
            <Text style={styles.subtitle}>
              Notice which voice is speaking in your reflection
            </Text>
          </View>

          <ScrollView style={styles.partsContainer} showsVerticalScrollIndicator={false}>
            <View style={styles.partsGrid}>
              {parts.map((part) => (
                <Animatable.View
                  key={part.id}
                  animation="fadeInUp"
                  delay={100}
                  style={styles.partContainer}
                >
                  <TouchableOpacity
                    style={styles.partButton}
                    onPress={() => handlePartSelect(part.id)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.partEmoji}>{part.emoji}</Text>
                    <Text style={styles.partName}>{part.name}</Text>
                    {part.description && (
                      <Text style={styles.partDescription}>{part.description}</Text>
                    )}
                  </TouchableOpacity>
                </Animatable.View>
              ))}

              {parts.length < 10 && (
                <Animatable.View
                  animation="fadeInUp"
                  delay={200}
                  style={styles.partContainer}
                >
                  <TouchableOpacity
                    style={[styles.partButton, styles.createPartButton]}
                    onPress={() => setShowCreatePart(true)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.createPartEmoji}>➕</Text>
                    <Text style={styles.createPartText}>New part</Text>
                  </TouchableOpacity>
                </Animatable.View>
              )}
            </View>
          </ScrollView>

          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.notSureButton}
              onPress={handleNotSure}
            >
              <Text style={styles.notSureText}>Not sure</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.skipButton}
              onPress={handleSkip}
            >
              <Text style={styles.skipButtonText}>Skip</Text>
            </TouchableOpacity>
          </View>
        </Animatable.View>

        {/* Create Part Modal */}
        <Modal
          visible={showCreatePart}
          animationType="fade"
          transparent={true}
          onRequestClose={() => setShowCreatePart(false)}
        >
          <SafeAreaView style={styles.createModalContainer}>
            <Animatable.View
              animation="slideInUp"
              duration={400}
              style={styles.createModalContent}
            >
              <Text style={styles.createModalTitle}>Create a New Part</Text>
              
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Emoji</Text>
                <TextInput
                  style={styles.emojiInput}
                  value={newPartEmoji}
                  onChangeText={setNewPartEmoji}
                  placeholder="🎭"
                  maxLength={2}
                  textAlign="center"
                />
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Name</Text>
                <TextInput
                  style={styles.nameInput}
                  value={newPartName}
                  onChangeText={setNewPartName}
                  placeholder="e.g., The Explorer"
                  maxLength={30}
                />
              </View>

              <View style={styles.createModalActions}>
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={() => {
                    setShowCreatePart(false);
                    setNewPartName('');
                    setNewPartEmoji('');
                  }}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={styles.createButton}
                  onPress={handleCreatePart}
                >
                  <Text style={styles.createButtonText}>Create</Text>
                </TouchableOpacity>
              </View>
            </Animatable.View>
          </SafeAreaView>
        </Modal>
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
    maxHeight: '80%',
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
  partsContainer: {
    maxHeight: 400,
  },
  partsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  partContainer: {
    width: '48%',
    marginBottom: 12,
  },
  partButton: {
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#E8F4FD',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  partEmoji: {
    fontSize: 24,
    marginBottom: 8,
  },
  partName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
    marginBottom: 4,
  },
  partDescription: {
    fontSize: 11,
    color: '#666',
    textAlign: 'center',
    lineHeight: 14,
  },
  createPartButton: {
    borderColor: '#D1E7DD',
    borderStyle: 'dashed',
  },
  createPartEmoji: {
    fontSize: 24,
    marginBottom: 8,
  },
  createPartText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#339966',
    textAlign: 'center',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 24,
    gap: 12,
  },
  notSureButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: '#f5f5f5',
    alignItems: 'center',
  },
  notSureText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  skipButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: '#E8F4FD',
    alignItems: 'center',
  },
  skipButtonText: {
    fontSize: 16,
    color: '#339966',
    fontWeight: '600',
  },
  createModalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  createModalContent: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    margin: 20,
    width: '90%',
    maxWidth: 400,
  },
  createModalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
    marginBottom: 24,
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 8,
  },
  emojiInput: {
    borderWidth: 2,
    borderColor: '#E8F4FD',
    borderRadius: 12,
    padding: 12,
    fontSize: 20,
    textAlign: 'center',
  },
  nameInput: {
    borderWidth: 2,
    borderColor: '#E8F4FD',
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
  },
  createModalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: '#f5f5f5',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  createButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: '#339966',
    alignItems: 'center',
  },
  createButtonText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '600',
  },
});

export default PartSelector; 