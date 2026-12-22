import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';

export interface CursorKeyframe {
  frame: number;
  x: number;
  y: number;
  click?: boolean;
}

export const AnimatedCursor: React.FC<{
  keyframes: CursorKeyframe[];
  size?: number;
  visibleFrom?: number;
  visibleTo?: number;
}> = ({keyframes, size = 32, visibleFrom = 0, visibleTo = 99999}) => {
  const frame = useCurrentFrame();
  if (frame < visibleFrom || frame > visibleTo || keyframes.length === 0) {
    return null;
  }

  let x = keyframes[0].x;
  let y = keyframes[0].y;
  let clickProgress = -1;

  for (let i = 0; i < keyframes.length; i++) {
    const curr = keyframes[i];
    const next = keyframes[i + 1];
    if (curr.click && frame >= curr.frame && frame <= curr.frame + 18) {
      clickProgress = (frame - curr.frame) / 18;
    }
    if (next && frame >= curr.frame && frame <= next.frame) {
      const t = interpolate(frame, [curr.frame, next.frame], [0, 1], {
        easing: Easing.bezier(0.22, 1, 0.36, 1),
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      x = curr.x + (next.x - curr.x) * t;
      y = curr.y + (next.y - curr.y) * t;
      break;
    }
    if (!next && frame >= curr.frame) {
      x = curr.x;
      y = curr.y;
    }
  }

  const pressScale =
    clickProgress >= 0 && clickProgress < 0.35
      ? interpolate(clickProgress, [0, 0.18, 0.35], [1, 0.84, 1])
      : 1;

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        pointerEvents: 'none',
        zIndex: 80,
      }}
    >
      {clickProgress >= 0 && (
        <div
          style={{
            position: 'absolute',
            left: -24,
            top: -24,
            width: 48,
            height: 48,
            borderRadius: '50%',
            border: '2.5px solid #2DD4BF',
            transform: `scale(${interpolate(clickProgress, [0, 1], [0.3, 1.55])})`,
            opacity: interpolate(clickProgress, [0, 0.25, 1], [0.95, 0.75, 0]),
          }}
        />
      )}
      <svg
        width={size}
        height={size}
        viewBox="0 0 28 28"
        fill="none"
        style={{
          transform: `scale(${pressScale})`,
          transformOrigin: '4px 2px',
          filter: 'drop-shadow(0 4px 10px rgba(0,0,0,0.55))',
        }}
      >
        <path
          d="M4 2L22 14.5L13.6 15.8L10.3 24L4 2Z"
          fill="#FFFFFF"
          stroke="#0F172A"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};
