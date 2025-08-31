import React from 'react';
import { View, TouchableOpacity, StyleSheet, Text, Dimensions } from 'react-native';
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

// Body zone definitions with labels and colors
const bodyZones = {
  head: {
    label: 'Head',
    baseColor: '#2196F3', // Strong blue
  },
  neck: {
    label: 'Neck',
    baseColor: '#9C27B0', // Purple
  },
  shoulders: {
    label: 'Shoulders',
    baseColor: '#673AB7', // Deep purple
  },
  chest: {
    label: 'Chest',
    baseColor: '#FF9800', // Warm orange
  },
  stomach: {
    label: 'Stomach',
    baseColor: '#FFEB3B', // Yellow
  },
  back: {
    label: 'Back',
    baseColor: '#4CAF50', // Green
  },
  leftArm: {
    label: 'Left Arm',
    baseColor: '#F44336', // Red
  },
  rightArm: {
    label: 'Right Arm',
    baseColor: '#F44336', // Red
  },
  leftLeg: {
    label: 'Left Leg',
    baseColor: '#009688', // Teal
  },
  rightLeg: {
    label: 'Right Leg',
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
    return bodyZones[zoneKey as keyof typeof bodyZones]?.baseColor || '#e0e0e0';
  };

  const isZoneSelected = (zoneKey: string) => {
    return selectedZones.some(z => z.area === zoneKey);
  };

  return (
    <View style={styles.container}>
      <View style={styles.bodyMapGrid}>
        {/* Top row - Head */}
        <View style={styles.row}>
          <TouchableOpacity
            style={[
              styles.bodyZoneButton,
              {
                backgroundColor: getZoneColor('head'),
                borderColor: isZoneSelected('head') ? '#fff' : '#333',
                borderWidth: isZoneSelected('head') ? 3 : 1,
              }
            ]}
            onPress={() => onZonePress('head')}
            activeOpacity={0.7}
          >
            <Animatable.Text
              style={styles.zoneLabel}
              animation={isZoneSelected('head') ? 'pulse' : undefined}
              iterationCount="infinite"
              duration={2000}
            >
              {bodyZones.head.label}
            </Animatable.Text>
          </TouchableOpacity>
        </View>

        {/* Second row - Neck and Shoulders */}
        <View style={styles.row}>
          <TouchableOpacity
            style={[
              styles.bodyZoneButton,
              {
                backgroundColor: getZoneColor('neck'),
                borderColor: isZoneSelected('neck') ? '#fff' : '#333',
                borderWidth: isZoneSelected('neck') ? 3 : 1,
              }
            ]}
            onPress={() => onZonePress('neck')}
            activeOpacity={0.7}
          >
            <Animatable.Text
              style={styles.zoneLabel}
              animation={isZoneSelected('neck') ? 'pulse' : undefined}
              iterationCount="infinite"
              duration={2000}
            >
              {bodyZones.neck.label}
            </Animatable.Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[
              styles.bodyZoneButton,
              {
                backgroundColor: getZoneColor('shoulders'),
                borderColor: isZoneSelected('shoulders') ? '#fff' : '#333',
                borderWidth: isZoneSelected('shoulders') ? 3 : 1,
              }
            ]}
            onPress={() => onZonePress('shoulders')}
            activeOpacity={0.7}
          >
            <Animatable.Text
              style={styles.zoneLabel}
              animation={isZoneSelected('shoulders') ? 'pulse' : undefined}
              iterationCount="infinite"
              duration={2000}
            >
              {bodyZones.shoulders.label}
            </Animatable.Text>
          </TouchableOpacity>
        </View>

        {/* Third row - Arms and Chest */}
        <View style={styles.row}>
          <TouchableOpacity
            style={[
              styles.bodyZoneButton,
              {
                backgroundColor: getZoneColor('leftArm'),
                borderColor: isZoneSelected('leftArm') ? '#fff' : '#333',
                borderWidth: isZoneSelected('leftArm') ? 3 : 1,
              }
            ]}
            onPress={() => onZonePress('leftArm')}
            activeOpacity={0.7}
          >
            <Animatable.Text
              style={styles.zoneLabel}
              animation={isZoneSelected('leftArm') ? 'pulse' : undefined}
              iterationCount="infinite"
              duration={2000}
            >
              {bodyZones.leftArm.label}
            </Animatable.Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[
              styles.bodyZoneButton,
              {
                backgroundColor: getZoneColor('chest'),
                borderColor: isZoneSelected('chest') ? '#fff' : '#333',
                borderWidth: isZoneSelected('chest') ? 3 : 1,
              }
            ]}
            onPress={() => onZonePress('chest')}
            activeOpacity={0.7}
          >
            <Animatable.Text
              style={styles.zoneLabel}
              animation={isZoneSelected('chest') ? 'pulse' : undefined}
              iterationCount="infinite"
              duration={2000}
            >
              {bodyZones.chest.label}
            </Animatable.Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[
              styles.bodyZoneButton,
              {
                backgroundColor: getZoneColor('rightArm'),
                borderColor: isZoneSelected('rightArm') ? '#fff' : '#333',
                borderWidth: isZoneSelected('rightArm') ? 3 : 1,
              }
            ]}
            onPress={() => onZonePress('rightArm')}
            activeOpacity={0.7}
          >
            <Animatable.Text
              style={styles.zoneLabel}
              animation={isZoneSelected('rightArm') ? 'pulse' : undefined}
              iterationCount="infinite"
              duration={2000}
            >
              {bodyZones.rightArm.label}
            </Animatable.Text>
          </TouchableOpacity>
        </View>

        {/* Fourth row - Back and Stomach */}
        <View style={styles.row}>
          <TouchableOpacity
            style={[
              styles.bodyZoneButton,
              {
                backgroundColor: getZoneColor('back'),
                borderColor: isZoneSelected('back') ? '#fff' : '#333',
                borderWidth: isZoneSelected('back') ? 3 : 1,
              }
            ]}
            onPress={() => onZonePress('back')}
            activeOpacity={0.7}
          >
            <Animatable.Text
              style={styles.zoneLabel}
              animation={isZoneSelected('back') ? 'pulse' : undefined}
              iterationCount="infinite"
              duration={2000}
            >
              {bodyZones.back.label}
            </Animatable.Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[
              styles.bodyZoneButton,
              {
                backgroundColor: getZoneColor('stomach'),
                borderColor: isZoneSelected('stomach') ? '#fff' : '#333',
                borderWidth: isZoneSelected('stomach') ? 3 : 1,
              }
            ]}
            onPress={() => onZonePress('stomach')}
            activeOpacity={0.7}
          >
            <Animatable.Text
              style={styles.zoneLabel}
              animation={isZoneSelected('stomach') ? 'pulse' : undefined}
              iterationCount="infinite"
              duration={2000}
            >
              {bodyZones.stomach.label}
            </Animatable.Text>
          </TouchableOpacity>
        </View>

        {/* Fifth row - Legs */}
        <View style={styles.row}>
          <TouchableOpacity
            style={[
              styles.bodyZoneButton,
              {
                backgroundColor: getZoneColor('leftLeg'),
                borderColor: isZoneSelected('leftLeg') ? '#fff' : '#333',
                borderWidth: isZoneSelected('leftLeg') ? 3 : 1,
              }
            ]}
            onPress={() => onZonePress('leftLeg')}
            activeOpacity={0.7}
          >
            <Animatable.Text
              style={styles.zoneLabel}
              animation={isZoneSelected('leftLeg') ? 'pulse' : undefined}
              iterationCount="infinite"
              duration={2000}
            >
              {bodyZones.leftLeg.label}
            </Animatable.Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[
              styles.bodyZoneButton,
              {
                backgroundColor: getZoneColor('rightLeg'),
                borderColor: isZoneSelected('rightLeg') ? '#fff' : '#333',
                borderWidth: isZoneSelected('rightLeg') ? 3 : 1,
              }
            ]}
            onPress={() => onZonePress('rightLeg')}
            activeOpacity={0.7}
          >
            <Animatable.Text
              style={styles.zoneLabel}
              animation={isZoneSelected('rightLeg') ? 'pulse' : undefined}
              iterationCount="infinite"
              duration={2000}
            >
              {bodyZones.rightLeg.label}
            </Animatable.Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    width: '100%',
  },
  bodyMapGrid: {
    width: '100%',
    maxWidth: 350,
    alignItems: 'center',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 6,
    gap: 6,
    flexWrap: 'wrap',
  },
  bodyZoneButton: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    minWidth: 70,
    maxWidth: 100,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  zoneLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fff',
    textAlign: 'center',
  },
});

export default BodyZoneView; 