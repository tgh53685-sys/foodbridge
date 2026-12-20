import React, { useRef, useState } from 'react';
import type {
  AIAnalysisResult,
  AppPage,
  Donation,
  FoodCategory,
  NewDonationInput,
  StorageRequirement,
  UserProfile,
  VegClassification,
} from '../types';
import { CATEGORY_IMAGE_MAP } from '../data/sampleData';
import { CATEGORY_LIST, CATEGORY_META, toLocalDateTimeInput } from '../utils/format';
import {
  ALLERGEN_OPTIONS,
  CAMPUS_AREAS,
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
  currentUser: UserProfile | null;
  users: UserProfile[];
  apiBase: string | null;
  aiLiveConfigured: boolean;
  onAddDonation: (input: NewDonationInput) => Promise<Donation>;
  onNavigate: (page: AppPage) => void;
}

export const DonateFoodPage: React.FC<DonateFoodPageProps> = ({
  currentUser,
  users,
  apiBase,
  aiLiveConfigured,
  onAddDonation,
  onNavigate,
}) => {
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
  const [pickupArea, setPickupArea] = useState(CAMPUS_AREAS[0].label);
  const [pickupAddress, setPickupAddress] = useState(currentUser?.address || '');
  const [donorName, setDonorName] = useState(currentUser?.orgName || '');
  const [donorType, setDonorType] = useState(currentUser?.orgType || 'College canteen');
  const [donorContact, setDonorContact] = useState(currentUser?.phone || '');
  const [safetyConfirmed, setSafetyConfirmed] = useState(false);

  // AI photo state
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
      setErrors((prev) => ({ ...prev, photo: 'Please select a valid image file (JPG, PNG, WebP).' }));
      return;
    }
    setErrors((prev) => ({ ...prev, photo: '' }));
    setAnalyzing(true);
    try {
      const { dataUrl, analysis } = await runFoodAnalysis(file, photoHint, apiBase);
      setPhotoDataUrl(dataUrl);
      setAiResult(analysis);
    } catch {
      setErrors((prev) => ({ ...prev, photo: 'Could not analyze image. Please try another photo.' }));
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
        setAllergens(
          ALLERGEN_OPTIONS.filter((o) =>
            mapped.some((m) => m.toLowerCase().includes(o.toLowerCase()))
          )
        );
      }
    }
    if (!description.trim()) {
      setDescription(
        `Preliminary listing draft assisted by ${aiResult.engine === 'gemini-vision' ? 'Vision AI' : 'heuristic photo estimation'}. ${aiResult.storagePrecautions[0] || ''} Manual donor review completed before posting.`
      );
    }
    setErrors({});
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if (title.trim().length < 4) next.title = 'Add a clear food name (at least 4 characters).';
    if (description.trim().length < 12) next.description = 'Describe dishes included, packaging, and condition.';
    const nServ = Number(servings);
    if (!Number.isFinite(nServ) || nServ < 1 || nServ > 2000) next.servings = 'Enter servings between 1 and 2,000.';
    const nWt = Number(weightKg);
    if (!Number.isFinite(nWt) || nWt < 0.5 || nWt > 1000) next.weightKg = 'Enter estimated weight between 0.5 and 1,000 kg.';
    if (!deadline || new Date(deadline).getTime() <= Date.now() + 5 * 60 * 1000) {
      next.deadline = 'Safe distribution deadline must be in the future.';
    }
    if (pickupArea.trim().length < 3) next.pickupArea = 'Provide a public pickup area or landmark.';
    if (donorName.trim().length < 2) next.donorName = 'Enter donor, canteen, or event name.';
    if (donorContact.trim().length < 5) next.donorContact = 'Enter phone or email (hidden until accepted).';
    if (!safetyConfirmed) next.safetyConfirmed = 'Confirm safe handling and human inspection responsibility.';
    setErrors(next);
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
        weightKg: Math.round(Number(weightKg) * 10) / 10,
        quantityLabel:
          quantityLabel.trim() || `${Math.round(Number(servings))} servings (~${Number(weightKg).toFixed(1)} kg)`,
        category,
        vegType,
        allergens,
        storageReq,
        preparedAt: new Date(preparedAt).toISOString(),
        pickupWindowStart: new Date(pickupWindowStart).toISOString(),
        deadline: new Date(deadline).toISOString(),
        pickupArea: pickupArea.trim(),
        pickupAddress: pickupAddress.trim() || pickupArea.trim(),
        location: CAMPUS_AREAS[areaIdx]?.location || CAMPUS_AREAS[0].location,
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
      setErrors({ submit: err instanceof Error ? err.message : 'Could not publish donation.' });
    } finally {
      setSubmitting(false);
    }
  };

  if (createdDonation) {
    const matches = matchNgosForDonation(createdDonation, users).slice(0, 3);
    return (
      <div className="page-transition container" style={{ paddingBlock: '40px 64px' }}>
        <div className="card-panel" style={{ maxWidth: 820, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div className="state-panel-icon" style={{ width: 52, height: 52 }}>
              <IconCheckCircle size={26} />
            </div>
            <div>
              <span className="section-kicker" style={{ marginBottom: 2 }}>
                {createdDonation.code} published
              </span>
              <h1 style={{ fontSize: '1.75rem' }}>Surplus food listed &amp; matched!</h1>
            </div>
          </div>

          <p style={{ color: 'var(--ink-secondary)', fontSize: 'var(--text-sm)' }}>
            Your listing is live and donor contact details stay private until an NGO accepts. Here are the top nearby NGO matches ranked by distance, capacity, dietary fit, pickup availability, and urgency:
          </p>

          <div className="matches-list">
            {matches.map((m) => (
              <div key={m.ngo.id} className="match-row">
                <div style={{ minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <strong>{m.ngo.orgName}</strong>
                    <VerificationBadge status={m.ngo.verificationStatus} compact />
                  </div>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)', marginTop: 4 }}>
                    {m.distanceKm.toFixed(1)} km (~{m.estimatedDriveMins} min) · Capacity {m.ngo.capacityKg} kg · {m.reasons[0] || m.warnings[0]}
                  </div>
                </div>
                <span className={`match-score-pill ${m.eligible ? '' : 'is-warn'}`}>
                  {m.score}% match
                </span>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <button
              type="button"
              className="btn btn--lime"
              onClick={() => onNavigate({ name: 'detail', id: createdDonation.id })}
            >
              View listing &amp; matches
              <IconArrowRight size={16} />
            </button>
            <button
              type="button"
              className="btn btn--secondary"
              onClick={() => onNavigate({ name: 'find' })}
            >
              Browse Find food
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
          <span className="section-kicker">AI-assisted donation listing</span>
          <h1>Donate surplus food</h1>
          <p>
            Upload a food photograph for preliminary category, quantity, and
            handling assessment—then review and edit every detail manually before
            publishing.
          </p>
        </div>
      </section>

      <section className="container" style={{ paddingBottom: 56 }}>
        <div className="donate-layout">
          <form className="form-card" onSubmit={handleSubmit} noValidate>
            {/* Section 0: AI Food Photo Analysis */}
            <div className="ai-panel">
              <div className="ai-panel-head">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <IconSparkles size={18} />
                  <strong>AI Food Recognition &amp; Preliminary Assessment</strong>
                </div>
                <span className={`mono-pill ${aiLiveConfigured ? 'mono-pill--live' : ''}`}>
                  {aiLiveConfigured ? 'GEMINI VISION READY' : 'HEURISTIC DEMO FALLBACK'}
                </span>
              </div>

              <div className="field-row" style={{ alignItems: 'center' }}>
                <div className="field">
                  <label htmlFor="ai-photo-hint" className="field-label" style={{ fontSize: 'var(--text-xs)' }}>
                    Optional photo context <span className="field-hint">Improves fallback cues</span>
                  </label>
                  <input
                    id="ai-photo-hint"
                    type="text"
                    className="field-input"
                    placeholder="e.g., biryani tray, vegan bowls, sourdough bread"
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
                    style={{ marginTop: 22 }}
                    onClick={() => fileRef.current?.click()}
                    disabled={analyzing}
                  >
                    <IconUpload size={16} />
                    {analyzing ? 'Analyzing photo...' : photoDataUrl ? 'Replace food photo' : 'Upload food photo'}
                  </button>
                </div>
              </div>

              {errors.photo && <span className="field-error">{errors.photo}</span>}

              {aiResult && (
                <div className="ai-result-card">
                  <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--lime-300)', fontWeight: 700 }}>
                      {aiResult.engineLabel} · {Math.round(aiResult.confidence * 100)}% est. confidence
                    </span>
                    <button
                      type="button"
                      id="apply-ai-btn"
                      className="btn btn--lime btn--sm"
                      onClick={applyAiSuggestions}
                    >
                      Apply suggestions to form
                    </button>
                  </div>

                  <div className="ai-result-grid">
                    <div><span className="fact-label">Suggested name</span><div className="fact-value">{aiResult.suggestedTitle}</div></div>
                    <div><span className="fact-label">Category / Type</span><div className="fact-value">{CATEGORY_META[aiResult.suggestedCategory].label} ({aiResult.vegType})</div></div>
                    <div><span className="fact-label">Est. quantity</span><div className="fact-value">{aiResult.estimatedServings} servings (~{aiResult.estimatedWeightKg} kg)</div></div>
                    <div><span className="fact-label">Storage advice</span><div className="fact-value">{STORAGE_META[aiResult.recommendedStorage].short}</div></div>
                  </div>

                  <div className="ai-notes-block">
                    <strong>Spoilage &amp; visual checks:</strong>
                    <ul>
                      {aiResult.spoilageSignals.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="ai-notes-block">
                    <strong>Handling precautions:</strong>
                    <ul>
                      {aiResult.storagePrecautions.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="ai-safety-warning">
                    <IconAlert size={15} />
                    <span>{aiResult.safetyDisclaimer}</span>
                  </div>
                </div>
              )}
            </div>

            <div className="form-section-title">1. Food details &amp; safety metadata</div>

            <div className="field">
              <label htmlFor="donate-title" className="field-label">Food name *</label>
              <input
                id="donate-title"
                type="text"
                className="field-input"
                placeholder="e.g., Surplus Dal Rice & Roti Trays"
                value={title}
                onChange={(e) => { setTitle(e.target.value); clearError('title'); }}
                aria-invalid={Boolean(errors.title)}
              />
              {errors.title && <span className="field-error" role="alert">{errors.title}</span>}
            </div>

            <div className="field">
              <label htmlFor="donate-description" className="field-label">Description *</label>
              <textarea
                id="donate-description"
                className="field-textarea"
                placeholder="Mention dishes included, packaging type, and current holding condition."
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
                <label htmlFor="donate-vegType" className="field-label">Vegetarian / non-veg *</label>
                <select
                  id="donate-vegType"
                  className="field-select"
                  value={vegType}
                  onChange={(e) => setVegType(e.target.value as VegClassification)}
                >
                  <option value="veg">Vegetarian</option>
                  <option value="vegan">Vegan (plant-based)</option>
                  <option value="non-veg">Non-vegetarian</option>
                  <option value="mixed">Mixed platters</option>
                </select>
              </div>
            </div>

            <div className="field-row">
              <div className="field">
                <label htmlFor="donate-servings" className="field-label">Estimated servings *</label>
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
              <div className="field">
                <label htmlFor="donate-weightKg" className="field-label">Estimated weight (kg) *</label>
                <input
                  id="donate-weightKg"
                  type="number"
                  step="0.1"
                  min={0.5}
                  max={1000}
                  className="field-input"
                  value={weightKg}
                  onChange={(e) => { setWeightKg(e.target.value); clearError('weightKg'); }}
                />
                {errors.weightKg && <span className="field-error">{errors.weightKg}</span>}
              </div>
            </div>

            <div className="field-row">
              <div className="field">
                <label htmlFor="donate-storageReq" className="field-label">Storage requirement *</label>
                <select
                  id="donate-storageReq"
                  className="field-select"
                  value={storageReq}
                  onChange={(e) => setStorageReq(e.target.value as StorageRequirement)}
                >
                  {Object.entries(STORAGE_META).map(([k, m]) => (
                    <option key={k} value={k}>{m.label}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="donate-quantityLabel" className="field-label">
                  Packaging note <span className="field-hint">Optional</span>
                </label>
                <input
                  id="donate-quantityLabel"
                  type="text"
                  className="field-input"
                  placeholder="e.g., 3 sealed trays"
                  value={quantityLabel}
                  onChange={(e) => setQuantityLabel(e.target.value)}
                />
              </div>
            </div>

            <div className="field">
              <span className="field-label">Allergen information <span className="field-hint">Select all known/possible</span></span>
              <div className="chip-bar">
                {ALLERGEN_OPTIONS.map((al) => (
                  <button
                    key={al}
                    type="button"
                    className={`filter-chip ${allergens.includes(al) ? 'is-active' : ''}`}
                    onClick={() => toggleAllergen(al)}
                    aria-pressed={allergens.includes(al)}
                  >
                    {al}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-section-title" style={{ marginTop: 6 }}>2. Timing &amp; pickup location</div>

            <div className="field-row">
              <div className="field">
                <label htmlFor="donate-preparedAt" className="field-label">Preparation time *</label>
                <input
                  id="donate-preparedAt"
                  type="datetime-local"
                  className="field-input"
                  value={preparedAt}
                  onChange={(e) => setPreparedAt(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="donate-windowStart" className="field-label">Pickup window opens *</label>
                <input
                  id="donate-windowStart"
                  type="datetime-local"
                  className="field-input"
                  value={pickupWindowStart}
                  onChange={(e) => setPickupWindowStart(e.target.value)}
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="donate-deadline" className="field-label">Safe distribution deadline *</label>
              <input
                id="donate-deadline"
                type="datetime-local"
                className="field-input"
                value={deadline}
                onChange={(e) => { setDeadline(e.target.value); clearError('deadline'); }}
              />
              {errors.deadline && <span className="field-error">{errors.deadline}</span>}
            </div>

            <div className="field-row">
              <div className="field">
                <label htmlFor="donate-area-preset" className="field-label">City zone (for NGO matching &amp; map)</label>
                <select
                  id="donate-area-preset"
                  className="field-select"
                  value={areaIdx}
                  onChange={(e) => {
                    const idx = Number(e.target.value);
                    setAreaIdx(idx);
                    setPickupArea(CAMPUS_AREAS[idx].label);
                    clearError('pickupArea');
                  }}
                >
                  {CAMPUS_AREAS.map((a, idx) => (
                    <option key={a.label} value={idx}>{a.label}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="donate-pickupArea" className="field-label">Public landmark *</label>
                <input
                  id="donate-pickupArea"
                  type="text"
                  className="field-input"
                  value={pickupArea}
                  onChange={(e) => { setPickupArea(e.target.value); clearError('pickupArea'); }}
                />
                {errors.pickupArea && <span className="field-error">{errors.pickupArea}</span>}
              </div>
            </div>

            <div className="field">
              <label htmlFor="donate-pickupAddress" className="field-label">
                Exact pickup gate / address <span className="field-hint">Private until accepted</span>
              </label>
              <input
                id="donate-pickupAddress"
                type="text"
                className="field-input"
                placeholder="Gate number, floor, or desk instructions"
                value={pickupAddress}
                onChange={(e) => setPickupAddress(e.target.value)}
              />
            </div>

            <div className="form-section-title" style={{ marginTop: 6 }}>3. Donor details (contact hidden until accepted)</div>

            <div className="field-row">
              <div className="field">
                <label htmlFor="donate-donorName" className="field-label">Donor / organization *</label>
                <input
                  id="donate-donorName"
                  type="text"
                  className="field-input"
                  value={donorName}
                  onChange={(e) => { setDonorName(e.target.value); clearError('donorName'); }}
                />
                {errors.donorName && <span className="field-error">{errors.donorName}</span>}
              </div>
              <div className="field">
                <label htmlFor="donate-donorType" className="field-label">Organization type</label>
                <select
                  id="donate-donorType"
                  className="field-select"
                  value={donorType}
                  onChange={(e) => setDonorType(e.target.value)}
                >
                  <option>College canteen</option>
                  <option>College event</option>
                  <option>Restaurant</option>
                  <option>Hotel banquet</option>
                  <option>Local bakery</option>
                  <option>Event organizer</option>
                </select>
              </div>
            </div>

            <div className="field">
              <label htmlFor="donate-donorContact" className="field-label">
                Phone or email * <span className="field-hint">Private until accepted</span>
              </label>
              <input
                id="donate-donorContact"
                type="text"
                className="field-input"
                placeholder="+91 98XXX XXXXX or name@example.org"
                value={donorContact}
                onChange={(e) => { setDonorContact(e.target.value); clearError('donorContact'); }}
              />
              {errors.donorContact && <span className="field-error">{errors.donorContact}</span>}
            </div>

            <div className="field">
              <label className="checkbox-card" htmlFor="donate-safetyConfirmed">
                <input
                  id="donate-safetyConfirmed"
                  type="checkbox"
                  checked={safetyConfirmed}
                  onChange={(e) => { setSafetyConfirmed(e.target.checked); clearError('safetyConfirmed'); }}
                />
                <span>
                  I confirm I have manually inspected this food and believe it has
                  been stored safely under applicable guidelines. I understand
                  neither FoodBridge nor any AI photo preview certifies food safety.
                </span>
              </label>
              {errors.safetyConfirmed && <span className="field-error">{errors.safetyConfirmed}</span>}
            </div>

            {errors.submit && (
              <div className="alert-banner alert-banner--error" role="alert">{errors.submit}</div>
            )}

            <button
              type="submit"
              id="donate-submit-btn"
              className="btn btn--lime btn--lg btn--block"
              disabled={submitting}
            >
              {submitting ? 'Publishing & matching NGOs...' : 'Publish & find best NGO matches'}
              {!submitting && <IconArrowRight size={18} />}
            </button>
          </form>

          <aside className="donate-aside" aria-label="Live card preview">
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', fontWeight: 700, color: 'var(--lime-400)', textTransform: 'uppercase', letterSpacing: '0.09em' }}>
              Live listing preview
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
                  <span className="badge badge--code">PREVIEW</span>
                </div>
              </div>
              <div className="donation-body">
                <div className="donation-meta-top">
                  <span className="category-chip" style={{ background: previewMeta.bg, color: previewMeta.text }}>
                    {previewMeta.shortLabel}
                  </span>
                  <span className="servings-pill">{servings || '—'} meals · {weightKg || '—'} kg</span>
                </div>
                <h3 className="donation-title">{title.trim() || 'Your surplus food listing'}</h3>
                <p style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)' }}>
                  {pickupArea || 'Pickup area'} · {STORAGE_META[storageReq].short}
                </p>
              </div>
            </div>

            <div className="safety-banner" style={{ padding: 16 }}>
              <div className="safety-banner-icon" style={{ width: 34, height: 34 }}><IconLock size={16} /></div>
              <div>
                <h3>Contact privacy enforced</h3>
                <p>Donor contact info and exact gate directions stay hidden on public pages until an NGO accepts.</p>
              </div>
            </div>

            <div className="safety-banner" style={{ padding: 16 }}>
              <div className="safety-banner-icon" style={{ width: 34, height: 34 }}><IconShield size={16} /></div>
              <div>
                <h3>About AI photo analysis</h3>
                <p>
                  {aiLiveConfigured
                    ? 'Backend Gemini Vision API is configured. Keys stay securely on the server.'
                    : 'No GEMINI_API_KEY configured — using honest local pixel/keyword demo heuristics. See .env.example to enable live Vision AI.'}
                </p>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
};
