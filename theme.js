import { DarkTheme, DefaultTheme } from '@react-navigation/native';
import { StyleSheet } from 'react-native';

const lightColors = {
  background: '#F8F5EE',
  border: '#D6D0C0',
  heading: '#233A2C',
  muted: '#4B6052',
  input: '#FFFCF5',
  text: '#333D36',
  accent: '#DDE8DD',
  longBadge: '#F0DFCC',
  switchOff: '#918E80',
  switchOn: '#507759',
};

const darkColors = {
  background: '#171E19',
  border: '#45554A',
  heading: '#F1F3E9',
  muted: '#BBCDBD',
  input: '#232D26',
  text: '#E0E9DF',
  accent: '#345340',
  longBadge: '#654A33',
  switchOff: '#606E63',
  switchOn: '#63876B',
};

function createTheme(base, palette) {
  return {
    ...base,
    colors: {
      ...base.colors,
      primary: palette.heading,
      background: palette.background,
      card: palette.background,
      border: palette.border,
      text: palette.text,
    },
    palette,
    styles: createStyles(palette),
  };
}

export const lightTheme = createTheme(DefaultTheme, lightColors);
export const darkTheme = createTheme(DarkTheme, darkColors);

function createStyles(colors) {
  return StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: colors.background,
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
      borderBottomColor: colors.border,
    },
    title: {
      color: colors.heading,
      fontSize: 36,
      fontWeight: '700',
    },
    subtitle: {
      marginTop: 8,
      color: colors.muted,
      fontSize: 20,
    },
    themeRow: {
      marginTop: 14,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
    },
    themeLabel: {
      flex: 1,
      color: colors.heading,
      fontSize: 15,
      fontWeight: '600',
    },
    sectionTitle: {
      marginTop: 24,
      color: colors.heading,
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
      borderColor: colors.border,
      borderRadius: 10,
      backgroundColor: colors.input,
      color: colors.heading,
      fontSize: 16,
    },
    description: {
      marginTop: 8,
      color: colors.text,
      fontSize: 17,
      lineHeight: 26,
    },
    poemRow: {
      paddingVertical: 14,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.border,
    },
    poemTitle: {
      color: colors.heading,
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
      color: colors.muted,
      fontSize: 14,
    },
    lengthBadge: {
      borderRadius: 10,
      paddingVertical: 3,
      paddingHorizontal: 8,
    },
    shortBadge: {
      backgroundColor: colors.accent,
    },
    longBadge: {
      backgroundColor: colors.longBadge,
    },
    badgeLabel: {
      color: colors.heading,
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
      backgroundColor: colors.accent,
    },
    actionLabel: {
      color: colors.heading,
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
      color: colors.heading,
      fontSize: 28,
      fontWeight: '700',
    },
    poemText: {
      marginTop: 24,
      color: colors.text,
      fontSize: 17,
      lineHeight: 27,
    },
    tabBar: {
      borderTopColor: colors.border,
    },
    tab: {
      borderRadius: 10,
      marginHorizontal: 6,
      marginVertical: 5,
    },
    tabLabel: {
      fontSize: 15,
      fontWeight: '600',
    },
    tabIcon: {
      display: 'none',
    },
    storageNotice: {
      padding: 24,
    },
  });
}
