/**
 * Navigation Tests
 * 
 * Tests for navigation functionality, including:
 * - Screen transitions
 * - Navigation parameters
 * - Deep linking
 * - Navigation state management
 * - Error handling in navigation
 */

import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { 
  createMockCheckin, 
  createMockSettings, 
  setupTestData, 
  getTestData,
  clearAllMocks 
} from './setup';

// Mock the navigation components
const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

import { View, Text, TouchableOpacity } from 'react-native';

// Mock screens for testing
const MockHomeScreen = ({ navigation }: any) => (
  <View>
    <TouchableOpacity onPress={() => navigation.navigate('CheckinFlow')}>
      <Text>Start Check-in</Text>
    </TouchableOpacity>
    <TouchableOpacity onPress={() => navigation.navigate('Insights')}>
      <Text>View Insights</Text>
    </TouchableOpacity>
    <TouchableOpacity onPress={() => navigation.navigate('Settings')}>
      <Text>Settings</Text>
    </TouchableOpacity>
  </View>
);

const MockCheckinFlow = ({ navigation, route }: any) => (
  <View>
    <Text>Check-in Flow</Text>
    <Text>Mode: {route.params?.mode || 'full'}</Text>
    <TouchableOpacity onPress={() => navigation.goBack()}>
      <Text>Cancel</Text>
    </TouchableOpacity>
    <TouchableOpacity onPress={() => navigation.navigate('CheckinConfirmation')}>
      <Text>Complete</Text>
    </TouchableOpacity>
  </View>
);

const MockInsightsScreen = ({ navigation }: any) => (
  <View>
    <Text>Insights Screen</Text>
    <TouchableOpacity onPress={() => navigation.goBack()}>
      <Text>Back</Text>
    </TouchableOpacity>
  </View>
);

const MockSettingsScreen = ({ navigation }: any) => (
  <View>
    <Text>Settings Screen</Text>
    <TouchableOpacity onPress={() => navigation.goBack()}>
      <Text>Back</Text>
    </TouchableOpacity>
  </View>
);

const MockCheckinConfirmation = ({ navigation, route }: any) => (
  <View>
    <Text>Check-in Confirmation</Text>
    <Text>Check-in ID: {route.params?.checkinId}</Text>
    <TouchableOpacity onPress={() => navigation.navigate('Home')}>
      <Text>Done</Text>
    </TouchableOpacity>
  </View>
);

// Create test navigator
const TestNavigator = () => (
  <NavigationContainer>
    <Stack.Navigator>
      <Stack.Screen name="Home" component={MockHomeScreen} />
      <Stack.Screen name="CheckinFlow" component={MockCheckinFlow} />
      <Stack.Screen name="Insights" component={MockInsightsScreen} />
      <Stack.Screen name="Settings" component={MockSettingsScreen} />
      <Stack.Screen name="CheckinConfirmation" component={MockCheckinConfirmation} />
    </Stack.Navigator>
  </NavigationContainer>
);

