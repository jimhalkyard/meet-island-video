import React from 'react';
import {Composition} from 'remotion';
import timingsData from './data/timings.json';
import {MeetIslandVideo, MeetIslandVideoProps} from './MeetIslandVideo';
import {VIDEO_FPS, VIDEO_HEIGHT, VIDEO_WIDTH} from './data/script';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="MeetIslandVideo"
        component={MeetIslandVideo}
        durationInFrames={timingsData.totalDurationInFrames}
        fps={VIDEO_FPS}
        width={VIDEO_WIDTH}
        height={VIDEO_HEIGHT}
        defaultProps={{showCaptions: false} satisfies MeetIslandVideoProps}
      />
    </>
  );
};
