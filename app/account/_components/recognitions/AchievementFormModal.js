/**
 * @file Achievement form modal — create / edit dialog for club
 *   achievements with fields for name, description, icon, criteria,
 *   tier, and point value.
 * @module ExecutiveAchievementFormModal
 */

'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { X, Move, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
import {
  ACHIEVEMENT_CATEGORIES,
  CONTEST_PLATFORMS,
  COMMON_RESULTS,
  generateYearOptions,
} from './achievementConfig';
import {
  createAchievementAction,
  updateAchievementAction,
  uploadAchievementFeaturedPhotoAction,
  deleteAchievementFeaturedPhotoAction,
} from '@/app/_lib/actions/achievement-actions';
import { useScrollLock } from '@/app/_hooks/useUiEffects';
import MultiBlockEditor from '@/app/account/admin/bootcamps/_components/MultiBlockEditor';

/**
 * Every crop slot stored on `featured_photo.variants`, in the order shown in
 * the form. `aspect` is locked per slot so a crop always matches the frame
 * that renders it — the ratios here must stay in sync with the public pages.
 */
const CROP_SLOTS = [
  {
    slot: 'square',
    aspect: '1:1',
    label: 'Homepage — Hall of Victories',
    hint: 'Square card on the homepage',
    previewClass: 'h-16 w-16',
  },
  {
    slot: 'featured',
    aspect: '21:9',
    label: 'Achievements page — grid card',
    hint: 'Card in the /achievements grid',
    previewClass: 'h-10 w-24',
  },
  {
    slot: 'banner_mobile',
    aspect: '4:3',
    label: 'Featured carousel — phone',
    hint: 'Carousel banner under 640px',
    previewClass: 'h-16 w-[85px]',
  },
  {
    slot: 'banner_tablet',
    aspect: '16:9',
    label: 'Featured carousel — tablet',
    hint: 'Carousel banner 640–1023px',
    previewClass: 'h-12 w-[85px]',
  },
  {
    slot: 'banner_desktop',
    aspect: '2:1',
    label: 'Featured carousel — desktop',
    hint: 'Carousel banner 1024px and up',
    previewClass: 'h-11 w-[88px]',
  },
];

/** slot -> locked aspect, for the crop modal */
const SLOT_ASPECTS = Object.fromEntries(
  CROP_SLOTS.map(({ slot, aspect }) => [slot, aspect])
);

/** slot -> human label, for the crop modal heading */
const SLOT_LABELS = Object.fromEntries(
  CROP_SLOTS.map(({ slot, label }) => [slot, label])
);

/** Canvas pixel dimensions used to preview each aspect ratio. */
const ASPECT_DIMS = {
  '1:1': [400, 400],
  '3:2': [480, 320],
  '4:3': [440, 330],
  '16:9': [480, 270],
  '2:1': [480, 240],
  '21:9': [483, 207],
};