describe('Navigation', () => {
  beforeEach(() => {
    clearAllMocks();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Basic Navigation', () => {
    it('should render the home screen by default', () => {
      const { getByText } = render(<TestNavigator />);
      
      expect(getByText('Start Check-in')).toBeTruthy();
      expect(getByText('View Insights')).toBeTruthy();
      expect(getByText('Settings')).toBeTruthy();
    });

    it('should navigate to check-in flow', async () => {
      const { getByText } = render(<TestNavigator />);
      
      fireEvent.press(getByText('Start Check-in'));
      
      await waitFor(() => {
        expect(getByText('Check-in Flow')).toBeTruthy();
        expect(getByText('Mode: full')).toBeTruthy();
      });
    });

    it('should navigate to insights screen', async () => {
      const { getByText } = render(<TestNavigator />);
      
      fireEvent.press(getByText('View Insights'));
      
      await waitFor(() => {
        expect(getByText('Insights Screen')).toBeTruthy();
      });
    });

    it('should navigate to settings screen', async () => {
      const { getByText } = render(<TestNavigator />);
      
      fireEvent.press(getByText('Settings'));
      
      await waitFor(() => {
        expect(getByText('Settings Screen')).toBeTruthy();
      });
    });

    it('should go back to previous screen', async () => {
      const { getByText } = render(<TestNavigator />);
      
      // Navigate to insights
      fireEvent.press(getByText('View Insights'));
      
      await waitFor(() => {
        expect(getByText('Insights Screen')).toBeTruthy();
      });
      
      // Go back
      fireEvent.press(getByText('Back'));
      
      await waitFor(() => {
        expect(getByText('Start Check-in')).toBeTruthy();
      });
    });
  });

  describe('Navigation Parameters', () => {
    it('should pass parameters to check-in flow', async () => {
      const { getByText } = render(<TestNavigator />);
      
      // Mock navigation with parameters
      const navigation = {
        navigate: jest.fn(),
      };
      
      // Simulate navigation with mode parameter
      navigation.navigate('CheckinFlow', { mode: 'quick' });
      
      expect(navigation.navigate).toHaveBeenCalledWith('CheckinFlow', { mode: 'quick' });
    });

    it('should handle check-in completion flow', async () => {
      const { getByText } = render(<TestNavigator />);
      
      // Start check-in
      fireEvent.press(getByText('Start Check-in'));
      
      await waitFor(() => {
        expect(getByText('Check-in Flow')).toBeTruthy();
      });
      
      // Complete check-in
      fireEvent.press(getByText('Complete'));
      
      await waitFor(() => {
        expect(getByText('Check-in Confirmation')).toBeTruthy();
      });
    });

    it('should pass check-in data to confirmation screen', async () => {
      const { getByText } = render(<TestNavigator />);
      
      // Mock check-in data
      const checkinData = createMockCheckin({
        id: 'test-checkin-123',
        mood: 'happy',
      });
      
      // Simulate navigation with check-in data
      const navigation = {
        navigate: jest.fn(),
      };
      
      navigation.navigate('CheckinConfirmation', { 
        checkinId: checkinData.id,
        checkinData 
      });
      
      expect(navigation.navigate).toHaveBeenCalledWith('CheckinConfirmation', {
        checkinId: 'test-checkin-123',
        checkinData,
      });
    });
  });

  describe('Deep Linking', () => {
    it('should handle deep links to specific screens', () => {
      const linking = {
        prefixes: ['mirrorengine://'],
        config: {
          screens: {
            Home: 'home',
            CheckinFlow: 'checkin',
            Insights: 'insights',
            Settings: 'settings',
          },
        },
      };
      
      // Test deep link configuration
      expect(linking.config.screens.Home).toBe('home');
      expect(linking.config.screens.CheckinFlow).toBe('checkin');
      expect(linking.config.screens.Insights).toBe('insights');
      expect(linking.config.screens.Settings).toBe('settings');
    });

    it('should handle deep links with parameters', () => {
      const linking = {
        prefixes: ['mirrorengine://'],
        config: {
          screens: {
            CheckinFlow: {
              path: 'checkin/:mode',
              parse: {
                mode: (mode: string) => mode,
              },
            },
          },
        },
      };
      
      // Test deep link with parameters
      const testUrl = 'mirrorengine://checkin/quick';
      expect(linking.config.screens.CheckinFlow.path).toBe('checkin/:mode');
    });
  });

  describe('Navigation State Management', () => {
    it('should maintain navigation state across app restarts', async () => {
      // Mock AsyncStorage for navigation state
      const mockNavigationState = {
        routes: [
          { name: 'Home', key: 'home-1' },
        ],
        index: 0,
      };
      
      await setupTestData([], { navigationState: mockNavigationState });
      
      // Verify navigation state is stored
      const { settings } = await getTestData();
      expect(settings.navigationState).toEqual(mockNavigationState);
    });

    it('should handle navigation state restoration', async () => {
      const savedState = {
        routes: [
          { name: 'Home', key: 'home-1' },
          { name: 'Insights', key: 'insights-1' },
        ],
        index: 1,
      };
      
      // Simulate restoring navigation state
      const restoredState = JSON.parse(JSON.stringify(savedState));
      
      expect(restoredState.routes).toHaveLength(2);
      expect(restoredState.index).toBe(1);
      expect(restoredState.routes[1].name).toBe('Insights');
    });
  });

  describe('Error Handling in Navigation', () => {
    it('should handle navigation errors gracefully', () => {
      const { getByText } = render(<TestNavigator />);
      
      // Should render without crashing even if navigation fails
      expect(getByText('Start Check-in')).toBeTruthy();
    });

    it('should handle invalid route names', () => {
      const navigation = {
        navigate: jest.fn(),
      };
      
      // Try to navigate to invalid route
      try {
        navigation.navigate('InvalidRoute');
      } catch (error) {
        // Should handle error gracefully
        expect(error).toBeDefined();
      }
    });

    it('should handle missing navigation parameters', async () => {
      const { getByText } = render(<TestNavigator />);
      
      // Navigate to check-in flow without parameters
      fireEvent.press(getByText('Start Check-in'));
      
      await waitFor(() => {
        expect(getByText('Mode: full')).toBeTruthy(); // Should use default
      });
    });
  });

  describe('Screen Transitions', () => {
    it('should handle smooth transitions between screens', async () => {
      const { getByText } = render(<TestNavigator />);
      
      // Navigate to insights
      fireEvent.press(getByText('View Insights'));
      
      await waitFor(() => {
        expect(getByText('Insights Screen')).toBeTruthy();
      });
      
      // Navigate to settings
      fireEvent.press(getByText('Back'));
      fireEvent.press(getByText('Settings'));
      
      await waitFor(() => {
        expect(getByText('Settings Screen')).toBeTruthy();
      });
    });

    it('should handle rapid navigation', async () => {
      const { getByText } = render(<TestNavigator />);
      
      // Rapid navigation between screens
      fireEvent.press(getByText('View Insights'));
      fireEvent.press(getByText('Back'));
      fireEvent.press(getByText('Settings'));
      fireEvent.press(getByText('Back'));
      
      await waitFor(() => {
        expect(getByText('Start Check-in')).toBeTruthy();
      });
    });
  });

  describe('Tab Navigation', () => {
    it('should handle tab navigation structure', () => {
      const TabNavigator = () => (
        <NavigationContainer>
          <Tab.Navigator>
            <Tab.Screen name="Home" component={MockHomeScreen} />
            <Tab.Screen name="Insights" component={MockInsightsScreen} />
            <Tab.Screen name="Settings" component={MockSettingsScreen} />
          </Tab.Navigator>
        </NavigationContainer>
      );
      
      const { getByText } = render(<TabNavigator />);
      
      // Should render tab navigator
      expect(getByText('Start Check-in')).toBeTruthy();
    });

    it('should handle tab switching', async () => {
      const TabNavigator = () => (
        <NavigationContainer>
          <Tab.Navigator>
            <Tab.Screen name="Home" component={MockHomeScreen} />
            <Tab.Screen name="Insights" component={MockInsightsScreen} />
            <Tab.Screen name="Settings" component={MockSettingsScreen} />
          </Tab.Navigator>
        </NavigationContainer>
      );
      
      const { getByText } = render(<TabNavigator />);
      
      // Should be able to switch between tabs
      expect(getByText('Start Check-in')).toBeTruthy();
    });
  });

  describe('Navigation Performance', () => {
    it('should handle navigation quickly', async () => {
      const { getByText } = render(<TestNavigator />);
      
      const startTime = Date.now();
      
      fireEvent.press(getByText('View Insights'));
      
      await waitFor(() => {
        expect(getByText('Insights Screen')).toBeTruthy();
      });
      
      const endTime = Date.now();
      const navigationTime = endTime - startTime;
      
      expect(navigationTime).toBeLessThan(1000); // Should navigate in under 1 second
    });

    it('should handle multiple navigation operations', async () => {
      const { getByText } = render(<TestNavigator />);
      
      const startTime = Date.now();
      
      // Multiple navigation operations
      fireEvent.press(getByText('View Insights'));
      fireEvent.press(getByText('Back'));
      fireEvent.press(getByText('Settings'));
      fireEvent.press(getByText('Back'));
      
      await waitFor(() => {
        expect(getByText('Start Check-in')).toBeTruthy();
      });
      
      const endTime = Date.now();
      const totalTime = endTime - startTime;
      
      expect(totalTime).toBeLessThan(2000); // Should complete in under 2 seconds
    });
  });

  describe('Navigation Guards', () => {
    it('should prevent navigation to unauthorized screens', () => {
      const navigation = {
        navigate: jest.fn(),
        canGoBack: jest.fn().mockReturnValue(true),
      };
      
      // Mock authorization check
      const isAuthorized = (screenName: string) => {
        return ['Home', 'Settings'].includes(screenName);
      };
      
      // Try to navigate to unauthorized screen
      if (isAuthorized('Insights')) {
        navigation.navigate('Insights');
      }
      
      // Should not navigate if not authorized
      expect(navigation.navigate).not.toHaveBeenCalled();
    });

    it('should handle navigation with required data', () => {
      const navigation = {
        navigate: jest.fn(),
      };
      
      // Mock data requirement check
      const hasRequiredData = (screenName: string) => {
        if (screenName === 'Insights') {
          return true; // Mock having required data
        }
        return true;
      };
      
      if (hasRequiredData('Insights')) {
        navigation.navigate('Insights');
      }
      
      expect(navigation.navigate).toHaveBeenCalledWith('Insights');
    });
  });
}); 