import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

const poemsUrl = 'https://poetrydb.org/author/Walt%20Whitman';
const tabs = [
  { key: 'list', label: 'Liste' },
  { key: 'saved', label: 'Kaydedilenler' },
];

function PoemRow({ item }) {
  return (
    <View style={styles.poemRow}>
      <Text style={styles.poemTitle}>{item.title}</Text>
      <Text style={styles.lineCount}>{item.linecount} satır</Text>
    </View>
  );
}

function EmptyPoemList({ status, onRetry }) {
  if (status === 'loading') {
    return (
      <View style={styles.notice} accessibilityLiveRegion="polite">
        <ActivityIndicator color="#233A2C" />
        <Text style={styles.description}>Şiirler yükleniyor…</Text>
      </View>
    );
  }

  if (status === 'error') {
    return (
      <View style={styles.notice} accessibilityLiveRegion="polite">
        <Text style={styles.description}>Şiirler yüklenemedi.</Text>
        <Pressable accessibilityRole="button" onPress={onRetry} style={styles.retryButton}>
          <Text style={styles.retryLabel}>Tekrar dene</Text>
        </Pressable>
      </View>
    );
  }

  return <Text style={styles.description}>Şiir bulunamadı.</Text>;
}

export default function App() {
  const [activeTab, setActiveTab] = useState('list');
  const [poems, setPoems] = useState([]);
  const [status, setStatus] = useState('loading');
  const [attempt, setAttempt] = useState(0);
  const isSavedTab = activeTab === 'saved';

  useEffect(() => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    let cancelled = false;

    async function loadPoems() {
      try {
        const response = await fetch(poemsUrl, { signal: controller.signal });
        if (!response.ok) throw new Error(`PoetryDB HTTP ${response.status}`);

        const data = await response.json();
        if (!Array.isArray(data)) throw new Error('Unexpected PoetryDB response');

        if (!cancelled) {
          setPoems(data);
          setStatus('ready');
        }
      } catch {
        if (!cancelled) setStatus('error');
      } finally {
        clearTimeout(timeout);
      }
    }

    loadPoems();
    return () => {
      cancelled = true;
      clearTimeout(timeout);
      controller.abort();
    };
  }, [attempt]);

  function retryLoading() {
    setStatus('loading');
    setAttempt((previousAttempt) => previousAttempt + 1);
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.screen}>
        <StatusBar style="dark" />
        <FlatList
          key={activeTab}
          style={styles.content}
          contentContainerStyle={styles.contentInset}
          data={isSavedTab ? [] : poems}
          keyExtractor={(poem) => poem.title}
          renderItem={PoemRow}
          ListHeaderComponent={(
            <View>
              <View style={styles.header}>
                <Text style={styles.title} accessibilityRole="header">Walt Whitman</Text>
                <Text style={styles.subtitle}>Şiir antolojisi</Text>
              </View>
              <Text style={styles.sectionTitle} accessibilityRole="header">
                {isSavedTab ? 'Kaydedilen şiirler' : 'Şiir listesi'}
              </Text>
            </View>
          )}
          ListEmptyComponent={isSavedTab ? (
            <Text style={styles.description}>Kaydettiğin şiirler burada görünecek.</Text>
          ) : <EmptyPoemList status={status} onRetry={retryLoading} />}
        />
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
  poemRow: {
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#D6D0C0',
  },
  poemTitle: {
    color: '#233A2C',
    fontSize: 17,
    fontWeight: '600',
  },
  lineCount: {
    marginTop: 4,
    color: '#4B6052',
    fontSize: 14,
  },
  notice: {
    alignItems: 'flex-start',
    marginTop: 12,
  },
  retryButton: {
    minHeight: 48,
    marginTop: 8,
    paddingHorizontal: 14,
    justifyContent: 'center',
    borderRadius: 10,
    backgroundColor: '#DDE8DD',
  },
  retryLabel: {
    color: '#233A2C',
    fontWeight: '700',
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
