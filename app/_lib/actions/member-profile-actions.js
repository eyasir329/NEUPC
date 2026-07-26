/**
 * @file member profile actions
 * @module member-profile-actions
 */

'use server';

import { revalidatePath, revalidateTag } from 'next/cache';
import { auth } from '@/app/_lib/auth/auth';
import { supabaseAdmin } from '@/app/_lib/integrations/supabase';
import { getUserRoles, getUserByEmail } from '@/app/_lib/services/data-service';
import { sanitizeText } from '@/app/_lib/utils/validation';
import {
  isV2SchemaAvailable,
  upsertUserHandleV2,
  deleteUserHandleV2,
} from '@/app/_lib/services/problem-solving-v2-helpers';

async function requireActiveMember() {
  const session = await auth();
  if (!session?.user) throw new Error('Not authenticated');

  const userRoles = await getUserRoles(session.user.email);
  if (!userRoles.includes('member')) throw new Error('Not a member');

  const user = await getUserByEmail(session.user.email);
  if (!user) throw new Error('User not found');
  if (user.account_status !== 'active')
    throw new Error('Account not active');

  return user;
}

// ── Update basic user info (full_name, phone) ────────────────────────────────
export async function updateMemberInfoAction(formData) {
  try {
    const user = await requireActiveMember();

    const full_name = sanitizeText(formData.get('full_name'), 100);
    const phone = sanitizeText(formData.get('phone'), 20) || null;

    const updates = { updated_at: new Date().toISOString() };
    if (full_name) updates.full_name = full_name;
    updates.phone = phone;

    const { error } = await supabaseAdmin
      .from('users')
      .update(updates)
      .eq('id', user.id);

    if (error) {
      console.error('Member info update error:', error);
      return { error: 'Failed to update profile.' };
    }

    revalidatePath('/account/member/profile');
    revalidatePath('/account/member/settings');
    revalidatePath('/account');
    revalidatePath('/committee');
    revalidateTag('committee');
    return { success: true };
  } catch (err) {
    console.error('updateMemberInfoAction error:', err);
    return { error: 'An unexpected error occurred.' };
  }
}

// ── Update member profile (handles, bio, skills, etc.) ───────────────────────
export async function updateMemberProfileAction(formData) {
  try {
    const user = await requireActiveMember();

    const rawSkills = formData.get('skills') || '';
    const rawInterests = formData.get('interests') || '';
    const skills = rawSkills
      .split(',')
      .map((s) => sanitizeText(s, 50))
      .filter(Boolean);
    const interests = rawInterests
      .split(',')
      .map((s) => sanitizeText(s, 50))
      .filter(Boolean);

    const linkedinHandle = sanitizeText(formData.get('linkedin'), 100) || null;
    const githubHandle = sanitizeText(formData.get('github'), 50) || null;
    const facebookHandle = sanitizeText(formData.get('facebook'), 100) || null;
    const xHandle = sanitizeText(formData.get('x_handle'), 50) || null;

    // Username validation
    const rawUsername = sanitizeText(formData.get('username'), 30) || null;
    let username = rawUsername?.toLowerCase() ?? null;
    if (username) {
      if (!/^[a-z0-9_-]{3,30}$/.test(username)) {
        return {
          error:
            'Username must be 3-30 characters (lowercase letters, numbers, hyphens, underscores).',
        };
      }
      // Check uniqueness
      const { data: existing } = await supabaseAdmin
        .from('member_profiles')
        .select('user_id')
        .eq('username', username)
        .neq('user_id', user.id)
        .maybeSingle();
      if (existing) return { error: 'Username is already taken.' };
    }

    // member_profiles update — no handle columns
    const updates = {
      bio: sanitizeText(formData.get('bio'), 1000) || null,
      semester: sanitizeText(formData.get('semester'), 20) || null,
      join_reason: sanitizeText(formData.get('join_reason'), 1000) || null,
      linkedin: linkedinHandle,
      github: githubHandle,
      facebook: facebookHandle,
      x_handle: xHandle,
      username,
      skills: skills.length > 0 ? skills : null,
      interests: interests.length > 0 ? interests : null,
      updated_at: new Date().toISOString(),
    };

    // NOT NULL columns — only written when the form actually supplied a value,
    // so partial forms (skills, about, handles) never blank them.
    for (const field of ['student_id', 'academic_session', 'department']) {
      const value = sanitizeText(formData.get(field), 100);
      if (value) updates[field] = value;
    }

    if (formData.has('cgpa')) {
      const rawCgpa = sanitizeText(formData.get('cgpa'), 10);
      if (!rawCgpa) {
        updates.cgpa = null;
      } else {
        const cgpa = Number(rawCgpa);
        if (!Number.isFinite(cgpa) || cgpa < 0 || cgpa > 4)
          return { error: 'CGPA must be a number between 0 and 4.' };
        updates.cgpa = cgpa;
      }
    }

    const { error } = await supabaseAdmin
      .from('member_profiles')
      .update(updates)
      .eq('user_id', user.id);

    if (error) {
      console.error('Member profile update error:', error);
      return { error: 'Failed to update profile.' };
    }

    // Save handles to user_handles table (V2 schema)
    const CP_PLATFORM_IDS = [
      'codeforces',
      'atcoder',
      'leetcode',
      'codechef',
      'hackerrank',
      'spoj',
      'cses',
      'vjudge',
      'toph',
      'lightoj',
      'uva',
      'beecrowd',
      'facebookhackercup',
    ];
    const handleMap = Object.fromEntries(
      CP_PLATFORM_IDS.map((id) => [
        id,
        sanitizeText(formData.get(`${id}_handle`), 50) || null,
      ])
    );

    const useV2 = await isV2SchemaAvailable();
    for (const [platform, handle] of Object.entries(handleMap)) {
      if (handle) {
        if (useV2) {
          await upsertUserHandleV2(user.id, platform, handle);
        } else {
          await supabaseAdmin.from('user_handles').upsert(
            {
              user_id: user.id,
              platform,
              handle,
              updated_at: new Date().toISOString(),
            },
            { onConflict: 'user_id,platform' }
          );
        }
      } else {
        // Remove handle if cleared
        if (useV2) {
          await deleteUserHandleV2(user.id, platform);
        } else {
          await supabaseAdmin
            .from('user_handles')
            .delete()
            .eq('user_id', user.id)
            .eq('platform', platform);
        }
      }
    }

    revalidatePath('/account/member/profile');
    revalidatePath('/account/member/problem-solving');
    revalidatePath('/account');
    revalidatePath('/committee');
    revalidateTag('committee');
    if (username) revalidatePath(`/user/${username}`);
    return { success: true };
  } catch (err) {
    console.error('updateMemberProfileAction error:', err);
    return { error: 'An unexpected error occurred.' };
  }
}
