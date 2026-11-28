import { createRef, useEffect, useRef, useState, type RefObject } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { Player, type PlayerRef } from "@remotion/player";
import { BudgetIntro } from "./Composition";

type MotionHandle = { play: () => void; pause: () => void; destroy: () => void; reducedMotion: boolean };
declare global { interface Window { PanaVineriMotion: { mount: (element: HTMLElement) => MotionHandle }; } }

function playFromBeginningIfEnded(player: PlayerRef | null) {
  if ((player?.getCurrentFrame() ?? 0) >= 358) player?.seekTo(0);
  player?.play();
}

const PlayerSurface = ({ player, reducedMotion }: { player: RefObject<PlayerRef | null>; reducedMotion: boolean }) => {
  const [playing, setPlaying] = useState(false);
  const position = useRef<HTMLInputElement>(null);
  const clock = useRef<HTMLOutputElement>(null);

  useEffect(() => {
    const current = player.current;
    if (!current) return;
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const updateFrame = ({ detail: { frame } }: { detail: { frame: number } }) => {
      const seconds = frame >= 359 ? 12 : Math.floor(frame / 30);
      if (position.current) {
        position.current.value = String(frame);
        position.current.setAttribute('aria-valuetext', `${seconds} din 12 secunde`);
      }
      if (clock.current) clock.current.textContent = `0:${String(seconds).padStart(2, '0')} / 0:12`;
    };
    current.addEventListener('play', onPlay);
    current.addEventListener('pause', onPause);
    current.addEventListener('ended', onPause);
    current.addEventListener('frameupdate', updateFrame);
    current.addEventListener('seeked', updateFrame);
    return () => {
      current.removeEventListener('play', onPlay);
      current.removeEventListener('pause', onPause);
      current.removeEventListener('ended', onPause);
      current.removeEventListener('frameupdate', updateFrame);
      current.removeEventListener('seeked', updateFrame);
    };
  }, [player]);

  return (
    <div>
      <div aria-hidden="true">
        <Player
          ref={player}
          component={BudgetIntro}
          durationInFrames={360}
          compositionWidth={960}
          compositionHeight={600}
          fps={30}
          controls={false}
          clickToPlay={false}
          spaceKeyToPlayOrPause={false}
          autoPlay={false}
          loop={false}
          moveToBeginningWhenEnded={false}
          initialFrame={reducedMotion ? 359 : 0}
          numberOfSharedAudioTags={0}
          showVolumeControls={false}
          allowFullscreen={false}
          style={{ width: "100%", borderRadius: 16, overflow: "hidden", backgroundColor: "#f7f5ed" }}
        />
      </div>
      <div style={{ padding: '4px 20px 8px', color: '#172a26' }} role="group" aria-label="Controale animație">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button type="button" onClick={() => playing ? player.current?.pause() : playFromBeginningIfEnded(player.current)} aria-label={playing ? 'Pune animația pe pauză' : 'Redă animația'} style={{ minWidth: 96, minHeight: 44, padding: '8px 16px', border: '1px solid #245d48', borderRadius: 9, background: '#245d48', color: '#fffef8', font: '600 14px Arial, sans-serif', cursor: 'pointer' }}>{playing ? 'Pauză' : 'Redă'}</button>
          <button type="button" onClick={() => { player.current?.seekTo(0); player.current?.play(); }} aria-label="Reia animația de la început" title="Reia animația de la început" style={{ width: 44, height: 44, flexShrink: 0, padding: 0, border: '1px solid #b6c4b8', borderRadius: 9, background: 'transparent', color: '#245d48', font: '26px Arial, sans-serif', cursor: 'pointer', display: 'grid', placeItems: 'center' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 10a9 9 0 1 1 2.5 8.2M3 4v6h6" /></svg></button>
          <output ref={clock} aria-hidden="true" style={{ marginLeft: 'auto', font: '12px Consolas, monospace', whiteSpace: 'nowrap', color: '#63746c' }}>{reducedMotion ? '0:12' : '0:00'} / 0:12</output>
        </div>
        <input ref={position} type="range" min={0} max={359} step={1} defaultValue={reducedMotion ? 359 : 0} aria-label="Poziția animației" aria-valuetext={reducedMotion ? '12 din 12 secunde' : '0 din 12 secunde'} onChange={event => { player.current?.pause(); player.current?.seekTo(Number(event.currentTarget.value)); }} style={{ display: 'block', margin: 0, width: '100%', height: 44, accentColor: '#245d48', cursor: 'pointer' }} />
      </div>
    </div>
  );
};

/** The only entry point used by the vanilla application. All dependencies are local. */
function mount(element: HTMLElement): MotionHandle {
  const root = createRoot(element);
  const player = createRef<PlayerRef>();
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let destroyed = false;

  flushSync(() => root.render(<PlayerSurface player={player} reducedMotion={reducedMotion} />));

  return {
    reducedMotion,
    play() {
      if (destroyed) return;
      playFromBeginningIfEnded(player.current);
    },
    pause() { if (!destroyed) player.current?.pause(); },
    destroy() {
      if (destroyed) return;
      player.current?.pause();
      root.unmount();
      destroyed = true;
    },
  };
}

window.PanaVineriMotion = { mount };
