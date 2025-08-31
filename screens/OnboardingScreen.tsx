import React, { useState, useEffect } from 'react';
import { View, StyleSheet, SafeAreaView, Text } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createStackNavigator } from '@react-navigation/stack';
import { CommonActions } from '@react-navigation/native';

import WelcomeScreen from './onboarding/WelcomeScreen';
import WhatBringsYouScreen from './onboarding/WhatBringsYouScreen';
import HowItWorksScreen from './onboarding/HowItWorksScreen';
import PrivacyScreen from './onboarding/PrivacyScreen';
import PermissionsScreen from './onboarding/PermissionsScreen';
import FirstCheckInPromptScreen from './onboarding/FirstCheckInPromptScreen';
import AdvancedFeaturesScreen from './onboarding/AdvancedFeaturesScreen';

const Stack = createStackNavigator();

export interface OnboardingState {
  completed: boolean;
  selections?: string[];
  skippedPermissions?: string[];
  completedAt?: string;
  currentStep?: number;
}

// Progress indicator component
const OnboardingProgress = ({ currentStep }: { currentStep: number }) => {
  const totalSteps = 7;
  const progress = (currentStep / totalSteps) * 100;
  
  return (
    <View style={styles.progressContainer}>
      <View style={styles.progressBar}>
        <View style={[styles.progressFill, { width: `${progress}%` }]} />
      </View>
      <View style={styles.progressText}>
        <Text style={styles.progressStep}>{currentStep}</Text>
        <Text style={styles.progressTotal}>/ {totalSteps}</Text>
      </View>
    </View>
  );
};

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
      }
  };

  const saveOnboardingState = async (newState: Partial<OnboardingState>) => {
    try {
      const updatedState = { ...onboardingState, ...newState };
      await AsyncStorage.setItem('@MirrorEngine:onboardingState', JSON.stringify(updatedState));
      setOnboardingState(updatedState);
    } catch (error) {
      }
  };

  const completeOnboarding = async () => {
    try {
      const finalState: OnboardingState = {
        ...onboardingState,
        completed: true,
        completedAt: new Date().toISOString(),
        currentStep: 7
      };
      
      await AsyncStorage.setItem('@MirrorEngine:onboardingState', JSON.stringify(finalState));
      setOnboardingState(finalState);
      
      // Force a small delay to ensure state is saved before checking
      setTimeout(() => {
        }, 100);
      
      // The RootNavigator will automatically detect completed onboarding and switch to MainTabs
      // No need to navigate manually - just save the state
    } catch (error) {
      console.error('OnboardingScreen: Error completing onboarding:', error);
    }
  };

  // Debug function to reset onboarding (for testing)
  const resetOnboarding = async () => {
    try {
      await AsyncStorage.removeItem('@MirrorEngine:onboardingState');
      setOnboardingState({
        completed: false,
        currentStep: 1
      });
      } catch (error) {
      console.error('OnboardingScreen: Error resetting onboarding:', error);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Progress indicator */}
      <OnboardingProgress currentStep={onboardingState.currentStep || 1} />
      
      <Stack.Navigator 
        screenOptions={{ 
          headerShown: false,
          gestureEnabled: true // Enable swipe back during onboarding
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
              onBack={() => {
                saveOnboardingState({ currentStep: 1 });
                props.navigation.goBack();
              }}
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
              onBack={() => {
                saveOnboardingState({ currentStep: 2 });
                props.navigation.goBack();
              }}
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
              onBack={() => {
                saveOnboardingState({ currentStep: 3 });
                props.navigation.goBack();
              }}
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
              onBack={() => {
                saveOnboardingState({ currentStep: 4 });
                props.navigation.goBack();
              }}
              onContinue={(skippedPermissions: string[]) => {
                saveOnboardingState({ 
                  currentStep: 6,
                  skippedPermissions 
                });
                props.navigation.navigate('AdvancedFeatures');
              }}
              onSkip={() => {
                saveOnboardingState({ 
                  currentStep: 6,
                  skippedPermissions: ['notifications', 'microphone']
                });
                props.navigation.navigate('AdvancedFeatures');
              }}
            />
          )}
        </Stack.Screen>
        
        <Stack.Screen name="AdvancedFeatures">
          {(props) => (
            <AdvancedFeaturesScreen 
              {...props} 
              onBack={() => {
                saveOnboardingState({ currentStep: 5 });
                props.navigation.goBack();
              }}
              onContinue={() => {
                saveOnboardingState({ currentStep: 7 });
                props.navigation.navigate('FirstCheckIn');
              }}
              onSkip={() => {
                saveOnboardingState({ currentStep: 7 });
                props.navigation.navigate('FirstCheckIn');
              }}
              onReset={resetOnboarding}
            />
          )}
        </Stack.Screen>
        
        <Stack.Screen name="FirstCheckIn">
          {(props) => (
            <FirstCheckInPromptScreen 
              {...props} 
              onBack={() => {
                saveOnboardingState({ currentStep: 6 });
                props.navigation.goBack();
              }}
              onStartCheckIn={() => {
                // Navigate to the check-in flow without onComplete callback
                // We'll handle completion through navigation events instead
                props.navigation.navigate('CheckinFlow' as any, {
                  mode: 'full',
                  fromOnboarding: true
                });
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
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#f0f0f0',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  progressBar: {
    flex: 1,
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#007bff',
    borderRadius: 4,
  },
  progressText: {
    flexDirection: 'row',
    marginLeft: 10,
  },
  progressStep: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  progressTotal: {
    fontSize: 16,
    color: '#666',
  },
}); 