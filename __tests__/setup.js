/**
 * Test Setup for MirrorEngine
 * 
 * This file configures the testing environment with necessary mocks
 * and global test utilities.
 */

import 'react-native-gesture-handler/jestSetup';

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () => ({
  setItem: jest.fn(),
  getItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
  getAllKeys: jest.fn(),
  multiGet: jest.fn(),
  multiSet: jest.fn(),
  multiRemove: jest.fn(),
}));

// Mock react-native-vector-icons
jest.mock('react-native-vector-icons/Ionicons', () => 'Ionicons');

// Mock react-native-animatable
jest.mock('react-native-animatable', () => ({
  View: 'View',
  Text: 'Text',
  Image: 'Image',
  TouchableOpacity: 'TouchableOpacity',
  createAnimatableComponent: (component) => component,
}));

// Mock @react-navigation
jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    navigate: jest.fn(),
    goBack: jest.fn(),
    push: jest.fn(),
    pop: jest.fn(),
    reset: jest.fn(),
    setOptions: jest.fn(),
  }),
  useRoute: () => ({
    params: {},
  }),
  useFocusEffect: jest.fn(),
  NavigationContainer: ({ children }) => children,
}));

jest.mock('@react-navigation/stack', () => ({
  createStackNavigator: () => ({
    Navigator: ({ children }) => children,
    Screen: ({ children }) => children,
  }),
}));

jest.mock('@react-navigation/bottom-tabs', () => ({
  createBottomTabNavigator: () => ({
    Navigator: ({ children }) => children,
    Screen: ({ children }) => children,
  }),
}));

// Mock sentiment analysis
jest.mock('sentiment', () => {
  return jest.fn().mockImplementation(() => ({
    analyze: jest.fn().mockReturnValue({
      score: 0,
      comparative: 0,
      tokens: [],
      words: [],
      positive: [],
      negative: [],
    }),
  }));
});

// Mock react-native components that might not be available in test environment
jest.mock('react-native/Libraries/Animated/NativeAnimatedHelper');

// Mock Alert
jest.mock('react-native', () => {
  const RN = jest.requireActual('react-native');
  return {
    ...RN,
    Alert: {
      alert: jest.fn(),
    },
    Share: {
      share: jest.fn(),
    },
    Platform: {
      OS: 'ios',
      select: jest.fn((obj) => obj.ios),
    },
    StatusBar: {
      setBarStyle: jest.fn(),
      setHidden: jest.fn(),
    },
  };
});

// Mock DateTimePicker
jest.mock('@react-native-community/datetimepicker', () => 'DateTimePicker');

// Global test utilities
global.console = {
  ...console,
  // Uncomment to ignore a specific log level
  // log: jest.fn(),
  // debug: jest.fn(),
  // info: jest.fn(),
  // warn: jest.fn(),
  error: jest.fn(),
};

// Mock fetch for API calls
global.fetch = jest.fn();

// Mock AsyncStorage with a simple in-memory store
const mockAsyncStorage = {
  store: new Map(),
  setItem: jest.fn((key, value) => {
    return Promise.resolve(mockAsyncStorage.store.set(key, value));
  }),
  getItem: jest.fn((key) => {
    return Promise.resolve(mockAsyncStorage.store.get(key) || null);
  }),
  removeItem: jest.fn((key) => {
    return Promise.resolve(mockAsyncStorage.store.delete(key));
  }),
  clear: jest.fn(() => {
    return Promise.resolve(mockAsyncStorage.store.clear());
  }),
  getAllKeys: jest.fn(() => {
    return Promise.resolve(Array.from(mockAsyncStorage.store.keys()));
  }),
  multiGet: jest.fn((keys) => {
    return Promise.resolve(
      keys.map(key => [key, mockAsyncStorage.store.get(key) || null])
    );
  }),
  multiSet: jest.fn((keyValuePairs) => {
    return Promise.resolve(
      keyValuePairs.forEach(([key, value]) => mockAsyncStorage.store.set(key, value))
    );
  }),
  multiRemove: jest.fn((keys) => {
    return Promise.resolve(
      keys.forEach(key => mockAsyncStorage.store.delete(key))
    );
  }),
};

// Replace the mock with our enhanced version
jest.doMock('@react-native-async-storage/async-storage', () => mockAsyncStorage);

// Test data utilities
export const createMockCheckin = (overrides = {}) => ({
  id: `checkin_${Date.now()}_${Math.random()}`,
  date: new Date().toISOString(),
  mood: 'happy',
  hour: 12,
  minute: 30,
  reflection: 'Today was a great day!',
  thoughts: 'I feel productive and positive.',
  entryType: 'text',
  ...overrides,
});

export const createMockUserProfile = (overrides = {}) => ({
  id: 'user_1',
  name: 'Test User',
  email: 'test@example.com',
  createdAt: new Date().toISOString(),
  stats: {
    totalCheckins: 10,
    currentStreak: 5,
    longestStreak: 7,
    averageMoodScore: 7.5,
  },
  preferences: {
    notifications: true,
    restMode: false,
    theme: 'light',
  },
  ...overrides,
});

export const createMockSettings = (overrides = {}) => ({
  notifications: true,
  restMode: false,
  theme: 'light',
  checkinReminder: '18:00',
  reflectionDepth: 'medium',
  ...overrides,
});

// Helper function to clear all mocks between tests
export const clearAllMocks = () => {
  jest.clearAllMocks();
  mockAsyncStorage.store.clear();
};

// Helper function to set up test data
export const setupTestData = async (checkins = [], settings = {}) => {
  if (checkins.length > 0) {
    await mockAsyncStorage.setItem('checkins', JSON.stringify(checkins));
  }
  if (Object.keys(settings).length > 0) {
    await mockAsyncStorage.setItem('@MirrorEngine:settings', JSON.stringify(settings));
  }
};

// Helper function to get test data
export const getTestData = async () => {
  const checkins = await mockAsyncStorage.getItem('checkins');
  const settings = await mockAsyncStorage.getItem('@MirrorEngine:settings');
  return {
    checkins: checkins ? JSON.parse(checkins) : [],
    settings: settings ? JSON.parse(settings) : {},
  };
};

// Global test timeout
jest.setTimeout(10000); 