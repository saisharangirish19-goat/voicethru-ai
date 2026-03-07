'use client';

import { useEffect, useRef } from 'react';

interface FlyingFoodProps {
  src: string;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  onDone: () => void;
}

export function FlyingFood({ src, fromX, fromY, toX, toY, onDone }: FlyingFoodProps) {
  const elRef = useRef<HTMLDivElement>(null);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  const size = 80;

  useEffect(() => {
    const el = elRef.current;
    if (!el) return;

    let alive = true;
    const done = () => { if (alive) onDoneRef.current(); };

    const dx = toX - fromX;
    const dy = toY - fromY;

    const keyframes: Keyframe[] = [
      { transform: 'translate(0, 0) scale(1)', opacity: '1', offset: 0 },
      {
        transform: `translate(${dx * 0.35}px, ${dy * 0.35 - 130}px) scale(0.82)`,
        opacity: '1',
        offset: 0.35,
      },
      {
        transform: `translate(${dx * 0.75}px, ${dy * 0.75 - 35}px) scale(0.52)`,
        opacity: '0.85',
        offset: 0.75,
      },
      {
        transform: `translate(${dx}px, ${dy}px) scale(0.2)`,
        opacity: '0',
        offset: 1,
      },
    ];

    const anim = el.animate(keyframes, {
      duration: 720,
      easing: 'cubic-bezier(0.33, 0, 0.66, 1)',
      fill: 'forwards',
    });

    anim.onfinish = done;

    // Fallback in case onfinish doesn't fire
    const timer = setTimeout(done, 900);

    return () => {
      alive = false; // prevent done() from firing after cleanup
      clearTimeout(timer);
      anim.cancel();
    };
  }, [fromX, fromY, toX, toY]);

  return (
    <div
      ref={elRef}
      style={{
        position: 'fixed',
        left: fromX - size / 2,
        top: fromY - size / 2,
        width: size,
        height: size,
        zIndex: 9999,
        pointerEvents: 'none',
        willChange: 'transform, opacity',
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt=""
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          borderRadius: '50%',
          boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
        }}
      />
    </div>
  );
}
