import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Modal,
  Pressable,
  SafeAreaView,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {
  getStarredInsights,
  removeStarredInsight,
  updateStarredInsight,
  searchStarredInsights,
  saveStarredInsight,
  StarredInsight,
} from '../utils/insightMemoryVault';
import DiscoveryIcon from '../components/DiscoveryIcon';
import { 
  shouldShowHint, 
  markHintShown, 
  DISCOVERY_HINTS 
} from '../utils/discoveryHints';
import HelpButton from '../components/HelpButton';
import { getHelpContent } from '../utils/helpContent';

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

export default function MemoryVaultScreen({ navigation }: any) {
  const [insights, setInsights] = useState<StarredInsight[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredInsights, setFilteredInsights] = useState<StarredInsight[]>([]);
  const [showAddNote, setShowAddNote] = useState(false);
  const [selectedInsight, setSelectedInsight] = useState<StarredInsight | null>(null);
  const [noteText, setNoteText] = useState('');
  const [showMemoryVaultHint, setShowMemoryVaultHint] = useState(false);

  const loadInsights = async () => {
    try {
      const allInsights = await getStarredInsights();
      setInsights(allInsights);
      setFilteredInsights(allInsights);
      
      // Check for discovery hints
      const memoryVaultHintShouldShow = await shouldShowHint('memory_vault');
      setShowMemoryVaultHint(memoryVaultHintShouldShow);
      
      // Add sample data if vault is empty (for testing)
      if (allInsights.length === 0) {
        const sampleInsights = [
          {
            id: 'sample1',
            date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
            insight: 'I notice I feel most peaceful in the early morning hours.',
            emotion: 'calm',
            context: 'Daily reflection pattern',
            source: 'insight_engine' as const,
            userNote: 'This is when I should schedule my most important tasks.'
          },
          {
            id: 'sample2', 
            date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
            insight: 'Stress often comes from trying to control things I cannot change.',
            emotion: 'stressed',
            context: 'Weekly pattern analysis',
            source: 'journal_entry' as const,
            userNote: 'Need to practice acceptance more.'
          }
        ];
        
        // Save sample insights
        for (const insight of sampleInsights) {
          await saveStarredInsight(insight);
        }
        
        // Reload insights
        const updatedInsights = await getStarredInsights();
        setInsights(updatedInsights);
        setFilteredInsights(updatedInsights);
      }
    } catch (error) {
      console.error('Error loading insights:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadInsights();
    }, [])
  );

  useEffect(() => {
    const performSearch = async () => {
      if (searchQuery.trim()) {
        const results = await searchStarredInsights(searchQuery);
        setFilteredInsights(results);
      } else {
        setFilteredInsights(insights);
      }
    };

    const timeoutId = setTimeout(performSearch, 300);
    return () => clearTimeout(timeoutId);
  }, [searchQuery, insights]);

  const handleRemoveInsight = async (insightId: string) => {
    Alert.alert(
      'Remove Insight',
      'Are you sure you want to remove this insight from your memory vault?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              await removeStarredInsight(insightId);
              await loadInsights();
            } catch (error) {
              Alert.alert('Error', 'Failed to remove insight');
            }
          },
        },
      ]
    );
  };

  const handleAddNote = (insight: StarredInsight) => {
    setSelectedInsight(insight);
    setNoteText(insight.userNote || '');
    setShowAddNote(true);
  };

  const handleSaveNote = async () => {
    if (!selectedInsight) return;

    try {
      await updateStarredInsight(selectedInsight.id, { userNote: noteText });
      await loadInsights();
      setShowAddNote(false);
      setSelectedInsight(null);
      setNoteText('');
    } catch (error) {
      Alert.alert('Error', 'Failed to save note');
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getMoodEmoji = (emotion: string) => {
    const mood = moods.find(m => m.value === emotion);
    return mood?.emoji || '😊';
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#3399ff" />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <View style={styles.titleRow}>
            <Text style={styles.title}>Memory Vault</Text>
            <View style={styles.headerIcons}>
              <HelpButton
                helpContent={getHelpContent('memory_vault')!}
                size={20}
                style={styles.helpButton}
              />
              {showMemoryVaultHint && (
                <DiscoveryIcon
                  hint={DISCOVERY_HINTS.memory_vault}
                  onPress={() => {
                    markHintShown('memory_vault');
                    setShowMemoryVaultHint(false);
                  }}
                  size={20}
                  style={styles.discoveryIcon}
                />
              )}
            </View>
          </View>
          <Text style={styles.subtitle}>
            Your treasured insights and breakthroughs
          </Text>
        </View>
      </View>

      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#666" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search your insights..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholderTextColor="#999"
        />
      </View>

      <ScrollView style={styles.insightsList} showsVerticalScrollIndicator={false}>
        {filteredInsights.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>⭐</Text>
            <Text style={styles.emptyTitle}>
              {searchQuery ? 'No insights found' : 'Your memory vault is empty'}
            </Text>
            <Text style={styles.emptySubtitle}>
              {searchQuery 
                ? 'Try a different search term'
                : 'Star meaningful insights as you discover them'
              }
            </Text>
          </View>
        ) : (
          filteredInsights.map((insight) => (
            <View key={insight.id} style={styles.insightCard}>
              <View style={styles.insightHeader}>
                <View style={styles.insightMeta}>
                  <Text style={styles.moodEmoji}>{getMoodEmoji(insight.emotion)}</Text>
                  <Text style={styles.insightDate}>{formatDate(insight.date)}</Text>
                </View>
                <View style={styles.insightActions}>
                  <TouchableOpacity
                    onPress={() => handleAddNote(insight)}
                    style={styles.actionButton}
                  >
                    <Ionicons name="create-outline" size={20} color="#F0D4B8" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleRemoveInsight(insight.id)}
                    style={styles.actionButton}
                  >
                    <Ionicons name="trash-outline" size={20} color="#ff6b6b" />
                  </TouchableOpacity>
                </View>
              </View>

              <Text style={styles.insightText}>{insight.insight}</Text>
              
              {insight.context && (
                <Text style={styles.contextText}>Context: {insight.context}</Text>
              )}

              {insight.userNote && (
                <View style={styles.noteContainer}>
                  <Text style={styles.noteLabel}>Your note:</Text>
                  <Text style={styles.noteText}>{insight.userNote}</Text>
                </View>
              )}

              <View style={styles.sourceContainer}>
                <Text style={styles.sourceText}>
                  From: {insight.source.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                </Text>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      {/* Add/Edit Note Modal */}
      <Modal
        visible={showAddNote}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAddNote(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add Note</Text>
            <Text style={styles.modalSubtitle}>
              Why did this insight matter to you?
            </Text>
            
            <TextInput
              style={styles.noteInput}
              placeholder="Write your thoughts..."
              value={noteText}
              onChangeText={setNoteText}
              multiline
              numberOfLines={4}
              placeholderTextColor="#999"
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setShowAddNote(false);
                  setSelectedInsight(null);
                  setNoteText('');
                }}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton]}
                onPress={handleSaveNote}
              >
                <Text style={styles.saveButtonText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    padding: 24,
    paddingBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    marginRight: 16,
    padding: 8,
  },
  headerContent: {
    flex: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 24,
    marginBottom: 16,
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  insightsList: {
    flex: 1,
    paddingHorizontal: 24,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
  },
  insightCard: {
    backgroundColor: '#F0D4B8',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  insightHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  insightMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  moodEmoji: {
    fontSize: 24,
    marginRight: 8,
  },
  insightDate: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  insightActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    padding: 8,
  },
  insightText: {
    fontSize: 16,
    color: '#333',
    lineHeight: 24,
    marginBottom: 8,
    fontWeight: '500',
  },
  contextText: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
    marginBottom: 8,
  },
  noteContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  noteLabel: {
    fontSize: 12,
    color: '#666',
    fontWeight: '600',
    marginBottom: 4,
  },
  noteText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  sourceContainer: {
    alignItems: 'flex-end',
  },
  sourceText: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    margin: 20,
    width: '90%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
    textAlign: 'center',
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
    textAlign: 'center',
  },
  noteInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#333',
    textAlignVertical: 'top',
    minHeight: 100,
    marginBottom: 20,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#f5f5f5',
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: '#F0D4B8',
  },
  saveButtonText: {
    color: '#333',
    fontSize: 16,
    fontWeight: '600',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  discoveryIcon: {
    marginLeft: 8,
  },
  helpButton: {
    marginLeft: 8,
  },
  headerIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
}); 