export default function AchievementFormModal({ achievement, onClose }) {
  const router = useRouter();
  const isEdit = Boolean(achievement);
  useScrollLock();
  const formRef = useRef(null);

  const [isTeam, setIsTeam] = useState(achievement?.is_team ?? false);
  const [isFeatured, setIsFeatured] = useState(
    achievement?.is_featured ?? false
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedCategories, setSelectedCategories] = useState(() =>
    achievement?.category
      ? achievement.category
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      : []
  );
  // Categories saved on this achievement that aren't in the preset list — kept
  // as options so editing doesn't silently drop them.
  const [customCategories, setCustomCategories] = useState(() =>
    (achievement?.category ?? '')
      .split(',')
      .map((s) => s.trim())
      .filter((c) => c && !ACHIEVEMENT_CATEGORIES.includes(c))
  );
  // MultiBlockEditor works in serialized JSON; the column comes back as jsonb.
  // Achievements written before the blocks column existed only have the legacy
  // plain-text description — seed from it so editing preserves the writeup.
  const [experienceBlocks, setExperienceBlocks] = useState(() =>
    JSON.stringify(
      achievement?.experience_blocks?.length
        ? achievement.experience_blocks
        : achievement?.description
          ? [{ type: 'richText', content: achievement.description }]
          : []
    )
  );
  const [categoryDraft, setCategoryDraft] = useState('');
  const [showCategoryInput, setShowCategoryInput] = useState(false);
  // A saved platform outside the preset list means this achievement already
  // uses a custom one — open the form in custom mode so it round-trips.
  const [customPlatform, setCustomPlatform] = useState(
    Boolean(
      achievement?.platform &&
        !CONTEST_PLATFORMS.includes(achievement.platform)
    )
  );
  const existingVariants = achievement?.featured_photo?.variants ?? {};
  // The single uncropped source every slot crops from — never overwritten by
  // a crop result, so repositioning one slot can never "cut" another.
  const [sourceImageUrl, setSourceImageUrl] = useState(
    existingVariants.original?.url ?? achievement?.featured_photo?.url ?? null
  );
  // slot -> File pending upload on submit
  const [pendingSlotFiles, setPendingSlotFiles] = useState({});
  // slot -> object URL for the cropped preview (falls back to the source)
  const [slotPreviewUrls, setSlotPreviewUrls] = useState(() => ({
    original:
      existingVariants.original?.url ?? achievement?.featured_photo?.url ?? null,
    ...Object.fromEntries(
      CROP_SLOTS.map(({ slot }) => [slot, existingVariants[slot]?.url ?? null])
    ),
  }));
  // slot -> 'saving' | 'saved' | error string, for per-slot independent saves
  const [slotStatus, setSlotStatus] = useState({});
  const hasFeaturedPhoto = Boolean(sourceImageUrl);
  const [clearFeaturedPhoto, setClearFeaturedPhoto] = useState(false);
  const featuredPhotoInputRef = useRef(null);
  const [cropSrc, setCropSrc] = useState(null);
  // slot the crop modal is currently editing ('original' | 'square' | 'featured')
  const [cropSlot, setCropSlot] = useState('original');

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    const reader = new FileReader();
    reader.onload = (ev) => {
      setSourceImageUrl(ev.target.result);
      // A brand new upload resets any previously-cropped variants — they no
      // longer correspond to this image.
      setPendingSlotFiles({});
      setSlotPreviewUrls({
        original: null,
        ...Object.fromEntries(CROP_SLOTS.map(({ slot }) => [slot, null])),
      });
      setSlotStatus({});
      setCropSlot('original');
      setCropSrc(ev.target.result);
    };
    reader.readAsDataURL(file);
  }

  async function handleCropApply(croppedFile, slot) {
    setSlotPreviewUrls((prev) => ({
      ...prev,
      [slot]: URL.createObjectURL(croppedFile),
    }));
    setClearFeaturedPhoto(false);
    setCropSrc(null);

    // On an existing achievement each crop is saved on its own, right away —
    // no need to submit the whole form, and one slot failing leaves the
    // others (and the rest of the form) untouched. A brand-new achievement
    // has no id yet, so those stay pending until submit creates the row.
    if (!isEdit || !achievement?.id) {
      setPendingSlotFiles((prev) => ({ ...prev, [slot]: croppedFile }));
      return;
    }

    setSlotStatus((prev) => ({ ...prev, [slot]: 'saving' }));
    const ufd = new FormData();
    ufd.set('achievement_id', achievement.id);
    ufd.set('file', croppedFile);
    ufd.set('slot', slot);
    const res = await uploadAchievementFeaturedPhotoAction(ufd);

    if (res?.error) {
      // Keep the file pending so submitting the form retries the upload.
      setPendingSlotFiles((prev) => ({ ...prev, [slot]: croppedFile }));
      setSlotStatus((prev) => ({ ...prev, [slot]: res.error }));
      return;
    }

    setPendingSlotFiles((prev) => {
      const next = { ...prev };
      delete next[slot];
      return next;
    });
    setSlotStatus((prev) => ({ ...prev, [slot]: 'saved' }));
    router.refresh();
  }

  function handleCropCancel() {
    setCropSrc(null);
    if (featuredPhotoInputRef.current) {
      featuredPhotoInputRef.current.value = '';
    }
  }

  function handleReposition(slot = 'original') {
    // Always crop from the original source image, never from another
    // slot's already-cropped output — otherwise repeated crops compound.
    if (sourceImageUrl) {
      setCropSlot(slot);
      setCropSrc(sourceImageUrl);
    }
  }

  const years = generateYearOptions();

  /** Commit the draft chip: registers it as an option and selects it. */
  function addCustomCategory() {
    // Commas separate categories in the stored string, so they can't appear
    // inside one.
    const name = categoryDraft.replace(/,/g, '').trim();
    setShowCategoryInput(false);
    setCategoryDraft('');
    if (!name) return;
    const known = [...ACHIEVEMENT_CATEGORIES, ...customCategories];
    if (!known.includes(name)) setCustomCategories((prev) => [...prev, name]);
    setSelectedCategories((prev) =>
      prev.includes(name) ? prev : [...prev, name]
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    const fd = new FormData(formRef.current);
    fd.set('is_team', String(isTeam));
    fd.set('is_featured', String(isFeatured));
    fd.set('category', selectedCategories.join(', '));
    if (fd.get('platform') === '__custom__') fd.set('platform', '');
    fd.set('experience_blocks', experienceBlocks);

    const res = isEdit
      ? await updateAchievementAction(fd)
      : await createAchievementAction(fd);

    if (res?.error) {
      setError(res.error);
      setLoading(false);
      return;
    }

    // Handle featured photo changes
    const targetId = isEdit ? achievement.id : res.id;
    const pendingSlots = Object.entries(pendingSlotFiles);
    if (targetId) {
      if (clearFeaturedPhoto && pendingSlots.length === 0) {
        const dfd = new FormData();
        dfd.set('achievement_id', targetId);
        const photoRes = await deleteAchievementFeaturedPhotoAction(dfd);
        if (photoRes?.error) {
          setError(photoRes.error);
          setLoading(false);
          return;
        }
      } else {
        for (const [slot, file] of pendingSlots) {
          const ufd = new FormData();
          ufd.set('achievement_id', targetId);
          ufd.set('file', file);
          ufd.set('slot', slot);
          const photoRes = await uploadAchievementFeaturedPhotoAction(ufd);
          if (photoRes?.error) {
            setError(photoRes.error);
            setLoading(false);
            return;
          }
        }
      }
    }

    setLoading(false);
    router.refresh();
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      {cropSrc && (
        <FeaturedPhotoCropModal
          src={cropSrc}
          slot={cropSlot}
          onApply={handleCropApply}
          onCancel={handleCropCancel}
          defaultFeatured={isFeatured}
        />
      )}
      <div className="max-h-[94vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-700/60 bg-slate-900 shadow-2xl">
        {/* ── Header ──────────────────────────────────────────────────── */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-700/50 bg-slate-900 px-6 py-4">
          <h2 className="text-lg font-semibold text-white">
            {isEdit ? '✏️ Edit Achievement' : '➕ Add Achievement'}
          </h2>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-700/50 hover:text-white"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5">
              <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
            </svg>
          </button>
        </div>

        {/* ── Form ────────────────────────────────────────────────────── */}
        <form ref={formRef} onSubmit={handleSubmit} className="space-y-5 p-6">
          {isEdit && <input type="hidden" name="id" value={achievement.id} />}

          {/* Title */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-300">
              Title <span className="text-red-400">*</span>
            </label>
            <input
              name="title"
              required
              defaultValue={achievement?.title ?? ''}
              placeholder="ICPC Asia Regional 2025 – Champion"
              className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white placeholder-slate-500 focus:ring-2 focus:ring-amber-500 focus:outline-none"
            />
          </div>

          {/* Contest Name + URL */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">
                Contest / Event Name <span className="text-red-400">*</span>
              </label>
              <input
                name="contest_name"
                required
                defaultValue={achievement?.contest_name ?? ''}
                placeholder="ICPC Asia Regional"
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white placeholder-slate-500 focus:ring-2 focus:ring-amber-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">
                Contest URL
              </label>
              <input
                name="contest_url"
                type="url"
                defaultValue={achievement?.contest_url ?? ''}
                placeholder="https://icpc.global/…"
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white placeholder-slate-500 focus:ring-2 focus:ring-amber-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Platform + Profile URL */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">
                Platform
              </label>
              {customPlatform ? (
                <div className="flex gap-2">
                  <input
                    name="platform"
                    autoFocus
                    defaultValue={
                      CONTEST_PLATFORMS.includes(achievement?.platform)
                        ? ''
                        : (achievement?.platform ?? '')
                    }
                    placeholder="e.g. Meta Coding Puzzles"
                    className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white placeholder-slate-500 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setCustomPlatform(false)}
                    className="shrink-0 rounded-lg border border-slate-700 px-3 py-2 text-xs font-medium text-slate-400 transition-colors hover:border-slate-600 hover:text-slate-200"
                  >
                    Use list
                  </button>
                </div>
              ) : (
                <select
                  name="platform"
                  defaultValue={achievement?.platform ?? ''}
                  onChange={(e) => {
                    if (e.target.value === '__custom__') {
                      setCustomPlatform(true);
                    }
                  }}
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white focus:ring-2 focus:ring-amber-500 focus:outline-none"
                >
                  <option value="">— Select platform —</option>
                  {CONTEST_PLATFORMS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                  <option value="__custom__">+ Add custom platform…</option>
                </select>
              )}
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">
                Profile / Submission URL
              </label>
              <input
                name="profile_url"
                type="url"
                defaultValue={achievement?.profile_url ?? ''}
                placeholder="https://codeforces.com/profile/handle"
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white placeholder-slate-500 focus:ring-2 focus:ring-amber-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Result + Year + Date */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">
                Result <span className="text-red-400">*</span>
              </label>
              <input
                name="result"
                list="result-options"
                required
                defaultValue={achievement?.result ?? ''}
                placeholder="Champion"
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white placeholder-slate-500 focus:ring-2 focus:ring-amber-500 focus:outline-none"
              />
              <datalist id="result-options">
                {COMMON_RESULTS.map((r) => (
                  <option key={r} value={r} />
                ))}
              </datalist>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">
                Year <span className="text-red-400">*</span>
              </label>
              <select
                name="year"
                required
                defaultValue={achievement?.year ?? new Date().getFullYear()}
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white focus:ring-2 focus:ring-amber-500 focus:outline-none"
              >
                {years.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">
                Achievement Date
              </label>
              <input
                name="achievement_date"
                type="date"
                defaultValue={achievement?.achievement_date ?? ''}
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white focus:ring-2 focus:ring-amber-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Category — multi-select tag picker */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">
              Categories
              {selectedCategories.length > 0 && (
                <span className="ml-2 rounded-full bg-amber-500/15 px-2 py-0.5 text-xs font-semibold text-amber-400">
                  {selectedCategories.length} selected
                </span>
              )}
            </label>
            <div className="flex flex-wrap gap-2">
              {[...ACHIEVEMENT_CATEGORIES, ...customCategories].map((cat) => {
                const active = selectedCategories.includes(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() =>
                      setSelectedCategories((prev) =>
                        active ? prev.filter((c) => c !== cat) : [...prev, cat]
                      )
                    }
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition-all ${
                      active
                        ? 'border-amber-500/60 bg-amber-500/20 text-amber-300'
                        : 'border-slate-700/60 bg-slate-800/60 text-slate-500 hover:border-slate-600 hover:text-slate-300'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
              {showCategoryInput ? (
                <input
                  autoFocus
                  value={categoryDraft}
                  onChange={(e) => setCategoryDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addCustomCategory();
                    }
                    if (e.key === 'Escape') {
                      e.preventDefault();
                      setShowCategoryInput(false);
                      setCategoryDraft('');
                    }
                  }}
                  onBlur={addCustomCategory}
                  placeholder="New category…"
                  className="w-40 rounded-full border border-amber-500/60 bg-slate-800 px-3 py-1 text-xs text-white placeholder-slate-500 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setShowCategoryInput(true)}
                  className="rounded-full border border-dashed border-slate-600 px-3 py-1 text-xs font-medium text-slate-400 transition-colors hover:border-amber-500/60 hover:text-amber-300"
                >
                  + Add custom
                </button>
              )}
            </div>
          </div>

          {/* Experience — rich content blocks */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-300">
              Experience{' '}
              <span className="text-xs font-normal text-slate-500">
                (shown on the public achievement page)
              </span>
            </label>
            <MultiBlockEditor
              value={experienceBlocks}
              onChange={setExperienceBlocks}
            />
          </div>

          {/* Featured Photo */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-300">
              Featured Photo{' '}
              <span className="text-xs font-normal text-slate-500">
                (shown on public page)
              </span>
            </label>
            {hasFeaturedPhoto ? (
              <div className="relative inline-block">
                <div className={`relative overflow-hidden rounded-xl border border-slate-700/60 transition-all duration-300 ${isFeatured ? 'h-24 w-56' : 'h-32 w-48'}`}>
                  <Image
                    src={slotPreviewUrls.original || sourceImageUrl}
                    alt="Featured photo preview"
                    fill
                    className="object-cover"
                    sizes="192px"
                    unoptimized
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPendingSlotFiles({});
                    setSourceImageUrl(null);
                    setSlotPreviewUrls({
                      original: null,
                      square: null,
                      featured: null,
                    });
                    setClearFeaturedPhoto(true);
                    if (featuredPhotoInputRef.current)
                      featuredPhotoInputRef.current.value = '';
                  }}
                  className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-red-600 text-white hover:bg-red-700"
                  title="Remove featured photo"
                >
                  <svg
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    className="h-3 w-3"
                  >
                    <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
                  </svg>
                </button>
                <div className="mt-2 flex gap-3">
                  <button
                    type="button"
                    onClick={() => featuredPhotoInputRef.current?.click()}
                    className="text-xs text-amber-400 underline underline-offset-2 hover:text-amber-300"
                  >
                    Replace photo
                  </button>
                  <button
                    type="button"
                    onClick={() => handleReposition('original')}
                    className="text-xs text-amber-400 underline underline-offset-2 hover:text-amber-300"
                  >
                    Reposition photo
                  </button>
                </div>

                {/* Per-surface crops — each cropped from the original source
                    and saved independently of the others and of the form. */}
                <div className="mt-4 space-y-3 border-t border-slate-700/50 pt-4">
                  <p className="text-xs font-medium text-slate-300">
                    Crops per surface{' '}
                    <span className="font-normal text-slate-500">
                      {isEdit
                        ? '(each saves on its own, immediately)'
                        : '(saved when you create the achievement)'}
                    </span>
                  </p>

                  {CROP_SLOTS.map(
                    ({ slot, aspect, label, hint, previewClass }) => {
                      const status = slotStatus[slot];
                      const isSaving = status === 'saving';
                      const isSaved = status === 'saved';
                      const errorMsg =
                        status && !isSaving && !isSaved ? status : null;
                      const isSet = Boolean(slotPreviewUrls[slot]);

                      return (
                        <div key={slot} className="flex items-center gap-3">
                          <div
                            className={`relative shrink-0 overflow-hidden rounded-lg border border-slate-700/60 ${previewClass}`}
                          >
                            <Image
                              src={
                                slotPreviewUrls[slot] ||
                                slotPreviewUrls.original ||
                                sourceImageUrl
                              }
                              alt={`${label} preview`}
                              fill
                              className="object-cover"
                              sizes="96px"
                              unoptimized
                            />
                            {!isSet && (
                              <span className="absolute inset-0 flex items-center justify-center bg-slate-950/60 text-[9px] font-medium text-slate-400">
                                Not set
                              </span>
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-medium text-slate-300">
                              {label}{' '}
                              <span className="font-normal text-slate-500">
                                ({aspect})
                              </span>
                            </p>
                            <p className="truncate text-[11px] text-slate-500">
                              {hint}
                            </p>
                            <div className="mt-1 flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleReposition(slot)}
                                disabled={isSaving}
                                className="text-xs text-amber-400 underline underline-offset-2 hover:text-amber-300 disabled:opacity-50"
                              >
                                {isSet ? 'Reposition' : 'Set crop'}
                              </button>
                              {isSaving && (
                                <span className="text-[11px] text-slate-400">
                                  Saving…
                                </span>
                              )}
                              {isSaved && (
                                <span className="text-[11px] text-emerald-400">
                                  Saved ✓
                                </span>
                              )}
                              {errorMsg && (
                                <span className="text-[11px] text-red-400">
                                  {errorMsg}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    }
                  )}
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => featuredPhotoInputRef.current?.click()}
                className="flex items-center gap-2 rounded-xl border border-dashed border-slate-700 bg-slate-800/40 px-4 py-3 text-sm text-slate-400 transition-colors hover:border-amber-500/50 hover:text-amber-400"
              >
                <svg
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  className="h-4 w-4"
                >
                  <path
                    fillRule="evenodd"
                    d="M1 8a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 018.07 3h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0016.07 6H17a2 2 0 012 2v7a2 2 0 01-2 2H3a2 2 0 01-2-2V8zm13.5 3a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0zM10 14a3 3 0 100-6 3 3 0 000 6z"
                    clipRule="evenodd"
                  />
                </svg>
                Upload featured photo
              </button>
            )}
            <input
              ref={featuredPhotoInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />
          </div>

          {/* Featured toggle */}
          <div className="flex items-center justify-between rounded-xl border border-amber-500/20 bg-amber-500/5 px-4 py-3">
            <div>
              <p className="text-sm font-medium text-slate-200">
                ⭐ Featured achievement
              </p>
              <p className="text-xs text-slate-500">
                Shown in the highlighted section on the public page
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsFeatured((f) => !f)}
              className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-200 ${isFeatured ? 'bg-amber-500' : 'bg-slate-700'}`}
            >
              <span
                className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform duration-200 ${isFeatured ? 'translate-x-5' : 'translate-x-0'}`}
              />
            </button>
          </div>

          {/* Team toggle */}
          <div className="space-y-3 rounded-xl border border-slate-700/40 bg-slate-800/30 p-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsTeam((t) => !t)}
                className={`relative h-6 w-11 rounded-full transition-colors duration-200 ${isTeam ? 'bg-violet-600' : 'bg-slate-700'}`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform duration-200 ${isTeam ? 'translate-x-5' : 'translate-x-0'}`}
                />
              </button>
              <span className="text-sm text-slate-300">
                {isTeam ? '👥 Team achievement' : '👤 Individual achievement'}
              </span>
            </div>

            {isTeam && (
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-300">
                  Team Name
                </label>
                <input
                  name="team_name"
                  defaultValue={achievement?.team_name ?? ''}
                  placeholder="NEU Coders Alpha"
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white placeholder-slate-500 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                />
              </div>
            )}
          </div>

          {/* Error */}
          {error && (
            <div className="rounded-lg border border-red-500/30 bg-red-900/30 px-4 py-2.5 text-sm text-red-400">
              {error}
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl bg-slate-700/50 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 rounded-xl bg-amber-600 py-2.5 text-sm font-medium text-white shadow-lg shadow-amber-900/30 transition-colors hover:bg-amber-700 disabled:opacity-60"
            >
              {loading
                ? 'Saving…'
                : isEdit
                  ? 'Update Achievement'
                  : 'Create Achievement'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function FeaturedPhotoCropModal({
  src,
  slot = 'original',
  onApply,
  onCancel,
  defaultFeatured = false,
}) {
  const canvasRef = useRef(null);
  const imgRef = useRef(null);
  const dragging = useRef(false);
  const lastPos = useRef({ x: 0, y: 0 });
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [aspect, setAspect] = useState(
    SLOT_ASPECTS[slot] ?? (defaultFeatured ? '21:9' : '3:2')
  );

  const [aspectWidth, aspectHeight] = ASPECT_DIMS[aspect] ?? ASPECT_DIMS['3:2'];

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, aspectWidth, aspectHeight);

    const baseScale = Math.max(aspectWidth / img.naturalWidth, aspectHeight / img.naturalHeight);
    const scale = baseScale * zoom;
    const w = img.naturalWidth * scale;
    const h = img.naturalHeight * scale;
    const cx = aspectWidth / 2 + offset.x - w / 2;
    const cy = aspectHeight / 2 + offset.y - h / 2;

    ctx.save();
    ctx.drawImage(img, cx, cy, w, h);
    ctx.restore();

    ctx.strokeStyle = 'rgba(245, 158, 11, 0.4)'; // amber border overlay
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, aspectWidth - 2, aspectHeight - 2);
  }, [offset, zoom, aspectWidth, aspectHeight]);

  useEffect(() => {
    draw();
  }, [draw]);

  /**
   * Clamp an offset so the image always covers the whole crop frame — without
   * this you can drag the photo part-way out and commit blank edges.
   */
  const clampOffset = useCallback(
    (o, z = zoom) => {
      const img = imgRef.current;
      if (!img?.naturalWidth) return o;
      const baseScale = Math.max(
        aspectWidth / img.naturalWidth,
        aspectHeight / img.naturalHeight
      );
      const scale = baseScale * z;
      // How far the scaled image can travel before an edge enters the frame.
      const maxX = Math.max(0, (img.naturalWidth * scale - aspectWidth) / 2);
      const maxY = Math.max(0, (img.naturalHeight * scale - aspectHeight) / 2);
      return {
        x: Math.min(maxX, Math.max(-maxX, o.x)),
        y: Math.min(maxY, Math.max(-maxY, o.y)),
      };
    },
    [aspectWidth, aspectHeight, zoom]
  );

  function onPointerDown(e) {
    dragging.current = true;
    lastPos.current = { x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function onPointerMove(e) {
    if (!dragging.current) return;
    // The canvas is `max-w-full`, so on narrow screens it renders smaller than
    // its pixel buffer. Pointer deltas arrive in CSS pixels and must be
    // converted to buffer pixels, or the image drifts faster than the cursor
    // and the committed crop isn't the one that was framed.
    const rect = e.currentTarget.getBoundingClientRect();
    const ratioX = rect.width ? aspectWidth / rect.width : 1;
    const ratioY = rect.height ? aspectHeight / rect.height : 1;
    const dx = (e.clientX - lastPos.current.x) * ratioX;
    const dy = (e.clientY - lastPos.current.y) * ratioY;
    lastPos.current = { x: e.clientX, y: e.clientY };
    setOffset((o) => clampOffset({ x: o.x + dx, y: o.y + dy }));
  }

  function onPointerUp() {
    dragging.current = false;
  }

  /**
   * Single entry point for every zoom change. Zooming out shrinks the travel
   * limits, so the offset must be re-clamped or a gap opens at the new level.
   */
  const applyZoom = useCallback(
    (next) => {
      const z = Math.min(3, Math.max(1, +Number(next).toFixed(2)));
      setZoom(z);
      setOffset((o) => clampOffset(o, z));
    },
    [clampOffset]
  );

  function handleWheel(e) {
    e.preventDefault();
    applyZoom(zoom - e.deltaY * 0.001);
  }

  function reset() {
    setOffset({ x: 0, y: 0 });
    setZoom(1);
  }

  function apply() {
    const img = imgRef.current;
    if (!img) return;

    // Same mapping the preview uses, so what you framed is what gets cut.
    const baseScale = Math.max(
      aspectWidth / img.naturalWidth,
      aspectHeight / img.naturalHeight
    );
    const scale = baseScale * zoom;

    // Where the scaled image sits relative to the preview canvas.
    const cx = aspectWidth / 2 + offset.x - (img.naturalWidth * scale) / 2;
    const cy = aspectHeight / 2 + offset.y - (img.naturalHeight * scale) / 2;

    // The visible crop window, converted from canvas pixels back to source
    // pixels. This rectangle is what the preview is showing.
    let sx = -cx / scale;
    let sy = -cy / scale;
    let sw = aspectWidth / scale;
    let sh = aspectHeight / scale;

    // Never sample outside the image — a source rect that overhangs the edge
    // produces stretched or transparent output.
    sx = Math.max(0, Math.min(sx, img.naturalWidth - sw));
    sy = Math.max(0, Math.min(sy, img.naturalHeight - sh));
    sw = Math.min(sw, img.naturalWidth - sx);
    sh = Math.min(sh, img.naturalHeight - sy);

    // Output at the crop's true source resolution — no upscaling, no loss.
    // Rounded because fractional canvas dimensions get truncated.
    const offscreen = document.createElement('canvas');
    offscreen.width = Math.max(1, Math.round(sw));
    offscreen.height = Math.max(1, Math.round(sh));
    const ctx = offscreen.getContext('2d');

    // Blit the source rectangle 1:1 into the canvas. Using the 9-argument form
    // keeps the source window explicit — the earlier 5-argument version drew
    // the whole image rescaled, which magnified the content ~2x and saved a
    // zoomed-in fragment instead of the framed crop.
    ctx.drawImage(
      img,
      sx,
      sy,
      sw,
      sh,
      0,
      0,
      offscreen.width,
      offscreen.height
    );

    offscreen.toBlob((blob) => {
      onApply(
        new File([blob], `featured_photo_${slot}.png`, { type: 'image/png' }),
        slot
      );
    }, 'image/png');
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md">
      <div className="w-full max-w-[520px] overflow-hidden rounded-2xl border border-slate-700/60 bg-slate-900 shadow-2xl">
        {/* header */}
        <div className="flex items-center justify-between px-5 pt-5 pb-3">
          <div>
            <p className="text-sm font-semibold text-white/90">
              {SLOT_LABELS[slot]
                ? `Crop · ${SLOT_LABELS[slot]}`
                : 'Crop & Position Featured Photo'}
            </p>
            <p className="mt-0.5 text-xs text-slate-400">
              Drag to reposition · slide or scroll to zoom
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-800 text-slate-400 transition hover:bg-slate-700 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* hidden img */}
        <img
          ref={imgRef}
          src={src}
          onLoad={() => {
            // Natural dimensions are only known now, so this is the first
            // point the travel limits can be computed.
            setOffset((o) => clampOffset(o));
            draw();
          }}
          className="hidden"
          alt=""
          crossOrigin={src?.startsWith('data:') || src?.startsWith('blob:') ? undefined : 'anonymous'}
        />

        {/* Crop Aspect Ratio Toggle */}
        {SLOT_ASPECTS[slot] ? (
          <div className="mx-5 mb-4 rounded-xl border border-slate-700/50 bg-slate-950/40 p-2.5 text-center">
            <span className="text-xs font-medium text-slate-400">
              {SLOT_LABELS[slot]} · locked to {SLOT_ASPECTS[slot]}
            </span>
          </div>
        ) : (
          <div className="mx-5 mb-4 flex items-center justify-between rounded-xl border border-slate-700/50 bg-slate-950/40 p-2.5">
            <span className="text-xs font-medium text-slate-400">Crop Mode:</span>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setAspect('3:2');
                  reset();
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  aspect === '3:2'
                    ? 'bg-amber-600 text-white shadow-md shadow-amber-900/20'
                    : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                Standard (3:2)
              </button>
              <button
                type="button"
                onClick={() => {
                  setAspect('21:9');
                  reset();
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  aspect === '21:9'
                    ? 'bg-amber-600 text-white shadow-md shadow-amber-900/20'
                    : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                Featured (21:9)
              </button>
            </div>
          </div>
        )}

        {/* canvas container */}
        <div className="relative mx-5 mb-4 flex justify-center overflow-hidden rounded-xl border border-slate-700 bg-slate-950 p-2">
          <div className="relative">
            <canvas
              ref={canvasRef}
              width={aspectWidth}
              height={aspectHeight}
              className="max-w-full cursor-grab touch-none rounded-lg active:cursor-grabbing"
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onWheel={handleWheel}
            />
            <span className="absolute -bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-1 text-[11px] text-slate-500">
              <Move className="h-3.5 w-3.5" /> drag or scroll to reposition
            </span>
          </div>
        </div>

        {/* zoom */}
        <div className="mx-5 mt-8 mb-2 flex items-center gap-3">
          <button
            type="button"
            onClick={() => applyZoom(zoom - 0.1)}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-800 text-slate-400 transition hover:bg-slate-700 hover:text-white"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <div className="relative h-1.5 flex-1 rounded-full bg-slate-800">
            <div
              className="absolute top-0 left-0 h-1.5 rounded-full bg-amber-500/70 transition-all"
              style={{ width: `${((zoom - 1) / 2) * 100}%` }}
            />
            <input
              type="range"
              min={1}
              max={3}
              step={0.01}
              value={zoom}
              onChange={(e) => applyZoom(e.target.value)}
              className="absolute inset-0 h-1.5 w-full cursor-pointer opacity-0"
            />
          </div>
          <button
            type="button"
            onClick={() => applyZoom(zoom + 0.1)}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-800 text-slate-400 transition hover:bg-slate-700 hover:text-white"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
        </div>
        <p className="mb-4 text-center text-xs text-slate-500">
          {Math.round(zoom * 100)}%
        </p>

        {/* actions */}
        <div className="flex gap-3 border-t border-slate-700/50 px-5 py-4">
          <button
            type="button"
            onClick={reset}
            className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-xs text-slate-300 transition hover:bg-slate-700"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
          <button
            type="button"
            onClick={apply}
            className="flex-1 rounded-xl bg-amber-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-amber-500 active:bg-amber-700"
          >
            Apply Crop
          </button>
        </div>
      </div>
    </div>
  );
}
