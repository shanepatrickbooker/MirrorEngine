import React from 'react';
import { View, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import * as Animatable from 'react-native-animatable';

interface BodyZone {
  area: 'head' | 'heart' | 'core' | 'ground';
  sensation: 'activated' | 'heavy' | 'moving' | 'quiet';
}

interface BodyZoneViewProps {
  selectedZones: BodyZone[];
  onZonePress: (zone: 'head' | 'heart' | 'core' | 'ground') => void;
}

const { width } = Dimensions.get('window');
const centerX = width * 0.5;
const zoneRadius = 60;

const zoneConfig = {
  head: {
    cx: centerX,
    cy: 80,
    radius: zoneRadius,
    label: 'Head/Thoughts',
    color: '#E8F4FD',
  },
  heart: {
    cx: centerX,
    cy: 160,
    radius: zoneRadius,
    label: 'Heart/Chest',
    color: '#FFE8E8',
  },
  core: {
    cx: centerX,
    cy: 240,
    radius: zoneRadius,
    label: 'Core/Gut',
    color: '#E8F8E8',
  },
  ground: {
    cx: centerX,
    cy: 320,
    radius: zoneRadius,
    label: 'Ground/Base',
    color: '#F8F4E8',
  },
};

const sensationColors = {
  activated: '#FFD700', // Gold
  heavy: '#4682B4',     // Steel Blue
  moving: '#9370DB',    // Medium Purple
  quiet: '#F5F5F5',     // Light Gray
};

const BodyZoneView: React.FC<BodyZoneViewProps> = ({
  selectedZones,
  onZonePress,
}) => {
  const getZoneColor = (zone: 'head' | 'heart' | 'core' | 'ground') => {
    const selectedZone = selectedZones.find(z => z.area === zone);
    if (selectedZone) {
      return sensationColors[selectedZone.sensation];
    }
    return zoneConfig[zone].color;
  };

  const getZoneOpacity = (zone: 'head' | 'heart' | 'core' | 'ground') => {
    const selectedZone = selectedZones.find(z => z.area === zone);
    return selectedZone ? 0.7 : 0.3;
  };

  return (
    <View style={styles.container}>
      <Svg width={width} height={400}>
        <Defs>
          {/* Gradient definitions for each zone */}
          {Object.entries(zoneConfig).map(([zone, config]) => (
            <RadialGradient
              key={zone}
              id={`gradient-${zone}`}
              cx="50%"
              cy="50%"
              rx="50%"
              ry="50%"
            >
              <Stop offset="0%" stopColor={getZoneColor(zone as any)} stopOpacity={getZoneOpacity(zone as any)} />
              <Stop offset="100%" stopColor={getZoneColor(zone as any)} stopOpacity={0.1} />
            </RadialGradient>
          ))}
        </Defs>

        {/* Render zones from bottom to top for proper layering */}
        {(['ground', 'core', 'heart', 'head'] as const).map((zone) => {
          const config = zoneConfig[zone];
          const isSelected = selectedZones.some(z => z.area === zone);
          
          return (
            <Circle
              key={zone}
              cx={config.cx}
              cy={config.cy}
              r={config.radius}
              fill={`url(#gradient-${zone})`}
              stroke={isSelected ? '#339966' : 'transparent'}
              strokeWidth={isSelected ? 3 : 0}
              opacity={getZoneOpacity(zone)}
            />
          );
        })}
      </Svg>

      {/* Touchable areas */}
      {Object.entries(zoneConfig).map(([zone, config]) => (
        <TouchableOpacity
          key={zone}
          style={[
            styles.touchArea,
            {
              left: config.cx - config.radius,
              top: config.cy - config.radius,
              width: config.radius * 2,
              height: config.radius * 2,
            },
          ]}
          onPress={() => onZonePress(zone as any)}
          activeOpacity={0.7}
        >
          <Animatable.View
            animation={selectedZones.some(z => z.area === zone) ? 'pulse' : undefined}
            iterationCount="infinite"
            duration={2000}
            style={styles.zoneIndicator}
          />
        </TouchableOpacity>
      ))}

      {/* Zone labels */}
      {Object.entries(zoneConfig).map(([zone, config]) => (
        <Animatable.Text
          key={`label-${zone}`}
          style={[
            styles.zoneLabel,
            {
              left: config.cx - 40,
              top: config.cy + config.radius + 10,
            },
          ]}
          animation={selectedZones.some(z => z.area === zone) ? 'fadeIn' : undefined}
        >
          {config.label}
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
  touchArea: {
    position: 'absolute',
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
  },
  zoneIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#339966',
    opacity: 0.6,
  },
  zoneLabel: {
    position: 'absolute',
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    fontWeight: '500',
  },
});

export default BodyZoneView; 