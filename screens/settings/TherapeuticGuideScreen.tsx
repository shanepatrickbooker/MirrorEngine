import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Dimensions,
  Modal,
} from 'react-native';
import * as Animatable from 'react-native-animatable';
import Ionicons from 'react-native-vector-icons/Ionicons';

const { width } = Dimensions.get('window');

interface TherapeuticGuideScreenProps {
  navigation: any;
}

interface GuideSection {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  content: string;
  tips: string[];
  relatedTopics: string[];
}

const THERAPEUTIC_GUIDE_SECTIONS: GuideSection[] = [
  {
    id: 'why_track_moods',
    title: 'Why Track Moods?',
    subtitle: 'The Science of Emotional Awareness',
    icon: '🌤️',
    content: `Understanding your emotions is one of the most powerful tools for personal growth and healing.

**The Science Behind It:**
Research shows that simply noticing and naming our emotions can:
• Reduce stress and anxiety
• Improve emotional regulation
• Help us make better decisions
• Strengthen our relationships with ourselves and others

**How OWNLY Helps:**
Instead of just recording "good" or "bad" days, OWNLY helps you explore the full spectrum of your emotional experience. Every emotion has wisdom to share - even the difficult ones.

**The Gentle Approach:**
We believe in meeting your emotions with curiosity rather than judgment. There are no "wrong" feelings, only opportunities to understand yourself better.`,
    tips: [
      'Start with just 2-3 check-ins per week',
      'Notice patterns without trying to change them',
      'Be kind to yourself when emotions are intense',
      'Remember: all emotions are temporary'
    ],
    relatedTopics: ['Body-Mind Connection', 'Reading Your Patterns', 'Privacy & Safety']
  },
  {
    id: 'body_mind_connection',
    title: 'Body-Mind Connection',
    subtitle: 'Your Body\'s Wisdom',
    icon: '🧘',
    content: `Your body and mind are deeply connected - they're not separate parts of you, but one integrated system.

**The Body Holds Emotions:**
Have you ever felt:
• Butterflies in your stomach when nervous?
• A heavy feeling in your chest when sad?
• Tension in your shoulders when stressed?

These aren't just metaphors - your body literally holds your emotional experiences.

**Body Mapping in OWNLY:**
The body mapping feature helps you:
• Notice where emotions live in your body
• Understand your body's unique language
• Develop deeper self-awareness
• Connect physical sensations to emotional states

**Why This Matters:**
When you can identify where emotions live in your body, you can:
• Respond to stress more effectively
• Recognize early warning signs
• Develop more compassionate self-care practices
• Build a stronger relationship with your body`,
    tips: [
      'Start with areas that feel most obvious',
      'There are no "right" or "wrong" sensations',
      'Your body\'s language is unique to you',
      'Be patient as you learn to listen'
    ],
    relatedTopics: ['Why Track Moods?', 'Meeting Your Parts', 'Reading Your Patterns']
  },
  {
    id: 'parts_work_basics',
    title: 'Parts Work Basics',
    subtitle: 'Understanding Your Inner World',
    icon: '🌟',
    content: `You are not just one person - you're a beautiful constellation of different parts, each with their own needs, fears, and gifts.

**What Are Parts?**
Think of yourself as having different aspects:
• An Inner Critic that wants you to do well
• An Inner Child that brings joy and creativity
• A Protector that keeps you safe
• A Wise Self that knows what's best for you
• And many more unique to you

**The IFS Approach:**
OWNLY is inspired by Internal Family Systems (IFS) therapy, which teaches that:
• All parts have good intentions
• Even difficult parts are trying to help
• You can develop compassion for all parts of yourself
• Healing happens through understanding, not fighting

**How OWNLY Supports Parts Work:**
• Helps you identify which parts are active
• Shows patterns in how parts interact
• Provides gentle guidance for self-compassion
• Celebrates the wisdom of all your parts`,
    tips: [
      'All parts are welcome here',
      'Even "difficult" parts have wisdom',
      'You don\'t need to change parts, just understand them',
      'Self-compassion is the foundation'
    ],
    relatedTopics: ['Body-Mind Connection', 'Reading Your Patterns', 'Growing Your Garden']
  },
  {
    id: 'reading_patterns',
    title: 'Reading Your Patterns',
    subtitle: 'Understanding Your Insights',
    icon: '📊',
    content: `Your check-ins create a beautiful map of your inner world - patterns that reveal your unique emotional landscape.

**What Patterns Reveal:**
• What triggers different emotional states
• How your body responds to various emotions
• Which parts of you are most active
• Your natural rhythms and cycles
• Growth and progress over time

**OWNLY's Gentle Analysis:**
We look for patterns with curiosity, not judgment:
• No "good" or "bad" patterns
• Every pattern has wisdom to share
• Insights are invitations to understand, not change
• Your growth is celebrated at every stage

**How to Read Your Insights:**
• Start with what feels most true to you
• Notice what surprises or comforts you
• Remember: insights are suggestions, not rules
• Trust your own wisdom above all`,
    tips: [
      'Patterns emerge over time - be patient',
      'Focus on understanding, not changing',
      'Your insights are unique to you',
      'Celebrate small moments of awareness'
    ],
    relatedTopics: ['Why Track Moods?', 'Meeting Your Parts', 'Growing Your Garden']
  },
  {
    id: 'privacy_safety',
    title: 'Privacy & Safety',
    subtitle: 'Your Data, Your Control',
    icon: '🔒',
    content: `Your emotional journey is deeply personal, and we believe you should have complete control over your data.

**Your Privacy Matters:**
• All data is stored locally on your device
• No data is shared without your explicit permission
• You can export or delete your data anytime
• We don't track or analyze your personal information

**Safety Features:**
• Rest Mode for difficult times
• Private entries that stay on your device
• Secure data encryption
• No pressure to share anything you're not ready for

**Your Control:**
• Choose what to track and what to skip
• Decide which insights to explore
• Control who sees your therapeutic summaries
• Set your own pace and boundaries

**Building Trust:**
We believe healing happens in safe spaces. OWNLY is designed to be a gentle, private companion on your journey - never a source of pressure or judgment.`,
    tips: [
      'You can skip any feature that doesn\'t feel right',
      'Rest Mode is always available when you need it',
      'Your data belongs to you completely',
      'Trust your instincts about what to share'
    ],
    relatedTopics: ['Why Track Moods?', 'Body-Mind Connection', 'Parts Work Basics']
  }
];

