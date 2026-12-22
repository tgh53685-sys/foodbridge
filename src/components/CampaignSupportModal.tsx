import React, { useEffect, useState } from 'react';
import type {
  AppPage,
  CityId,
  CommunityCampaign,
  PlaceholderPortraitId,
  RecognitionMode,
  SpotlightDuration,
  SpotlightTag,
  SupporterEntry,
  SupportPackage,
} from '../types';
import {
  CAMPAIGN_CATEGORY_META,
  PLACEHOLDER_PORTRAIT_OPTIONS,
  SPOTLIGHT_DURATION_LABEL,
  SPOTLIGHT_TAG_LABEL,
  SUPPORT_KIND_LABEL,
} from '../data/campaigns';
import { getCityConfig } from '../data/cities';
import { CampaignArtwork } from './CampaignArtwork';
import { PlaceholderPortrait } from './PlaceholderPortrait';
import { IconArrowRight, IconCheckCircle, IconClose, IconShield } from './Icons';

interface CampaignSupportModalProps {
  campaign: CommunityCampaign | null;
  pkg: SupportPackage | null;
  initialMode?: 'default' | 'money';
  selectedCity: CityId;
  onClose: () => void;
  onNavigate: (page: AppPage) => void;
  onRecordPreview: (entry: SupporterEntry) => void;
}

