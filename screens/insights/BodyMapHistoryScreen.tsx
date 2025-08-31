import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import * as Animatable from 'react-native-animatable';
import { getBodyMaps, getBodyMapStats, BodyMap } from '../../utils/bodyMapManager';
import { getBodyMapByEntryId } from '../../utils/bodyMapManager';
import { generateBodyMapInsights, BodyMapInsight } from '../../utils/bodyMapAnalysis';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Svg, { Path, Circle, G } from 'react-native-svg';

const zoneLabels = {
  // Friendly, approachable labels
  head: 'Head & Mind',
  neck: 'Neck & Throat',
  leftShoulder: 'Left Shoulder',
  rightShoulder: 'Right Shoulder',
  chest: 'Chest & Heart',
  leftArm: 'Left Arm',
  rightArm: 'Right Arm',
  core: 'Belly & Stomach',
  leftHip: 'Left Hip',
  rightHip: 'Right Hip',
  leftLeg: 'Left Leg',
  rightLeg: 'Right Leg',
  // Legacy zones mapped to friendly terms
  heart: 'Chest & Heart',
  ground: 'Feet & Legs',
};

const sensationLabels = {
  activated: 'Activated',
  heavy: 'Heavy',
  moving: 'Moving',
  quiet: 'Quiet',
};

const zoneColors = {
  head: '#FFB3BA', // Soft pink
  neck: '#A8E6CF', // Gentle mint
  shoulders: '#FFD93D', // Warm yellow
  leftShoulder: '#FFD93D', // Warm yellow
  rightShoulder: '#FFD93D', // Warm yellow
  chest: '#B8E0D2', // Calm sage
  stomach: '#A8E6CF', // Gentle mint
  leftArm: '#FFB3BA', // Soft pink
  rightArm: '#FFB3BA', // Soft pink
  core: '#A8E6CF', // Gentle mint
  leftHip: '#FFD93D', // Warm yellow
  rightHip: '#FFD93D', // Warm yellow
  leftLeg: '#B8E0D2', // Calm sage
  rightLeg: '#B8E0D2', // Calm sage
  // Legacy zones
  heart: '#B8E0D2', // Calm sage
  ground: '#B8E0D2', // Calm sage
};

const sensationColors = {
  activated: '#FFB3BA', // Soft pink
  heavy: '#A8E6CF', // Gentle mint
  moving: '#FFD93D', // Warm yellow
  quiet: '#B8E0D2', // Calm sage
};

// Human-like body silhouette zones - SAME AS CHECK-IN SCREEN
const bodySilhouetteZones = {
  // Head & Neck area
  head: { x: 38, y: 6, width: 24, height: 24, path: 'M38,6 A12 12 0 0 1 62 6 A12 12 0 0 1 38 6 Z' },
  neck: { x: 32, y: 16, width: 36, height: 12, path: 'M32,16 Q36,18 40,20 L56,20 Q60,18 64,16 L60,24 Q56,26 52,28 L44,28 Q40,26 36,24 Z' },
  
  // Shoulders & Arms
  shoulders: { x: 20, y: 20, width: 60, height: 12, path: 'M20,20 Q24,22 28,24 L32,26 Q36,28 40,30 L60,30 Q64,28 68,26 L72,24 Q76,22 80,20 L76,30 Q72,32 68,34 L64,36 Q60,38 56,40 L44,40 Q40,38 36,36 L32,34 Q28,32 24,30 Z' },
  leftShoulder: { x: 20, y: 20, width: 30, height: 12, path: 'M20,20 Q24,22 28,24 L32,26 Q36,28 40,30 L44,32 Q48,34 50,36 L48,38 Q44,40 40,42 L36,44 Q32,46 28,48 L24,50 Q20,52 20,50 L20,46 Q20,42 20,38 L20,34 Q20,30 20,26 L20,22 Q20,20 20,20 Z' },
  rightShoulder: { x: 50, y: 20, width: 30, height: 12, path: 'M80,20 Q76,22 72,24 L68,26 Q64,28 60,30 L56,32 Q52,34 50,36 L52,38 Q56,40 60,42 L64,44 Q68,46 72,48 L76,50 Q80,52 80,50 L80,46 Q80,42 80,38 L80,34 Q80,30 80,26 L80,22 Q80,20 80,20 Z' },
  leftArm: { x: 20, y: 20, width: 20, height: 52, path: 'M20,20 Q16,24 14,28 L12,32 Q10,36 10,40 L10,44 Q10,48 12,52 L14,56 Q16,60 18,64 L20,68 Q22,72 24,76 L26,80 Q28,84 30,88 L32,92 Q34,96 36,100 L34,96 Q32,92 30,88 L28,84 Q26,80 24,76 L22,72 Q20,68 18,64 L16,60 Q14,56 12,52 L10,48 Q10,44 10,40 L10,36 Q10,32 12,28 L14,24 Q16,20 20,20 Z' },
  rightArm: { x: 60, y: 20, width: 20, height: 52, path: 'M80,20 Q84,24 86,28 L88,32 Q90,36 90,40 L90,44 Q90,48 88,52 L86,56 Q84,60 82,64 L80,68 Q78,72 76,76 L74,80 Q72,84 70,88 L68,92 Q66,96 64,100 L66,96 Q68,92 70,88 L72,84 Q74,80 76,76 L78,72 Q80,68 82,64 L84,60 Q86,56 88,52 L90,48 Q90,44 90,40 L90,36 Q90,32 88,28 L86,24 Q84,20 80,20 Z' },
  
  // Chest & Stomach
  chest: { x: 28, y: 34, width: 44, height: 16, path: 'M28,34 Q32,36 36,38 L40,40 Q44,42 48,44 L52,46 Q56,48 60,50 L64,52 Q68,54 72,56 L68,58 Q64,60 60,62 L56,64 Q52,66 48,68 L44,70 Q40,72 36,74 L32,76 Q28,78 28,76 L28,72 Q28,68 28,64 L28,60 Q28,56 28,52 L28,48 Q28,44 28,40 L28,36 Q28,34 28,34 Z' },
  stomach: { x: 30, y: 50, width: 40, height: 16, path: 'M30,50 Q34,52 38,54 L42,56 Q46,58 50,60 L54,62 Q58,64 62,66 L66,68 Q70,70 70,70 L66,72 Q62,74 58,76 L54,78 Q50,80 46,82 L42,84 Q38,86 34,88 L30,90 Q26,92 26,90 L26,86 Q26,82 26,78 L26,74 Q26,70 26,66 L26,62 Q26,58 26,54 L26,50 Q26,50 30,50 Z' },
  
  // Core area (center of body)
  core: { x: 35, y: 40, width: 30, height: 20, path: 'M35,40 Q40,42 45,44 L50,46 Q55,48 60,50 L60,54 Q55,56 50,58 L45,60 Q40,62 35,64 L35,60 Q35,56 35,52 L35,48 Q35,44 35,40 Z' },
  
  // Hips
  leftHip: { x: 30, y: 60, width: 15, height: 12, path: 'M30,60 Q32,62 34,64 L36,66 Q38,68 40,70 L38,72 Q36,74 34,76 L32,78 Q30,80 30,78 L30,74 Q30,70 30,66 L30,62 Q30,60 30,60 Z' },
  rightHip: { x: 55, y: 60, width: 15, height: 12, path: 'M70,60 Q68,62 66,64 L64,66 Q62,68 60,70 L62,72 Q64,74 66,76 L68,78 Q70,80 70,78 L70,74 Q70,70 70,66 L70,62 Q70,60 70,60 Z' },
  
  // Legs
  leftLeg: { x: 30, y: 66, width: 18, height: 34, path: 'M30,66 Q26,70 24,74 L22,78 Q20,82 20,86 L20,90 Q20,94 22,98 L24,102 Q26,106 28,110 L30,114 Q32,118 34,122 L36,126 Q38,130 40,134 L42,138 Q44,142 46,146 L44,142 Q42,138 40,134 L38,130 Q36,126 34,122 L32,118 Q30,114 28,110 L26,106 Q24,102 22,98 L20,94 Q20,90 20,86 L20,82 Q20,78 22,74 L24,70 Q26,66 30,66 Z' },
  rightLeg: { x: 52, y: 66, width: 18, height: 34, path: 'M70,66 Q74,70 76,74 L78,78 Q80,82 80,86 L80,90 Q80,94 78,98 L76,102 Q74,106 72,110 L70,114 Q68,118 66,122 L64,126 Q62,130 60,134 L58,138 Q56,142 54,146 L56,142 Q58,138 60,134 L62,130 Q64,126 66,122 L68,118 Q70,114 72,110 L74,106 Q76,102 78,98 L80,94 Q80,90 80,86 L80,82 Q80,78 78,74 L76,70 Q74,66 70,66 Z' },
  
  // Legacy zones for backward compatibility (mapped to friendly terms)
  heart: { x: 28, y: 34, width: 44, height: 16, path: 'M28,34 Q32,36 36,38 L40,40 Q44,42 48,44 L52,46 Q56,48 60,50 L64,52 Q68,54 72,56 L68,58 Q64,60 60,62 L56,64 Q52,66 48,68 L44,70 Q40,72 36,74 L32,76 Q28,78 28,76 L28,72 Q28,68 28,64 L28,60 Q28,56 28,52 L28,48 Q28,44 28,40 L28,36 Q28,34 28,34 Z' },
  ground: { x: 30, y: 66, width: 40, height: 16, path: 'M30,66 Q34,68 38,70 L42,72 Q46,74 50,76 L54,78 Q58,80 62,82 L66,84 Q70,86 70,86 L66,88 Q62,90 58,92 L54,94 Q50,96 46,98 L42,100 Q38,102 34,104 L30,106 Q26,108 26,106 L26,102 Q26,98 26,94 L26,90 Q26,86 26,82 L26,78 Q26,74 26,70 L26,66 Q26,66 30,66 Z' },
};

