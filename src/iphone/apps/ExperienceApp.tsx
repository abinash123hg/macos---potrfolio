import React, { useState } from 'react';
import { Building2, CheckCircle2, Cpu, MapPin, Briefcase } from 'lucide-react';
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
  { id: 'roles', label: 'Roles', icon: <Briefcase /> },
  { id: 'impact', label: 'Work', icon: <CheckCircle2 /> },
  { id: 'stack', label: 'Stack', icon: <Cpu /> }
];

export const ExperienceApp: React.FC = () => {
  const { openApp } = useOSStore();
  const [tab, setTab] = useState('roles');
  const roles = PORTFOLIO_DATA.experience;
  const primary = roles[0];

  return (
    <StudioScreen tabs={TABS} activeTab={tab} onTabChange={setTab}>
      <StudioTopBar />

      {tab === 'roles' && (
        <>
          <StudioHeadline title="Experience" caption="Where the work has been done so far, with dates and scope." />

          <StudioStatStrip
            stats={[
              { value: String(roles.length), label: 'Role' },
              { value: '4', label: 'ML projects' },
              { value: '0.83', label: 'Best R²' }
            ]}
          />

          {roles.map((role) => (
            <StudioCard key={role.id} className="flex flex-col gap-3">
              <div className="flex items-start gap-3">
                <span className="st-row__lead">
                  <Building2 size={18} strokeWidth={1.8} />
                </span>
                <div className="flex flex-1 flex-col gap-0.5">
                  <h2 className="st-heading">{role.role}</h2>
                  <span className="st-caption">{role.company}</span>
                </div>
                <StudioChip active>{role.period.includes('Present') ? 'Current' : 'Past'}</StudioChip>
              </div>

              <div className="flex flex-wrap gap-1.5">
                <StudioChip icon={<MapPin size={12} strokeWidth={2} />}>{role.location}</StudioChip>
                <StudioChip>{role.period}</StudioChip>
              </div>

              <div className="st-divider" />

              <div className="flex flex-wrap gap-1.5">
                {role.skills.map((skill) => (
                  <StudioChip key={skill}>{skill}</StudioChip>
                ))}
              </div>
            </StudioCard>
          ))}

          <StudioButton variant="solid" full onClick={() => openApp('contact')}>
            Ask about the work
          </StudioButton>
        </>
      )}

      {tab === 'impact' && (
        <>
          <StudioHeadline title="What was delivered" caption={primary ? `${primary.company}, ${primary.period}` : 'Delivered work'} />

          <StudioSection title="Responsibilities">
            <StudioCard padded={false}>
              {(primary?.responsibilities ?? []).map((item) => (
                <div key={item} className="st-row" style={{ alignItems: 'flex-start' }}>
                  <span className="st-row__body">
                    <span className="st-row__caption" style={{ whiteSpace: 'normal', fontSize: 13.5, color: 'var(--st-ink-2)' }}>
                      {item}
                    </span>
                  </span>
                </div>
              ))}
            </StudioCard>
          </StudioSection>

          <StudioSection title="Models trained" action={{ label: 'Projects', onClick: () => openApp('projects') }}>
            <StudioCard padded={false}>
              <div className="st-row">
                <span className="st-row__body">
                  <span className="st-row__title">Used-car price regression</span>
                  <span className="st-row__caption">Random Forest, R² 0.83, scored with MAE and RMSE</span>
                </span>
              </div>
              <div className="st-row">
                <span className="st-row__body">
                  <span className="st-row__title">Breast cancer classification</span>
                  <span className="st-row__caption">Neural network over a cleaned feature set</span>
                </span>
              </div>
              <div className="st-row">
                <span className="st-row__body">
                  <span className="st-row__title">Diabetes risk classification</span>
                  <span className="st-row__caption">Pipeline with preprocessing and threshold tuning</span>
                </span>
              </div>
              <div className="st-row">
                <span className="st-row__body">
                  <span className="st-row__title">IPL match outcome</span>
                  <span className="st-row__caption">One-hot encoded categorical model</span>
                </span>
              </div>
            </StudioCard>
          </StudioSection>
        </>
      )}

      {tab === 'stack' && (
        <>
          <StudioHeadline title="Tools used" caption="The stack behind the internship work." />

          <StudioSection title="Internship stack">
            <div className="flex flex-wrap gap-1.5">
              {(primary?.skills ?? []).map((skill) => (
                <StudioChip key={skill}>{skill}</StudioChip>
              ))}
            </div>
          </StudioSection>

          <StudioSection title="Where it is documented">
            <StudioCard padded={false}>
              <div
                className="st-row st-row--tap"
                role="button"
                tabIndex={0}
                onClick={() => openApp('resume')}
              >
                <span className="st-row__body">
                  <span className="st-row__title">Resume</span>
                  <span className="st-row__caption">One page, sections in the same order as this app</span>
                </span>
              </div>
              <div
                className="st-row st-row--tap"
                role="button"
                tabIndex={0}
                onClick={() => openApp('skills')}
              >
                <span className="st-row__body">
                  <span className="st-row__title">Skills</span>
                  <span className="st-row__caption">Depth per area, including what is still being learned</span>
                </span>
              </div>
            </StudioCard>
          </StudioSection>
        </>
      )}
    </StudioScreen>
  );
};
