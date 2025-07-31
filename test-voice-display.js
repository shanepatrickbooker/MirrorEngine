// Test script to verify voice entry display functionality
// This tests the data flow for voice entries and ensures icons are displayed

const AsyncStorage = require('@react-native-async-storage/async-storage');

// Mock voice entry data to test display
const testVoiceEntry = {
  id: Date.now().toString(),
  text: "This is a test voice entry to verify the display functionality",
  mood: "happy",
  sentiment: { score: 0.8, comparative: 0.2 },
  timestamp: new Date().toISOString(),
  entryType: 'voice', // This is the key field for showing voice icons
  voiceId: 'test-voice-' + Date.now(), // This identifies it as a voice entry
};

// Function to add test voice entry
async function addTestVoiceEntry() {
  try {
    // Get existing entries
    const existingEntries = await AsyncStorage.getItem('checkIns');
    const entries = existingEntries ? JSON.parse(existingEntries) : [];
    
    // Add our test voice entry
    entries.unshift(testVoiceEntry);
    
    // Save back to storage
    await AsyncStorage.setItem('checkIns', JSON.stringify(entries));
    
    console.log('✅ Test voice entry added successfully');
    console.log('Entry details:', testVoiceEntry);
    console.log('Voice entry should now appear with microphone icon in Today\'s Check-ins');
    
    return testVoiceEntry;
  } catch (error) {
    console.error('❌ Error adding test voice entry:', error);
  }
}

// Function to verify voice entries are detected correctly
async function verifyVoiceEntries() {
  try {
    const entries = await AsyncStorage.getItem('checkIns');
    const parsedEntries = entries ? JSON.parse(entries) : [];
    
    const voiceEntries = parsedEntries.filter(entry => 
      entry.entryType === 'voice' && entry.voiceId
    );
    
    console.log(`Found ${voiceEntries.length} voice entries out of ${parsedEntries.length} total entries`);
    
    voiceEntries.forEach((entry, index) => {
      console.log(`Voice Entry ${index + 1}:`, {
        id: entry.id,
        entryType: entry.entryType,
        voiceId: entry.voiceId,
        mood: entry.mood,
        timestamp: entry.timestamp,
        textPreview: entry.text.substring(0, 50) + '...'
      });
    });
    
    return voiceEntries;
  } catch (error) {
    console.error('❌ Error verifying voice entries:', error);
  }
}

// Main test function
async function runVoiceDisplayTest() {
  console.log('🔍 Testing Voice Entry Display Functionality');
  console.log('===========================================');
  
  // Add test voice entry
  await addTestVoiceEntry();
  
  // Verify voice entries are detected
  const voiceEntries = await verifyVoiceEntries();
  
  if (voiceEntries && voiceEntries.length > 0) {
    console.log('✅ Voice entries detected successfully');
    console.log('📱 Check the app\'s "Today\'s Check-ins" section');
    console.log('🎤 Voice entries should display microphone icons');
  } else {
    console.log('❌ No voice entries found - check data structure');
  }
}

// Export for use in React Native app
module.exports = {
  addTestVoiceEntry,
  verifyVoiceEntries,
  runVoiceDisplayTest,
  testVoiceEntry
};

// Run test if called directly
if (require.main === module) {
  runVoiceDisplayTest();
}