// Emotion emojis for correlation view
const emotionEmojis = {
  happy: '😊',
  excited: '🤩',
  grateful: '🙏',
  calm: '😌',
  sad: '😢',
  angry: '😠',
  stressed: '😰',
  anxious: '😨',
  tired: '😴',
  overwhelmed: '😵',
};

export default function BodyMapHistoryScreen({ navigation }: any) {
  const [bodyMaps, setBodyMaps] = useState<BodyMap[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedTimeframe, setSelectedTimeframe] = useState<'week' | 'month' | 'all'>('month');
  const [emotionCorrelations, setEmotionCorrelations] = useState<any[]>([]);
  const [intensityHeatMap, setIntensityHeatMap] = useState<any>({});
  const [actionableInsights, setActionableInsights] = useState<any[]>([]);
  const [bodyMapInsights, setBodyMapInsights] = useState<BodyMapInsight | null>(null);

  useFocusEffect(
    useCallback(() => {
      loadBodyMapData();
    }, [])
  );

  const loadBodyMapData = async () => {
    setLoading(true);
    try {
      const maps = await getBodyMaps();
      const bodyStats = await getBodyMapStats();
      
      // Enhanced analytics
      const correlations = await analyzeEmotionCorrelations(maps);
      const heatMap = generateIntensityHeatMap(maps);
      const insights = generateActionableInsights(maps);
      const enhancedInsights = generateBodyMapInsights(maps);
      
      setBodyMaps(maps);
      setStats(bodyStats);
      setEmotionCorrelations(correlations);
      setIntensityHeatMap(heatMap);
      setActionableInsights(insights);
      setBodyMapInsights(enhancedInsights);
    } catch (error) {
      console.error('Error loading body map data:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterMapsByTimeframe = (maps: BodyMap[]) => {
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    switch (selectedTimeframe) {
      case 'week':
        return maps.filter(map => new Date(map.timestamp) >= weekAgo);
      case 'month':
        return maps.filter(map => new Date(map.timestamp) >= monthAgo);
      default:
        return maps;
    }
  };

  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getZoneEmoji = (zone: string) => {
  const emojis = {
    head: '🧘',
    neck: '🌸',
    leftShoulder: '💫',
    rightShoulder: '💫',
    chest: '💝',
    leftArm: '✨',
    rightArm: '✨',
    core: '🌱',
    leftHip: '🌿',
    rightHip: '🌿',
    leftLeg: '🌺',
    rightLeg: '🌺',
  };
  return emojis[zone as keyof typeof emojis] || '💫';
};

  const getSensationEmoji = (sensation: string) => {
    const emojis = {
      activated: '✨',
      heavy: '🌊',
      moving: '🦋',
      quiet: '🕊️',
    };
    return emojis[sensation as keyof typeof emojis] || '💫';
  };

  // Sophisticated SVG-based body silhouette component
  const BodySilhouette = ({ 
    zones, 
    size = 'medium', 
    showHeatMap = false, 
    intensity = 1,
    onPress = null 
  }: {
    zones: Array<{ area: string; sensation: string }>;
    size?: 'small' | 'medium' | 'large';
    showHeatMap?: boolean;
    intensity?: number;
    onPress?: (() => void) | null;
  }) => {
    const sizeMap = {
      small: { width: 60, height: 100 },
      medium: { width: 80, height: 120 },
      large: { width: 120, height: 180 },
    };
    
    const dimensions = sizeMap[size];
    const scale = dimensions.width / 100; // Scale factor for SVG coordinates
    
    // Elegant, gender-neutral human silhouette SVG path
    const bodyOutlinePath = `
      M${42 * scale},${8 * scale} 
      Q${50 * scale},${8 * scale} ${58 * scale},${8 * scale}
      Q${62 * scale},${8 * scale} ${65 * scale},${12 * scale}
      Q${68 * scale},${16 * scale} ${68 * scale},${20 * scale}
      Q${68 * scale},${24 * scale} ${65 * scale},${28 * scale}
      Q${62 * scale},${32 * scale} ${58 * scale},${32 * scale}
      Q${54 * scale},${32 * scale} ${50 * scale},${32 * scale}
      Q${46 * scale},${32 * scale} ${42 * scale},${32 * scale}
      Q${38 * scale},${32 * scale} ${35 * scale},${28 * scale}
      Q${32 * scale},${24 * scale} ${32 * scale},${20 * scale}
      Q${32 * scale},${16 * scale} ${35 * scale},${12 * scale}
      Q${38 * scale},${8 * scale} ${42 * scale},${8 * scale}
      Z
      M${40 * scale},${32 * scale}
      Q${44 * scale},${32 * scale} ${48 * scale},${32 * scale}
      Q${52 * scale},${32 * scale} ${56 * scale},${32 * scale}
      Q${60 * scale},${32 * scale} ${64 * scale},${36 * scale}
      Q${68 * scale},${40 * scale} ${68 * scale},${44 * scale}
      Q${68 * scale},${48 * scale} ${64 * scale},${52 * scale}
      Q${60 * scale},${56 * scale} ${56 * scale},${56 * scale}
      Q${52 * scale},${56 * scale} ${48 * scale},${56 * scale}
      Q${44 * scale},${56 * scale} ${40 * scale},${56 * scale}
      Q${36 * scale},${56 * scale} ${32 * scale},${52 * scale}
      Q${28 * scale},${48 * scale} ${28 * scale},${44 * scale}
      Q${28 * scale},${40 * scale} ${32 * scale},${36 * scale}
      Q${36 * scale},${32 * scale} ${40 * scale},${32 * scale}
      Z
      M${36 * scale},${56 * scale}
      Q${40 * scale},${56 * scale} ${44 * scale},${56 * scale}
      Q${48 * scale},${56 * scale} ${52 * scale},${56 * scale}
      Q${56 * scale},${56 * scale} ${60 * scale},${56 * scale}
      Q${64 * scale},${56 * scale} ${68 * scale},${60 * scale}
      Q${72 * scale},${64 * scale} ${72 * scale},${68 * scale}
      Q${72 * scale},${72 * scale} ${68 * scale},${76 * scale}
      Q${64 * scale},${80 * scale} ${60 * scale},${80 * scale}
      Q${56 * scale},${80 * scale} ${52 * scale},${80 * scale}
      Q${48 * scale},${80 * scale} ${44 * scale},${80 * scale}
      Q${40 * scale},${80 * scale} ${36 * scale},${80 * scale}
      Q${32 * scale},${80 * scale} ${28 * scale},${76 * scale}
      Q${24 * scale},${72 * scale} ${24 * scale},${68 * scale}
      Q${24 * scale},${64 * scale} ${28 * scale},${60 * scale}
      Q${32 * scale},${56 * scale} ${36 * scale},${56 * scale}
      Z
      M${32 * scale},${80 * scale}
      Q${36 * scale},${80 * scale} ${40 * scale},${80 * scale}
      Q${44 * scale},${80 * scale} ${48 * scale},${80 * scale}
      Q${52 * scale},${80 * scale} ${56 * scale},${80 * scale}
      Q${60 * scale},${80 * scale} ${64 * scale},${80 * scale}
      Q${68 * scale},${80 * scale} ${72 * scale},${84 * scale}
      Q${76 * scale},${88 * scale} ${76 * scale},${92 * scale}
      Q${76 * scale},${96 * scale} ${72 * scale},${100 * scale}
      Q${68 * scale},${100 * scale} ${64 * scale},${100 * scale}
      Q${60 * scale},${100 * scale} ${56 * scale},${100 * scale}
      Q${52 * scale},${100 * scale} ${48 * scale},${100 * scale}
      Q${44 * scale},${100 * scale} ${40 * scale},${100 * scale}
      Q${36 * scale},${100 * scale} ${32 * scale},${100 * scale}
      Q${28 * scale},${100 * scale} ${24 * scale},${100 * scale}
      Q${20 * scale},${96 * scale} ${20 * scale},${92 * scale}
      Q${20 * scale},${88 * scale} ${24 * scale},${84 * scale}
      Q${28 * scale},${80 * scale} ${32 * scale},${80 * scale}
      Z
    `;
    
    // Left arm path - elegant and natural
    const leftArmPath = `
      M${28 * scale},${36 * scale}
      Q${24 * scale},${40 * scale} ${22 * scale},${44 * scale}
      Q${20 * scale},${48 * scale} ${20 * scale},${52 * scale}
      Q${20 * scale},${56 * scale} ${22 * scale},${60 * scale}
      Q${24 * scale},${64 * scale} ${26 * scale},${68 * scale}
      Q${28 * scale},${72 * scale} ${28 * scale},${76 * scale}
      Q${28 * scale},${80 * scale} ${26 * scale},${84 * scale}
      Q${24 * scale},${88 * scale} ${22 * scale},${92 * scale}
      Q${20 * scale},${96 * scale} ${20 * scale},${100 * scale}
      Q${20 * scale},${100 * scale} ${24 * scale},${100 * scale}
      Q${28 * scale},${100 * scale} ${32 * scale},${100 * scale}
      Q${36 * scale},${100 * scale} ${36 * scale},${96 * scale}
      Q${36 * scale},${92 * scale} ${34 * scale},${88 * scale}
      Q${32 * scale},${84 * scale} ${30 * scale},${80 * scale}
      Q${28 * scale},${76 * scale} ${28 * scale},${72 * scale}
      Q${28 * scale},${68 * scale} ${30 * scale},${64 * scale}
      Q${32 * scale},${60 * scale} ${34 * scale},${56 * scale}
      Q${36 * scale},${52 * scale} ${36 * scale},${48 * scale}
      Q${36 * scale},${44 * scale} ${34 * scale},${40 * scale}
      Q${32 * scale},${36 * scale} ${28 * scale},${36 * scale}
      Z
    `;
    
    // Right arm path - elegant and natural
    const rightArmPath = `
      M${72 * scale},${36 * scale}
      Q${76 * scale},${40 * scale} ${78 * scale},${44 * scale}
      Q${80 * scale},${48 * scale} ${80 * scale},${52 * scale}
      Q${80 * scale},${56 * scale} ${78 * scale},${60 * scale}
      Q${76 * scale},${64 * scale} ${74 * scale},${68 * scale}
      Q${72 * scale},${72 * scale} ${72 * scale},${76 * scale}
      Q${72 * scale},${80 * scale} ${74 * scale},${84 * scale}
      Q${76 * scale},${88 * scale} ${78 * scale},${92 * scale}
      Q${80 * scale},${96 * scale} ${80 * scale},${100 * scale}
      Q${80 * scale},${100 * scale} ${76 * scale},${100 * scale}
      Q${72 * scale},${100 * scale} ${68 * scale},${100 * scale}
      Q${64 * scale},${100 * scale} ${64 * scale},${96 * scale}
      Q${64 * scale},${92 * scale} ${66 * scale},${88 * scale}
      Q${68 * scale},${84 * scale} ${70 * scale},${80 * scale}
      Q${72 * scale},${76 * scale} ${72 * scale},${72 * scale}
      Q${72 * scale},${68 * scale} ${70 * scale},${64 * scale}
      Q${68 * scale},${60 * scale} ${66 * scale},${56 * scale}
      Q${64 * scale},${52 * scale} ${64 * scale},${48 * scale}
      Q${64 * scale},${44 * scale} ${66 * scale},${40 * scale}
      Q${68 * scale},${36 * scale} ${72 * scale},${36 * scale}
      Z
    `;
    
    const SilhouetteContent = () => (
      <Svg width={dimensions.width} height={dimensions.height} viewBox={`0 0 ${100 * scale} ${100 * scale}`}>
        {/* Main body outline */}
        <Path
          d={bodyOutlinePath}
          fill="none"
          stroke="#E0E0E0"
          strokeWidth={1.5 * scale}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        
        {/* Left arm */}
        <Path
          d={leftArmPath}
          fill="none"
          stroke="#E0E0E0"
          strokeWidth={1.5 * scale}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        
        {/* Right arm */}
        <Path
          d={rightArmPath}
          fill="none"
          stroke="#E0E0E0"
          strokeWidth={1.5 * scale}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        
        {/* Zone overlays with sophisticated styling */}
        {zones.map((zone, index) => {
          const zoneCoords = bodySilhouetteZones[zone.area as keyof typeof bodySilhouetteZones];
          const sensationColor = sensationColors[zone.sensation as keyof typeof sensationColors] || '#FF6B6B';
          
          // Skip rendering if zoneCoords is undefined
          if (!zoneCoords) {
            return null;
          }
          
          const zonePath = zoneCoords.path;
          
          if (zonePath) {
            return (
              <G key={index}>
                {/* Glow effect */}
                <Path
                  d={zonePath.replace(/M/g, `M${scale * 0.01}`).replace(/Q/g, `Q${scale * 0.01}`)}
                  fill={sensationColor}
                  opacity={0.3}
                />
                {/* Main zone */}
                <Path
                  d={zonePath}
                  fill={showHeatMap 
                    ? `${sensationColor}${Math.floor(intensity * 255).toString(16).padStart(2, '0')}`
                    : sensationColor}
                  opacity={showHeatMap ? 0.8 : 0.6}
                  stroke={sensationColor}
                  strokeWidth={0.5 * scale}
                />
                {/* Highlight effect */}
                <Path
                  d={zonePath}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth={1 * scale}
                  opacity={0.4}
                />
              </G>
            );
          }
          
          // Fallback for zones without path - use circle
          return (
            <Circle
              key={index}
              cx={(zoneCoords.x + zoneCoords.width / 2) * scale}
              cy={(zoneCoords.y + zoneCoords.height / 2) * scale}
              r={Math.min(zoneCoords.width, zoneCoords.height) * scale / 2}
              fill={showHeatMap 
                ? `${sensationColor}${Math.floor(intensity * 255).toString(16).padStart(2, '0')}`
                : sensationColor}
              opacity={showHeatMap ? 0.8 : 0.6}
              stroke={sensationColor}
              strokeWidth={0.5 * scale}
            />
          );
        })}
        
        {/* Removed SVG filters - not supported in react-native-svg */}
      </Svg>
    );
    
    return onPress ? (
      <TouchableOpacity 
        style={[styles.bodySilhouette, dimensions]} 
        onPress={onPress}
        activeOpacity={0.7}
      >
        <SilhouetteContent />
      </TouchableOpacity>
    ) : (
      <View style={[styles.bodySilhouette, dimensions]}>
        <SilhouetteContent />
      </View>
    );
  };

  // Mini body silhouette for timeline
  const MiniBodySilhouette = ({ zones, date, onPress }: {
    zones: Array<{ area: string; sensation: string }>;
    date: string;
    onPress: () => void;
  }) => (
    <TouchableOpacity style={styles.miniBodyContainer} onPress={onPress}>
      <BodySilhouette zones={zones} size="small" />
      <Text style={styles.miniBodyDate}>{formatDate(date)}</Text>
    </TouchableOpacity>
  );

  // Emotion-body correlation component
  const EmotionBodyCorrelation = ({ emotion, zones, frequency }: {
    emotion: string;
    zones: Array<{ area: string; sensation: string }>;
    frequency: number;
  }) => (
    <View style={styles.emotionCorrelationItem}>
      <Text style={styles.emotionEmoji}>{emotionEmojis[emotion as keyof typeof emotionEmojis] || '😊'}</Text>
      <Text style={styles.emotionLabel}>{emotion}</Text>
      <BodySilhouette zones={zones} size="small" showHeatMap intensity={frequency / 100} />
      <Text style={styles.correlationText}>
        {zones.map(z => `${zoneLabels[z.area as keyof typeof zoneLabels]}`).join(', ')}
      </Text>
    </View>
  );

  // Enhanced analytics functions
  const analyzeEmotionCorrelations = async (maps: BodyMap[]) => {
    try {
      // Get check-ins to correlate with body maps
      const checkinsRaw = await AsyncStorage.getItem('checkins');
      const checkins = checkinsRaw ? JSON.parse(checkinsRaw) : [];
      
      const correlations: any[] = [];
      const emotionZoneCounts: Record<string, Record<string, number>> = {};
      
      // Group body maps by entry ID and correlate with emotions
      maps.forEach(map => {
        const checkin = checkins.find((c: any) => c.id === map.entryId);
        if (checkin && checkin.mood) {
          const emotion = checkin.mood;
          const zones = map.zones.map(zone => zone.area);
          
          if (!emotionZoneCounts[emotion]) {
            emotionZoneCounts[emotion] = {};
          }
          
          zones.forEach(zone => {
            emotionZoneCounts[emotion][zone] = (emotionZoneCounts[emotion][zone] || 0) + 1;
          });
        }
      });
      
      // Calculate correlation percentages
      Object.entries(emotionZoneCounts).forEach(([emotion, zones]) => {
        const totalMapsWithEmotion = Object.values(zones).reduce((sum, count) => sum + count, 0);
        
        Object.entries(zones).forEach(([zone, count]) => {
          const percentage = Math.round((count / totalMapsWithEmotion) * 100);
          if (percentage >= 30) { // Only show significant correlations
            correlations.push({
              emotion,
              zone,
              percentage,
              count,
              totalMapsWithEmotion,
            });
          }
        });
      });
      
      return correlations.sort((a, b) => b.percentage - a.percentage);
    } catch (error) {
      console.error('Error analyzing emotion correlations:', error);
      return [];
    }
  };

  const generateIntensityHeatMap = (maps: BodyMap[]) => {
    const heatMap: Record<string, { count: number; intensity: number; sensations: string[] }> = {};
    
    maps.forEach(map => {
      map.zones.forEach(zone => {
        const zoneName = zone.area;
        if (!heatMap[zoneName]) {
          heatMap[zoneName] = { count: 0, intensity: 0, sensations: [] };
        }
        heatMap[zoneName].count++;
        
        // Calculate intensity based on sensations
        const sensation = zone.sensation;
        if (sensation) {
          heatMap[zoneName].intensity += 1; // Simple intensity based on frequency
          if (!heatMap[zoneName].sensations.includes(sensation)) {
            heatMap[zoneName].sensations.push(sensation);
          }
        }
      });
    });
    
    // Normalize intensity scores
    const maxIntensity = Math.max(...Object.values(heatMap).map(h => h.intensity));
    Object.values(heatMap).forEach(zone => {
      zone.intensity = maxIntensity > 0 ? (zone.intensity / maxIntensity) * 100 : 0;
    });
    
    return heatMap;
  };

  const generateActionableInsights = (maps: BodyMap[]) => {
    const insights: any[] = [];
    
    // Analyze patterns
    const zonePatterns: Record<string, { count: number; sensations: string[] }> = {};
    const sensationPatterns: Record<string, { count: number; zones: string[] }> = {};
    
    maps.forEach(map => {
      map.zones.forEach(zone => {
        const zoneName = zone.area;
        if (!zonePatterns[zoneName]) {
          zonePatterns[zoneName] = { count: 0, sensations: [] };
        }
        zonePatterns[zoneName].count++;
        
        // Add sensation if not already present
        if (!zonePatterns[zoneName].sensations.includes(zone.sensation)) {
          zonePatterns[zoneName].sensations.push(zone.sensation);
        }
      });
      
      // Analyze sensations
      map.zones.forEach(zone => {
        const sensation = zone.sensation;
        if (!sensationPatterns[sensation]) {
          sensationPatterns[sensation] = { count: 0, zones: [] };
        }
        sensationPatterns[sensation].count++;
        
        // Add zone if not already present
        if (!sensationPatterns[sensation].zones.includes(zone.area)) {
          sensationPatterns[sensation].zones.push(zone.area);
        }
      });
    });
    
    // Generate insights based on patterns
    Object.entries(zonePatterns).forEach(([zone, data]) => {
      if (data.count >= 3) {
        insights.push({
          type: 'zone_pattern',
          insight: `Your ${zone} area is frequently active (${data.count} times)`,
          suggestion: `Consider ${zone}-focused exercises or stretches`,
          zone,
          count: data.count,
          sensations: data.sensations,
        });
      }
    });
    
    Object.entries(sensationPatterns).forEach(([sensation, data]) => {
      if (data.count >= 2) {
        insights.push({
          type: 'sensation_pattern',
          insight: `You often experience "${sensation}" sensations`,
          suggestion: `Try mindfulness techniques when you notice this feeling`,
          sensation,
          zones: data.zones,
          count: data.count,
        });
      }
    });
    
    // Time-based insights
    const recentMaps = maps.slice(-5);
    const recentZones = new Set<string>();
    recentMaps.forEach(map => {
      map.zones.forEach(zone => {
        recentZones.add(zone.area);
      });
    });
    
    if (recentZones.size > 0) {
      insights.push({
        type: 'recent_pattern',
        insight: `Recently active areas: ${Array.from(recentZones).join(', ')}`,
        suggestion: 'These areas might need attention or care',
        zones: Array.from(recentZones),
      });
    }
    
    return insights;
  };

  const filteredMaps = filterMapsByTimeframe(bodyMaps);

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#3399ff" />
          <Text style={styles.loadingText}>Loading body map history...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Body Map History</Text>
          <Text style={styles.subtitle}>
            Your body awareness journey over time
          </Text>
        </View>

        {/* Legend */}
        <Animatable.View animation="fadeInUp" delay={50} style={styles.legendContainer}>
          <Text style={styles.legendTitle}>How to Read Your Body Map</Text>
          <View style={styles.legendGrid}>
            <View style={styles.legendItem}>
              <View style={[styles.legendColor, { backgroundColor: '#FFB3BA' }]} />
              <Text style={styles.legendText}>Activated</Text>
              <Text style={styles.legendDescription}>Energy, alertness</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendColor, { backgroundColor: '#A8E6CF' }]} />
              <Text style={styles.legendText}>Heavy</Text>
              <Text style={styles.legendDescription}>Weight, pressure</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendColor, { backgroundColor: '#FFD93D' }]} />
              <Text style={styles.legendText}>Moving</Text>
              <Text style={styles.legendDescription}>Flow, change</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendColor, { backgroundColor: '#B8E0D2' }]} />
              <Text style={styles.legendText}>Quiet</Text>
              <Text style={styles.legendDescription}>Calm, stillness</Text>
            </View>
          </View>
          <Text style={styles.legendNote}>
            💡 Tap any area on the body map to see where you feel sensations
          </Text>
        </Animatable.View>

        {/* Timeframe Selector */}
        <View style={styles.timeframeContainer}>
          <TouchableOpacity
            style={[
              styles.timeframeButton,
              selectedTimeframe === 'week' && styles.timeframeButtonActive,
            ]}
            onPress={() => setSelectedTimeframe('week')}
          >
            <Text
              style={[
                styles.timeframeText,
                selectedTimeframe === 'week' && styles.timeframeTextActive,
              ]}
            >
              Week
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.timeframeButton,
              selectedTimeframe === 'month' && styles.timeframeButtonActive,
            ]}
            onPress={() => setSelectedTimeframe('month')}
          >
            <Text
              style={[
                styles.timeframeText,
                selectedTimeframe === 'month' && styles.timeframeTextActive,
              ]}
            >
              Month
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.timeframeButton,
              selectedTimeframe === 'all' && styles.timeframeButtonActive,
            ]}
            onPress={() => setSelectedTimeframe('all')}
          >
            <Text
              style={[
                styles.timeframeText,
                selectedTimeframe === 'all' && styles.timeframeTextActive,
              ]}
            >
              All Time
            </Text>
          </TouchableOpacity>
        </View>

        {/* Body Heat Map Summary */}
        {filteredMaps.length > 0 && (
          <Animatable.View animation="fadeInUp" delay={100} style={styles.section}>
            <Text style={styles.sectionTitle}>Your Body's Story</Text>
            <View style={styles.heatMapSummaryContainer}>
              <View style={styles.heatMapSummaryBody}>
                                 <BodySilhouette
                   zones={filteredMaps.reduce((acc: any[], map) => acc.concat(map.zones), [])}
                   size="large"
                   showHeatMap
                   intensity={1}
                 />
              </View>
              <Text style={styles.heatMapSummaryText}>
                Overall body patterns for {selectedTimeframe === 'week' ? 'this week' : 
                selectedTimeframe === 'month' ? 'this month' : 'all time'}
              </Text>
            </View>
          </Animatable.View>
        )}

        {/* Emotion-Body Correlation View */}
        {emotionCorrelations.length > 0 && (
          <Animatable.View animation="fadeInUp" delay={200} style={styles.section}>
            <Text style={styles.sectionTitle}>Emotion-Body Connections</Text>
            <Text style={styles.sectionSubtitle}>
              Where your emotions live in your body
            </Text>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              style={styles.emotionCorrelationScroll}
            >
              {emotionCorrelations.slice(0, 5).map((correlation, index) => (
                <EmotionBodyCorrelation
                  key={index}
                  emotion={correlation.emotion}
                  zones={[{ area: correlation.zone, sensation: 'activated' }]}
                  frequency={correlation.percentage}
                />
              ))}
            </ScrollView>
          </Animatable.View>
        )}

        {/* Timeline with Mini Bodies */}
        {filteredMaps.length > 0 && (
          <Animatable.View animation="fadeInUp" delay={300} style={styles.section}>
            <Text style={styles.sectionTitle}>Timeline</Text>
            <Text style={styles.sectionSubtitle}>
              Your body awareness journey over time
            </Text>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              style={styles.timelineScroll}
            >
              {filteredMaps.slice(0, 10).map((map, index) => (
                <MiniBodySilhouette
                  key={`${map.entryId}-${index}`}
                  zones={map.zones}
                  date={map.timestamp}
                  onPress={() => {
                    // Handle tap to show details
                    }}
                />
              ))}
            </ScrollView>
          </Animatable.View>
        )}

        {/* Stats Overview */}
        {stats && (
          <Animatable.View animation="fadeInUp" delay={400} style={styles.statsContainer}>
            <Text style={styles.statsTitle}>Overview</Text>
            <View style={styles.statsGrid}>
              <View style={styles.statCard}>
                <Text style={styles.statNumber}>{filteredMaps.length}</Text>
                <Text style={styles.statLabel}>Body Maps</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statNumber}>{stats.totalMaps}</Text>
                <Text style={styles.statLabel}>Total Maps</Text>
              </View>
            </View>
          </Animatable.View>
        )}

        {/* Most Common Zones */}
        {stats && stats.mostCommonZones.length > 0 && (
          <Animatable.View animation="fadeInUp" delay={200} style={styles.section}>
            <Text style={styles.sectionTitle}>Most Activated Areas</Text>
            <View style={styles.zonesContainer}>
              {stats.mostCommonZones.slice(0, 4).map((zone: any, index: number) => (
                <View key={zone.zone} style={styles.zoneItem}>
                  <View style={styles.zoneHeader}>
                    <Text style={styles.zoneEmoji}>
                      {getZoneEmoji(zone.zone)}
                    </Text>
                    <Text style={styles.zoneName}>
                      {zoneLabels[zone.zone as keyof typeof zoneLabels]}
                    </Text>
                  </View>
                  <Text style={styles.zoneCount}>{zone.count} times</Text>
                </View>
              ))}
            </View>
          </Animatable.View>
        )}

        {/* Most Common Sensations */}
        {stats && stats.mostCommonSensations.length > 0 && (
          <Animatable.View animation="fadeInUp" delay={300} style={styles.section}>
            <Text style={styles.sectionTitle}>Most Common Sensations</Text>
            <View style={styles.sensationsContainer}>
              {stats.mostCommonSensations.slice(0, 4).map((sensation: any, index: number) => (
                <View key={sensation.sensation} style={styles.sensationItem}>
                  <View style={styles.sensationHeader}>
                    <Text style={styles.sensationEmoji}>
                      {getSensationEmoji(sensation.sensation)}
                    </Text>
                    <Text style={styles.sensationName}>
                      {sensationLabels[sensation.sensation as keyof typeof sensationLabels]}
                    </Text>
                  </View>
                  <Text style={styles.sensationCount}>{sensation.count} times</Text>
                </View>
              ))}
            </View>
          </Animatable.View>
        )}

        {/* Timeline */}
        <Animatable.View animation="fadeInUp" delay={400} style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Body Maps</Text>
          {filteredMaps.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateEmoji}>🧘</Text>
              <Text style={styles.emptyStateTitle}>Begin Your Body Journey</Text>
              <Text style={styles.emptyStateText}>
                Start by tapping where you feel sensations during check-ins. 
                This gentle practice helps you connect with your body's wisdom.
              </Text>
              <View style={styles.guidanceContainer}>
                <Text style={styles.guidanceTitle}>💫 How to get started:</Text>
                <Text style={styles.guidanceText}>• Tap areas that feel activated, heavy, moving, or quiet</Text>
                <Text style={styles.guidanceText}>• Notice patterns in your shoulders, chest, or belly</Text>
                <Text style={styles.guidanceText}>• This is about awareness, not diagnosis</Text>
              </View>
            </View>
          ) : (
            <View style={styles.timelineContainer}>
              {filteredMaps.slice(0, 10).map((map, index) => (
                <Animatable.View
                  key={`${map.entryId}-${index}`}
                  animation="fadeInLeft"
                  delay={index * 100}
                  style={styles.timelineItem}
                >
                  <View style={styles.timelineHeader}>
                    <Text style={styles.timelineDate}>{formatDate(map.timestamp)}</Text>
                    <Text style={styles.timelineCount}>
                      {map.zones.length} area{map.zones.length !== 1 ? 's' : ''}
                    </Text>
                  </View>
                  <View style={styles.timelineZones}>
                    {map.zones.map((zone, zoneIndex) => (
                      <View key={zoneIndex} style={styles.timelineZone}>
                        <Text style={styles.timelineZoneEmoji}>
                          {getZoneEmoji(zone.area)}
                        </Text>
                        <Text style={styles.timelineZoneText}>
                          {zoneLabels[zone.area as keyof typeof zoneLabels]} - {sensationLabels[zone.sensation as keyof typeof sensationLabels]}
                        </Text>
                      </View>
                    ))}
                  </View>
                </Animatable.View>
              ))}
            </View>
          )}
        </Animatable.View>

        {/* Insights */}
        {filteredMaps.length > 0 && (
          <Animatable.View animation="fadeInUp" delay={500} style={styles.section}>
            <Text style={styles.sectionTitle}>Patterns & Insights</Text>
            <View style={styles.insightsContainer}>
              {stats?.mostCommonZones[0] && (
                <View style={styles.insightCard}>
                  <Text style={styles.insightEmoji}>🎯</Text>
                  <Text style={styles.insightText}>
                    You most often notice sensations in your{' '}
                    <Text style={styles.insightHighlight}>
                      {zoneLabels[stats.mostCommonZones[0].zone as keyof typeof zoneLabels]}
                    </Text>
                  </Text>
                </View>
              )}
              {stats?.mostCommonSensations[0] && (
                <View style={styles.insightCard}>
                  <Text style={styles.insightEmoji}>💭</Text>
                  <Text style={styles.insightText}>
                    Your most common sensation is{' '}
                    <Text style={styles.insightHighlight}>
                      {sensationLabels[stats.mostCommonSensations[0].sensation as keyof typeof sensationLabels]}
                    </Text>
                  </Text>
                </View>
              )}
            </View>
          </Animatable.View>
        )}

        {/* Emotion Correlations */}
        {emotionCorrelations.length > 0 && (
          <Animatable.View animation="fadeInUp" delay={600} style={styles.section}>
            <Text style={styles.sectionTitle}>Emotion → Body Correlations</Text>
            <View style={styles.correlationsContainer}>
              {emotionCorrelations.slice(0, 6).map((correlation, index) => (
                <View key={index} style={styles.correlationCard}>
                  <View style={styles.correlationHeader}>
                    <Text style={styles.correlationEmotion}>
                      {correlation.emotion.charAt(0).toUpperCase() + correlation.emotion.slice(1)}
                    </Text>
                    <Text style={styles.correlationArrow}>→</Text>
                    <Text style={styles.correlationZone}>
                      {zoneLabels[correlation.zone as keyof typeof zoneLabels]}
                    </Text>
                  </View>
                  <View style={styles.correlationBar}>
                    <View 
                      style={[
                        styles.correlationFill,
                        { width: `${correlation.percentage}%` }
                      ]} 
                    />
                  </View>
                  <Text style={styles.correlationPercentage}>
                    {correlation.percentage}% of the time
                  </Text>
                </View>
              ))}
            </View>
          </Animatable.View>
        )}

        {/* Intensity Heat Map */}
        {Object.keys(intensityHeatMap).length > 0 && (
          <Animatable.View animation="fadeInUp" delay={700} style={styles.section}>
            <Text style={styles.sectionTitle}>Intensity Heat Map</Text>
            <View style={styles.heatMapContainer}>
              {Object.entries(intensityHeatMap)
                .sort(([,a], [,b]) => (b as any).intensity - (a as any).intensity)
                .map(([zone, data]) => {
                  const heatMapData = data as { count: number; intensity: number; sensations: string[] };
                  return (
                    <View key={zone} style={styles.heatMapItem}>
                      <View style={styles.heatMapHeader}>
                        <Text style={styles.heatMapEmoji}>
                          {getZoneEmoji(zone)}
                        </Text>
                        <Text style={styles.heatMapZone}>
                          {zoneLabels[zone as keyof typeof zoneLabels]}
                        </Text>
                        <Text style={styles.heatMapCount}>
                          {heatMapData.count} times
                        </Text>
                      </View>
                      <View style={styles.heatMapBar}>
                        <View 
                          style={[
                            styles.heatMapFill,
                            { 
                              width: `${heatMapData.intensity}%`,
                              backgroundColor: heatMapData.intensity > 70 ? '#e74c3c' : 
                                             heatMapData.intensity > 40 ? '#f39c12' : '#2ecc71'
                            }
                          ]} 
                        />
                      </View>
                      {heatMapData.sensations.length > 0 && (
                        <Text style={styles.heatMapSensations}>
                          Sensations: {heatMapData.sensations.join(', ')}
                        </Text>
                      )}
                    </View>
                  );
                })}
            </View>
          </Animatable.View>
        )}

        {/* Actionable Insights */}
        {actionableInsights.length > 0 && (
          <Animatable.View animation="fadeInUp" delay={800} style={styles.section}>
            <Text style={styles.sectionTitle}>Actionable Insights</Text>
            <View style={styles.actionableContainer}>
              {actionableInsights.slice(0, 5).map((insight, index) => (
                <View key={index} style={styles.actionableCard}>
                  <View style={styles.actionableHeader}>
                    <Text style={styles.actionableIcon}>
                      {insight.type === 'zone_pattern' ? '🎯' : 
                       insight.type === 'sensation_pattern' ? '💭' : '⏰'}
                    </Text>
                    <Text style={styles.actionableTitle}>
                      {insight.type === 'zone_pattern' ? 'Zone Pattern' : 
                       insight.type === 'sensation_pattern' ? 'Sensation Pattern' : 'Recent Activity'}
                    </Text>
                  </View>
                  <Text style={styles.actionableInsight}>
                    {insight.insight}
                  </Text>
                  <Text style={styles.actionableSuggestion}>
                    💡 {insight.suggestion}
                  </Text>
                </View>
              ))}
            </View>
          </Animatable.View>
        )}

        {/* Enhanced Body Map Insights */}
        {bodyMapInsights && filteredMaps.length > 0 && (
          <Animatable.View animation="fadeInUp" delay={900} style={styles.section}>
            <Text style={styles.sectionTitle}>Your Body's Wisdom</Text>
            
            {/* Body Awareness Score */}
            <View style={styles.awarenessScoreContainer}>
              <Text style={styles.awarenessScoreTitle}>Body Awareness Score</Text>
              <View style={styles.awarenessScoreDisplay}>
                <Text style={styles.awarenessScoreNumber}>
                  {bodyMapInsights.awarenessScore.overall}/10
                </Text>
                <Text style={styles.awarenessScoreDescription}>
                  {bodyMapInsights.awarenessScore.description}
                </Text>
              </View>
              <View style={styles.awarenessEvidence}>
                {bodyMapInsights.awarenessScore.evidence.map((evidence, index) => (
                  <Text key={index} style={styles.awarenessEvidenceText}>• {evidence}</Text>
                ))}
              </View>
            </View>

            {/* Pattern Analysis */}
            {bodyMapInsights.patternAnalysis.length > 0 && (
              <View style={styles.patternAnalysisContainer}>
                <Text style={styles.patternAnalysisTitle}>Pattern Analysis</Text>
                {bodyMapInsights.patternAnalysis.slice(0, 3).map((pattern, index) => (
                  <View key={index} style={styles.patternCard}>
                    <View style={styles.patternHeader}>
                      <Text style={styles.patternZone}>{pattern.zone}</Text>
                      <Text style={styles.patternFrequency}>{pattern.frequency.toFixed(0)}%</Text>
                    </View>
                    <Text style={styles.patternDescription}>{pattern.patternDescription}</Text>
                    <Text style={styles.patternEmotional}>{pattern.emotionalConnection}</Text>
                    <Text style={styles.patternActionable}>{pattern.actionableInsight}</Text>
                  </View>
                ))}
              </View>
            )}

            {/* Evolution Stories */}
            {bodyMapInsights.evolutionStories.length > 0 && (
              <View style={styles.evolutionContainer}>
                <Text style={styles.evolutionTitle}>Your Body's Evolution</Text>
                {bodyMapInsights.evolutionStories.slice(0, 2).map((evolution, index) => (
                  <View key={index} style={styles.evolutionCard}>
                    <Text style={styles.evolutionZone}>{evolution.zone}</Text>
                    <Text style={styles.evolutionStory}>{evolution.evolutionStory}</Text>
                    {evolution.breakthroughMoments.length > 0 && (
                      <View style={styles.breakthroughContainer}>
                        <Text style={styles.breakthroughTitle}>Breakthrough Moments:</Text>
                        {evolution.breakthroughMoments.map((moment, momentIndex) => (
                          <Text key={momentIndex} style={styles.breakthroughText}>• {moment}</Text>
                        ))}
                      </View>
                    )}
                  </View>
                ))}
              </View>
            )}

            {/* Actionable Guidance */}
            {bodyMapInsights.actionableGuidance.length > 0 && (
              <View style={styles.guidanceContainer}>
                <Text style={styles.guidanceTitle}>💡 Personalized Guidance</Text>
                {bodyMapInsights.actionableGuidance.map((guidance, index) => (
                  <Text key={index} style={styles.guidanceText}>• {guidance}</Text>
                ))}
              </View>
            )}
          </Animatable.View>
        )}

        {/* Main Empty State */}
        {filteredMaps.length === 0 && (
          <Animatable.View animation="fadeInUp" delay={100} style={styles.section}>
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateEmoji}>🧘</Text>
              <Text style={styles.emptyStateTitle}>Welcome to Body Awareness</Text>
              <Text style={styles.emptyStateText}>
                This gentle practice helps you connect with your body's wisdom. 
                Start by noticing where you feel sensations during check-ins.
              </Text>
              <View style={styles.guidanceContainer}>
                <Text style={styles.guidanceTitle}>💫 How to begin:</Text>
                <Text style={styles.guidanceText}>• Tap areas that feel activated, heavy, moving, or quiet</Text>
                <Text style={styles.guidanceText}>• Notice patterns in your shoulders, chest, or belly</Text>
                <Text style={styles.guidanceText}>• This is about awareness, not diagnosis</Text>
                <Text style={styles.guidanceText}>• Be gentle with yourself - there's no right or wrong</Text>
              </View>
              <View style={styles.exampleContainer}>
                <Text style={styles.exampleTitle}>🌸 Example:</Text>
                <Text style={styles.exampleText}>
                  "I notice tension in my shoulders when stressed, 
                  and warmth in my chest when I feel grateful"
                </Text>
              </View>
              
              <View style={styles.legendContainer}>
                <Text style={styles.legendTitle}>Understanding Body Sensations</Text>
                <View style={styles.legendGrid}>
                  <View style={styles.legendItem}>
                    <View style={[styles.legendColor, { backgroundColor: '#FFB3BA' }]} />
                    <Text style={styles.legendText}>Activated</Text>
                    <Text style={styles.legendDescription}>Energy, alertness</Text>
                  </View>
                  <View style={styles.legendItem}>
                    <View style={[styles.legendColor, { backgroundColor: '#A8E6CF' }]} />
                    <Text style={styles.legendText}>Heavy</Text>
                    <Text style={styles.legendDescription}>Weight, pressure</Text>
                  </View>
                  <View style={styles.legendItem}>
                    <View style={[styles.legendColor, { backgroundColor: '#FFD93D' }]} />
                    <Text style={styles.legendText}>Moving</Text>
                    <Text style={styles.legendDescription}>Flow, change</Text>
                  </View>
                  <View style={styles.legendItem}>
                    <View style={[styles.legendColor, { backgroundColor: '#B8E0D2' }]} />
                    <Text style={styles.legendText}>Quiet</Text>
                    <Text style={styles.legendDescription}>Calm, stillness</Text>
                  </View>
                </View>
              </View>
            </View>
          </Animatable.View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  header: {
    padding: 24,
    paddingBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#333',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  timeframeContainer: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  timeframeButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginHorizontal: 4,
    borderRadius: 12,
    backgroundColor: '#f5f5f5',
    alignItems: 'center',
  },
  timeframeButtonActive: {
    backgroundColor: '#3399ff',
  },
  timeframeText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  timeframeTextActive: {
    color: '#fff',
  },
  statsContainer: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  statsTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: '#3399ff',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
  },
  section: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  zonesContainer: {
    gap: 12,
  },
  zoneItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 12,
  },
  zoneHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  zoneEmoji: {
    fontSize: 20,
    marginRight: 12,
  },
  zoneName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  zoneCount: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  sensationsContainer: {
    gap: 12,
  },
  sensationItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 12,
  },
  sensationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sensationEmoji: {
    fontSize: 20,
    marginRight: 12,
  },
  sensationName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  sensationCount: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyStateEmoji: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
  timelineContainer: {
    gap: 16,
  },
  timelineItem: {
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 12,
  },
  timelineHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  timelineDate: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  timelineCount: {
    fontSize: 12,
    color: '#666',
    backgroundColor: '#e9ecef',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  timelineZones: {
    gap: 8,
  },
  timelineZone: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timelineZoneEmoji: {
    fontSize: 16,
    marginRight: 8,
  },
  timelineZoneText: {
    fontSize: 14,
    color: '#666',
  },
  insightsContainer: {
    gap: 12,
  },
  insightCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#f0f8ff',
    padding: 16,
    borderRadius: 12,
  },
  insightEmoji: {
    fontSize: 20,
    marginRight: 12,
    marginTop: 2,
  },
  insightText: {
    flex: 1,
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  insightHighlight: {
    fontWeight: '600',
    color: '#3399ff',
  },
  
  // Enhanced analytics styles
  correlationsContainer: {
    gap: 12,
  },
  correlationCard: {
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 12,
  },
  correlationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  correlationEmotion: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  correlationArrow: {
    fontSize: 16,
    color: '#666',
    marginHorizontal: 8,
  },
  correlationZone: {
    fontSize: 16,
    fontWeight: '600',
    color: '#3399ff',
  },
  correlationBar: {
    height: 6,
    backgroundColor: '#e0e0e0',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 4,
  },
  correlationFill: {
    height: '100%',
    backgroundColor: '#3399ff',
    borderRadius: 3,
  },
  correlationPercentage: {
    fontSize: 12,
    color: '#666',
  },
  heatMapContainer: {
    gap: 12,
  },
  heatMapItem: {
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 12,
  },
  heatMapHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  heatMapEmoji: {
    fontSize: 20,
    marginRight: 8,
  },
  heatMapZone: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  heatMapCount: {
    fontSize: 14,
    color: '#666',
  },
  heatMapBar: {
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 4,
  },
  heatMapFill: {
    height: '100%',
    borderRadius: 4,
  },
  heatMapSensations: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
  },
  actionableContainer: {
    gap: 12,
  },
  actionableCard: {
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 12,
  },
  actionableHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  actionableIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  actionableTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    textTransform: 'uppercase',
  },
  actionableInsight: {
    fontSize: 16,
    color: '#333',
    marginBottom: 8,
    lineHeight: 22,
  },
  actionableSuggestion: {
    fontSize: 14,
    color: '#3399ff',
    fontWeight: '500',
  },
  
  // Body silhouette styles
  bodySilhouette: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bodyOutline: {
    borderWidth: 2,
    borderColor: '#e0e0e0',
    borderRadius: 50,
    backgroundColor: '#f8f9fa',
  },
  zoneOverlay: {
    position: 'absolute',
    borderRadius: 8,
  },
  miniBodyContainer: {
    alignItems: 'center',
    marginHorizontal: 8,
    marginVertical: 4,
  },
  miniBodyDate: {
    fontSize: 10,
    color: '#666',
    marginTop: 4,
    textAlign: 'center',
  },
  emotionCorrelationItem: {
    alignItems: 'center',
    marginHorizontal: 8,
    marginVertical: 8,
  },
  emotionEmoji: {
    fontSize: 24,
    marginBottom: 4,
  },
  emotionLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
    textAlign: 'center',
  },
  correlationText: {
    fontSize: 10,
    color: '#999',
    textAlign: 'center',
    marginTop: 4,
  },
  
  // New visual component styles
  heatMapSummaryContainer: {
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#f8f9fa',
    borderRadius: 16,
    marginBottom: 16,
  },
  heatMapSummaryBody: {
    marginBottom: 16,
  },
  heatMapSummaryText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
    textAlign: 'center',
  },
  emotionCorrelationScroll: {
    paddingHorizontal: 16,
  },
  timelineScroll: {
    paddingHorizontal: 16,
  },
  
  // Guidance styles
  guidanceContainer: {
    marginTop: 16,
    padding: 16,
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#FFB3BA',
  },
  guidanceTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  guidanceText: {
    fontSize: 13,
    color: '#666',
    lineHeight: 18,
    marginBottom: 4,
  },
  
  // Example styles
  exampleContainer: {
    marginTop: 16,
    padding: 16,
    backgroundColor: '#f0f8ff',
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#A8E6CF',
  },
  exampleTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  exampleText: {
    fontSize: 13,
    color: '#666',
    lineHeight: 18,
    fontStyle: 'italic',
  },
  
  // Legend styles
  legendContainer: {
    marginHorizontal: 24,
    marginBottom: 20,
    padding: 16,
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#3399ff',
  },
  legendTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
    textAlign: 'center',
  },
  legendGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  legendItem: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    paddingVertical: 4,
  },
  legendColor: {
    width: 16,
    height: 16,
    borderRadius: 8,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  legendText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginRight: 4,
  },
  legendDescription: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
  },
  legendNote: {
    fontSize: 13,
    color: '#3399ff',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  
  // Enhanced insights styles
  awarenessScoreContainer: {
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  awarenessScoreTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  awarenessScoreDisplay: {
    alignItems: 'center',
    marginBottom: 12,
  },
  awarenessScoreNumber: {
    fontSize: 32,
    fontWeight: '700',
    color: '#3399ff',
    marginBottom: 4,
  },
  awarenessScoreDescription: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  awarenessEvidence: {
    marginTop: 8,
  },
  awarenessEvidenceText: {
    fontSize: 13,
    color: '#666',
    marginBottom: 2,
  },
  patternAnalysisContainer: {
    marginBottom: 16,
  },
  patternAnalysisTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  patternCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#FFB3BA',
  },
  patternHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  patternZone: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  patternFrequency: {
    fontSize: 14,
    fontWeight: '600',
    color: '#3399ff',
  },
  patternDescription: {
    fontSize: 14,
    color: '#333',
    marginBottom: 6,
  },
  patternEmotional: {
    fontSize: 13,
    color: '#666',
    fontStyle: 'italic',
    marginBottom: 6,
  },
  patternActionable: {
    fontSize: 13,
    color: '#4CAF50',
    fontWeight: '500',
  },
  evolutionContainer: {
    marginBottom: 16,
  },
  evolutionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  evolutionCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#A8E6CF',
  },
  evolutionZone: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 6,
  },
  evolutionStory: {
    fontSize: 14,
    color: '#333',
    marginBottom: 8,
  },
  breakthroughContainer: {
    marginTop: 8,
  },
  breakthroughTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
    marginBottom: 4,
  },
  breakthroughText: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
  },
}); 