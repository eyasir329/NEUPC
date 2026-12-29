/**
 * @file Member settings client component
 * @module MemberSettingsClient
 */

'use client';

import { useState, useTransition, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bell,
  Lock,
  User,
  Edit3,
  Save,
  Send,
  BadgeCheck,
  MailWarning,
  CheckCircle2,
  X,
  Loader2,
  AlertTriangle,
  Info,
  LogOut,
  Globe,
  KeyRound,
  Shield,
  Move,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Camera,
  Upload,
  Trash2,
} from 'lucide-react';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signOutAction } from '@/app/_lib/actions/actions';
import { updateMemberInfoAction } from '@/app/_lib/actions/member-profile-actions';
import {
  MEMBER_DEFAULT_PREFS,
  saveMemberNotificationPrefsAction,
  resendMemberVerificationAction,
} from '@/app/_lib/actions/member-settings-actions';
import {
  uploadAvatarAction,
  removeAvatarAction,
} from '@/app/_lib/actions/avatar-actions';
import {
  ActionButton,
  Avatar,
  GlassCard,
  SectionHeader,
  Pill,
  PageShell,
  TabBar,
  PageHeader,
} from '@/app/account/_components/ui';
import { Settings as SettingsIcon } from 'lucide-react';

// ─── Sidebar nav items ─────────────────────────────────────────────────────────
const SECTIONS = [
  { id: 'account', label: 'Account', icon: User },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'security', label: 'Security', icon: Lock },
  { id: 'danger', label: 'Danger zone', icon: AlertTriangle },
];

// ─── Account status meta (mirrors the users.account_status check constraint) ──
const STATUS_META = {
  active: {
    label: 'Active',
    tone: 'emerald',
    description: 'Full access to all member features.',
  },
  pending: {
    label: 'Pending approval',
    tone: 'amber',
    description: 'An executive is reviewing your membership.',
  },
  inActive: {
    label: 'Inactive',
    tone: 'gray',
    description:
      'Your membership is dormant. Contact an executive to restore it.',
  },
  suspended: {
    label: 'Suspended',
    tone: 'rose',
    description: 'Access is temporarily restricted.',
  },
  locked: {
    label: 'Locked',
    tone: 'rose',
    description: 'Your account is locked. Contact an admin.',
  },
  banned: {
    label: 'Banned',
    tone: 'rose',
    description: 'Access has been permanently revoked.',
  },
  rejected: {
    label: 'Rejected',
    tone: 'rose',
    description: 'Your membership application was not approved.',
  },
};

// ─── Toggle row ────────────────────────────────────────────────────────────────
function ToggleRow({ label, description, checked, onChange }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-white/[0.04] py-4 last:border-0">
      <div className="flex-1">
        <p className="text-[13px] font-medium text-white/80">{label}</p>
        {description && (
          <p className="text-[11.5px] text-white/30">{description}</p>
        )}
      </div>
      <button
        type="button"
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
          checked ? 'bg-indigo-500' : 'bg-white/[0.08]'
        }`}
      >
        <span
          className={`inline-block size-3.5 transform rounded-full bg-white transition-transform ${
            checked ? 'translate-x-5' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );
}

