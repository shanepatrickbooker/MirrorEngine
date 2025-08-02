import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, Modal, ScrollView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface LoadTestButtonProps {
  onDataGenerated?: () => void;
}

// Constants from the app
const CHECKINS_KEY = 'checkins';
const BODY_MAPS_KEY = '@OWNLY:bodyMaps';
const PARTS_KEY = '@OWNLY:userParts';
const STREAK_KEY = 'streak';
const TOTAL_CHECKINS_KEY = 'totalCheckins';

// Moods from the app
const moods = [
  { emoji: '😊', value: 'happy', label: 'Happy' },
  { emoji: '😔', value: 'sad', label: 'Sad' },
  { emoji: '😰', value: 'anxious', label: 'Anxious' },
  { emoji: '😡', value: 'angry', label: 'Angry' },
  { emoji: '😌', value: 'calm', label: 'Calm' },
  { emoji: '🤩', value: 'excited', label: 'Excited' },
  { emoji: '😣', value: 'stressed', label: 'Stressed' },
  { emoji: '😴', value: 'tired', label: 'Tired' },
  { emoji: '🙏', value: 'grateful', label: 'Grateful' },
  { emoji: '🥵', value: 'overwhelmed', label: 'Overwhelmed' },
];

// Sample reflections for each mood
const sampleReflections = {
  happy: [
    "Had a great conversation with my best friend today. We laughed about old memories and it reminded me how lucky I am to have such supportive people in my life.",
    "Finished a project I've been working on for weeks. The sense of accomplishment is amazing!",
    "Went for a walk in the park and the weather was perfect. Saw some kids playing and it made me smile.",
    "Got a compliment from my boss about my work. It felt really good to be recognized.",
    "Spent time with my family and we had a wonderful dinner together. These moments are precious.",
    "Learned something new today and it sparked my curiosity. I love that feeling of discovery.",
    "Helped someone with a small problem and they were so grateful. It's amazing how helping others makes you feel good too.",
    "Listened to my favorite music while cooking. The combination of good food and good tunes was perfect.",
    "Received a message from an old friend I haven't heard from in a while. It was such a pleasant surprise.",
    "Watched a beautiful sunset from my window. Nature has a way of putting things in perspective."
  ],
  sad: [
    "I miss my grandmother today. She passed away last year and sometimes the grief hits me unexpectedly.",
    "Had a disagreement with my partner and we haven't resolved it yet. The tension is weighing on me.",
    "I'm feeling lonely even though I'm surrounded by people. It's a strange kind of isolation.",
    "Work has been really challenging lately and I'm not sure if I'm cut out for this role.",
    "I found out a friend is moving away and I'm going to miss them so much.",
    "The weather is gloomy and it's affecting my mood more than usual.",
    "I made a mistake at work and I can't stop thinking about it. I feel like I let everyone down.",
    "I'm homesick for a place that doesn't exist anymore. Everything has changed so much.",
    "I'm worried about my health and the uncertainty is really difficult to handle.",
    "I feel like I'm not making progress on my goals and it's discouraging."
  ],
  anxious: [
    "I have a big presentation tomorrow and I'm worried I'll mess it up. My mind keeps going to worst-case scenarios.",
    "I'm waiting to hear back about a job application and the uncertainty is killing me.",
    "I keep thinking about that awkward conversation I had yesterday. I can't stop replaying it in my head.",
    "I'm worried about money. The bills keep coming and I'm not sure how I'll manage.",
    "I have a doctor's appointment next week and I'm anxious about what they might find.",
    "I'm going to a party where I don't know many people and I'm worried about being awkward.",
    "I keep checking my phone for messages that aren't coming. I'm worried something's wrong.",
    "I have so many deadlines coming up and I'm not sure I can meet them all.",
    "I'm worried about my relationship. Things feel different lately and I don't know why.",
    "I keep having intrusive thoughts about things going wrong. I can't seem to shake them."
  ],
  angry: [
    "My neighbor keeps playing loud music late at night and I'm so frustrated. I've asked them to stop multiple times.",
    "Someone cut me off in traffic and it really got to me. I'm still stewing about it.",
    "I found out someone I trusted has been talking behind my back. I feel so betrayed.",
    "My coworker keeps taking credit for my work and it's infuriating.",
    "I'm angry at myself for making the same mistake again. I should know better by now.",
    "The customer service I received was terrible and I'm still upset about how I was treated.",
    "I'm frustrated with the political situation and feel powerless to change anything.",
    "Someone made a comment about my appearance and it really hurt my feelings.",
    "I'm angry that I have to deal with this problem again. It feels like I'm going in circles.",
    "I'm frustrated with my partner for not understanding how I feel about this situation."
  ],
  calm: [
    "I spent some time meditating this morning and it really helped center me.",
    "I'm sitting by the window watching the rain. There's something peaceful about it.",
    "I took a long bath with some lavender oil and it was exactly what I needed.",
    "I'm reading a book that's really engaging. It's nice to get lost in a story.",
    "I went for a gentle walk and just observed the world around me. No rush, no pressure.",
    "I'm listening to some soft instrumental music and it's creating such a peaceful atmosphere.",
    "I spent time with my cat today. There's something so calming about petting her.",
    "I'm feeling content with where I am right now. Not everything is perfect, but that's okay.",
    "I practiced some deep breathing exercises and it really helped me relax.",
    "I'm grateful for this quiet moment to just be with my thoughts."
  ],
  excited: [
    "I'm going on vacation next week and I can't wait! I've been planning this trip for months.",
    "I just got accepted into the program I applied for! This is a huge step forward.",
    "I'm going to see my favorite band in concert tonight. I'm so excited I can barely sit still.",
    "I'm starting a new job next month and I'm really looking forward to this new chapter.",
    "I'm going to propose to my partner this weekend! I'm nervous but so excited.",
    "I just found out I'm going to be an aunt/uncle! I can't wait to meet the little one.",
    "I'm launching my own business and it's finally happening! All the hard work is paying off.",
    "I'm going to meet up with old friends this weekend. It's been years since we've all been together.",
    "I just got tickets to see my favorite sports team play! This is going to be amazing.",
    "I'm moving to a new city and I'm excited about all the new possibilities."
  ],
  stressed: [
    "I have three major deadlines this week and I'm not sure how I'll get everything done.",
    "My car broke down and I can't afford to fix it right now. I need it for work.",
    "I'm dealing with a difficult client who keeps changing their mind about what they want.",
    "I have to give a presentation to the entire company and I'm really nervous about it.",
    "I'm trying to plan a wedding while working full-time and it's overwhelming.",
    "I have to move apartments in two weeks and I haven't even started packing.",
    "I'm studying for a major exam and I feel like I'm not retaining anything.",
    "I'm dealing with family drama and it's affecting my ability to focus on work.",
    "I have to make a major decision about my career and I'm not sure what to do.",
    "I'm trying to balance work, family, and personal time and it feels impossible."
  ],
  tired: [
    "I didn't sleep well last night and I'm dragging today. Coffee isn't even helping.",
    "I've been working long hours this week and I'm just exhausted.",
    "I stayed up late finishing a project and now I'm paying for it.",
    "I have a cold and it's really taking it out of me.",
    "I've been taking care of a sick family member and it's been physically and emotionally draining.",
    "I've been traveling for work and the jet lag is really getting to me.",
    "I've been exercising a lot lately and my body is telling me to slow down.",
    "I've been dealing with a lot of stress and it's finally catching up with me.",
    "I have a newborn and sleep is a distant memory.",
    "I've been working on a creative project and it's mentally exhausting."
  ],
  grateful: [
    "I'm so grateful for my supportive family. They've been there for me through everything.",
    "I have a roof over my head and food on my table. I know not everyone is so fortunate.",
    "I'm grateful for my health. I know it's something I shouldn't take for granted.",
    "I have amazing friends who make me laugh and support me when I'm down.",
    "I'm grateful for my job, even on the hard days. It provides for my family.",
    "I'm grateful for the beautiful weather today. It's such a gift.",
    "I'm grateful for the opportunity to learn and grow every day.",
    "I'm grateful for my pets. They bring so much joy to my life.",
    "I'm grateful for the small moments of peace and quiet in my busy life.",
    "I'm grateful for the challenges I've faced because they've made me stronger."
  ],
  overwhelmed: [
    "I have so many responsibilities right now and I don't know where to start.",
    "I'm trying to take care of everyone else and I'm forgetting to take care of myself.",
    "I have too many projects going on at once and I'm not doing any of them well.",
    "I'm dealing with multiple crises at the same time and it's too much.",
    "I have to make too many decisions right now and I'm paralyzed by choice.",
    "I'm trying to meet everyone's expectations and I'm falling short everywhere.",
    "I have so many emotions right now and I don't know how to process them all.",
    "I'm trying to plan for the future while dealing with the present and it's overwhelming.",
    "I have too many commitments and I don't know how to say no to any of them.",
    "I'm trying to be everything to everyone and I'm losing myself in the process."
  ]
};

