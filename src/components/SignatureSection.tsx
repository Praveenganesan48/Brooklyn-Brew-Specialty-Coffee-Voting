import { useEffect, useRef } from 'react';
import type { CoffeeItem } from '../types/coffee.ts';
import { CoffeeCard } from './CoffeeCard.tsx';
import { ensureGsapRegistered, gsap, prefersReducedMotion } from '../lib/gsap.ts';

interface SignatureSectionProps {
  coffees: CoffeeItem[];
  onVote: (coffeeId: number, score: number) => Promise<void>;
  votingId: number | null;
}

const SIGNATURE_ORDER = [
  'madras-degree-coffee',
  'iced-americano',
  'kyoto-cold-brew',
  'sakura-latte',
  'okinawa-brown-sugar-coffee',
  'nitro-cold-brew',
];

export function SignatureSection({ coffees, onVote, votingId }: SignatureSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);

  const signatures = coffees
    .filter((coffee) => coffee.is_signature)
    .sort((a, b) => {
      const idxA = SIGNATURE_ORDER.indexOf(a.slug);
      const idxB = SIGNATURE_ORDER.indexOf(b.slug);
      return (idxA === -1 ? 99 : idxA) - (idxB === -1 ? 99 : idxB);
    });

  useEffect(() => {
    if (prefersReducedMotion() || signatures.length === 0) return;
    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      gsap.from('[data-sig-divider]', {
        scaleX: 0,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 88%',
          once: true,
        },
      });

      gsap.from('[data-sig-header]', {
        y: 26,
        opacity: 0,
        duration: 0.75,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 84%',
          once: true,
        },
      });

      gsap.from('[data-sig-grid] > [data-coffee-card]', {
        y: 32,
        opacity: 0,
        duration: 0.7,
        stagger: 0.09,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '[data-sig-grid]',
          start: 'top 86%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [signatures.length]);

  return (
    <section
      ref={sectionRef}
      id="signature"
      className="relative overflow-hidden border-b border-[#D6BFA3] bg-[#F5EBDD] py-14 lg:py-20"
    >
      <div aria-hidden="true" className="bb-animated-gradient-warm pointer-events-none absolute inset-0" />
      <span
        data-sig-divider
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 left-0 mx-auto h-[2px] max-w-[1200px] origin-center bg-gradient-to-r from-transparent via-[#A8754F]/55 to-transparent"
      />

      <div className="relative z-10 mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div data-sig-header>
            <p className="text-xs font-medium tracking-wide text-[#8B6347]">
              House Signatures · Six Curated Pourings
            </p>
            <h2
              className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#38271D] sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              Signature Coffees
            </h2>
          </div>
          <p data-sig-header className="max-w-md text-sm leading-relaxed text-[#514238]">
            Our six defining cups — uniting traditional Tamil brass-filter craft, chilled American
            drafts, and slow Kyoto extractions.
          </p>
        </div>

        <div
          data-sig-grid
          className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-7"
        >
          {signatures.map((coffee) => (
            <CoffeeCard
              key={coffee.id}
              coffee={coffee}
              onVote={onVote}
              isVoting={votingId === coffee.id}
              variant="signature"
            />
          ))}
        </div>
      </div>
    </section>
  );
}
