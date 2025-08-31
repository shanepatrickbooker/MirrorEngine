#!/usr/bin/env node

/**
 * Script to generate 1000+ test check-ins for testing pagination performance
 * Usage: node scripts/generate-pagination-test-data.js
 */

const fs = require('fs');
const path = require('path');

// Configuration
const TOTAL_CHECKINS = 1200; // Generate 1200 check-ins
const START_DATE = new Date('2023-01-01'); // Start from January 1, 2023
const END_DATE = new Date(); // End today

// Mood options with realistic distribution
const moods = [
  { value: 'happy', weight: 0.25 },
  { value: 'calm', weight: 0.20 },
  { value: 'content', weight: 0.15 },
  { value: 'grateful', weight: 0.10 },
  { value: 'excited', weight: 0.08 },
  { value: 'okay', weight: 0.08 },
  { value: 'neutral', weight: 0.05 },
  { value: 'tired', weight: 0.04 },
  { value: 'stressed', weight: 0.03 },
  { value: 'anxious', weight: 0.01 },
  { value: 'sad', weight: 0.01 }
];

// Reflection templates
const reflectionTemplates = [
  "Feeling {mood} today. {context}",
  "Today was {context}. I'm feeling {mood} about it.",
  "Reflecting on {context}. My mood is {mood}.",
  "Had a {context} day. Feeling {mood} now.",
  "Thinking about {context}. I feel {mood}.",
  "Today's highlight: {context}. Mood: {mood}.",
  "Processing {context}. Current state: {mood}.",
  "Noticed {context} today. Feeling {mood}.",
  "Today brought {context}. I'm {mood}.",
  "Reflecting on {context}. My energy is {mood}."
];

// Context options
const contexts = [
  "productive work session",
  "good conversation with a friend",
  "peaceful morning routine",
  "challenging meeting",
  "creative breakthrough",
  "helping someone in need",
  "learning something new",
  "quality time with family",
  "accomplishing a goal",
  "receiving positive feedback",
  "overcoming an obstacle",
  "enjoying nature",
  "deep conversation",
  "successful presentation",
  "supporting a colleague",
  "personal growth moment",
  "meaningful connection",
  "achieving a milestone",
  "finding clarity",
  "practicing self-care"
];

// Entry types with weights
const entryTypes = [
  { value: 'text', weight: 0.7 },
  { value: 'voice', weight: 0.2 },
  { value: 'photo', weight: 0.1 }
];

// Helper functions
function getRandomWeightedChoice(options) {
  const totalWeight = options.reduce((sum, option) => sum + option.weight, 0);
  let random = Math.random() * totalWeight;
  
  for (const option of options) {
    random -= option.weight;
    if (random <= 0) {
      return option.value;
    }
  }
  
  return options[0].value;
}

function getRandomFromArray(array) {
  return array[Math.floor(Math.random() * array.length)];
}