// Sample thoughts for each mood
const sampleThoughts = {
  happy: [
    "I should remember this feeling for when times are tough.",
    "I want to share this joy with others.",
    "This is what life is all about.",
    "I'm going to try to carry this energy into tomorrow.",
    "I feel like I'm exactly where I'm supposed to be."
  ],
  sad: [
    "This too shall pass.",
    "It's okay to not be okay sometimes.",
    "I need to be gentle with myself right now.",
    "Maybe I should reach out to someone.",
    "I'm allowed to feel this way."
  ],
  anxious: [
    "I need to focus on what I can control.",
    "This feeling won't last forever.",
    "I should try some breathing exercises.",
    "I'm probably overthinking this.",
    "I need to take this one step at a time."
  ],
  angry: [
    "I need to process this feeling before I act.",
    "This anger is telling me something important.",
    "I should channel this energy into something productive.",
    "I need to communicate my feelings clearly.",
    "This will pass, but I need to honor my feelings."
  ],
  calm: [
    "I want to remember how this feels.",
    "I should practice this more often.",
    "This is the kind of peace I want to cultivate.",
    "I feel centered and grounded.",
    "This is a good place to be."
  ],
  excited: [
    "I want to savor this anticipation.",
    "I should channel this energy into preparation.",
    "This excitement is contagious.",
    "I'm going to make the most of this opportunity.",
    "I feel alive and energized."
  ],
  stressed: [
    "I need to break this down into smaller tasks.",
    "I should ask for help if I need it.",
    "This stress is temporary.",
    "I need to prioritize what's most important.",
    "I should take breaks when I can."
  ],
  tired: [
    "I need to listen to my body.",
    "Rest is not a luxury, it's a necessity.",
    "I should go to bed early tonight.",
    "It's okay to slow down.",
    "I need to take care of myself."
  ],
  grateful: [
    "I want to express this gratitude more often.",
    "I should tell the people I'm grateful for how I feel.",
    "This gratitude makes everything else feel manageable.",
    "I want to cultivate this feeling daily.",
    "I'm blessed beyond measure."
  ],
  overwhelmed: [
    "I need to ask for help.",
    "I can't do everything at once.",
    "I should focus on one thing at a time.",
    "It's okay to say no to some things.",
    "I need to take care of myself first."
  ]
};

