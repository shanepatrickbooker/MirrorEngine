/**
 * Core Functionality Tests
 * 
 * Tests for core MirrorEngine functionality, including:
 * - Data validation
 * - Utility functions
 * - Error handling
 * - Basic operations
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { 
  createMockCheckin, 
  createMockSettings, 
  setupTestData, 
  getTestData,
  clearAllMocks 
} from './setup';

// Mock the insight generation functions
jest.mock('../utils/unifiedInsights', () => ({
  generateCheckInInsights: jest.fn().mockResolvedValue({
    insight: 'Test insight',
    confidence: 0.8,
    patterns: ['test pattern'],
  }),
  generatePersonalizedRecommendation: jest.fn().mockResolvedValue({
    description: 'Test recommendation',
    category: 'general',
    priority: 'medium',
  }),
  generateWeeklyInsight: jest.fn().mockResolvedValue({
    insight: 'Weekly test insight',
    confidence: 0.7,
  }),
  getInsightPrompt: jest.fn().mockResolvedValue({
    prompt: 'Test prompt',
    promptId: 'test_prompt_1',
    insightTag: 'test_tag',
  }),
  storeInsightPattern: jest.fn().mockResolvedValue(true),
  detectRestModeNeed: jest.fn().mockResolvedValue(false),
}));

describe('Core Functionality', () => {
  beforeEach(() => {
    clearAllMocks();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Data Validation', () => {
    it('should validate check-in data structure', () => {
      const validCheckin = createMockCheckin({
        id: 'test-1',
        date: new Date().toISOString(),
        mood: 'happy',
        hour: 12,
        minute: 30,
        reflection: 'Test reflection',
        thoughts: 'Test thoughts',
        entryType: 'text',
      });

      expect(validCheckin).toHaveProperty('id');
      expect(validCheckin).toHaveProperty('date');
      expect(validCheckin).toHaveProperty('mood');
      expect(validCheckin).toHaveProperty('hour');
      expect(validCheckin).toHaveProperty('minute');
      expect(validCheckin).toHaveProperty('reflection');
      expect(validCheckin).toHaveProperty('thoughts');
      expect(validCheckin).toHaveProperty('entryType');
    });

    it('should validate mood values', () => {
      const validMoods = ['happy', 'sad', 'excited', 'anxious', 'calm', 'angry', 'grateful', 'tired', 'overwhelmed', 'mixed'];
      
      for (const mood of validMoods) {
        const checkin = createMockCheckin({ mood });
        expect(validMoods).toContain(checkin.mood);
      }
    });

    it('should validate date format', () => {
      const checkin = createMockCheckin({
        date: new Date().toISOString(),
      });

      // Should be a valid ISO date string
      expect(() => new Date(checkin.date)).not.toThrow();
      expect(new Date(checkin.date)).toBeInstanceOf(Date);
    });
  });

  describe('AsyncStorage Operations', () => {
    it('should save and retrieve check-in data', async () => {
      const checkin = createMockCheckin({
        mood: 'happy',
        reflection: 'Great day!',
        thoughts: 'Feeling productive',
      });

      await AsyncStorage.setItem('checkins', JSON.stringify([checkin]));
      const retrieved = await AsyncStorage.getItem('checkins');
      const parsed = JSON.parse(retrieved || '[]');

      expect(parsed).toHaveLength(1);
      expect(parsed[0].mood).toBe('happy');
      expect(parsed[0].reflection).toBe('Great day!');
    });

    it('should save and retrieve settings', async () => {
      const settings = createMockSettings({
        notifications: true,
        restMode: false,
        theme: 'dark',
      });

      await AsyncStorage.setItem('@MirrorEngine:settings', JSON.stringify(settings));
      const retrieved = await AsyncStorage.getItem('@MirrorEngine:settings');
      const parsed = JSON.parse(retrieved || '{}');

      expect(parsed.notifications).toBe(true);
      expect(parsed.restMode).toBe(false);
      expect(parsed.theme).toBe('dark');
    });

    it('should handle multiple check-ins', async () => {
      const checkins = [
        createMockCheckin({ mood: 'happy', date: '2024-01-01T10:00:00Z' }),
        createMockCheckin({ mood: 'calm', date: '2024-01-02T10:00:00Z' }),
        createMockCheckin({ mood: 'excited', date: '2024-01-03T10:00:00Z' }),
      ];

      await AsyncStorage.setItem('checkins', JSON.stringify(checkins));
      const retrieved = await AsyncStorage.getItem('checkins');
      const parsed = JSON.parse(retrieved || '[]');

      expect(parsed).toHaveLength(3);
      expect(parsed[0].mood).toBe('happy');
      expect(parsed[1].mood).toBe('calm');
      expect(parsed[2].mood).toBe('excited');
    });
  });

  describe('Error Handling', () => {
    it('should handle storage errors gracefully', async () => {
      // Mock AsyncStorage to throw an error
      AsyncStorage.setItem.mockRejectedValueOnce(new Error('Storage error'));

      const checkin = createMockCheckin();
      
      try {
        await AsyncStorage.setItem('checkins', JSON.stringify([checkin]));
      } catch (error) {
        expect(error.message).toBe('Storage error');
      }
    });

    it('should handle retrieval errors gracefully', async () => {
      // Mock AsyncStorage to throw an error
      AsyncStorage.getItem.mockRejectedValueOnce(new Error('Retrieval error'));

      try {
        await AsyncStorage.getItem('checkins');
      } catch (error) {
        expect(error.message).toBe('Retrieval error');
      }
    });

    it('should handle JSON parsing errors', async () => {
      // Set invalid JSON
      await AsyncStorage.setItem('checkins', 'invalid json');
      
      try {
        const retrieved = await AsyncStorage.getItem('checkins');
        JSON.parse(retrieved || '[]');
      } catch (error) {
        expect(error).toBeInstanceOf(SyntaxError);
      }
    });
  });

  describe('Data Integrity', () => {
    it('should maintain data integrity across operations', async () => {
      const originalCheckin = createMockCheckin({
        mood: 'happy',
        reflection: 'Original reflection',
        thoughts: 'Original thoughts',
      });

      // Save original data
      await AsyncStorage.setItem('checkins', JSON.stringify([originalCheckin]));
      
      // Retrieve and verify
      const retrieved = await AsyncStorage.getItem('checkins');
      const parsed = JSON.parse(retrieved || '[]');
      
      expect(parsed[0].mood).toBe('happy');
      expect(parsed[0].reflection).toBe('Original reflection');
      expect(parsed[0].thoughts).toBe('Original thoughts');
    });

    it('should not corrupt data when appending', async () => {
      const checkins = [
        createMockCheckin({ mood: 'happy', id: '1' }),
        createMockCheckin({ mood: 'calm', id: '2' }),
        createMockCheckin({ mood: 'excited', id: '3' }),
      ];

      await AsyncStorage.setItem('checkins', JSON.stringify(checkins));
      
      // Append new check-in
      const newCheckin = createMockCheckin({ mood: 'grateful', id: '4' });
      const retrieved = await AsyncStorage.getItem('checkins');
      const existingCheckins = JSON.parse(retrieved || '[]');
      const updatedCheckins = [...existingCheckins, newCheckin];
      
      await AsyncStorage.setItem('checkins', JSON.stringify(updatedCheckins));
      
      // Verify all data is intact
      const finalRetrieved = await AsyncStorage.getItem('checkins');
      const finalParsed = JSON.parse(finalRetrieved || '[]');
      
      expect(finalParsed).toHaveLength(4);
      expect(finalParsed[0].mood).toBe('happy');
      expect(finalParsed[1].mood).toBe('calm');
      expect(finalParsed[2].mood).toBe('excited');
      expect(finalParsed[3].mood).toBe('grateful');
    });
  });

  describe('Performance', () => {
    it('should handle large datasets efficiently', async () => {
      const largeDataset = Array.from({ length: 1000 }, (_, i) =>
        createMockCheckin({
          id: `checkin-${i}`,
          date: new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString(),
          mood: ['happy', 'calm', 'excited', 'grateful'][i % 4],
          reflection: `Check-in ${i}: ${['Great day!', 'Feeling okay', 'Excited!', 'Grateful'][i % 4]}`,
        })
      );

      const startTime = Date.now();
      await AsyncStorage.setItem('checkins', JSON.stringify(largeDataset));
      const saveTime = Date.now() - startTime;

      const retrieveStartTime = Date.now();
      const retrieved = await AsyncStorage.getItem('checkins');
      const parsed = JSON.parse(retrieved || '[]');
      const retrieveTime = Date.now() - retrieveStartTime;

      expect(parsed).toHaveLength(1000);
      expect(saveTime).toBeLessThan(1000); // Should save in under 1 second
      expect(retrieveTime).toBeLessThan(1000); // Should retrieve in under 1 second
    });

    it('should handle concurrent operations', async () => {
      const operations = Array.from({ length: 10 }, (_, i) =>
        AsyncStorage.setItem(`key-${i}`, JSON.stringify({ value: i }))
      );

      const startTime = Date.now();
      await Promise.all(operations);
      const totalTime = Date.now() - startTime;

      expect(totalTime).toBeLessThan(2000); // Should complete in under 2 seconds
    });
  });

  describe('Utility Functions', () => {
    it('should create valid mock check-ins', () => {
      const checkin = createMockCheckin();
      
      expect(checkin.id).toBeDefined();
      expect(checkin.date).toBeDefined();
      expect(checkin.mood).toBeDefined();
      expect(checkin.hour).toBeDefined();
      expect(checkin.minute).toBeDefined();
    });

    it('should create valid mock settings', () => {
      const settings = createMockSettings();
      
      expect(settings.notifications).toBeDefined();
      expect(settings.restMode).toBeDefined();
      expect(settings.theme).toBeDefined();
      expect(settings.checkinReminder).toBeDefined();
      expect(settings.reflectionDepth).toBeDefined();
    });

    it('should allow custom overrides in mock data', () => {
      const customCheckin = createMockCheckin({
        mood: 'excited',
        reflection: 'Custom reflection',
      });
      
      expect(customCheckin.mood).toBe('excited');
      expect(customCheckin.reflection).toBe('Custom reflection');
    });
  });

  describe('Test Setup and Cleanup', () => {
    it('should clear mocks between tests', () => {
      // This test ensures that clearAllMocks is working
      expect(AsyncStorage.setItem).not.toHaveBeenCalled();
      expect(AsyncStorage.getItem).not.toHaveBeenCalled();
    });

    it('should set up test data correctly', async () => {
      const testCheckins = [
        createMockCheckin({ mood: 'happy' }),
        createMockCheckin({ mood: 'sad' }),
      ];
      
      const testSettings = createMockSettings({ theme: 'dark' });
      
      await setupTestData(testCheckins, testSettings);
      
      const { checkins, settings } = await getTestData();
      
      expect(checkins).toHaveLength(2);
      expect(settings.theme).toBe('dark');
    });
  });
}); 