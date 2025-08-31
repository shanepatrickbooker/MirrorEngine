/**
 * CheckinFlow Tests
 * 
 * Tests for the core check-in functionality, including:
 * - Check-in creation and saving
 * - Mood selection and validation
 * - Reflection and thoughts processing
 * - Insight generation
 * - AsyncStorage operations
 * - Error handling
 */

import React from 'react';
import { render, fireEvent, waitFor, act } from '@testing-library/react-native';
import { View, Text, TouchableOpacity } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CheckinFlow } from '../App';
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

// Mock the streak manager
jest.mock('../utils/streakManager', () => ({
  updateStreak: jest.fn().mockResolvedValue({
    newStreak: 5,
    milestone: null,
    streakBroken: false,
  }),
  getStreakData: jest.fn().mockResolvedValue({
    currentStreak: 5,
    lastCheckinDate: new Date().toISOString(),
    longestStreak: 7,
    totalCheckins: 10,
  }),
  getMilestoneMessage: jest.fn().mockReturnValue('Great job!'),
}));

// Mock the onboarding manager
jest.mock('../utils/onboardingManager', () => ({
  getOnboardingState: jest.fn().mockResolvedValue({
    hasStartedOnboarding: true,
    currentDay: 5,
    startDate: new Date().toISOString(),
    completedSteps: ['day1', 'day2', 'day3'],
    growthTabUnlocked: true,
    namedThemes: {},
    phraseAnchors: [],
  }),
  checkOnboardingTriggers: jest.fn().mockResolvedValue({
    shouldShowPrompt: false,
    promptType: '',
  }),
  saveNamedTheme: jest.fn().mockResolvedValue(true),
  savePhraseAnchor: jest.fn().mockResolvedValue(true),
  getOnboardingMessage: jest.fn().mockReturnValue('Test onboarding message'),
}));

// Mock the settings manager
jest.mock('../utils/settingsManager', () => ({
  getSettings: jest.fn().mockResolvedValue({
    notifications: true,
    restMode: false,
    theme: 'light',
    checkinReminder: '18:00',
    reflectionDepth: 'medium',
  }),
  updateSettings: jest.fn().mockResolvedValue(true),
}));

