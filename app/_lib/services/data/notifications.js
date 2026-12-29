/**
 * @file notifications data-access — split from the data-service module.
 */

import { supabase } from '@/app/_lib/integrations/supabase';

// Get notifications for a user.
export async function getUserNotifications(userId, limit = 20) {
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw new Error(error.message);
  return data;
}

// Get unread notifications for a user.
export async function getUnreadNotifications(userId) {
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .eq('user_id', userId)
    .eq('is_read', false)
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return data;
}

// Get count of unread notifications.
export async function getUnreadNotificationsCount(userId) {
  const { count, error } = await supabase
    .from('notifications')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('is_read', false);
  if (error) throw new Error(error.message);
  return count || 0;
}

// Create a notification.
export async function createNotification(notificationData) {
  const { data, error } = await supabase
    .from('notifications')
    .insert([notificationData])
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data;
}

/**
 * Maps a notification category to the users.notification_prefs key that
 * controls it. Categories absent from this map are always delivered —
 * direct messages and account/security notices are not opt-out.
 */
const CATEGORY_PREF_KEY = {
  event: 'eventReminders',
  notice: 'notices',
  achievement: 'achievements',
  discussion: 'discussionReplies',
  digest: 'weeklyDigest',
};

/**
 * Create a notification only if the recipient has not opted out of its
 * category. This is the preference-aware entry point — prefer it over
 * calling createNotification directly, so users.notification_prefs is
 * actually honoured at send time.
 *
 * @param {string} userId — recipient.
 * @param {object} notification — { title, message, notification_type, link }.
 * @param {object} [options]
 * @param {string} [options.category] — key of CATEGORY_PREF_KEY; omit for
 *   always-deliver notifications (DMs, security).
 * @returns {Promise<object|null>} the row, or null when suppressed.
 */
export async function notifyUser(userId, notification, { category } = {}) {
  if (!userId) return null;

  const prefKey = CATEGORY_PREF_KEY[category];
  if (prefKey) {
    const { data: user, error } = await supabase
      .from('users')
      .select('notification_prefs')
      .eq('id', userId)
      .single();

    // Fail open: a lookup error must not silently swallow the notification.
    if (!error && user?.notification_prefs?.[prefKey] === false) return null;
  }

  return createNotification({
    user_id: userId,
    is_read: false,
    notification_type: 'info',
    ...notification,
  });
}

// Mark a notification as read.
export async function markNotificationAsRead(id, userId) {
  const { data, error } = await supabase
    .from('notifications')
    .update({ is_read: true, read_at: new Date().toISOString() })
    .eq('id', id)
    .eq('user_id', userId)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data;
}

// Mark all notifications as read for a user.
export async function markAllNotificationsAsRead(userId) {
  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true, read_at: new Date().toISOString() })
    .eq('user_id', userId)
    .eq('is_read', false);
  if (error) throw new Error(error.message);
  return { success: true };
}

// Delete a notification.
export async function deleteNotification(id, userId) {
  const { error } = await supabase
    .from('notifications')
    .delete()
    .eq('id', id)
    .eq('user_id', userId);
  if (error) throw new Error(error.message);
  return { success: true };
}