// Body map zones and sensations
const bodyZones = ['head', 'neck', 'shoulders', 'chest', 'stomach', 'back', 'arms', 'legs'];
const bodySensations = ['activated', 'heavy', 'moving', 'quiet'];

// Parts from the app
const starterParts = [
  { id: 'part_worrier', name: 'The Worrier', emoji: '😟' },
  { id: 'part_protector', name: 'The Protector', emoji: '🛡️' },
  { id: 'part_dreamer', name: 'The Dreamer', emoji: '✨' },
  { id: 'part_critic', name: 'The Critic', emoji: '🔍' },
  { id: 'part_child', name: 'The Child', emoji: '🧸' },
];

// Insight prompts
const insightPrompts = [
  { promptId: 'prompt_growth', insightTag: 'growth', prompt: "What's growing in you today?" },
  { promptId: 'prompt_challenge', insightTag: 'challenge', prompt: "What's challenging you right now?" },
  { promptId: 'prompt_gratitude', insightTag: 'gratitude', prompt: "What are you grateful for?" },
  { promptId: 'prompt_connection', insightTag: 'connection', prompt: "How are you connecting with others?" },
  { promptId: 'prompt_self_care', insightTag: 'self_care', prompt: "How are you taking care of yourself?" },
  { promptId: 'prompt_boundaries', insightTag: 'boundaries', prompt: "What boundaries are you setting?" },
  { promptId: 'prompt_learning', insightTag: 'learning', prompt: "What are you learning about yourself?" },
  { promptId: 'prompt_healing', insightTag: 'healing', prompt: "What's healing in you?" },
];

