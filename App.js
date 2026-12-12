import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer, useTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { createContext, useContext, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Keyboard,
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
const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
const PreferencesContext = createContext(null);

function ActionButton({ label, onPress }) {
  const { styles } = useTheme();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.actionButton}>
      <Text style={styles.actionLabel}>{label}</Text>
    </Pressable>
  );
}

function PoemRow({ item, onPress }) {
  const { styles } = useTheme();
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

function PoemDetail({ route, navigation }) {
  const { styles } = useTheme();
  const { savedPoems, toggleSavedPoem } = useContext(PreferencesContext);
  const { poem } = route.params;
  const isSaved = savedPoems.some((saved) => saved.id === poem.id);
  const poemText = poem.lines.length ? poem.lines.join('\n') : 'Şiir metni bulunamadı.';

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.detailToolbar}>
        <ActionButton label="Geri dön" onPress={() => navigation.goBack()} />
        <ActionButton
          label={isSaved ? 'Kayıttan çıkar' : 'Şiiri kaydet'}
          onPress={() => toggleSavedPoem(poem)}
        />
      </View>
      <ScrollView style={styles.content} contentContainerStyle={styles.contentInset}>
        <Text style={styles.detailTitle} accessibilityRole="header">{poem.title}</Text>
        <Text style={styles.lineCount}>{poem.author} · {poem.linecount} satır</Text>
        <Text style={styles.poemText} selectable>{poemText}</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function normalizeSearch(text) {
  return text.trim().normalize('NFC').replace(/[İı]/g, 'i').toLowerCase();
}

function usePoems() {
  const [poems, setPoems] = useState([]);
  const [status, setStatus] = useState('loading');
  const [attempt, setAttempt] = useState(0);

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
        const catalog = data.map(({ title, author, linecount, lines }) => {
          const occurrence = occurrences.get(title) ?? 0;
          occurrences.set(title, occurrence + 1);
          return { id: JSON.stringify([title, occurrence]), title, author, linecount, lines };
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

  return { poems, status, retryLoading };
}

function EmptyPoemList({ status, hasSearch, onRetry }) {
  const { styles, palette } = useTheme();
  if (status === 'loading') {
    return (
      <View style={styles.notice} accessibilityLiveRegion="polite">
        <ActivityIndicator color={palette.heading} />
        <Text style={styles.description}>Şiirler yükleniyor…</Text>
      </View>
    );
  }

  if (status === 'error') {
    return (
      <View style={styles.notice} accessibilityLiveRegion="polite">
        <Text style={styles.description}>Şiirler yüklenemedi.</Text>
        <ActionButton label="Tekrar dene" onPress={onRetry} />
      </View>
    );
  }

  return (
    <Text style={styles.description} accessibilityLiveRegion="polite">
      {hasSearch ? 'Aramana uygun şiir bulunamadı.' : 'Şiir bulunamadı.'}
    </Text>
  );
}

function ListHeader({ title }) {
  const { styles, palette } = useTheme();
  const { darknessEnabled, setDarknessEnabled } = useContext(PreferencesContext);

  return (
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
            trackColor={{ false: palette.switchOff, true: palette.switchOn }}
            ios_backgroundColor={palette.switchOff}
          />
        </View>
      </View>
      <Text style={styles.sectionTitle} accessibilityRole="header">{title}</Text>
    </View>
  );
}

function PoemList({ data, header, empty, onOpen }) {
  const { styles } = useTheme();
  return (
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
      <FlatList
        style={styles.content}
        contentContainerStyle={styles.contentInset}
        data={data}
        keyExtractor={(poem) => poem.id}
        renderItem={({ item }) => <PoemRow item={item} onPress={() => onOpen(item)} />}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={header}
        ListEmptyComponent={empty}
      />
    </SafeAreaView>
  );
}

function CatalogScreen({ navigation }) {
  const { styles, palette, dark } = useTheme();
  const { poems, status, retryLoading } = usePoems();
  const [searchText, setSearchText] = useState('');
  const searchTerm = normalizeSearch(searchText);
  const matchingPoems = poems.filter((poem) => normalizeSearch(poem.title).includes(searchTerm));

  function openPoem(poem) {
    Keyboard.dismiss();
    navigation.navigate('Detay', { poem });
  }

  return (
    <PoemList
      data={matchingPoems}
      onOpen={openPoem}
      header={(
        <View>
          <ListHeader title="Şiir listesi" />
          <TextInput
            accessibilityLabel="Şiir başlığında ara"
            placeholder="Şiir başlığında ara"
            placeholderTextColor={palette.muted}
            value={searchText}
            onChangeText={setSearchText}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="search"
            keyboardAppearance={dark ? 'dark' : 'light'}
            style={styles.searchInput}
          />
          {poems.length > 0 && (
            <ActionButton
              label="Rastgele Şiir"
              onPress={() => openPoem(poems[Math.floor(Math.random() * poems.length)])}
            />
          )}
        </View>
      )}
      empty={(
        <EmptyPoemList
          status={status}
          hasSearch={Boolean(searchTerm) && poems.length > 0}
          onRetry={retryLoading}
        />
      )}
    />
  );
}

function SavedScreen({ navigation }) {
  const { styles } = useTheme();
  const { savedPoems } = useContext(PreferencesContext);

  return (
    <PoemList
      data={savedPoems}
      onOpen={(poem) => navigation.navigate('Detay', { poem })}
      header={<ListHeader title="Kaydedilen şiirler" />}
      empty={<Text style={styles.description}>Henüz şiir kaydetmedin. Bir şiiri açıp Şiiri kaydet’e dokun.</Text>}
    />
  );
}

function HomeTabs() {
  const { styles, palette } = useTheme();
  return (
    <Tab.Navigator screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: palette.heading,
      tabBarInactiveTintColor: palette.muted,
      tabBarActiveBackgroundColor: palette.accent,
      tabBarStyle: styles.tabBar,
      tabBarItemStyle: styles.tab,
      tabBarLabelStyle: styles.tabLabel,
      tabBarIconStyle: styles.tabIcon,
      tabBarLabelPosition: 'beside-icon',
      tabBarHideOnKeyboard: true,
    }}>
      <Tab.Screen name="Liste" component={CatalogScreen} />
      <Tab.Screen name="Kaydedilenler" component={SavedScreen} />
    </Tab.Navigator>
  );
}

function StorageNotice({ status, onRetry }) {
  const { styles, palette } = useTheme();
  return (
    <SafeAreaView style={[styles.screen, styles.storageNotice]}>
      <View accessibilityLiveRegion="polite">
        {status === 'loading' ? (
          <>
            <ActivityIndicator color={palette.heading} />
            <Text style={styles.description}>Kayıtlar yükleniyor…</Text>
          </>
        ) : (
          <>
            <Text style={styles.description}>Kayıtlı şiirler ve tema ayarı okunamadı.</Text>
            <ActionButton label="Tekrar dene" onPress={onRetry} />
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

export default function App() {
  const preferences = usePreferences();
  const { darknessEnabled, storageStatus, retryStorage } = preferences;

  return (
    <SafeAreaProvider>
      <StatusBar style={darknessEnabled ? 'light' : 'dark'} />
      <PreferencesContext.Provider value={preferences}>
        <NavigationContainer theme={darknessEnabled ? darkTheme : lightTheme}>
          {storageStatus === 'ready' ? (
            <Stack.Navigator screenOptions={{ headerShown: false }}>
              <Stack.Screen name="Antoloji" component={HomeTabs} />
              <Stack.Screen name="Detay" component={PoemDetail} />
            </Stack.Navigator>
          ) : (
            <StorageNotice status={storageStatus} onRetry={retryStorage} />
          )}
        </NavigationContainer>
      </PreferencesContext.Provider>
    </SafeAreaProvider>
  );
}
