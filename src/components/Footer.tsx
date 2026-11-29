import { useEffect, useRef } from 'react';
import { Clock, MapPin, Phone } from 'lucide-react';
import { ensureGsapRegistered, gsap, prefersReducedMotion } from '../lib/gsap.ts';

export function Footer() {
  const footerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      gsap.from('[data-footer-col]', {
        y: 24,
        opacity: 0,
        duration: 0.7,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: footerRef.current,
          start: 'top 90%',
          once: true,
        },
      });
    }, footerRef);

    return () => ctx.revert();
  }, []);

  return (
    <footer
      ref={footerRef}
      id="visit"
      className="relative overflow-hidden border-t border-[#8B6347] bg-[#765239] text-[#F5EBDD]"
    >
      <div className="relative z-10 mx-auto max-w-[1200px] px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div data-footer-col className="md:col-span-5">
            <p className="font-display text-2xl font-semibold tracking-tight text-[#FFFFFF]">
              Brooklyn Brew
            </p>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#F5EBDD]/90">
              Small-batch specialty coffee house in Karur celebrating Indian brass-filter kaapi,
              American cold brews, and Japanese slow-drip precision.
            </p>
          </div>

          <div data-footer-col className="md:col-span-4">
            <h3 className="text-xs font-semibold tracking-wide text-[#EAD8C0]">
              Visit Our Café
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-[#F5EBDD]">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#EAD8C0]" aria-hidden="true" />
                <span>Brooklyn Brew, Karur, Tamil Nadu, India</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#EAD8C0]" aria-hidden="true" />
                <a
                  href="tel:9876543210"
                  className="font-mono tabular-nums hover:text-[#FFFFFF] transition-colors"
                >
                  +91 98765 43210
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-[#EAD8C0]" aria-hidden="true" />
                <span>Daily · 7:30 AM – 10:30 PM</span>
              </li>
            </ul>
          </div>

          <div data-footer-col className="md:col-span-3">
            <h3 className="text-xs font-semibold tracking-wide text-[#EAD8C0]">
              Coffee Menu
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#F5EBDD]">
              <li>
                <a href="#signature" className="hover:text-[#FFFFFF] transition-colors">
                  Signature Coffees (6)
                </a>
              </li>
              <li>
                <a href="#popular" className="hover:text-[#FFFFFF] transition-colors">
                  Popular Leaderboard
                </a>
              </li>
              <li>
                <a href="#indian-coffee" className="hover:text-[#FFFFFF] transition-colors">
                  Indian Coffee (10)
                </a>
              </li>
              <li>
                <a href="#american-coffee" className="hover:text-[#FFFFFF] transition-colors">
                  American Coffee (10)
                </a>
              </li>
              <li>
                <a href="#japanese-coffee" className="hover:text-[#FFFFFF] transition-colors">
                  Japanese Coffee (10)
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-[#8B6347] pt-6 text-xs text-[#F5EBDD]/85 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Brooklyn Brew, Karur, Tamil Nadu. All rights reserved.</p>
          <p>Contact: 9876543210</p>
        </div>
      </div>
    </footer>
  );
}
