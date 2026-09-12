import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'http://127.0.0.1:54321',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImV4cCI6MTk4MzgxMjk5Nn0.EGIM96RAZx35lJzdJsyH-qQwv8Hdp7fsn3W0YpN81IU'
);

const settingsToSeed = [
  {
    key: 'hero_welcome_text',
    value: 'DEPARTMENT OF COMPUTER SCIENCE AND ENGINEERING · NETROKONA UNIVERSITY, NETROKONA, BANGLADESH',
    category: 'page_content',
    description: 'Text shown before the site name in the hero',
  },
  {
    key: 'hero_join_label',
    value: 'JOIN THE CLUB →',
    category: 'page_content',
    description: 'Hero section join button label',
  },
  {
    key: 'hero_learn_more_label',
    value: 'VIEW EVENTS',
    category: 'page_content',
    description: 'Hero section learn more button label',
  },
  {
    key: 'homepage_about_badge',
    value: 'IDENTITY / 001',
    category: 'page_content',
    description: 'Homepage about section badge text',
  },
  {
    key: 'homepage_about_title',
    value: 'WHO WE ARE',
    category: 'page_content',
    description: 'Homepage about section title',
  },
  {
    key: 'homepage_events_badge',
    value: 'ACTIVITY FEED / 002',
    category: 'page_content',
    description: 'Homepage events section badge text',
  },
  {
    key: 'homepage_events_title',
    value: 'RECENT EVENTS',
    category: 'page_content',
    description: 'Homepage events section title',
  },
  {
    key: 'homepage_events_cta',
    value: 'VIEW ALL →',
    category: 'page_content',
    description: 'Homepage events section CTA button text',
  },
  {
    key: 'homepage_achievements_badge',
    value: 'RECOGNITION / 003',
    category: 'page_content',
    description: 'Homepage achievements section badge text',
  },
  {
    key: 'homepage_achievements_title',
    value: 'HALL OF VICTORIES',
    category: 'page_content',
    description: 'Homepage achievements section title',
  },
  {
    key: 'homepage_achievements_subtitle',
    value: 'Our members compete and win at national and international programming contests.',
    category: 'page_content',
    description: 'Homepage achievements section subtitle',
  },
  {
    key: 'homepage_blogs_badge',
    value: 'KNOWLEDGE BASE / 004',
    category: 'page_content',
    description: 'Homepage blog section badge text',
  },
  {
    key: 'homepage_blogs_title',
    value: 'KNOWLEDGE BASE',
    category: 'page_content',
    description: 'Homepage blog section title',
  },
  {
    key: 'homepage_blogs_cta',
    value: 'VIEW ALL POSTS →',
    category: 'page_content',
    description: 'Homepage blog section CTA button text',
  },
  {
    key: 'homepage_join_badge',
    value: 'MEMBERSHIP',
    category: 'page_content',
    description: 'Homepage join section badge text',
  },
  {
    key: 'homepage_join_title',
    value: 'BECOME A MEMBER',
    category: 'page_content',
    description: 'Homepage join section title',
  },
  {
    key: 'homepage_join_cta_title',
    value: 'READY TO COMPETE AT THE HIGHEST LEVEL?',
    category: 'page_content',
    description: 'Homepage join CTA title',
  },
  {
    key: 'homepage_join_cta_description',
    value: 'Applications are open. Submit once, and our committee reviews within a week.',
    category: 'page_content',
    description: 'Homepage join CTA description',
  },
  {
    key: 'homepage_join_cta_button',
    value: 'Apply now',
    category: 'page_content',
    description: 'Homepage join CTA button text',
  }
];

async function main() {
  const rows = settingsToSeed.map((s) => ({
    key: s.key,
    value: s.value,
    category: s.category,
    description: s.description || null,
    updated_at: new Date().toISOString(),
  }));

  const { error } = await supabase
    .from('website_settings')
    .upsert(rows, { onConflict: 'key' });

  if (error) throw error;
  console.log(`Successfully seeded ${rows.length} website settings!`);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
