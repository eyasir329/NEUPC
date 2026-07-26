/**
 * @file Generic add/edit/delete list section for the member profile CV
 *   sections (projects, experience, research, publications, references).
 *   Each section differs only by its field spec, so one component drives
 *   them all against the shared member-sections actions.
 * @module EditableSection
 */

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Pencil, Plus, Trash2 } from 'lucide-react';
import {
  saveMemberSectionItemAction,
  deleteMemberSectionItemAction,
} from '@/app/_lib/actions/member-sections-actions';
import { GlassCard } from '@/app/account/_components/ui';

const inputCls =
  'w-full rounded-xl border border-white/[0.08] bg-white/[0.02] px-3.5 py-2.5 text-[13px] text-white placeholder-white/20 outline-none focus:border-violet-500/50 focus:bg-white/[0.04] focus:ring-1 focus:ring-violet-500/50 transition';

function FieldInput({ field, defaultValue }) {
  const { name, label, type = 'text', placeholder, hint } = field;
  const common = { name, defaultValue: defaultValue ?? '', placeholder };

  return (
    <div className={field.full ? 'sm:col-span-2' : undefined}>
      <label className="mb-1.5 block text-[10.5px] font-semibold tracking-[0.1em] text-gray-400 uppercase">
        {label}
      </label>
      {type === 'textarea' ? (
        <textarea {...common} rows={3} className={`${inputCls} resize-none`} />
      ) : type === 'checkbox' ? (
        <label className="flex cursor-pointer items-center gap-2 py-2 text-[12px] text-zinc-300">
          <input
            type="checkbox"
            name={name}
            defaultChecked={Boolean(defaultValue)}
            className="size-3.5 accent-violet-500"
          />
          {hint || 'Yes'}
        </label>
      ) : (
        <input {...common} type={type} className={inputCls} />
      )}
      {hint && type !== 'checkbox' && (
        <p className="mt-1 text-[10px] text-zinc-600">{hint}</p>
      )}
    </div>
  );
}

/**
 * @param {object} props
 * @param {string} props.sectionKey - key understood by the server actions.
 * @param {string} props.title - card heading.
 * @param {Function} props.icon - lucide icon component.
 * @param {Array} props.items - rows to render.
 * @param {Array} props.fields - field spec for the add/edit form.
 * @param {Function} props.renderItem - renders one row in view mode.
 * @param {string} props.emptyLabel - shown when there are no rows.
 */
export default function EditableSection({
  sectionKey,
  title,
  icon: Icon,
  items = [],
  fields,
  renderItem,
  emptyLabel,
}) {
  const router = useRouter();
  // null = form closed, {} = adding, {…row} = editing that row.
  const [draft, setDraft] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    setSaving(true);
    try {
      const result = await saveMemberSectionItemAction(sectionKey, formData);
      if (result?.error) {
        alert(result.error);
      } else {
        setDraft(null);
        router.refresh();
      }
    } catch (err) {
      alert('Error saving: ' + err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this entry? This cannot be undone.')) return;
    setDeletingId(id);
    try {
      const result = await deleteMemberSectionItemAction(sectionKey, id);
      if (result?.error) alert(result.error);
      else router.refresh();
    } catch (err) {
      alert('Error deleting: ' + err.message);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <GlassCard className="p-5">
      <div className="mb-4 flex items-center justify-between border-b border-white/[0.04] pb-2">
        <div className="flex items-center gap-2">
          {Icon && <Icon size={16} className="text-[#B6F36B]" />}
          <h3 className="font-mono text-xs font-semibold tracking-wider text-zinc-400 uppercase">
            {title}
          </h3>
        </div>
        {!draft && (
          <button
            onClick={() => setDraft({})}
            className="flex cursor-pointer items-center gap-1 rounded-lg border border-white/[0.08] px-2 py-1 text-[10px] font-bold text-zinc-400 transition hover:bg-white/[0.06] hover:text-white"
            title={`Add ${title}`}
          >
            <Plus size={11} /> Add
          </button>
        )}
      </div>

      {draft ? (
        <form onSubmit={handleSubmit} className="space-y-3">
          {draft.id && <input type="hidden" name="id" value={draft.id} />}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {fields.map((field) => (
              <FieldInput
                key={field.name}
                field={field}
                defaultValue={draft[field.name]}
              />
            ))}
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setDraft(null)}
              className="rounded-lg border border-white/10 px-3 py-1.5 text-[11px] text-gray-400 hover:bg-white/[0.04]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-1 rounded-lg bg-[#7C5CFF] px-3 py-1.5 text-[11px] font-bold text-white"
            >
              {saving && <Loader2 size={11} className="animate-spin" />}
              Save
            </button>
          </div>
        </form>
      ) : (
        <div className="space-y-3">
          {items.length === 0 && (
            <p className="text-xs text-zinc-500">{emptyLabel}</p>
          )}
          {items.map((item) => (
            <div
              key={item.id}
              className="group flex items-start justify-between gap-3 rounded-xl border border-white/[0.03] bg-white/[0.01] p-3"
            >
              <div className="min-w-0 flex-1">{renderItem(item)}</div>
              <div className="flex shrink-0 items-center gap-1 opacity-0 transition group-hover:opacity-100">
                <button
                  onClick={() => setDraft(item)}
                  className="cursor-pointer rounded p-1 text-zinc-500 transition hover:text-white"
                  title="Edit"
                >
                  <Pencil size={12} />
                </button>
                <button
                  onClick={() => handleDelete(item.id)}
                  disabled={deletingId === item.id}
                  className="cursor-pointer rounded p-1 text-zinc-500 transition hover:text-rose-400"
                  title="Delete"
                >
                  {deletingId === item.id ? (
                    <Loader2 size={12} className="animate-spin" />
                  ) : (
                    <Trash2 size={12} />
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </GlassCard>
  );
}
