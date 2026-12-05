import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

const tabs = [
  { key: 'list', label: 'Liste' },
  { key: 'saved', label: 'Kaydedilenler' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('list');
  const isSavedTab = activeTab === 'saved';

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.screen}>
        <StatusBar style="dark" />
        <ScrollView style={styles.content} contentContainerStyle={styles.contentInset}>
          <View style={styles.header}>
            <Text style={styles.title} accessibilityRole="header">
              Walt Whitman
            </Text>
            <Text style={styles.subtitle}>Şiir antolojisi</Text>
          </View>
          <Text style={styles.sectionTitle} accessibilityRole="header">
            {isSavedTab ? 'Kaydedilen şiirler' : 'Şiir listesi'}
          </Text>
          <Text style={styles.description}>
            {isSavedTab
              ? 'Kaydettiğin şiirler burada görünecek.'
              : 'Walt Whitman’ın şiirleri burada listelenecek.'}
          </Text>
        </ScrollView>
        <View style={styles.tabBar} accessibilityRole="tablist">
          {tabs.map(({ key, label }) => {
            const isActive = activeTab === key;

            return (
              <Pressable
                key={key}
                accessibilityRole="tab"
                accessibilityState={{ selected: isActive }}
                onPress={() => setActiveTab(key)}
                style={[styles.tab, isActive && styles.selectedTab]}
              >
                <Text style={[styles.tabLabel, isActive && styles.selectedTabLabel]}>
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F8F5EE',
  },
  content: {
    flex: 1,
  },
  contentInset: {
    paddingHorizontal: 24,
    paddingBottom: 24,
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
  sectionTitle: {
    marginTop: 24,
    color: '#233A2C',
    fontSize: 22,
    fontWeight: '700',
  },
  description: {
    marginTop: 8,
    color: '#333D36',
    fontSize: 17,
    lineHeight: 26,
  },
  tabBar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#D6D0C0',
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
  },
  tab: {
    flex: 1,
    minHeight: 48,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: 10,
  },
  selectedTab: {
    backgroundColor: '#DDE8DD',
  },
  tabLabel: {
    color: '#4B6052',
    fontSize: 15,
    textAlign: 'center',
  },
  selectedTabLabel: {
    color: '#233A2C',
    fontWeight: '700',
  },
});
