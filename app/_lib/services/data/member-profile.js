/**
 * @file Member profile data-access — fetches the member's profile row,
 *   judge handles (with ratings), problem-solving stats and daily
 *   activity history for the profile page. All values come from live
 *   DB rows — no placeholders.
 */

import { supabaseAdmin } from '@/app/_lib/integrations/supabase';

/**
 * Fetch the member-profile aggregates in one round of parallel queries.
 *
 * @param {string} userId - users.id of the authenticated member.
 */
export async function getMemberProfileData(userId) {
  const [
    { data: memberProfile },
    { data: handles },
    { data: userStats },
    { data: dailyActivity },
  ] = await Promise.all([
    supabaseAdmin
      .from('member_profiles')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle(),
    supabaseAdmin
      .from('user_handles')
      .select('handle, rating, max_rating, platform:platform_id(code, name)')
      .eq('user_id', userId),
    supabaseAdmin
      .from('user_stats')
      .select(
        'total_solved, easy_solved, medium_solved, hard_solved, current_streak, longest_streak, total_submissions'
      )
      .eq('user_id', userId)
      .maybeSingle(),
    supabaseAdmin
      .from('user_daily_activity')
      .select('activity_date, problems_solved')
      .eq('user_id', userId)
      .order('activity_date', { ascending: true }),
  ]);

  return {
    memberProfile: memberProfile || null,
    handles: handles || [],
    userStats: userStats || null,
    dailyActivity: dailyActivity || [],
  };
}

/**
 * Fetch the CV-style profile sections (projects, experience, research,
 * publications, references) plus offline contest participation.
 *
 * @param {string} userId - users.id of the member.
 */
export async function getMemberProfileSections(userId) {
  const [
    { data: projects },
    { data: experience },
    { data: research },
    { data: publications },
    { data: references },
    { data: participations },
  ] = await Promise.all([
    supabaseAdmin
      .from('member_projects')
      .select('*')
      .eq('user_id', userId)
      .order('sort_order', { ascending: true }),
    supabaseAdmin
      .from('member_experience')
      .select('*')
      .eq('user_id', userId)
      .order('sort_order', { ascending: true }),
    supabaseAdmin
      .from('member_research')
      .select('*')
      .eq('user_id', userId)
      .order('sort_order', { ascending: true }),
    supabaseAdmin
      .from('member_publications')
      .select('*')
      .eq('user_id', userId)
      .order('sort_order', { ascending: true }),
    supabaseAdmin
      .from('member_references')
      .select('*')
      .eq('user_id', userId)
      .order('sort_order', { ascending: true }),
    supabaseAdmin
      .from('participation_records')
      .select(
        'id, contest_name, contest_url, category, year, participation_date, result, is_team, team_name, notes'
      )
      .eq('user_id', userId)
      .order('participation_date', { ascending: false }),
  ]);

  return {
    projects: projects || [],
    experience: experience || [],
    research: research || [],
    publications: publications || [],
    references: references || [],
    participations: participations || [],
  };
}
