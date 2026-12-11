import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Keyboard,
  Modal,
  Pressable,
  ScrollView,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { isPoem, usePreferences } from './savedPoems';
import { darkTheme, lightTheme } from './theme';

const poemsUrl = 'https://poetrydb.org/author/Walt%20Whitman';
const shortPoemMaxLines = 14;
const tabs = [
  { key: 'list', label: 'Liste' },
  { key: 'saved', label: 'Kaydedilenler' },
];

function PoemRow({ item, onPress, styles }) {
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

function PoemDetail({ poem, isSaved, onToggleSaved, onClose, theme }) {
  const { styles, statusBarStyle } = theme;
  const poemText = poem.lines?.length ? poem.lines.join('\n') : 'Şiir metni bulunamadı.';

  return (
    <Modal animationType="slide" onRequestClose={onClose}>
      <SafeAreaProvider>
        <SafeAreaView style={styles.screen}>
          <StatusBar style={statusBarStyle} />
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

function EmptyPoemList({ status, hasSearch, onRetry, theme }) {
  const { colors, styles } = theme;
  if (status === 'loading') {
    return (
      <View style={styles.notice} accessibilityLiveRegion="polite">
        <ActivityIndicator color={colors.heading} />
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
  const {
    savedPoems, darknessEnabled, setDarknessEnabled, storageStatus, toggleSavedPoem, retryStorage,
  } = usePreferences();
  const theme = darknessEnabled ? darkTheme : lightTheme;
  const { colors, styles, statusBarStyle } = theme;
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
          <StatusBar style={statusBarStyle} />
          <View style={[styles.contentInset, styles.notice]} accessibilityLiveRegion="polite">
            {storageStatus === 'loading' ? (
              <>
                <ActivityIndicator color={colors.heading} />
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
        <StatusBar style={statusBarStyle} />
        <FlatList
          key={activeTab}
          style={styles.content}
          contentContainerStyle={styles.contentInset}
          data={isSavedTab ? savedPoems : matchingPoems}
          keyExtractor={(poem) => poem.id}
          renderItem={({ item }) => (
            <PoemRow item={item} onPress={() => openPoem(item)} styles={styles} />
          )}
          keyboardShouldPersistTaps="handled"
          ListHeaderComponent={(
            <View>
              <View style={styles.header}>
                <Text style={styles.title} accessibilityRole="header">Walt Whitman</Text>
                <Text style={styles.subtitle}>Şiir antolojisi</Text>
                <View style={styles.themeRow}>
                  <Text style={styles.themeLabel}>Karanlık tema</Text>
                  <Switch
                    accessibilityLabel="Karanlık tema"
                    value={darknessEnabled}
                    onValueChange={setDarknessEnabled}
                    trackColor={{ false: colors.switchOff, true: colors.switchOn }}
                    ios_backgroundColor={colors.switchOff}
                  />
                </View>
              </View>
              <Text style={styles.sectionTitle} accessibilityRole="header">
                {isSavedTab ? 'Kaydedilen şiirler' : 'Şiir listesi'}
              </Text>
              {!isSavedTab && (
                <TextInput
                  accessibilityLabel="Şiir başlığında ara"
                  placeholder="Şiir başlığında ara"
                  placeholderTextColor={colors.muted}
                  value={searchText}
                  onChangeText={setSearchText}
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="search"
                  keyboardAppearance={darknessEnabled ? 'dark' : 'light'}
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
              theme={theme}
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
            theme={theme}
          />
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
