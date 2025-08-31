import React, { useState, useEffect } from 'react';
import { View, Text } from 'react-native';
import { createStackNavigator } from '@react-navigation/stack';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import AppNavigator from './AppNavigator';
import OnboardingNavigator from './OnboardingNavigator';

const Stack = createStackNavigator();

export default function RootNavigator() {
  const [isLoading, setIsLoading] = useState(true);
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);
  const navigation = useNavigation();

  useEffect(() => {
    checkOnboardingStatus();
    
    // Add a focus listener to re-check onboarding status when app comes to foreground
    const unsubscribe = navigation.addListener('focus', () => {
      checkOnboardingStatus();
    });
    
    return unsubscribe;
  }, [navigation]);

  const checkOnboardingStatus = async () => {
    try {
      // Temporarily force onboarding to be completed to show MainTabs
      setHasCompletedOnboarding(true);
      
      // Save the completed state to AsyncStorage
      await AsyncStorage.setItem('@MirrorEngine:onboardingState', JSON.stringify({ completed: true }));
      
    } catch (error) {
      console.error('RootNavigator: Error setting onboarding status:', error);
      setHasCompletedOnboarding(true); // Still force it to true
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' }}>
        <Text style={{ fontSize: 18, color: '#666' }}>Loading...</Text>
      </View>
    );
  }

  return (
    <Stack.Navigator 
      screenOptions={({ route }) => ({
        headerShown: route.name !== 'MainTabs' && route.name !== 'Onboarding',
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
      })}
    >
      {!hasCompletedOnboarding ? (
        <Stack.Screen name="Onboarding" component={OnboardingNavigator} />
      ) : (
        <>
          <Stack.Screen name="MainTabs" component={AppNavigator} />
          <Stack.Screen name="OnboardingReturn" component={OnboardingNavigator} />
        </>
      )}
    </Stack.Navigator>
  );
} 