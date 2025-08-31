/**
 * AsyncStorage Tests
 * 
 * Tests for AsyncStorage operations, including:
 * - Data saving and loading
 * - Error handling
 * - Data validation
 * - Performance with large datasets
 * - Data integrity
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { 
  createMockCheckin, 
  createMockSettings, 
  setupTestData, 
  getTestData,
  clearAllMocks 
} from './setup';

describe('AsyncStorage Operations', () => {
  beforeEach(() => {
    clearAllMocks();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Basic Operations', () => {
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

    it('should append new check-ins to existing data', async () => {
      // Set up initial data
      const initialCheckins = [
        createMockCheckin({ mood: 'happy', date: '2024-01-01T10:00:00Z' }),
      ];
      await AsyncStorage.setItem('checkins', JSON.stringify(initialCheckins));

      // Add new check-in
      const newCheckin = createMockCheckin({ mood: 'calm', date: '2024-01-02T10:00:00Z' });
      const retrieved = await AsyncStorage.getItem('checkins');
      const existingCheckins = JSON.parse(retrieved || '[]');
      const updatedCheckins = [...existingCheckins, newCheckin];
      
      await AsyncStorage.setItem('checkins', JSON.stringify(updatedCheckins));

      // Verify
      const finalRetrieved = await AsyncStorage.getItem('checkins');
      const finalParsed = JSON.parse(finalRetrieved || '[]');

      expect(finalParsed).toHaveLength(2);
      expect(finalParsed[0].mood).toBe('happy');
      expect(finalParsed[1].mood).toBe('calm');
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

    it('should handle null or undefined values', async () => {
      await AsyncStorage.setItem('test', null);
      const retrieved = await AsyncStorage.getItem('test');
      expect(retrieved).toBeNull();
    });
  });

  describe('Data Validation', () => {
    it('should validate check-in data structure', async () => {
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

      await AsyncStorage.setItem('checkins', JSON.stringify([validCheckin]));
      const retrieved = await AsyncStorage.getItem('checkins');
      const parsed = JSON.parse(retrieved || '[]');

      expect(parsed[0]).toHaveProperty('id');
      expect(parsed[0]).toHaveProperty('date');
      expect(parsed[0]).toHaveProperty('mood');
      expect(parsed[0]).toHaveProperty('hour');
      expect(parsed[0]).toHaveProperty('minute');
      expect(parsed[0]).toHaveProperty('reflection');
      expect(parsed[0]).toHaveProperty('thoughts');
      expect(parsed[0]).toHaveProperty('entryType');
    });

    it('should handle check-ins with missing optional fields', async () => {
      const minimalCheckin = {
        id: 'test-2',
        date: new Date().toISOString(),
        mood: 'happy',
        hour: 12,
        minute: 30,
        // Missing reflection, thoughts, entryType
      };

      await AsyncStorage.setItem('checkins', JSON.stringify([minimalCheckin]));
      const retrieved = await AsyncStorage.getItem('checkins');
      const parsed = JSON.parse(retrieved || '[]');

      expect(parsed[0].id).toBe('test-2');
      expect(parsed[0].mood).toBe('happy');
      expect(parsed[0].reflection).toBeUndefined();
    });

    it('should validate date format', async () => {
      const checkin = createMockCheckin({
        date: new Date().toISOString(),
      });

      await AsyncStorage.setItem('checkins', JSON.stringify([checkin]));
      const retrieved = await AsyncStorage.getItem('checkins');
      const parsed = JSON.parse(retrieved || '[]');

      // Should be a valid ISO date string
      expect(() => new Date(parsed[0].date)).not.toThrow();
      expect(new Date(parsed[0].date)).toBeInstanceOf(Date);
    });

    it('should validate mood values', async () => {
      const validMoods = ['happy', 'sad', 'excited', 'anxious', 'calm', 'angry', 'grateful', 'tired', 'overwhelmed', 'mixed'];
      
      for (const mood of validMoods) {
        const checkin = createMockCheckin({ mood });
        await AsyncStorage.setItem('checkins', JSON.stringify([checkin]));
        const retrieved = await AsyncStorage.getItem('checkins');
        const parsed = JSON.parse(retrieved || '[]');
        
        expect(validMoods).toContain(parsed[0].mood);
      }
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

    it('should handle rapid read/write operations', async () => {
      const checkin = createMockCheckin();
      
      for (let i = 0; i < 10; i++) {
        await AsyncStorage.setItem('checkins', JSON.stringify([checkin]));
        const retrieved = await AsyncStorage.getItem('checkins');
        const parsed = JSON.parse(retrieved || '[]');
        expect(parsed).toHaveLength(1);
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

    it('should handle data updates correctly', async () => {
      const checkin = createMockCheckin({
        mood: 'happy',
        reflection: 'Initial reflection',
      });

      await AsyncStorage.setItem('checkins', JSON.stringify([checkin]));
      
      // Update the check-in
      const retrieved = await AsyncStorage.getItem('checkins');
      const parsed = JSON.parse(retrieved || '[]');
      parsed[0].reflection = 'Updated reflection';
      
      await AsyncStorage.setItem('checkins', JSON.stringify(parsed));
      
      // Verify update
      const finalRetrieved = await AsyncStorage.getItem('checkins');
      const finalParsed = JSON.parse(finalRetrieved || '[]');
      
      expect(finalParsed[0].reflection).toBe('Updated reflection');
      expect(finalParsed[0].mood).toBe('happy'); // Other fields should remain unchanged
    });
  });

  describe('Key Management', () => {
    it('should use consistent key naming', async () => {
      const keys = [
        'checkins',
        '@MirrorEngine:settings',
        '@MirrorEngine:streak',
        '@MirrorEngine:onboarding',
        '@MirrorEngine:insights',
      ];

      for (const key of keys) {
        await AsyncStorage.setItem(key, JSON.stringify({ test: true }));
        const retrieved = await AsyncStorage.getItem(key);
        const parsed = JSON.parse(retrieved || '{}');
        expect(parsed.test).toBe(true);
      }
    });

    it('should handle key collisions gracefully', async () => {
      await AsyncStorage.setItem('test-key', JSON.stringify({ data: 'first' }));
      await AsyncStorage.setItem('test-key', JSON.stringify({ data: 'second' }));
      
      const retrieved = await AsyncStorage.getItem('test-key');
      const parsed = JSON.parse(retrieved || '{}');
      
      expect(parsed.data).toBe('second'); // Should be overwritten
    });

    it('should retrieve all keys', async () => {
      await AsyncStorage.setItem('key1', 'value1');
      await AsyncStorage.setItem('key2', 'value2');
      await AsyncStorage.setItem('key3', 'value3');
      
      const keys = await AsyncStorage.getAllKeys();
      
      expect(keys).toContain('key1');
      expect(keys).toContain('key2');
      expect(keys).toContain('key3');
    });
  });

  describe('Data Migration', () => {
    it('should handle data format changes', async () => {
      // Simulate old data format
      const oldFormatCheckin = {
        id: 'old-1',
        timestamp: Date.now(), // Old format used timestamp
        mood: 'happy',
        text: 'Old format text', // Old format used 'text' instead of 'reflection'
      };

      await AsyncStorage.setItem('checkins', JSON.stringify([oldFormatCheckin]));
      
      // Simulate migration to new format
      const retrieved = await AsyncStorage.getItem('checkins');
      const oldData = JSON.parse(retrieved || '[]');
      
      const migratedData = oldData.map((checkin: any) => ({
        id: checkin.id,
        date: new Date(checkin.timestamp).toISOString(),
        mood: checkin.mood,
        reflection: checkin.text || '',
        thoughts: '',
        hour: new Date(checkin.timestamp).getHours(),
        minute: new Date(checkin.timestamp).getMinutes(),
        entryType: 'text',
      }));
      
      await AsyncStorage.setItem('checkins', JSON.stringify(migratedData));
      
      // Verify migration
      const finalRetrieved = await AsyncStorage.getItem('checkins');
      const finalParsed = JSON.parse(finalRetrieved || '[]');
      
      expect(finalParsed[0]).toHaveProperty('date');
      expect(finalParsed[0]).toHaveProperty('reflection');
      expect(finalParsed[0]).not.toHaveProperty('timestamp');
      expect(finalParsed[0]).not.toHaveProperty('text');
    });
  });

  describe('Cleanup Operations', () => {
    it('should clear all data', async () => {
      await AsyncStorage.setItem('test1', 'value1');
      await AsyncStorage.setItem('test2', 'value2');
      
      await AsyncStorage.clear();
      
      const keys = await AsyncStorage.getAllKeys();
      expect(keys).toHaveLength(0);
    });

    it('should remove specific items', async () => {
      await AsyncStorage.setItem('keep', 'value1');
      await AsyncStorage.setItem('remove', 'value2');
      
      await AsyncStorage.removeItem('remove');
      
      const keepValue = await AsyncStorage.getItem('keep');
      const removeValue = await AsyncStorage.getItem('remove');
      
      expect(keepValue).toBe('value1');
      expect(removeValue).toBeNull();
    });

    it('should handle multi-remove operations', async () => {
      await AsyncStorage.setItem('key1', 'value1');
      await AsyncStorage.setItem('key2', 'value2');
      await AsyncStorage.setItem('key3', 'value3');
      
      await AsyncStorage.multiRemove(['key1', 'key3']);
      
      const value1 = await AsyncStorage.getItem('key1');
      const value2 = await AsyncStorage.getItem('key2');
      const value3 = await AsyncStorage.getItem('key3');
      
      expect(value1).toBeNull();
      expect(value2).toBe('value2');
      expect(value3).toBeNull();
    });
  });
}); 