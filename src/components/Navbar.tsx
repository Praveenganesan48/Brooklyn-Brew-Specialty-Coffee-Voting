import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 18);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navItems = [
    { label: 'Signature', href: '#signature' },
    { label: 'Popular', href: '#popular' },
    { label: 'Menu', href: '#menu' },
    { label: 'Visit', href: '#visit' },
  ];

  return (
    <header
      className={`sticky top-0 z-40 border-b border-[#765239] bg-[#8B6347]/95 backdrop-blur-sm transition-shadow duration-300 ${
        scrolled ? 'shadow-[0_8px_28px_rgba(56,39,29,0.2)]' : 'shadow-none'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        <a
          href="#top"
          className="font-display text-xl font-semibold tracking-tight text-[#FFFFFF] whitespace-nowrap shrink-0 transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F5EBDD]"
        >
          Brooklyn Brew
        </a>

        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#F5EBDD]"
        >
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="relative py-1 transition-colors hover:text-[#E8D2B8] after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-0 after:bg-[#E8D2B8] after:transition-all after:duration-200 hover:after:w-full whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F5EBDD]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#menu"
            className="hidden sm:inline-flex items-center justify-center rounded-lg border border-[#FFFFFF]/35 bg-[#A8754F] px-4 py-2 text-xs font-semibold text-[#FFFFFF] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#765239] hover:shadow-md active:translate-y-0 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5EBDD]"
          >
            Vote Now
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#F5EBDD]/40 bg-[#765239] text-[#FFFFFF] transition-colors hover:border-[#F5EBDD] hover:text-[#E8D2B8] md:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5EBDD]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="border-t border-[#765239] bg-[#8B6347] px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#F5EBDD] transition-colors hover:bg-[#765239] hover:text-[#FFFFFF]"
              >
                {item.label}
              </a>
            ))}
            <a
              href="#menu"
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex items-center justify-center rounded-lg border border-[#FFFFFF]/35 bg-[#A8754F] px-4 py-2.5 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#765239]"
            >
              Vote Now
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
