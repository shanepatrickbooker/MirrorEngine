import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Modal,
} from 'react-native';
import * as Animatable from 'react-native-animatable';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { HelpSystem } from '../utils/helpSystem';

const { width, height } = Dimensions.get('window');

interface ProgressiveTooltipProps {
  tooltipId: string;
  title: string;
  content: string;
  position?: 'top' | 'bottom' | 'left' | 'right';
  targetRef?: any;
  onComplete?: () => void;
  isRestMode?: boolean;
}

export default function ProgressiveTooltip({
  tooltipId,
  title,
  content,
  position = 'bottom',
  targetRef,
  onComplete,
  isRestMode = false
}: ProgressiveTooltipProps) {
  const [showTooltip, setShowTooltip] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);

  const themeColors = isRestMode ? {
    background: '#2a2331',
    text: '#d4c5e8',
    accent: '#9b88a5',
    border: '#4a4557',
    overlay: 'rgba(26, 22, 33, 0.8)'
  } : {
    background: '#fff',
    text: '#333',
    accent: '#3399ff',
    border: '#e0e0e0',
    overlay: 'rgba(0, 0, 0, 0.5)'
  };

  useEffect(() => {
    checkAndShowTooltip();
  }, []);

  const checkAndShowTooltip = async () => {
    try {
      const hasSeen = await HelpSystem.hasSeenTooltip(tooltipId);
      if (!hasSeen) {
        setShowTooltip(true);
      }
    } catch (error) {
      console.error('Error checking tooltip status:', error);
    }
  };

  const handleDismiss = async () => {
    try {
      await HelpSystem.markTooltipShown(tooltipId);
      setShowTooltip(false);
      onComplete?.();
    } catch (error) {
      console.error('Error marking tooltip shown:', error);
    }
  };

  const handleShowHelp = () => {
    setShowTooltip(false);
    setShowHelpModal(true);
  };

  const handleCloseHelp = () => {
    setShowHelpModal(false);
    onComplete?.();
  };

  const getTooltipPosition = () => {
    const basePosition = {
      position: 'absolute' as const,
      zIndex: 1000,
    };

    switch (position) {
      case 'top':
        return {
          ...basePosition,
          bottom: 60,
          left: 20,
          right: 20,
        };
      case 'bottom':
        return {
          ...basePosition,
          top: 60,
          left: 20,
          right: 20,
        };
      case 'left':
        return {
          ...basePosition,
          right: 20,
          top: height * 0.5,
          transform: [{ translateY: -50 }],
        };
      case 'right':
        return {
          ...basePosition,
          left: 20,
          top: height * 0.5,
          transform: [{ translateY: -50 }],
        };
      default:
        return {
          ...basePosition,
          top: 60,
          left: 20,
          right: 20,
        };
    }
  };

  if (!showTooltip && !showHelpModal) {
    return null;
  }

  return (
    <>
      {/* Tooltip Overlay */}
      {showTooltip && (
        <Modal
          visible={showTooltip}
          transparent
          animationType="fade"
        >
          <View style={[styles.overlay, { backgroundColor: themeColors.overlay }]}>
            <Animatable.View
              animation="fadeInUp"
              duration={500}
              style={[
                styles.tooltipContainer,
                getTooltipPosition(),
                {
                  backgroundColor: themeColors.background,
                  borderColor: themeColors.border,
                }
              ]}
            >
              {/* Arrow */}
              <View style={[
                styles.arrow,
                position === 'top' ? styles.arrowTop : styles.arrowBottom,
                { borderColor: themeColors.background }
              ]} />

              {/* Content */}
              <View style={styles.tooltipContent}>
                <Text style={[styles.tooltipTitle, { color: themeColors.text }]}>
                  {title}
                </Text>
                <Text style={[styles.tooltipText, { color: themeColors.text }]}>
                  {content}
                </Text>
              </View>

              {/* Actions */}
              <View style={styles.tooltipActions}>
                <TouchableOpacity
                  style={[styles.helpButton, { borderColor: themeColors.accent }]}
                  onPress={handleShowHelp}
                >
                  <Ionicons name="help-circle-outline" size={16} color={themeColors.accent} />
                  <Text style={[styles.helpButtonText, { color: themeColors.accent }]}>
                    Learn More
                  </Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[styles.dismissButton, { backgroundColor: themeColors.accent }]}
                  onPress={handleDismiss}
                >
                  <Text style={[
                    styles.dismissButtonText,
                    { color: isRestMode ? '#1a1621' : '#fff' }
                  ]}>
                    Got it
                  </Text>
                </TouchableOpacity>
              </View>
            </Animatable.View>
          </View>
        </Modal>
      )}

      {/* Help Modal */}
      {showHelpModal && (
        <Modal
          visible={showHelpModal}
          transparent
          animationType="fade"
          onRequestClose={handleCloseHelp}
        >
          <View style={[styles.overlay, { backgroundColor: themeColors.overlay }]}>
            <Animatable.View
              animation="slideInUp"
              duration={300}
              style={[
                styles.helpModal,
                {
                  backgroundColor: themeColors.background,
                  borderColor: themeColors.border,
                }
              ]}
            >
              {/* Header */}
              <View style={styles.helpHeader}>
                <Text style={[styles.helpTitle, { color: themeColors.text }]}>
                  {title}
                </Text>
                <TouchableOpacity onPress={handleCloseHelp} style={styles.closeButton}>
                  <Ionicons name="close" size={24} color={themeColors.text} />
                </TouchableOpacity>
              </View>

              {/* Content */}
              <View style={styles.helpContent}>
                <Text style={[styles.helpText, { color: themeColors.text }]}>
                  {content}
                </Text>
              </View>

              {/* Footer */}
              <View style={styles.helpFooter}>
                <TouchableOpacity
                  style={[styles.closeHelpButton, { backgroundColor: themeColors.accent }]}
                  onPress={handleCloseHelp}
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
      )}
    </>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tooltipContainer: {
    maxWidth: width * 0.8,
    borderRadius: 12,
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
  arrow: {
    position: 'absolute',
    width: 0,
    height: 0,
    borderLeftWidth: 8,
    borderRightWidth: 8,
    borderTopWidth: 8,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
  arrowTop: {
    bottom: -8,
    left: 20,
  },
  arrowBottom: {
    top: -8,
    left: 20,
  },
  tooltipContent: {
    padding: 16,
  },
  tooltipTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  tooltipText: {
    fontSize: 14,
    lineHeight: 20,
  },
  tooltipActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    paddingTop: 0,
  },
  helpButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
  },
  helpButtonText: {
    fontSize: 12,
    marginLeft: 4,
  },
  dismissButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  dismissButtonText: {
    fontSize: 14,
    fontWeight: '600',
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