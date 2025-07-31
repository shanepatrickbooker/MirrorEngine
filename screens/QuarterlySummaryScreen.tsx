import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Share
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import * as Animatable from 'react-native-animatable';

export default function QuarterlySummaryScreen({ navigation, route }: any) {
  const { review } = route.params;

  const shareReview = async () => {
    try {
      const message = `My ${review.quarter} ${review.year} Reflection\n\n${review.summaryTheme}\n\nKey insights:\n${review.sections.seasonBehind.reflection}\n\nGrowth focus: ${review.sections.nextSeasonCompass.intention}`;
      
      await Share.share({
        message,
        title: 'Quarterly Reflection'
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const getSeasonEmoji = (quarter: string) => {
    switch (quarter) {
      case 'Q1': return '🌱'; // Spring
      case 'Q2': return '☀️'; // Summer
      case 'Q3': return '🍂'; // Fall
      case 'Q4': return '❄️'; // Winter
      default: return '🌿';
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity 
            onPress={() => navigation.navigate('Home')} 
            style={styles.doneButton}
          >
            <Text style={styles.doneButtonText}>Done</Text>
          </TouchableOpacity>
        </View>

        <Animatable.View animation="fadeIn" duration={1000} style={styles.content}>
          {/* Season Header */}
          <View style={styles.seasonHeader}>
            <Text style={styles.seasonEmoji}>{getSeasonEmoji(review.quarter)}</Text>
            <Text style={styles.quarterTitle}>{review.quarter} {review.year}</Text>
            <Text style={styles.summaryTheme}>{review.summaryTheme}</Text>
          </View>

          {/* Key Insights Card */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Ionicons name="leaf" size={20} color="#4caf50" />
              <Text style={styles.cardTitle}>The Season Behind You</Text>
            </View>
            <Text style={styles.reflection}>{review.sections.seasonBehind.reflection}</Text>
            
            <View style={styles.emotionalLandscape}>
              <Text style={styles.landscapeTitle}>Your emotional landscape:</Text>
              <View style={styles.emotionRow}>
                {review.sections.seasonBehind.topEmotions.map((emotion: string) => (
                  <View key={emotion} style={styles.emotionBadge}>
                    <Text style={styles.emotionText}>{emotion}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>

          {/* What Shifted Card */}
          {review.sections.whatShifted.emotionalShifts.length > 0 && (
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Ionicons name="trending-up" size={20} color="#4caf50" />
                <Text style={styles.cardTitle}>What Shifted</Text>
              </View>
              <Text style={styles.reflection}>{review.sections.whatShifted.reflection}</Text>
              
              <View style={styles.shiftContainer}>
                {review.sections.whatShifted.emotionalShifts.map((shift: any, index: number) => (
                  <View key={index} style={styles.shiftRow}>
                    <Text style={styles.shiftText}>{shift.from}</Text>
                    <Ionicons name="arrow-forward" size={16} color="#4caf50" />
                    <Text style={[styles.shiftText, { color: '#2e7d32' }]}>{shift.to}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Message to Past Self */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Ionicons name="mail" size={20} color="#4caf50" />
              <Text style={styles.cardTitle}>Message to Past Self</Text>
            </View>
            <Text style={[styles.reflection, { fontStyle: 'italic' }]}>
              "{review.sections.messageToPastSelf.message}"
            </Text>
          </View>

          {/* Themes Status */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Ionicons name="layers" size={20} color="#4caf50" />
              <Text style={styles.cardTitle}>Theme Status</Text>
            </View>
            
            {review.sections.closureAndCare.archivedThemes.length > 0 && (
              <View style={styles.themeSection}>
                <Text style={styles.themeSectionTitle}>Completed Themes</Text>
                <View style={styles.themeList}>
                  {review.sections.closureAndCare.archivedThemes.map((theme: string) => (
                    <View key={theme} style={styles.completedTheme}>
                      <Ionicons name="checkmark-circle" size={16} color="#ff9800" />
                      <Text style={styles.themeText}>{theme}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}
            
            {review.sections.closureAndCare.continuingThemes.length > 0 && (
              <View style={styles.themeSection}>
                <Text style={styles.themeSectionTitle}>Continuing Themes</Text>
                <View style={styles.themeList}>
                  {review.sections.closureAndCare.continuingThemes.map((theme: string) => (
                    <View key={theme} style={styles.continuingTheme}>
                      <Ionicons name="refresh" size={16} color="#4caf50" />
                      <Text style={styles.themeText}>{theme}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}
          </View>

          {/* Next Season Compass */}
          <View style={[styles.card, styles.compassCard]}>
            <View style={styles.cardHeader}>
              <Ionicons name="compass" size={20} color="#4caf50" />
              <Text style={styles.cardTitle}>Your Compass for Next Season</Text>
            </View>
            
            <View style={styles.growthWords}>
              {review.sections.nextSeasonCompass.growthWords.map((word: string) => (
                <View key={word} style={styles.growthWord}>
                  <Text style={styles.growthWordText}>{word}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Completion Message */}
          <View style={styles.completionMessage}>
            <Text style={styles.completionText}>
              You've completed your Quarterly Reflection. This season may not have been perfect, but it was real. You showed up — and patterns emerged. Your next chapter is waiting.
            </Text>
          </View>

          {/* Action Buttons */}
          <View style={styles.actions}>
            <TouchableOpacity style={styles.shareButton} onPress={shareReview}>
              <Ionicons name="share-outline" size={20} color="#4caf50" />
              <Text style={styles.shareButtonText}>Share Reflection</Text>
            </TouchableOpacity>
          </View>
        </Animatable.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fafaf8',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
    alignItems: 'flex-end',
  },
  doneButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  doneButtonText: {
    fontSize: 17,
    color: '#4caf50',
    fontWeight: '600',
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  seasonHeader: {
    alignItems: 'center',
    marginBottom: 32,
  },
  seasonEmoji: {
    fontSize: 48,
    marginBottom: 12,
  },
  quarterTitle: {
    fontSize: 20,
    color: '#666',
    marginBottom: 8,
  },
  summaryTheme: {
    fontSize: 28,
    fontWeight: '700',
    color: '#2e7d32',
    textAlign: 'center',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  reflection: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
  },
  emotionalLandscape: {
    marginTop: 16,
    padding: 16,
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
  },
  landscapeTitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  emotionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  emotionBadge: {
    backgroundColor: '#e8f5e9',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  emotionText: {
    fontSize: 14,
    color: '#2e7d32',
  },
  shiftContainer: {
    marginTop: 16,
    padding: 12,
    backgroundColor: '#f1f8f4',
    borderRadius: 8,
  },
  shiftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 4,
  },
  shiftText: {
    fontSize: 16,
    color: '#666',
  },
  themeSection: {
    marginBottom: 16,
  },
  themeSectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  themeList: {
    gap: 8,
  },
  completedTheme: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  continuingTheme: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  themeText: {
    fontSize: 15,
    color: '#333',
  },
  compassCard: {
    backgroundColor: '#e8f5e9',
    borderWidth: 1,
    borderColor: '#c8e6c9',
  },
  growthWords: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  growthWord: {
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#4caf50',
  },
  growthWordText: {
    fontSize: 16,
    color: '#2e7d32',
    fontWeight: '600',
  },
  completionMessage: {
    marginTop: 24,
    marginBottom: 32,
    padding: 24,
    backgroundColor: '#fff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  completionText: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  actions: {
    alignItems: 'center',
  },
  shareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#4caf50',
  },
  shareButtonText: {
    fontSize: 16,
    color: '#4caf50',
    fontWeight: '500',
  },
});