function generateRandomDate(start, end) {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

function generateCheckin(index) {
  const date = generateRandomDate(START_DATE, END_DATE);
  const mood = getRandomWeightedChoice(moods);
  const entryType = getRandomWeightedChoice(entryTypes);
  const context = getRandomFromArray(contexts);
  const reflectionTemplate = getRandomFromArray(reflectionTemplates);
  
  // Generate reflection text
  const reflection = reflectionTemplate
    .replace('{mood}', mood)
    .replace('{context}', context);
  
  // Generate thoughts (sometimes)
  const thoughts = Math.random() > 0.7 ? 
    `Additional thoughts: ${getRandomFromArray([
      "Need to follow up on this.",
      "Want to explore this further.",
      "This feels important to remember.",
      "Should discuss this with someone.",
      "Feels like progress.",
      "Interesting pattern emerging.",
      "Grateful for this experience.",
      "Learning from this.",
      "Building on this momentum.",
      "Processing this slowly."
    ])}` : null;
  
  // Generate time (realistic distribution throughout the day)
  const hour = Math.floor(Math.random() * 24);
  const minute = Math.floor(Math.random() * 60);
  
  // Generate additional features
  const hasBodyMap = Math.random() > 0.8;
  const hasPartId = Math.random() > 0.9;
  const isRestMode = Math.random() > 0.95;
  
  const checkin = {
    id: `checkin_${Date.now()}_${index}`,
    date: date.toISOString(),
    mood,
    reflection,
    thoughts,
    hour,
    minute,
    entryType,
    bodyMap: hasBodyMap ? {
      sensations: {
        head: Math.random() > 0.5 ? 'tension' : null,
        chest: Math.random() > 0.5 ? 'warmth' : null,
        stomach: Math.random() > 0.5 ? 'butterflies' : null
      }
    } : null,
    partId: hasPartId ? getRandomFromArray([
      'inner-critic',
      'inner-child',
      'perfectionist',
      'protector',
      'people-pleaser'
    ]) : null,
    restMode: isRestMode
  };
  
  return checkin;
}

function generateTestData() {
  console.log('🚀 Generating pagination test data...');
  console.log(`📊 Target: ${TOTAL_CHECKINS} check-ins`);
  console.log(`📅 Date range: ${START_DATE.toDateString()} to ${END_DATE.toDateString()}`);
  
  const checkins = [];
  
  for (let i = 0; i < TOTAL_CHECKINS; i++) {
    const checkin = generateCheckin(i);
    checkins.push(checkin);
    
    if ((i + 1) % 100 === 0) {
      console.log(`✅ Generated ${i + 1} check-ins...`);
    }
  }
  
  // Sort by date (newest first)
  checkins.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  
  // Save to file
  const outputPath = path.join(__dirname, '..', 'pagination-test-data.json');
  fs.writeFileSync(outputPath, JSON.stringify(checkins, null, 2));
  
  // Generate statistics
  const moodCounts = {};
  const entryTypeCounts = {};
  const bodyMapCount = checkins.filter(c => c.bodyMap).length;
  const partWorkCount = checkins.filter(c => c.partId).length;
  const restModeCount = checkins.filter(c => c.restMode).length;
  
  checkins.forEach(checkin => {
    moodCounts[checkin.mood] = (moodCounts[checkin.mood] || 0) + 1;
    entryTypeCounts[checkin.entryType] = (entryTypeCounts[checkin.entryType] || 0) + 1;
  });
  
  console.log('\n📈 Generated Data Summary:');
  console.log(`- Total check-ins: ${checkins.length}`);
  console.log(`- Date range: ${checkins[checkins.length - 1].date.split('T')[0]} to ${checkins[0].date.split('T')[0]}`);
  console.log(`- Body maps: ${bodyMapCount} (${((bodyMapCount / checkins.length) * 100).toFixed(1)}%)`);
  console.log(`- Voice entries: ${entryTypeCounts.voice || 0} (${(((entryTypeCounts.voice || 0) / checkins.length) * 100).toFixed(1)}%)`);
  console.log(`- Photo entries: ${entryTypeCounts.photo || 0} (${(((entryTypeCounts.photo || 0) / checkins.length) * 100).toFixed(1)}%)`);
  console.log(`- Parts work: ${partWorkCount} (${((partWorkCount / checkins.length) * 100).toFixed(1)}%)`);
  console.log(`- Rest mode: ${restModeCount} (${((restModeCount / checkins.length) * 100).toFixed(1)}%)`);
  
  console.log('\n😊 Mood Distribution:');
  Object.entries(moodCounts)
    .sort((a, b) => b[1] - a[1])
    .forEach(([mood, count]) => {
      console.log(`- ${mood}: ${count} (${((count / checkins.length) * 100).toFixed(1)}%)`);
    });
  
  console.log(`\n💾 Data saved to: ${outputPath}`);
  console.log('\n🎯 Ready for pagination testing!');
  console.log('\n📋 To load this data into the app:');
  console.log('1. Copy the contents of pagination-test-data.json');
  console.log('2. Replace the checkins array in AsyncStorage');
  console.log('3. Test the CheckinHistoryScreen with 1000+ entries');
  
  return checkins;
}

// Run the script
if (require.main === module) {
  generateTestData();
}

module.exports = { generateTestData }; 