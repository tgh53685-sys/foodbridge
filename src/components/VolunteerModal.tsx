import React, { useEffect, useState } from 'react';
import type { CityId, VolunteerInterest, VolunteerOpportunity } from '../types';
import { getCityConfig } from '../data/cities';
import { IconCheckCircle, IconClose } from './Icons';

interface VolunteerModalProps {
  opportunity: VolunteerOpportunity | null;
  selectedCity: CityId;
  onClose: () => void;
  onSubmitInterest: (entry: VolunteerInterest) => void;
}

export const VolunteerModal: React.FC<VolunteerModalProps> = ({
  opportunity,
  selectedCity,
  onClose,
  onSubmitInterest,
}) => {
  const cityConfig = getCityConfig(selectedCity);
  const [name, setName] = useState('');
  const [availability, setAvailability] = useState('Weekends (morning)');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!opportunity) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [opportunity, onClose]);

  if (!opportunity) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (name.trim().length < 2) {
      setError('Enter your name or group name to save a demo preview.');
      return;
    }
    onSubmitInterest({
      id: `vol-${Date.now()}`,
      city: selectedCity,
      opportunityId: opportunity.id,
      opportunityTitle: opportunity.title,
      name: name.trim(),
      availability,
      note: note.trim() || undefined,
      createdAt: new Date().toISOString(),
    });
    setDone(true);
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="vol-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-dialog support-modal">
        <div className="modal-header">
          <div>
            <span className="badge badge--code">Volunteer demo · {cityConfig.label}</span>
            <h2 id="vol-modal-title" style={{ marginTop: 6 }}>{opportunity.title}</h2>
          </div>
          <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Close volunteer form">
            <IconClose size={18} />
          </button>
        </div>

        {done ? (
          <div className="support-confirm-box" role="status">
            <div className="support-confirm-icon"><IconCheckCircle size={28} /></div>
            <h3>Interest preview saved</h3>
            <p className="support-no-pay-banner">
              <strong>Demo mode:</strong> no email, SMS, or external volunteer signup was sent.
              Your sample interest is saved only in this browser session.
            </p>
            <div className="modal-footer">
              <button type="button" className="btn btn--primary" onClick={onClose}>Done</button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="support-form">
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-secondary)', margin: 0 }}>
              {opportunity.area} · {opportunity.schedule}
            </p>
            <div className="field">
              <label htmlFor="vol-name" className="field-label">Your name / student group *</label>
              <input
                id="vol-name"
                type="text"
                className="field-input"
                placeholder="e.g., Rohan or Eco Club"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="vol-availability" className="field-label">Preferred slot</label>
              <select
                id="vol-availability"
                className="field-select"
                value={availability}
                onChange={(e) => setAvailability(e.target.value)}
              >
                <option>Weekends (morning)</option>
                <option>Weekends (afternoon)</option>
                <option>Weekday evenings</option>
                <option>Flexible / ad-hoc drives</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="vol-note" className="field-label">Skills or note <span className="field-hint">Optional</span></label>
              <input
                id="vol-note"
                type="text"
                className="field-input"
                placeholder="e.g., Can help sort books or coordinate campus drives."
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>
            <div className="support-no-pay-note">
              Demo preview only — we do not ask for phone numbers, IDs, or send real messages.
            </div>
            {error && <p className="field-error" role="alert">{error}</p>}
            <div className="modal-footer">
              <button type="button" className="btn btn--secondary" onClick={onClose}>Cancel</button>
              <button type="submit" id="vol-submit-btn" className="btn btn--coral">Save volunteer preview</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
