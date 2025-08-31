import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Ionicons from 'react-native-vector-icons/Ionicons';
import * as Animatable from 'react-native-animatable';
import { getOnboardingState } from '../../utils/onboardingManager';
import HelpButton from '../../components/HelpButton';
import { getHelpContent } from '../../utils/helpContent';

const CHECKINS_KEY = 'checkins';
const QUARTERLY_REVIEWS_KEY = 'quarterlyReviews';

interface QuarterlyReview {
  id: string;
  date: string;
  quarter: string;
  year: number;
  sections: {
    seasonBehind: {
      reflection: string;
      topEmotions: string[];
      topThemes: string[];
    };
    whatShifted: {
      reflection: string;
      emotionalShifts: Array<{ from: string; to: string }>;
    };
    messageToPastSelf: {
      message: string;
      firstEntryContext: any;
    };
    closureAndCare: {
      reflection: string;
      archivedThemes: string[];
      continuingThemes: string[];
    };
    nextSeasonCompass: {
      intention: string;
      growthWords: string[];
    };
  };
  summaryTheme: string;
}

const GROWTH_WORD_BANK = {
  'Inner Qualities': ['Gentleness', 'Patience', 'Courage', 'Compassion', 'Resilience'],
  'Relationships': ['Boundaries', 'Connection', 'Trust', 'Authenticity', 'Presence'],
  'Life Approach': ['Clarity', 'Balance', 'Playfulness', 'Purpose', 'Acceptance'],
  'Self-Care': ['Rest', 'Nourishment', 'Movement', 'Creativity', 'Stillness']
};

