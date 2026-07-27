/**
 * @file Roadmap comment server actions — add, edit, delete own comment.
 * @module roadmap-comment-actions
 *
 * Mirrors the blog comment actions. All access goes through the service-role
 * client because roadmap_comments has RLS enabled with no policies; ownership
 * is enforced here via the user_id filters.
 */

'use server';

import { supabaseAdmin } from '@/app/_lib/integrations/supabase';
import { revalidatePath } from 'next/cache';
import { auth } from '@/app/_lib/auth/auth';
import { getUserByEmail } from '@/app/_lib/services/data-service';

const MAX_LEN = 2000;

export async function addRoadmapCommentAction(formData) {
  const session = await auth();
  if (!session?.user?.email)
    return { error: 'You must be signed in to comment.' };

  const roadmapId = formData.get('roadmapId');
  const content = formData.get('content')?.trim();
  const parentId = formData.get('parentId') || null;

  if (!roadmapId) return { error: 'Roadmap ID is required.' };
  if (!content || content.length < 2) return { error: 'Comment is too short.' };
  if (content.length > MAX_LEN)
    return { error: `Comment must be under ${MAX_LEN} characters.` };

  const user = await getUserByEmail(session.user.email);
  if (!user?.id) return { error: 'User account not found.' };

  const { data, error } = await supabaseAdmin
    .from('roadmap_comments')
    .insert([
      {
        roadmap_id: roadmapId,
        user_id: user.id,
        parent_id: parentId,
        content,
        is_approved: true,
      },
    ])
    .select('*, users(id, full_name, avatar_url)')
    .single();

  if (error) return { error: error.message };
  revalidatePath('/roadmaps', 'layout');
  return { comment: data };
}

export async function editRoadmapCommentAction(formData) {
  const session = await auth();
  if (!session?.user?.email) return { error: 'You must be signed in.' };

  const id = formData.get('id');
  const content = formData.get('content')?.trim();

  if (!id) return { error: 'Comment ID is required.' };
  if (!content || content.length < 2) return { error: 'Comment is too short.' };
  if (content.length > MAX_LEN)
    return { error: `Comment must be under ${MAX_LEN} characters.` };

  const user = await getUserByEmail(session.user.email);
  if (!user?.id) return { error: 'User account not found.' };

  const { data, error } = await supabaseAdmin
    .from('roadmap_comments')
    .update({ content, updated_at: new Date().toISOString() })
    .eq('id', id)
    .eq('user_id', user.id)
    .select('*, users(id, full_name, avatar_url)')
    .single();

  if (error) return { error: error.message };
  revalidatePath('/roadmaps', 'layout');
  return { comment: data };
}

export async function deleteOwnRoadmapCommentAction(formData) {
  const session = await auth();
  if (!session?.user?.email) return { error: 'You must be signed in.' };

  const id = formData.get('id');
  if (!id) return { error: 'Comment ID is required.' };

  const user = await getUserByEmail(session.user.email);
  if (!user?.id) return { error: 'User account not found.' };

  const { error } = await supabaseAdmin
    .from('roadmap_comments')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id);

  if (error) return { error: error.message };
  revalidatePath('/roadmaps', 'layout');
  return { success: true };
}
