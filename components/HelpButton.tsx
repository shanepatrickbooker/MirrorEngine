import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ScrollView,
  Dimensions,
} from 'react-native';
import * as Animatable from 'react-native-animatable';
import Ionicons from 'react-native-vector-icons/Ionicons';

const { width, height } = Dimensions.get('window');

interface HelpButtonProps {
  content: string;
  title?: string;
  size?: number;
  style?: any;
  isRestMode?: boolean;
}

export default function HelpButton({ 
  content, 
  title = 'Help', 
  size = 24, 
  style,
  isRestMode = false 
}: HelpButtonProps) {
  const [showHelp, setShowHelp] = useState(false);

  const themeColors = isRestMode ? {
    background: '#1a1621',
    card: '#2a2331',
    text: '#d4c5e8',
    accent: '#9b88a5',
    border: '#4a4557'
  } : {
    background: '#fff',
    card: '#f8f9fa',
    text: '#333',
    accent: '#3399ff',
    border: '#e0e0e0'
  };

  const handlePress = () => {
    setShowHelp(true);
  };

  const handleClose = () => {
    setShowHelp(false);
  };

  return (
    <>
      <TouchableOpacity
        style={[
          styles.helpButton,
          { 
            width: size,
            height: size,
            backgroundColor: themeColors.accent,
          },
          style
        ]}
        onPress={handlePress}
        accessibilityLabel="Help"
        accessibilityHint="Tap to get help with this feature"
      >
        <Ionicons 
          name="help-circle-outline" 
          size={size * 0.6} 
          color={isRestMode ? '#1a1621' : '#fff'} 
        />
      </TouchableOpacity>

      <Modal
        visible={showHelp}
        transparent
        animationType="fade"
        onRequestClose={handleClose}
      >
        <View style={[styles.modalOverlay, { backgroundColor: 'rgba(0,0,0,0.5)' }]}>
          <Animatable.View 
            animation="slideInUp" 
            duration={300}
            style={[
              styles.helpModal,
              { 
                backgroundColor: themeColors.card,
                borderColor: themeColors.border
              }
            ]}
          >
            {/* Header */}
            <View style={styles.helpHeader}>
              <Text style={[styles.helpTitle, { color: themeColors.text }]}>
                {title}
              </Text>
              <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
                <Ionicons 
                  name="close" 
                  size={24} 
                  color={themeColors.text} 
                />
              </TouchableOpacity>
            </View>

            {/* Content */}
            <ScrollView 
              style={styles.helpContent}
              showsVerticalScrollIndicator={false}
            >
              <Text style={[styles.helpText, { color: themeColors.text }]}>
                {content}
              </Text>
            </ScrollView>

            {/* Footer */}
            <View style={styles.helpFooter}>
              <TouchableOpacity 
                style={[
                  styles.closeHelpButton,
                  { backgroundColor: themeColors.accent }
                ]}
                onPress={handleClose}
              >
                <Text style={[
                  styles.closeHelpButtonText,
                  { color: isRestMode ? '#1a1621' : '#fff' }
                ]}>
                  Got it
                </Text>
              </TouchableOpacity>
            </View>
          </Animatable.View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  helpButton: {
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  helpModal: {
    width: width * 0.9,
    maxHeight: height * 0.8,
    borderRadius: 16,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
  helpHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  helpTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  closeButton: {
    padding: 4,
  },
  helpContent: {
    flex: 1,
    padding: 20,
  },
  helpText: {
    fontSize: 16,
    lineHeight: 24,
  },
  helpFooter: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  closeHelpButton: {
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  closeHelpButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
}); 