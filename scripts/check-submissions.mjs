import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'http://127.0.0.1:54321',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImV4cCI6MTk4MzgxMjk5Nn0.EGIM96RAZx35lJzdJsyH-qQwv8Hdp7fsn3W0YpN81IU'
);

async function main() {
  const SELECT_FRAGMENT = `
    *,
    users!user_id (
      id,
      full_name,
      email,
      avatar_url,
      member_profiles!user_id (
        student_id,
        academic_session
      )
    ),
    lessons (
      id,
      title,
      exam_type,
      exam_questions,
      description
    )
  `;

  const { data, error } = await supabase
    .from('exam_submissions')
    .select(SELECT_FRAGMENT);

  if (error) {
    console.error('Error fetching submissions:', error);
    return;
  }

  console.log('Total submissions:', data.length);
  if (data.length > 0) {
    console.log('First submission lessons structure:', JSON.stringify(data[0].lessons, null, 2));
    console.log('First submission submitted_answers structure:', JSON.stringify(data[0].submitted_answers, null, 2));
  } else {
    console.log('No submissions found in DB.');
  }
}

main().catch(console.error);
