import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'http://127.0.0.1:54321',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImV4cCI6MTk4MzgxMjk5Nn0.EGIM96RAZx35lJzdJsyH-qQwv8Hdp7fsn3W0YpN81IU'
);

async function main() {
  const { data: userRoles, error: urErr } = await supabase
    .from('user_roles')
    .select('user_id, roles!inner(name)')
    .eq('roles.name', 'admin');
  if (urErr) throw urErr;

  if (!userRoles || userRoles.length === 0) {
    console.log('No admin roles found.');
    return;
  }

  const userIds = userRoles.map(ur => ur.user_id);
  const { data: users, error: uErr } = await supabase
    .from('users')
    .select('id, email, full_name, account_status')
    .in('id', userIds);
  if (uErr) throw uErr;

  console.log('Admin Users:');
  console.log(JSON.stringify(users, null, 2));
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