// ─── Avatar Crop Modal ────────────────────────────────────────────────────────
function AvatarCropModal({ src, onApply, onCancel }) {
  const canvasRef = useRef(null);
  const imgRef = useRef(null);
  const dragging = useRef(false);
  const lastPos = useRef({ x: 0, y: 0 });
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const SIZE = 280; // output square px

  // draw whenever offset/zoom changes
  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, SIZE, SIZE);

    const naturalMin = Math.min(img.naturalWidth, img.naturalHeight);
    const baseScale = SIZE / naturalMin;
    const scale = baseScale * zoom;
    const w = img.naturalWidth * scale;
    const h = img.naturalHeight * scale;
    const cx = SIZE / 2 + offset.x - w / 2;
    const cy = SIZE / 2 + offset.y - h / 2;

    // clip to circle
    ctx.save();
    ctx.beginPath();
    ctx.arc(SIZE / 2, SIZE / 2, SIZE / 2, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(img, cx, cy, w, h);
    ctx.restore();

    // ring
    ctx.beginPath();
    ctx.arc(SIZE / 2, SIZE / 2, SIZE / 2 - 1, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }, [offset, zoom]);

  useEffect(() => {
    draw();
  }, [draw]);

  // pointer events for drag
  function onPointerDown(e) {
    dragging.current = true;
    lastPos.current = { x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function onPointerMove(e) {
    if (!dragging.current) return;
    const dx = e.clientX - lastPos.current.x;
    const dy = e.clientY - lastPos.current.y;
    lastPos.current = { x: e.clientX, y: e.clientY };
    setOffset((o) => ({ x: o.x + dx, y: o.y + dy }));
  }
  function onPointerUp() {
    dragging.current = false;
  }

  function reset() {
    setOffset({ x: 0, y: 0 });
    setZoom(1);
  }

  function apply() {
    const canvas = canvasRef.current;
    canvas.toBlob((blob) => {
      onApply(new File([blob], 'avatar.png', { type: 'image/png' }));
    }, 'image/png');
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-md sm:items-center sm:p-4">
      <div className="w-full overflow-hidden rounded-t-3xl border border-white/[0.08] bg-[#0d0d0d] shadow-2xl sm:max-w-[360px] sm:rounded-2xl">
        {/* header */}
        <div className="flex items-center justify-between px-5 pt-5 pb-3">
          <div>
            <p className="text-[14px] font-semibold text-white/90">
              Crop &amp; position
            </p>
            <p className="mt-0.5 text-[11px] text-white/30">
              Drag to reposition · pinch or scroll to zoom
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="flex size-7 items-center justify-center rounded-full bg-white/[0.06] text-white/40 transition hover:bg-white/10 hover:text-white/70"
          >
            <X className="size-3.5" />
          </button>
        </div>

        {/* hidden img for drawing */}
        <img
          ref={imgRef}
          src={src}
          onLoad={draw}
          className="hidden"
          alt=""
          crossOrigin="anonymous"
        />

        {/* canvas — full width with dark surround */}
        <div className="relative mx-5 mb-4 flex justify-center">
          <div className="relative">
            <canvas
              ref={canvasRef}
              width={SIZE}
              height={SIZE}
              className="cursor-grab touch-none rounded-full ring-1 ring-white/10 active:cursor-grabbing"
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
            />
            {/* corner hint */}
            <span className="absolute -bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-1 text-[10px] text-white/20">
              <Move className="size-3" /> drag
            </span>
          </div>
        </div>

        {/* zoom */}
        <div className="mx-5 mt-7 mb-1 flex items-center gap-3">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.5, +(z - 0.1).toFixed(2)))}
            className="flex size-7 shrink-0 items-center justify-center rounded-full bg-white/[0.05] text-white/35 transition hover:bg-white/10 hover:text-white/70"
          >
            <ZoomOut className="size-3.5" />
          </button>
          <div className="relative h-1 flex-1 rounded-full bg-white/[0.08]">
            <div
              className="absolute top-0 left-0 h-1 rounded-full bg-indigo-500/70 transition-all"
              style={{ width: `${((zoom - 0.5) / 2.5) * 100}%` }}
            />
            <input
              type="range"
              min={0.5}
              max={3}
              step={0.01}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              className="absolute inset-0 h-1 w-full cursor-pointer opacity-0"
            />
          </div>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(3, +(z + 0.1).toFixed(2)))}
            className="flex size-7 shrink-0 items-center justify-center rounded-full bg-white/[0.05] text-white/35 transition hover:bg-white/10 hover:text-white/70"
          >
            <ZoomIn className="size-3.5" />
          </button>
        </div>
        <p className="mb-4 text-center text-[10px] text-white/20">
          {Math.round(zoom * 100)}%
        </p>

        {/* actions */}
        <div className="flex gap-2 border-t border-white/[0.06] px-5 py-4">
          <button
            type="button"
            onClick={reset}
            className="flex items-center gap-1.5 rounded-xl border border-white/[0.07] bg-white/[0.03] px-3.5 py-2.5 text-[12px] text-white/40 transition hover:bg-white/[0.06] hover:text-white/70"
          >
            <RotateCcw className="size-3.5" /> Reset
          </button>
          <button
            type="button"
            onClick={apply}
            className="flex-1 rounded-xl bg-indigo-600 px-3.5 py-2.5 text-[12px] font-semibold text-white transition hover:bg-indigo-500 active:bg-indigo-700"
          >
            Apply crop
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Avatar Uploader ──────────────────────────────────────────────────────────
function AvatarUploader({ user }) {
  const router = useRouter();
  const [uploading, setUploading] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [error, setError] = useState(null);
  const [cropSrc, setCropSrc] = useState(null); // data URL → show modal
  const [pendingRef, setPendingRef] = useState(null); // input element ref for reset
  const isImage = user.avatar_url?.startsWith('/api/image/');

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setPendingRef(e.target);
    const reader = new FileReader();
    reader.onload = (ev) => setCropSrc(ev.target.result);
    reader.readAsDataURL(file);
  }

  // "Relocate" — reload existing avatar into crop modal
  function handleRelocate() {
    setError(null);
    setCropSrc(user.avatar_url);
  }

  async function handleCropApply(file) {
    setCropSrc(null);
    if (pendingRef) {
      pendingRef.value = '';
      setPendingRef(null);
    }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.set('file', file);
      const result = await uploadAvatarAction(fd);
      if (result?.error) setError(result.error);
      else router.refresh();
    } catch {
      setError('Upload failed.');
    } finally {
      setUploading(false);
    }
  }

  function handleCropCancel() {
    setCropSrc(null);
    if (pendingRef) {
      pendingRef.value = '';
      setPendingRef(null);
    }
  }

  async function handleRemove() {
    setError(null);
    setRemoving(true);
    try {
      const result = await removeAvatarAction();
      if (result?.error) setError(result.error);
      else router.refresh();
    } catch {
      setError('Failed to remove.');
    } finally {
      setRemoving(false);
    }
  }

  return (
    <div className="space-y-4">
      {cropSrc && (
        <AvatarCropModal
          src={cropSrc}
          onApply={handleCropApply}
          onCancel={handleCropCancel}
        />
      )}

      <div className="flex flex-col items-center gap-6 sm:flex-row">
        <div className="relative shrink-0">
          <Avatar
            user={user}
            size="xl"
            src={isImage ? user.avatar_url : null}
            name={user.full_name}
          />
          <label className="absolute -right-1 -bottom-1 flex size-8 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-gray-900 text-white shadow-xl transition-transform hover:scale-110">
            {uploading ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Camera className="size-4" />
            )}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              disabled={uploading}
              onChange={handleFileChange}
            />
          </label>
        </div>

        <div className="flex-1 text-center sm:text-left">
          <p className="text-[14px] font-semibold text-white">Profile Photo</p>
          <p className="mb-4 text-[12px] text-gray-500">
            Square image recommended. JPEG, PNG, WebP or GIF. Max 5 MB.
          </p>
          <div className="flex flex-wrap justify-center gap-2 sm:justify-start">
            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-violet-500/30 bg-violet-500/10 px-4 py-2 text-[12px] font-bold text-violet-300 transition hover:bg-violet-500/20">
              {uploading ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Upload className="size-3.5" />
              )}
              {uploading ? 'Uploading...' : 'Upload new'}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                disabled={uploading}
                onChange={handleFileChange}
              />
            </label>
            {isImage && (
              <ActionButton icon={Move} onClick={handleRelocate} tone="ghost">
                Reposition
              </ActionButton>
            )}
            {isImage && (
              <ActionButton
                icon={Trash2}
                onClick={handleRemove}
                tone="danger"
                disabled={removing}
              >
                {removing ? 'Removing...' : 'Remove'}
              </ActionButton>
            )}
          </div>
          {error && (
            <p className="mt-3 flex items-center gap-1.5 text-[11px] text-rose-400">
              <AlertTriangle className="size-3.5" /> {error}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Edit personal info form ──────────────────────────────────────────────────
const inputCls =
  'w-full rounded-xl border border-white/10 bg-zinc-950/45 px-3 py-2.5 text-sm text-zinc-100 placeholder-zinc-700 shadow-inner outline-none transition focus:border-violet-500/50 focus:bg-zinc-950/70';

function EditMemberInfoForm({ user, onCancel, onSaved }) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    setError('');
    const fd = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = await updateMemberInfoAction(fd);
      if (result?.error) setError(result.error);
      else onSaved();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="mt-5 grid gap-4 sm:grid-cols-2">
      <div>
        <label className="mb-2 block text-[10px] font-black tracking-wider text-zinc-500 uppercase">
          Full Name
        </label>
        <input
          className={inputCls}
          name="full_name"
          defaultValue={user.full_name ?? ''}
          required
        />
      </div>
      <div>
        <label className="mb-2 block text-[10px] font-black tracking-wider text-zinc-500 uppercase">
          Phone
        </label>
        <input
          className={inputCls}
          name="phone"
          defaultValue={user.phone ?? ''}
          placeholder="+880 1xxx xxxxxx"
        />
      </div>
      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-500/20 bg-rose-500/5 px-3 py-2.5 text-xs font-bold text-rose-300 sm:col-span-2">
          <X className="size-4 shrink-0" /> {error}
        </div>
      )}
      <div className="mt-2 flex gap-2 sm:col-span-2">
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex items-center gap-1.5 rounded-lg border border-violet-500/30 bg-violet-500/10 px-4 py-2 text-xs font-semibold text-violet-300 transition-all hover:bg-violet-500/20 disabled:opacity-50"
        >
          {isPending ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : (
            <Save className="size-3.5" />
          )}
          {isPending ? 'Saving…' : 'Save Details'}
        </button>
        <ActionButton tone="ghost" icon={X} onClick={onCancel}>
          Cancel
        </ActionButton>
      </div>
    </form>
  );
}

