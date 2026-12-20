import React, { useMemo, useState } from 'react';
import type { AppPage, Donation, DonationStatus, FoodCategory } from '../types';
import { CATEGORY_LIST, getEffectiveStatus } from '../utils/format';
import { isUrgentPriority } from '../utils/intelligence';
import { DonationCard } from '../components/DonationCard';
import { IconAlert, IconBox, IconSearch } from '../components/Icons';

interface FindFoodPageProps {
  donations: Donation[];
  storageError: string | null;
  onNavigate: (page: AppPage) => void;
  onClaim: (donation: Donation) => void;
}

type StatusFilter = 'all' | 'urgent' | DonationStatus;

export const FindFoodPage: React.FC<FindFoodPageProps> = ({
  donations,
  storageError,
  onNavigate,
  onClaim,
}) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | FoodCategory>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [vegOnly, setVegOnly] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return donations
      .filter((d) => {
        if (category !== 'all' && d.category !== category) return false;
        if (vegOnly && d.vegType === 'non-veg') return false;
        const st = getEffectiveStatus(d);
        if (statusFilter === 'urgent' && !isUrgentPriority(d)) return false;
        if (statusFilter !== 'all' && statusFilter !== 'urgent' && st !== statusFilter) return false;
        if (q && !`${d.code} ${d.title} ${d.pickupArea} ${d.donorName} ${d.allergens.join(' ')}`.toLowerCase().includes(q)) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        const ua = isUrgentPriority(a) ? 0 : 1;
        const ub = isUrgentPriority(b) ? 0 : 1;
        if (ua !== ub) return ua - ub;
        const sa = getEffectiveStatus(a) === 'available' ? 0 : 1;
        const sb = getEffectiveStatus(b) === 'available' ? 0 : 1;
        if (sa !== sb) return sa - sb;
        return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
      });
  }, [donations, query, category, statusFilter, vegOnly]);

  const urgentCount = donations.filter((d) => isUrgentPriority(d)).length;

  return (
    <div className="page-transition">
      <section className="page-header">
        <div className="container">
          <span className="section-kicker">Browse &amp; prioritize surplus food</span>
          <h1>Find food nearby</h1>
          <p>
            Urgent donations closing within 2.5 hours are prioritized automatically.
            Expired donations are blocked from redistribution.
          </p>
        </div>
      </section>

      <section className="container" style={{ paddingBottom: 56 }}>
        {storageError && (
          <div className="alert-banner alert-banner--error"><IconAlert size={16} /> {storageError}</div>
        )}

        <div className="filter-panel">
          <div className="filter-row">
            <div className="search-wrap">
              <IconSearch size={18} />
              <input
                id="find-search"
                type="search"
                className="field-input"
                placeholder="Search title, code, area, donor, or allergen..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <select id="find-status" className="field-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}>
              <option value="all">All statuses ({donations.length})</option>
              <option value="urgent">Urgent priority ({urgentCount})</option>
              <option value="available">Available</option>
              <option value="claimed">Claimed / In transit</option>
              <option value="completed">Completed</option>
              <option value="expired">Expired (blocked)</option>
            </select>
            <button type="button" className="btn btn--secondary btn--sm" onClick={() => onNavigate({ name: 'routes' })}>
              Plan multi-stop route →
            </button>
          </div>

          <div className="chip-bar">
            <button type="button" className={`filter-chip ${category === 'all' ? 'is-active' : ''}`} onClick={() => setCategory('all')}>All categories</button>
            {CATEGORY_LIST.map((cat) => (
              <button key={cat.value} type="button" className={`filter-chip ${category === cat.value ? 'is-active' : ''}`} onClick={() => setCategory(cat.value)}>
                {cat.shortLabel}
              </button>
            ))}
            <button type="button" className={`filter-chip ${vegOnly ? 'is-active' : ''}`} onClick={() => setVegOnly((v) => !v)}>
              Veg / Vegan only
            </button>
          </div>
        </div>

        <p style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-muted)', marginBottom: 16 }}>
          Showing {filtered.length} of {donations.length} listings
        </p>

        {filtered.length === 0 ? (
          <div className="state-panel">
            <div className="state-panel-icon"><IconBox size={26} /></div>
            <h2>No matching donations</h2>
            <p>Adjust your search or filters, or post a new surplus donation.</p>
            <button type="button" className="btn btn--secondary" onClick={() => { setQuery(''); setCategory('all'); setStatusFilter('all'); setVegOnly(false); }}>
              Clear filters
            </button>
          </div>
        ) : (
          <div className="donations-grid">
            {filtered.map((d) => (
              <DonationCard key={d.id} donation={d} onViewDetails={(id) => onNavigate({ name: 'detail', id })} onClaim={onClaim} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
