import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const timings = JSON.parse(
  fs.readFileSync(path.resolve('src/data/timings.json'), 'utf8')
);
const fps = timings.fps || 30;

const outDir = path.resolve('output/previews');
fs.mkdirSync(outDir, {recursive: true});

const targets = [
  {name: '00-disaster-feedback.png', sceneIdx: 0, sec: 3.0},
  {name: '00-island-reveal.png', sceneIdx: 0, sec: 19.0},
  {name: '01-lobby-decision-tree.png', sceneIdx: 1, sec: 38.0},
  {name: '02-adaptive-audio.png', sceneIdx: 2, sec: 14.0},
  {name: '03-tab-sharing-split.png', sceneIdx: 3, sec: 49.0},
  {name: '03-captions-check.png', sceneIdx: 3, sec: 49.0, props: {showCaptions: true}},
  {name: '04-slides-studio-ink.png', sceneIdx: 4, sec: 32.0},
  {name: '05-push-to-talk-settings.png', sceneIdx: 5, sec: 22.0},
  {name: '05-keycap-spacebar.png', sceneIdx: 5, sec: 24.4},
  {name: '06-switch-here.png', sceneIdx: 6, sec: 8.5},
  {name: '07-gemini-summary.png', sceneIdx: 7, sec: 14.5},
  {name: '07-final-checklist.png', sceneIdx: 7, sec: 28.8},
];

const bundleDir = path.resolve('.remotion-bundle');
try {
  console.log('Bundling composition once...');
  execFileSync('npx', ['remotion', 'bundle', 'src/index.ts', `--out-dir=${bundleDir}`], {
    stdio: ['ignore', 'inherit', 'inherit'],
  });

  for (const t of targets) {
    const sc = timings.scenes[t.sceneIdx];
    const maxFrame = sc.startFrame + sc.durationInFrames - 1;
    const frame = Math.min(maxFrame, Math.round(sc.startFrame + t.sec * fps));
    const outPath = path.join(outDir, t.name);
    const args = ['remotion', 'still', bundleDir, 'MeetIslandVideo', outPath, `--frame=${frame}`];
    if (t.props) {
      args.push(`--props=${JSON.stringify(t.props)}`);
    }
    console.log(`Rendering still ${t.name} (frame ${frame})...`);
    execFileSync('npx', args, {stdio: 'inherit'});
  }
  console.log(`\nRendered ${targets.length} preview stills to ${outDir}`);
} finally {
  fs.rmSync(bundleDir, {recursive: true, force: true});
}
