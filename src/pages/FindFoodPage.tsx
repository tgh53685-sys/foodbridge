import React, { useMemo, useState } from 'react';
import type { AppPage, CityId, Donation, DonationStatus, FoodCategory } from '../types';
import { CITY_LIST, getCityConfig } from '../data/cities';
import { CATEGORY_LIST, getEffectiveStatus } from '../utils/format';
import { isUrgentPriority } from '../utils/intelligence';
import { DonationCard } from '../components/DonationCard';
import { IconAlert, IconBox, IconMapPin, IconRefresh, IconSearch } from '../components/Icons';

interface FindFoodPageProps {
  selectedCity: CityId;
  donations: Donation[];
  storageError: string | null;
  onCityChange: (city: CityId) => void;
  onNavigate: (page: AppPage) => void;
  onClaim: (donation: Donation) => void;
  onOpenReset: () => void;
}

type StatusFilter = 'all' | 'urgent' | DonationStatus;

export const FindFoodPage: React.FC<FindFoodPageProps> = ({
  selectedCity,
  donations,
  storageError,
  onCityChange,
  onNavigate,
  onClaim,
  onOpenReset,
}) => {
  const cityConfig = getCityConfig(selectedCity);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | FoodCategory>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [vegOnly, setVegOnly] = useState(false);

  const openTotal = donations.filter((d) => getEffectiveStatus(d) === 'available').length;
  const urgentCount = donations.filter((d) => isUrgentPriority(d)).length;
  const otherCities = CITY_LIST.filter((c) => c.id !== selectedCity);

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

  const hasActiveFilters = Boolean(query.trim() || category !== 'all' || statusFilter !== 'all' || vegOnly);

  return (
    <div className="page-transition">
      <section className="page-header">
        <div className="container">
          <span className="section-kicker">Step 2 of demo · NGO / Community kitchen · {cityConfig.label}</span>
          <h1>Find surplus food in {cityConfig.label}</h1>
          <p>
            Browse sample surplus prepared food shared by {cityConfig.label}{' '}
            cafés, canteens, restaurants, and event organisers. Open any listing
            to check allergens, storage, and why it fits nearby sample NGOs.
            Donor contacts stay private until claimed, and switching cities
            changes sample data only (not a live pickup or ordering service).
          </p>
        </div>
      </section>

      <section className="container" style={{ paddingBottom: 56 }}>
        {storageError && (
          <div className="alert-banner alert-banner--error"><IconAlert size={16} /> {storageError}</div>
        )}

        {openTotal === 0 && (
          <div className="alert-banner alert-banner--info" style={{ marginBottom: 18 }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 'var(--text-sm)' }}>
              <IconMapPin size={16} />
              <span>
                <strong>No open sample surplus listings in {cityConfig.label} right now.</strong> All current items in {cityConfig.label} have been claimed, collected, or passed their pickup window.
              </span>
            </span>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button type="button" className="btn btn--primary btn--sm" onClick={() => onNavigate({ name: 'donate' })}>
                Donate surplus
              </button>
              <button type="button" className="btn btn--secondary btn--sm" onClick={onOpenReset}>
                <IconRefresh size={13} /> Reset {cityConfig.label}
              </button>
            </div>
          </div>
        )}

        <div className="filter-panel">
          <div className="filter-row">
            <div className="search-wrap">
              <IconSearch size={18} />
              <label htmlFor="find-search" className="sr-only">Search donations</label>
              <input
                id="find-search"
                type="search"
                className="field-input"
                placeholder={`Search food type, ${cityConfig.label} area, or donor...`}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <select id="find-status" aria-label="Filter by availability" className="field-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}>
              <option value="all">All statuses ({donations.length})</option>
              <option value="urgent">Pickup soon ({urgentCount})</option>
              <option value="available">Available ({openTotal})</option>
              <option value="claimed">Claimed</option>
              <option value="pickup_scheduled">Pickup scheduled</option>
              <option value="collected">Collected</option>
              <option value="expired">Expired</option>
            </select>
            <button type="button" className="btn btn--secondary btn--sm" onClick={() => onNavigate({ name: 'routes' })}>
              Plan shorter pickup order →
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
              Vegetarian / Vegan only
            </button>
          </div>
        </div>

        <p style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-muted)', marginBottom: 16, fontWeight: 600 }}>
          Showing {filtered.length} of {donations.length} {cityConfig.label} listings ({openTotal} open now · sample items are tagged “Sample”)
        </p>

        {filtered.length === 0 ? (
          <div className="state-panel">
            <div className="state-panel-icon"><IconBox size={26} /></div>
            <h2>
              {openTotal === 0 && (statusFilter === 'available' || statusFilter === 'urgent')
                ? `No open sample donations in ${cityConfig.label}`
                : `No matching listings in ${cityConfig.label}`}
            </h2>
            <p>
              {hasActiveFilters
                ? `No ${cityConfig.label} demo listings match those filters. Clear filters, post a new food donation, or switch to another demo city.`
                : `Post a sample donation in ${cityConfig.label}, reset this city’s demo data, or try another city.`}
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
              {hasActiveFilters && (
                <button
                  type="button"
                  className="btn btn--secondary"
                  onClick={() => { setQuery(''); setCategory('all'); setStatusFilter('all'); setVegOnly(false); }}
                >
                  Clear filters
                </button>
              )}
              <button type="button" className="btn btn--primary" onClick={() => onNavigate({ name: 'donate' })}>
                Donate food in {cityConfig.label}
              </button>
              {otherCities.map((c) => (
                <button key={c.id} type="button" className="btn btn--ghost" onClick={() => onCityChange(c.id)}>
                  Try {c.label} sample data
                </button>
              ))}
              {openTotal === 0 && (
                <button type="button" className="btn btn--secondary" onClick={onOpenReset}>
                  <IconRefresh size={14} /> Reset {cityConfig.label} demo
                </button>
              )}
            </div>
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
