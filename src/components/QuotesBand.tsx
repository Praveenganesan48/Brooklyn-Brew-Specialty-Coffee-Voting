import { useEffect, useRef } from 'react';
import { ensureGsapRegistered, gsap, prefersReducedMotion } from '../lib/gsap.ts';

export function QuotesBand() {
  const sectionRef = useRef<HTMLElement>(null);

  const traditions = [
    {
      number: '01.',
      title: 'Indian Filter Craft',
      quote: '“South Indian kaapi is never rushed; the brass filter teaches time to slow down.”',
      detail:
        'Roasted Chikmagalur peaberry and Coorg Arabica brewed in hammered brass, poured high between tumbler and dabarah for natural crema.',
    },
    {
      number: '02.',
      title: 'American Espresso & Cold Brew',
      quote: '“Great cold brew carries the warmth of the roast long after the ice has melted.”',
      detail:
        'Eighteen-hour cold steeps, nitrogen-infused velvet cascades, and balanced double ristrettos pulled fresh to order.',
    },
    {
      number: '03.',
      title: 'Japanese Precision Pour',
      quote: '“One drop per second transforms roasted seed into liquid amber clarity.”',
      detail:
        'Slow Kyoto glass-tower extractions, conical V60 hand pours, and botanical infusions with shizuoka sakura and Okinawa kokuto.',
    },
  ];

  useEffect(() => {
    if (prefersReducedMotion()) return;
    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      gsap.from('[data-quotes-divider]', {
        scaleX: 0,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 88%',
          once: true,
        },
      });

      gsap.from('[data-quotes-header]', {
        y: 26,
        opacity: 0,
        duration: 0.75,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 84%',
          once: true,
        },
      });

      gsap.from('[data-quote-card]', {
        y: 30,
        opacity: 0,
        duration: 0.7,
        stagger: 0.14,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '[data-quotes-grid]',
          start: 'top 85%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden border-b border-[#D3B999] bg-[#EAD8C0] py-14 text-[#514238] lg:py-20"
    >
      <div aria-hidden="true" className="bb-animated-gradient-warm pointer-events-none absolute inset-0 opacity-85" />
      <span
        data-quotes-divider
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 left-0 mx-auto h-[2px] max-w-[1200px] origin-center bg-gradient-to-r from-transparent via-[#A8754F]/55 to-transparent"
      />

      <div className="relative z-10 mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div data-quotes-header className="max-w-2xl">
          <p className="text-xs font-medium tracking-wide text-[#765239]">
            Roastery Philosophy · Karur
          </p>
          <h2
            className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#38271D] sm:text-4xl"
            style={{ textWrap: 'balance' }}
          >
            Roasted for Clarity, Shared in Community
          </h2>
        </div>

        <div
          data-quotes-grid
          className="mt-10 grid grid-cols-1 gap-8 border-t border-[#D3B999] pt-10 md:grid-cols-3"
        >
          {traditions.map((item) => (
            <div
              key={item.number}
              data-quote-card
              className="flex flex-col justify-between rounded-xl border border-transparent p-3 -m-3 transition-all duration-300 hover:border-[#D3B999]/80 hover:bg-[#F5EBDD]/45"
            >
              <div>
                <h3 className="font-display text-xl font-medium text-[#38271D]">
                  <span className="mr-2 font-mono text-sm text-[#8B6347]">{item.number}</span>
                  {item.title}
                </h3>
                <p className="mt-4 font-display italic text-base leading-relaxed text-[#765239]">
                  {item.quote}
                </p>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-[#514238]">{item.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
