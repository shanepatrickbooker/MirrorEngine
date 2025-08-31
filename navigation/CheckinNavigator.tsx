import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import CheckinFlow from '../components/CheckinFlow';
// STREAMLINE: CheckinConfirmationScreen removed - not used in current flow

const Stack = createStackNavigator();

export default function CheckinNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        headerStyle: {
          backgroundColor: '#fff',
          elevation: 0,
          shadowOpacity: 0,
        },
        headerTintColor: '#333',
        headerTitleStyle: {
          fontWeight: '600',
          fontSize: 18,
        },
        headerBackTitle: 'Back',
      }}
    >
      <Stack.Screen 
        name="CheckinFlow" 
        component={CheckinFlow}
        options={{ title: 'Check-in', headerShown: false }}
      />
      {/* STREAMLINE: CheckinConfirmation screen removed - using reset navigation instead
      <Stack.Screen 
        name="CheckinConfirmation" 
        component={CheckinConfirmationScreen}
        options={{ title: 'Check-in Complete' }}
      />
      */}
    </Stack.Navigator>
  );
} 