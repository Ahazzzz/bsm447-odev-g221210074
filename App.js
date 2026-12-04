import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.screen}>
        <StatusBar style="dark" />
        <View style={styles.header}>
          <Text style={styles.title} accessibilityRole="header">
            Walt Whitman
          </Text>
          <Text style={styles.subtitle}>Şiir antolojisi</Text>
        </View>
        <Text style={styles.description}>
          Walt Whitman’ın şiirlerini okuyabileceğin ve sevdiğin şiirleri
          bir araya getirebileceğin bir koleksiyon.
        </Text>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F8F5EE',
    paddingHorizontal: 24,
  },
  header: {
    marginTop: 64,
    paddingBottom: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#D6D0C0',
  },
  title: {
    color: '#233A2C',
    fontSize: 36,
    fontWeight: '700',
  },
  subtitle: {
    marginTop: 8,
    color: '#4B6052',
    fontSize: 20,
  },
  description: {
    marginTop: 24,
    color: '#333D36',
    fontSize: 17,
    lineHeight: 26,
  },
});
