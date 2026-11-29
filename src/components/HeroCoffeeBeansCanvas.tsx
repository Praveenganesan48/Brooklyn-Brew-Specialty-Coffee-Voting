import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../lib/gsap.ts';
import { mountCoffeeBeanScene } from '../three/coffeeBeanScene.ts';

interface BlurredBokehBean {
  id: number;
  className: string;
  size: number;
  blurClass: string;
  opacity: number;
  rotate: number;
  animClass: string;
}

const BOKEH_BEANS: BlurredBokehBean[] = [
  {
    id: 1,
    className: 'left-[-1.5%] top-[8%] hidden sm:block',
    size: 62,
    blurClass: 'blur-[5px]',
    opacity: 0.34,
    rotate: -28,
    animClass: 'bb-dof-drift-a',
  },
  {
    id: 2,
    className: 'right-[1%] top-[10%]',
    size: 74,
    blurClass: 'blur-[7px]',
    opacity: 0.3,
    rotate: 34,
    animClass: 'bb-dof-drift-b',
  },
  {
    id: 3,
    className: 'left-[41%] bottom-[22%] hidden lg:block',
    size: 56,
    blurClass: 'blur-[6px]',
    opacity: 0.28,
    rotate: 18,
    animClass: 'bb-dof-drift-b',
  },
  {
    id: 4,
    className: 'right-[-1%] bottom-[8%] hidden md:block',
    size: 68,
    blurClass: 'blur-[8px]',
    opacity: 0.32,
    rotate: -42,
    animClass: 'bb-dof-drift-a',
  },
  {
    id: 5,
    className: 'left-[2%] bottom-[12%]',
    size: 52,
    blurClass: 'blur-[4.5px]',
    opacity: 0.3,
    rotate: 22,
    animClass: 'bb-dof-drift-b',
  },
];

function RealisticBokehBeanSvg({ size, id }: { size: number; id: number }) {
  const bodyGradId = `bb-bean-body-${id}`;
  const highlightGradId = `bb-bean-rim-${id}`;
  return (
    <svg
      width={size}
      height={Math.round(size * 1.32)}
      viewBox="0 0 44 58"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={bodyGradId} cx="34%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#6D4128" />
          <stop offset="48%" stopColor="#3B2113" />
          <stop offset="100%" stopColor="#211109" />
        </radialGradient>
        <linearGradient id={highlightGradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FAF4EC" stopOpacity="0.45" />
          <stop offset="45%" stopColor="#FAF4EC" stopOpacity="0" />
        </linearGradient>
      </defs>
      <ellipse cx="22" cy="29" rx="18" ry="26" fill={`url(#${bodyGradId})`} />
      <ellipse cx="22" cy="29" rx="17" ry="25" fill={`url(#${highlightGradId})`} />
      <path
        d="M22.5 5.5C16 15.5 28.5 24 21 36.5C18.2 41.2 19 47.2 22 52.5"
        stroke="#1B0D06"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeOpacity="0.72"
      />
      <path
        d="M23.5 6.5C17.2 16 29.4 24.4 22 36.8"
        stroke="#E8D2B8"
        strokeWidth="1"
        strokeLinecap="round"
        strokeOpacity="0.28"
      />
    </svg>
  );
}

export function HeroCoffeeBeansCanvas() {
  const canvasMountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    const cleanup = mountCoffeeBeanScene({
      container,
      reducedMotion: prefersReducedMotion(),
    });

    return () => {
      cleanup();
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[1] overflow-hidden select-none"
    >
      {/* Dedicated WebGL 3D Roasted Coffee Beans Layer */}
      <div
        ref={canvasMountRef}
        className="absolute inset-0 h-full w-full"
      />

      {/* Shallow Depth-of-Field Softly Blurred Foreground & Deep Background Beans */}
      {BOKEH_BEANS.map((bean) => (
        <div
          key={bean.id}
          style={{ opacity: bean.opacity }}
          className={`absolute ${bean.className} ${bean.blurClass} will-change-transform`}
        >
          <div
            style={{ transform: `rotate(${bean.rotate}deg)` }}
            className={bean.animClass}
          >
            <RealisticBokehBeanSvg size={bean.size} id={bean.id} />
          </div>
        </div>
      ))}

      {/* Subtle warm mocha readability cushion behind left hero typography */}
      <div
        className="absolute inset-y-0 left-0 w-full lg:w-[56%]"
        style={{
          background:
            'radial-gradient(ellipse 85% 75% at 36% 42%, rgba(181, 138, 104, 0.56) 0%, rgba(181, 138, 104, 0.22) 60%, rgba(181, 138, 104, 0) 100%)',
        }}
      />
    </div>
  );
}
