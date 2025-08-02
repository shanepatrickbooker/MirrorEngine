import React from 'react';
import { TouchableOpacity, Text, StyleSheet, Modal, View, Pressable, ScrollView } from 'react-native';
import * as Animatable from 'react-native-animatable';
import Ionicons from 'react-native-vector-icons/Ionicons';

interface HelpContent {
  title: string;
  content: string;
  tips?: string[];
  related?: string[];
}

interface HelpButtonProps {
  helpContent: HelpContent | null;
  isRestMode?: boolean;
  size?: number;
  style?: any;
  position?: 'top-right' | 'inline';
}

export default function HelpButton({ 
  helpContent, 
  isRestMode = false, 
  size = 24, 
  style,
  position = 'top-right'
}: HelpButtonProps) {
  const [showHelp, setShowHelp] = React.useState(false);

  // Early return if no help content
  if (!helpContent) {
    return null;
  }

  const handlePress = () => {
    setShowHelp(true);
  };

  const themeColors = isRestMode ? {
    icon: '#9b88a5',
    background: '#1a1621',
    text: '#d4c5e8',
    modalBackground: '#2a2331',
    border: '#4a4557'
  } : {
    icon: '#3399ff',
    background: '#fff',
    text: '#333',
    modalBackground: '#fff',
    border: '#e0e0e0'
  };

  return (
    <>
      <TouchableOpacity 
        style={[
          styles.icon, 
          { 
            width: size, 
            height: size,
            opacity: 0.6
          }, 
          style
        ]} 
        onPress={handlePress}
        accessibilityLabel="Help available. Double tap for guidance."
        accessibilityRole="button"
      >
        <Text style={[
          styles.iconText, 
          { 
            fontSize: size * 0.8,
            color: themeColors.icon
          }
        ]}>
          ?
        </Text>
      </TouchableOpacity>

      <Modal
        visible={showHelp}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowHelp(false)}
      >
        <Pressable 
          style={styles.overlay} 
          onPress={() => setShowHelp(false)}
        >
          <Animatable.View 
            animation="zoomIn" 
            duration={300}
            style={[
              styles.helpContainer,
              {
                backgroundColor: themeColors.modalBackground,
                borderColor: themeColors.border
              }
            ]}
          >
            <View style={styles.helpHeader}>
              <Text style={[
                styles.helpTitle,
                { color: themeColors.text }
              ]}>
                {helpContent.title}
              </Text>
              <TouchableOpacity 
                onPress={() => setShowHelp(false)}
                style={styles.closeButton}
              >
                <Ionicons 
                  name="close" 
                  size={20} 
                  color={themeColors.text} 
                />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.helpContent} showsVerticalScrollIndicator={false}>
              <Text style={[
                styles.helpText,
                { color: themeColors.text }
              ]}>
                {helpContent.content}
              </Text>

              {helpContent.tips && helpContent.tips.length > 0 && (
                <View style={styles.tipsContainer}>
                  <Text style={[
                    styles.tipsTitle,
                    { color: themeColors.text }
                  ]}>
                    💡 Tips:
                  </Text>
                  {helpContent.tips.map((tip, index) => (
                    <View key={index} style={styles.tipRow}>
                      <Text style={[
                        styles.tipBullet,
                        { color: themeColors.icon }
                      ]}>
                        •
                      </Text>
                      <Text style={[
                        styles.tipText,
                        { color: themeColors.text }
                      ]}>
                        {tip}
                      </Text>
                    </View>
                  ))}
                </View>
              )}

              {helpContent.related && helpContent.related.length > 0 && (
                <View style={styles.relatedContainer}>
                  <Text style={[
                    styles.relatedTitle,
                    { color: themeColors.text }
                  ]}>
                    Related:
                  </Text>
                  {helpContent.related.map((item, index) => (
                    <Text key={index} style={[
                      styles.relatedText,
                      { color: themeColors.icon }
                    ]}>
                      {item}
                    </Text>
                  ))}
                </View>
              )}
            </ScrollView>

            <TouchableOpacity 
              style={[
                styles.gotItButton,
                { backgroundColor: themeColors.icon }
              ]}
              onPress={() => setShowHelp(false)}
            >
              <Text style={styles.gotItText}>Got it</Text>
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
  },
  iconText: {
    textAlign: 'center',
    fontWeight: '600',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  helpContainer: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 0,
    maxWidth: 350,
    width: '90%',
    maxHeight: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
  },
  helpHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  helpTitle: {
    fontSize: 18,
    fontWeight: '600',
    flex: 1,
  },
  closeButton: {
    padding: 4,
  },
  helpContent: {
    padding: 20,
    paddingTop: 16,
  },
  helpText: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 16,
  },
  tipsContainer: {
    marginBottom: 16,
  },
  tipsTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  tipRow: {
    flexDirection: 'row',
    marginBottom: 6,
    alignItems: 'flex-start',
  },
  tipBullet: {
    fontSize: 16,
    marginRight: 8,
    marginTop: 2,
  },
  tipText: {
    fontSize: 15,
    lineHeight: 22,
    flex: 1,
  },
  relatedContainer: {
    marginTop: 8,
  },
  relatedTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  relatedText: {
    fontSize: 14,
    fontStyle: 'italic',
    marginBottom: 2,
  },
  gotItButton: {
    margin: 20,
    marginTop: 0,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  gotItText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
}); 