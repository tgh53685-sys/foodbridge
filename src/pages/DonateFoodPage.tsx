import React, { useState } from 'react';
import type { AppPage, FoodCategory, NewDonationInput } from '../types';
import { CATEGORY_IMAGE_MAP } from '../data/sampleData';
import { CATEGORY_LIST, CATEGORY_META, toLocalDateTimeInput } from '../utils/format';
import {
  IconArrowRight,
  IconCheckCircle,
  IconLock,
  IconShield,
} from '../components/Icons';
import { DonationImage } from '../components/DonationImage';

interface DonateFoodPageProps {
  onAddDonation: (input: NewDonationInput) => string; // returns created donation id
  onNavigate: (page: AppPage) => void;
}

export const DonateFoodPage: React.FC<DonateFoodPageProps> = ({
  onAddDonation,
  onNavigate,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [servings, setServings] = useState('30');
  const [quantityLabel, setQuantityLabel] = useState('');
  const [category, setCategory] = useState<FoodCategory>('vegetarian');
  const [preparedAt, setPreparedAt] = useState(() => toLocalDateTimeInput(-30 * 60 * 1000));
  const [deadline, setDeadline] = useState(() => toLocalDateTimeInput(4 * 60 * 60 * 1000));
  const [pickupArea, setPickupArea] = useState('');
  const [pickupAddress, setPickupAddress] = useState('');
  const [donorName, setDonorName] = useState('');
  const [donorType, setDonorType] = useState('College canteen');
  const [donorContact, setDonorContact] = useState('');
  const [safetyConfirmed, setSafetyConfirmed] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [createdId, setCreatedId] = useState<string | null>(null);

  const clearError = (key: string) => {
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: '' }));
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if (title.trim().length < 4) {
      next.title = 'Please add a short, clear title (at least 4 characters).';
    }
    if (description.trim().length < 12) {
      next.description = 'Describe what food is included and how it is packed.';
    }
    const numServings = Number(servings);
    if (!Number.isFinite(numServings) || numServings < 1 || numServings > 2000) {
      next.servings = 'Enter an estimated number of servings between 1 and 2,000.';
    }
    if (!preparedAt) {
      next.preparedAt = 'Please select when the food was prepared or posted.';
    }
    if (!deadline) {
      next.deadline = 'Please choose a collection deadline.';
    } else if (new Date(deadline).getTime() <= Date.now() + 5 * 60 * 1000) {
      next.deadline = 'Collection deadline should be in the future.';
    }
    if (pickupArea.trim().length < 3) {
      next.pickupArea = 'Enter a general area or campus landmark (shown publicly).';
    }
    if (donorName.trim().length < 2) {
      next.donorName = 'Enter the donor, restaurant, or event name.';
    }
    if (donorContact.trim().length < 5) {
      next.donorContact = 'Enter a phone number or email (hidden until claimed).';
    }
    if (!safetyConfirmed) {
      next.safetyConfirmed =
        'Please confirm that you believe this food has been handled safely.';
    }

    setErrors(next);
    const firstKey = Object.keys(next)[0];
    if (firstKey) {
      const el = document.getElementById(`donate-${firstKey}`);
      el?.focus();
      return false;
    }
    return true;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    window.setTimeout(() => {
      const newId = onAddDonation({
        title: title.trim(),
        description: description.trim(),
        servings: Math.round(Number(servings)),
        quantityLabel:
          quantityLabel.trim() || `Approx. ${Math.round(Number(servings))} servings`,
        category,
        preparedAt: new Date(preparedAt).toISOString(),
        pickupArea: pickupArea.trim(),
        pickupAddress: pickupAddress.trim() || pickupArea.trim(),
        deadline: new Date(deadline).toISOString(),
        donorName: donorName.trim(),
        donorType,
        donorContact: donorContact.trim(),
        safetyConfirmed,
      });
      setSubmitting(false);
      setCreatedId(newId);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 350);
  };

  const handlePostAnother = () => {
    setCreatedId(null);
    setTitle('');
    setDescription('');
    setServings('30');
    setQuantityLabel('');
    setPickupArea('');
    setPickupAddress('');
    setDonorContact('');
    setSafetyConfirmed(false);
    setPreparedAt(toLocalDateTimeInput(-20 * 60 * 1000));
    setDeadline(toLocalDateTimeInput(4 * 60 * 60 * 1000));
    setErrors({});
  };

  if (createdId) {
    return (
      <div className="page-transition container" style={{ paddingBlock: 56 }}>
        <div className="state-panel" style={{ maxWidth: 620, margin: '0 auto' }}>
          <div className="state-panel-icon">
            <IconCheckCircle size={30} />
          </div>
          <h1>Donation posted!</h1>
          <p>
            Your surplus food listing is now live on the Find Food page and saved
            locally in your browser. Donor contact details remain hidden until an
            NGO claims it.
          </p>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 12,
              justifyContent: 'center',
              marginTop: 12,
            }}
          >
            <button
              type="button"
              id="success-browse-btn"
              className="btn btn--lime"
              onClick={() => onNavigate({ name: 'find' })}
            >
              Browse on Find food
              <IconArrowRight size={17} />
            </button>
            <button
              type="button"
              className="btn btn--secondary"
              onClick={() => onNavigate({ name: 'detail', id: createdId })}
            >
              View listing details
            </button>
            <button
              type="button"
              className="btn btn--ghost"
              onClick={handlePostAnother}
            >
              Post another
            </button>
          </div>
        </div>
      </div>
    );
  }

  const previewMeta = CATEGORY_META[category];

  return (
    <div className="page-transition">
      <section className="page-header">
        <div className="container">
          <span className="section-kicker">Share surplus food</span>
          <h1>Donate surplus food</h1>
          <p>
            Post extra meals from a canteen, restaurant, or campus event so a
            nearby NGO or shelter can arrange pickup before the collection
            deadline.
          </p>
        </div>
      </section>

      <section className="container" style={{ paddingBottom: 56 }}>
        <div className="donate-layout">
          <form className="form-card" onSubmit={handleSubmit} noValidate>
            <div className="form-section-title">1. Food details</div>

            <div className="field">
              <label htmlFor="donate-title" className="field-label">
                Food title *
              </label>
              <input
                id="donate-title"
                type="text"
                className="field-input"
                placeholder="e.g., Surplus Dal Rice & Roti Trays"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  clearError('title');
                }}
                aria-invalid={Boolean(errors.title)}
                aria-describedby={errors.title ? 'err-title' : undefined}
              />
              {errors.title && (
                <span id="err-title" className="field-error" role="alert">
                  {errors.title}
                </span>
              )}
            </div>

            <div className="field">
              <label htmlFor="donate-description" className="field-label">
                Description *
              </label>
              <textarea
                id="donate-description"
                className="field-textarea"
                placeholder="Mention what dishes are included, packaging, allergens if known, and storage temperature."
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  clearError('description');
                }}
                aria-invalid={Boolean(errors.description)}
                aria-describedby={errors.description ? 'err-desc' : undefined}
              />
              {errors.description && (
                <span id="err-desc" className="field-error" role="alert">
                  {errors.description}
                </span>
              )}
            </div>

            <div className="field-row">
              <div className="field">
                <label htmlFor="donate-servings" className="field-label">
                  Estimated servings *
                </label>
                <input
                  id="donate-servings"
                  type="number"
                  min={1}
                  max={2000}
                  className="field-input"
                  value={servings}
                  onChange={(e) => {
                    setServings(e.target.value);
                    clearError('servings');
                  }}
                  aria-invalid={Boolean(errors.servings)}
                />
                {errors.servings && (
                  <span className="field-error" role="alert">
                    {errors.servings}
                  </span>
                )}
              </div>

              <div className="field">
                <label htmlFor="donate-quantityLabel" className="field-label">
                  Quantity description <span className="field-hint">Optional</span>
                </label>
                <input
                  id="donate-quantityLabel"
                  type="text"
                  className="field-input"
                  placeholder="e.g., 2 sealed trays (~8 kg)"
                  value={quantityLabel}
                  onChange={(e) => setQuantityLabel(e.target.value)}
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="donate-category" className="field-label">
                Food category *
              </label>
              <select
                id="donate-category"
                className="field-select"
                value={category}
                onChange={(e) => setCategory(e.target.value as FoodCategory)}
              >
                {CATEGORY_LIST.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label} — {cat.description}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-section-title" style={{ marginTop: 6 }}>
              2. Pickup timing &amp; location
            </div>

            <div className="field-row">
              <div className="field">
                <label htmlFor="donate-preparedAt" className="field-label">
                  Preparation / posting time *
                </label>
                <input
                  id="donate-preparedAt"
                  type="datetime-local"
                  className="field-input"
                  value={preparedAt}
                  onChange={(e) => {
                    setPreparedAt(e.target.value);
                    clearError('preparedAt');
                  }}
                  aria-invalid={Boolean(errors.preparedAt)}
                />
                {errors.preparedAt && (
                  <span className="field-error" role="alert">
                    {errors.preparedAt}
                  </span>
                )}
              </div>

              <div className="field">
                <label htmlFor="donate-deadline" className="field-label">
                  Collection deadline *
                </label>
                <input
                  id="donate-deadline"
                  type="datetime-local"
                  className="field-input"
                  value={deadline}
                  onChange={(e) => {
                    setDeadline(e.target.value);
                    clearError('deadline');
                  }}
                  aria-invalid={Boolean(errors.deadline)}
                />
                {errors.deadline && (
                  <span className="field-error" role="alert">
                    {errors.deadline}
                  </span>
                )}
              </div>
            </div>

            <div className="field">
              <label htmlFor="donate-pickupArea" className="field-label">
                Public pickup area / landmark *
                <span className="field-hint">Shown publicly</span>
              </label>
              <input
                id="donate-pickupArea"
                type="text"
                className="field-input"
                placeholder="e.g., South Campus — Main Auditorium Gate"
                value={pickupArea}
                onChange={(e) => {
                  setPickupArea(e.target.value);
                  clearError('pickupArea');
                }}
                aria-invalid={Boolean(errors.pickupArea)}
              />
              {errors.pickupArea && (
                <span className="field-error" role="alert">
                  {errors.pickupArea}
                </span>
              )}
            </div>

            <div className="field">
              <label htmlFor="donate-pickupAddress" className="field-label">
                Exact pickup address / gate instructions
                <span className="field-hint">Private until claimed</span>
              </label>
              <input
                id="donate-pickupAddress"
                type="text"
                className="field-input"
                placeholder="e.g., Loading bay behind Room 104, ask for canteen desk"
                value={pickupAddress}
                onChange={(e) => setPickupAddress(e.target.value)}
              />
            </div>

            <div className="form-section-title" style={{ marginTop: 6 }}>
              3. Donor contact (private until claimed)
            </div>

            <div className="field-row">
              <div className="field">
                <label htmlFor="donate-donorName" className="field-label">
                  Donor name / organization *
                </label>
                <input
                  id="donate-donorName"
                  type="text"
                  className="field-input"
                  placeholder="e.g., East Wing Canteen"
                  value={donorName}
                  onChange={(e) => {
                    setDonorName(e.target.value);
                    clearError('donorName');
                  }}
                  aria-invalid={Boolean(errors.donorName)}
                />
                {errors.donorName && (
                  <span className="field-error" role="alert">
                    {errors.donorName}
                  </span>
                )}
              </div>

              <div className="field">
                <label htmlFor="donate-donorType" className="field-label">
                  Donor type
                </label>
                <select
                  id="donate-donorType"
                  className="field-select"
                  value={donorType}
                  onChange={(e) => setDonorType(e.target.value)}
                >
                  <option>College canteen</option>
                  <option>College event</option>
                  <option>Restaurant</option>
                  <option>Local bakery</option>
                  <option>Event organizer</option>
                  <option>Other community donor</option>
                </select>
              </div>
            </div>

            <div className="field">
              <label htmlFor="donate-donorContact" className="field-label">
                Contact details (phone or email) *
                <span className="field-hint">Private until claimed</span>
              </label>
              <input
                id="donate-donorContact"
                type="text"
                className="field-input"
                placeholder="e.g., +91 98XXX XXXXX or name@example.org"
                value={donorContact}
                onChange={(e) => {
                  setDonorContact(e.target.value);
                  clearError('donorContact');
                }}
                aria-invalid={Boolean(errors.donorContact)}
              />
              {errors.donorContact && (
                <span className="field-error" role="alert">
                  {errors.donorContact}
                </span>
              )}
            </div>

            <div className="field">
              <label className="checkbox-card" htmlFor="donate-safetyConfirmed">
                <input
                  id="donate-safetyConfirmed"
                  type="checkbox"
                  checked={safetyConfirmed}
                  onChange={(e) => {
                    setSafetyConfirmed(e.target.checked);
                    clearError('safetyConfirmed');
                  }}
                  aria-invalid={Boolean(errors.safetyConfirmed)}
                />
                <span>
                  I confirm that I believe this food has been stored and handled
                  safely in line with local guidelines. I understand FoodBridge
                  does not inspect, certify, or guarantee food.
                </span>
              </label>
              {errors.safetyConfirmed && (
                <span className="field-error" role="alert">
                  {errors.safetyConfirmed}
                </span>
              )}
            </div>

            <button
              type="submit"
              id="donate-submit-btn"
              className="btn btn--lime btn--lg btn--block"
              disabled={submitting}
            >
              {submitting ? 'Posting donation...' : 'Publish surplus donation'}
              {!submitting && <IconArrowRight size={18} />}
            </button>
          </form>

          {/* Live Card Preview & Privacy Note */}
          <aside className="donate-aside" aria-label="Live listing preview">
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', fontWeight: 700, color: 'var(--lime-400)', textTransform: 'uppercase', letterSpacing: '0.09em' }}>
              Live card preview
            </div>
            <div className="donation-card" style={{ pointerEvents: 'none' }}>
              <div className="donation-media">
                <DonationImage
                  src={CATEGORY_IMAGE_MAP[category]}
                  category={category}
                  alt={`Preview illustration for ${previewMeta.label}`}
                  loading="eager"
                />
                <div className="donation-media-scrim" aria-hidden="true" />
                <div className="donation-media-badges">
                  <span className="badge badge--available">
                    <span className="badge-dot" />
                    Available
                  </span>
                  <span className="badge badge--code">PREVIEW</span>
                </div>
              </div>
              <div className="donation-body">
                <div className="donation-meta-top">
                  <span
                    className="category-chip"
                    style={{ background: previewMeta.bg, color: previewMeta.text }}
                  >
                    {previewMeta.shortLabel}
                  </span>
                  <span className="servings-pill">
                    {Number(servings) > 0 ? servings : '—'} servings
                  </span>
                </div>
                <h3 className="donation-title">
                  {title.trim() || 'Your food listing title'}
                </h3>
                <p style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)' }}>
                  {pickupArea.trim() || 'Pickup area appears here'}
                </p>
              </div>
            </div>

            <div className="safety-banner" style={{ padding: 18 }}>
              <div className="safety-banner-icon" style={{ width: 34, height: 34 }}>
                <IconLock size={16} />
              </div>
              <div>
                <h3>Contact privacy built in</h3>
                <p>
                  Only the general pickup area is visible while browsing. Your
                  phone/email and exact gate address stay hidden until claimed.
                </p>
              </div>
            </div>

            <div className="safety-banner" style={{ padding: 18 }}>
              <div className="safety-banner-icon" style={{ width: 34, height: 34 }}>
                <IconShield size={16} />
              </div>
              <div>
                <h3>Demo storage notice</h3>
                <p>
                  Submissions are saved locally in your browser. No real SMS or
                  external emails are sent during this hackathon demo.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
};