export default function QuarterlyReviewScreen({ navigation, route }: any) {
  const [currentSection, setCurrentSection] = useState(0);
  const [loading, setLoading] = useState(true);
  const [quarterData, setQuarterData] = useState<any>({});
  const [responses, setResponses] = useState({
    seasonBehind: '',
    whatShifted: '',
    messageToPastSelf: '',
    closureAndCare: '',
    selectedGrowthWords: [] as string[]
  });
  const [selectedThemesToArchive, setSelectedThemesToArchive] = useState<string[]>([]);
  const [selectedThemesToContinue, setSelectedThemesToContinue] = useState<string[]>([]);

  useEffect(() => {
    loadQuarterData();
  }, []);

  const loadQuarterData = async () => {
    try {
      const checkinsRaw = await AsyncStorage.getItem(CHECKINS_KEY);
      const checkins = checkinsRaw ? JSON.parse(checkinsRaw) : [];
      
      // Get last 90 days of entries
      const ninetyDaysAgo = new Date();
      ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
      
      const quarterCheckins = checkins.filter((c: any) => 
        new Date(c.date) >= ninetyDaysAgo
      );
      
      // Analyze emotions and themes
      const emotionFrequency = new Map<string, number>();
      const themeFrequency = new Map<string, number>();
      
      quarterCheckins.forEach((checkin: any) => {
        // Count emotions
        emotionFrequency.set(checkin.mood, (emotionFrequency.get(checkin.mood) || 0) + 1);
        
        // Extract themes
        const themes = extractThemes(checkin);
        themes.forEach(theme => {
          themeFrequency.set(theme, (themeFrequency.get(theme) || 0) + 1);
        });
      });
      
      // Get top emotions and themes
      const topEmotions = Array.from(emotionFrequency.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([emotion]) => emotion);
      
      const topThemes = Array.from(themeFrequency.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([theme]) => theme);
      
      // Detect emotional shifts
      const earlyEntries = quarterCheckins.slice(0, Math.floor(quarterCheckins.length / 3));
      const recentEntries = quarterCheckins.slice(-Math.floor(quarterCheckins.length / 3));
      
      const emotionalShifts = detectEmotionalShifts(earlyEntries, recentEntries);
      
      // Get first entry of the quarter
      const firstEntry = quarterCheckins[0];
      
      setQuarterData({
        topEmotions,
        topThemes,
        emotionalShifts,
        firstEntry,
        totalEntries: quarterCheckins.length
      });
      
    } catch (error) {
      console.error('Error loading quarter data:', error);
    } finally {
      setLoading(false);
    }
  };

  const extractThemes = (checkin: any): string[] => {
    const text = `${checkin.reflection || ''} ${checkin.thoughts || ''}`.toLowerCase();
    const themes: string[] = [];
    
    const themeKeywords = {
      work: ['work', 'job', 'career', 'boss', 'colleague', 'office'],
      family: ['family', 'mother', 'father', 'parent', 'sibling', 'child'],
      relationship: ['partner', 'relationship', 'love', 'dating', 'marriage'],
      health: ['health', 'sick', 'pain', 'sleep', 'tired', 'energy'],
      growth: ['growth', 'learning', 'change', 'improve', 'develop'],
      stress: ['stress', 'pressure', 'overwhelm', 'anxiety', 'worry'],
      peace: ['peace', 'calm', 'relax', 'quiet', 'still']
    };
    
    Object.entries(themeKeywords).forEach(([theme, keywords]) => {
      if (keywords.some(keyword => text.includes(keyword))) {
        themes.push(theme);
      }
    });
    
    return themes;
  };

  const detectEmotionalShifts = (early: any[], recent: any[]): Array<{ from: string; to: string }> => {
    const shifts: Array<{ from: string; to: string }> = [];
    
    // Count mood frequencies in each period
    const earlyMoods = new Map<string, number>();
    const recentMoods = new Map<string, number>();
    
    early.forEach(c => {
      earlyMoods.set(c.mood, (earlyMoods.get(c.mood) || 0) + 1);
    });
    
    recent.forEach(c => {
      recentMoods.set(c.mood, (recentMoods.get(c.mood) || 0) + 1);
    });
    
    // Find the most common early mood that decreased
    const earlyDominant = Array.from(earlyMoods.entries())
      .sort((a, b) => b[1] - a[1])[0];
    
    // Find the most common recent mood that increased
    const recentDominant = Array.from(recentMoods.entries())
      .sort((a, b) => b[1] - a[1])[0];
    
    if (earlyDominant && recentDominant && earlyDominant[0] !== recentDominant[0]) {
      shifts.push({
        from: earlyDominant[0],
        to: recentDominant[0]
      });
    }
    
    return shifts;
  };

  const handleNext = () => {
    if (currentSection < 4) {
      setCurrentSection(currentSection + 1);
    } else {
      completeReview();
    }
  };

  const completeReview = async () => {
    try {
      const now = new Date();
      const quarter = Math.floor((now.getMonth() / 3)) + 1;
      const year = now.getFullYear();
      
      const review: QuarterlyReview = {
        id: `${year}-Q${quarter}-${Date.now()}`,
        date: now.toISOString(),
        quarter: `Q${quarter}`,
        year,
        sections: {
          seasonBehind: {
            reflection: responses.seasonBehind,
            topEmotions: quarterData.topEmotions,
            topThemes: quarterData.topThemes
          },
          whatShifted: {
            reflection: responses.whatShifted,
            emotionalShifts: quarterData.emotionalShifts
          },
          messageToPastSelf: {
            message: responses.messageToPastSelf,
            firstEntryContext: quarterData.firstEntry
          },
          closureAndCare: {
            reflection: responses.closureAndCare,
            archivedThemes: selectedThemesToArchive,
            continuingThemes: selectedThemesToContinue
          },
          nextSeasonCompass: {
            intention: responses.selectedGrowthWords.join(', '),
            growthWords: responses.selectedGrowthWords
          }
        },
        summaryTheme: generateSummaryTheme()
      };
      
      // Save review
      const existingReviewsRaw = await AsyncStorage.getItem(QUARTERLY_REVIEWS_KEY);
      const existingReviews = existingReviewsRaw ? JSON.parse(existingReviewsRaw) : [];
      existingReviews.push(review);
      await AsyncStorage.setItem(QUARTERLY_REVIEWS_KEY, JSON.stringify(existingReviews));
      
      // Navigate to summary
      navigation.replace('QuarterlySummary', { review });
      
    } catch (error) {
      console.error('Error completing review:', error);
      Alert.alert('Error', 'Failed to save your review. Please try again.');
    }
  };

  const generateSummaryTheme = (): string => {
    if (quarterData.emotionalShifts?.length > 0) {
      const shift = quarterData.emotionalShifts[0];
      return `From ${capitalize(shift.from)} to ${capitalize(shift.to)}`;
    }
    return 'A Season of Reflection';
  };

  const capitalize = (str: string): string => {
    return str.charAt(0).toUpperCase() + str.slice(1);
  };

  const toggleThemeSelection = (theme: string, type: 'archive' | 'continue') => {
    if (type === 'archive') {
      setSelectedThemesToArchive(prev => 
        prev.includes(theme) ? prev.filter(t => t !== theme) : [...prev, theme]
      );
      // Remove from continue if selected for archive
      setSelectedThemesToContinue(prev => prev.filter(t => t !== theme));
    } else {
      setSelectedThemesToContinue(prev => 
        prev.includes(theme) ? prev.filter(t => t !== theme) : [...prev, theme]
      );
      // Remove from archive if selected for continue
      setSelectedThemesToArchive(prev => prev.filter(t => t !== theme));
    }
  };

  const toggleGrowthWord = (word: string) => {
    setResponses(prev => ({
      ...prev,
      selectedGrowthWords: prev.selectedGrowthWords.includes(word)
        ? prev.selectedGrowthWords.filter(w => w !== word)
        : [...prev.selectedGrowthWords, word].slice(0, 3) // Max 3 words
    }));
  };

  const getQuarterlyHelpKey = (sectionIndex: number): string => {
    const helpKeys = [
      'season_behind',
      'quarterly_overview', // For "What Shifted" section
      'quarterly_overview', // For "Message to Past Self" section
      'quarterly_overview', // For "Closure and Care" section
      'growth_words'
    ];
    return helpKeys[sectionIndex] || 'quarterly_overview';
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#4caf50" />
          <Text style={styles.loadingText}>Gathering your season...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const sections = [
    {
      title: 'The Season Behind You',
      intro: "You've taken time over the past few months to reflect — even if just in small ways. Let's begin by noticing the emotional patterns that shaped this season of your life.",
      prompt: 'When you look back over the past 3 months, what emotional weather stands out most?',
      component: (
        <View>
          <TextInput
            style={styles.textInput}
            placeholder="Reflect on your emotional season..."
            placeholderTextColor="#999"
            multiline
            value={responses.seasonBehind}
            onChangeText={(text) => setResponses(prev => ({ ...prev, seasonBehind: text }))}
          />
          
          <View style={styles.dataInsight}>
            <Text style={styles.insightTitle}>Your emotional landscape:</Text>
            <View style={styles.emotionChips}>
              {quarterData.topEmotions?.map((emotion: string) => (
                <View key={emotion} style={styles.emotionChip}>
                  <Text style={styles.emotionChipText}>{capitalize(emotion)}</Text>
                </View>
              ))}
            </View>
            
            <Text style={[styles.insightTitle, { marginTop: 16 }]}>Recurring themes:</Text>
            <View style={styles.themeList}>
              {quarterData.topThemes?.map((theme: string) => (
                <Text key={theme} style={styles.themeText}>• {capitalize(theme)}</Text>
              ))}
            </View>
          </View>
        </View>
      )
    },
    {
      title: 'What Shifted in You',
      intro: "Growth doesn't always look dramatic. Sometimes it's a quieter shift in how we respond, what we name, or where we soften.",
      prompt: 'What feels different now compared to 3 months ago?',
      component: (
        <View>
          <TextInput
            style={styles.textInput}
            placeholder="Notice what has changed..."
            placeholderTextColor="#999"
            multiline
            value={responses.whatShifted}
            onChangeText={(text) => setResponses(prev => ({ ...prev, whatShifted: text }))}
          />
          
          {quarterData.emotionalShifts?.length > 0 && (
            <View style={styles.shiftCard}>
              <Text style={styles.shiftTitle}>Emotional movement detected:</Text>
              {quarterData.emotionalShifts.map((shift: any, index: number) => (
                <View key={index} style={styles.shiftRow}>
                  <Text style={styles.shiftFrom}>{capitalize(shift.from)}</Text>
                  <Ionicons name="arrow-forward" size={20} color="#4caf50" />
                  <Text style={styles.shiftTo}>{capitalize(shift.to)}</Text>
                </View>
              ))}
            </View>
          )}
        </View>
      )
    },
    {
      title: 'Message to Past Self',
      intro: 'If you could speak to the version of yourself who began this season, what would you say — with kindness and perspective?',
      prompt: 'What would you tell yourself from 90 days ago?',
      component: (
        <View>
          <TextInput
            style={styles.textInput}
            placeholder="Dear past self..."
            placeholderTextColor="#999"
            multiline
            value={responses.messageToPastSelf}
            onChangeText={(text) => setResponses(prev => ({ ...prev, messageToPastSelf: text }))}
          />
          
          {quarterData.firstEntry && (
            <View style={styles.firstEntryCard}>
              <Text style={styles.firstEntryTitle}>Your first entry this quarter:</Text>
              <Text style={styles.firstEntryDate}>
                {new Date(quarterData.firstEntry.date).toLocaleDateString('en-US', { 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </Text>
              <Text style={styles.firstEntryMood}>
                Feeling: {capitalize(quarterData.firstEntry.mood)}
              </Text>
              {quarterData.firstEntry.reflection && (
                <Text style={styles.firstEntryText} numberOfLines={3}>
                  "{quarterData.firstEntry.reflection}"
                </Text>
              )}
            </View>
          )}
        </View>
      )
    },
    {
      title: "What's Ready to Close, What Needs More Care",
      intro: 'Some themes run their course and leave behind insight. Others need more time or presence.',
      prompt: 'Are there any recurring patterns that feel finished — or still unresolved?',
      component: (
        <View>
          <TextInput
            style={styles.textInput}
            placeholder="Reflect on what's complete and what continues..."
            placeholderTextColor="#999"
            multiline
            value={responses.closureAndCare}
            onChangeText={(text) => setResponses(prev => ({ ...prev, closureAndCare: text }))}
          />
          
          <Text style={styles.themeSelectionTitle}>Mark themes:</Text>
          
          <View style={styles.themeSelection}>
            {quarterData.topThemes?.map((theme: string) => (
              <View key={theme} style={styles.themeRow}>
                <Text style={styles.themeName}>{capitalize(theme)}</Text>
                <View style={styles.themeButtons}>
                  <TouchableOpacity
                    style={[
                      styles.themeButton,
                      selectedThemesToArchive.includes(theme) && styles.themeButtonArchive
                    ]}
                    onPress={() => toggleThemeSelection(theme, 'archive')}
                  >
                    <Text style={[
                      styles.themeButtonText,
                      selectedThemesToArchive.includes(theme) && styles.themeButtonTextActive
                    ]}>
                      Complete
                    </Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity
                    style={[
                      styles.themeButton,
                      selectedThemesToContinue.includes(theme) && styles.themeButtonContinue
                    ]}
                    onPress={() => toggleThemeSelection(theme, 'continue')}
                  >
                    <Text style={[
                      styles.themeButtonText,
                      selectedThemesToContinue.includes(theme) && styles.themeButtonTextActive
                    ]}>
                      Continue
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        </View>
      )
    },
    {
      title: 'Setting Your Compass for the Next Season',
      intro: 'What would you like to invite more of into the next few months?',
      prompt: 'What quality, intention, or emotional state do you want to cultivate next? (Choose up to 3)',
      component: (
        <ScrollView style={styles.growthWordContainer}>
          {Object.entries(GROWTH_WORD_BANK).map(([category, words]) => (
            <View key={category} style={styles.wordCategory}>
              <Text style={styles.wordCategoryTitle}>{category}</Text>
              <View style={styles.wordGrid}>
                {words.map(word => (
                  <TouchableOpacity
                    key={word}
                    style={[
                      styles.growthWord,
                      responses.selectedGrowthWords.includes(word) && styles.growthWordSelected
                    ]}
                    onPress={() => toggleGrowthWord(word)}
                  >
                    <Text style={[
                      styles.growthWordText,
                      responses.selectedGrowthWords.includes(word) && styles.growthWordTextSelected
                    ]}>
                      {word}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          ))}
        </ScrollView>
      )
    }
  ];

  const currentSectionData = sections[currentSection];

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.closeButton}>
            <Ionicons name="close" size={24} color="#666" />
          </TouchableOpacity>
          
          <View style={styles.progressContainer}>
            {[0, 1, 2, 3, 4].map(index => (
              <View
                key={index}
                style={[
                  styles.progressDot,
                  index <= currentSection && styles.progressDotActive
                ]}
              />
            ))}
          </View>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <Animatable.View animation="fadeIn" duration={800}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{currentSectionData.title}</Text>
              <View style={styles.sectionHelp}>
                <HelpButton
                  helpContent={getHelpContent(getQuarterlyHelpKey(currentSection))!}
                  size={18}
                  style={styles.helpButton}
                />
              </View>
            </View>
            <Text style={styles.sectionIntro}>{currentSectionData.intro}</Text>
            <Text style={styles.sectionPrompt}>{currentSectionData.prompt}</Text>
            
            {currentSectionData.component}
          </Animatable.View>
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.button, styles.continueButton]}
            onPress={handleNext}
          >
            <Text style={styles.continueButtonText}>
              {currentSection === 4 ? 'Complete Reflection' : 'Continue'}
            </Text>
            <Ionicons name="arrow-forward" size={20} color="#fff" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fafaf8',
  },
  keyboardView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
  },
  closeButton: {
    alignSelf: 'flex-start',
    padding: 4,
  },
  progressContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 16,
    gap: 8,
  },
  progressDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#e0e0e0',
  },
  progressDotActive: {
    backgroundColor: '#4caf50',
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#2e7d32',
    flex: 1,
  },
  helpButton: {
    marginLeft: 8,
  },
  sectionHelp: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionIntro: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
    marginBottom: 24,
  },
  sectionPrompt: {
    fontSize: 17,
    color: '#333',
    fontWeight: '500',
    marginBottom: 24,
    lineHeight: 24,
  },
  textInput: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#333',
    minHeight: 120,
    textAlignVertical: 'top',
    borderWidth: 1,
    borderColor: '#e8f5e9',
  },
  dataInsight: {
    marginTop: 24,
    padding: 16,
    backgroundColor: '#f1f8f4',
    borderRadius: 12,
  },
  insightTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2e7d32',
    marginBottom: 12,
  },
  emotionChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  emotionChip: {
    backgroundColor: '#c8e6c9',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  emotionChipText: {
    fontSize: 14,
    color: '#1b5e20',
  },
  themeList: {
    gap: 6,
  },
  themeText: {
    fontSize: 15,
    color: '#424242',
  },
  shiftCard: {
    marginTop: 24,
    padding: 16,
    backgroundColor: '#e8f5e9',
    borderRadius: 12,
  },
  shiftTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2e7d32',
    marginBottom: 12,
  },
  shiftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  shiftFrom: {
    fontSize: 16,
    color: '#757575',
  },
  shiftTo: {
    fontSize: 16,
    color: '#2e7d32',
    fontWeight: '500',
  },
  firstEntryCard: {
    marginTop: 24,
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  firstEntryTitle: {
    fontSize: 13,
    color: '#666',
    marginBottom: 8,
  },
  firstEntryDate: {
    fontSize: 15,
    color: '#333',
    fontWeight: '500',
  },
  firstEntryMood: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  firstEntryText: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
    marginTop: 8,
    lineHeight: 20,
  },
  themeSelectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginTop: 24,
    marginBottom: 16,
  },
  themeSelection: {
    gap: 12,
  },
  themeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  themeName: {
    fontSize: 16,
    color: '#333',
    flex: 1,
  },
  themeButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  themeButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#fff',
  },
  themeButtonArchive: {
    backgroundColor: '#fff3e0',
    borderColor: '#ff9800',
  },
  themeButtonContinue: {
    backgroundColor: '#e8f5e9',
    borderColor: '#4caf50',
  },
  themeButtonText: {
    fontSize: 14,
    color: '#666',
  },
  themeButtonTextActive: {
    fontWeight: '600',
  },
  growthWordContainer: {
    maxHeight: 400,
  },
  wordCategory: {
    marginBottom: 24,
  },
  wordCategoryTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginBottom: 12,
    textTransform: 'uppercase',
  },
  wordGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  growthWord: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 24,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  growthWordSelected: {
    backgroundColor: '#e8f5e9',
    borderColor: '#4caf50',
  },
  growthWordText: {
    fontSize: 15,
    color: '#666',
  },
  growthWordTextSelected: {
    color: '#2e7d32',
    fontWeight: '500',
  },
  footer: {
    padding: 24,
    paddingBottom: 34,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    borderRadius: 12,
  },
  continueButton: {
    backgroundColor: '#4caf50',
  },
  continueButtonText: {
    fontSize: 17,
    fontWeight: '600',
    color: '#fff',
  },
});