/**
 * @file Field specs and row renderers for the member profile CV sections.
 *   Field `name` values must match the SECTIONS spec in
 *   member-sections-actions.js, which is what actually persists them.
 * @module sectionSpecs
 */

const fmtMonth = (value) =>
  value
    ? new Date(value).toLocaleDateString('en-US', {
        month: 'short',
        year: 'numeric',
      })
    : '';

/** "Jan 2024 — Present" / "Jun — Nov 2023" / "" */
function period(start, end, isCurrent) {
  const from = fmtMonth(start);
  const to = isCurrent ? 'Present' : fmtMonth(end);
  if (!from && !to) return '';
  return [from, to].filter(Boolean).join(' — ');
}

const Meta = ({ children }) =>
  children ? (
    <div className="mt-0.5 text-[10px] font-medium text-zinc-500">
      {children}
    </div>
  ) : null;

const Title = ({ children }) => (
  <div className="text-xs font-bold text-zinc-200">{children}</div>
);

const Desc = ({ children }) =>
  children ? (
    <p className="mt-1.5 text-[11px] leading-relaxed text-zinc-400">
      {children}
    </p>
  ) : null;

const Tags = ({ values }) =>
  values?.length ? (
    <div className="mt-2 flex flex-wrap gap-1.5">
      {values.map((t, i) => (
        <span
          key={i}
          className="rounded border border-[#7C5CFF]/20 bg-[#7C5CFF]/10 px-1.5 py-0.5 font-mono text-[9.5px] text-[#c4b5fd] uppercase"
        >
          {t}
        </span>
      ))}
    </div>
  ) : null;

/* ── Projects ─────────────────────────────────────────────────────────── */

export const PROJECT_FIELDS = [
  { name: 'title', label: 'Project Title', placeholder: 'e.g. DSA Sandbox' },
  {
    name: 'url',
    label: 'Repository / Live URL',
    placeholder: 'https://github.com/…',
  },
  {
    name: 'tags',
    label: 'Tech Stack',
    placeholder: 'React, Canvas, TypeScript',
    hint: 'Comma-separated',
    full: true,
  },
  {
    name: 'description',
    label: 'Description',
    type: 'textarea',
    placeholder: 'What does it do, and what did you build?',
    full: true,
  },
];

export function renderProject(item) {
  return (
    <>
      <div className="flex items-center gap-2">
        <Title>{item.title}</Title>
        {item.url && (
          <a
            href={item.url}
            target="_blank"
            rel="noreferrer"
            className="font-mono text-[10px] text-[#B6F36B]/70 hover:text-[#B6F36B]"
          >
            open ↗
          </a>
        )}
      </div>
      <Desc>{item.description}</Desc>
      <Tags values={item.tags} />
    </>
  );
}

/* ── Work experience ──────────────────────────────────────────────────── */

export const EXPERIENCE_FIELDS = [
  { name: 'role', label: 'Role', placeholder: 'e.g. Full-Stack Developer' },
  {
    name: 'organization',
    label: 'Organization',
    placeholder: 'e.g. TechNovation Labs',
  },
  {
    name: 'employment_type',
    label: 'Type',
    placeholder: 'Internship / Part-time / Full-time',
  },
  { name: 'location', label: 'Location', placeholder: 'e.g. Dhaka' },
  { name: 'start_date', label: 'Start Date', type: 'date' },
  { name: 'end_date', label: 'End Date', type: 'date' },
  {
    name: 'is_current',
    label: 'Currently Here',
    type: 'checkbox',
    hint: 'I currently work here',
  },
  {
    name: 'skills',
    label: 'Skills Used',
    placeholder: 'React, Node.js, AWS',
    hint: 'Comma-separated',
  },
  {
    name: 'description',
    label: 'Description',
    type: 'textarea',
    placeholder: 'What did you work on?',
    full: true,
  },
];

export function renderExperience(item) {
  return (
    <>
      <Title>{item.role}</Title>
      <Meta>
        {[
          item.organization,
          item.employment_type,
          item.location,
          period(item.start_date, item.end_date, item.is_current),
        ]
          .filter(Boolean)
          .join(' · ')}
      </Meta>
      <Desc>{item.description}</Desc>
      <Tags values={item.skills} />
    </>
  );
}

/* ── Research ─────────────────────────────────────────────────────────── */

export const RESEARCH_FIELDS = [
  {
    name: 'role',
    label: 'Role',
    placeholder: 'e.g. Undergraduate Research Assistant',
  },
  {
    name: 'institution',
    label: 'Institution',
    placeholder: 'e.g. University of Netrokona, CSE',
  },
  { name: 'start_date', label: 'Start Date', type: 'date' },
  { name: 'end_date', label: 'End Date', type: 'date' },
  {
    name: 'is_current',
    label: 'Ongoing',
    type: 'checkbox',
    hint: 'This is ongoing',
  },
  {
    name: 'description',
    label: 'Focus / Abstract',
    type: 'textarea',
    placeholder: 'What are you researching?',
    full: true,
  },
];

export function renderResearch(item) {
  return (
    <>
      <Title>{item.role}</Title>
      <Meta>
        {[
          item.institution,
          period(item.start_date, item.end_date, item.is_current),
        ]
          .filter(Boolean)
          .join(' · ')}
      </Meta>
      <Desc>{item.description}</Desc>
    </>
  );
}

/* ── Publications ─────────────────────────────────────────────────────── */

export const PUBLICATION_FIELDS = [
  { name: 'title', label: 'Title', placeholder: 'Paper title', full: true },
  { name: 'venue', label: 'Journal / Conference', placeholder: 'e.g. IEEE ICACC' },
  {
    name: 'status',
    label: 'Status',
    placeholder: 'Published / Accepted / Under Review',
  },
  { name: 'published_date', label: 'Date', type: 'date' },
  { name: 'url', label: 'DOI / URL', placeholder: 'https://doi.org/…' },
];

export function renderPublication(item) {
  return (
    <>
      <div className="flex items-center gap-2">
        <Title>{item.title}</Title>
        {item.url && (
          <a
            href={item.url}
            target="_blank"
            rel="noreferrer"
            className="font-mono text-[10px] text-[#B6F36B]/70 hover:text-[#B6F36B]"
          >
            link ↗
          </a>
        )}
      </div>
      <Meta>
        {[item.venue, fmtMonth(item.published_date), item.status]
          .filter(Boolean)
          .join(' · ')}
      </Meta>
    </>
  );
}

/* ── References ───────────────────────────────────────────────────────── */

export const REFERENCE_FIELDS = [
  { name: 'name', label: 'Name', placeholder: 'e.g. Dr. Ashraful Islam' },
  {
    name: 'designation',
    label: 'Designation',
    placeholder: 'e.g. Professor & Dept. Head',
  },
  {
    name: 'institution',
    label: 'Institution',
    placeholder: 'e.g. CSE, University of Netrokona',
  },
  { name: 'email', label: 'Email', type: 'email', placeholder: 'name@uni.edu' },
  { name: 'phone', label: 'Phone', placeholder: '+880 1XXX XXXXXX' },
];

export function renderReference(item) {
  return (
    <>
      <Title>{item.name}</Title>
      <Meta>
        {[item.designation, item.institution].filter(Boolean).join(' · ')}
      </Meta>
      <Meta>{[item.email, item.phone].filter(Boolean).join(' · ')}</Meta>
    </>
  );
}
