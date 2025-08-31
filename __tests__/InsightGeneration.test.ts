/**
 * Insight Generation Tests
 * 
 * Tests for insight generation functionality, including:
 * - Insight generation with various data amounts
 * - Pattern detection
 * - Recommendation generation
 * - Error handling for insight generation
 * - Performance with large datasets
 */

import {
  generateCheckInInsights,
  generateMeaningfulInsights,
  generateRecommendations,
  getPersonalizedInsight,
  generateWeeklyInsight,
  generatePersonalizedRecommendation,
} from '../utils/unifiedInsights';
import { 
  createMockCheckin, 
  setupTestData, 
  getTestData,
  clearAllMocks 
} from './setup';

describe('Insight Generation', () => {
  beforeEach(() => {
    clearAllMocks();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Check-in Insights', () => {
    it('should generate insights for a single check-in', async () => {
      const checkin = createMockCheckin({
        mood: 'happy',
        reflection: 'Today was amazing! I accomplished so much.',
        thoughts: 'I feel productive and positive about the future.',
      });

      const insight = await generateCheckInInsights(checkin);

      expect(insight).toBeDefined();
      expect(insight.insight).toBeTruthy();
      expect(insight.confidence).toBeGreaterThan(0);
      expect(insight.confidence).toBeLessThanOrEqual(1);
    });

    it('should handle check-ins with minimal data', async () => {
      const checkin = createMockCheckin({
        mood: 'happy',
        reflection: '',
        thoughts: '',
      });

      const insight = await generateCheckInInsights(checkin);

      expect(insight).toBeDefined();
      expect(insight.insight).toBeTruthy();
    });

    it('should handle check-ins with negative moods', async () => {
      const checkin = createMockCheckin({
        mood: 'sad',
        reflection: 'Today was really difficult. I feel overwhelmed.',
        thoughts: 'I need to take better care of myself.',
      });

      const insight = await generateCheckInInsights(checkin);

      expect(insight).toBeDefined();
      expect(insight.insight).toBeTruthy();
      expect(insight.guidance).toBeTruthy();
    });

    it('should handle check-ins with mixed emotions', async () => {
      const checkin = createMockCheckin({
        mood: 'mixed',
        reflection: 'I had some great moments but also some challenges.',
        thoughts: 'Overall, I feel okay but could be better.',
      });

      const insight = await generateCheckInInsights(checkin);

      expect(insight).toBeDefined();
      expect(insight.insight).toBeTruthy();
    });
  });

  describe('Meaningful Insights', () => {
    it('should generate insights for a week of data', async () => {
      const weekData = [
        createMockCheckin({ mood: 'happy', date: '2024-01-01T10:00:00Z' }),
        createMockCheckin({ mood: 'calm', date: '2024-01-02T10:00:00Z' }),
        createMockCheckin({ mood: 'excited', date: '2024-01-03T10:00:00Z' }),
        createMockCheckin({ mood: 'happy', date: '2024-01-04T10:00:00Z' }),
        createMockCheckin({ mood: 'tired', date: '2024-01-05T10:00:00Z' }),
        createMockCheckin({ mood: 'grateful', date: '2024-01-06T10:00:00Z' }),
        createMockCheckin({ mood: 'happy', date: '2024-01-07T10:00:00Z' }),
      ];

      const insights = await generateMeaningfulInsights(weekData);

      expect(insights).toBeDefined();
      expect(insights.insight).toBeTruthy();
      expect(insights.patterns).toBeDefined();
    });

    it('should handle empty data gracefully', async () => {
      const insights = await generateMeaningfulInsights([]);

      expect(insights).toBeDefined();
      expect(insights.insight).toBeTruthy();
    });

    it('should handle single day data', async () => {
      const singleDayData = [
        createMockCheckin({ mood: 'happy', date: '2024-01-01T10:00:00Z' }),
      ];

      const insights = await generateMeaningfulInsights(singleDayData);

      expect(insights).toBeDefined();
      expect(insights.insight).toBeTruthy();
    });

    it('should detect mood patterns', async () => {
      const patternData = [
        createMockCheckin({ mood: 'happy', date: '2024-01-01T10:00:00Z' }),
        createMockCheckin({ mood: 'happy', date: '2024-01-02T10:00:00Z' }),
        createMockCheckin({ mood: 'happy', date: '2024-01-03T10:00:00Z' }),
        createMockCheckin({ mood: 'sad', date: '2024-01-04T10:00:00Z' }),
        createMockCheckin({ mood: 'sad', date: '2024-01-05T10:00:00Z' }),
        createMockCheckin({ mood: 'happy', date: '2024-01-06T10:00:00Z' }),
        createMockCheckin({ mood: 'happy', date: '2024-01-07T10:00:00Z' }),
      ];

      const insights = await generateMeaningfulInsights(patternData);

      expect(insights).toBeDefined();
      expect(insights.patterns).toBeDefined();
      expect(insights.patterns.length).toBeGreaterThan(0);
    });
  });

  describe('Recommendations', () => {
    it('should generate recommendations for various data amounts', async () => {
      const testCases = [
        { count: 1, description: 'single check-in' },
        { count: 7, description: 'week of data' },
        { count: 30, description: 'month of data' },
        { count: 100, description: 'large dataset' },
      ];

      for (const testCase of testCases) {
        const checkins = Array.from({ length: testCase.count }, (_, i) =>
          createMockCheckin({
            mood: ['happy', 'calm', 'excited', 'grateful'][i % 4],
            date: new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString(),
          })
        );

        const recommendations = await generateRecommendations(checkins);

        expect(recommendations).toBeDefined();
        expect(Array.isArray(recommendations)).toBe(true);
        expect(recommendations.length).toBeGreaterThan(0);

        // Each recommendation should have required fields
        recommendations.forEach(rec => {
          expect(rec.description).toBeTruthy();
          expect(rec.category).toBeTruthy();
          expect(rec.priority).toBeTruthy();
        });
      }
    });

    it('should handle empty check-ins array', async () => {
      const recommendations = await generateRecommendations([]);

      expect(recommendations).toBeDefined();
      expect(Array.isArray(recommendations)).toBe(true);
    });

    it('should generate personalized recommendations', async () => {
      const checkins = [
        createMockCheckin({ mood: 'stressed', reflection: 'Work is overwhelming' }),
        createMockCheckin({ mood: 'anxious', reflection: 'I worry about deadlines' }),
        createMockCheckin({ mood: 'tired', reflection: 'Not sleeping well' }),
      ];

      const recommendation = await getPersonalizedInsight(checkins);

      expect(recommendation).toBeDefined();
      expect(recommendation.description).toBeTruthy();
    });

    it('should generate weekly insights', async () => {
      const weekData = [
        createMockCheckin({ mood: 'happy', date: '2024-01-01T10:00:00Z' }),
        createMockCheckin({ mood: 'calm', date: '2024-01-02T10:00:00Z' }),
        createMockCheckin({ mood: 'excited', date: '2024-01-03T10:00:00Z' }),
        createMockCheckin({ mood: 'happy', date: '2024-01-04T10:00:00Z' }),
        createMockCheckin({ mood: 'tired', date: '2024-01-05T10:00:00Z' }),
        createMockCheckin({ mood: 'grateful', date: '2024-01-06T10:00:00Z' }),
        createMockCheckin({ mood: 'happy', date: '2024-01-07T10:00:00Z' }),
      ];

      const weeklyInsight = await generateWeeklyInsight(weekData);

      expect(weeklyInsight).toBeDefined();
      expect(weeklyInsight.insight).toBeTruthy();
      expect(weeklyInsight.confidence).toBeGreaterThan(0);
    });

    it('should generate personalized recommendations with context', async () => {
      const checkins = [
        createMockCheckin({ 
          mood: 'happy', 
          reflection: 'Great workout today!',
          thoughts: 'Exercise really helps my mood'
        }),
        createMockCheckin({ 
          mood: 'excited', 
          reflection: 'Finished a big project',
          thoughts: 'I feel accomplished'
        }),
        createMockCheckin({ 
          mood: 'grateful', 
          reflection: 'Spent time with family',
          thoughts: 'Relationships are important'
        }),
      ];

      const recommendation = await generatePersonalizedRecommendation(checkins);

      expect(recommendation).toBeDefined();
      expect(recommendation.description).toBeTruthy();
      expect(recommendation.category).toBeTruthy();
      expect(recommendation.priority).toBeTruthy();
    });
  });

  describe('Pattern Detection', () => {
    it('should detect mood cycles', async () => {
      const cycleData = [
        createMockCheckin({ mood: 'happy', date: '2024-01-01T10:00:00Z' }),
        createMockCheckin({ mood: 'excited', date: '2024-01-02T10:00:00Z' }),
        createMockCheckin({ mood: 'calm', date: '2024-01-03T10:00:00Z' }),
        createMockCheckin({ mood: 'tired', date: '2024-01-04T10:00:00Z' }),
        createMockCheckin({ mood: 'sad', date: '2024-01-05T10:00:00Z' }),
        createMockCheckin({ mood: 'anxious', date: '2024-01-06T10:00:00Z' }),
        createMockCheckin({ mood: 'happy', date: '2024-01-07T10:00:00Z' }),
      ];

      const insights = await generateMeaningfulInsights(cycleData);

      expect(insights.patterns).toBeDefined();
      expect(insights.patterns.length).toBeGreaterThan(0);
    });

    it('should detect time-based patterns', async () => {
      const timePatternData = [
        createMockCheckin({ mood: 'tired', hour: 6, date: '2024-01-01T06:00:00Z' }),
        createMockCheckin({ mood: 'tired', hour: 6, date: '2024-01-02T06:00:00Z' }),
        createMockCheckin({ mood: 'tired', hour: 6, date: '2024-01-03T06:00:00Z' }),
        createMockCheckin({ mood: 'excited', hour: 18, date: '2024-01-01T18:00:00Z' }),
        createMockCheckin({ mood: 'excited', hour: 18, date: '2024-01-02T18:00:00Z' }),
        createMockCheckin({ mood: 'excited', hour: 18, date: '2024-01-03T18:00:00Z' }),
      ];

      const insights = await generateMeaningfulInsights(timePatternData);

      expect(insights.patterns).toBeDefined();
    });

    it('should detect theme patterns', async () => {
      const themeData = [
        createMockCheckin({ 
          mood: 'stressed', 
          reflection: 'Work deadline approaching',
          thoughts: 'Need to focus on project'
        }),
        createMockCheckin({ 
          mood: 'anxious', 
          reflection: 'Meeting with boss tomorrow',
          thoughts: 'Hope it goes well'
        }),
        createMockCheckin({ 
          mood: 'overwhelmed', 
          reflection: 'Too many tasks at work',
          thoughts: 'Need to prioritize'
        }),
      ];

      const insights = await generateMeaningfulInsights(themeData);

      expect(insights.patterns).toBeDefined();
    });
  });

  describe('Performance with Large Datasets', () => {
    it('should handle large datasets efficiently', async () => {
      const largeDataset = Array.from({ length: 1000 }, (_, i) =>
        createMockCheckin({
          mood: ['happy', 'calm', 'excited', 'grateful', 'tired', 'sad'][i % 6],
          date: new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString(),
          reflection: `Check-in ${i}: ${['Great day!', 'Feeling okay', 'Excited!', 'Grateful', 'Tired', 'Sad'][i % 6]}`,
        })
      );

      const startTime = Date.now();
      const recommendations = await generateRecommendations(largeDataset);
      const endTime = Date.now();

      expect(recommendations).toBeDefined();
      expect(Array.isArray(recommendations)).toBe(true);
      expect(endTime - startTime).toBeLessThan(5000); // Should complete in under 5 seconds
    });

    it('should handle very large datasets without memory issues', async () => {
      const veryLargeDataset = Array.from({ length: 5000 }, (_, i) =>
        createMockCheckin({
          mood: ['happy', 'calm', 'excited', 'grateful', 'tired', 'sad'][i % 6],
          date: new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString(),
        })
      );

      const startTime = Date.now();
      const insights = await generateMeaningfulInsights(veryLargeDataset);
      const endTime = Date.now();

      expect(insights).toBeDefined();
      expect(endTime - startTime).toBeLessThan(10000); // Should complete in under 10 seconds
    });
  });

  describe('Error Handling', () => {
    it('should handle malformed check-in data', async () => {
      const malformedCheckin = {
        id: 'test',
        date: 'invalid-date',
        mood: null,
        reflection: undefined,
      };

      const insight = await generateCheckInInsights(malformedCheckin);

      expect(insight).toBeDefined();
      expect(insight.insight).toBeTruthy();
    });

    it('should handle check-ins with missing fields', async () => {
      const incompleteCheckin = {
        id: 'test',
        date: new Date().toISOString(),
        // Missing mood, reflection, thoughts
      };

      const insight = await generateCheckInInsights(incompleteCheckin);

      expect(insight).toBeDefined();
      expect(insight.insight).toBeTruthy();
    });

    it('should handle null or undefined input', async () => {
      const insight = await generateCheckInInsights(null);
      expect(insight).toBeDefined();

      const recommendations = await generateRecommendations(undefined);
      expect(recommendations).toBeDefined();
    });

    it('should handle empty strings in text fields', async () => {
      const emptyCheckin = createMockCheckin({
        reflection: '',
        thoughts: '',
      });

      const insight = await generateCheckInInsights(emptyCheckin);

      expect(insight).toBeDefined();
      expect(insight.insight).toBeTruthy();
    });
  });

  describe('Data Quality', () => {
    it('should generate consistent insights for similar data', async () => {
      const similarCheckins = [
        createMockCheckin({ mood: 'happy', reflection: 'Great day!' }),
        createMockCheckin({ mood: 'happy', reflection: 'Amazing day!' }),
        createMockCheckin({ mood: 'happy', reflection: 'Wonderful day!' }),
      ];

      const insights = await Promise.all(
        similarCheckins.map(checkin => generateCheckInInsights(checkin))
      );

      // All insights should be generated successfully
      insights.forEach(insight => {
        expect(insight).toBeDefined();
        expect(insight.insight).toBeTruthy();
      });
    });

    it('should handle diverse mood data', async () => {
      const diverseMoods = ['happy', 'sad', 'excited', 'anxious', 'calm', 'angry', 'grateful', 'tired', 'overwhelmed', 'mixed'];
      
      const checkins = diverseMoods.map(mood => 
        createMockCheckin({ mood, reflection: `Feeling ${mood} today` })
      );

      const insights = await Promise.all(
        checkins.map(checkin => generateCheckInInsights(checkin))
      );

      insights.forEach(insight => {
        expect(insight).toBeDefined();
        expect(insight.insight).toBeTruthy();
      });
    });

    it('should handle long text inputs', async () => {
      const longReflection = 'A'.repeat(1000); // Very long reflection
      const checkin = createMockCheckin({
        mood: 'happy',
        reflection: longReflection,
        thoughts: 'Additional thoughts that are also quite long and detailed about various aspects of the day and how I feel about different things that happened.',
      });

      const insight = await generateCheckInInsights(checkin);

      expect(insight).toBeDefined();
      expect(insight.insight).toBeTruthy();
    });
  });
}); 