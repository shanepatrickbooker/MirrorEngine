import React from 'react';
import { View, Text, StyleSheet, Button, SafeAreaView } from 'react-native';

const CheckinConfirmationScreen: React.FC<{ navigation: any }> = ({ navigation }) => (
  <SafeAreaView style={styles.container}>
    <View style={styles.content}>
      <Text style={styles.title}>Check-in Saved!</Text>
      <Text style={styles.text}>Your mood check-in was recorded successfully.</Text>
      <Button title="Back to Home" onPress={() => navigation.goBack()} />
    </View>
  </SafeAreaView>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 22, fontWeight: 'bold', color: '#339966', marginBottom: 12 },
  text: { fontSize: 16, color: '#444', textAlign: 'center', marginBottom: 24 },
});

export default CheckinConfirmationScreen;