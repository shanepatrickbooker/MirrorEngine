import React, { useState, useEffect } from 'react';
import { View, StyleSheet, SafeAreaView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createStackNavigator } from '@react-navigation/stack';
import { CommonActions } from '@react-navigation/native';

import WelcomeScreen from './onboarding/WelcomeScreen';
import WhatBringsYouScreen from './onboarding/WhatBringsYouScreen';
import HowItWorksScreen from './onboarding/HowItWorksScreen';
import PrivacyScreen from './onboarding/PrivacyScreen';
import PermissionsScreen from './onboarding/PermissionsScreen';
import FirstCheckInPromptScreen from './onboarding/FirstCheckInPromptScreen';

const Stack = createStackNavigator();

export interface OnboardingState {
  completed: boolean;
  selections?: string[];
  skippedPermissions?: string[];
  completedAt?: string;
  currentStep?: number;
}

export default function OnboardingScreen({ navigation }: any) {
  const [onboardingState, setOnboardingState] = useState<OnboardingState>({
    completed: false,
    currentStep: 1
  });

  useEffect(() => {
    loadOnboardingState();
  }, []);

  const loadOnboardingState = async () => {
    try {
      const savedState = await AsyncStorage.getItem('@MirrorEngine:onboardingState');
      if (savedState) {
        const parsed = JSON.parse(savedState);
        setOnboardingState(parsed);
      }
    } catch (error) {
      console.log('Error loading onboarding state:', error);
    }
  };

  const saveOnboardingState = async (newState: Partial<OnboardingState>) => {
    try {
      const updatedState = { ...onboardingState, ...newState };
      await AsyncStorage.setItem('@MirrorEngine:onboardingState', JSON.stringify(updatedState));
      setOnboardingState(updatedState);
    } catch (error) {
      console.log('Error saving onboarding state:', error);
    }
  };

  const completeOnboarding = async () => {
    try {
      console.log('OnboardingScreen: Starting completeOnboarding');
      
      const finalState: OnboardingState = {
        ...onboardingState,
        completed: true,
        completedAt: new Date().toISOString(),
        currentStep: 6
      };
      
      console.log('OnboardingScreen: Final state to save:', finalState);
      
      await AsyncStorage.setItem('@MirrorEngine:onboardingState', JSON.stringify(finalState));
      setOnboardingState(finalState);
      
      console.log('OnboardingScreen: Onboarding completed successfully');
      
      // The RootNavigator will automatically detect completed onboarding and switch to MainTabs
      // No need to navigate manually - just save the state
    } catch (error) {
      console.error('OnboardingScreen: Error completing onboarding:', error);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Navigator 
        screenOptions={{ 
          headerShown: false,
          gestureEnabled: false // Prevent swipe back during onboarding
        }}
      >
        <Stack.Screen name="Welcome">
          {(props) => (
            <WelcomeScreen 
              {...props} 
              onContinue={() => {
                saveOnboardingState({ currentStep: 2 });
                props.navigation.navigate('WhatBringsYou');
              }}
              onHaveAccount={() => {
                // For future implementation - skip to main app
                completeOnboarding();
              }}
            />
          )}
        </Stack.Screen>
        
        <Stack.Screen name="WhatBringsYou">
          {(props) => (
            <WhatBringsYouScreen 
              {...props} 
              onContinue={(selections: string[]) => {
                saveOnboardingState({ 
                  currentStep: 3,
                  selections 
                });
                props.navigation.navigate('HowItWorks');
              }}
              onSkip={() => {
                saveOnboardingState({ currentStep: 3 });
                props.navigation.navigate('HowItWorks');
              }}
            />
          )}
        </Stack.Screen>
        
        <Stack.Screen name="HowItWorks">
          {(props) => (
            <HowItWorksScreen 
              {...props} 
              onContinue={() => {
                saveOnboardingState({ currentStep: 4 });
                props.navigation.navigate('Privacy');
              }}
            />
          )}
        </Stack.Screen>
        
        <Stack.Screen name="Privacy">
          {(props) => (
            <PrivacyScreen 
              {...props} 
              onContinue={() => {
                saveOnboardingState({ currentStep: 5 });
                props.navigation.navigate('Permissions');
              }}
            />
          )}
        </Stack.Screen>
        
        <Stack.Screen name="Permissions">
          {(props) => (
            <PermissionsScreen 
              {...props} 
              onContinue={(skippedPermissions: string[]) => {
                saveOnboardingState({ 
                  currentStep: 6,
                  skippedPermissions 
                });
                props.navigation.navigate('FirstCheckIn');
              }}
              onSkip={() => {
                saveOnboardingState({ 
                  currentStep: 6,
                  skippedPermissions: ['notifications', 'microphone']
                });
                props.navigation.navigate('FirstCheckIn');
              }}
            />
          )}
        </Stack.Screen>
        
        <Stack.Screen name="FirstCheckIn">
          {(props) => (
            <FirstCheckInPromptScreen 
              {...props} 
              onStartCheckIn={() => {
                completeOnboarding();
              }}
            />
          )}
        </Stack.Screen>
      </Stack.Navigator>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
}); 