import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {Player, PlayerRef} from '@remotion/player';
import {prefetch} from 'remotion';
import {
  Maximize,
  Minimize,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Subtitles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import timingsData from '../data/timings.json';
import {SCENES, VIDEO_FPS, VIDEO_HEIGHT, VIDEO_WIDTH} from '../data/script';
import {MeetIslandVideo, resolveAudioSrc} from '../MeetIslandVideo';
import {IslandShieldIcon} from '../components/Icons';

const SPEEDS = [0.75, 1, 1.25, 1.5];

function fmtTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

export const App: React.FC = () => {
  const playerRef = useRef<PlayerRef>(null);
  const stageRef = useRef<HTMLElement>(null);
  const scrubberRef = useRef<HTMLDivElement>(null);
  const activeCueRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef(0);
  const draggingRef = useRef(false);

  const [frame, setFrame] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [showCaptions, setShowCaptions] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const totalFrames = timingsData.totalDurationInFrames;
  const totalSec = totalFrames / VIDEO_FPS;
  const currentSec = frame / VIDEO_FPS;

  // Determine active scene
  const activeSceneTiming = useMemo(() => {
    for (let i = timingsData.scenes.length - 1; i >= 0; i--) {
      if (frame >= timingsData.scenes[i].startFrame) return timingsData.scenes[i];
    }
    return timingsData.scenes[0];
  }, [frame]);

  const activeSceneIndexRef = useRef(activeSceneTiming.index);
  activeSceneIndexRef.current = activeSceneTiming.index;

  const activeSceneSpec = SCENES[activeSceneTiming.index] ?? SCENES[0];
  const sceneLocalSec = (frame - activeSceneTiming.startFrame) / VIDEO_FPS;

  // Determine single active transcript cue index (no overlapping highlights)
  const activeCueIdx = useMemo(() => {
    const cues = activeSceneTiming.cues;
    for (let i = 0; i < cues.length; i++) {
      const c = cues[i];
      const isLast = i === cues.length - 1;
      if (sceneLocalSec >= c.startSec && (sceneLocalSec < c.endSec || (isLast && sceneLocalSec <= c.endSec + 0.1))) {
        return i;
      }
    }
    return -1;
  }, [activeSceneTiming.cues, sceneLocalSec]);

  // Auto-scroll active transcript cue into view when it changes
  useEffect(() => {
    if (activeCueIdx >= 0) {
      activeCueRef.current?.scrollIntoView({block: 'nearest', behavior: 'smooth'});
    }
  }, [activeSceneTiming.id, activeCueIdx]);

  // Memoize inputProps so <Player> doesn't receive a new object 30 times/sec
  const inputProps = useMemo(() => ({showCaptions}), [showCaptions]);

  // Prefetch all scene narration files (~1.6 MB total) into blob URLs so scene
  // transitions never stall on cold network fetches.
  useEffect(() => {
    const handles = timingsData.scenes.map((scene) =>
      prefetch(resolveAudioSrc(scene.audioFile), {
        contentType: scene.audioFile.endsWith('.m4a') ? 'audio/mp4' : 'audio/mpeg',
      })
    );
    return () => {
      handles.forEach((h) => h.free());
    };
  }, []);

  // Sync mute state via PlayerRef API
  useEffect(() => {
    const p = playerRef.current;
    if (!p) return;
    if (muted) {
      p.mute();
    } else {
      p.unmute();
    }
  }, [muted]);

  // Track fullscreen state cleanly
  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  // Subscribe to player frame & play state events
  useEffect(() => {
    const p = playerRef.current;
    if (!p) return;
    const onFrame = (e: {detail: {frame: number}}) => {
      frameRef.current = e.detail.frame;
      setFrame(e.detail.frame);
    };
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onEnded = () => setPlaying(false);
    p.addEventListener('frameupdate', onFrame);
    p.addEventListener('play', onPlay);
    p.addEventListener('pause', onPause);
    p.addEventListener('ended', onEnded);
    return () => {
      p.removeEventListener('frameupdate', onFrame);
      p.removeEventListener('play', onPlay);
      p.removeEventListener('pause', onPause);
      p.removeEventListener('ended', onEnded);
    };
  }, []);

  const seekTo = useCallback(
    (targetFrame: number) => {
      const clamped = Math.max(0, Math.min(totalFrames - 1, Math.round(targetFrame)));
      frameRef.current = clamped;
      playerRef.current?.seekTo(clamped);
      setFrame(clamped);
    },
    [totalFrames]
  );

  const togglePlay = useCallback((e?: React.SyntheticEvent) => {
    playerRef.current?.toggle(e);
  }, []);

  const jumpScene = useCallback(
    (delta: number) => {
      const nextIdx = Math.max(
        0,
        Math.min(timingsData.scenes.length - 1, activeSceneIndexRef.current + delta)
      );
      seekTo(timingsData.scenes[nextIdx].startFrame);
    },
    [seekTo]
  );

  const toggleFullscreen = useCallback(() => {
    const el = stageRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      el.requestFullscreen().catch(() => {});
    }
  }, []);

  // Keyboard shortcuts (does not re-subscribe on frame ticks)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (
        tag === 'INPUT' ||
        tag === 'SELECT' ||
        tag === 'TEXTAREA' ||
        target?.isContentEditable
      ) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        togglePlay(e as unknown as React.SyntheticEvent);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        seekTo(frameRef.current + VIDEO_FPS * 5);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        seekTo(frameRef.current - VIDEO_FPS * 5);
      } else if (e.key === ']') {
        jumpScene(1);
      } else if (e.key === '[') {
        jumpScene(-1);
      } else if (e.key.toLowerCase() === 'c') {
        setShowCaptions((v) => !v);
      } else if (e.key.toLowerCase() === 'f') {
        toggleFullscreen();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [jumpScene, seekTo, toggleFullscreen, togglePlay]);

  const scrubFromClientX = useCallback(
    (clientX: number) => {
      const el = scrubberRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      seekTo(ratio * (totalFrames - 1));
    },
    [seekTo, totalFrames]
  );

  const handleScrubPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    scrubFromClientX(e.clientX);
  };

  const handleScrubPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    scrubFromClientX(e.clientX);
  };

  const handleScrubPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  return (
    <div className="app-shell">
      {/* Top Bar */}
      <header className="topbar">
        <div className="brand">
          <IslandShieldIcon size={24} glow />
          <span className="brand-title">Google Meet for Island</span>
        </div>
        <div className="topbar-meta">
          <span>{fmtTime(totalSec)} · {timingsData.scenes.length} Chapters</span>
          <span>·</span>
          <span>Voice: {timingsData.voice}</span>
        </div>
      </header>

      <div className="workspace">
        {/* Left Chapter Navigation Rail */}
        <aside className="chapter-rail">
          <div className="rail-heading">Chapters</div>
          {timingsData.scenes.map((sc) => {
            const spec = SCENES[sc.index];
            const isActive = sc.index === activeSceneTiming.index;
            const localProgress = isActive
              ? Math.max(0, Math.min(100, ((frame - sc.startFrame) / Math.max(1, sc.durationInFrames)) * 100))
              : frame >= sc.startFrame + sc.durationInFrames
              ? 100
              : 0;
            return (
              <button
                key={sc.id}
                className={`chapter-btn ${isActive ? 'active' : ''}`}
                onClick={() => seekTo(sc.startFrame)}
              >
                <div className="chapter-top">
                  <span>{spec?.shortLabel ?? `0${sc.index}`}</span>
                  <span>{fmtTime(sc.startSec)}</span>
                </div>
                <div className="chapter-title">{sc.title}</div>
                <div className="chapter-progress">
                  <div className="chapter-progress-fill" style={{width: `${localProgress}%`}} />
                </div>
              </button>
            );
          })}
        </aside>

        {/* Center Video Stage + Transport Bar (fullscreen container keeps controls visible) */}
        <main className="stage-col" ref={stageRef}>
          <div className="player-viewport">
            <div className="player-aspect">
              <Player
                ref={playerRef}
                component={MeetIslandVideo}
                inputProps={inputProps}
                durationInFrames={totalFrames}
                compositionWidth={VIDEO_WIDTH}
                compositionHeight={VIDEO_HEIGHT}
                fps={VIDEO_FPS}
                playbackRate={speed}
                controls={false}
                clickToPlay
                style={{width: '100%', height: '100%'}}
              />
            </div>
          </div>

          <div className="transport-bar">
            {/* Draggable, accessible scrubber with chapter markers */}
            <div
              ref={scrubberRef}
              className="scrubber-wrap"
              role="slider"
              tabIndex={0}
              aria-label="Seek timeline"
              aria-valuemin={0}
              aria-valuemax={Math.round(totalSec)}
              aria-valuenow={Math.round(currentSec)}
              onPointerDown={handleScrubPointerDown}
              onPointerMove={handleScrubPointerMove}
              onPointerUp={handleScrubPointerUp}
              onPointerCancel={handleScrubPointerUp}
            >
              <div className="scrubber-track">
                <div
                  className="scrubber-fill"
                  style={{width: `${(frame / Math.max(1, totalFrames - 1)) * 100}%`}}
                />
                {timingsData.scenes.slice(1).map((sc) => (
                  <div
                    key={sc.id}
                    className="scrubber-tick"
                    style={{left: `${(sc.startFrame / Math.max(1, totalFrames - 1)) * 100}%`}}
                  />
                ))}
                <div
                  className="scrubber-thumb"
                  style={{left: `${(frame / Math.max(1, totalFrames - 1)) * 100}%`}}
                />
              </div>
            </div>

            <div className="controls-row">
              <div className="controls-group">
                <button className="icon-btn primary" onClick={togglePlay} title="Play / Pause (Space)">
                  {playing ? <Pause size={16} /> : <Play size={16} />}
                  <span>{playing ? 'Pause' : 'Play'}</span>
                </button>
                <button className="icon-btn" onClick={() => jumpScene(-1)} title="Previous Chapter ([)">
                  <SkipBack size={15} />
                </button>
                <button className="icon-btn" onClick={() => jumpScene(1)} title="Next Chapter (])">
                  <SkipForward size={15} />
                </button>
                <span className="timecode">
                  {fmtTime(currentSec)} / {fmtTime(totalSec)}
                </span>
              </div>

              <div className="controls-group">
                <select
                  className="speed-select"
                  value={speed}
                  onChange={(e) => setSpeed(Number(e.target.value))}
                  aria-label="Playback speed"
                >
                  {SPEEDS.map((s) => (
                    <option key={s} value={s}>
                      {s}x
                    </option>
                  ))}
                </select>
                <button
                  className={`icon-btn ${showCaptions ? 'toggled' : ''}`}
                  onClick={() => setShowCaptions((v) => !v)}
                  title="Toggle Captions (C)"
                >
                  <Subtitles size={16} />
                  <span>CC</span>
                </button>
                <button className="icon-btn" onClick={() => setMuted((m) => !m)} title="Mute / Unmute">
                  {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                </button>
                <button
                  className="icon-btn"
                  onClick={toggleFullscreen}
                  title={isFullscreen ? 'Exit Fullscreen (F)' : 'Fullscreen (F)'}
                  aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                >
                  {isFullscreen ? <Minimize size={15} /> : <Maximize size={15} />}
                </button>
              </div>
            </div>
          </div>
        </main>

        {/* Right Panel: Takeaways + Live Synced Transcript */}
        <aside className="notes-rail">
          <div className="panel-card">
            <div className="rail-heading" style={{padding: '0 0 6px'}}>
              Key Takeaways · {activeSceneSpec.shortLabel}
            </div>
            {activeSceneSpec.onScreenText.map((item, i) => (
              <div key={i} className="takeaway-item">
                {item}
              </div>
            ))}
          </div>

          <div className="panel-card" style={{flex: 1, display: 'flex', flexDirection: 'column', gap: 6}}>
            <div className="rail-heading" style={{padding: '0 0 6px'}}>
              Live Transcript
            </div>
            {activeSceneTiming.cues.map((cue, idx) => {
              const active = idx === activeCueIdx;
              return (
                <div
                  key={idx}
                  ref={active ? activeCueRef : undefined}
                  className={`cue-line ${active ? 'active' : ''}`}
                  onClick={() => seekTo(activeSceneTiming.startFrame + cue.startSec * VIDEO_FPS)}
                >
                  {cue.text}
                </div>
              );
            })}
          </div>

          <div className="kbd-hint">
            <span><kbd>Space</kbd> Play</span>
            <span><kbd>←</kbd><kbd>→</kbd> ±5s</span>
            <span><kbd>[</kbd><kbd>]</kbd> Chapter</span>
            <span><kbd>C</kbd> CC</span>
            <span><kbd>F</kbd> Full</span>
          </div>
        </aside>
      </div>
    </div>
  );
};
