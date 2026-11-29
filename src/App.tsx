import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';
import type { CoffeeItem, CoffeeStats, CoffeesResponse, VoteResponse } from './types/coffee.ts';
import { ensureGsapRegistered, ScrollTrigger } from './lib/gsap.ts';
import { Navbar } from './components/Navbar.tsx';
import { HeroSection } from './components/HeroSection.tsx';
import { SignatureSection } from './components/SignatureSection.tsx';
import { PopularSection } from './components/PopularSection.tsx';
import { QuotesBand } from './components/QuotesBand.tsx';
import { MenuSection } from './components/MenuSection.tsx';
import { Footer } from './components/Footer.tsx';

interface ToastState {
  type: 'success' | 'error';
  message: string;
}

const API_BASE = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '');

function apiUrl(route: string): string {
  return `${API_BASE}${route}`;
}

export default function App() {
  const [coffees, setCoffees] = useState<CoffeeItem[]>([]);
  const [popular, setPopular] = useState<CoffeeItem[]>([]);
  const [stats, setStats] = useState<CoffeeStats>({
    totalCoffees: 30,
    totalVotes: 0,
    averageRating: 0,
  });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [votingId, setVotingId] = useState<number | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = useCallback((nextToast: ToastState) => {
    setToast(nextToast);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const fetchCoffees = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const response = await fetch(apiUrl('/api/coffees'), {
        credentials: API_BASE ? 'include' : 'same-origin',
        headers: {
          Accept: 'application/json',
        },
      });
      const contentType = response.headers.get('content-type') || '';
      if (!response.ok || !contentType.includes('application/json')) {
        throw new Error('Could not load coffee menu from server.');
      }
      const data = (await response.json()) as CoffeesResponse;
      if (!Array.isArray(data.coffees)) {
        throw new Error('Could not load coffee menu from server.');
      }
      setCoffees(data.coffees);
      setPopular(data.popular);
      setStats(data.stats);
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : 'Unable to reach Brooklyn Brew server.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchCoffees();
  }, [fetchCoffees]);

  useEffect(() => {
    if (loading) return;
    ensureGsapRegistered();
    const rafId = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [loading]);

  const handleVote = useCallback(
    async (coffeeId: number, score: number) => {
      setVotingId(coffeeId);
      try {
        const response = await fetch(apiUrl(`/api/coffees/${coffeeId}/vote`), {
          method: 'POST',
          credentials: API_BASE ? 'include' : 'same-origin',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({ score }),
        });

        const contentType = response.headers.get('content-type') || '';
        const payload = contentType.includes('application/json')
          ? ((await response.json()) as Partial<VoteResponse> & {
              error?: string;
              alreadyVoted?: boolean;
            })
          : { error: 'Unexpected server response.' };

        if (response.status === 409 && payload.coffee) {
          setCoffees((prev) =>
            prev.map((item) => (item.id === payload.coffee!.id ? payload.coffee! : item))
          );
          if (payload.popular) setPopular(payload.popular);
          if (payload.stats) setStats(payload.stats);
          showToast({
            type: 'error',
            message: payload.error || 'You have already voted for this coffee.',
          });
          return;
        }

        if (!response.ok || !payload.coffee) {
          throw new Error(payload.error || 'Failed to record your vote.');
        }

        const updatedCoffee = payload.coffee;
        setCoffees((prev) =>
          prev.map((item) => (item.id === updatedCoffee.id ? updatedCoffee : item))
        );
        if (payload.popular) setPopular(payload.popular);
        if (payload.stats) setStats(payload.stats);

        showToast({
          type: 'success',
          message: payload.message || `Vote saved for ${updatedCoffee.name}.`,
        });
      } catch (err) {
        showToast({
          type: 'error',
          message: err instanceof Error ? err.message : 'Could not submit your vote.',
        });
      } finally {
        setVotingId(null);
      }
    },
    [showToast]
  );

  return (
    <div className="relative min-h-screen bg-[#E8D2B8] text-[#514238]">
      <Navbar />

      <main className="relative z-10">
        <HeroSection stats={stats} />

        {loading ? (
          <div className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-96 animate-pulse rounded-xl border border-[#D3B999] bg-[#F5EBDD]"
                />
              ))}
            </div>
          </div>
        ) : loadError ? (
          <div className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 lg:px-8">
            <div className="rounded-xl border border-[#D3B999] bg-[#F5EBDD] p-8 text-center">
              <p className="font-display text-xl font-semibold text-[#38271D]">
                Unable to load the menu
              </p>
              <p className="mt-2 text-sm text-[#514238]">{loadError}</p>
              <button
                type="button"
                onClick={() => void fetchCoffees()}
                className="mt-5 inline-flex cursor-pointer items-center justify-center rounded-lg bg-[#A8754F] px-5 py-2.5 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#8B6347]"
              >
                Retry Connection
              </button>
            </div>
          </div>
        ) : (
          <>
            <SignatureSection coffees={coffees} onVote={handleVote} votingId={votingId} />
            <PopularSection popular={popular} onVote={handleVote} votingId={votingId} />
            <QuotesBand />
            <MenuSection coffees={coffees} onVote={handleVote} votingId={votingId} />
          </>
        )}
      </main>

      <Footer />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed right-4 bottom-4 z-50 flex max-w-sm items-center gap-3 rounded-xl border px-4 py-3 shadow-lg transition-all duration-300 ${
            toast.type === 'success'
              ? 'border-[#B9D1BA] bg-[#F4F9F4] text-[#1F4224]'
              : 'border-[#E2BFB4] bg-[#FDF5F2] text-[#6B2718]'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#2E6B34]" aria-hidden="true" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0 text-[#A83A20]" aria-hidden="true" />
          )}
          <p className="text-xs font-medium leading-snug">{toast.message}</p>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="ml-1 shrink-0 rounded p-0.5 opacity-70 hover:opacity-100"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
