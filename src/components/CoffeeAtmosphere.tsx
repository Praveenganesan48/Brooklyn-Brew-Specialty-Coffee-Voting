import { useEffect, useRef } from 'react';
import { ensureGsapRegistered, gsap, prefersReducedMotion } from '../lib/gsap.ts';

interface FloatingBean {
  id: number;
  left: string;
  top: string;
  size: number;
  rotate: number;
  opacity: number;
  speed: number;
  variant: 'a' | 'b';
  hideOnMobile?: boolean;
}

interface FloatingParticle {
  id: number;
  left: string;
  top: string;
  size: number;
  delay: string;
  duration: string;
  opacity: number;
  hideOnMobile?: boolean;
}

const FLOATING_BEANS: FloatingBean[] = [
  { id: 3, left: '5%', top: '38%', size: 24, rotate: 18, opacity: 0.07, speed: -45, variant: 'b', hideOnMobile: true },
  { id: 4, left: '95%', top: '44%', size: 26, rotate: -38, opacity: 0.08, speed: -70, variant: 'a' },
  { id: 5, left: '2%', top: '58%', size: 30, rotate: 42, opacity: 0.075, speed: -90, variant: 'a', hideOnMobile: true },
  { id: 6, left: '92%', top: '66%', size: 25, rotate: -15, opacity: 0.07, speed: -50, variant: 'b' },
  { id: 7, left: '4%', top: '80%', size: 26, rotate: -30, opacity: 0.075, speed: -65, variant: 'b', hideOnMobile: true },
  { id: 8, left: '94%', top: '86%', size: 29, rotate: 24, opacity: 0.08, speed: -75, variant: 'a', hideOnMobile: true },
];

const PARTICLES: FloatingParticle[] = [
  { id: 1, left: '8%', top: '24%', size: 3, delay: '0s', duration: '11s', opacity: 0.28 },
  { id: 2, left: '19%', top: '68%', size: 4, delay: '2.2s', duration: '14s', opacity: 0.22, hideOnMobile: true },
  { id: 3, left: '34%', top: '16%', size: 2.5, delay: '4.1s', duration: '12s', opacity: 0.24, hideOnMobile: true },
  { id: 4, left: '52%', top: '76%', size: 3.5, delay: '1.3s', duration: '13s', opacity: 0.2 },
  { id: 5, left: '68%', top: '32%', size: 3, delay: '3.5s', duration: '15s', opacity: 0.26, hideOnMobile: true },
  { id: 6, left: '82%', top: '56%', size: 4, delay: '0.8s', duration: '12.5s', opacity: 0.25 },
  { id: 7, left: '90%', top: '28%', size: 2.5, delay: '5.2s', duration: '11.5s', opacity: 0.28, hideOnMobile: true },
  { id: 8, left: '14%', top: '88%', size: 3, delay: '2.7s', duration: '13.5s', opacity: 0.22 },
  { id: 9, left: '75%', top: '84%', size: 3.5, delay: '4.6s', duration: '14.5s', opacity: 0.24, hideOnMobile: true },
  { id: 10, left: '43%', top: '44%', size: 2.5, delay: '6.1s', duration: '16s', opacity: 0.18, hideOnMobile: true },
];

function CoffeeBeanSvg({ size }: { size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
    >
      <ellipse
        cx="18"
        cy="18"
        rx="11"
        ry="15"
        fill="#765239"
        stroke="#38271D"
        strokeWidth="1.2"
        strokeOpacity="0.45"
      />
      <path
        d="M18.5 4.5C14.5 11 22.5 16 17.5 23.5C15.8 26 16.2 29.2 18 31.5"
        stroke="#38271D"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeOpacity="0.55"
      />
    </svg>
  );
}

export function CoffeeAtmosphere() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      const beans = gsap.utils.toArray<HTMLElement>('[data-bean-parallax]');
      beans.forEach((bean) => {
        const speed = Number(bean.dataset.beanParallax || -50);
        gsap.to(bean, {
          y: speed,
          ease: 'none',
          scrollTrigger: {
            trigger: document.documentElement,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 1.1,
          },
        });
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-20 overflow-hidden select-none"
    >
      {FLOATING_BEANS.map((bean) => (
        <div
          key={bean.id}
          data-bean-parallax={bean.speed}
          style={{
            left: bean.left,
            top: bean.top,
            opacity: bean.opacity,
          }}
          className={`absolute will-change-transform ${
            bean.hideOnMobile ? 'hidden md:block' : 'block'
          }`}
        >
          <div
            style={{ transform: `rotate(${bean.rotate}deg)` }}
            className={bean.variant === 'a' ? 'bb-bean-float-a' : 'bb-bean-float-b'}
          >
            <CoffeeBeanSvg size={bean.size} />
          </div>
        </div>
      ))}

      {PARTICLES.map((particle) => (
        <span
          key={particle.id}
          style={{
            left: particle.left,
            top: particle.top,
            width: `${particle.size}px`,
            height: `${particle.size}px`,
            opacity: particle.opacity,
            animationDelay: particle.delay,
            animationDuration: particle.duration,
          }}
          className={`bb-particle-rise absolute rounded-full bg-[#FAF4EC] shadow-[0_0_8px_rgba(168,117,79,0.45)] will-change-transform ${
            particle.hideOnMobile ? 'hidden sm:block' : 'block'
          }`}
        />
      ))}
    </div>
  );
}
