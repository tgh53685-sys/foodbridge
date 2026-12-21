import React, { useRef, useState } from 'react';
import type {
  AIAnalysisResult,
  AppPage,
  CityId,
  Donation,
  FoodCategory,
  NewDonationInput,
  StorageRequirement,
  UserProfile,
  VegClassification,
} from '../types';
import { getCityConfig } from '../data/cities';
import { CATEGORY_IMAGE_MAP } from '../data/sampleData';
import { CATEGORY_LIST, CATEGORY_META, toLocalDateTimeInput } from '../utils/format';
import {
  ALLERGEN_OPTIONS,
  STORAGE_META,
  matchNgosForDonation,
} from '../utils/intelligence';
import { runFoodAnalysis } from '../utils/aiAnalyzer';
import { DonationImage } from '../components/DonationImage';
import { VerificationBadge } from '../components/VerificationBadge';
import {
  IconAlert,
  IconArrowRight,
  IconCheckCircle,
  IconLock,
  IconShield,
  IconSparkles,
  IconUpload,
} from '../components/Icons';

interface DonateFoodPageProps {
  selectedCity: CityId;
  currentUser: UserProfile | null;
  users: UserProfile[];
  apiBase: string | null;
  aiLiveConfigured: boolean;
  onAddDonation: (input: NewDonationInput) => Promise<Donation>;
  onNavigate: (page: AppPage) => void;
}

