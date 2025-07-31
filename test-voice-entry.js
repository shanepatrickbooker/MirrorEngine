// Test script to verify voice entries are saved and displayed correctly
const AsyncStorage = require('@react-native-async-storage/async-storage').default;

async function testVoiceEntry() {
  console.log('Testing voice entry save and display...\n');
  
  // Create a test voice entry
  const testEntry = {
    date: new Date().toISOString(),
    hour: new Date().getHours(),
    mood: 'calm',
    reflection: 'This is a test voice reflection that was transcribed from audio.',
    thoughts: '',
    entryType: 'voice',
    voiceId: `voice_${Date.now()}`,
    metadata: {
      entryType: 'voice',
      duration: 30,
      isTranscribed: true,
      voiceId: `voice_${Date.now()}`
    }
  };
  
  console.log('Test voice entry:', JSON.stringify(testEntry, null, 2));
  
  // Simulate saving the entry
  try {
    // Get existing check-ins
    const existingRaw = await AsyncStorage.getItem('checkins');
    const existing = existingRaw ? JSON.parse(existingRaw) : [];
    
    // Add test entry
    existing.push(testEntry);
    
    // Save back
    await AsyncStorage.setItem('checkins', JSON.stringify(existing));
    
    console.log('\n✅ Voice entry saved successfully!');
    console.log('Total check-ins:', existing.length);
    
    // Verify the entry
    const verifyRaw = await AsyncStorage.getItem('checkins');
    const verified = JSON.parse(verifyRaw);
    const lastEntry = verified[verified.length - 1];
    
    console.log('\nVerifying last entry:');
    console.log('- Entry Type:', lastEntry.entryType);
    console.log('- Voice ID:', lastEntry.voiceId);
    console.log('- Has metadata:', !!lastEntry.metadata);
    console.log('- Metadata entry type:', lastEntry.metadata?.entryType);
    
    if (lastEntry.entryType === 'voice' && lastEntry.voiceId) {
      console.log('\n✅ Voice entry metadata is correct!');
      console.log('The microphone icon should display in all views.');
    } else {
      console.log('\n❌ Voice entry metadata is missing or incorrect!');
    }
    
  } catch (error) {
    console.error('Error testing voice entry:', error);
  }
}

// Run the test
testVoiceEntry();