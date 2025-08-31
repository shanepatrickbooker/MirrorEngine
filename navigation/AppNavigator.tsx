import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import MainNavigator from './MainNavigator';
import OnboardingNavigator from './OnboardingNavigator';
import CheckinNavigator from './CheckinNavigator';

// Import all the main app screens
import EntryDetailScreen from '../screens/checkin/EntryDetailScreen';
import ThemeDetailScreen from '../screens/insights/ThemeDetailScreen';
import PatternViewScreen from '../screens/insights/PatternViewScreen';
import ConnectionInsightsScreen from '../screens/insights/ConnectionInsightsScreen';
import AdvancedAnalysisScreen from '../screens/insights/AdvancedAnalysisScreen';
import QuarterlyReviewScreen from '../screens/insights/QuarterlyReviewScreen';
import QuarterlySummaryScreen from '../screens/insights/QuarterlySummaryScreen';
import MemoryVaultScreen from '../screens/insights/MemoryVaultScreen';
import BodyMapHistoryScreen from '../screens/insights/BodyMapHistoryScreen';
import PartsWorkHistoryScreen from '../screens/insights/PartsWorkHistoryScreen';
import QuarterlyArchiveScreen from '../screens/insights/QuarterlyArchiveScreen';
import WeeklySummaryArchiveScreen from '../screens/insights/WeeklySummaryArchiveScreen';
import InsightsHistoryScreen from '../screens/insights/InsightsHistoryScreen';
import MoodRhythmScreen from '../screens/insights/MoodRhythmScreen';
import GrowthGardenScreen from '../screens/insights/GrowthGardenScreen';
import AudioRecordingsHistory from '../screens/insights/AudioRecordingsHistory';
import EnergyTopologyScreen from '../screens/insights/EnergyTopologyScreen';
import TimeRiverScreen from '../screens/insights/TimeRiverScreen';
import ConnectionWebScreen from '../screens/insights/ConnectionWebScreen';
import GuidedJourneyScreen from '../screens/settings/GuidedJourneyScreen';
import TherapeuticGuideScreen from '../screens/settings/TherapeuticGuideScreen';
import CheckinHistoryScreen from '../screens/insights/CheckinHistoryScreen';

const Stack = createStackNavigator();

export default function AppNavigator() {
  return (
    <Stack.Navigator
      screenOptions={({ route }) => ({
        headerShown: route.name !== 'MainTabs' && route.name !== 'Onboarding' && route.name !== 'CheckinFlow',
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
      <Stack.Screen name="MainTabs" component={MainNavigator} />
      <Stack.Screen name="Onboarding" component={OnboardingNavigator} />
      <Stack.Screen name="CheckinFlow" component={CheckinNavigator} />
      
      {/* Main App Screens */}
      <Stack.Screen 
        name="EntryDetail" 
        component={EntryDetailScreen}
        options={{ title: 'Entry Details' }}
      />
      <Stack.Screen 
        name="ThemeDetail" 
        component={ThemeDetailScreen}
        options={{ title: 'Theme Analysis' }}
      />
      <Stack.Screen 
        name="PatternView" 
        component={PatternViewScreen}
        options={{ title: 'Patterns' }}
      />
      <Stack.Screen 
        name="ConnectionInsights" 
        component={ConnectionInsightsScreen}
        options={{ title: 'Connection Insights' }}
      />
      <Stack.Screen 
        name="AdvancedAnalysis" 
        component={AdvancedAnalysisScreen}
        options={{ title: 'Advanced Analysis' }}
      />
      <Stack.Screen 
        name="QuarterlyReview" 
        component={QuarterlyReviewScreen}
        options={{ title: 'Quarterly Review' }}
      />
      <Stack.Screen 
        name="QuarterlySummary" 
        component={QuarterlySummaryScreen}
        options={{ title: 'Review Summary' }}
      />
      <Stack.Screen 
        name="MemoryVault" 
        component={MemoryVaultScreen}
        options={{ title: 'Memory Vault' }}
      />
      <Stack.Screen 
        name="BodyMapHistory" 
        component={BodyMapHistoryScreen}
        options={{ title: 'Body Map History' }}
      />
      <Stack.Screen 
        name="PartsWorkHistory" 
        component={PartsWorkHistoryScreen}
        options={{ title: 'Internal Family Systems History' }}
      />
      <Stack.Screen 
        name="QuarterlyArchive" 
        component={QuarterlyArchiveScreen}
        options={{ title: 'Quarterly Review Archive' }}
      />
      <Stack.Screen 
        name="WeeklySummaryArchive" 
        component={WeeklySummaryArchiveScreen}
        options={{ title: 'Weekly Summary Archive' }}
      />
      <Stack.Screen 
        name="InsightsHistory" 
        component={InsightsHistoryScreen}
        options={{ title: 'Reflection History' }}
      />
      <Stack.Screen 
        name="MoodRhythm" 
        component={MoodRhythmScreen}
        options={{ title: 'Mood Rhythm' }}
      />
      <Stack.Screen 
        name="GrowthGarden" 
        component={GrowthGardenScreen}
        options={{ title: 'Growth Garden' }}
      />
      <Stack.Screen 
        name="AudioRecordingsHistory" 
        component={AudioRecordingsHistory}
        options={{ title: 'Voice Reflections' }}
      />
      <Stack.Screen 
        name="EnergyTopology" 
        component={EnergyTopologyScreen}
        options={{ title: 'Energy Topology' }}
      />
      <Stack.Screen 
        name="TimeRiver" 
        component={TimeRiverScreen}
        options={{ title: 'Time River' }}
      />
      <Stack.Screen 
        name="ConnectionWeb" 
        component={ConnectionWebScreen}
        options={{ title: 'Connection Web' }}
      />
      <Stack.Screen 
        name="GuidedJourney" 
        component={GuidedJourneyScreen}
        options={{ title: 'Your Guided Journey' }}
      />
      <Stack.Screen 
        name="TherapeuticGuide" 
        component={TherapeuticGuideScreen}
        options={{ title: 'Understanding OWNLY' }}
      />
      <Stack.Screen 
        name="CheckinHistory" 
        component={CheckinHistoryScreen}
        options={{ title: 'Check-in History' }}
      />
    </Stack.Navigator>
  );
} 