import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Keyboard,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { isPoem, useSavedPoems } from './savedPoems';

const poemsUrl = 'https://poetrydb.org/author/Walt%20Whitman';
const shortPoemMaxLines = 14;
const tabs = [
  { key: 'list', label: 'Liste' },
  { key: 'saved', label: 'Kaydedilenler' },
];

function PoemRow({ item, onPress }) {
  const isShort = Number(item.linecount) <= shortPoemMaxLines;

  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.poemRow}>
      <Text style={styles.poemTitle}>{item.title}</Text>
      <View style={styles.poemMeta}>
        <Text style={styles.lineCount}>{item.linecount} satır</Text>
        <View style={[styles.lengthBadge, isShort ? styles.shortBadge : styles.longBadge]}>
          <Text style={styles.badgeLabel}>{isShort ? 'Kısa' : 'Uzun'}</Text>
        </View>
      </View>
    </Pressable>
  );
}

function PoemDetail({ poem, isSaved, onToggleSaved, onClose }) {
  const poemText = poem.lines?.length ? poem.lines.join('\n') : 'Şiir metni bulunamadı.';

  return (
    <Modal animationType="slide" onRequestClose={onClose}>
      <SafeAreaProvider>
        <SafeAreaView style={styles.screen}>
          <View style={styles.detailToolbar}>
            <Pressable accessibilityRole="button" onPress={onClose} style={styles.actionButton}>
              <Text style={styles.actionLabel}>Geri dön</Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={onToggleSaved} style={styles.actionButton}>
              <Text style={styles.actionLabel}>{isSaved ? 'Kayıttan çıkar' : 'Şiiri kaydet'}</Text>
            </Pressable>
          </View>
          <ScrollView style={styles.content} contentContainerStyle={styles.contentInset}>
            <Text style={styles.detailTitle} accessibilityRole="header">{poem.title}</Text>
            <Text style={styles.lineCount}>{poem.author} · {poem.linecount} satır</Text>
            <Text style={styles.poemText} selectable>{poemText}</Text>
          </ScrollView>
        </SafeAreaView>
      </SafeAreaProvider>
    </Modal>
  );
}

function normalizeSearch(text) {
  return text.trim().normalize('NFC').replace(/[İı]/g, 'i').toLowerCase();
}

