import React, { useEffect, useState } from 'react';
import type { NotificationItem } from '../types';
import { formatClockTime, formatRelativeTime } from '../utils/format';
import {
  IconActivity,
  IconAlert,
  IconCheckCircle,
  IconClose,
  IconKey,
} from './Icons';

interface NotificationDrawerProps {
  open: boolean;
  notifications: NotificationItem[];
  onClose: () => void;
  onMarkAllRead: () => void;
  onClearLog: () => void;
  onSelectDonation: (donationId: string) => void;
}

type LogFilter = 'all' | 'claims' | 'posts' | 'system';

export const NotificationDrawer: React.FC<NotificationDrawerProps> = ({
  open,
  notifications,
  onClose,
  onMarkAllRead,
  onClearLog,
  onSelectDonation,
}) => {
  const [filter, setFilter] = useState<LogFilter>('all');

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const filtered =
    filter === 'all'
      ? notifications
      : notifications.filter((n) => n.category === filter);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="notif-drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside className="notif-drawer">
        <div className="notif-drawer-header">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <span className="ops-live-tag">
                <span className="ops-live-dot" />
                Live Log · Demo
              </span>
              {unreadCount > 0 && (
                <span className="mono-badge">{unreadCount} unread</span>
              )}
            </div>
            <h2 id="notif-drawer-title">Notification log</h2>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close notification log"
          >
            <IconClose size={18} />
          </button>
        </div>

        <div className="notif-drawer-controls">
          <div className="chip-bar" role="group" aria-label="Filter notifications">
            {([
              ['all', 'All'],
              ['claims', 'Claims & OTP'],
              ['posts', 'New posts'],
              ['system', 'System'],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={`filter-chip ${filter === key ? 'is-active' : ''}`}
                onClick={() => setFilter(key)}
              >
                {label}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={onMarkAllRead}
              disabled={unreadCount === 0}
            >
              Mark all read
            </button>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={onClearLog}
              disabled={notifications.length === 0}
            >
              Clear log
            </button>
          </div>
        </div>

        <div className="notif-drawer-body" aria-live="polite">
          {filtered.length === 0 ? (
            <div className="notif-empty">
              <IconActivity size={24} />
              <p>No log entries in this filter yet.</p>
            </div>
          ) : (
            filtered.map((item) => {
              const IconComp =
                item.category === 'claims'
                  ? item.level === 'warning'
                    ? IconKey
                    : IconCheckCircle
                  : item.level === 'warning'
                  ? IconAlert
                  : IconActivity;

              const clickable = Boolean(item.donationId);
              const content = (
                <>
                  <span
                    className={`notif-icon notif-icon--${item.level}`}
                    aria-hidden="true"
                  >
                    <IconComp size={16} />
                  </span>
                  <div className="notif-body">
                    <div className="notif-top">
                      <span className="notif-title">
                        {!item.read && <span className="unread-dot" aria-label="Unread" />}
                        {item.title}
                      </span>
                      <span className="notif-time">
                        {formatClockTime(item.timestamp)}
                      </span>
                    </div>
                    <p className="notif-msg">{item.message}</p>
                    <span className="notif-meta">
                      {formatRelativeTime(item.timestamp)}
                      {clickable ? ' · View listing →' : ''}
                    </span>
                  </div>
                </>
              );

              return clickable ? (
                <button
                  key={item.id}
                  type="button"
                  className={`notif-item notif-item--clickable ${
                    item.read ? '' : 'notif-item--unread'
                  }`}
                  onClick={() => {
                    onSelectDonation(item.donationId!);
                    onClose();
                  }}
                >
                  {content}
                </button>
              ) : (
                <div
                  key={item.id}
                  className={`notif-item ${item.read ? '' : 'notif-item--unread'}`}
                >
                  {content}
                </div>
              );
            })
          )}
        </div>

        <div className="notif-drawer-footer">
          Simulated dispatch &amp; SMS alerts stored locally in your browser. No
          real messages are sent.
        </div>
      </aside>
    </div>
  );
};