// Helper functions
function getRandomElement(array: any[]) {
  return array[Math.floor(Math.random() * array.length)];
}

function getRandomElements(array: any[], count: number) {
  const shuffled = [...array].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}

function generateBodyMap(entryId: string, timestamp: string) {
  const numZones = Math.floor(Math.random() * 4) + 1; // 1-4 zones
  const zones = getRandomElements(bodyZones, numZones).map(zone => ({
    area: zone,
    sensation: getRandomElement(bodySensations)
  }));
  
  return {
    entryId,
    timestamp,
    zones
  };
}

function generateCheckin(date: Date, index: number) {
  const mood = getRandomElement(moods);
  const reflection = getRandomElement(sampleReflections[mood.value as keyof typeof sampleReflections]);
  const thoughts = getRandomElement(sampleThoughts[mood.value as keyof typeof sampleThoughts]);
  const insightPrompt = Math.random() > 0.7 ? getRandomElement(insightPrompts) : null;
  const partId = Math.random() > 0.6 ? getRandomElement(starterParts).id : null;
  const hasVoice = Math.random() > 0.8;
  const hasBodyMap = Math.random() > 0.7;
  const isRestMode = Math.random() > 0.9;
  
  const entryId = `entry_${date.toISOString()}_${Math.random().toString(36).substr(2, 9)}`;
  
  const checkin = {
    id: entryId,
    date: date.toISOString(),
    mood: mood.value,
    hour: date.getHours(),
    minute: date.getMinutes(),
    reflection,
    thoughts,
    promptUsed: insightPrompt?.promptId,
    insightTags: insightPrompt ? [insightPrompt.insightTag] : [],
    partId,
    quarterMetadata: {
      currentQuarter: Math.floor((date.getMonth() / 3)) + 1,
      currentYear: date.getFullYear(),
      growthFocus: Math.random() > 0.5 ? 'patience' : null,
      quarterReviewCompleted: Math.random() > 0.8 ? new Date(date.getTime() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString() : null,
      daysSinceQuarterReview: Math.random() > 0.8 ? Math.floor(Math.random() * 30) : null
    },
    restMode: isRestMode,
    entryType: hasVoice ? 'voice' : 'text',
    voiceId: hasVoice ? `voice_${entryId}` : null,
    voiceDuration: hasVoice ? Math.floor(Math.random() * 300) + 30 : null, // 30 seconds to 5 minutes
    photos: Math.random() > 0.95 ? ['photo1.jpg', 'photo2.jpg'] : null
  };
  
  return {
    checkin,
    bodyMap: hasBodyMap ? generateBodyMap(entryId, date.toISOString()) : null
  };
}

async function generateLoadTestData() {
  console.log('🚀 Starting load test data generation...');
  
  // Generate data for the last 90 days
  const endDate = new Date();
  const startDate = new Date(endDate.getTime() - (90 * 24 * 60 * 60 * 1000));
  
  const checkins = [];
  const bodyMaps = [];
  const voiceRecordings = [];
  
  // Generate 1-3 check-ins per day for the last 90 days
  for (let day = 0; day < 90; day++) {
    const currentDate = new Date(startDate.getTime() + (day * 24 * 60 * 60 * 1000));
    const numCheckins = Math.floor(Math.random() * 3) + 1; // 1-3 check-ins per day
    
    for (let i = 0; i < numCheckins; i++) {
      // Random time during the day
      const checkinDate = new Date(currentDate);
      checkinDate.setHours(Math.floor(Math.random() * 24));
      checkinDate.setMinutes(Math.floor(Math.random() * 60));
      
      const { checkin, bodyMap } = generateCheckin(checkinDate, checkins.length);
      checkins.push(checkin);
      
      if (bodyMap) {
        bodyMaps.push(bodyMap);
      }
      
      if (checkin.voiceId) {
        voiceRecordings.push({
          id: checkin.voiceId,
          path: `/audio/${checkin.voiceId}.m4a`,
          duration: checkin.voiceDuration,
          timestamp: checkin.date,
          transcribed: Math.random() > 0.3
        });
      }
    }
  }
  
  // Sort check-ins by date
  checkins.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  
  // Generate streak data
  const streakData = {
    currentStreak: Math.floor(Math.random() * 14) + 1,
    lastCheckinDate: checkins[checkins.length - 1]?.date || null,
    longestStreak: Math.floor(Math.random() * 30) + 7,
    totalCheckins: checkins.length
  };
  
  // Generate parts data
  const userParts = [
    ...starterParts,
    {
      id: 'part_creative',
      name: 'The Creative',
      emoji: '🎨',
      description: 'Expresses through art and imagination',
      createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
      isDefault: false
    },
    {
      id: 'part_perfectionist',
      name: 'The Perfectionist',
      emoji: '✨',
      description: 'Strives for excellence',
      createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
      isDefault: false
    }
  ];
  
  console.log(`📊 Generated ${checkins.length} check-ins`);
  console.log(`🗺️ Generated ${bodyMaps.length} body maps`);
  console.log(`🎤 Generated ${voiceRecordings.length} voice recordings`);
  console.log(`🎭 Generated ${userParts.length} parts`);
  console.log(`🔥 Current streak: ${streakData.currentStreak} days`);
  
  // Save data to AsyncStorage
  try {
    await AsyncStorage.setItem(CHECKINS_KEY, JSON.stringify(checkins));
    await AsyncStorage.setItem(BODY_MAPS_KEY, JSON.stringify(bodyMaps));
    await AsyncStorage.setItem(PARTS_KEY, JSON.stringify(userParts));
    await AsyncStorage.setItem(STREAK_KEY, JSON.stringify(streakData));
    await AsyncStorage.setItem(TOTAL_CHECKINS_KEY, checkins.length.toString());
    
    // Save some voice recordings metadata
    if (voiceRecordings.length > 0) {
      await AsyncStorage.setItem('@OWNLY:voiceRecordings', JSON.stringify(voiceRecordings));
    }
    
    console.log('✅ Load test data saved successfully!');
    console.log('\n📈 Data Summary:');
    console.log(`- Total check-ins: ${checkins.length}`);
    console.log(`- Date range: ${startDate.toDateString()} to ${endDate.toDateString()}`);
    console.log(`- Average check-ins per day: ${(checkins.length / 90).toFixed(1)}`);
    console.log(`- Body maps: ${bodyMaps.length} (${((bodyMaps.length / checkins.length) * 100).toFixed(1)}%)`);
    console.log(`- Voice entries: ${voiceRecordings.length} (${((voiceRecordings.length / checkins.length) * 100).toFixed(1)}%)`);
    console.log(`- Parts work: ${checkins.filter(c => c.partId).length} (${((checkins.filter(c => c.partId).length / checkins.length) * 100).toFixed(1)}%)`);
    console.log(`- Rest mode entries: ${checkins.filter(c => c.restMode).length} (${((checkins.filter(c => c.restMode).length / checkins.length) * 100).toFixed(1)}%)`);
    
    // Mood distribution
    const moodCounts: Record<string, number> = {};
    checkins.forEach(c => {
      moodCounts[c.mood] = (moodCounts[c.mood] || 0) + 1;
    });
    console.log('\n😊 Mood Distribution:');
    Object.entries(moodCounts).forEach(([mood, count]) => {
      console.log(`- ${mood}: ${count} (${((count / checkins.length) * 100).toFixed(1)}%)`);
    });
    
    console.log('\n🎯 Features to test:');
    console.log('- Insights and patterns (should now show rich data)');
    console.log('- Body mapping history and statistics');
    console.log('- Parts work tracking and history');
    console.log('- Voice recording playback and transcription');
    console.log('- Streak tracking and milestones');
    console.log('- Rest mode functionality');
    console.log('- Quarterly review data');
    console.log('- Growth garden visualization');
    console.log('- Mood rhythm analysis');
    console.log('- Connection insights');
    console.log('- Advanced analytics');
    
    return {
      checkins: checkins.length,
      bodyMaps: bodyMaps.length,
      voiceRecordings: voiceRecordings.length,
      userParts: userParts.length,
      streakData
    };
    
  } catch (error) {
    console.error('❌ Error saving load test data:', error);
    throw error;
  }
}

export default function LoadTestButton({ onDataGenerated }: LoadTestButtonProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [results, setResults] = useState<any>(null);

  const handleGenerateData = async () => {
    Alert.alert(
      'Generate Test Data',
      'This will create 90 days of realistic check-in data to test app features. This will replace your current data. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Generate',
          style: 'destructive',
          onPress: async () => {
            setIsLoading(true);
            try {
              const result = await generateLoadTestData();
              
              setResults({
                ...result,
                timestamp: new Date().toISOString()
              });
              setShowResults(true);
              
              if (onDataGenerated) {
                onDataGenerated();
              }

              Alert.alert(
                'Success!',
                `Test data has been generated successfully!\n\n📊 ${result.checkins} check-ins\n🗺️ ${result.bodyMaps} body maps\n🎤 ${result.voiceRecordings} voice recordings\n🎭 ${result.userParts} parts\n\nYou can now explore the app with rich data to test all features.`,
                [{ text: 'OK' }]
              );
            } catch (error) {
              console.error('Error generating test data:', error);
              Alert.alert(
                'Error',
                'Failed to generate test data. Please try again.',
                [{ text: 'OK' }]
              );
            } finally {
              setIsLoading(false);
            }
          }
        }
      ]
    );
  };

  const clearAllData = async () => {
    Alert.alert(
      'Clear All Data',
      'This will remove all check-ins, body maps, parts, and other data. This action cannot be undone. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.multiRemove([
                'checkins',
                '@OWNLY:bodyMaps',
                '@OWNLY:userParts',
                'streak',
                'totalCheckins',
                '@OWNLY:voiceRecordings',
                '@OWNLY:insightPatterns',
                '@OWNLY:insightPrompts',
                '@OWNLY:quarterlyReviews',
                '@OWNLY:onboardingState',
                '@OWNLY:settings',
                '@OWNLY:discoveryHints',
                '@OWNLY:featureUsage',
                '@OWNLY:starredInsights',
                '@OWNLY:onboardingSelections',
                '@OWNLY:prioritizedPrompts'
              ]);
              
              Alert.alert(
                'Data Cleared',
                'All app data has been removed.',
                [{ text: 'OK' }]
              );

              if (onDataGenerated) {
                onDataGenerated();
              }
            } catch (error) {
              console.error('Error clearing data:', error);
              Alert.alert(
                'Error',
                'Failed to clear data. Please try again.',
                [{ text: 'OK' }]
              );
            }
          }
        }
      ]
    );
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[styles.button, isLoading && styles.buttonDisabled]}
        onPress={handleGenerateData}
        disabled={isLoading}
      >
        <Text style={styles.buttonText}>
          {isLoading ? 'Generating...' : 'Generate Test Data'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.button, styles.clearButton]}
        onPress={clearAllData}
      >
        <Text style={styles.clearButtonText}>Clear All Data</Text>
      </TouchableOpacity>

      <Modal
        visible={showResults}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowResults(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Test Data Generated</Text>
              <TouchableOpacity
                onPress={() => setShowResults(false)}
                style={styles.closeButton}
              >
                <Text style={styles.closeButtonText}>✕</Text>
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.logsContainer}>
              <Text style={styles.logText}>
                ✅ Test data generated successfully!
              </Text>
              <Text style={styles.logText}>
                📊 {results?.checkins} check-ins created
              </Text>
              <Text style={styles.logText}>
                🗺️ {results?.bodyMaps} body maps generated
              </Text>
              <Text style={styles.logText}>
                🎤 {results?.voiceRecordings} voice recordings
              </Text>
              <Text style={styles.logText}>
                🎭 {results?.userParts} parts created
              </Text>
              <Text style={styles.logText}>
                🔥 Current streak: {results?.streakData?.currentStreak} days
              </Text>
              <Text style={styles.logText}>
                📅 Generated at: {results?.timestamp ? new Date(results.timestamp).toLocaleString() : 'Unknown'}
              </Text>
            </ScrollView>
            
            <TouchableOpacity
              style={styles.closeModalButton}
              onPress={() => setShowResults(false)}
            >
              <Text style={styles.closeModalButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 12,
  },
  button: {
    backgroundColor: '#3399ff',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  clearButton: {
    backgroundColor: '#ff4444',
  },
  clearButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    margin: 20,
    maxHeight: '80%',
    width: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  closeButton: {
    padding: 4,
  },
  closeButtonText: {
    fontSize: 18,
    color: '#666',
  },
  logsContainer: {
    maxHeight: 400,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  logText: {
    fontSize: 14,
    color: '#333',
    marginBottom: 8,
    lineHeight: 20,
  },
  closeModalButton: {
    backgroundColor: '#3399ff',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  closeModalButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
}); 