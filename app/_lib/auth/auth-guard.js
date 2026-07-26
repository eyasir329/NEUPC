/**
 * @file auth guard
 * @module auth-guard
 */

import { auth } from '@/app/_lib/auth/auth';
import { redirect } from 'next/navigation';
import {
  getUserRoles as getCachedUserRoles,
  getCachedUserByEmail,
} from '@/app/_lib/services/data-service';

// Both getters are request-scoped caches in the data layer, so they share a
// single cache identity with the auth() session callback. Wrapping them again
// here would create a second identity and re-run the queries.

/**
 * Centralized auth guard for role-based pages.
 * Handles authentication, role verification, and account status checks.
 *
 * @param {string|string[]} requiredRole - Role(s) required to access the page.
 *   Pass a single role string or an array (user needs at least one).
 * @returns {Promise<{session: object, user: object, userRoles: string[]}>}
 */
export async function requireRole(requiredRole) {
  const session = await auth();
  if (!session?.user?.email) {
    redirect('/login');
  }

  const email = session.user.email;
  let userRoles = [];
  try {
    userRoles = await getCachedUserRoles(email);
  } catch {
    redirect('/account');
  }

  // Support single role or array of roles
  const roles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];
  const hasRole = roles.some((role) => userRoles.includes(role));

  if (!hasRole) {
    redirect('/account');
  }

  let user = null;
  try {
    user = await getCachedUserByEmail(email);
  } catch {
    redirect('/account');
  }

  // Only account_status gates access — is_online is a heartbeat/presence flag,
  // not a security gate. Checking it here would kick users out immediately
  // after login before the first heartbeat fires.
  if (user?.account_status !== 'active') {
    redirect('/account');
  }

  return { session, user, userRoles };
}

/**
 * Lightweight auth check — validates authentication only.
 * Use in pages that don't need role checking (e.g., /account hub).
 *
 * @returns {Promise<{session: object, user: object, userRoles: string[]}>}
 */
export async function requireAuth() {
  const session = await auth();
  if (!session?.user?.email) {
    redirect('/login');
  }

  const email = session.user.email;
  const [user, userRoles] = await Promise.all([
    getCachedUserByEmail(email).catch(() => null),
    getCachedUserRoles(email).catch(() => []),
  ]);

  return { session, user, userRoles };
}

// Re-export cached getters for pages that need user data without full guard
export { getCachedUserByEmail, getCachedUserRoles };
