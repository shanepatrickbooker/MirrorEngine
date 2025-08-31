import React, { useState, useEffect } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { getSettings } from '../utils/settingsManager';

// Import screens
import HomeScreen from '../screens/HomeScreen';
import InsightsScreen from '../screens/insights/InsightsScreen';
import ProgressScreen from '../screens/ProgressScreen';
import SettingsScreen from '../screens/settings/SettingsScreen';

const Tab = createBottomTabNavigator();

export default function MainNavigator() {
  const [isRestMode, setIsRestMode] = useState(false);
  
  useEffect(() => {
    const checkRestMode = async () => {
      const settings = await getSettings();
      setIsRestMode(settings.restMode || false);
    };
    checkRestMode();
  }, []);
  
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: isRestMode ? '#9b88a5' : '#3399ff',
        tabBarInactiveTintColor: isRestMode ? '#4a4557' : '#888',
        tabBarStyle: { 
          paddingBottom: 4, 
          height: 60,
          backgroundColor: isRestMode ? '#1a1621' : '#fff',
          borderTopColor: isRestMode ? '#2a2331' : '#e0e0e0'
        },
        tabBarIcon: ({ color, size }) => {
          let iconName: React.ComponentProps<typeof Ionicons>['name'] = 'ellipse';
          if (route.name === 'Home') iconName = 'home-outline';
          if (route.name === 'Insights') iconName = 'bar-chart-outline';
          if (route.name === 'Progress') iconName = 'trending-up-outline';
          if (route.name === 'Settings') iconName = 'settings-outline';
          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      {!isRestMode && <Tab.Screen name="Insights" component={InsightsScreen} />}
      {!isRestMode && <Tab.Screen name="Progress" component={ProgressScreen} />}
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
} 