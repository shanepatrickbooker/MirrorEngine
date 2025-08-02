#!/usr/bin/env node

/**
 * Generate test data for OWNLY app
 * 
 * Usage:
 * node scripts/generate-test-data.js
 * 
 * This script generates realistic check-in data to test app features
 */

const { generateLoadTestData } = require('../load-test-data');

console.log('🎯 OWNLY Test Data Generator');
console.log('============================\n');

async function main() {
  try {
    await generateLoadTestData();
    console.log('\n🎉 Test data generation completed successfully!');
    console.log('\n📱 Next steps:');
    console.log('1. Open the OWNLY app');
    console.log('2. Navigate to Settings > Testing & Development');
    console.log('3. Tap "Generate Test Data" to load the data into the app');
    console.log('4. Explore all the features with rich test data!');
  } catch (error) {
    console.error('❌ Error generating test data:', error);
    process.exit(1);
  }
}

main(); 