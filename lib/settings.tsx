'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react';
import { getAudio } from './audio';
import { useQuality, type Quality } from './quality';

type Settings = {
  quality: Quality;
  muted: boolean;
  volume: number;
  musicStarted: boolean;
  calm: boolean;
  toggleMute: () => void;
  setVolume: (v: number) => void;
  toggleCalm: () => void;
  startMusic: () => void;
  toggleMusic: () => void;
  play: (name: Parameters<ReturnType<typeof getAudio>['play']>[0]) => void;
};

const Ctx = createContext<Settings | null>(null);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const baseQuality = useQuality();
  const [muted, setMuted] = useState(false);
  const [volume, setVolumeState] = useState(0.7);
  const [calm, setCalm] = useState(false);
  const [musicStarted, setMusicStarted] = useState(false);
  const audio = getAudio();
  const hydrated = useRef(false);

  // restore preferensi
  useEffect(() => {
    try {
      const raw = localStorage.getItem('sinta:settings');
      if (raw) {
        const parsed = JSON.parse(raw) as { muted?: boolean; volume?: number; calm?: boolean };
        if (typeof parsed.muted === 'boolean') setMuted(parsed.muted);
        if (typeof parsed.volume === 'number') setVolumeState(parsed.volume);
        if (typeof parsed.calm === 'boolean') setCalm(parsed.calm);
      }
    } catch {
      /* ignore */
    }
    hydrated.current = true;
  }, []);

  // sinkron ke audio engine
  useEffect(() => {
    audio.setVolume(volume);
    audio.setMuted(muted);
    if (hydrated.current) {
      try {
        localStorage.setItem('sinta:settings', JSON.stringify({ muted, volume, calm }));
      } catch {
        /* ignore */
      }
    }
  }, [audio, muted, volume, calm]);

  // calm mode => turunkan kualitas & hilangkan loop dekoratif
  useEffect(() => {
    document.documentElement.classList.toggle('calm', calm);
  }, [calm]);

  // pause musik saat tab disembunyikan
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) audio.setMuted(true);
      else audio.setMuted(muted);
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [audio, muted]);

  const startMusic = useCallback(() => {
    void audio.startMusic();
    setMusicStarted(true);
  }, [audio]);

  const toggleMusic = useCallback(() => {
    if (!audio.ready) {
      void audio.startMusic();
      setMusicStarted(true);
      return;
    }
    const on = audio.toggleMusic();
    setMusicStarted(on);
  }, [audio]);

  const play = useCallback(
    (name: Parameters<typeof audio.play>[0]) => {
      audio.play(name);
    },
    [audio]
  );

  const quality = useMemo<Quality>(() => (calm ? { ...baseQuality, reduced: true, bloom: false } : baseQuality), [
    baseQuality,
    calm
  ]);

  const value = useMemo<Settings>(
    () => ({
      quality,
      muted,
      volume,
      musicStarted,
      calm,
      toggleMute: () => {
        const next = !muted;
        setMuted(next);
        if (!next) void audio.unlock();
      },
      setVolume: (v: number) => {
        setVolumeState(v);
        if (v > 0 && muted) setMuted(false);
      },
      toggleCalm: () => setCalm((c) => !c),
      startMusic,
      toggleMusic,
      play
    }),
    [quality, muted, volume, musicStarted, calm, audio, startMusic, toggleMusic, play]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSettings(): Settings {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useSettings harus dipakai di dalam <SettingsProvider>');
  return ctx;
}
