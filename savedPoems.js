import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useRef, useState } from 'react';
import { Alert } from 'react-native';

const storageKey = '@bsm447/whitman/preferences';

export function isPoem(poem) {
  return typeof poem?.title === 'string'
    && typeof poem.author === 'string'
    && (typeof poem.linecount === 'string' || typeof poem.linecount === 'number')
    && Number.isInteger(Number(poem.linecount))
    && Number(poem.linecount) >= 0
    && Array.isArray(poem.lines)
    && poem.lines.every((line) => typeof line === 'string');
}

export function useSavedPoems() {
  const [savedPoems, setSavedPoems] = useState([]);
  const [storageStatus, setStorageStatus] = useState('loading');
  const [attempt, setAttempt] = useState(0);
  const pendingWrite = useRef(Promise.resolve(null));

  useEffect(() => {
    let cancelled = false;

    AsyncStorage.getItem(storageKey).then((serialized) => {
      if (cancelled) return;

      const stored = JSON.parse(serialized) ?? {};
      const restored = Array.isArray(stored.savedPoems)
        ? stored.savedPoems.filter((poem) => isPoem(poem) && typeof poem.id === 'string')
        : [];
      pendingWrite.current = Promise.resolve({ ...stored, savedPoems: restored });
      setSavedPoems(restored);
      setStorageStatus('ready');
    }).catch(() => {
      if (!cancelled) setStorageStatus('error');
    });

    return () => { cancelled = true; };
  }, [attempt]);

  function toggleSavedPoem(poem) {
    pendingWrite.current = pendingWrite.current.then(async (stored) => {
      const remaining = stored.savedPoems.filter((saved) => saved.id !== poem.id);
      const next = remaining.length === stored.savedPoems.length ? [poem, ...remaining] : remaining;

      try {
        const updated = { ...stored, savedPoems: next };
        await AsyncStorage.setItem(storageKey, JSON.stringify(updated));
        setSavedPoems(next);
        return updated;
      } catch {
        Alert.alert('Değişiklik kaydedilemedi', 'Lütfen yeniden dene.');
        return stored;
      }
    });
  }

  function retryStorage() {
    setStorageStatus('loading');
    setAttempt((previous) => previous + 1);
  }

  return { savedPoems, storageStatus, toggleSavedPoem, retryStorage };
}
