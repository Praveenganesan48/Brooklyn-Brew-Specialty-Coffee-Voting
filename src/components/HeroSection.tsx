import { useEffect, useRef, useState } from 'react';
import { MapPin, Phone } from 'lucide-react';
import type { CoffeeStats } from '../types/coffee.ts';
import { ensureGsapRegistered, gsap, prefersReducedMotion } from '../lib/gsap.ts';

interface HeroSectionProps {
  stats: CoffeeStats;
}

export function HeroSection(_props: HeroSectionProps) {
  const [heroImgError, setHeroImgError] = useState(false);
  const [familyImgError, setFamilyImgError] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);
  const heroParallaxRef = useRef<HTMLImageElement>(null);
  const familyParallaxRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      tl.from('[data-hero-kicker]', {
        y: 16,
        opacity: 0,
        duration: 0.65,
      })
        .from(
          '[data-hero-line]',
          {
            yPercent: 112,
            opacity: 0,
            duration: 0.85,
            stagger: 0.14,
          },
          '-=0.4'
        )
        .from(
          '[data-hero-reveal]',
          {
            y: 20,
            opacity: 0,
            duration: 0.7,
            stagger: 0.1,
          },
          '-=0.52'
        )
        .from(
          '[data-hero-media]',
          {
            y: 24,
            opacity: 0,
            scale: 0.985,
            duration: 0.85,
            stagger: 0.14,
          },
          '-=0.65'
        );

      if (heroParallaxRef.current) {
        gsap.fromTo(
          heroParallaxRef.current,
          { yPercent: -5 },
          {
            yPercent: 5,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top top',
              end: 'bottom top',
              scrub: 0.8,
            },
          }
        );
      }

      if (familyParallaxRef.current) {
        gsap.fromTo(
          familyParallaxRef.current,
          { yPercent: -5 },
          {
            yPercent: 5,
            ease: 'none',
            scrollTrigger: {
              trigger: familyParallaxRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.8,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="top"
      className="relative overflow-hidden border-b border-[#D3B999] bg-[#F4EBDF]"
      style={{
        backgroundImage: "url('/src/assets/images/hero_watercolor_coffee_bg_1795890196309.jpg')",
        backgroundSize: 'cover',
        backgroundPosition: 'center center',
        backgroundRepeat: 'no-repeat',
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#F7EFE4]/78 via-[#F7EFE4]/40 to-[#F7EFE4]/10 lg:from-[#F7EFE4]/58 lg:via-[#F7EFE4]/20 lg:to-transparent"
      />

      <div className="relative z-10 mx-auto max-w-[1200px] px-4 pt-10 pb-12 sm:px-6 lg:px-8 lg:pt-14 lg:pb-16">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="flex flex-col justify-between lg:col-span-6 py-1">
            <div>
              <p
                data-hero-kicker
                className="text-xs font-semibold tracking-wide text-[#38271D]"
              >
                Karur, Tamil Nadu · Specialty Roastery &amp; Tasting Bar
              </p>

              <h1
                className="mt-4 font-display font-semibold tracking-tight text-[#38271D] leading-[1.08]"
                style={{
                  fontSize: 'clamp(2.25rem, 4vw, 3.6rem)',
                  textWrap: 'balance',
                }}
              >
                <span className="block overflow-hidden">
                  <span data-hero-line className="inline-block will-change-transform">
                    Three Coffee Traditions,
                  </span>
                </span>
                <span className="block overflow-hidden">
                  <span data-hero-line className="inline-block will-change-transform">
                    Poured Under One Roof.
                  </span>
                </span>
              </h1>

              <p
                data-hero-reveal
                className="mt-5 max-w-xl text-base leading-[1.68] text-[#38271D]"
              >
                Welcome to Brooklyn Brew. From hand-aerated South Indian brass filter decoctions to
                nitrogen-infused American cold brews and 12-hour Kyoto slow-drips, every cup is
                roasted in small batches and rated live by our guests.
              </p>

              <blockquote
                data-hero-reveal
                className="mt-6 border-y border-[#38271D]/20 py-4"
              >
                <p className="font-display italic text-base leading-relaxed text-[#38271D]">
                  “Good coffee is a quiet conversation between soil, flame, and patience.”
                </p>
              </blockquote>

              <div data-hero-reveal className="mt-7 flex flex-wrap items-center gap-4">
                <a
                  href="#menu"
                  className="inline-flex items-center justify-center rounded-lg border border-[#8B6347]/45 bg-[#A8754F] px-6 py-3 text-sm font-semibold text-[#FFFFFF] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#8B6347] hover:shadow-[0_10px_24px_rgba(56,39,29,0.22)] active:translate-y-0 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38271D]"
                >
                  Explore 30 Coffees
                </a>
                <a
                  href="#signature"
                  className="inline-flex items-center justify-center rounded-lg border border-[#8B6347]/30 bg-[#F5EBDD] px-5 py-3 text-sm font-semibold text-[#38271D] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#EAD8C0] hover:shadow-[0_8px_18px_rgba(56,39,29,0.12)] active:translate-y-0 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38271D]"
                >
                  Six Signature Brews
                </a>
              </div>
            </div>

            <div
              data-hero-reveal
              className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold text-[#38271D]"
            >
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[#38271D]" aria-hidden="true" />
                Karur, Tamil Nadu, India
              </span>
              <a
                href="tel:9876543210"
                className="inline-flex items-center gap-1.5 hover:text-[#765239] transition-colors"
              >
                <Phone className="h-3.5 w-3.5 text-[#38271D]" aria-hidden="true" />
                <span className="font-mono tabular-nums">+91 98765 43210</span>
              </a>
            </div>
          </div>

          <div data-hero-media className="lg:col-span-6">
            <div className="group relative h-full min-h-[300px] overflow-hidden rounded-2xl border border-[#8B6347] bg-[#8B6347] shadow-[0_14px_36px_rgba(56,39,29,0.18)] lg:min-h-[440px]">
              {!heroImgError ? (
                <img
                  ref={heroParallaxRef}
                  src="/src/assets/images/hero_brooklyn_brew_1795885523138.jpg"
                  alt="Brooklyn Brew coffee bar counter featuring brass filter and Kyoto slow-drip tower"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgError(true)}
                  className="h-full w-full scale-[1.12] object-cover will-change-transform transition-transform duration-700 ease-out group-hover:scale-[1.15]"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#B58A68] to-[#765239] p-8 text-[#F5EBDD]">
                  <p className="font-display text-2xl">Brooklyn Brew Roastery, Karur</p>
                </div>
              )}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#38271D]/80 via-[#38271D]/15 to-transparent" />
              <div className="absolute right-5 bottom-5 left-5 flex items-end justify-between gap-4 text-[#F5EBDD]">
                <div>
                  <p className="text-xs font-medium text-[#EAD8C0]">Roastery Bar</p>
                  <p className="font-display text-lg font-medium leading-snug">
                    South Indian Brass Filter &amp; Kyoto Tower
                  </p>
                </div>
                <span className="hidden sm:inline font-mono text-xs tabular-nums text-[#F5EBDD]/90">
                  Open 7:30 AM – 10:30 PM
                </span>
              </div>
            </div>
          </div>
        </div>

        <div data-hero-media className="mt-10 border-t border-[#38271D]/15 pt-8">
          <div className="group aspect-[16/9] w-full overflow-hidden rounded-2xl border border-[#8B6347]/50 bg-[#EAD8C0] shadow-[0_10px_28px_rgba(56,39,29,0.14)]">
            {!familyImgError ? (
              <img
                ref={familyParallaxRef}
                src="/src/assets/images/tamil_family_coffee_1795886332921.jpg"
                alt="A traditional Tamil family enjoying South Indian filter coffee together in stainless-steel davara and tumbler cups"
                referrerPolicy="no-referrer"
                onError={() => setFamilyImgError(true)}
                className="h-full w-full scale-[1.1] object-cover object-center will-change-transform transition-transform duration-700 ease-out group-hover:scale-[1.12]"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-[#EAD8C0] p-8 text-[#38271D]">
                <p className="font-display text-xl">Traditional South Indian Filter Coffee Hospitality</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
