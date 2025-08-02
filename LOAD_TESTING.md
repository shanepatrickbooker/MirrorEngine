# Load Testing for OWNLY App

This document explains how to use the load testing functionality to generate realistic test data for the OWNLY app.

## Overview

The load testing system generates 90 days of realistic check-in data to help test and demonstrate all app features. This includes:

- **Check-in entries** with various moods, reflections, and thoughts
- **Body mapping data** with different zones and sensations
- **Parts work** with internal family systems
- **Voice recordings** metadata
- **Streak tracking** and milestones
- **Quarterly review data**
- **Rest mode entries**
- **Insight prompts** and tags

## Quick Start

### Option 1: Using the App (Recommended)

1. Open the OWNLY app
2. Navigate to **Settings**
3. Scroll down to **Testing & Development**
4. Tap **"Generate Test Data"**
5. Confirm the action
6. Wait for the data to be generated
7. Explore all app features with rich test data!

### Option 2: Command Line

```bash
# Generate test data from command line
node scripts/generate-test-data.js
```

Then use the app to load the generated data.

## Generated Data

### Check-ins (180-270 entries)
- **Date range**: Last 90 days
- **Frequency**: 1-3 check-ins per day
- **Moods**: All 10 mood types with realistic distribution
- **Reflections**: Contextual, meaningful text for each mood
- **Thoughts**: Additional insights and observations
- **Entry types**: Text (80%) and voice (20%)

### Body Maps (70% of entries)
- **Zones**: head, neck, shoulders, chest, stomach, back, arms, legs
- **Sensations**: activated, heavy, moving, quiet
- **Patterns**: 1-4 zones per entry

### Parts Work (60% of entries)
- **Default parts**: Worrier, Protector, Dreamer, Critic, Child
- **Custom parts**: Creative, Perfectionist
- **Usage patterns**: Realistic distribution across parts

### Voice Recordings (20% of entries)
- **Duration**: 30 seconds to 5 minutes
- **Transcription**: 70% transcribed
- **Metadata**: Proper file paths and timestamps

### Streak Data
- **Current streak**: 1-14 days
- **Longest streak**: 7-37 days
- **Total check-ins**: Matches generated data

## Features to Test

With the generated data, you can now test:

### Core Features
- ✅ **Home Screen**: Rich check-in history and insights
- ✅ **Insights Screen**: Pattern detection and analysis
- ✅ **Progress Screen**: Growth tracking and statistics
- ✅ **Settings Screen**: Data management and preferences

### Advanced Features
- ✅ **Body Mapping**: History, statistics, and visualization
- ✅ **Parts Work**: Internal family systems tracking
- ✅ **Voice Recordings**: Playback and transcription
- ✅ **Quarterly Reviews**: Growth focus and reflection
- ✅ **Rest Mode**: Gentle, non-evaluative space
- ✅ **Growth Garden**: Visual growth representation
- ✅ **Mood Rhythm**: Temporal pattern analysis
- ✅ **Connection Insights**: Relationship patterns
- ✅ **Advanced Analytics**: Deep pattern analysis

### Discovery Features
- ✅ **Discovery Hints**: Contextual feature suggestions
- ✅ **Help System**: In-app guidance
- ✅ **Feature Unlocks**: Progressive feature access
- ✅ **Onboarding**: Personalized guidance

## Data Structure

### Check-in Entry
```typescript
{
  id: string;
  date: string; // ISO date
  mood: string; // happy, sad, anxious, etc.
  hour: number;
  minute: number;
  reflection: string;
  thoughts: string;
  promptUsed?: string;
  insightTags?: string[];
  partId?: string;
  quarterMetadata: {
    currentQuarter: number;
    currentYear: number;
    growthFocus?: string;
    quarterReviewCompleted?: string;
    daysSinceQuarterReview?: number;
  };
  restMode: boolean;
  entryType: 'text' | 'voice';
  voiceId?: string;
  voiceDuration?: number;
  photos?: string[];
}
```

### Body Map
```typescript
{
  entryId: string;
  timestamp: string;
  zones: Array<{
    area: 'head' | 'neck' | 'shoulders' | 'chest' | 'stomach' | 'back' | 'arms' | 'legs';
    sensation: 'activated' | 'heavy' | 'moving' | 'quiet';
  }>;
}
```

### Part
```typescript
{
  id: string;
  name: string;
  emoji: string;
  description?: string;
  createdAt: string;
  isDefault: boolean;
}
```

## Mood Distribution

The generated data includes realistic mood distribution:

- **Happy**: 15-20%
- **Calm**: 12-18%
- **Grateful**: 10-15%
- **Stressed**: 12-16%
- **Tired**: 10-14%
- **Anxious**: 8-12%
- **Sad**: 6-10%
- **Excited**: 5-8%
- **Angry**: 4-6%
- **Overwhelmed**: 3-5%

## Customization

### Modifying Data Generation

Edit `load-test-data.js` to customize:

- **Time period**: Change `90` days to desired range
- **Frequency**: Modify `numCheckins` per day
- **Mood distribution**: Adjust probabilities in `generateCheckin`
- **Feature usage**: Change percentages for body maps, parts, voice
- **Content**: Add more sample reflections and thoughts

### Adding New Features

To add new data types:

1. Define the data structure
2. Add generation logic to `generateCheckin`
3. Update storage keys and save logic
4. Add to the summary statistics

## Troubleshooting

### Data Not Loading
- Check that AsyncStorage is working
- Verify the app has proper permissions
- Restart the app after generating data

### Features Not Showing
- Ensure the feature is unlocked (check progressive features)
- Verify data exists for the feature
- Check console logs for errors

### Performance Issues
- Large datasets may cause slow loading
- Consider reducing the time period
- Implement pagination for large lists

## Development Notes

### Testing Strategy
1. **Empty state**: Test with no data
2. **Minimal data**: Test with 1-5 entries
3. **Rich data**: Test with generated dataset
4. **Edge cases**: Test with unusual data patterns

### Data Validation
- All dates are valid ISO strings
- Moods match the defined enum
- Body map zones and sensations are valid
- Part IDs reference existing parts

### Storage Keys
- `checkins`: Main check-in data
- `@OWNLY:bodyMaps`: Body mapping data
- `@OWNLY:userParts`: Parts work data
- `streak`: Streak tracking data
- `@OWNLY:voiceRecordings`: Voice metadata

## Contributing

When adding new features that need test data:

1. Update the data generation script
2. Add realistic sample content
3. Update this documentation
4. Test with the generated data

## Support

For issues with load testing:

1. Check the console logs for errors
2. Verify AsyncStorage permissions
3. Try clearing all data and regenerating
4. Check that all required dependencies are installed 