import React from 'react';
import { View, Text, StyleSheet, Button, SafeAreaView } from 'react-native';

const ThemeDetailScreen: React.FC<{ navigation: any, route: any }> = ({ navigation, route }) => {
  let iconName;

  if (route.name === 'Home') iconName = 'home-outline';
  if (route.name === 'Insights') iconName = 'bar-chart-outline';
  if (route.name === 'Progress') iconName = 'trending-up-outline';
  if (route.name === 'Settings') iconName = 'settings-outline';

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Theme Details</Text>
        <Text style={styles.text}>Detailed theme analysis will appear here.</Text>
        <Button title="Close" onPress={() => navigation.goBack()} />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 22, fontWeight: 'bold', color: '#8e44ad', marginBottom: 12 },
  text: { fontSize: 16, color: '#444', textAlign: 'center', marginBottom: 24 },
});

export default ThemeDetailScreen;