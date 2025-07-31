import React from 'react';
import { TouchableOpacity, Text, StyleSheet, Modal, View, Pressable } from 'react-native';
import * as Animatable from 'react-native-animatable';

interface DiscoveryIconProps {
  hint: string;
  onPress?: () => void;
  size?: number;
  style?: any;
}

export default function DiscoveryIcon({ hint, onPress, size = 16, style }: DiscoveryIconProps) {
  const [showHint, setShowHint] = React.useState(false);

  const handlePress = () => {
    setShowHint(true);
    onPress?.();
  };

  return (
    <>
      <TouchableOpacity 
        style={[styles.icon, { width: size, height: size }, style]} 
        onPress={handlePress}
        accessibilityLabel="Discovery hint"
      >
        <Text style={[styles.iconText, { fontSize: size * 0.8 }]}>💡</Text>
      </TouchableOpacity>

      <Modal
        visible={showHint}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowHint(false)}
      >
        <Pressable 
          style={styles.overlay} 
          onPress={() => setShowHint(false)}
        >
          <Animatable.View 
            animation="zoomIn" 
            duration={300}
            style={styles.hintContainer}
          >
            <Text style={styles.hintText}>{hint}</Text>
            <TouchableOpacity 
              style={styles.closeButton}
              onPress={() => setShowHint(false)}
            >
              <Text style={styles.closeText}>Got it</Text>
            </TouchableOpacity>
          </Animatable.View>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  icon: {
    justifyContent: 'center',
    alignItems: 'center',
    opacity: 0.7,
  },
  iconText: {
    textAlign: 'center',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  hintContainer: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    maxWidth: 300,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
  },
  hintText: {
    fontSize: 16,
    color: '#333',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 16,
  },
  closeButton: {
    backgroundColor: '#3399ff',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 20,
    alignSelf: 'center',
  },
  closeText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
}); 