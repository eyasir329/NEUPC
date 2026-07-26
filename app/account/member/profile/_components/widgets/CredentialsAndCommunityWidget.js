'use client';

import { Award, User, ExternalLink } from 'lucide-react';
import {
  GlassCard,
  WidgetHeader,
  WidgetCount,
  WidgetEmpty,
  ItemCard,
  Meta,
} from './WidgetKit';

export function CredentialsAndCommunityWidget({ certificates, participation }) {
  const certificatesList = certificates || [];
  const participationList = participation || [];

  return (
    <div className="fluid-pair text-left" id="credentials-involvement">
      <GlassCard
        padding=""
        className="relative flex min-w-0 flex-col overflow-hidden p-5 sm:p-6"
        id="verifiable-credentials-card"
      >
        <div className="pointer-events-none absolute -top-10 -right-10 h-32 w-32 rounded-full bg-amber-500/8 blur-3xl" />
        <div className="relative">
          <WidgetHeader
            icon={Award}
            title="Verifiable Credentials"
            right={
              certificatesList.length > 0 ? (
                <WidgetCount>{certificatesList.length}</WidgetCount>
              ) : null
            }
          />

          {certificatesList.length > 0 ? (
            <div className="fluid-grid fluid-grid-sm">
              {certificatesList.map((cert) => (
                <ItemCard key={cert.id}>
                  <h5 className="text-base leading-snug font-bold text-neutral-100">
                    {cert.title}
                  </h5>
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                    <Meta>{cert.issuer}</Meta>
                    <span className="text-neutral-700">•</span>
                    <Meta>{cert.date}</Meta>
                  </div>
                  {cert.url && (
                    <a
                      href={cert.url}
                      target="_blank"
                      rel="noreferrer"
                      className="-mx-1 mt-2 inline-flex min-h-11 items-center gap-1.5 px-1 font-mono text-xs font-bold text-[#B6F36B] transition-colors hover:text-[#c8f78a]"
                    >
                      Verify credential <ExternalLink size={12} />
                    </a>
                  )}
                </ItemCard>
              ))}
            </div>
          ) : (
            <WidgetEmpty
              icon={Award}
              title="No credentials listed."
              hint="Certificates you add will appear here."
            />
          )}
        </div>
      </GlassCard>

      <GlassCard
        padding=""
        className="relative flex min-w-0 flex-col overflow-hidden p-5 sm:p-6"
        id="volunteering-community-card"
      >
        <div className="pointer-events-none absolute -top-10 -right-10 h-32 w-32 rounded-full bg-sky-500/8 blur-3xl" />
        <div className="relative">
          <WidgetHeader
            icon={User}
            title="Community & Volunteering"
            accent="sky"
            right={
              participationList.length > 0 ? (
                <WidgetCount accent="sky">
                  {participationList.length}
                </WidgetCount>
              ) : null
            }
          />

          {participationList.length > 0 ? (
            <div className="fluid-grid fluid-grid-sm">
              {participationList.map((part) => (
                <ItemCard key={part.id}>
                  <h5 className="text-base leading-snug font-bold text-neutral-100">
                    {part.title}
                  </h5>
                  <p className="mt-1 text-sm text-neutral-400">{part.event}</p>
                  <Meta className="mt-1.5">{part.date}</Meta>
                </ItemCard>
              ))}
            </div>
          ) : (
            <WidgetEmpty
              icon={User}
              title="No events registered yet."
              hint="Volunteering and community roles will appear here."
            />
          )}
        </div>
      </GlassCard>
    </div>
  );
}
