import React, { useEffect, useMemo, useState } from 'react';
import type { AppPage, Donation, DonationStatus, FoodCategory } from '../types';
import { CATEGORY_LIST, getEffectiveStatus } from '../utils/format';
import { DonationCard } from '../components/DonationCard';
import { IconAlert, IconBox, IconSearch } from '../components/Icons';

interface FindFoodPageProps {
  donations: Donation[];
  storageError: string | null;
  onNavigate: (page: AppPage) => void;
  onClaim: (donation: Donation) => void;
}

type StatusFilter = 'all' | DonationStatus;
type SortOption = 'deadline' | 'servings' | 'newest';

export const FindFoodPage: React.FC<FindFoodPageProps> = ({
  donations,
  storageError,
  onNavigate,
  onClaim,
}) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | FoodCategory>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('deadline');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), 240);
    return () => window.clearTimeout(timer);
  }, []);

  const counts = useMemo(() => {
    const now = Date.now();
    return {
      all: donations.length,
      available: donations.filter((d) => getEffectiveStatus(d, now) === 'available')
        .length,
      claimed: donations.filter((d) => getEffectiveStatus(d, now) === 'claimed')
        .length,
      expired: donations.filter((d) => getEffectiveStatus(d, now) === 'expired')
        .length,
    };
  }, [donations]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const now = Date.now();

    return donations
      .filter((d) => {
        if (category !== 'all' && d.category !== category) return false;
        const effective = getEffectiveStatus(d, now);
        if (statusFilter !== 'all' && effective !== statusFilter) return false;
        if (q) {
          const hay =
            `${d.title} ${d.description} ${d.pickupArea} ${d.donorName} ${d.quantityLabel}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'servings') return b.servings - a.servings;
        if (sortBy === 'newest') {
          return (
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
        }
        // Soonest deadline — available items first
        const sa = getEffectiveStatus(a, now) === 'available' ? 0 : 1;
        const sb = getEffectiveStatus(b, now) === 'available' ? 0 : 1;
        if (sa !== sb) return sa - sb;
        return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
      });
  }, [donations, query, category, statusFilter, sortBy]);

  const hasFilters =
    query.trim() !== '' || category !== 'all' || statusFilter !== 'all';

  const clearFilters = () => {
    setQuery('');
    setCategory('all');
    setStatusFilter('all');
  };

  return (
    <div className="page-transition">
      <section className="page-header">
        <div className="container">
          <span className="section-kicker">Browse demo listings</span>
          <h1>Find surplus food nearby</h1>
          <p>
            Search available donations from restaurants, canteens, and campus
            events. Donor contact details stay hidden until your organization
            claims a listing.
          </p>
        </div>
      </section>

      <section className="container" style={{ paddingBottom: 48 }}>
        {storageError && (
          <div className="alert-banner alert-banner--error" role="alert">
            <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <IconAlert size={18} />
              {storageError}
            </span>
          </div>
        )}

        {/* Search & Filter Panel */}
        <div className="filter-panel" role="region" aria-label="Filter donations">
          <div className="filter-row">
            <div className="search-wrap">
              <IconSearch size={18} />
              <label htmlFor="find-search" className="sr-only">
                Search donations
              </label>
              <input
                id="find-search"
                type="search"
                className="field-input"
                placeholder="Search food name, area, or donor..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>

            <div>
              <label htmlFor="find-status" className="sr-only">
                Availability status
              </label>
              <select
                id="find-status"
                className="field-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              >
                <option value="all">All statuses ({counts.all})</option>
                <option value="available">Available ({counts.available})</option>
                <option value="claimed">Claimed ({counts.claimed})</option>
                <option value="expired">Expired ({counts.expired})</option>
              </select>
            </div>

            <div>
              <label htmlFor="find-sort" className="sr-only">
                Sort donations
              </label>
              <select
                id="find-sort"
                className="field-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
              >
                <option value="deadline">Sort: Soonest deadline</option>
                <option value="servings">Sort: Most servings</option>
                <option value="newest">Sort: Recently posted</option>
              </select>
            </div>
          </div>

          <div className="chip-bar" role="group" aria-label="Filter by food category">
            <button
              type="button"
              className={`filter-chip ${category === 'all' ? 'is-active' : ''}`}
              onClick={() => setCategory('all')}
              aria-pressed={category === 'all'}
            >
              All categories
            </button>
            {CATEGORY_LIST.map((cat) => (
              <button
                key={cat.value}
                type="button"
                className={`filter-chip ${category === cat.value ? 'is-active' : ''}`}
                onClick={() => setCategory(cat.value)}
                aria-pressed={category === cat.value}
              >
                {cat.label}
              </button>
            ))}

            {hasFilters && (
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                style={{ marginLeft: 'auto' }}
                onClick={clearFilters}
              >
                Clear filters
              </button>
            )}
          </div>
        </div>

        {/* Summary line */}
        <p
          style={{
            fontSize: 'var(--text-xs)',
            color: 'var(--ink-muted)',
            marginBottom: 18,
            fontWeight: 600,
          }}
          aria-live="polite"
        >
          Showing {filtered.length} of {donations.length} demo listings
        </p>

        {/* Loading Skeleton */}
        {loading ? (
          <div className="donations-grid" aria-busy="true" aria-label="Loading donations">
            {[1, 2, 3].map((n) => (
              <div key={n} className="skeleton-card">
                <div className="skeleton-block" style={{ aspectRatio: '4 / 3' }} />
                <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div className="skeleton-block" style={{ height: 16, width: '45%', borderRadius: 8 }} />
                  <div className="skeleton-block" style={{ height: 22, width: '85%', borderRadius: 8 }} />
                  <div className="skeleton-block" style={{ height: 14, width: '65%', borderRadius: 8 }} />
                  <div className="skeleton-block" style={{ height: 36, width: '100%', borderRadius: 99, marginTop: 8 }} />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="state-panel">
            <div className="state-panel-icon">
              <IconBox size={26} />
            </div>
            <h2>No matching donations found</h2>
            <p>
              Try adjusting your search or category filter, or post a new surplus
              food listing to test the flow.
            </p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center', marginTop: 6 }}>
              {hasFilters && (
                <button type="button" className="btn btn--secondary" onClick={clearFilters}>
                  Clear filters
                </button>
              )}
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => onNavigate({ name: 'donate' })}
              >
                Donate food
              </button>
            </div>
          </div>
        ) : (
          <div className="donations-grid">
            {filtered.map((donation) => (
              <DonationCard
                key={donation.id}
                donation={donation}
                onViewDetails={(id) => onNavigate({ name: 'detail', id })}
                onClaim={onClaim}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
