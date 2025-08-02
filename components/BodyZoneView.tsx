import React from 'react';
import { View, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import Svg, { Path, G, Defs, RadialGradient, Stop, Circle, Rect } from 'react-native-svg';
import * as Animatable from 'react-native-animatable';

interface BodyZone {
  area: 'head' | 'neck' | 'shoulders' | 'chest' | 'stomach' | 'back' | 'leftArm' | 'rightArm' | 'leftLeg' | 'rightLeg';
  sensation: 'activated' | 'heavy' | 'moving' | 'quiet';
}

interface BodyZoneViewProps {
  selectedZones: BodyZone[];
  onZonePress: (zone: 'head' | 'neck' | 'shoulders' | 'chest' | 'stomach' | 'back' | 'leftArm' | 'rightArm' | 'leftLeg' | 'rightLeg') => void;
}

const { width } = Dimensions.get('window');
const centerX = width * 0.5;
const scale = 2.5;

// Complete human silhouette with clear, tappable segments - MORE HUMAN-LIKE
const bodySegments = {
  head: {
    path: `M${centerX - 12 * scale},${8 * scale} A${12 * scale} ${12 * scale} 0 0 1 ${centerX + 12 * scale} ${8 * scale} A${12 * scale} ${12 * scale} 0 0 1 ${centerX - 12 * scale} ${8 * scale} Z`,
    label: 'Head',
    centerX: centerX,
    centerY: 8 * scale,
    baseColor: '#2196F3', // Strong blue
  },
  neck: {
    path: `M${centerX - 8 * scale},${20 * scale} Q${centerX - 6 * scale},${22 * scale} ${centerX - 4 * scale},${25 * scale} L${centerX + 4 * scale},${25 * scale} Q${centerX + 6 * scale},${22 * scale} ${centerX + 8 * scale},${20 * scale} L${centerX + 6 * scale},${30 * scale} Q${centerX + 4 * scale},${32 * scale} ${centerX + 2 * scale},${35 * scale} L${centerX - 2 * scale},${35 * scale} Q${centerX - 4 * scale},${32 * scale} ${centerX - 6 * scale},${30 * scale} Z`,
    label: 'Neck',
    centerX: centerX,
    centerY: 27 * scale,
    baseColor: '#9C27B0', // Purple
  },
  shoulders: {
    path: `M${centerX - 20 * scale},${25 * scale} Q${centerX - 18 * scale},${27 * scale} ${centerX - 15 * scale},${30 * scale} L${centerX - 12 * scale},${32 * scale} Q${centerX - 10 * scale},${34 * scale} ${centerX - 8 * scale},${36 * scale} L${centerX + 8 * scale},${36 * scale} Q${centerX + 10 * scale},${34 * scale} ${centerX + 12 * scale},${32 * scale} L${centerX + 15 * scale},${30 * scale} Q${centerX + 18 * scale},${27 * scale} ${centerX + 20 * scale},${25 * scale} L${centerX + 18 * scale},${38 * scale} Q${centerX + 16 * scale},${40 * scale} ${centerX + 14 * scale},${42 * scale} L${centerX + 12 * scale},${44 * scale} Q${centerX + 10 * scale},${46 * scale} ${centerX + 8 * scale},${48 * scale} L${centerX - 8 * scale},${48 * scale} Q${centerX - 10 * scale},${46 * scale} ${centerX - 12 * scale},${44 * scale} L${centerX - 14 * scale},${42 * scale} Q${centerX - 16 * scale},${40 * scale} ${centerX - 18 * scale},${38 * scale} Z`,
    label: 'Shoulders',
    centerX: centerX,
    centerY: 36 * scale,
    baseColor: '#673AB7', // Deep purple
  },
  chest: {
    path: `M${centerX - 12 * scale},${42 * scale} Q${centerX - 10 * scale},${44 * scale} ${centerX - 8 * scale},${46 * scale} L${centerX - 6 * scale},${48 * scale} Q${centerX - 4 * scale},${50 * scale} ${centerX - 2 * scale},${52 * scale} L${centerX + 2 * scale},${52 * scale} Q${centerX + 4 * scale},${50 * scale} ${centerX + 6 * scale},${48 * scale} L${centerX + 8 * scale},${46 * scale} Q${centerX + 10 * scale},${44 * scale} ${centerX + 12 * scale},${42 * scale} L${centerX + 10 * scale},${58 * scale} Q${centerX + 8 * scale},${60 * scale} ${centerX + 6 * scale},${62 * scale} L${centerX + 4 * scale},${64 * scale} Q${centerX + 2 * scale},${66 * scale} ${centerX},${68 * scale} L${centerX - 2 * scale},${66 * scale} Q${centerX - 4 * scale},${64 * scale} ${centerX - 6 * scale},${62 * scale} L${centerX - 8 * scale},${60 * scale} Q${centerX - 10 * scale},${58 * scale} ${centerX - 12 * scale},${42 * scale} Z`,
    label: 'Chest',
    centerX: centerX,
    centerY: 55 * scale,
    baseColor: '#FF9800', // Warm orange
  },
  stomach: {
    path: `M${centerX - 10 * scale},${62 * scale} Q${centerX - 8 * scale},${64 * scale} ${centerX - 6 * scale},${66 * scale} L${centerX - 4 * scale},${68 * scale} Q${centerX - 2 * scale},${70 * scale} ${centerX},${72 * scale} L${centerX + 2 * scale},${70 * scale} Q${centerX + 4 * scale},${68 * scale} ${centerX + 6 * scale},${66 * scale} L${centerX + 8 * scale},${64 * scale} Q${centerX + 10 * scale},${62 * scale} ${centerX + 10 * scale},${62 * scale} L${centerX + 8 * scale},${78 * scale} Q${centerX + 6 * scale},${80 * scale} ${centerX + 4 * scale},${82 * scale} L${centerX + 2 * scale},${84 * scale} Q${centerX},${86 * scale} ${centerX},${88 * scale} L${centerX - 2 * scale},${84 * scale} Q${centerX - 4 * scale},${82 * scale} ${centerX - 6 * scale},${80 * scale} L${centerX - 8 * scale},${78 * scale} Q${centerX - 10 * scale},${76 * scale} ${centerX - 10 * scale},${62 * scale} Z`,
    label: 'Stomach',
    centerX: centerX,
    centerY: 75 * scale,
    baseColor: '#FFEB3B', // Yellow
  },
  back: {
    path: `M${centerX - 12 * scale},${42 * scale} Q${centerX - 10 * scale},${44 * scale} ${centerX - 8 * scale},${46 * scale} L${centerX - 6 * scale},${48 * scale} Q${centerX - 4 * scale},${50 * scale} ${centerX - 2 * scale},${52 * scale} L${centerX + 2 * scale},${52 * scale} Q${centerX + 4 * scale},${50 * scale} ${centerX + 6 * scale},${48 * scale} L${centerX + 8 * scale},${46 * scale} Q${centerX + 10 * scale},${44 * scale} ${centerX + 12 * scale},${42 * scale} L${centerX + 10 * scale},${58 * scale} Q${centerX + 8 * scale},${60 * scale} ${centerX + 6 * scale},${62 * scale} L${centerX + 4 * scale},${64 * scale} Q${centerX + 2 * scale},${66 * scale} ${centerX},${68 * scale} L${centerX - 2 * scale},${66 * scale} Q${centerX - 4 * scale},${64 * scale} ${centerX - 6 * scale},${62 * scale} L${centerX - 8 * scale},${60 * scale} Q${centerX - 10 * scale},${58 * scale} ${centerX - 12 * scale},${42 * scale} Z M${centerX - 10 * scale},${62 * scale} Q${centerX - 8 * scale},${64 * scale} ${centerX - 6 * scale},${66 * scale} L${centerX - 4 * scale},${68 * scale} Q${centerX - 2 * scale},${70 * scale} ${centerX},${72 * scale} L${centerX + 2 * scale},${70 * scale} Q${centerX + 4 * scale},${68 * scale} ${centerX + 6 * scale},${66 * scale} L${centerX + 8 * scale},${64 * scale} Q${centerX + 10 * scale},${62 * scale} ${centerX + 10 * scale},${62 * scale} L${centerX + 8 * scale},${78 * scale} Q${centerX + 6 * scale},${80 * scale} ${centerX + 4 * scale},${82 * scale} L${centerX + 2 * scale},${84 * scale} Q${centerX},${86 * scale} ${centerX},${88 * scale} L${centerX - 2 * scale},${84 * scale} Q${centerX - 4 * scale},${82 * scale} ${centerX - 6 * scale},${80 * scale} L${centerX - 8 * scale},${78 * scale} Q${centerX - 10 * scale},${76 * scale} ${centerX - 10 * scale},${62 * scale} Z`,
    label: 'Back',
    centerX: centerX,
    centerY: 55 * scale,
    baseColor: '#4CAF50', // Green
  },
  leftArm: {
    path: `M${centerX - 20 * scale},${25 * scale} Q${centerX - 22 * scale},${27 * scale} ${centerX - 24 * scale},${30 * scale} L${centerX - 26 * scale},${35 * scale} Q${centerX - 28 * scale},${40 * scale} ${centerX - 30 * scale},${45 * scale} L${centerX - 32 * scale},${50 * scale} Q${centerX - 34 * scale},${55 * scale} ${centerX - 36 * scale},${60 * scale} L${centerX - 38 * scale},${65 * scale} Q${centerX - 40 * scale},${70 * scale} ${centerX - 42 * scale},${75 * scale} L${centerX - 44 * scale},${80 * scale} Q${centerX - 46 * scale},${85 * scale} ${centerX - 48 * scale},${90 * scale} L${centerX - 46 * scale},${85 * scale} Q${centerX - 44 * scale},${80 * scale} ${centerX - 42 * scale},${75 * scale} L${centerX - 40 * scale},${70 * scale} Q${centerX - 38 * scale},${65 * scale} ${centerX - 36 * scale},${60 * scale} L${centerX - 34 * scale},${55 * scale} Q${centerX - 32 * scale},${50 * scale} ${centerX - 30 * scale},${45 * scale} L${centerX - 28 * scale},${40 * scale} Q${centerX - 26 * scale},${35 * scale} ${centerX - 24 * scale},${30 * scale} L${centerX - 22 * scale},${27 * scale} Q${centerX - 20 * scale},${25 * scale} ${centerX - 20 * scale},${25 * scale} Z`,
    label: 'Left Arm',
    centerX: centerX - 30 * scale,
    centerY: 55 * scale,
    baseColor: '#F44336', // Red
  },
  rightArm: {
    path: `M${centerX + 20 * scale},${25 * scale} Q${centerX + 22 * scale},${27 * scale} ${centerX + 24 * scale},${30 * scale} L${centerX + 26 * scale},${35 * scale} Q${centerX + 28 * scale},${40 * scale} ${centerX + 30 * scale},${45 * scale} L${centerX + 32 * scale},${50 * scale} Q${centerX + 34 * scale},${55 * scale} ${centerX + 36 * scale},${60 * scale} L${centerX + 38 * scale},${65 * scale} Q${centerX + 40 * scale},${70 * scale} ${centerX + 42 * scale},${75 * scale} L${centerX + 44 * scale},${80 * scale} Q${centerX + 46 * scale},${85 * scale} ${centerX + 48 * scale},${90 * scale} L${centerX + 46 * scale},${85 * scale} Q${centerX + 44 * scale},${80 * scale} ${centerX + 42 * scale},${75 * scale} L${centerX + 40 * scale},${70 * scale} Q${centerX + 38 * scale},${65 * scale} ${centerX + 36 * scale},${60 * scale} L${centerX + 34 * scale},${55 * scale} Q${centerX + 32 * scale},${50 * scale} ${centerX + 30 * scale},${45 * scale} L${centerX + 28 * scale},${40 * scale} Q${centerX + 26 * scale},${35 * scale} ${centerX + 24 * scale},${30 * scale} L${centerX + 22 * scale},${27 * scale} Q${centerX + 20 * scale},${25 * scale} ${centerX + 20 * scale},${25 * scale} Z`,
    label: 'Right Arm',
    centerX: centerX + 30 * scale,
    centerY: 55 * scale,
    baseColor: '#F44336', // Red
  },
  leftLeg: {
    path: `M${centerX - 8 * scale},${82 * scale} Q${centerX - 10 * scale},${84 * scale} ${centerX - 12 * scale},${86 * scale} L${centerX - 14 * scale},${90 * scale} Q${centerX - 16 * scale},${94 * scale} ${centerX - 18 * scale},${98 * scale} L${centerX - 20 * scale},${102 * scale} Q${centerX - 22 * scale},${106 * scale} ${centerX - 24 * scale},${110 * scale} L${centerX - 26 * scale},${114 * scale} Q${centerX - 28 * scale},${118 * scale} ${centerX - 30 * scale},${122 * scale} L${centerX - 32 * scale},${126 * scale} Q${centerX - 34 * scale},${130 * scale} ${centerX - 36 * scale},${134 * scale} L${centerX - 38 * scale},${138 * scale} Q${centerX - 40 * scale},${142 * scale} ${centerX - 42 * scale},${146 * scale} L${centerX - 40 * scale},${142 * scale} Q${centerX - 38 * scale},${138 * scale} ${centerX - 36 * scale},${134 * scale} L${centerX - 34 * scale},${130 * scale} Q${centerX - 32 * scale},${126 * scale} ${centerX - 30 * scale},${122 * scale} L${centerX - 28 * scale},${118 * scale} Q${centerX - 26 * scale},${114 * scale} ${centerX - 24 * scale},${110 * scale} L${centerX - 22 * scale},${106 * scale} Q${centerX - 20 * scale},${102 * scale} ${centerX - 18 * scale},${98 * scale} L${centerX - 16 * scale},${94 * scale} Q${centerX - 14 * scale},${90 * scale} ${centerX - 12 * scale},${86 * scale} L${centerX - 10 * scale},${84 * scale} Q${centerX - 8 * scale},${82 * scale} ${centerX - 8 * scale},${82 * scale} Z`,
    label: 'Left Leg',
    centerX: centerX - 20 * scale,
    centerY: 114 * scale,
    baseColor: '#009688', // Teal
  },
  rightLeg: {
    path: `M${centerX + 8 * scale},${82 * scale} Q${centerX + 10 * scale},${84 * scale} ${centerX + 12 * scale},${86 * scale} L${centerX + 14 * scale},${90 * scale} Q${centerX + 16 * scale},${94 * scale} ${centerX + 18 * scale},${98 * scale} L${centerX + 20 * scale},${102 * scale} Q${centerX + 22 * scale},${106 * scale} ${centerX + 24 * scale},${110 * scale} L${centerX + 26 * scale},${114 * scale} Q${centerX + 28 * scale},${118 * scale} ${centerX + 30 * scale},${122 * scale} L${centerX + 32 * scale},${126 * scale} Q${centerX + 34 * scale},${130 * scale} ${centerX + 36 * scale},${134 * scale} L${centerX + 38 * scale},${138 * scale} Q${centerX + 40 * scale},${142 * scale} ${centerX + 42 * scale},${146 * scale} L${centerX + 40 * scale},${142 * scale} Q${centerX + 38 * scale},${138 * scale} ${centerX + 36 * scale},${134 * scale} L${centerX + 34 * scale},${130 * scale} Q${centerX + 32 * scale},${126 * scale} ${centerX + 30 * scale},${122 * scale} L${centerX + 28 * scale},${118 * scale} Q${centerX + 26 * scale},${114 * scale} ${centerX + 24 * scale},${110 * scale} L${centerX + 22 * scale},${106 * scale} Q${centerX + 20 * scale},${102 * scale} ${centerX + 18 * scale},${98 * scale} L${centerX + 16 * scale},${94 * scale} Q${centerX + 14 * scale},${90 * scale} ${centerX + 12 * scale},${86 * scale} L${centerX + 10 * scale},${84 * scale} Q${centerX + 8 * scale},${82 * scale} ${centerX + 8 * scale},${82 * scale} Z`,
    label: 'Right Leg',
    centerX: centerX + 20 * scale,
    centerY: 114 * scale,
    baseColor: '#009688', // Teal
  },
};

const sensationColors = {
  activated: '#FF6B6B', // Bright red
  heavy: '#4ECDC4',     // Bright teal
  moving: '#45B7D1',    // Bright blue
  quiet: '#96CEB4',     // Soft green
};

const BodyZoneView: React.FC<BodyZoneViewProps> = ({
  selectedZones,
  onZonePress,
}) => {
  const getZoneColor = (zoneKey: string) => {
    const selectedZone = selectedZones.find(z => z.area === zoneKey);
    if (selectedZone) {
      return sensationColors[selectedZone.sensation];
    }
    return bodySegments[zoneKey as keyof typeof bodySegments]?.baseColor || '#e0e0e0';
  };

  const getZoneOpacity = (zoneKey: string) => {
    const selectedZone = selectedZones.find(z => z.area === zoneKey);
    return selectedZone ? 1.0 : 0.6;
  };

  const isZoneSelected = (zoneKey: string) => {
    return selectedZones.some(z => z.area === zoneKey);
  };

  return (
    <View style={styles.container}>
      <Svg width={width} height={400}>
        <Defs>
          {/* Glow effect for selected zones */}
          <RadialGradient id="glow" cx="50%" cy="50%" rx="50%" ry="50%">
            <Stop offset="0%" stopColor="#fff" stopOpacity={0.8} />
            <Stop offset="100%" stopColor="#fff" stopOpacity={0} />
          </RadialGradient>
        </Defs>

        {/* Body segments - each is a tappable area */}
        {Object.entries(bodySegments).map(([zoneKey, segment]) => {
          const isSelected = isZoneSelected(zoneKey);
          
          return (
            <Path
              key={zoneKey}
              d={segment.path}
              fill={getZoneColor(zoneKey)}
              opacity={getZoneOpacity(zoneKey)}
              stroke={isSelected ? '#fff' : '#333'}
              strokeWidth={isSelected ? 3 : 1}
            />
          );
        })}

        {/* Body outline for clear boundaries - CURVED HUMAN SHAPE */}
        <Path
          d={`
            M${centerX - 12 * scale},${8 * scale} A${12 * scale} ${12 * scale} 0 0 1 ${centerX + 12 * scale} ${8 * scale} A${12 * scale} ${12 * scale} 0 0 1 ${centerX - 12 * scale} ${8 * scale} Z
            M${centerX - 8 * scale},${20 * scale} Q${centerX - 6 * scale},${22 * scale} ${centerX - 4 * scale},${25 * scale} L${centerX + 4 * scale},${25 * scale} Q${centerX + 6 * scale},${22 * scale} ${centerX + 8 * scale},${20 * scale} L${centerX + 6 * scale},${30 * scale} Q${centerX + 4 * scale},${32 * scale} ${centerX + 2 * scale},${35 * scale} L${centerX - 2 * scale},${35 * scale} Q${centerX - 4 * scale},${32 * scale} ${centerX - 6 * scale},${30 * scale} Z
            M${centerX - 20 * scale},${25 * scale} Q${centerX - 18 * scale},${27 * scale} ${centerX - 15 * scale},${30 * scale} L${centerX - 12 * scale},${32 * scale} Q${centerX - 10 * scale},${34 * scale} ${centerX - 8 * scale},${36 * scale} L${centerX + 8 * scale},${36 * scale} Q${centerX + 10 * scale},${34 * scale} ${centerX + 12 * scale},${32 * scale} L${centerX + 15 * scale},${30 * scale} Q${centerX + 18 * scale},${27 * scale} ${centerX + 20 * scale},${25 * scale} L${centerX + 18 * scale},${38 * scale} Q${centerX + 16 * scale},${40 * scale} ${centerX + 14 * scale},${42 * scale} L${centerX + 12 * scale},${44 * scale} Q${centerX + 10 * scale},${46 * scale} ${centerX + 8 * scale},${48 * scale} L${centerX - 8 * scale},${48 * scale} Q${centerX - 10 * scale},${46 * scale} ${centerX - 12 * scale},${44 * scale} L${centerX - 14 * scale},${42 * scale} Q${centerX - 16 * scale},${40 * scale} ${centerX - 18 * scale},${38 * scale} Z
            M${centerX - 12 * scale},${42 * scale} Q${centerX - 10 * scale},${44 * scale} ${centerX - 8 * scale},${46 * scale} L${centerX - 6 * scale},${48 * scale} Q${centerX - 4 * scale},${50 * scale} ${centerX - 2 * scale},${52 * scale} L${centerX + 2 * scale},${52 * scale} Q${centerX + 4 * scale},${50 * scale} ${centerX + 6 * scale},${48 * scale} L${centerX + 8 * scale},${46 * scale} Q${centerX + 10 * scale},${44 * scale} ${centerX + 12 * scale},${42 * scale} L${centerX + 10 * scale},${58 * scale} Q${centerX + 8 * scale},${60 * scale} ${centerX + 6 * scale},${62 * scale} L${centerX + 4 * scale},${64 * scale} Q${centerX + 2 * scale},${66 * scale} ${centerX},${68 * scale} L${centerX - 2 * scale},${66 * scale} Q${centerX - 4 * scale},${64 * scale} ${centerX - 6 * scale},${62 * scale} L${centerX - 8 * scale},${60 * scale} Q${centerX - 10 * scale},${58 * scale} ${centerX - 12 * scale},${42 * scale} Z
            M${centerX - 10 * scale},${62 * scale} Q${centerX - 8 * scale},${64 * scale} ${centerX - 6 * scale},${66 * scale} L${centerX - 4 * scale},${68 * scale} Q${centerX - 2 * scale},${70 * scale} ${centerX},${72 * scale} L${centerX + 2 * scale},${70 * scale} Q${centerX + 4 * scale},${68 * scale} ${centerX + 6 * scale},${66 * scale} L${centerX + 8 * scale},${64 * scale} Q${centerX + 10 * scale},${62 * scale} ${centerX + 10 * scale},${62 * scale} L${centerX + 8 * scale},${78 * scale} Q${centerX + 6 * scale},${80 * scale} ${centerX + 4 * scale},${82 * scale} L${centerX + 2 * scale},${84 * scale} Q${centerX},${86 * scale} ${centerX},${88 * scale} L${centerX - 2 * scale},${84 * scale} Q${centerX - 4 * scale},${82 * scale} ${centerX - 6 * scale},${80 * scale} L${centerX - 8 * scale},${78 * scale} Q${centerX - 10 * scale},${76 * scale} ${centerX - 10 * scale},${62 * scale} Z
            M${centerX - 8 * scale},${82 * scale} Q${centerX - 10 * scale},${84 * scale} ${centerX - 12 * scale},${86 * scale} L${centerX - 14 * scale},${90 * scale} Q${centerX - 16 * scale},${94 * scale} ${centerX - 18 * scale},${98 * scale} L${centerX - 20 * scale},${102 * scale} Q${centerX - 22 * scale},${106 * scale} ${centerX - 24 * scale},${110 * scale} L${centerX - 26 * scale},${114 * scale} Q${centerX - 28 * scale},${118 * scale} ${centerX - 30 * scale},${122 * scale} L${centerX - 32 * scale},${126 * scale} Q${centerX - 34 * scale},${130 * scale} ${centerX - 36 * scale},${134 * scale} L${centerX - 38 * scale},${138 * scale} Q${centerX - 40 * scale},${142 * scale} ${centerX - 42 * scale},${146 * scale} L${centerX - 40 * scale},${142 * scale} Q${centerX - 38 * scale},${138 * scale} ${centerX - 36 * scale},${134 * scale} L${centerX - 34 * scale},${130 * scale} Q${centerX - 32 * scale},${126 * scale} ${centerX - 30 * scale},${122 * scale} L${centerX - 28 * scale},${118 * scale} Q${centerX - 26 * scale},${114 * scale} ${centerX - 24 * scale},${110 * scale} L${centerX - 22 * scale},${106 * scale} Q${centerX - 20 * scale},${102 * scale} ${centerX - 18 * scale},${98 * scale} L${centerX - 16 * scale},${94 * scale} Q${centerX - 14 * scale},${90 * scale} ${centerX - 12 * scale},${86 * scale} L${centerX - 10 * scale},${84 * scale} Q${centerX - 8 * scale},${82 * scale} ${centerX - 8 * scale},${82 * scale} Z
            M${centerX + 8 * scale},${82 * scale} Q${centerX + 10 * scale},${84 * scale} ${centerX + 12 * scale},${86 * scale} L${centerX + 14 * scale},${90 * scale} Q${centerX + 16 * scale},${94 * scale} ${centerX + 18 * scale},${98 * scale} L${centerX + 20 * scale},${102 * scale} Q${centerX + 22 * scale},${106 * scale} ${centerX + 24 * scale},${110 * scale} L${centerX + 26 * scale},${114 * scale} Q${centerX + 28 * scale},${118 * scale} ${centerX + 30 * scale},${122 * scale} L${centerX + 32 * scale},${126 * scale} Q${centerX + 34 * scale},${130 * scale} ${centerX + 36 * scale},${134 * scale} L${centerX + 38 * scale},${138 * scale} Q${centerX + 40 * scale},${142 * scale} ${centerX + 42 * scale},${146 * scale} L${centerX + 40 * scale},${142 * scale} Q${centerX + 38 * scale},${138 * scale} ${centerX + 36 * scale},${134 * scale} L${centerX + 34 * scale},${130 * scale} Q${centerX + 32 * scale},${126 * scale} ${centerX + 30 * scale},${122 * scale} L${centerX + 28 * scale},${118 * scale} Q${centerX + 26 * scale},${114 * scale} ${centerX + 24 * scale},${110 * scale} L${centerX + 22 * scale},${106 * scale} Q${centerX + 20 * scale},${102 * scale} ${centerX + 18 * scale},${98 * scale} L${centerX + 16 * scale},${94 * scale} Q${centerX + 14 * scale},${90 * scale} ${centerX + 12 * scale},${86 * scale} L${centerX + 10 * scale},${84 * scale} Q${centerX + 8 * scale},${82 * scale} ${centerX + 8 * scale},${82 * scale} Z
          `}
          fill="none"
          stroke="#333"
          strokeWidth={2}
          opacity={0.3}
        />
      </Svg>

      {/* Tappable areas - each body segment is a large touch target */}
      {Object.entries(bodySegments).map(([zoneKey, segment]) => (
        <TouchableOpacity
          key={zoneKey}
          style={[
            styles.tappableZone,
            {
              left: segment.centerX - 30,
              top: segment.centerY - 30,
              width: 60,
              height: 60,
            },
          ]}
          onPress={() => onZonePress(zoneKey as any)}
          activeOpacity={0.7}
        >
          <Animatable.View
            animation={isZoneSelected(zoneKey) ? 'pulse' : undefined}
            iterationCount="infinite"
            duration={2000}
            style={[
              styles.zoneIndicator,
              {
                backgroundColor: isZoneSelected(zoneKey) ? '#fff' : 'transparent',
                opacity: isZoneSelected(zoneKey) ? 0.8 : 0,
              }
            ]}
          />
        </TouchableOpacity>
      ))}

      {/* Zone labels */}
      {Object.entries(bodySegments).map(([zoneKey, segment]) => (
        <Animatable.Text
          key={`label-${zoneKey}`}
          style={[
            styles.zoneLabel,
            {
              left: segment.centerX - 30,
              top: segment.centerY + 35,
            },
          ]}
          animation={isZoneSelected(zoneKey) ? 'fadeIn' : undefined}
        >
          {segment.label}
        </Animatable.Text>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tappableZone: {
    position: 'absolute',
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  zoneIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#333',
  },
  zoneLabel: {
    position: 'absolute',
    fontSize: 12,
    color: '#333',
    textAlign: 'center',
    fontWeight: '600',
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
});

export default BodyZoneView; 