import { useEffect, useRef, useState } from "react";
import type { Surah } from "../data";

const pad = (n: number) => String(n).padStart(3, "0");

/** Аудио аятов в исполнении Мишари Рашида (everyayah.com). */
export const ayahAudioUrl = (surah: number, ayah: number) =>
  `https://everyayah.com/data/Alafasy_128kbps/${pad(surah)}${pad(ayah)}.mp3`;

/**
 * Плеер аятов одной суры.
 *  - toggleVerse(n)  — Play/Pause отдельного аята;
 *  - toggleSurah()   — Play/Pause всей суры (аяты воспроизводятся подряд).
 * Компонент, который использует хук, нужно монтировать с key={surah.id},
 * тогда при смене суры воспроизведение останавливается само.
 */
export function useAyahPlayer(surah: Surah) {
  const total = surah.verses.length;
  const audioRef = useRef<HTMLAudioElement | null>(null);
  // Актуальные значения для обработчиков <audio>, которые живут дольше одного рендера.
  const live = useRef<{ current: number | null; queue: boolean }>({ current: null, queue: false });

  const [current, setCurrent] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [queue, setQueue] = useState(false);
  const [error, setError] = useState(false);

  function reset() {
    live.current = { current: null, queue: false };
    setCurrent(null);
    setQueue(false);
    setPlaying(false);
  }

  function ensureAudio(): HTMLAudioElement {
    if (!audioRef.current) {
      const audio = new Audio();
      audio.onended = () => {
        const { current: cur, queue: q } = live.current;
        if (q && cur !== null && cur < total) start(cur + 1, true);
        else reset();
      };
      audio.onerror = () => {
        reset();
        setError(true);
      };
      audioRef.current = audio;
    }
    return audioRef.current;
  }

  function start(verse: number, continuous: boolean) {
    const audio = ensureAudio();
    live.current = { current: verse, queue: continuous };
    setCurrent(verse);
    setQueue(continuous);
    setPlaying(true);
    setError(false);
    audio.src = ayahAudioUrl(surah.id, verse);
    audio.play().catch((e: unknown) => {
      // AbortError — пользователь успел переключить аят, это не ошибка.
      if (e instanceof DOMException && e.name === "AbortError") return;
      if (live.current.current === verse) {
        setPlaying(false);
        setError(true);
      }
    });
  }

  function pause() {
    audioRef.current?.pause();
    setPlaying(false);
  }

  function resume() {
    setPlaying(true);
    audioRef.current?.play().catch(() => {
      setPlaying(false);
      setError(true);
    });
  }

  function toggleVerse(n: number) {
    if (current === n) (playing ? pause : resume)();
    else start(n, false);
  }

  function toggleSurah() {
    if (queue && current !== null) (playing ? pause : resume)();
    else start(1, true);
  }

  useEffect(
    () => () => {
      const audio = audioRef.current;
      if (audio) {
        audio.onended = null;
        audio.onerror = null;
        audio.pause();
      }
    },
    [],
  );

  return { current, playing, queue, error, toggleVerse, toggleSurah };
}
