-- ============================================================================
-- Add missing foreign-key indexes  (Phase 1 — data-tier hardening)
-- ============================================================================
-- Every FK column below had NO supporting index, forcing sequential scans on
-- JOINs and slow cascading updates/deletes. Derived from the schema's FK graph
-- (matches scripts/db/phase0-baseline.sql section 5).
--
-- Docs: docs/architecture/system-design/03-data-tier.md (indexing, P2)
--
-- Safe & idempotent: CONCURRENTLY avoids table locks; IF NOT EXISTS makes
-- re-runs no-ops. NOTE: CREATE INDEX CONCURRENTLY cannot run inside a
-- transaction block — run this migration OUTSIDE an explicit BEGIN/COMMIT
-- (the Supabase SQL editor and `supabase db push` handle this per-statement).
-- Count: 83 indexes.
-- ============================================================================

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_account_messages_sender_id ON public.account_messages (sender_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_achievements_created_by ON public.achievements (created_by);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_admin_profiles_user_id ON public.admin_profiles (user_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_advisor_profiles_user_id ON public.advisor_profiles (user_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_batch_history_archived_by ON public.batch_history (archived_by);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_blog_comments_blog_id ON public.blog_comments (blog_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_blog_comments_parent_id ON public.blog_comments (parent_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_blog_comments_user_id ON public.blog_comments (user_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_bootcamp_help_requests_replied_by ON public.bootcamp_help_requests (replied_by);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_bootcamps_created_by ON public.bootcamps (created_by);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_budget_entries_approved_by ON public.budget_entries (approved_by);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_budget_entries_created_by ON public.budget_entries (created_by);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_budget_entries_event_id ON public.budget_entries (event_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_certificates_achievement_id ON public.certificates (achievement_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_certificates_contest_id ON public.certificates (contest_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_certificates_event_id ON public.certificates (event_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_certificates_issued_by ON public.certificates (issued_by);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_certificates_recipient_id ON public.certificates (recipient_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_chat_participants_last_read_message_id ON public.chat_participants (last_read_message_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_committee_members_position_id ON public.committee_members (position_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_committee_members_user_id ON public.committee_members (user_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_contact_submissions_replied_by ON public.contact_submissions (replied_by);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_contest_participants_user_id ON public.contest_participants (user_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_contests_created_by ON public.contests (created_by);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_discussion_attachments_uploaded_by ON public.discussion_attachments (uploaded_by);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_discussion_threads_last_reply_by ON public.discussion_threads (last_reply_by);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_discussion_threads_resolved_by ON public.discussion_threads (resolved_by);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_discussion_votes_reply_id ON public.discussion_votes (reply_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_discussion_votes_thread_id ON public.discussion_votes (thread_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_event_gallery_event_id ON public.event_gallery (event_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_event_gallery_uploaded_by ON public.event_gallery (uploaded_by);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_event_registrations_user_id ON public.event_registrations (user_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_events_approved_by ON public.events (approved_by);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_events_created_by ON public.events (created_by);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_exam_submissions_graded_by ON public.exam_submissions (graded_by);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_faq_items_created_by ON public.faq_items (created_by);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_gallery_items_event_id ON public.gallery_items (event_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_gallery_items_uploaded_by ON public.gallery_items (uploaded_by);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_join_requests_reviewed_by ON public.join_requests (reviewed_by);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_journey_items_created_by ON public.journey_items (created_by);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_lesson_comments_parent_id ON public.lesson_comments (parent_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_lesson_comments_user_id ON public.lesson_comments (user_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_member_achievements_user_id ON public.member_achievements (user_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_member_profiles_approved_by ON public.member_profiles (approved_by);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_member_statistics_user_id ON public.member_statistics (user_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_mentor_profiles_user_id ON public.mentor_profiles (user_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_mentorship_sessions_bootcamp_id ON public.mentorship_sessions (bootcamp_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_mentorship_sessions_created_by ON public.mentorship_sessions (created_by);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_mentorship_sessions_mentorship_id ON public.mentorship_sessions (mentorship_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_mentorships_mentee_id ON public.mentorships (mentee_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_notices_created_by ON public.notices (created_by);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_participation_records_achievement_id ON public.participation_records (achievement_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_participation_records_created_by ON public.participation_records (created_by);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_participation_records_user_id ON public.participation_records (user_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_rating_history_contest_id ON public.rating_history (contest_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_rating_history_platform_id ON public.rating_history (platform_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_resource_comments_parent_id ON public.resource_comments (parent_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_resource_comments_user_id ON public.resource_comments (user_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_resource_completions_resource_id ON public.resource_completions (resource_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_resource_views_user_id ON public.resource_views (user_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_resources_created_by ON public.resources (created_by);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_roadmaps_created_by ON public.roadmaps (created_by);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_role_permissions_permission_id ON public.role_permissions (permission_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_solutions_language_id ON public.solutions (language_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_solutions_submission_id ON public.solutions (submission_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_submissions_language_id ON public.submissions (language_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_sync_jobs_platform_id ON public.sync_jobs (platform_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_tags_parent_id ON public.tags (parent_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_task_submissions_reviewed_by ON public.task_submissions (reviewed_by);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_task_submissions_user_id ON public.task_submissions (user_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_todo_sections_user_id ON public.todo_sections (user_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_todos_list_id ON public.todos (list_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_unsolved_attempts_language_id ON public.unsolved_attempts (language_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_unsolved_attempts_platform_id ON public.unsolved_attempts (platform_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_user_badges_badge_id ON public.user_badges (badge_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_user_language_stats_language_id ON public.user_language_stats (language_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_user_platform_stats_platform_id ON public.user_platform_stats (platform_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_user_roles_assigned_by ON public.user_roles (assigned_by);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_user_tag_stats_tag_id ON public.user_tag_stats (tag_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_user_tier_stats_difficulty_tier_id ON public.user_tier_stats (difficulty_tier_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_status_changed_by ON public.users (status_changed_by);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_website_settings_updated_by ON public.website_settings (updated_by);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_weekly_tasks_assigned_by ON public.weekly_tasks (assigned_by);
