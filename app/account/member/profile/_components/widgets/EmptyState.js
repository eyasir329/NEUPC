'use client';

export function EmptyState({ message }) {
  return (
    <div
      className="flex h-full flex-1 flex-col items-center justify-center p-8 py-12 text-center"
      id="empty-state"
    >
      <svg
        className="mb-3 h-14 w-14 text-neutral-700/80"
        viewBox="0 0 64 64"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M32 6V12" />
        <path d="M48 12L44 16" />
        <path d="M16 12L20 16" />

        <path d="M12 28L18 48H46L52 28" />
        <path d="M10 28H54" strokeWidth="2" />
        <path d="M26 34H38" strokeWidth="1.8" />
        <path d="M28 34C28 36.2 29.8 38 32 38C34.2 38 36 36.2 36 34" />

        <path d="M20 48L24 40H40L44 48" strokeDasharray="2 2" />
      </svg>
      <span className="font-sans text-xs font-medium text-neutral-500" id="empty-state-label">
        {message}
      </span>
    </div>
  );
}
