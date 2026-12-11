import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useRef, useState } from 'react';
import { Alert } from 'react-native';

const storageKey = '@bsm447/whitman/preferences';
const defaultPreferences = { savedPoems: [], darknessEnabled: false };

export function isPoem(poem) {
  return typeof poem?.title === 'string'
    && typeof poem.author === 'string'
    && (typeof poem.linecount === 'string' || typeof poem.linecount === 'number')
    && Number.isInteger(Number(poem.linecount))
    && Number(poem.linecount) >= 0
    && Array.isArray(poem.lines)
    && poem.lines.every((line) => typeof line === 'string');
}

export function usePreferences() {
  const [preferences, setPreferences] = useState(defaultPreferences);
  const [storageStatus, setStorageStatus] = useState('loading');
  const [attempt, setAttempt] = useState(0);
  const pendingWrite = useRef(Promise.resolve(defaultPreferences));

  useEffect(() => {
    let cancelled = false;

    AsyncStorage.getItem(storageKey).then((serialized) => {
      if (cancelled) return;

      const stored = JSON.parse(serialized) ?? {};
      const savedPoems = Array.isArray(stored.savedPoems)
        ? stored.savedPoems.filter((poem) => isPoem(poem) && typeof poem.id === 'string')
        : [];
      const restored = { ...stored, savedPoems, darknessEnabled: stored.darknessEnabled === true };
      pendingWrite.current = Promise.resolve(restored);
      setPreferences(restored);
      setStorageStatus('ready');
    }).catch(() => {
      if (!cancelled) setStorageStatus('error');
    });

    return () => { cancelled = true; };
  }, [attempt]);

  function updatePreferences(update) {
    pendingWrite.current = pendingWrite.current.then(async (stored) => {
      const updated = update(stored);
      try {
        await AsyncStorage.setItem(storageKey, JSON.stringify(updated));
        setPreferences(updated);
        return updated;
      } catch {
        Alert.alert('Değişiklik kaydedilemedi', 'Lütfen yeniden dene.');
        return stored;
      }
    });
  }

  function toggleSavedPoem(poem) {
    updatePreferences((stored) => {
      const remaining = stored.savedPoems.filter((saved) => saved.id !== poem.id);
      const savedPoems = remaining.length === stored.savedPoems.length ? [poem, ...remaining] : remaining;
      return { ...stored, savedPoems };
    });
  }

  function setDarknessEnabled(darknessEnabled) {
    updatePreferences((stored) => ({ ...stored, darknessEnabled }));
  }

  function retryStorage() {
    setStorageStatus('loading');
    setAttempt((previous) => previous + 1);
  }

  return { ...preferences, storageStatus, toggleSavedPoem, setDarknessEnabled, retryStorage };
}
