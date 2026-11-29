import { useEffect, useRef } from 'react';
import { Check, Star } from 'lucide-react';
import type { CoffeeItem } from '../types/coffee.ts';
import { ensureGsapRegistered, gsap, prefersReducedMotion } from '../lib/gsap.ts';

interface PopularSectionProps {
  popular: CoffeeItem[];
  onVote: (coffeeId: number, score: number) => Promise<void>;
  votingId: number | null;
}

export function PopularSection({ popular, onVote, votingId }: PopularSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (prefersReducedMotion() || popular.length === 0) return;
    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      gsap.from('[data-pop-divider]', {
        scaleX: 0,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 88%',
          once: true,
        },
      });

      gsap.from('[data-pop-header]', {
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

      gsap.from('[data-pop-panel]', {
        y: 28,
        opacity: 0,
        duration: 0.75,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '[data-pop-panel]',
          start: 'top 86%',
          once: true,
        },
      });

      gsap.from('[data-pop-row]', {
        y: 18,
        opacity: 0,
        duration: 0.55,
        stagger: 0.08,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '[data-pop-panel]',
          start: 'top 84%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [popular.length]);

  return (
    <section
      ref={sectionRef}
      id="popular"
      className="relative overflow-hidden border-b border-[#D3B999] bg-[#E8D2B8] py-14 lg:py-18"
    >
      <div aria-hidden="true" className="bb-animated-gradient-warm pointer-events-none absolute inset-0 opacity-75" />
      <span
        data-pop-divider
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 left-0 mx-auto h-[2px] max-w-[1200px] origin-center bg-gradient-to-r from-transparent via-[#8B6347]/50 to-transparent"
      />

      <div className="relative z-10 mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div data-pop-header>
            <p className="text-xs font-medium tracking-wide text-[#765239]">
              Guest Leaderboard · Live Standings
            </p>
            <h2
              className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#38271D] sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              Most Loved in Karur
            </h2>
          </div>
          <p data-pop-header className="max-w-md text-sm leading-relaxed text-[#514238]">
            Ranked automatically from guest votes stored in our database. Every vote updates these
            standings immediately.
          </p>
        </div>

        <div
          data-pop-panel
          className="mt-8 overflow-hidden rounded-xl border border-[#D3B999] bg-[#F5EBDD] shadow-[0_2px_12px_rgba(56,39,29,0.05)]"
        >
          <ul className="divide-y divide-[#DFCBB0]">
            {popular.map((coffee, idx) => (
              <li
                key={coffee.id}
                data-pop-row
                className="flex flex-col gap-4 px-5 py-4 transition-colors duration-200 hover:bg-[#EAD8C0] sm:flex-row sm:items-center sm:justify-between sm:px-6"
              >
                <div className="flex items-start gap-4 min-w-0 sm:items-center">
                  <span className="font-mono text-lg font-semibold tabular-nums text-[#8B6347] shrink-0 w-7">
                    0{idx + 1}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                      <h3 className="font-display text-lg font-semibold text-[#38271D] truncate">
                        {coffee.name}
                      </h3>
                      <span className="text-xs text-[#514238]">
                        {coffee.category} · {coffee.origin}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-[#514238] truncate">{coffee.tasting_notes}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-5 pl-11 sm:pl-0 shrink-0">
                  <div className="flex items-center gap-4 text-sm">
                    <span className="font-mono font-semibold tabular-nums text-[#38271D]">
                      ₹{coffee.price_inr}
                    </span>
                    <div className="flex items-center gap-1.5 text-xs">
                      <Star
                        className="h-3.5 w-3.5 fill-[#A8754F] text-[#A8754F]"
                        aria-hidden="true"
                      />
                      <span className="font-mono font-semibold tabular-nums text-[#38271D]">
                        {coffee.rating.toFixed(2)}
                      </span>
                      <span className="text-[#514238]" aria-hidden="true">
                        ·
                      </span>
                      <span className="font-mono tabular-nums text-[#514238]">
                        {coffee.total_votes} votes
                      </span>
                    </div>
                  </div>

                  {coffee.has_voted ? (
                    <span className="inline-flex items-center gap-1 rounded-lg border border-[#D3B999] bg-[#EAD8C0] px-3 py-1.5 text-xs font-semibold text-[#38271D] whitespace-nowrap">
                      <Check className="h-3.5 w-3.5 text-[#765239]" aria-hidden="true" />
                      Voted
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={votingId === coffee.id}
                      onClick={() => void onVote(coffee.id, 5)}
                      className="inline-flex cursor-pointer items-center justify-center rounded-lg bg-[#A8754F] px-3.5 py-2 text-xs font-semibold text-[#FFFFFF] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#8B6347] hover:shadow-[0_6px_14px_rgba(139,99,71,0.25)] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#765239]"
                    >
                      {votingId === coffee.id ? 'Saving...' : 'Vote 5★'}
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
