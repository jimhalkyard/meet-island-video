import scenesData from './scenes.json';

export interface SceneSpec {
  id: string;
  index: number;
  shortLabel: string;
  title: string;
  subtitle: string;
  onScreenText: string[];
  voiceover: string;
  /** Cleaned text for TTS engine so spoken cadence sounds crisp */
  ttsText: string;
  padSec: number;
}

export const VIDEO_FPS = 30;
export const VIDEO_WIDTH = 1920;
export const VIDEO_HEIGHT = 1080;

export const SCENES: SceneSpec[] = scenesData;
