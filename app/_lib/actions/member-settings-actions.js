/**
 * @file member settings actions
 * @module member-settings-actions
 */

'use server';

import crypto from 'crypto';
import { revalidatePath } from 'next/cache';
import { requireActionAuth } from '@/app/_lib/auth/action-guard';
import { updateUser } from '@/app/_lib/services/data-service';
import { rateLimit } from '@/app/_lib/utils/rate-limiter';

const PREF_KEYS = [
  'eventReminders',
  'notices',
  'achievements',
  'discussionReplies',
  'weeklyDigest',
];

/** Defaults applied when the member has never saved a preference. */
export const MEMBER_DEFAULT_PREFS = {
  eventReminders: true,
  notices: true,
  achievements: true,
  discussionReplies: false,
  weeklyDigest: true,
};

// ── Save notification preferences to users.notification_prefs ────────────────
export async function saveMemberNotificationPrefsAction(prefs) {
  try {
    const auth = await requireActionAuth('member');
    if (auth.error) return { error: auth.error };

    const clean = {};
    for (const key of PREF_KEYS) {
      if (typeof prefs?.[key] === 'boolean') clean[key] = prefs[key];
    }

    await updateUser(auth.user.id, {
      // Merge so keys written by other surfaces survive.
      notification_prefs: { ...(auth.user.notification_prefs || {}), ...clean },
    });

    revalidatePath('/account/member/settings');
    return { success: true };
  } catch (err) {
    console.error('saveMemberNotificationPrefsAction error:', err);
    return { error: 'Failed to save preferences.' };
  }
}

// ── Resend the email-verification link to the member's own address ───────────
export async function resendMemberVerificationAction() {
  try {
    const auth = await requireActionAuth('member');
    if (auth.error) return { error: auth.error };

    if (auth.user.email_verified) {
      return { error: 'Your email address is already verified.' };
    }

    // Sending mail is expensive and abusable — 3 per hour per user.
    const { limited, retryAfterMs } = rateLimit(
      `member-verify:${auth.user.id}`,
      { limit: 3, windowMs: 60 * 60 * 1000 }
    );
    if (limited) {
      const mins = Math.ceil(retryAfterMs / 60000);
      return {
        error: `Too many requests. Try again in ${mins} minute${mins === 1 ? '' : 's'}.`,
      };
    }

    const verificationToken = crypto.randomBytes(32).toString('hex');

    // Only the token is written — account_status is deliberately untouched so
    // an already-active member is never downgraded by requesting a resend.
    await updateUser(auth.user.id, { verification_token: verificationToken });

    const siteUrl =
      process.env.NEXT_PUBLIC_SITE_URL ||
      process.env.NEXTAUTH_URL ||
      'http://localhost:3000';
    const verificationLink = `${siteUrl.replace(/\/$/, '')}/verify-email?token=${encodeURIComponent(verificationToken)}`;

    const { sendActivationEmailForUser } =
      await import('@/app/_lib/services/email-service');
    const result = await sendActivationEmailForUser(
      auth.user.id,
      verificationLink
    );

    if (result?.error) {
      console.error(
        'resendMemberVerificationAction email error:',
        result.error
      );
      return { error: 'Could not send the email right now. Please try again.' };
    }

    revalidatePath('/account/member/settings');
    return { success: true, email: auth.user.email };
  } catch (err) {
    console.error('resendMemberVerificationAction error:', err);
    return { error: 'An unexpected error occurred.' };
  }
}
