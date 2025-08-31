import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import * as Animatable from 'react-native-animatable';
import Ionicons from 'react-native-vector-icons/Ionicons';

interface ContextualHelpCardProps {
  title: string;
  content: string;
  action: string;
  icon: string;
  onAction: () => void;
  onDismiss: () => void;
  isRestMode?: boolean;
}

export default function ContextualHelpCard({
  title,
  content,
  action,
  icon,
  onAction,
  onDismiss,
  isRestMode = false
}: ContextualHelpCardProps) {
  const themeColors = isRestMode ? {
    background: '#2a2331',
    text: '#d4c5e8',
    accent: '#9b88a5',
    border: '#4a4557',
    actionBackground: '#9b88a5',
    actionText: '#1a1621'
  } : {
    background: '#f8f9fa',
    text: '#333',
    accent: '#3399ff',
    border: '#e0e0e0',
    actionBackground: '#3399ff',
    actionText: '#fff'
  };

  return (
    <Animatable.View 
      animation="slideInUp" 
      duration={500}
      style={[
        styles.container,
        { 
          backgroundColor: themeColors.background,
          borderColor: themeColors.border
        }
      ]}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.iconContainer}>
          <Text style={styles.icon}>{icon}</Text>
        </View>
        <View style={styles.titleContainer}>
          <Text style={[styles.title, { color: themeColors.text }]}>
            {title}
          </Text>
        </View>
        <TouchableOpacity onPress={onDismiss} style={styles.dismissButton}>
          <Ionicons 
            name="close" 
            size={20} 
            color={themeColors.text} 
          />
        </TouchableOpacity>
      </View>

      {/* Content */}
      <View style={styles.content}>
        <Text style={[styles.contentText, { color: themeColors.text }]}>
          {content}
        </Text>
      </View>

      {/* Action */}
      <View style={styles.actionContainer}>
        <TouchableOpacity 
          style={[
            styles.actionButton,
            { backgroundColor: themeColors.actionBackground }
          ]}
          onPress={onAction}
        >
          <Text style={[
            styles.actionButtonText,
            { color: themeColors.actionText }
          ]}>
            {action}
          </Text>
        </TouchableOpacity>
      </View>
    </Animatable.View>
  );
}

const styles = StyleSheet.create({
  container: {
    margin: 16,
    borderRadius: 12,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    paddingBottom: 12,
  },
  iconContainer: {
    marginRight: 12,
  },
  icon: {
    fontSize: 24,
  },
  titleContainer: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
  },
  dismissButton: {
    padding: 4,
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  contentText: {
    fontSize: 14,
    lineHeight: 20,
  },
  actionContainer: {
    padding: 16,
    paddingTop: 0,
  },
  actionButton: {
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
}); 