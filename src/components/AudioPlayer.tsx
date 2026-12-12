import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';

const formatTime = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

// Bars spread evenly across the row (see justify-between on the seek bar).
const WAVE_HEIGHTS = Array.from({ length: 48 }, (_, i) => Math.round(10 + Math.abs(Math.sin(i * 1.7 + 0.6)) * 22));

/**
 * Audio row used on the talent profile and in the role application form:
 * play/pause button, title with time, and a waveform that doubles as the seek bar.
 * Starting one player pauses any other audio on the page.
 */
export default function AudioPlayer({ src, title }: { src: string; title: string }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    const onPlay = () => {
      document.querySelectorAll('audio').forEach((other) => {
        if (other !== a) other.pause();
      });
      setPlaying(true);
    };
    const onPause = () => setPlaying(false);
    const onTime = () => setCurrent(a.currentTime);
    const onMeta = () => {
      if (Number.isFinite(a.duration)) setDuration(a.duration);
    };
    a.addEventListener('play', onPlay);
    a.addEventListener('pause', onPause);
    a.addEventListener('timeupdate', onTime);
    a.addEventListener('loadedmetadata', onMeta);
    a.addEventListener('durationchange', onMeta);
    return () => {
      a.removeEventListener('play', onPlay);
      a.removeEventListener('pause', onPause);
      a.removeEventListener('timeupdate', onTime);
      a.removeEventListener('loadedmetadata', onMeta);
      a.removeEventListener('durationchange', onMeta);
    };
  }, []);

  const toggle = () => {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) a.play().catch(() => {});
    else a.pause();
  };

  const seekTo = (ratio: number) => {
    const a = audioRef.current;
    if (!a || !duration) return;
    a.currentTime = Math.min(Math.max(ratio, 0), 1) * duration;
    setCurrent(a.currentTime);
  };

  const progress = duration ? current / duration : 0;
  const timeLabel = duration ? (current > 0 ? `${formatTime(current)} / ${formatTime(duration)}` : formatTime(duration)) : '—';

  return (
    <div className="flex flex-wrap items-center gap-4 rounded-[22px] bg-[#FFEAF4] px-5 py-3.5">
      <audio ref={audioRef} src={src} preload="metadata" className="hidden" />
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? `Pause ${title}` : `Play ${title}`}
        className="flex h-[52px] w-[52px] shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#FF4FA3] text-[#0B1E6B] transition hover:brightness-95"
      >
        {playing ? <Pause className="h-6 w-6" fill="currentColor" /> : <Play className="ml-1 h-6 w-6" fill="currentColor" />}
      </button>

      <div className="min-w-0 flex-[1_1_140px]">
        <div className="truncate font-extrabold text-[#0B1E6B]">{title}</div>
        <div className="text-[13px] text-[#4A5588]">{timeLabel}</div>
      </div>

      {/* Waveform doubles as the seek bar: played part is solid, the rest is faded. */}
      <div
        role="slider"
        tabIndex={0}
        aria-label={`Seek ${title}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress * 100)}
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          seekTo((e.clientX - rect.left) / rect.width);
        }}
        onKeyDown={(e) => {
          if (!duration) return;
          if (e.key === 'ArrowLeft') seekTo((current - 5) / duration);
          else if (e.key === 'ArrowRight') seekTo((current + 5) / duration);
          else return;
          e.preventDefault();
        }}
        className="flex h-[34px] flex-[2_1_220px] cursor-pointer items-center justify-between gap-[3px] overflow-hidden text-[#0B1E6B]"
      >
        {WAVE_HEIGHTS.map((height, i) => (
          <span
            key={i}
            className={`block max-w-1 flex-[1_1_0] rounded-sm bg-current ${i / WAVE_HEIGHTS.length < progress ? '' : 'opacity-25'}`}
            style={{ height }}
          />
        ))}
      </div>
    </div>
  );
}
