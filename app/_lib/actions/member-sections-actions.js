/**
 * @file CRUD actions for the member profile CV sections — projects,
 *   experience, research, publications and references. Each section is a
 *   list of member-owned rows; the shapes differ only by field spec, so a
 *   single implementation is driven by the SECTIONS table below.
 * @module member-sections-actions
 */

'use server';

import { revalidatePath } from 'next/cache';
import { auth } from '@/app/_lib/auth/auth';
import { supabaseAdmin } from '@/app/_lib/integrations/supabase';
import { getUserRoles, getUserByEmail } from '@/app/_lib/services/data-service';
import { sanitizeText } from '@/app/_lib/utils/validation';

// Field kinds: text (with max length), list (comma-separated -> text[]),
// date (nullable date) and bool (checkbox).
const SECTIONS = {
  projects: {
    table: 'member_projects',
    required: 'title',
    fields: {
      title: ['text', 200],
      description: ['text', 1000],
      url: ['text', 500],
      tags: ['list', 50],
    },
  },
  experience: {
    table: 'member_experience',
    required: 'role',
    fields: {
      role: ['text', 150],
      organization: ['text', 150],
      employment_type: ['text', 50],
      location: ['text', 100],
      start_date: ['date'],
      end_date: ['date'],
      is_current: ['bool'],
      description: ['text', 1000],
      skills: ['list', 50],
    },
  },
  research: {
    table: 'member_research',
    required: 'role',
    fields: {
      role: ['text', 150],
      institution: ['text', 150],
      start_date: ['date'],
      end_date: ['date'],
      is_current: ['bool'],
      description: ['text', 1000],
    },
  },
  publications: {
    table: 'member_publications',
    required: 'title',
    fields: {
      title: ['text', 300],
      venue: ['text', 200],
      url: ['text', 500],
      published_date: ['date'],
      status: ['text', 50],
    },
  },
  references: {
    table: 'member_references',
    required: 'name',
    fields: {
      name: ['text', 150],
      designation: ['text', 150],
      institution: ['text', 150],
      email: ['text', 200],
      phone: ['text', 30],
    },
  },
};

async function requireActiveMember() {
  const session = await auth();
  if (!session?.user) throw new Error('Not authenticated');

  const userRoles = await getUserRoles(session.user.email);
  if (!userRoles.includes('member')) throw new Error('Not a member');

  const user = await getUserByEmail(session.user.email);
  if (!user) throw new Error('User not found');
  if (user.account_status !== 'active') throw new Error('Account not active');

  return user;
}

/** Build a DB row from form data according to the section's field spec. */
function buildRow(section, formData) {
  const row = {};
  for (const [name, [kind, max]] of Object.entries(section.fields)) {
    const raw = formData.get(name);
    if (kind === 'bool') {
      row[name] = raw === 'on' || raw === 'true';
    } else if (kind === 'list') {
      const items = sanitizeText(raw, 2000)
        .split(',')
        .map((s) => sanitizeText(s, max))
        .filter(Boolean);
      row[name] = items.length > 0 ? items : null;
    } else if (kind === 'date') {
      const value = sanitizeText(raw, 20);
      row[name] = value || null;
    } else {
      row[name] = sanitizeText(raw, max) || null;
    }
  }
  return row;
}

function resolveSection(sectionKey) {
  const section = SECTIONS[sectionKey];
  if (!section) throw new Error(`Unknown profile section: ${sectionKey}`);
  return section;
}

function revalidateProfile(username) {
  revalidatePath('/account/member/profile');
  if (username) revalidatePath(`/user/${username}`);
}

async function getUsername(userId) {
  const { data } = await supabaseAdmin
    .from('member_profiles')
    .select('username')
    .eq('user_id', userId)
    .maybeSingle();
  return data?.username || null;
}

/** Create or update one row in a profile section. */
export async function saveMemberSectionItemAction(sectionKey, formData) {
  try {
    const user = await requireActiveMember();
    const section = resolveSection(sectionKey);

    const row = buildRow(section, formData);
    if (!row[section.required])
      return { error: `${section.required.replace(/_/g, ' ')} is required.` };

    const id = sanitizeText(formData.get('id'), 40) || null;
    const sortOrder = Number(formData.get('sort_order'));
    row.sort_order = Number.isFinite(sortOrder) ? sortOrder : 0;
    row.updated_at = new Date().toISOString();

    if (id) {
      // Scope by user_id so a member can only ever update their own rows.
      const { error } = await supabaseAdmin
        .from(section.table)
        .update(row)
        .eq('id', id)
        .eq('user_id', user.id);
      if (error) throw new Error(error.message);
    } else {
      const { error } = await supabaseAdmin
        .from(section.table)
        .insert([{ ...row, user_id: user.id }]);
      if (error) throw new Error(error.message);
    }

    revalidateProfile(await getUsername(user.id));
    return { success: true };
  } catch (err) {
    console.error('saveMemberSectionItemAction error:', err);
    return { error: 'Failed to save. Please try again.' };
  }
}

/** Delete one row from a profile section. */
export async function deleteMemberSectionItemAction(sectionKey, id) {
  try {
    const user = await requireActiveMember();
    const section = resolveSection(sectionKey);

    const rowId = sanitizeText(id, 40);
    if (!rowId) return { error: 'Missing item id.' };

    const { error } = await supabaseAdmin
      .from(section.table)
      .delete()
      .eq('id', rowId)
      .eq('user_id', user.id);
    if (error) throw new Error(error.message);

    revalidateProfile(await getUsername(user.id));
    return { success: true };
  } catch (err) {
    console.error('deleteMemberSectionItemAction error:', err);
    return { error: 'Failed to delete. Please try again.' };
  }
}

/** Save the simple string-list sections stored on member_profiles. */
export async function updateMemberListsAction(formData) {
  try {
    const user = await requireActiveMember();

    const toList = (value) =>
      sanitizeText(value, 2000)
        .split(',')
        .map((s) => sanitizeText(s, 100))
        .filter(Boolean);

    const hobbies = toList(formData.get('hobbies'));
    const extracurriculars = toList(formData.get('extracurriculars'));

    const { error } = await supabaseAdmin
      .from('member_profiles')
      .update({
        hobbies: hobbies.length > 0 ? hobbies : null,
        extracurriculars:
          extracurriculars.length > 0 ? extracurriculars : null,
        updated_at: new Date().toISOString(),
      })
      .eq('user_id', user.id);
    if (error) throw new Error(error.message);

    revalidateProfile(await getUsername(user.id));
    return { success: true };
  } catch (err) {
    console.error('updateMemberListsAction error:', err);
    return { error: 'Failed to save. Please try again.' };
  }
}
