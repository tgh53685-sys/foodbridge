import React, { useEffect, useState } from 'react';
import type {
  AppPage,
  CityId,
  CommunityCampaign,
  SpotlightTag,
  SupporterEntry,
  SupportPackage,
} from '../types';
import { CAMPAIGN_CATEGORY_META, SPOTLIGHT_TAG_LABEL, SUPPORT_KIND_LABEL } from '../data/campaigns';
import { getCityConfig } from '../data/cities';
import { CampaignArtwork } from './CampaignArtwork';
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
  const [optInPublic, setOptInPublic] = useState(false); // strictly OFF by default
  const [displayName, setDisplayName] = useState('');
  const [showAmount, setShowAmount] = useState(false); // strictly OFF by default
  const [spotlightTag, setSpotlightTag] = useState<SpotlightTag | ''>('');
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
    if (optInPublic && displayName.trim().length < 2) {
      setError('Enter a display name, or keep your preview anonymous.');
      return;
    }

    const entry: SupporterEntry = {
      id: `sup-user-${Date.now()}`,
      city: selectedCity,
      campaignId: pkg ? pkg.id : campaign!.id,
      campaignTitle: title,
      supportKind: effectiveKind,
      displayName: optInPublic ? displayName.trim() : 'Anonymous supporter',
      isAnonymous: !optInPublic,
      showAmount: effectiveKind === 'money' && optInPublic && showAmount,
      amountInr: effectiveKind === 'money' ? Math.round(effectiveAmount) : undefined,
      itemSummary:
        effectiveKind === 'items'
          ? `${unitCount} ${unitCount === 1 ? 'bundle/kit' : 'bundles/kits'} (${dropoffArea.split('—')[0].trim()})`
          : undefined,
      spotlightTag: optInPublic && spotlightTag ? spotlightTag : undefined,
      note: optInPublic && supporterNote.trim() ? supporterNote.trim() : itemNote.trim() || undefined,
      isUserPreview: true,
      createdAt: new Date().toISOString(),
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
                <span>Public listing</span>
                <strong>
                  {submittedEntry.isAnonymous
                    ? 'Kept anonymous (private)'
                    : `${submittedEntry.displayName}${submittedEntry.showAmount ? ' (amount shown)' : ' (amount hidden)'}`}
                </strong>
              </div>
              {submittedEntry.spotlightTag && !submittedEntry.isAnonymous && (
                <div>
                  <span>Spotlight label</span>
                  <strong>{SPOTLIGHT_TAG_LABEL[submittedEntry.spotlightTag]}</strong>
                </div>
              )}
            </div>
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)' }}>
              {submittedEntry.isAnonymous
                ? 'Because you kept this anonymous, your name and amount stay hidden in Community Supporters.'
                : 'Your opted-in preview entry now appears in Community Supporters for this demo session.'}
            </p>
            <div className="modal-footer">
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

            {/* Privacy-First Optional Public Recognition (strictly OFF by default) */}
            <fieldset className="recognition-fieldset">
              <legend>Community Supporters recognition (optional)</legend>
              <label className="recognition-option">
                <input
                  type="radio"
                  name="recognitionMode"
                  checked={!optInPublic}
                  onChange={() => {
                    setOptInPublic(false);
                    setShowAmount(false);
                    setSpotlightTag('');
                  }}
                />
                <span>
                  <strong>Keep anonymous (default)</strong> — never shows your name or amount.
                </span>
              </label>
              <label className="recognition-option">
                <input
                  type="radio"
                  name="recognitionMode"
                  checked={optInPublic}
                  onChange={() => setOptInPublic(true)}
                />
                <span>
                  <strong>Opt in to be thanked publicly</strong> in Community Supporters (demo).
                </span>
              </label>

              {optInPublic && (
                <div className="recognition-details">
                  <div className="field">
                    <label htmlFor="support-display-name" className="field-label">Public display name *</label>
                    <input
                      id="support-display-name"
                      type="text"
                      maxLength={40}
                      className="field-input"
                      placeholder="e.g., Ananya S. or Campus Club"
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
                  <div className="field">
                    <label htmlFor="support-spotlight" className="field-label">
                      Optional spotlight label <span className="field-hint">Equal respect — never a ranking</span>
                    </label>
                    <select
                      id="support-spotlight"
                      className="field-select"
                      value={spotlightTag}
                      onChange={(e) => setSpotlightTag(e.target.value as SpotlightTag | '')}
                    >
                      <option value="">Standard thank-you entry</option>
                      <option value="campaign_sponsor">Campaign Sponsor (optional demo tag)</option>
                      <option value="impact_partner">Impact Partner (optional demo tag)</option>
                    </select>
                  </div>
                  <div className="field">
                    <label htmlFor="support-note" className="field-label">
                      Short note <span className="field-hint">Optional</span>
                    </label>
                    <input
                      id="support-note"
                      type="text"
                      maxLength={90}
                      className="field-input"
                      placeholder="e.g., Proud to support local volunteers."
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