export const DonateFoodPage: React.FC<DonateFoodPageProps> = ({
  selectedCity,
  currentUser,
  users,
  apiBase,
  aiLiveConfigured,
  onAddDonation,
  onNavigate,
}) => {
  const cityConfig = getCityConfig(selectedCity);
  const cityAreas = cityConfig.areas;

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [servings, setServings] = useState('30');
  const [weightKg, setWeightKg] = useState('12.6');
  const [quantityLabel, setQuantityLabel] = useState('');
  const [category, setCategory] = useState<FoodCategory>('vegetarian');
  const [vegType, setVegType] = useState<VegClassification>('veg');
  const [allergens, setAllergens] = useState<string[]>([]);
  const [storageReq, setStorageReq] = useState<StorageRequirement>('hot_holding');
  const [preparedAt, setPreparedAt] = useState(() => toLocalDateTimeInput(-30 * 60 * 1000));
  const [pickupWindowStart, setPickupWindowStart] = useState(() => toLocalDateTimeInput(0));
  const [deadline, setDeadline] = useState(() => toLocalDateTimeInput(3.5 * 60 * 60 * 1000));
  const [areaIdx, setAreaIdx] = useState(0);
  const [customAreaOverride, setCustomAreaOverride] = useState<{ city: CityId; label: string } | null>(null);
  const [pickupAddress, setPickupAddress] = useState(currentUser?.address || '');
  const [donorName, setDonorName] = useState(currentUser?.orgName || '');
  const [donorType, setDonorType] = useState(currentUser?.orgType || 'College canteen');
  const [donorContact, setDonorContact] = useState(currentUser?.phone || '');
  const [safetyConfirmed, setSafetyConfirmed] = useState(false);

  const safeAreaIdx = Math.min(areaIdx, Math.max(0, cityAreas.length - 1));
  const pickupArea =
    customAreaOverride?.city === selectedCity
      ? customAreaOverride.label
      : cityAreas[safeAreaIdx].label;

  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const [photoHint, setPhotoHint] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [aiResult, setAiResult] = useState<AIAnalysisResult | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [createdDonation, setCreatedDonation] = useState<Donation | null>(null);

  const clearError = (key: string) => {
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: '' }));
  };

  const toggleAllergen = (item: string) => {
    setAllergens((prev) =>
      prev.includes(item) ? prev.filter((a) => a !== item) : [...prev, item]
    );
  };

  const handlePhotoSelect = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrors((prev) => ({ ...prev, photo: 'Please choose an image file (JPG, PNG, or WebP).' }));
      return;
    }
    setErrors((prev) => ({ ...prev, photo: '' }));
    setAnalyzing(true);
    try {
      const { dataUrl, analysis } = await runFoodAnalysis(file, photoHint, apiBase);
      setPhotoDataUrl(dataUrl);
      setAiResult(analysis);
    } catch {
      setErrors((prev) => ({ ...prev, photo: 'Could not read that image. Please try another photo.' }));
    } finally {
      setAnalyzing(false);
    }
  };

  const applyAiSuggestions = () => {
    if (!aiResult) return;
    setTitle(aiResult.suggestedTitle);
    setCategory(aiResult.suggestedCategory);
    setVegType(aiResult.vegType);
    setServings(String(aiResult.estimatedServings));
    setWeightKg(String(aiResult.estimatedWeightKg));
    setStorageReq(aiResult.recommendedStorage);
    if (aiResult.suggestedAllergens.length) {
      const mapped = aiResult.suggestedAllergens.filter((a) =>
        ALLERGEN_OPTIONS.some((o) => a.toLowerCase().includes(o.toLowerCase()))
      );
      if (mapped.length) {
        setAllergens(ALLERGEN_OPTIONS.filter((o) => mapped.some((m) => m.toLowerCase().includes(o.toLowerCase()))));
      }
    }
    if (!description.trim()) {
      setDescription(
        `Draft listing based on photo suggestion. ${aiResult.storagePrecautions[0] || ''} Checked by donor before posting.`
      );
    }
    setErrors({});
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if (title.trim().length < 4) next.title = 'Enter a short food name (at least 4 characters).';
    if (description.trim().length < 10) next.description = 'Add a short description (what surplus food and which covered containers/trays).';
    const nServ = Number(servings);
    if (!Number.isFinite(nServ) || nServ < 1 || nServ > 2000) next.servings = 'Enter servings between 1 and 2,000.';
    if (!deadline || new Date(deadline).getTime() <= Date.now() + 5 * 60 * 1000) {
      next.deadline = 'Choose a pickup deadline in the future.';
    }
    if (pickupArea.trim().length < 3) next.pickupArea = 'Enter a general area or campus landmark.';
    if (donorName.trim().length < 2) next.donorName = 'Enter the donor, canteen, or event name.';
    if (donorContact.trim().length < 5) next.donorContact = 'Enter a phone number or email (kept hidden until claimed).';
    if (!safetyConfirmed) next.safetyConfirmed = 'Please confirm that you checked the food and accept donor responsibility.';
    setErrors(next);
    const firstKey = Object.keys(next)[0];
    if (firstKey) document.getElementById(`donate-${firstKey}`)?.focus();
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const created = await onAddDonation({
        title: title.trim(),
        description: description.trim(),
        servings: Math.round(Number(servings)),
        weightKg: Math.max(0.5, Math.round((Number(weightKg) || Number(servings) * 0.42) * 10) / 10),
        quantityLabel:
          quantityLabel.trim() || `${Math.round(Number(servings))} servings (~${Number(weightKg || 12).toFixed(1)} kg)`,
        category,
        vegType,
        allergens,
        storageReq,
        preparedAt: new Date(preparedAt).toISOString(),
        pickupWindowStart: new Date(pickupWindowStart).toISOString(),
        deadline: new Date(deadline).toISOString(),
        pickupArea: pickupArea.trim(),
        pickupAddress: pickupAddress.trim() || pickupArea.trim(),
        location: cityAreas[safeAreaIdx]?.location || cityAreas[0].location,
        city: selectedCity,
        donorName: donorName.trim(),
        donorType,
        donorContact: donorContact.trim(),
        safetyConfirmed,
        photoDataUrl: photoDataUrl || undefined,
        aiAnalysis: aiResult || undefined,
      });
      setCreatedDonation(created);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setErrors({ submit: err instanceof Error ? err.message : 'Could not post donation.' });
    } finally {
      setSubmitting(false);
    }
  };

  if (createdDonation) {
    const matches = matchNgosForDonation(createdDonation, users).slice(0, 3);
    return (
      <div className="page-transition container" style={{ paddingBlock: '36px 64px' }}>
        <div className="card-panel" style={{ maxWidth: 800, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div className="state-panel-icon" style={{ width: 52, height: 52 }}>
              <IconCheckCircle size={26} />
            </div>
            <div>
              <span className="section-kicker" style={{ marginBottom: 2 }}>
                Step 1 complete · {createdDonation.code}
              </span>
              <h1 style={{ fontSize: '1.75rem' }}>Donation posted!</h1>
            </div>
          </div>

          <p style={{ color: 'var(--ink-secondary)', fontSize: 'var(--text-sm)' }}>
            Your listing is now visible on <strong>Find food</strong>. Phone
            details stay hidden until an NGO claims it. Based on our demo sample
            NGOs, here are the closest suitable matches:
          </p>

          <div className="matches-list">
            {matches.map((m) => (
              <div key={m.ngo.id} className="match-row">
                <div style={{ minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <strong>{m.ngo.orgName}</strong>
                    <span className="veg-chip">Sample NGO</span>
                    <VerificationBadge status={m.ngo.verificationStatus} compact />
                  </div>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)', marginTop: 4 }}>
                    {m.reasons.slice(0, 3).join(' · ') || m.warnings[0]}
                  </div>
                </div>
                <span className={`match-score-pill ${m.eligible ? '' : 'is-warn'}`}>
                  {m.score}% fit
                </span>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <button type="button" className="btn btn--primary" onClick={() => onNavigate({ name: 'find' })}>
              Next: find &amp; claim as NGO <IconArrowRight size={16} />
            </button>
            <button type="button" className="btn btn--secondary" onClick={() => onNavigate({ name: 'detail', id: createdDonation.id })}>
              View this listing
            </button>
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => {
                setCreatedDonation(null);
                setTitle('');
                setDescription('');
                setPhotoDataUrl(null);
                setAiResult(null);
                setSafetyConfirmed(false);
              }}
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
          <span className="section-kicker">Step 1 of demo · Donor · {cityConfig.label}</span>
          <h1>Post surplus food ({cityConfig.label})</h1>
          <p>
            Fill out the quick form below so nearby {cityConfig.label} sample NGOs
            can see what is available and claim it before the pickup deadline.
          </p>
        </div>
      </section>

      <section className="container" style={{ paddingBottom: 56 }}>
        <div className="donate-layout">
          <form className="form-card" onSubmit={handleSubmit} noValidate>
            <div className="form-section-title">1. Food basics (required)</div>

            <div className="field">
              <label htmlFor="donate-title" className="field-label">Food name *</label>
              <input
                id="donate-title"
                type="text"
                className="field-input"
                placeholder="e.g., Extra Veg Biryani Trays"
                value={title}
                onChange={(e) => { setTitle(e.target.value); clearError('title'); }}
                aria-invalid={Boolean(errors.title)}
              />
              {errors.title && <span className="field-error" role="alert">{errors.title}</span>}
            </div>

            <div className="field">
              <label htmlFor="donate-description" className="field-label">
                Short description *
                <span className="field-hint">What surplus food and which covered trays or containers?</span>
              </label>
              <textarea
                id="donate-description"
                className="field-textarea"
                placeholder="e.g., Extra vegetable pulao and raita held in 2 covered steel catering trays from our afternoon canteen batch."
                value={description}
                onChange={(e) => { setDescription(e.target.value); clearError('description'); }}
                aria-invalid={Boolean(errors.description)}
              />
              {errors.description && <span className="field-error" role="alert">{errors.description}</span>}
            </div>

            <div className="field-row">
              <div className="field">
                <label htmlFor="donate-category" className="field-label">Food category *</label>
                <select
                  id="donate-category"
                  className="field-select"
                  value={category}
                  onChange={(e) => {
                    const c = e.target.value as FoodCategory;
                    setCategory(c);
                    if (c === 'vegan') setVegType('vegan');
                    else if (c === 'meat') setVegType('non-veg');
                    else setVegType('veg');
                  }}
                >
                  {CATEGORY_LIST.map((cat) => (
                    <option key={cat.value} value={cat.value}>{cat.label}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="donate-servings" className="field-label">
                  Estimated servings *
                  <span className="field-hint">Rough count is fine</span>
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
                    const n = Number(e.target.value);
                    if (n > 0) setWeightKg(String(Math.round(n * 0.42 * 10) / 10));
                    clearError('servings');
                  }}
                />
                {errors.servings && <span className="field-error">{errors.servings}</span>}
              </div>
            </div>

            <div className="form-section-title" style={{ marginTop: 4 }}>2. {cityConfig.label} pickup area &amp; deadline (required)</div>

            <div className="field-row">
              <div className="field">
                <label htmlFor="donate-area-preset" className="field-label">
                  {cityConfig.label} area *
                  <span className="field-hint">Used to match {cityConfig.label} sample NGOs</span>
                </label>
                <select
                  id="donate-area-preset"
                  className="field-select"
                  value={safeAreaIdx}
                  onChange={(e) => {
                    const idx = Number(e.target.value);
                    setAreaIdx(idx);
                    setCustomAreaOverride(null);
                    clearError('pickupArea');
                  }}
                >
                  {cityAreas.map((a, idx) => (
                    <option key={a.label} value={idx}>{a.label}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="donate-deadline" className="field-label">
                  Pickup deadline *
                  <span className="field-hint">Last safe time to collect</span>
                </label>
                <input
                  id="donate-deadline"
                  type="datetime-local"
                  className="field-input"
                  value={deadline}
                  onChange={(e) => { setDeadline(e.target.value); clearError('deadline'); }}
                  aria-invalid={Boolean(errors.deadline)}
                />
                {errors.deadline && <span className="field-error">{errors.deadline}</span>}
              </div>
            </div>

            <div className="form-section-title" style={{ marginTop: 4 }}>3. Your contact details (hidden until claimed)</div>

            <div className="field-row">
              <div className="field">
                <label htmlFor="donate-donorName" className="field-label">Donor / canteen / event name *</label>
                <input
                  id="donate-donorName"
                  type="text"
                  className="field-input"
                  placeholder="e.g., West Hostel Mess"
                  value={donorName}
                  onChange={(e) => { setDonorName(e.target.value); clearError('donorName'); }}
                  aria-invalid={Boolean(errors.donorName)}
                />
                {errors.donorName && <span className="field-error">{errors.donorName}</span>}
              </div>
              <div className="field">
                <label htmlFor="donate-donorContact" className="field-label">
                  Phone or email *
                  <span className="field-hint">Private until claimed</span>
                </label>
                <input
                  id="donate-donorContact"
                  type="text"
                  className="field-input"
                  placeholder="+91 98XXX XXXXX or email"
                  value={donorContact}
                  onChange={(e) => { setDonorContact(e.target.value); clearError('donorContact'); }}
                  aria-invalid={Boolean(errors.donorContact)}
                />
                {errors.donorContact && <span className="field-error">{errors.donorContact}</span>}
              </div>
            </div>

            {/* Optional AI Photo Helper */}
            <div className="ai-panel">
              <div className="ai-panel-head">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <IconSparkles size={17} />
                  <strong>Optional photo helper (draft suggestion only)</strong>
                </div>
                <span className={`mono-pill ${aiLiveConfigured ? 'mono-pill--live' : ''}`}>
                  {aiLiveConfigured ? 'Live AI key active' : 'Demo mode — not live AI'}
                </span>
              </div>
              <p style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)' }}>
                Upload a food photo to get a draft name, category, and storage
                note. You must review every suggestion and inspect the food
                yourself.
              </p>
              <div className="field-row" style={{ alignItems: 'end' }}>
                <div className="field">
                  <label htmlFor="ai-photo-hint" className="field-label" style={{ fontSize: 'var(--text-xs)' }}>
                    Optional photo note
                  </label>
                  <input
                    id="ai-photo-hint"
                    type="text"
                    className="field-input"
                    placeholder="e.g., biryani tray, sourdough bread"
                    value={photoHint}
                    onChange={(e) => setPhotoHint(e.target.value)}
                  />
                </div>
                <div>
                  <input
                    ref={fileRef}
                    id="donate-photo-input"
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={(e) => handlePhotoSelect(e.target.files?.[0])}
                  />
                  <button
                    type="button"
                    className="btn btn--secondary btn--block"
                    onClick={() => fileRef.current?.click()}
                    disabled={analyzing}
                  >
                    <IconUpload size={16} />
                    {analyzing ? 'Checking photo...' : photoDataUrl ? 'Change photo' : 'Upload food photo'}
                  </button>
                </div>
              </div>
              {errors.photo && <span className="field-error">{errors.photo}</span>}

              {aiResult && (
                <div className="ai-result-card">
                  <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}>
                    <span style={{ fontSize: 'var(--text-xs)', color: 'var(--forest-800)', fontWeight: 700 }}>
                      {aiResult.engineLabel}
                    </span>
                    <button type="button" id="apply-ai-btn" className="btn btn--lime btn--sm" onClick={applyAiSuggestions}>
                      Use draft in form
                    </button>
                  </div>
                  <div className="ai-result-grid">
                    <div><span className="fact-label">Suggested name</span><div className="fact-value">{aiResult.suggestedTitle}</div></div>
                    <div><span className="fact-label">Suggested category</span><div className="fact-value">{CATEGORY_META[aiResult.suggestedCategory].label}</div></div>
                    <div><span className="fact-label">Est. servings</span><div className="fact-value">{aiResult.estimatedServings} (~{aiResult.estimatedWeightKg} kg)</div></div>
                    <div><span className="fact-label">Storage note</span><div className="fact-value">{STORAGE_META[aiResult.recommendedStorage].short}</div></div>
                  </div>
                  <div className="ai-safety-warning">
                    <IconAlert size={15} />
                    <span>Draft suggestion only — a photo cannot prove food is safe. Please inspect the food manually before sharing.</span>
                  </div>
                </div>
              )}
            </div>

            {/* Optional Extra Details */}
            <details className="tech-details" style={{ boxShadow: 'none' }}>
              <summary>Optional details (allergens, storage, exact gate, weight)</summary>
              <div className="tech-details-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div className="field-row">
                  <div className="field">
                    <label htmlFor="donate-weightKg" className="field-label">Estimated weight (kg)</label>
                    <input id="donate-weightKg" type="number" step="0.1" min={0.5} className="field-input" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} />
                  </div>
                  <div className="field">
                    <label htmlFor="donate-storageReq" className="field-label">Storage type</label>
                    <select id="donate-storageReq" className="field-select" value={storageReq} onChange={(e) => setStorageReq(e.target.value as StorageRequirement)}>
                      {Object.entries(STORAGE_META).map(([k, m]) => <option key={k} value={k}>{m.label}</option>)}
                    </select>
                  </div>
                </div>
                <div className="field-row">
                  <div className="field">
                    <label htmlFor="donate-pickupArea" className="field-label">Public landmark label</label>
                    <input id="donate-pickupArea" type="text" className="field-input" value={pickupArea} onChange={(e) => setCustomAreaOverride({ city: selectedCity, label: e.target.value })} />
                  </div>
                  <div className="field">
                    <label htmlFor="donate-pickupAddress" className="field-label">Exact gate / room (private)</label>
                    <input id="donate-pickupAddress" type="text" className="field-input" placeholder="Shown only after claimed" value={pickupAddress} onChange={(e) => setPickupAddress(e.target.value)} />
                  </div>
                </div>
                <div className="field-row">
                  <div className="field">
                    <label htmlFor="donate-preparedAt" className="field-label">Prepared time</label>
                    <input id="donate-preparedAt" type="datetime-local" className="field-input" value={preparedAt} onChange={(e) => setPreparedAt(e.target.value)} />
                  </div>
                  <div className="field">
                    <label htmlFor="donate-windowStart" className="field-label">Pickup opens at</label>
                    <input id="donate-windowStart" type="datetime-local" className="field-input" value={pickupWindowStart} onChange={(e) => setPickupWindowStart(e.target.value)} />
                  </div>
                </div>
                <div className="field-row">
                  <div className="field">
                    <label htmlFor="donate-donorType" className="field-label">Donor type</label>
                    <select id="donate-donorType" className="field-select" value={donorType} onChange={(e) => setDonorType(e.target.value)}>
                      <option>College canteen</option><option>College event</option><option>Restaurant</option><option>Local bakery</option><option>Event organizer</option>
                    </select>
                  </div>
                  <div className="field">
                    <label htmlFor="donate-quantityLabel" className="field-label">Packaging note</label>
                    <input id="donate-quantityLabel" type="text" className="field-input" placeholder="e.g., 2 sealed trays" value={quantityLabel} onChange={(e) => setQuantityLabel(e.target.value)} />
                  </div>
                </div>
                <div className="field">
                  <span className="field-label">Possible allergens</span>
                  <div className="chip-bar">
                    {ALLERGEN_OPTIONS.map((al) => (
                      <button key={al} type="button" className={`filter-chip ${allergens.includes(al) ? 'is-active' : ''}`} onClick={() => toggleAllergen(al)}>
                        {al}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </details>

            <div className="field">
              <label className="checkbox-card" htmlFor="donate-safetyConfirmed">
                <input
                  id="donate-safetyConfirmed"
                  type="checkbox"
                  checked={safetyConfirmed}
                  onChange={(e) => { setSafetyConfirmed(e.target.checked); clearError('safetyConfirmed'); }}
                />
                <span>
                  <strong>Required safety check:</strong> I believe this food has
                  been stored and handled safely under local food-safety rules.
                  I understand FoodBridge does not inspect, certify, or guarantee
                  food safety.
                </span>
              </label>
              {errors.safetyConfirmed && <span className="field-error" role="alert">{errors.safetyConfirmed}</span>}
            </div>

            {errors.submit && <div className="alert-banner alert-banner--error" role="alert">{errors.submit}</div>}

            <button type="submit" id="donate-submit-btn" className="btn btn--primary btn--lg btn--block" disabled={submitting}>
              {submitting ? 'Posting donation...' : 'Post donation'}
              {!submitting && <IconArrowRight size={18} />}
            </button>
          </form>

          <aside className="donate-aside" aria-label="Live listing preview">
            <div style={{ fontSize: 'var(--text-xs)', fontWeight: 800, color: 'var(--forest-700)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Card preview
            </div>
            <div className="donation-card" style={{ pointerEvents: 'none' }}>
              <div className="donation-media">
                <DonationImage
                  src={photoDataUrl || CATEGORY_IMAGE_MAP[category]}
                  category={category}
                  alt={`Preview for ${previewMeta.label}`}
                  loading="eager"
                />
                <div className="donation-media-scrim" aria-hidden="true" />
                <div className="donation-media-badges">
                  <span className="badge badge--available"><span className="badge-dot" />Available</span>
                  <span className="badge badge--code">Preview</span>
                </div>
              </div>
              <div className="donation-body">
                <div className="donation-meta-top">
                  <span className="category-chip" style={{ background: previewMeta.bg, color: previewMeta.text }}>
                    {previewMeta.shortLabel}
                  </span>
                  <span className="servings-pill">{servings || '—'} servings</span>
                </div>
                <h3 className="donation-title">{title.trim() || 'Your food listing title'}</h3>
                <p style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)' }}>
                  {pickupArea || 'Pickup area appears here'}
                </p>
              </div>
            </div>

            <div className="safety-banner" style={{ padding: 16 }}>
              <div className="safety-banner-icon" style={{ width: 34, height: 34 }}><IconLock size={16} /></div>
              <div>
                <h3>Contacts stay private</h3>
                <p>Only the general pickup area is shown publicly. Phone, email, and gate directions unlock after an NGO claims it.</p>
              </div>
            </div>

            <div className="safety-banner" style={{ padding: 16 }}>
              <div className="safety-banner-icon" style={{ width: 34, height: 34 }}><IconShield size={16} /></div>
              <div>
                <h3>Safety reminder</h3>
                <p>FoodBridge does not inspect or certify food. Donors remain responsible for local food-safety rules.</p>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
};
