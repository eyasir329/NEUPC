'use client';

import { useState } from 'react';
import { Check, Copy, Mail, Phone, UserCheck, Users } from 'lucide-react';
import { GlassCard, WidgetHeader, WidgetEmpty } from './WidgetKit';

function getInitials(name) {
  if (!name) return '?';
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
}

const ACCENT_TONES = [
  {
    border: 'border-violet-500/30',
    bg: 'bg-violet-500/15',
    text: 'text-violet-300',
  },
  { border: 'border-sky-500/30', bg: 'bg-sky-500/15', text: 'text-sky-300' },
  {
    border: 'border-emerald-500/30',
    bg: 'bg-emerald-500/15',
    text: 'text-emerald-300',
  },
  {
    border: 'border-amber-500/30',
    bg: 'bg-amber-500/15',
    text: 'text-amber-300',
  },
];

function toneFor(reference) {
  const seed = `${reference?.name ?? ''}${reference?.email ?? ''}`;
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  }
  return ACCENT_TONES[Math.abs(hash) % ACCENT_TONES.length];
}

function ReferenceCard({ reference, onCopy, copiedKey }) {
  const tone = toneFor(reference);
  const initials = getInitials(reference.name);
  const phone = reference.phone?.trim();
  const email = reference.email?.trim();
  const hasPhone = Boolean(phone);

  return (
    <article className="overflow-hidden rounded-xl border border-white/[0.06] bg-white/[0.02] transition-colors hover:border-white/[0.14] hover:bg-white/[0.04]">
      <header className="flex items-start gap-3 p-3.5">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${tone.border} ${tone.bg} font-mono text-[11px] font-bold ${tone.text}`}
          aria-hidden
        >
          {initials || '?'}
        </div>
        <div className="min-w-0 flex-1">
          <h4 className="text-sm leading-snug font-bold text-neutral-100">
            {reference.name}
          </h4>
          {reference.designation && (
            <p className="mt-0.5 text-xs leading-5 text-neutral-400">
              {reference.designation}
            </p>
          )}
          {reference.institution && (
            <p className="mt-1 inline-flex items-center gap-1 font-mono text-[11px] font-semibold tracking-wide text-neutral-600 uppercase">
              <UserCheck size={10} className="text-neutral-500" />
              {reference.institution}
            </p>
          )}
        </div>
      </header>

      {(email || hasPhone) && (
        <div className="space-y-1 border-t border-white/[0.06] bg-[#0c0d11]/40 p-3.5">
          {email && (
            <ContactRow
              icon={Mail}
              label="Email"
              value={email}
              href={`mailto:${email}`}
              copied={copiedKey === `email:${email}`}
              onCopy={() => onCopy(`email:${email}`, email)}
            />
          )}
          {hasPhone && (
            <ContactRow
              icon={Phone}
              label="Phone"
              value={phone}
              href={`tel:${phone}`}
              copied={copiedKey === `phone:${phone}`}
              onCopy={() => onCopy(`phone:${phone}`, phone)}
            />
          )}
        </div>
      )}
    </article>
  );
}

function ContactRow({ icon: Icon, label, value, href, copied, onCopy }) {
  return (
    <div className="group/contact flex items-center gap-2 rounded-md px-2 py-1.5 transition-colors hover:bg-white/[0.04]">
      <Icon size={12} className="shrink-0 text-neutral-500" />
      <a
        href={href}
        title={`${label}: ${value}`}
        className="min-w-0 flex-1 truncate font-mono text-[11px] text-neutral-300 transition-colors hover:text-[#B6F36B] focus-visible:ring-1 focus-visible:ring-[#B6F36B]/60 focus-visible:outline-none"
      >
        {value}
      </a>
      <button
        type="button"
        onClick={onCopy}
        aria-label={`Copy ${label.toLowerCase()}`}
        title={copied ? 'Copied' : `Copy ${label.toLowerCase()}`}
        className="rounded p-1 text-neutral-600 transition hover:bg-white/[0.06] hover:text-neutral-300 focus-visible:ring-1 focus-visible:ring-[#B6F36B]/60 focus-visible:outline-none"
      >
        {copied ? (
          <Check size={11} className="text-emerald-400" />
        ) : (
          <Copy size={11} />
        )}
      </button>
    </div>
  );
}

export function ReferencesSidebarWidget({ references }) {
  const list = references || [];
  const [copied, setCopied] = useState(null);

  const handleCopy = (key, value) => {
    if (typeof navigator === 'undefined' || !navigator.clipboard) return;
    navigator.clipboard.writeText(value).then(() => {
      setCopied(key);
      window.setTimeout(
        () => setCopied((current) => (current === key ? null : current)),
        1600
      );
    });
  };

  return (
    <GlassCard
      padding=""
      className="relative overflow-hidden border-white/[0.08] bg-[#0c0d11] p-5 text-left sm:p-6"
      id="references-sidebar-widget"
    >
      <div className="pointer-events-none absolute -right-16 -bottom-16 h-40 w-40 rounded-full bg-violet-500/[0.06] blur-3xl" />
      <div className="relative">
        <WidgetHeader
          icon={Users}
          title="References"
          right={
            <span className="font-mono text-[11px] tracking-wide text-neutral-600">
              CONTACTS
            </span>
          }
        />

        {list.length > 0 ? (
          <div className="space-y-3" id="sidebar-references-list">
            {list.map((ref) => (
              <ReferenceCard
                key={ref.id}
                reference={ref}
                copiedKey={copied}
                onCopy={handleCopy}
              />
            ))}
          </div>
        ) : (
          <WidgetEmpty
            icon={Users}
            title="No references added."
            hint="Add supervisors or mentors you have worked with."
          />
        )}
      </div>
    </GlassCard>
  );
}