export default function TherapeuticGuideScreen({ navigation }: TherapeuticGuideScreenProps) {
  const [selectedSection, setSelectedSection] = useState<GuideSection | null>(null);

  const handleSectionPress = (section: GuideSection) => {
    setSelectedSection(section);
  };

  const handleCloseSection = () => {
    setSelectedSection(null);
  };

  const renderSectionCard = (section: GuideSection) => (
    <TouchableOpacity
      key={section.id}
      style={styles.sectionCard}
      onPress={() => handleSectionPress(section)}
    >
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionIcon}>{section.icon}</Text>
        <View style={styles.sectionText}>
          <Text style={styles.sectionTitle}>{section.title}</Text>
          <Text style={styles.sectionSubtitle}>{section.subtitle}</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color="#666" />
      </View>
    </TouchableOpacity>
  );

  const renderSectionDetail = () => {
    if (!selectedSection) return null;

    return (
      <Modal
        visible={!!selectedSection}
        animationType="slide"
        onRequestClose={handleCloseSection}
      >
        <SafeAreaView style={styles.modalContainer}>
          {/* Header */}
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={handleCloseSection} style={styles.closeButton}>
              <Ionicons name="close" size={24} color="#333" />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Understanding OWNLY</Text>
            <View style={styles.placeholder} />
          </View>

          <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
            {/* Section Header */}
            <View style={styles.detailHeader}>
              <Text style={styles.detailIcon}>{selectedSection.icon}</Text>
              <Text style={styles.detailTitle}>{selectedSection.title}</Text>
              <Text style={styles.detailSubtitle}>{selectedSection.subtitle}</Text>
            </View>

            {/* Content */}
            <View style={styles.detailContent}>
              <Text style={styles.detailText}>{selectedSection.content}</Text>
            </View>

            {/* Tips */}
            <View style={styles.tipsContainer}>
              <Text style={styles.tipsTitle}>Gentle Reminders</Text>
              {selectedSection.tips.map((tip, index) => (
                <View key={index} style={styles.tipItem}>
                  <Text style={styles.tipBullet}>•</Text>
                  <Text style={styles.tipText}>{tip}</Text>
                </View>
              ))}
            </View>

            {/* Related Topics */}
            <View style={styles.relatedContainer}>
              <Text style={styles.relatedTitle}>Related Topics</Text>
              <View style={styles.relatedTags}>
                {selectedSection.relatedTopics.map((topic, index) => (
                  <View key={index} style={styles.relatedTag}>
                    <Text style={styles.relatedTagText}>{topic}</Text>
                  </View>
                ))}
              </View>
            </View>
          </ScrollView>
        </SafeAreaView>
      </Modal>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Understanding OWNLY</Text>
        <View style={styles.placeholder} />
      </View>

      {/* Content */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.introContainer}>
          <Text style={styles.introTitle}>Your Therapeutic Companion</Text>
          <Text style={styles.introText}>
            OWNLY is designed to be a gentle guide on your journey of self-discovery and emotional growth. 
            Here you'll find gentle explanations of the concepts and features that support your healing.
          </Text>
        </View>

        <View style={styles.sectionsContainer}>
          {THERAPEUTIC_GUIDE_SECTIONS.map(renderSectionCard)}
        </View>
      </ScrollView>

      {/* Section Detail Modal */}
      {renderSectionDetail()}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  placeholder: {
    width: 32,
  },
  content: {
    flex: 1,
  },
  introContainer: {
    padding: 24,
    backgroundColor: '#fff',
    margin: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  introTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
    marginBottom: 12,
  },
  introText: {
    fontSize: 16,
    lineHeight: 24,
    color: '#666',
  },
  sectionsContainer: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  sectionCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionIcon: {
    fontSize: 32,
    marginRight: 16,
  },
  sectionText: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#666',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  closeButton: {
    padding: 4,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  modalContent: {
    flex: 1,
  },
  detailHeader: {
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#fff',
    margin: 16,
    borderRadius: 12,
  },
  detailIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  detailTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#333',
    marginBottom: 8,
    textAlign: 'center',
  },
  detailSubtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  detailContent: {
    padding: 24,
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
  },
  detailText: {
    fontSize: 16,
    lineHeight: 24,
    color: '#333',
  },
  tipsContainer: {
    padding: 24,
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
  },
  tipsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  tipItem: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  tipBullet: {
    fontSize: 16,
    color: '#3399ff',
    marginRight: 12,
    fontWeight: '600',
  },
  tipText: {
    flex: 1,
    fontSize: 16,
    lineHeight: 22,
    color: '#333',
  },
  relatedContainer: {
    padding: 24,
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 24,
    borderRadius: 12,
  },
  relatedTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  relatedTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  relatedTag: {
    backgroundColor: '#f0f8ff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#3399ff',
  },
  relatedTagText: {
    fontSize: 14,
    color: '#3399ff',
    fontWeight: '500',
  },
}); 