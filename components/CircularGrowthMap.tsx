import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface GrowthDimension {
  label: string;
  value: number; // 0-100
  color: string;
  description?: string;
}

interface CircularGrowthMapProps {
  dimensions: GrowthDimension[];
  size?: number;
  centerLabel?: string;
}

export default function CircularGrowthMap({ 
  dimensions, 
  size = 250,
  centerLabel = 'Your Growth'
}: CircularGrowthMapProps) {
  const center = size / 2;
  const maxRadius = size * 0.4;
  
  // Calculate position for each dimension
  const angleStep = (2 * Math.PI) / dimensions.length;
  
  const getPosition = (value: number, index: number) => {
    const angle = index * angleStep - Math.PI / 2; // Start at top
    const radius = (value / 100) * maxRadius;
    return {
      x: center + radius * Math.cos(angle),
      y: center + radius * Math.sin(angle),
    };
  };
  
  // Get label position (outside the circle)
  const getLabelPosition = (index: number) => {
    const angle = index * angleStep - Math.PI / 2;
    const labelRadius = maxRadius + 40;
    return {
      x: center + labelRadius * Math.cos(angle),
      y: center + labelRadius * Math.sin(angle),
    };
  };
  
  return (
    <View style={[styles.container, { width: size, height: size }]}>
      {/* Background circles */}
      <View style={styles.circlesContainer}>
        {[20, 40, 60, 80, 100].map((percentage) => (
          <View
            key={percentage}
            style={[
              styles.backgroundCircle,
              {
                width: (percentage / 100) * maxRadius * 2,
                height: (percentage / 100) * maxRadius * 2,
                borderRadius: (percentage / 100) * maxRadius,
              }
            ]}
          />
        ))}
      </View>
      
      {/* Growth shape using connecting lines */}
      <View style={styles.shapeContainer}>
        {dimensions.map((dim, index) => {
          const currentPos = getPosition(dim.value, index);
          const nextIndex = (index + 1) % dimensions.length;
          const nextPos = getPosition(dimensions[nextIndex].value, nextIndex);
          
          // Calculate line angle and length
          const angle = Math.atan2(nextPos.y - currentPos.y, nextPos.x - currentPos.x);
          const length = Math.sqrt(
            Math.pow(nextPos.x - currentPos.x, 2) + 
            Math.pow(nextPos.y - currentPos.y, 2)
          );
          
          return (
            <View
              key={`line-${index}`}
              style={[
                styles.connectionLine,
                {
                  left: currentPos.x,
                  top: currentPos.y,
                  width: length,
                  transform: [
                    { rotate: `${angle}rad` },
                    { translateX: 0 },
                    { translateY: -1 },
                  ],
                }
              ]}
            />
          );
        })}
        
        {/* Growth area fill - using overlapping circles for organic shape */}
        {dimensions.map((dim, index) => {
          const pos = getPosition(dim.value, index);
          const fillSize = 40 + (dim.value / 100) * 20;
          
          return (
            <View
              key={`fill-${index}`}
              style={[
                styles.fillCircle,
                {
                  left: pos.x - fillSize / 2,
                  top: pos.y - fillSize / 2,
                  width: fillSize,
                  height: fillSize,
                  borderRadius: fillSize / 2,
                }
              ]}
            />
          );
        })}
      </View>
      
      {/* Dimension spokes */}
      {dimensions.map((dim, index) => {
        const angle = index * angleStep - Math.PI / 2;
        const lineLength = maxRadius;
        
        return (
          <View
            key={`spoke-${index}`}
            style={[
              styles.spoke,
              {
                left: center,
                top: center,
                width: lineLength,
                transform: [
                  { rotate: `${angle}rad` },
                  { translateX: 0 },
                  { translateY: -0.5 },
                ],
              }
            ]}
          />
        );
      })}
      
      {/* Dimension points */}
      {dimensions.map((dim, index) => {
        const pos = getPosition(dim.value, index);
        
        return (
          <View
            key={`point-${index}`}
            style={[
              styles.dimensionPoint,
              {
                left: pos.x - 6,
                top: pos.y - 6,
                backgroundColor: dim.color,
              }
            ]}
          />
        );
      })}
      
      {/* Center label */}
      <View style={styles.centerLabelContainer}>
        <Text style={styles.centerLabel}>{centerLabel}</Text>
      </View>
      
      {/* Dimension labels */}
      {dimensions.map((dim, index) => {
        const labelPos = getLabelPosition(index);
        const isLeft = labelPos.x < center - 20;
        const isRight = labelPos.x > center + 20;
        
        return (
          <View
            key={`label-${index}`}
            style={[
              styles.labelContainer,
              {
                left: labelPos.x - 40,
                top: labelPos.y - 20,
                alignItems: isLeft ? 'flex-end' : isRight ? 'flex-start' : 'center',
              }
            ]}
          >
            <Text style={styles.dimensionLabel}>{dim.label}</Text>
            <Text style={[styles.dimensionValue, { color: dim.color }]}>
              {dim.value}%
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  circlesContainer: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backgroundCircle: {
    position: 'absolute',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    opacity: 0.3,
  },
  shapeContainer: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  connectionLine: {
    position: 'absolute',
    height: 2,
    backgroundColor: '#3399ff',
    opacity: 0.6,
  },
  fillCircle: {
    position: 'absolute',
    backgroundColor: 'rgba(51, 153, 255, 0.15)',
  },
  spoke: {
    position: 'absolute',
    height: 1,
    backgroundColor: '#e0e0e0',
    opacity: 0.2,
  },
  dimensionPoint: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 3,
  },
  centerLabelContainer: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -40 }, { translateY: -10 }],
    width: 80,
    alignItems: 'center',
  },
  centerLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
  },
  labelContainer: {
    position: 'absolute',
    width: 80,
  },
  dimensionLabel: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  dimensionValue: {
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 2,
  },
});