// ─── Email verification notice ────────────────────────────────────────────────
function VerifyEmailNotice({ email }) {
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState(null); // {ok, message}

  function handleResend() {
    setResult(null);
    startTransition(async () => {
      const res = await resendMemberVerificationAction();
      if (res?.error) setResult({ ok: false, message: res.error });
      else
        setResult({
          ok: true,
          message: `Verification link sent to ${res.email || email}. Check your inbox.`,
        });
    });
  }

  return (
    <div className="mt-4 rounded-xl border border-amber-500/20 bg-amber-500/[0.07] p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <MailWarning className="mt-0.5 size-4.5 shrink-0 text-amber-400" />
          <div>
            <p className="text-[13px] font-bold text-amber-300">
              Email not verified
            </p>
            <p className="text-[11.5px] leading-relaxed text-amber-400/70">
              Verify your address so you can receive club notices and account
              recovery emails.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleResend}
          disabled={isPending}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3.5 py-2 text-[12px] font-semibold text-amber-200 transition hover:bg-amber-500/20 disabled:opacity-50"
        >
          {isPending ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : (
            <Send className="size-3.5" />
          )}
          {isPending ? 'Sending…' : 'Resend link'}
        </button>
      </div>
      {result && (
        <p
          className={`mt-3 flex items-center gap-1.5 text-[11px] font-semibold ${
            result.ok ? 'text-emerald-300' : 'text-rose-300'
          }`}
        >
          {result.ok ? (
            <CheckCircle2 className="size-3.5" />
          ) : (
            <AlertTriangle className="size-3.5" />
          )}
          {result.message}
        </p>
      )}
    </div>
  );
}

