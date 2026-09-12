-- Seed default values for newly-introduced homepage/footer/navigation
-- website_settings keys so the site renders unchanged until an admin edits
-- them. Uses ON CONFLICT DO NOTHING so re-running this migration, or an
-- admin having already set a value, never overwrites existing data.

insert into public.website_settings (key, value, category, description) values
  ('hero_headline_line1', '"CODE."', 'page_content', 'Hero kinetic headline — line 1'),
  ('hero_headline_line2', '"COMPETE."', 'page_content', 'Hero kinetic headline — line 2'),
  ('hero_headline_line3', '"CREATE."', 'page_content', 'Hero kinetic headline — line 3'),
  ('hero_description', '"Join Netrokona University''s premier programming community — compete, build, and grow alongside passionate engineers."', 'page_content', 'Hero subheadline paragraph'),
  ('hero_scroll_label', '"Scroll"', 'page_content', 'Hero scroll indicator label'),
  ('hero_roadmap_nodes', '[]'::jsonb, 'page_content', '3D globe node label/description overrides (matched by roadmap slug); empty means use code defaults'),

  ('about_image_url', '"/about.jpg"', 'about', 'About section image URL'),
  ('about_badge_year', '"2025"', 'about', 'About section Est. badge year'),
  ('about_university_name', '"Netrokona University"', 'about', 'About section image overlay university name'),
  ('about_overlay_caption', '"Programming\nClub"', 'about', 'About section image overlay caption'),
  ('about_mission_label', '"Mission"', 'about', 'About section mission card heading'),
  ('about_vision_label', '"Vision"', 'about', 'About section vision card heading'),
  ('about_cta_label', '"Learn More"', 'about', 'About section CTA button label'),
  ('member_count', '""', 'about', 'Member count shown next to the "Active" chip'),

  ('homepage_join_next_cohort_label', '"/// Next cohort"', 'page_content', 'Join section CTA eyebrow label'),
  ('homepage_join_talk_to_us_label', '"Or talk to us →"', 'page_content', 'Join section secondary link label'),

  ('footer_explore_heading', '"Explore"', 'footer', 'Footer "Explore" column heading'),
  ('footer_resources_heading', '"Resources"', 'footer', 'Footer "Resources" column heading'),
  ('site_navigation', '{}'::jsonb, 'footer', 'Site navigation structure (main links/dropdowns, CTA, footer link groups); empty means use code defaults'),

  ('homepage_achievements_view_details_label', '"View Details"', 'page_content', 'Featured achievement "View Details" link label'),
  ('homepage_achievements_stat_label_1', '"Achievements"', 'page_content', 'Achievements stat grid — label 1'),
  ('homepage_achievements_stat_label_2', '"Medalists"', 'page_content', 'Achievements stat grid — label 2'),
  ('homepage_achievements_stat_label_3', '"Participations"', 'page_content', 'Achievements stat grid — label 3'),
  ('homepage_achievements_stat_label_4', '"Years Active"', 'page_content', 'Achievements stat grid — label 4'),

  ('blogs_author_label', '"Author"', 'page_content', 'Blog card "Author" field label'),
  ('blogs_default_author_name', '"NEUPC Team"', 'page_content', 'Default author name when a blog post has none')
on conflict (key) do nothing;
