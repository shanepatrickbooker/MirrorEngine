import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, Dimensions, Alert } from 'react-native';
import * as Animatable from 'react-native-animatable';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useFocusEffect } from '@react-navigation/native';

const CHECKINS_KEY = 'checkins';
const { width, height } = Dimensions.get('window');

interface Plant {
  id: string;
  name: string;
  emoji: string;
  description: string;
  growthStage: number;
  count: number;
  nextStageCount: number;
  lastWatered: string | null;
  color: string;
}

interface GrowthGardenScreenProps {
  navigation: any;
}

export default function GrowthGardenScreen({ navigation }: GrowthGardenScreenProps) {
  const [plants, setPlants] = useState<Plant[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPlant, setSelectedPlant] = useState<Plant | null>(null);

  useFocusEffect(
    useCallback(() => {
      loadGardenData();
    }, [])
  );

  const loadGardenData = async () => {
    try {
      setLoading(true);
      const checkinsData = await AsyncStorage.getItem(CHECKINS_KEY);
      const checkins = checkinsData ? JSON.parse(checkinsData) : [];
      
      const gardenPlants = calculatePlantGrowth(checkins);
      setPlants(gardenPlants);
    } catch (error) {
      console.error('Error loading garden data:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculatePlantGrowth = (checkins: any[]): Plant[] => {
    if (!checkins || checkins.length === 0) {
      return getDefaultPlants();
    }

    // Calculate growth metrics
    const uniqueMoods = new Set(checkins.map(c => c.mood)).size;
    const bodyMapCompletions = checkins.filter(c => c.bodyMap && Object.keys(c.bodyMap).length > 0).length;
    const partsWorkEntries = checkins.filter(c => c.partId).length;
    const positiveReflections = checkins.filter(c => 
      c.reflection && 
      ['happy', 'grateful', 'excited', 'peaceful', 'loved', 'confident'].some(word => 
        c.reflection.toLowerCase().includes(word)
      )
    ).length;
    const difficultDayCheckins = checkins.filter(c => 
      ['sad', 'anxious', 'stressed', 'angry', 'frustrated', 'overwhelmed'].includes(c.mood)
    ).length;

    const getGrowthStage = (count: number): number => {
      if (count === 0) return 0; // Seed
      if (count <= 2) return 1; // Sprout
      if (count <= 6) return 2; // Growing
      if (count <= 13) return 3; // Blooming
      return 4; // Flourishing
    };

    const getNextStageCount = (currentStage: number): number => {
      switch (currentStage) {
        case 0: return 1;
        case 1: return 3;
        case 2: return 7;
        case 3: return 14;
        default: return 0;
      }
    };

    const getLastWatered = (checkins: any[]): string | null => {
      if (checkins.length === 0) return null;
      const lastCheckin = checkins[checkins.length - 1];
      return lastCheckin.date ? new Date(lastCheckin.date).toLocaleDateString() : null;
    };

    return [
      {
        id: 'sunflower',
        name: 'Emotional Awareness',
        emoji: '🌻',
        description: 'Your ability to recognize and name your emotions',
        growthStage: getGrowthStage(uniqueMoods),
        count: uniqueMoods,
        nextStageCount: getNextStageCount(getGrowthStage(uniqueMoods)),
        lastWatered: getLastWatered(checkins),
        color: '#FFD700'
      },
      {
        id: 'fern',
        name: 'Body Connection',
        emoji: '🌿',
        description: 'Your awareness of physical sensations and body wisdom',
        growthStage: getGrowthStage(bodyMapCompletions),
        count: bodyMapCompletions,
        nextStageCount: getNextStageCount(getGrowthStage(bodyMapCompletions)),
        lastWatered: getLastWatered(checkins),
        color: '#228B22'
      },
      {
        id: 'tree',
        name: 'Inner Wisdom',
        emoji: '🌳',
        description: 'Your exploration of different parts of yourself',
        growthStage: getGrowthStage(partsWorkEntries),
        count: partsWorkEntries,
        nextStageCount: getNextStageCount(getGrowthStage(partsWorkEntries)),
        lastWatered: getLastWatered(checkins),
        color: '#8B4513'
      },
      {
        id: 'flower',
        name: 'Self-Compassion',
        emoji: '🌸',
        description: 'Your practice of kindness towards yourself',
        growthStage: getGrowthStage(positiveReflections),
        count: positiveReflections,
        nextStageCount: getNextStageCount(getGrowthStage(positiveReflections)),
        lastWatered: getLastWatered(checkins),
        color: '#FF69B4'
      },
      {
        id: 'cactus',
        name: 'Resilience',
        emoji: '🌵',
        description: 'Your strength during challenging times',
        growthStage: getGrowthStage(difficultDayCheckins),
        count: difficultDayCheckins,
        nextStageCount: getNextStageCount(getGrowthStage(difficultDayCheckins)),
        lastWatered: getLastWatered(checkins),
        color: '#32CD32'
      }
    ];
  };

  const getDefaultPlants = (): Plant[] => {
    return [
      {
        id: 'sunflower',
        name: 'Emotional Awareness',
        emoji: '🌻',
        description: 'Your ability to recognize and name your emotions',
        growthStage: 0,
        count: 0,
        nextStageCount: 1,
        lastWatered: null,
        color: '#FFD700'
      },
      {
        id: 'fern',
        name: 'Body Connection',
        emoji: '🌿',
        description: 'Your awareness of physical sensations and body wisdom',
        growthStage: 0,
        count: 0,
        nextStageCount: 1,
        lastWatered: null,
        color: '#228B22'
      },
      {
        id: 'tree',
        name: 'Inner Wisdom',
        emoji: '🌳',
        description: 'Your exploration of different parts of yourself',
        growthStage: 0,
        count: 0,
        nextStageCount: 1,
        lastWatered: null,
        color: '#8B4513'
      },
      {
        id: 'flower',
        name: 'Self-Compassion',
        emoji: '🌸',
        description: 'Your practice of kindness towards yourself',
        growthStage: 0,
        count: 0,
        nextStageCount: 1,
        lastWatered: null,
        color: '#FF69B4'
      },
      {
        id: 'cactus',
        name: 'Resilience',
        emoji: '🌵',
        description: 'Your strength during challenging times',
        growthStage: 0,
        count: 0,
        nextStageCount: 1,
        lastWatered: null,
        color: '#32CD32'
      }
    ];
  };

  const getGrowthStageName = (stage: number): string => {
    switch (stage) {
      case 0: return 'Seed';
      case 1: return 'Sprout';
      case 2: return 'Growing';
      case 3: return 'Blooming';
      case 4: return 'Flourishing';
      default: return 'Seed';
    }
  };

  const getPlantHeight = (stage: number): number => {
    return 50 + (stage * 25); // Base 50 + 25 per stage for full stem to soil
  };

  const getPlantWidth = (stage: number): number => {
    return 10 + (stage * 8); // Base 10 + 8 per stage
  };

  const getDarkerShade = (color: string): string => {
    // Simple darkening by reducing brightness
    switch (color) {
      case '#FFD700': return '#B8860B'; // Darker gold for sunflower
      case '#228B22': return '#006400'; // Darker green for fern
      case '#8B4513': return '#654321'; // Darker brown for tree
      case '#FF69B4': return '#C71585'; // Darker pink for flower
      case '#32CD32': return '#228B22'; // Darker green for cactus
      default: return color;
    }
  };

  const handlePlantPress = (plant: Plant) => {
    setSelectedPlant(plant);
  };

  const closePlantDetails = () => {
    setSelectedPlant(null);
  };

  const getSkyColor = (): string => {
    const hour = new Date().getHours();
    if (hour >= 6 && hour < 12) return '#87CEEB'; // Morning blue
    if (hour >= 12 && hour < 18) return '#4682B4'; // Afternoon blue
    if (hour >= 18 && hour < 20) return '#FFA07A'; // Sunset orange
    return '#191970'; // Night blue
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Growing your garden...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.title}>Your Growth Garden</Text>
          <View style={styles.placeholder} />
        </View>

        {/* Garden Scene */}
        <View style={[styles.gardenContainer, { backgroundColor: getSkyColor() }]}>
          {/* Sun/Moon */}
          <View style={styles.sunContainer}>
            <Text style={styles.sunEmoji}>
              {new Date().getHours() >= 6 && new Date().getHours() < 18 ? '☀️' : '🌙'}
            </Text>
          </View>

          {/* Plants */}
          <View style={styles.plantsContainer}>
            {plants.map((plant, index) => (
              <Animatable.View
                key={plant.id}
                animation="fadeInUp"
                delay={index * 200}
                style={styles.plantContainer}
              >
                <TouchableOpacity
                  style={styles.plantTouchable}
                  onPress={() => handlePlantPress(plant)}
                  activeOpacity={0.7}
                >
                  {/* Plant Stem */}
                  <View
                    style={[
                      styles.plantStem,
                      {
                        height: getPlantHeight(plant.growthStage),
                        backgroundColor: getDarkerShade(plant.color),
                      }
                    ]}
                  />
                  
                  {/* Plant Head */}
                  <View
                    style={[
                      styles.plantHead,
                      {
                        width: getPlantWidth(plant.growthStage),
                        height: getPlantWidth(plant.growthStage),
                        backgroundColor: plant.color,
                      }
                    ]}
                  >
                    <Text style={styles.plantEmoji}>{plant.emoji}</Text>
                  </View>
                </TouchableOpacity>
              </Animatable.View>
            ))}
          </View>

          {/* Plant Labels - Moved below plants */}
          <View style={styles.labelsContainer}>
            {plants.map((plant, index) => (
              <View key={plant.id} style={styles.plantLabelContainer}>
                <Text style={styles.stageIndicator}>{plant.growthStage + 1}/5</Text>
                <Text style={styles.plantLabel}>{plant.name}</Text>
              </View>
            ))}
          </View>

          {/* Ground */}
          <View style={styles.ground} />
        </View>

        {/* Garden Stats */}
        <View style={styles.statsContainer}>
          <Text style={styles.statsTitle}>Garden Overview</Text>
          <View style={styles.statsGrid}>
            {plants.map((plant) => (
              <View key={plant.id} style={styles.statItem}>
                <Text style={styles.statEmoji}>{plant.emoji}</Text>
                <Text style={styles.statName}>{plant.name}</Text>
                <Text style={styles.statStage}>{getGrowthStageName(plant.growthStage)}</Text>
                <Text style={styles.statCount}>{plant.count} entries</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Plant Details Modal */}
      {selectedPlant && (
        <View style={styles.modalOverlay}>
          <TouchableOpacity style={styles.modalBackground} onPress={closePlantDetails} />
          <Animatable.View animation="zoomIn" style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalEmoji}>{selectedPlant.emoji}</Text>
              <Text style={styles.modalTitle}>{selectedPlant.name}</Text>
              <TouchableOpacity onPress={closePlantDetails} style={styles.closeButton}>
                <Ionicons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalDescription}>{selectedPlant.description}</Text>

            <View style={styles.modalStats}>
              <View style={styles.modalStat}>
                <Text style={styles.modalStatLabel}>Growth Stage</Text>
                <Text style={styles.modalStatValue}>{getGrowthStageName(selectedPlant.growthStage)}</Text>
              </View>
              
              <View style={styles.modalStat}>
                <Text style={styles.modalStatLabel}>Total Entries</Text>
                <Text style={styles.modalStatValue}>{selectedPlant.count}</Text>
              </View>

              {selectedPlant.growthStage < 4 && (
                <View style={styles.modalStat}>
                  <Text style={styles.modalStatLabel}>Next Stage</Text>
                  <Text style={styles.modalStatValue}>{selectedPlant.nextStageCount} entries</Text>
                </View>
              )}

              {selectedPlant.lastWatered && (
                <View style={styles.modalStat}>
                  <Text style={styles.modalStatLabel}>Last Watered</Text>
                  <Text style={styles.modalStatValue}>{selectedPlant.lastWatered}</Text>
                </View>
              )}
            </View>

            <View style={styles.progressContainer}>
              <Text style={styles.progressLabel}>Progress to Next Stage</Text>
              <View style={styles.progressBar}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${Math.min(100, (selectedPlant.count / selectedPlant.nextStageCount) * 100)}%`,
                      backgroundColor: selectedPlant.color,
                    }
                  ]}
                />
              </View>
              <Text style={styles.progressText}>
                {selectedPlant.count} / {selectedPlant.nextStageCount} entries
              </Text>
            </View>
          </Animatable.View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 18,
    color: '#666',
  },
  scrollContent: {
    flexGrow: 1,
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
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
  },
  placeholder: {
    width: 34,
  },
  gardenContainer: {
    height: 400,
    position: 'relative',
    marginHorizontal: 20,
    marginVertical: 20,
    borderRadius: 20,
    overflow: 'hidden',
  },
  sunContainer: {
    position: 'absolute',
    top: 20,
    right: 20,
  },
  sunEmoji: {
    fontSize: 40,
  },
  plantsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    height: 300,
    paddingHorizontal: 20,
    paddingBottom: 60, // Account for soil height
  },
  labelsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 20,
  },
  plantContainer: {
    alignItems: 'center',
    justifyContent: 'flex-end',
    height: 240, // Match the plants container height minus soil
  },
  plantTouchable: {
    alignItems: 'center',
  },
  plantStem: {
    width: 5,
    borderRadius: 2,
    marginBottom: 0, // Ensure stem connects to soil
  },
  plantHead: {
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 5,
  },
  plantEmoji: {
    fontSize: 16,
  },
  plantLabel: {
    fontSize: 12,
    color: '#333',
    textAlign: 'center',
    fontWeight: '500',
    flex: 1,
    marginHorizontal: 5,
  },
  plantLabelContainer: {
    alignItems: 'center',
    flex: 1,
  },
  stageIndicator: {
    fontSize: 10,
    color: '#999',
    textAlign: 'center',
    marginBottom: 2,
  },
  ground: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 60,
    backgroundColor: '#8B4513',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  statsContainer: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  statsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 15,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statItem: {
    width: '48%',
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    alignItems: 'center',
  },
  statEmoji: {
    fontSize: 24,
    marginBottom: 5,
  },
  statName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
    marginBottom: 3,
  },
  statStage: {
    fontSize: 10,
    color: '#666',
    marginBottom: 2,
  },
  statCount: {
    fontSize: 10,
    color: '#999',
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    margin: 20,
    maxWidth: width - 40,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  modalEmoji: {
    fontSize: 32,
    marginRight: 10,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  closeButton: {
    padding: 5,
  },
  modalDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 20,
  },
  modalStats: {
    marginBottom: 20,
  },
  modalStat: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  modalStatLabel: {
    fontSize: 14,
    color: '#666',
  },
  modalStatValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  progressContainer: {
    marginTop: 10,
  },
  progressLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 4,
    marginBottom: 5,
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
  },
}); 