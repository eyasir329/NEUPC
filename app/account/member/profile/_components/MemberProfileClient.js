/**
 * @file Member profile — full-fidelity port of the developer-profile
 *   reference project's dashboard layout, re-themed to NEUPC's existing
 *   dark/#B6F36B palette. ProfileShell renders the identity header, CP
 *   platform strip, and the sticky sidebar/main dashboard grid; this file
 *   composes the ported widgets into that grid in the same order as the
 *   reference's App.tsx.
 *
 * All content is demo data (see demoProfileData.js) — nothing here reads
 * from or writes to the database yet.
 *
 * @module MemberProfileClient
 */

'use client';

import { useState } from 'react';
import ProfileShell from './ProfileShell';
import { DEMO_PROFILE } from './demoProfileData';

import { CareerObjectiveSidebarWidget } from './widgets/CareerObjectiveSidebarWidget';
import { HobbiesAndInterestsWidget } from './widgets/HobbiesAndInterestsWidget';
import { EducationalQualificationsWidget } from './widgets/EducationalQualificationsWidget';
import { ReferencesSidebarWidget } from './widgets/ReferencesSidebarWidget';
import { DailyTodoWidget } from './widgets/DailyTodoWidget';
import { CourseWatchTimeWidget } from './widgets/CourseWatchTimeWidget';

import { SubmissionHeatmap } from './widgets/SubmissionHeatmap';
import { DSAProgressCard } from './widgets/DSAProgressCard';
import { SubjectMasteryWidget } from './widgets/SubjectMasteryWidget';
import { TopicStatisticsWidget } from './widgets/TopicStatisticsWidget';
import { ContestCredentialsWidget } from './widgets/ContestCredentialsWidget';
import { AchievementsWidget } from './widgets/AchievementsWidget';
import { WorkExperienceWidget } from './widgets/WorkExperienceWidget';
import { ResearchAndPublicationsWidget } from './widgets/ResearchAndPublicationsWidget';
import { OfflineParticipationWidget } from './widgets/OfflineParticipationWidget';
import { ProjectsWidget } from './widgets/ProjectsWidget';
import { CredentialsAndCommunityWidget } from './widgets/CredentialsAndCommunityWidget';
import { ExtracurricularAndHobbiesWidget } from './widgets/ExtracurricularAndHobbiesWidget';

export default function MemberProfileClient({ user }) {
  const p = DEMO_PROFILE;
  const [dsaPlatform, setDsaPlatform] = useState('leetcode');
  const [heatmapPlatform, setHeatmapPlatform] = useState('leetcode');

  return (
    <ProfileShell
      user={user}
      slots={{
        sidebarExtra: (
          <>
            <CareerObjectiveSidebarWidget careerObjective={p.careerObjective} />
            <DailyTodoWidget todos={p.todolist} />
            <CourseWatchTimeWidget courses={p.courses} />
            <HobbiesAndInterestsWidget
              hobbies={p.hobbies}
              areasOfInterest={p.areasOfInterest}
            />
            <EducationalQualificationsWidget education={p.education} />
            <ReferencesSidebarWidget references={p.references} />
          </>
        ),
        main: (
          <>
            <SubmissionHeatmap
              activity={p.activity}
              username={p.username}
              handles={p.competitiveHandles}
              activePlatform={heatmapPlatform}
              setActivePlatform={setHeatmapPlatform}
            />

            <div className="fluid-pair items-stretch">
              <DSAProgressCard
                dsa={p.dsa}
                handles={p.competitiveHandles}
                activePlatform={dsaPlatform}
                setActivePlatform={setDsaPlatform}
              />
              <TopicStatisticsWidget topics={p.topicStats} />
            </div>

            <div className="fluid-pair items-start">
              <ContestCredentialsWidget contests={p.contests} />
              <AchievementsWidget achievements={p.achievements} />
            </div>

            <SubjectMasteryWidget subjectProgress={p.subjectProgress} />

            <div className="fluid-pair items-start">
              <WorkExperienceWidget items={p.workExperience} />
              <OfflineParticipationWidget items={p.offlineParticipation} />
            </div>

            <ResearchAndPublicationsWidget
              research={p.researchExperience}
              publications={p.publications}
            />

            <ProjectsWidget projects={p.projects} />

            <CredentialsAndCommunityWidget
              certificates={p.certificates}
              participation={p.participation}
            />

            <ExtracurricularAndHobbiesWidget
              extracurriculars={p.extracurriculars}
            />
          </>
        ),
      }}
    />
  );
}
