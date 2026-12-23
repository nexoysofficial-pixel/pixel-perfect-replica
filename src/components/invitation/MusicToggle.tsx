import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { wedding } from "@/config/wedding";
import { AmbientAudio } from "@/lib/ambient-audio";

export function MusicToggle() {
  const [playing, setPlaying] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const ambient = useRef<AmbientAudio | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    return () => {
      ambient.current?.dispose();
      audio.current?.pause();
    };
  }, []);

  const toggle = async () => {
    try {
      setUnavailable(false);
      if (wedding.music.file) {
        if (!audio.current) {
          audio.current = new Audio(wedding.music.file);
          audio.current.loop = true;
          audio.current.volume = 0.28;
        }
        if (playing) audio.current.pause();
        else await audio.current.play();
      } else {
        if (!ambient.current) ambient.current = new AmbientAudio();
        if (playing) ambient.current.stop();
        else await ambient.current.start();
      }
      setPlaying(!playing);
    } catch {
      setUnavailable(true);
      setPlaying(false);
    }
  };

  return (
    <button
      type="button"
      onClick={() => void toggle()}
      aria-label={playing ? "Pause background music" : "Play background music"}
      aria-pressed={playing}
      title={unavailable ? "Audio is unavailable in this browser" : wedding.music.title}
      className="fixed top-4 right-4 z-[80] flex min-h-11 items-center gap-2 rounded-full border border-gold/40 bg-emerald-deep/85 px-3.5 text-[9px] font-medium tracking-[0.16em] text-gold-light uppercase shadow-elegant backdrop-blur-md transition hover:border-gold hover:bg-emerald sm:top-6 sm:right-6 sm:px-4"
    >
      {playing ? <Volume2 className="size-4" aria-hidden="true" /> : <VolumeX className="size-4" aria-hidden="true" />}
      <span className="hidden sm:inline">{unavailable ? "Audio unavailable" : playing ? "Sound on" : "Sound off"}</span>
    </button>
  );
}