function EmptyPoemList({ status, hasSearch, onRetry }) {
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
        <Pressable accessibilityRole="button" onPress={onRetry} style={styles.actionButton}>
          <Text style={styles.actionLabel}>Tekrar dene</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <Text style={styles.description} accessibilityLiveRegion="polite">
      {hasSearch ? 'Aramana uygun şiir bulunamadı.' : 'Şiir bulunamadı.'}
    </Text>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState('list');
  const [searchText, setSearchText] = useState('');
  const [poems, setPoems] = useState([]);
  const { savedPoems, storageStatus, toggleSavedPoem, retryStorage } = useSavedPoems();
  const [selectedPoem, setSelectedPoem] = useState(null);
  const [status, setStatus] = useState('loading');
  const [attempt, setAttempt] = useState(0);
  const isSavedTab = activeTab === 'saved';
  const searchTerm = normalizeSearch(searchText);
  const matchingPoems = poems.filter((poem) => normalizeSearch(poem.title).includes(searchTerm));

  useEffect(() => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    let cancelled = false;

    async function loadPoems() {
      try {
        const response = await fetch(poemsUrl, { signal: controller.signal });
        if (!response.ok) throw new Error(`PoetryDB HTTP ${response.status}`);

        const data = await response.json();
        if (!Array.isArray(data) || !data.every(isPoem)) {
          throw new Error('Unexpected PoetryDB response');
        }

        const occurrences = new Map();
        const catalog = data.map((poem) => {
          const occurrence = occurrences.get(poem.title) ?? 0;
          occurrences.set(poem.title, occurrence + 1);
          return { ...poem, id: JSON.stringify([poem.title, occurrence]) };
        });

        if (!cancelled) {
          setPoems(catalog);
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

  function openPoem(poem) {
    Keyboard.dismiss();
    setSelectedPoem(poem);
  }

  function openRandomPoem() {
    const index = Math.floor(Math.random() * poems.length);
    openPoem(poems[index]);
  }

  if (storageStatus !== 'ready') {
    return (
      <SafeAreaProvider>
        <SafeAreaView style={styles.screen}>
          <View style={[styles.contentInset, styles.notice]} accessibilityLiveRegion="polite">
            {storageStatus === 'loading' ? (
              <>
                <ActivityIndicator color="#233A2C" />
                <Text style={styles.description}>Kayıtlar yükleniyor…</Text>
              </>
            ) : (
              <>
                <Text style={styles.description}>Kaydedilen şiirler okunamadı.</Text>
                <Pressable accessibilityRole="button" onPress={retryStorage} style={styles.actionButton}>
                  <Text style={styles.actionLabel}>Tekrar dene</Text>
                </Pressable>
              </>
            )}
          </View>
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.screen}>
        <StatusBar style="dark" />
        <FlatList
          key={activeTab}
          style={styles.content}
          contentContainerStyle={styles.contentInset}
          data={isSavedTab ? savedPoems : matchingPoems}
          keyExtractor={(poem) => poem.id}
          renderItem={({ item }) => <PoemRow item={item} onPress={() => openPoem(item)} />}
          keyboardShouldPersistTaps="handled"
          ListHeaderComponent={(
            <View>
              <View style={styles.header}>
                <Text style={styles.title} accessibilityRole="header">Walt Whitman</Text>
                <Text style={styles.subtitle}>Şiir antolojisi</Text>
              </View>
              <Text style={styles.sectionTitle} accessibilityRole="header">
                {isSavedTab ? 'Kaydedilen şiirler' : 'Şiir listesi'}
              </Text>
              {!isSavedTab && (
                <TextInput
                  accessibilityLabel="Şiir başlığında ara"
                  placeholder="Şiir başlığında ara"
                  placeholderTextColor="#4B6052"
                  value={searchText}
                  onChangeText={setSearchText}
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="search"
                  style={styles.searchInput}
                />
              )}
              {!isSavedTab && poems.length > 0 && (
                <Pressable
                  accessibilityRole="button"
                  onPress={openRandomPoem}
                  style={styles.actionButton}
                >
                  <Text style={styles.actionLabel}>Rastgele Şiir</Text>
                </Pressable>
              )}
            </View>
          )}
          ListEmptyComponent={isSavedTab ? (
            <Text style={styles.description}>Henüz şiir kaydetmedin. Bir şiiri açıp Şiiri kaydet’e dokun.</Text>
          ) : (
            <EmptyPoemList
              status={status}
              hasSearch={Boolean(searchTerm) && poems.length > 0}
              onRetry={retryLoading}
            />
          )}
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
        {selectedPoem && (
          <PoemDetail
            poem={selectedPoem}
            isSaved={savedPoems.some((poem) => poem.id === selectedPoem.id)}
            onToggleSaved={() => toggleSavedPoem(selectedPoem)}
            onClose={() => setSelectedPoem(null)}
          />
        )}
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
  searchInput: {
    marginTop: 12,
    marginBottom: 4,
    minHeight: 48,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#D6D0C0',
    borderRadius: 10,
    backgroundColor: '#FFFCF5',
    color: '#233A2C',
    fontSize: 16,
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
  poemMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
    marginTop: 6,
  },
  lineCount: {
    color: '#4B6052',
    fontSize: 14,
  },
  lengthBadge: {
    borderRadius: 10,
    paddingVertical: 3,
    paddingHorizontal: 8,
  },
  shortBadge: {
    backgroundColor: '#DDE8DD',
  },
  longBadge: {
    backgroundColor: '#F0DFCC',
  },
  badgeLabel: {
    color: '#233A2C',
    fontSize: 13,
    fontWeight: '600',
  },
  notice: {
    alignItems: 'flex-start',
    marginTop: 12,
  },
  actionButton: {
    alignSelf: 'flex-start',
    minHeight: 48,
    marginTop: 8,
    paddingHorizontal: 14,
    justifyContent: 'center',
    borderRadius: 10,
    backgroundColor: '#DDE8DD',
  },
  actionLabel: {
    color: '#233A2C',
    fontWeight: '700',
  },
  detailToolbar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    columnGap: 8,
    paddingHorizontal: 24,
    paddingBottom: 16,
  },
  detailTitle: {
    marginBottom: 8,
    color: '#233A2C',
    fontSize: 28,
    fontWeight: '700',
  },
  poemText: {
    marginTop: 24,
    color: '#333D36',
    fontSize: 17,
    lineHeight: 27,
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
