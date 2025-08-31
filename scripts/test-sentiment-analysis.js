#!/usr/bin/env node

/**
 * Test script for local sentiment analysis
 * Usage: node scripts/test-sentiment-analysis.js
 */

const { 
  analyzeSentimentLocal, 
  predictNextMood, 
  initializeSentimentAnalysis,
  testSentimentPerformance,
  getSentimentModelStatus
} = require('../utils/sentimentAnalysis');

// Test texts with known sentiment
const testTexts = [
  "I'm feeling really happy today! Everything is going great.",
  "This is terrible. I'm so frustrated and angry about everything.",
  "I'm okay, just tired and a bit stressed.",
  "I'm grateful for this beautiful day and all the good things in my life.",
  "I'm anxious about the upcoming meeting and worried about the outcome.",
  "I feel calm and peaceful, like everything is in balance.",
  "I'm excited about the new opportunities coming my way!",
  "I'm feeling overwhelmed with all the work and responsibilities.",
  "Today was productive and I accomplished a lot.",
  "I'm sad and disappointed about how things turned out."
];

// Mock check-ins for mood prediction testing
const mockCheckins = [
  {
    id: '1',
    date: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
    mood: 'happy',
    reflection: 'Feeling great today! Had a wonderful conversation with a friend.',
    thoughts: 'Life is good and I\'m grateful for everything.'
  },
  {
    id: '2',
    date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    mood: 'calm',
    reflection: 'Peaceful morning routine. Feeling centered and balanced.',
    thoughts: 'Taking things one step at a time.'
  },
  {
    id: '3',
    date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    mood: 'stressed',
    reflection: 'Work is getting overwhelming. Too many deadlines.',
    thoughts: 'Need to find better ways to manage stress.'
  },
  {
    id: '4',
    date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    mood: 'anxious',
    reflection: 'Worried about the presentation tomorrow.',
    thoughts: 'Hope everything goes well.'
  },
  {
    id: '5',
    date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    mood: 'grateful',
    reflection: 'Received positive feedback today. Feeling appreciated.',
    thoughts: 'Hard work is paying off.'
  },
  {
    id: '6',
    date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    mood: 'excited',
    reflection: 'New project starting! Can\'t wait to begin.',
    thoughts: 'This is going to be amazing!'
  }
];

async function testSentimentAnalysis() {
  console.log('🧠 Testing Local Sentiment Analysis');
  console.log('=====================================\n');
  
  try {
    // Initialize TensorFlow
    console.log('1. Initializing TensorFlow...');
    const initialized = await initializeSentimentAnalysis();
    console.log(`✅ TensorFlow initialized: ${initialized}`);
    
    // Get model status
    const status = getSentimentModelStatus();
    console.log(`📊 Model status:`, status);
    
    // Test sentiment analysis
    console.log('\n2. Testing sentiment analysis...');
    for (let i = 0; i < testTexts.length; i++) {
      const text = testTexts[i];
      const result = await analyzeSentimentLocal(text);
      
      console.log(`\nText ${i + 1}: "${text.substring(0, 50)}..."`);
      console.log(`  Score: ${result.score.toFixed(3)}`);
      console.log(`  Label: ${result.label}`);
      console.log(`  Confidence: ${result.confidence.toFixed(3)}`);
      console.log(`  Magnitude: ${result.magnitude.toFixed(3)}`);
    }
    
    // Test mood prediction
    console.log('\n3. Testing mood prediction...');
    const moodPrediction = await predictNextMood(mockCheckins);
    console.log(`\nPredicted Mood: ${moodPrediction.predictedMood}`);
    console.log(`Confidence: ${moodPrediction.confidence.toFixed(3)}`);
    console.log(`Reasoning: ${moodPrediction.reasoning}`);
    console.log('Alternatives:');
    moodPrediction.alternatives.forEach(alt => {
      console.log(`  - ${alt.mood}: ${alt.probability.toFixed(3)}`);
    });
    
    // Test performance
    console.log('\n4. Testing performance...');
    const performance = await testSentimentPerformance(testTexts);
    console.log(`\nPerformance Results:`);
    console.log(`  Total Time: ${performance.totalTime}ms`);
    console.log(`  Average Time: ${performance.avgTime.toFixed(2)}ms`);
    console.log(`  Success Rate: ${(performance.successRate * 100).toFixed(1)}%`);
    console.log(`  Fallback Rate: ${(performance.fallbackRate * 100).toFixed(1)}%`);
    
    // Performance validation
    console.log('\n5. Performance Validation:');
    if (performance.avgTime < 100) {
      console.log('✅ Average processing time < 100ms: PASS');
    } else {
      console.log('❌ Average processing time >= 100ms: FAIL');
    }
    
    if (performance.successRate > 0.8) {
      console.log('✅ Success rate > 80%: PASS');
    } else {
      console.log('❌ Success rate <= 80%: FAIL');
    }
    
    console.log('\n🎉 Sentiment Analysis Test Complete!');
    
  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

// Run the test
if (require.main === module) {
  testSentimentAnalysis();
}

module.exports = { testSentimentAnalysis }; 