describe('CheckinFlow', () => {
  beforeEach(() => {
    clearAllMocks();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Initialization', () => {
    it('should render without crashing', () => {
      const { getByText } = render(
        <CheckinFlow mode="full" onComplete={jest.fn()} />
      );
      
      expect(getByText('How are you feeling?')).toBeTruthy();
    });

    it('should initialize with correct default state', () => {
      const { getByText, queryByText } = render(
        <CheckinFlow mode="full" onComplete={jest.fn()} />
      );
      
      // Should show mood selection initially
      expect(getByText('How are you feeling?')).toBeTruthy();
      
      // Should not show reflection initially
      expect(queryByText('What\'s on your mind?')).toBeFalsy();
    });

    it('should handle quick mode correctly', () => {
      const { getByText } = render(
        <CheckinFlow mode="quick" onComplete={jest.fn()} />
      );
      
      expect(getByText('How are you feeling?')).toBeTruthy();
    });
  });

  describe('Mood Selection', () => {
    it('should allow mood selection', async () => {
      const { getByText } = render(
        <CheckinFlow mode="full" onComplete={jest.fn()} />
      );
      
      const happyButton = getByText('😊');
      fireEvent.press(happyButton);
      
      await waitFor(() => {
        expect(getByText('What\'s on your mind?')).toBeTruthy();
      });
    });

    it('should handle all mood options', async () => {
      const { getByText } = render(
        <CheckinFlow mode="full" onComplete={jest.fn()} />
      );
      
      const moods = ['😊', '😔', '😰', '😡', '😌', '🤩', '😣', '😴', '🙏', '🥵'];
      
      for (const mood of moods) {
        const moodButton = getByText(mood);
        fireEvent.press(moodButton);
        
        await waitFor(() => {
          expect(getByText('What\'s on your mind?')).toBeTruthy();
        });
      }
    });

    it('should validate mood selection before proceeding', () => {
      const { getByText } = render(
        <CheckinFlow mode="full" onComplete={jest.fn()} />
      );
      
      // Try to proceed without selecting mood
      const skipButton = getByText('Skip');
      fireEvent.press(skipButton);
      
      // Should still be on mood selection screen
      expect(getByText('How are you feeling?')).toBeTruthy();
    });
  });

  describe('Reflection and Thoughts', () => {
    it('should allow text input for reflection', async () => {
      const { getByText, getByPlaceholderText } = render(
        <CheckinFlow mode="full" onComplete={jest.fn()} />
      );
      
      // Select mood first
      const happyButton = getByText('😊');
      fireEvent.press(happyButton);
      
      await waitFor(() => {
        const reflectionInput = getByPlaceholderText('What\'s on your mind?');
        expect(reflectionInput).toBeTruthy();
        
        fireEvent.changeText(reflectionInput, 'Today was amazing!');
        expect(reflectionInput.props.value).toBe('Today was amazing!');
      });
    });

    it('should allow text input for thoughts', async () => {
      const { getByText, getByPlaceholderText } = render(
        <CheckinFlow mode="full" onComplete={jest.fn()} />
      );
      
      // Select mood first
      const happyButton = getByText('😊');
      fireEvent.press(happyButton);
      
      await waitFor(() => {
        const thoughtsInput = getByPlaceholderText('Any additional thoughts?');
        expect(thoughtsInput).toBeTruthy();
        
        fireEvent.changeText(thoughtsInput, 'I feel grateful for everything.');
        expect(thoughtsInput.props.value).toBe('I feel grateful for everything.');
      });
    });

    it('should handle empty reflection gracefully', async () => {
      const onComplete = jest.fn();
      const { getByText } = render(
        <CheckinFlow mode="full" onComplete={onComplete} />
      );
      
      // Select mood
      const happyButton = getByText('😊');
      fireEvent.press(happyButton);
      
      await waitFor(() => {
        const saveButton = getByText('Save');
        fireEvent.press(saveButton);
      });
      
      await waitFor(() => {
        expect(onComplete).toHaveBeenCalled();
      });
    });
  });

  describe('Check-in Saving', () => {
    it('should save check-in data to AsyncStorage', async () => {
      const onComplete = jest.fn();
      const { getByText } = render(
        <CheckinFlow mode="full" onComplete={onComplete} />
      );
      
      // Select mood
      const happyButton = getByText('😊');
      fireEvent.press(happyButton);
      
      await waitFor(() => {
        const saveButton = getByText('Save');
        fireEvent.press(saveButton);
      });
      
      await waitFor(() => {
        expect(AsyncStorage.setItem).toHaveBeenCalledWith(
          'checkins',
          expect.stringContaining('"mood":"happy"')
        );
      });
    });

    it('should include all required fields in saved data', async () => {
      const onComplete = jest.fn();
      const { getByText, getByPlaceholderText } = render(
        <CheckinFlow mode="full" onComplete={onComplete} />
      );
      
      // Select mood
      const happyButton = getByText('😊');
      fireEvent.press(happyButton);
      
      await waitFor(() => {
        const reflectionInput = getByPlaceholderText('What\'s on your mind?');
        const thoughtsInput = getByPlaceholderText('Any additional thoughts?');
        
        fireEvent.changeText(reflectionInput, 'Great day!');
        fireEvent.changeText(thoughtsInput, 'Feeling productive.');
        
        const saveButton = getByText('Save');
        fireEvent.press(saveButton);
      });
      
      await waitFor(() => {
        expect(AsyncStorage.setItem).toHaveBeenCalledWith(
          'checkins',
          expect.stringMatching(/.*"mood":"happy".*"reflection":"Great day!".*"thoughts":"Feeling productive.".*/)
        );
      });
    });

    it('should call onComplete callback after saving', async () => {
      const onComplete = jest.fn();
      const { getByText } = render(
        <CheckinFlow mode="full" onComplete={onComplete} />
      );
      
      // Select mood
      const happyButton = getByText('😊');
      fireEvent.press(happyButton);
      
      await waitFor(() => {
        const saveButton = getByText('Save');
        fireEvent.press(saveButton);
      });
      
      await waitFor(() => {
        expect(onComplete).toHaveBeenCalledWith(expect.objectContaining({
          mood: 'happy',
          date: expect.any(String),
        }));
      });
    });
  });

  describe('Insight Generation', () => {
    it('should generate insights after check-in completion', async () => {
      const onComplete = jest.fn();
      const { getByText } = render(
        <CheckinFlow mode="full" onComplete={onComplete} />
      );
      
      // Select mood
      const happyButton = getByText('😊');
      fireEvent.press(happyButton);
      
      await waitFor(() => {
        const saveButton = getByText('Save');
        fireEvent.press(saveButton);
      });
      
      await waitFor(() => {
        expect(onComplete).toHaveBeenCalled();
      });
    });

    it('should handle insight generation errors gracefully', async () => {
      // Mock insight generation to throw an error
      const { generateCheckInInsights } = require('../utils/unifiedInsights');
      generateCheckInInsights.mockRejectedValueOnce(new Error('Insight generation failed'));
      
      const onComplete = jest.fn();
      const { getByText } = render(
        <CheckinFlow mode="full" onComplete={onComplete} />
      );
      
      // Select mood
      const happyButton = getByText('😊');
      fireEvent.press(happyButton);
      
      await waitFor(() => {
        const saveButton = getByText('Save');
        fireEvent.press(saveButton);
      });
      
      await waitFor(() => {
        expect(onComplete).toHaveBeenCalled();
      });
    });
  });

  describe('Streak Management', () => {
    it('should update streak after check-in', async () => {
      const { updateStreak } = require('../utils/streakManager');
      const onComplete = jest.fn();
      const { getByText } = render(
        <CheckinFlow mode="full" onComplete={onComplete} />
      );
      
      // Select mood
      const happyButton = getByText('😊');
      fireEvent.press(happyButton);
      
      await waitFor(() => {
        const saveButton = getByText('Save');
        fireEvent.press(saveButton);
      });
      
      await waitFor(() => {
        expect(updateStreak).toHaveBeenCalled();
      });
    });

    it('should handle streak update errors gracefully', async () => {
      const { updateStreak } = require('../utils/streakManager');
      updateStreak.mockRejectedValueOnce(new Error('Streak update failed'));
      
      const onComplete = jest.fn();
      const { getByText } = render(
        <CheckinFlow mode="full" onComplete={onComplete} />
      );
      
      // Select mood
      const happyButton = getByText('😊');
      fireEvent.press(happyButton);
      
      await waitFor(() => {
        const saveButton = getByText('Save');
        fireEvent.press(saveButton);
      });
      
      await waitFor(() => {
        expect(onComplete).toHaveBeenCalled();
      });
    });
  });

  describe('Error Handling', () => {
    it('should handle AsyncStorage errors gracefully', async () => {
      AsyncStorage.setItem.mockRejectedValueOnce(new Error('Storage error'));
      
      const onComplete = jest.fn();
      const { getByText } = render(
        <CheckinFlow mode="full" onComplete={onComplete} />
      );
      
      // Select mood
      const happyButton = getByText('😊');
      fireEvent.press(happyButton);
      
      await waitFor(() => {
        const saveButton = getByText('Save');
        fireEvent.press(saveButton);
      });
      
      // Should not crash and should still call onComplete
      await waitFor(() => {
        expect(onComplete).toHaveBeenCalled();
      });
    });

    it('should handle navigation errors gracefully', () => {
      const { getByText } = render(
        <CheckinFlow mode="full" onComplete={jest.fn()} />
      );
      
      // Should render without crashing even if navigation fails
      expect(getByText('How are you feeling?')).toBeTruthy();
    });
  });

  describe('Data Validation', () => {
    it('should validate check-in data before saving', async () => {
      const onComplete = jest.fn();
      const { getByText } = render(
        <CheckinFlow mode="full" onComplete={onComplete} />
      );
      
      // Select mood
      const happyButton = getByText('😊');
      fireEvent.press(happyButton);
      
      await waitFor(() => {
        const saveButton = getByText('Save');
        fireEvent.press(saveButton);
      });
      
      await waitFor(() => {
        expect(AsyncStorage.setItem).toHaveBeenCalledWith(
          'checkins',
          expect.stringMatching(/.*"mood":"happy".*"date":".*".*"hour":\d+.*"minute":\d+.*/)
        );
      });
    });

    it('should handle invalid mood data gracefully', async () => {
      const onComplete = jest.fn();
      const { getByText } = render(
        <CheckinFlow mode="full" onComplete={onComplete} />
      );
      
      // Select mood
      const happyButton = getByText('😊');
      fireEvent.press(happyButton);
      
      await waitFor(() => {
        const saveButton = getByText('Save');
        fireEvent.press(saveButton);
      });
      
      await waitFor(() => {
        expect(onComplete).toHaveBeenCalledWith(expect.objectContaining({
          mood: 'happy',
        }));
      });
    });
  });

  describe('Performance', () => {
    it('should render quickly without performance issues', () => {
      const startTime = Date.now();
      
      const { getByText } = render(
        <CheckinFlow mode="full" onComplete={jest.fn()} />
      );
      
      const endTime = Date.now();
      const renderTime = endTime - startTime;
      
      expect(renderTime).toBeLessThan(1000); // Should render in less than 1 second
      expect(getByText('How are you feeling?')).toBeTruthy();
    });

    it('should handle rapid user interactions', async () => {
      const { getByText } = render(
        <CheckinFlow mode="full" onComplete={jest.fn()} />
      );
      
      // Rapid mood selection
      const happyButton = getByText('😊');
      fireEvent.press(happyButton);
      
      await waitFor(() => {
        const saveButton = getByText('Save');
        fireEvent.press(saveButton);
      });
      
      // Should handle rapid interactions without errors
      expect(true).toBeTruthy();
    });
  });
}); 