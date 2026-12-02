import { useState, useCallback, useRef, useEffect } from 'react';
import { readTextStream } from '../lib/readTextStream';
import { language, pointDescription, pointTitle } from '../services/guide/settings';
import type { Point } from '../types';

export function useAiReflection() {
  const [aiReflection, setReflection] = useState('');
  const [error, setError] = useState('');
  const [isGenerating, setBusy] = useState(false);
  const pending = useRef<AbortController | null>(null);
  const saved = useRef(new Map<string, string>());
  const reset = useCallback(() => {
    pending.current?.abort();
    pending.current = null;
    setReflection('');
    setError('');
    setBusy(false);
  }, []);
  useEffect(() => () => pending.current?.abort(), []);
  const generate = useCallback(async (point: Point) => {
    if (pending.current) return;
    const description = pointDescription(point),
      place = pointTitle(point),
      key = JSON.stringify([language, place, description]);
    setError('');
    if (saved.current.has(key)) {
      setReflection(saved.current.get(key)!);
      return;
    }
    const task = new AbortController();
    pending.current = task;
    setBusy(true);
    try {
      const response = await fetch('/api/reflection', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ place, description: description.slice(0, 2200), language }),
        signal: task.signal,
      });
      const result = await readTextStream(response, (value) => {
        if (!task.signal.aborted) setReflection(value);
      });
      saved.current.set(key, result);
    } catch (e) {
      if (!task.signal.aborted) {
        setReflection('');
        setError(e instanceof Error ? e.message : 'Błąd połączenia.');
      }
    } finally {
      if (pending.current === task) {
        pending.current = null;
        setBusy(false);
      }
    }
  }, []);
  return { aiReflection, error, isGenerating, generate, reset };
}
