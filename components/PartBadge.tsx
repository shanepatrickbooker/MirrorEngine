import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Part } from '../utils/partsManager';

interface PartBadgeProps {
  part: Part;
  size?: 'small' | 'medium' | 'large';
  showDescription?: boolean;
}

const PartBadge: React.FC<PartBadgeProps> = ({
  part,
  size = 'medium',
  showDescription = false,
}) => {
  const sizeStyles = {
    small: {
      container: { paddingHorizontal: 8, paddingVertical: 4 },
      emoji: { fontSize: 14 },
      name: { fontSize: 12 },
      description: { fontSize: 10 },
    },
    medium: {
      container: { paddingHorizontal: 12, paddingVertical: 6 },
      emoji: { fontSize: 16 },
      name: { fontSize: 14 },
      description: { fontSize: 11 },
    },
    large: {
      container: { paddingHorizontal: 16, paddingVertical: 8 },
      emoji: { fontSize: 18 },
      name: { fontSize: 16 },
      description: { fontSize: 12 },
    },
  };

  const currentSize = sizeStyles[size];

  return (
    <View style={[styles.container, currentSize.container]}>
      <Text style={[styles.emoji, currentSize.emoji]}>{part.emoji}</Text>
      <Text style={[styles.name, currentSize.name]}>{part.name}</Text>
      {showDescription && part.description && (
        <Text style={[styles.description, currentSize.description]}>
          {part.description}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#E8F4FD',
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D1E7DD',
  },
  emoji: {
    marginRight: 6,
  },
  name: {
    color: '#333',
    fontWeight: '500',
  },
  description: {
    color: '#666',
    marginLeft: 6,
    fontStyle: 'italic',
  },
});

export default PartBadge; 