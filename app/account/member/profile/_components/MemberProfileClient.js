/**
 * @file Member profile client — TUF-inspired single-column layout.
 *
 *   Renders the takeUforward-style profile shell which composes every
 *   existing widget (DSA progress, heatmap, subjects, contests, projects,
 *   achievements, work, research, credentials, etc.) into a vertical flow.
 *   All demo data + widget internals remain intact.
 *
 * @module MemberProfileClient
 */

'use client';

import TufProfileShell from './TufProfileShell';

export default function MemberProfileClient({ user }) {
  return <TufProfileShell user={user} />;
}
