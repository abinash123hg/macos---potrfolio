import React, { useState } from 'react';
import { GraduationCap, BookOpen, MapPin, Award } from 'lucide-react';
import {
  StudioScreen,
  StudioTopBar,
  StudioHeadline,
  StudioSection,
  StudioCard,
  StudioChip,
  StudioStatStrip,
  StudioButton,
  StudioTab
} from '../components/studio';
import { PORTFOLIO_DATA } from '../data/portfolio';
import { useOSStore } from '../store/useOSStore';

const TABS: StudioTab[] = [
  { id: 'degree', label: 'Degree', icon: <GraduationCap /> },
  { id: 'study', label: 'Study', icon: <BookOpen /> },
  { id: 'campus', label: 'Campus', icon: <MapPin /> }
];

export const EducationApp: React.FC = () => {
  const { openApp } = useOSStore();
  const [tab, setTab] = useState('degree');
  const entries = PORTFOLIO_DATA.education;

  return (
    <StudioScreen tabs={TABS} activeTab={tab} onTabChange={setTab}>
      <StudioTopBar />

      {tab === 'degree' && (
        <>
          <StudioHeadline title="Education" caption="Degree, grades, and the years either side." />

          <StudioStatStrip
            stats={[
              { value: '9.01', label: 'CGPA' },
              { value: '2028', label: 'Graduating' },
              { value: String(entries.length), label: 'Programmes' }
            ]}
          />

          {entries.map((entry) => (
            <StudioCard key={entry.id} className="flex flex-col gap-3">
              <div className="flex items-start gap-3">
                <span className="st-row__lead">
                  <GraduationCap size={18} strokeWidth={1.8} />
                </span>
                <div className="flex flex-1 flex-col gap-0.5">
                  <h2 className="st-heading">{entry.degree}</h2>
                  <span className="st-caption">{entry.institution}</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                <StudioChip>{entry.period}</StudioChip>
                {entry.cgpa ? <StudioChip active>CGPA {entry.cgpa}</StudioChip> : null}
              </div>

              {entry.specialization ? (
                <>
                  <div className="st-divider" />
                  <p className="st-body">{entry.specialization}</p>
                </>
              ) : null}
            </StudioCard>
          ))}
        </>
      )}

      {tab === 'study' && (
        <>
          <StudioHeadline title="What is studied" caption="Coursework and the topics the degree is built around." />

          <StudioSection title="Specialisation">
            <div className="flex flex-wrap gap-1.5">
              {(entries[0]?.specialization ?? 'Computer Science').split(/[,&]/).map((part) => (
                <StudioChip key={part}>{part.trim()}</StudioChip>
              ))}
            </div>
          </StudioSection>

          <StudioSection title="Focus areas">
            <StudioCard padded={false}>
              {(entries[0]?.focus ?? '')
                .split(',')
                .filter(Boolean)
                .map((topic) => (
                  <div key={topic} className="st-row">
                    <span className="st-row__body">
                      <span className="st-row__title">{topic.trim()}</span>
                    </span>
                  </div>
                ))}
            </StudioCard>
          </StudioSection>

          <StudioButton full icon={<Award size={16} strokeWidth={1.8} />} onClick={() => openApp('certifications')}>
            Credentials earned alongside
          </StudioButton>
        </>
      )}

      {tab === 'campus' && (
        <>
          <StudioHeadline title="Centurion University" caption="Bhubaneswar, Odisha. B.Tech in Computer Science and Engineering." />

          <StudioCard padded={false}>
            <div className="st-row">
              <span className="st-row__lead">
                <MapPin size={17} strokeWidth={1.8} />
              </span>
              <span className="st-row__body">
                <span className="st-row__title">Campus</span>
                <span className="st-row__caption">{entries[0]?.location ?? 'Bhubaneswar, Odisha, India'}</span>
              </span>
            </div>
            <div className="st-row">
              <span className="st-row__lead">
                <GraduationCap size={17} strokeWidth={1.8} />
              </span>
              <span className="st-row__body">
                <span className="st-row__title">Programme</span>
                <span className="st-row__caption">{entries[0]?.degree}</span>
              </span>
            </div>
            <div className="st-row">
              <span className="st-row__lead">
                <BookOpen size={17} strokeWidth={1.8} />
              </span>
              <span className="st-row__body">
                <span className="st-row__title">Years</span>
                <span className="st-row__caption">{entries[0]?.period}</span>
              </span>
            </div>
          </StudioCard>

          <StudioSection title="University-level course">
            <StudioCard>
              <p className="st-body">
                Elements of AI, 2 ECTS credits, completed through the University of Helsinki and MinnaLearn.
              </p>
            </StudioCard>
          </StudioSection>
        </>
      )}
    </StudioScreen>
  );
};
