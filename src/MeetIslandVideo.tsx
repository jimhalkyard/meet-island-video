import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile} from 'remotion';
import timingsData from './data/timings.json';
import {VIDEO_FPS} from './data/script';
import {Scene0ColdOpen} from './scenes/Scene0ColdOpen';
import {Scene1LobbyDecision} from './scenes/Scene1LobbyDecision';
import {Scene2AdaptiveAudio} from './scenes/Scene2AdaptiveAudio';
import {Scene3TabSharingPip} from './scenes/Scene3TabSharingPip';
import {Scene4GoogleSlides} from './scenes/Scene4GoogleSlides';
import {Scene5PushToTalk} from './scenes/Scene5PushToTalk';
import {Scene6SwitchHereViewport} from './scenes/Scene6SwitchHereViewport';
import {Scene7AiHygieneOutro} from './scenes/Scene7AiHygieneOutro';
import {COLORS} from './components/theme';

export type MeetIslandVideoProps = {
  showCaptions?: boolean;
};

export function resolveAudioSrc(audioFile: string): string {
  // Remotion Studio / CLI render / stills set window.remotion_staticBase
  if (
    typeof window !== 'undefined' &&
    (window as Window & {remotion_staticBase?: string}).remotion_staticBase
  ) {
    return staticFile(audioFile);
  }
  // Vite web player builds use relative base './' so subpath hosting works cleanly
  const viteBase =
    ((import.meta as unknown as {env?: {BASE_URL?: string}}).env?.BASE_URL) ?? './';
  const normalizedBase = viteBase.endsWith('/') ? viteBase : `${viteBase}/`;
  const cleanFile = audioFile.replace(/^\/+/, '');
  return `${normalizedBase}${cleanFile}`;
}

const SCENE_COMPONENTS = [
  Scene0ColdOpen,
  Scene1LobbyDecision,
  Scene2AdaptiveAudio,
  Scene3TabSharingPip,
  Scene4GoogleSlides,
  Scene5PushToTalk,
  Scene6SwitchHereViewport,
  Scene7AiHygieneOutro,
];

export const MeetIslandVideo: React.FC<MeetIslandVideoProps> = ({showCaptions = false}) => {
  return (
    <AbsoluteFill style={{backgroundColor: COLORS.bg}}>
      {timingsData.scenes.map((scene) => {
        const SceneComponent = SCENE_COMPONENTS[scene.index];
        if (!SceneComponent) return null;
        return (
          <Sequence
            key={scene.id}
            name={scene.title}
            from={scene.startFrame}
            durationInFrames={scene.durationInFrames}
            premountFor={VIDEO_FPS * 2}
          >
            <Audio src={resolveAudioSrc(scene.audioFile)} pauseWhenBuffering />
            <SceneComponent cues={scene.cues} showCaptions={showCaptions} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