export const CampaignSupportModal: React.FC<CampaignSupportModalProps> = ({
  campaign,
  pkg,
  initialMode = 'default',
  selectedCity,
  onClose,
  onNavigate,
  onRecordPreview,
}) => {
  const open = Boolean(campaign || pkg);
  const cityConfig = getCityConfig(selectedCity);

  const isPackage = Boolean(pkg);
  const rawKind = pkg ? 'money' : campaign?.supportKind ?? 'money';
  const [foodSubMode, setFoodSubMode] = useState<'donate_food' | 'sponsor_meal'>(
    initialMode === 'money' ? 'sponsor_meal' : 'donate_food'
  );
  const effectiveKind = rawKind === 'food' && foodSubMode === 'sponsor_meal' ? 'money' : rawKind;

  const category = pkg?.category ?? campaign?.category ?? 'money_donations';
  const title = pkg ? pkg.title : campaign?.title ?? '';
  const presets = pkg
    ? [pkg.demoCostInr, pkg.demoCostInr * 2, pkg.demoCostInr * 3]
    : campaign?.suggestedAmounts ?? [250, 500, 1000, 2500, 5000];

  const [selectedAmount, setSelectedAmount] = useState<number>(presets[0] ?? 500);
  const [customAmount, setCustomAmount] = useState('');
  const [unitCount, setUnitCount] = useState<number>(campaign?.defaultUnitCount ?? 2);
  const [itemNote, setItemNote] = useState('');
  const [dropoffArea, setDropoffArea] = useState(cityConfig.areas[0]?.label ?? cityConfig.label);

  // Explicit privacy-first consent state (defaults strictly to 'private')
  const [recognitionMode, setRecognitionMode] = useState<RecognitionMode>('private');
  const [displayName, setDisplayName] = useState('');
  const [showAmount, setShowAmount] = useState(false); // strictly OFF by default
  const [spotlightTag, setSpotlightTag] = useState<SpotlightTag | ''>('campaign_sponsor');
  const [usePhoto, setUsePhoto] = useState(true);
  const [placeholderPortraitId, setPlaceholderPortraitId] = useState<PlaceholderPortraitId>('portrait_warm');
  const [customPhotoDataUrl, setCustomPhotoDataUrl] = useState<string | undefined>(undefined);
  const [displayDuration, setDisplayDuration] = useState<SpotlightDuration>('30_days');
  const [consentChecked, setConsentChecked] = useState(false);
  const [supporterNote, setSupporterNote] = useState('');
  const [error, setError] = useState('');
  const [submittedEntry, setSubmittedEntry] = useState<SupporterEntry | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const meta = CAMPAIGN_CATEGORY_META[category];
  const parsedCustom = customAmount.trim() ? Number(customAmount) : null;
  const effectiveAmount = parsedCustom !== null ? parsedCustom : selectedAmount;

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Select an image file (JPG, PNG, or WebP) for local demo preview.');
      return;
    }
    if (file.size > 1_800_000) {
      setError('Please pick a smaller image (< 1.8 MB) for the local browser preview.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCustomPhotoDataUrl(reader.result);
        setUsePhoto(true);
        setError('');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (effectiveKind === 'money') {
      if (!Number.isFinite(effectiveAmount) || effectiveAmount < 50 || effectiveAmount > 100000) {
        setError('Enter a demo amount between ₹50 and ₹1,00,000 (no real payment is collected).');
        return;
      }
    }
    if (effectiveKind === 'items') {
      if (!Number.isFinite(unitCount) || unitCount < 1 || unitCount > 200) {
        setError('Enter a quantity between 1 and 200.');
        return;
      }
    }
    if (recognitionMode !== 'private' && displayName.trim().length < 2) {
      setError('Enter a display name, or choose "Donate privately".');
      return;
    }
    if (recognitionMode === 'featured_spotlight' && !consentChecked) {
      setError('Please check the consent box to confirm where and how long your preview may appear.');
      return;
    }

    const isPrivate = recognitionMode === 'private';
    const isFeatured = recognitionMode === 'featured_spotlight';
    const nowIso = new Date().toISOString();

    const entry: SupporterEntry = {
      id: `sup-user-${Date.now()}`,
      city: selectedCity,
      campaignId: pkg ? pkg.id : campaign!.id,
      campaignTitle: title,
      category,
      supportKind: effectiveKind,
      recognitionMode,
      displayName: isPrivate ? 'Anonymous supporter' : displayName.trim(),
      isAnonymous: isPrivate,
      showAmount: effectiveKind === 'money' && !isPrivate && showAmount,
      amountInr: effectiveKind === 'money' ? Math.round(effectiveAmount) : undefined,
      itemCount: effectiveKind === 'items' ? Math.round(unitCount) : undefined,
      itemSummary:
        effectiveKind === 'items'
          ? `${unitCount} ${unitCount === 1 ? 'bundle/kit' : 'bundles/kits'} (${dropoffArea.split('—')[0].trim()})`
          : undefined,
      spotlightTag: isFeatured && spotlightTag ? spotlightTag : undefined,
      usePhoto: isFeatured && usePhoto,
      placeholderPortraitId: isFeatured ? placeholderPortraitId : undefined,
      customPhotoDataUrl: isFeatured && usePhoto ? customPhotoDataUrl : undefined,
      displayDuration: isFeatured ? displayDuration : undefined,
      consentConfirmedAt: isFeatured ? nowIso : undefined,
      note: !isPrivate && supporterNote.trim() ? supporterNote.trim() : itemNote.trim() || undefined,
      isUserPreview: true,
      createdAt: nowIso,
      isDemo: true,
    };

    onRecordPreview(entry);
    setSubmittedEntry(entry);
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="support-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-dialog support-modal">
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className="support-modal-art" style={{ background: meta.bg }}>
              <CampaignArtwork category={category} size={44} />
            </div>
            <div>
              <span className="support-kind-pill" style={{ background: meta.bg, color: meta.text, borderColor: meta.border }}>
                {isPackage ? 'Sponsor a package (demo)' : SUPPORT_KIND_LABEL[effectiveKind]}
              </span>
              <h2 id="support-modal-title" style={{ marginTop: 4 }}>{title}</h2>
            </div>
          </div>
          <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Close campaign preview">
            <IconClose size={18} />
          </button>
        </div>

        {rawKind === 'food' && !submittedEntry && (
          <div className="support-mode-toggle" role="tablist" aria-label="Choose how to support food relief">
            <button
              type="button"
              role="tab"
              aria-selected={foodSubMode === 'donate_food'}
              className={`support-mode-btn ${foodSubMode === 'donate_food' ? 'is-active' : ''}`}
              onClick={() => setFoodSubMode('donate_food')}
            >
              Post surplus food
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={foodSubMode === 'sponsor_meal'}
              className={`support-mode-btn ${foodSubMode === 'sponsor_meal' ? 'is-active' : ''}`}
              onClick={() => setFoodSubMode('sponsor_meal')}
            >
              Sponsor meal batch (demo)
            </button>
          </div>
        )}

        {submittedEntry ? (
          <div className="support-confirm-box" role="status">
            <div className="support-confirm-icon"><IconCheckCircle size={28} /></div>
            <h3>Demo support preview recorded</h3>
            <p className="support-no-pay-banner">
              <strong>No payment was collected.</strong> This SAATH prototype does not request
              card, UPI, or bank details, does not issue tax receipts, and does not create real charges.
            </p>
            <div className="support-confirm-summary">
              <div><span>Campaign</span><strong>{submittedEntry.campaignTitle}</strong></div>
              <div><span>City</span><strong>{cityConfig.label} (demo)</strong></div>
              {submittedEntry.supportKind === 'money' && (
                <div><span>Demo amount</span><strong>₹{submittedEntry.amountInr?.toLocaleString('en-IN')} (preview)</strong></div>
              )}
              {submittedEntry.itemSummary && (
                <div><span>Item pledge</span><strong>{submittedEntry.itemSummary}</strong></div>
              )}
              <div>
                <span>Recognition choice</span>
                <strong>
                  {submittedEntry.recognitionMode === 'private'
                    ? 'Private / anonymous (nothing displayed)'
                    : submittedEntry.recognitionMode === 'display_name'
                    ? `Display name only: ${submittedEntry.displayName}${submittedEntry.showAmount ? ' (amount shown)' : ' (amount hidden)'}`
                    : `Featured spotlight: ${submittedEntry.displayName}${submittedEntry.showAmount ? ' (amount shown)' : ' (amount hidden)'}`}
                </strong>
              </div>
              {submittedEntry.recognitionMode === 'featured_spotlight' && (
                <>
                  <div>
                    <span>Where &amp; how long</span>
                    <strong>Secondary Featured Recognition page · {SPOTLIGHT_DURATION_LABEL[submittedEntry.displayDuration ?? '30_days']}</strong>
                  </div>
                  <div>
                    <span>Photo choice</span>
                    <strong>{submittedEntry.usePhoto ? (submittedEntry.customPhotoDataUrl ? 'Local preview image' : 'Fictional placeholder art') : 'No photo'}</strong>
                  </div>
                </>
              )}
            </div>
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)', lineHeight: 1.5 }}>
              {submittedEntry.recognitionMode === 'private'
                ? 'Because you donated privately, no name, photo, or amount appears anywhere on the site.'
                : 'Your preview only appears on the secondary page (Donate → Sponsor a campaign → Optional featured recognition). You can click "Remove from preview" there anytime.'}
            </p>
            <div className="modal-footer" style={{ justifyContent: 'center', flexWrap: 'wrap' }}>
              {submittedEntry.recognitionMode !== 'private' && (
                <button
                  type="button"
                  id="goto-recognition-after-submit"
                  className="btn btn--secondary"
                  onClick={() => {
                    onClose();
                    onNavigate({ name: 'featured-recognition' });
                  }}
                >
                  Open Featured Recognition <IconArrowRight size={14} />
                </button>
              )}
              <button type="button" className="btn btn--primary" onClick={onClose}>
                Done
              </button>
            </div>
          </div>
        ) : effectiveKind === 'food' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-secondary)', lineHeight: 1.6 }}>
              Coordinate safe bulk surplus food from canteens, cafés, restaurants, or events using
              our working listing workflow—or switch tabs above to preview sponsoring a shared meal batch.
            </p>
            <div className="support-checklist">
              {(campaign?.contents ?? []).map((item) => (
                <div key={item} className="support-check-row">
                  <IconCheckCircle size={15} />
                  <span>{item}</span>
                </div>
              ))}
            </div>
            <div className="safety-inline-note">
              <IconShield size={16} />
              <span>SAATH does not inspect, certify, or guarantee food safety. Donors remain responsible for local rules.</span>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn--secondary" onClick={onClose}>Cancel</button>
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => {
                  onClose();
                  onNavigate({ name: 'donate' });
                }}
              >
                Open surplus food form <IconArrowRight size={15} />
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="support-form">
            {pkg && (
              <div className="support-checklist">
                <strong style={{ fontSize: 'var(--text-xs)', color: 'var(--navy-900)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  What one package includes ({pkg.unitLabel})
                </strong>
                {pkg.includes.map((inc) => (
                  <div key={inc} className="support-check-row">
                    <IconCheckCircle size={14} />
                    <span>{inc}</span>
                  </div>
                ))}
              </div>
            )}

            {effectiveKind === 'money' ? (
              <div className="field">
                <span className="field-label">
                  Suggested demo amounts (no real payment)
                  <span className="field-hint">INR · illustrative only</span>
                </span>
                <div className="amount-chip-grid">
                  {presets.map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      className={`amount-chip ${customAmount.trim() === '' && selectedAmount === amt ? 'is-active' : ''}`}
                      onClick={() => {
                        setSelectedAmount(amt);
                        setCustomAmount('');
                        setError('');
                      }}
                    >
                      ₹{amt.toLocaleString('en-IN')}
                      {pkg && amt > pkg.demoCostInr ? ` (${Math.round(amt / pkg.demoCostInr)} kits)` : ''}
                    </button>
                  ))}
                </div>
                <label htmlFor="support-custom-amount" className="field-hint" style={{ marginTop: 6 }}>
                  Or enter a custom demo amount (₹50 – ₹1,00,000)
                </label>
                <input
                  id="support-custom-amount"
                  type="number"
                  min={50}
                  max={100000}
                  className="field-input"
                  placeholder="e.g., 750"
                  value={customAmount}
                  onChange={(e) => {
                    setCustomAmount(e.target.value);
                    setError('');
                  }}
                />
                <div className="support-no-pay-note">
                  Demo preview only — no card numbers, UPI IDs, bank details, or real money are collected. No tax receipt is issued.
                </div>
              </div>
            ) : (
              <>
                <div className="field-row">
                  <div className="field">
                    <label htmlFor="support-qty" className="field-label">Quantity / kits *</label>
                    <input
                      id="support-qty"
                      type="number"
                      min={1}
                      max={200}
                      className="field-input"
                      value={unitCount}
                      onChange={(e) => setUnitCount(Number(e.target.value))}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="support-area" className="field-label">Drop-off / area ({cityConfig.label})</label>
                    <select
                      id="support-area"
                      className="field-select"
                      value={dropoffArea}
                      onChange={(e) => setDropoffArea(e.target.value)}
                    >
                      {cityConfig.areas.map((a) => (
                        <option key={a.label} value={a.label}>{a.label}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="support-checklist" style={{ background: 'var(--bg-tint-navy)' }}>
                  <strong style={{ fontSize: 'var(--text-xs)', color: 'var(--navy-900)' }}>
                    How item coordination works (demo)
                  </strong>
                  <span style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)', lineHeight: 1.48 }}>
                    {(campaign?.coordinationSteps ?? ['Sort clean, usable items clearly and confirm drop-off timing at a verified hub in a real launch.'])[0]}
                  </span>
                </div>
                <div className="field">
                  <label htmlFor="support-item-note" className="field-label">
                    Item condition / contents note <span className="field-hint">Optional</span>
                  </label>
                  <input
                    id="support-item-note"
                    type="text"
                    className="field-input"
                    placeholder="e.g., Clean sorted cotton layers or sealed dry pantry items."
                    value={itemNote}
                    onChange={(e) => setItemNote(e.target.value)}
                  />
                </div>
              </>
            )}

            {/* 3-Choice Privacy & Optional Featured Recognition */}
            <fieldset className="recognition-fieldset">
              <legend>Optional public thank-you &amp; privacy</legend>
              <label className="recognition-option">
                <input
                  type="radio"
                  name="recognitionMode"
                  checked={recognitionMode === 'private'}
                  onChange={() => {
                    setRecognitionMode('private');
                    setShowAmount(false);
                    setConsentChecked(false);
                  }}
                />
                <span>
                  <strong>Donate privately (default)</strong> — never shows your name, photo, or amount.
                </span>
              </label>

              <label className="recognition-option">
                <input
                  type="radio"
                  name="recognitionMode"
                  checked={recognitionMode === 'display_name'}
                  onChange={() => {
                    setRecognitionMode('display_name');
                    setConsentChecked(false);
                  }}
                />
                <span>
                  <strong>Show my display name</strong> — listed only on the secondary Featured Recognition page.
                </span>
              </label>

              <label className="recognition-option">
                <input
                  type="radio"
                  name="recognitionMode"
                  checked={recognitionMode === 'featured_spotlight'}
                  onChange={() => setRecognitionMode('featured_spotlight')}
                />
                <span>
                  <strong>Request a featured supporter spotlight with a photo</strong> — optional thank-you card (never implies higher value than anonymous or smaller donors).
                </span>
              </label>

              {recognitionMode !== 'private' && (
                <div className="recognition-details">
                  <div className="field">
                    <label htmlFor="support-display-name" className="field-label">Public display name *</label>
                    <input
                      id="support-display-name"
                      type="text"
                      maxLength={40}
                      className="field-input"
                      placeholder="e.g., Ananya S. or Eco Club"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                    />
                  </div>

                  {effectiveKind === 'money' && (
                    <label className="recognition-subcheck">
                      <input
                        type="checkbox"
                        checked={showAmount}
                        onChange={(e) => setShowAmount(e.target.checked)}
                      />
                      <span>Also show the demo amount (optional — hidden by default)</span>
                    </label>
                  )}

                  {recognitionMode === 'featured_spotlight' && (
                    <div className="spotlight-config-box">
                      <div className="field">
                        <label htmlFor="support-spotlight-tag" className="field-label">
                          Optional label <span className="field-hint">Equal respect — not a ranking</span>
                        </label>
                        <select
                          id="support-spotlight-tag"
                          className="field-select"
                          value={spotlightTag}
                          onChange={(e) => setSpotlightTag(e.target.value as SpotlightTag | '')}
                        >
                          <option value="campaign_sponsor">{SPOTLIGHT_TAG_LABEL.campaign_sponsor}</option>
                          <option value="impact_partner">{SPOTLIGHT_TAG_LABEL.impact_partner}</option>
                          <option value="">Plain thank-you spotlight</option>
                        </select>
                      </div>

                      <div className="field">
                        <label className="recognition-subcheck">
                          <input
                            type="checkbox"
                            checked={usePhoto}
                            onChange={(e) => setUsePhoto(e.target.checked)}
                          />
                          <span>Include an optional photo / placeholder illustration</span>
                        </label>
                      </div>

                      {usePhoto && (
                        <>
                          <div className="portrait-picker-grid">
                            {PLACEHOLDER_PORTRAIT_OPTIONS.map((opt) => (
                              <button
                                key={opt.id}
                                type="button"
                                className={`portrait-pick-btn ${!customPhotoDataUrl && placeholderPortraitId === opt.id ? 'is-active' : ''}`}
                                onClick={() => {
                                  setCustomPhotoDataUrl(undefined);
                                  setPlaceholderPortraitId(opt.id);
                                }}
                                aria-label={opt.label}
                              >
                                <PlaceholderPortrait portraitId={opt.id} size={48} label={opt.label} />
                                <span>{opt.label.split(' ')[0]}</span>
                              </button>
                            ))}
                          </div>
                          <div className="field">
                            <label htmlFor="support-photo-upload" className="field-hint">
                              Or preview your own local photo (stays only in this browser — never uploaded)
                            </label>
                            <input
                              id="support-photo-upload"
                              type="file"
                              accept="image/*"
                              className="field-input"
                              style={{ padding: 6, fontSize: 'var(--text-xs)' }}
                              onChange={handlePhotoUpload}
                            />
                          </div>
                        </>
                      )}

                      <div className="field">
                        <label htmlFor="support-duration" className="field-label">Display duration</label>
                        <select
                          id="support-duration"
                          className="field-select"
                          value={displayDuration}
                          onChange={(e) => setDisplayDuration(e.target.value as SpotlightDuration)}
                        >
                          <option value="30_days">{SPOTLIGHT_DURATION_LABEL['30_days']}</option>
                          <option value="90_days">{SPOTLIGHT_DURATION_LABEL['90_days']}</option>
                          <option value="until_removed">{SPOTLIGHT_DURATION_LABEL.until_removed}</option>
                        </select>
                      </div>

                      <div className="spotlight-disclosure">
                        <strong>Where, how long &amp; how to remove:</strong>
                        <ul>
                          <li><strong>Where:</strong> Secondary page only (<em>Donate → Sponsor a campaign → Optional featured recognition</em>) — never on the homepage or campaign gallery.</li>
                          <li><strong>Duration:</strong> {SPOTLIGHT_DURATION_LABEL[displayDuration]}.</li>
                          <li><strong>Removal:</strong> Click <em>Remove from preview</em> on the recognition page or <em>Reset demo</em> in the header anytime.</li>
                        </ul>
                      </div>

                      <label className="recognition-subcheck" style={{ alignItems: 'flex-start' }}>
                        <input
                          id="spotlight-consent-check"
                          type="checkbox"
                          checked={consentChecked}
                          onChange={(e) => setConsentChecked(e.target.checked)}
                          style={{ marginTop: 2 }}
                        />
                        <span>
                          <strong>Explicit consent required:</strong> I consent to display my chosen display name and optional placeholder/photo on the secondary Featured Recognition page for the duration above.
                        </span>
                      </label>
                    </div>
                  )}

                  <div className="field">
                    <label htmlFor="support-note" className="field-label">
                      Short note <span className="field-hint">Optional</span>
                    </label>
                    <input
                      id="support-note"
                      type="text"
                      maxLength={90}
                      className="field-input"
                      placeholder="e.g., Glad to stand with local volunteers."
                      value={supporterNote}
                      onChange={(e) => setSupporterNote(e.target.value)}
                    />
                  </div>
                </div>
              )}
            </fieldset>

            {error && <p className="field-error" role="alert">{error}</p>}

            <div className="modal-footer">
              <button type="button" className="btn btn--secondary" onClick={onClose}>Cancel</button>
              <button type="submit" id="support-submit-btn" className="btn btn--coral">
                {effectiveKind === 'money'
                  ? `Preview ₹${Number.isFinite(effectiveAmount) ? Math.round(effectiveAmount).toLocaleString('en-IN') : '—'} demo donation`
                  : 'Preview item pledge (demo)'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