// ─── Section: Account ─────────────────────────────────────────────────────────
function AccountSection({ user }) {
  const [editing, setEditing] = useState(false);
  const verified = Boolean(user.email_verified);

  const fields = [
    { label: 'Full Name', value: user.full_name || '—' },
    {
      label: 'Email Address',
      value: user.email,
      badge: (
        <Pill
          tone={verified ? 'emerald' : 'rose'}
          className="text-[9px] font-black tracking-wider uppercase"
        >
          {verified ? 'verified' : 'unverified'}
        </Pill>
      ),
    },
    { label: 'Phone Number', value: user.phone || '—' },
    {
      label: 'Account Role',
      value: 'Club Member',
      badge: (
        <Pill
          tone="violet"
          className="text-[9px] font-black tracking-wider uppercase"
        >
          Member
        </Pill>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <GlassCard padding="p-0">
        <div className="border-b border-white/[0.06] px-5 py-4">
          <SectionHeader
            icon={Camera}
            title="Profile Photo"
            subtitle="Shown across the dashboard and the public committee page"
            accent="violet"
          />
        </div>
        <div className="p-5">
          <AvatarUploader user={user} />
        </div>
      </GlassCard>

      <GlassCard padding="p-0">
        <div className="border-b border-white/[0.06] px-5 py-4">
          <SectionHeader
            icon={User}
            title="Personal Details"
            subtitle="Your name and contact number"
            accent="blue"
            action={
              !editing && (
                <ActionButton
                  tone="ghost"
                  icon={Edit3}
                  onClick={() => setEditing(true)}
                >
                  Edit
                </ActionButton>
              )
            }
          />
        </div>
        <div className="p-5">
          <div className="flex flex-col divide-y divide-white/5">
            {fields.map((f) => (
              <div
                key={f.label}
                className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
              >
                <span className="text-xs font-semibold text-zinc-500">
                  {f.label}
                </span>
                <div className="flex items-center gap-2 text-xs font-bold text-zinc-200">
                  {f.value}
                  {f.badge}
                </div>
              </div>
            ))}
          </div>

          {!verified && <VerifyEmailNotice email={user.email} />}

          <AnimatePresence>
            {editing && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <EditMemberInfoForm
                  user={user}
                  onCancel={() => setEditing(false)}
                  onSaved={() => setEditing(false)}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </GlassCard>
    </div>
  );
}

// ─── Section: Notifications ───────────────────────────────────────────────────
function NotificationsSection({ user }) {
  const [prefs, setPrefs] = useState({
    ...MEMBER_DEFAULT_PREFS,
    ...(user.notification_prefs || {}),
  });
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  function togglePref(key, val) {
    setError('');
    const next = { ...prefs, [key]: val };
    setPrefs(next);
    saveMemberNotificationPrefsAction(next).then((res) => {
      if (res?.error) {
        setError(res.error);
        // Roll back only this key, so a concurrent toggle isn't undone.
        setPrefs((cur) => ({ ...cur, [key]: prefs[key] }));
        return;
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    });
  }

  return (
    <div className="space-y-6">
      <GlassCard padding="p-0">
        <div className="border-b border-white/[0.06] px-5 py-4">
          <SectionHeader
            icon={Bell}
            title="Notification Preferences"
            subtitle="Choose which updates you want to receive via email"
            accent="blue"
            action={
              <span className="text-[10px] font-black tracking-wider text-white/25 uppercase">
                Synced to account
              </span>
            }
          />
        </div>

        {(saved || error) && (
          <div className="px-5 pt-4">
            {saved && (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/5 px-3 py-2 text-[11.5px] font-bold text-emerald-300">
                <CheckCircle2 className="size-4" /> Preferences saved to your
                account.
              </div>
            )}
            {error && (
              <div className="flex items-center gap-2 rounded-xl border border-rose-500/20 bg-rose-500/5 px-3 py-2 text-[11.5px] font-bold text-rose-300">
                <AlertTriangle className="size-4" /> {error}
              </div>
            )}
          </div>
        )}

        <div className="px-5 pb-2">
          <ToggleRow
            label="Event reminders"
            description="Notify before registered events start"
            checked={prefs.eventReminders}
            onChange={(v) => togglePref('eventReminders', v)}
          />
          <ToggleRow
            label="New notices"
            description="Important club announcements"
            checked={prefs.notices}
            onChange={(v) => togglePref('notices', v)}
          />
          <ToggleRow
            label="Achievement updates"
            description="When you earn new badges or milestones"
            checked={prefs.achievements}
            onChange={(v) => togglePref('achievements', v)}
          />
          <ToggleRow
            label="Discussion replies"
            description="When someone replies to your threads"
            checked={prefs.discussionReplies}
            onChange={(v) => togglePref('discussionReplies', v)}
          />
          <ToggleRow
            label="Weekly digest"
            description="A summary of your activity every Monday"
            checked={prefs.weeklyDigest}
            onChange={(v) => togglePref('weeklyDigest', v)}
          />
        </div>
        <div className="flex items-start gap-2 border-t border-white/[0.04] bg-white/[0.01] px-5 py-4">
          <Info className="mt-0.5 size-3.5 shrink-0 text-gray-500" />
          <p className="text-[11px] leading-relaxed text-gray-500">
            These preferences are synced to your account and apply on every
            device. Email delivery is managed at the club level.
          </p>
        </div>
      </GlassCard>
    </div>
  );
}

// ─── Section: Security ────────────────────────────────────────────────────────
function SecuritySection({ user }) {
  const status = STATUS_META[user.account_status];

  return (
    <div className="space-y-6">
      <GlassCard padding="p-0">
        <div className="border-b border-white/[0.06] px-5 py-4">
          <SectionHeader
            icon={Shield}
            title="Account Security"
            subtitle="Manage your authentication methods and access"
            accent="indigo"
          />
        </div>
        <div className="space-y-4 p-5">
          {status && (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
              <div className="flex items-center gap-4">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04] text-emerald-400">
                  <BadgeCheck className="size-5" />
                </div>
                <div>
                  <p className="text-[14px] font-medium text-white">
                    Account Status
                  </p>
                  <p className="text-[12px] text-gray-500">
                    {status.description}
                  </p>
                  {user.status_reason && (
                    <p className="mt-0.5 text-[11.5px] text-gray-600">
                      Reason: {user.status_reason}
                    </p>
                  )}
                </div>
              </div>
              <Pill tone={status.tone}>{status.label}</Pill>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
            <div className="flex items-center gap-4">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04] text-indigo-400">
                <KeyRound className="size-5" />
              </div>
              <div>
                <p className="text-[14px] font-medium text-white">
                  Authentication Method
                </p>
                <p className="text-[12px] text-gray-500">
                  {user.provider
                    ? `Managed by ${user.provider.charAt(0).toUpperCase() + user.provider.slice(1)} OAuth`
                    : 'Email & password authentication'}
                </p>
              </div>
            </div>
            {user.provider && (
              <Pill tone="blue" icon={Globe}>
                OAuth Enabled
              </Pill>
            )}
          </div>

          {user.suspension_expires_at && (
            <div className="flex items-start gap-4 rounded-xl border border-rose-500/20 bg-rose-500/10 p-4">
              <AlertTriangle className="mt-0.5 size-5 shrink-0 text-rose-400" />
              <div>
                <p className="text-[14px] font-bold text-rose-400">
                  Account Restricted
                </p>
                <p className="text-[12px] text-rose-400/70">
                  Temporary suspension active until{' '}
                  {new Date(user.suspension_expires_at).toLocaleDateString()}
                </p>
              </div>
            </div>
          )}
        </div>
      </GlassCard>
    </div>
  );
}

// ─── Section: Danger zone ─────────────────────────────────────────────────────
function DangerSection() {
  return (
    <div className="space-y-6">
      <GlassCard
        padding="p-0"
        className="border-rose-500/20 bg-rose-500/[0.02]"
      >
        <div className="border-b border-rose-500/10 px-5 py-4">
          <SectionHeader
            icon={AlertTriangle}
            title="Danger Zone"
            subtitle="Irreversible or highly sensitive account actions"
            accent="rose"
          />
        </div>
        <div className="space-y-4 p-5">
          <div className="flex flex-col gap-4 rounded-xl border border-white/[0.04] bg-white/[0.01] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[14px] font-semibold text-white">Sign Out</p>
              <p className="text-[12px] text-gray-500">
                End your current session on this device
              </p>
            </div>
            <form action={signOutAction}>
              <button
                type="submit"
                className="flex items-center gap-2 rounded-xl border border-white/[0.1] bg-white/[0.05] px-4 py-2 text-[12.5px] font-semibold text-white transition hover:bg-white/[0.1]"
              >
                <LogOut className="size-4" /> Sign out
              </button>
            </form>
          </div>

          <div className="flex flex-col gap-4 rounded-xl border border-rose-500/20 bg-rose-500/10 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[14px] font-bold text-rose-400">
                Delete Account
              </p>
              <p className="text-[12px] text-rose-400/70">
                Your contest history and discussions form part of the club
                record, so deletion is handled by an admin. Contact us and we
                will process your request.
              </p>
            </div>
            <Link
              href="/contact"
              className="flex shrink-0 items-center gap-2 rounded-xl bg-rose-500 px-4 py-2 text-[12.5px] font-bold text-white shadow-lg shadow-rose-500/20 transition hover:bg-rose-600"
            >
              <Trash2 className="size-4" /> Request deletion
            </Link>
          </div>
        </div>
      </GlassCard>
    </div>
  );
}

export default function MemberSettingsClient({ user }) {
  const [active, setActive] = useState(() => {
    if (typeof window !== 'undefined') {
      const p = new URLSearchParams(window.location.search).get('tab');
      if (p && SECTIONS.some((t) => t.id === p)) return p;
    }
    return 'account';
  });

  const handleTabChange = useCallback((tabId) => {
    setActive(tabId);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('tab', tabId);
      window.history.replaceState(null, '', url.toString());
    }
  }, []);

  const content = {
    account: <AccountSection user={user} />,
    notifications: <NotificationsSection user={user} />,
    security: <SecuritySection user={user} />,
    danger: <DangerSection />,
  };

  const uiTabs = SECTIONS.map((s) => ({
    value: s.id,
    label: s.label,
    icon: s.icon,
  }));

  return (
    <PageShell className="text-gray-300 selection:bg-violet-500/30">
      <PageHeader
        icon={SettingsIcon}
        title="Settings"
        subtitle="Manage your account, preferences, and security"
        accent="violet"
      />
      <TabBar tabs={uiTabs} value={active} onChange={handleTabChange} />
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div
          key={active}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
        >
          {content[active]}
        </motion.div>
      </AnimatePresence>
    </PageShell>
  );
}
