import React, { useState } from 'react';
import { AtSign, FileText, Github, Linkedin, MapPin, GraduationCap, User, Layers } from 'lucide-react';
import {
  StudioScreen,
  StudioTopBar,
  StudioHeadline,
  StudioSection,
  StudioCard,
  StudioChip,
  StudioStatStrip,
  StudioButton,
  StudioIconButton,
  StudioTab
} from '../components/studio';
import { PORTFOLIO_DATA } from '../data/portfolio';
import { useOSStore } from '../store/useOSStore';

const TABS: StudioTab[] = [
  { id: 'profile', label: 'Profile', icon: <User /> },
  { id: 'story', label: 'Story', icon: <Layers /> },
  { id: 'links', label: 'Links', icon: <AtSign /> }
];

export const AboutApp: React.FC = () => {
  const { openApp, openSafari } = useOSStore();
  const [tab, setTab] = useState('profile');
  const { personal } = PORTFOLIO_DATA;

  const openResume = () => window.open(`/${personal.resumeFileName}`, '_blank', 'noopener');

  return (
    <StudioScreen tabs={TABS} activeTab={tab} onTabChange={setTab}>
      <StudioTopBar
        actions={
          <>
            <StudioIconButton label="Open resume" onClick={openResume}>
              <FileText size={16} strokeWidth={1.8} />
            </StudioIconButton>
            <StudioIconButton label="Contact" onClick={() => openApp('contact')}>
              <AtSign size={16} strokeWidth={1.8} />
            </StudioIconButton>
          </>
        }
      />

      {tab === 'profile' && (
        <>
          <StudioHeadline title="Abinash Swain" caption={personal.title} />

          <StudioStatStrip
            stats={[
              { value: '9.01', label: 'CGPA' },
              { value: '2028', label: 'Graduating' },
              { value: '4', label: 'Systems' }
            ]}
          />

          <StudioCard>
            <p className="st-body">{personal.headline}</p>
            <div className="st-rule" style={{ margin: '12px 0' }} />
            <div className="flex flex-wrap gap-1.5">
              {personal.primaryAreas.map((area) => (
                <StudioChip key={area}>{area}</StudioChip>
              ))}
            </div>
          </StudioCard>

          <StudioSection title="Details">
            <StudioCard padded={false}>
              <div className="st-row">
                <span className="st-row__lead">
                  <MapPin size={17} strokeWidth={1.8} />
                </span>
                <span className="st-row__body">
                  <span className="st-row__title">Location</span>
                  <span className="st-row__caption">{personal.location}</span>
                </span>
              </div>
              <div className="st-row">
                <span className="st-row__lead">
                  <GraduationCap size={17} strokeWidth={1.8} />
                </span>
                <span className="st-row__body">
                  <span className="st-row__title">Centurion University</span>
                  <span className="st-row__caption">{personal.degree}</span>
                </span>
              </div>
              <div className="st-row">
                <span className="st-row__lead">
                  <AtSign size={17} strokeWidth={1.8} />
                </span>
                <span className="st-row__body">
                  <span className="st-row__title">Email</span>
                  <span className="st-row__caption">{personal.email}</span>
                </span>
              </div>
            </StudioCard>
          </StudioSection>

          <StudioButton variant="solid" full onClick={() => openApp('contact')}>
            Contact Abinash
          </StudioButton>
        </>
      )}

      {tab === 'story' && (
        <>
          <StudioHeadline title="How I work" caption="Local first, evidence only, measured before claimed." />

          <StudioSection title="The short version">
            <StudioCard>
              <p className="st-body">{personal.bio}</p>
            </StudioCard>
          </StudioSection>

          <StudioSection title="What that means in practice">
            <StudioCard padded={false}>
              <div className="st-row">
                <span className="st-row__body">
                  <span className="st-row__title">Everything runs on the machine</span>
                  <span className="st-row__caption" style={{ whiteSpace: 'normal' }}>
                    Ollama for generation, FAISS and ChromaDB for retrieval, no cloud key at runtime.
                  </span>
                </span>
              </div>
              <div className="st-row">
                <span className="st-row__body">
                  <span className="st-row__title">An answer must point at a page</span>
                  <span className="st-row__caption" style={{ whiteSpace: 'normal' }}>
                    Page-level citations, numeric verification, and a refusal when evidence is thin.
                  </span>
                </span>
              </div>
              <div className="st-row">
                <span className="st-row__body">
                  <span className="st-row__title">Every number has a benchmark</span>
                  <span className="st-row__caption" style={{ whiteSpace: 'normal' }}>
                    Accuracy, citation rate and latency are measured on a fixed question set.
                  </span>
                </span>
              </div>
            </StudioCard>
          </StudioSection>

          <StudioSection title="Reading">
            <StudioCard padded={false}>
              <div className="st-row st-row--tap" role="button" tabIndex={0} onClick={() => openApp('projects')}>
                <span className="st-row__body">
                  <span className="st-row__title">Projects, with the architecture</span>
                  <span className="st-row__caption">4 systems and what each one measured</span>
                </span>
              </div>
              <div className="st-row st-row--tap" role="button" tabIndex={0} onClick={() => openApp('experience')}>
                <span className="st-row__body">
                  <span className="st-row__title">Experience</span>
                  <span className="st-row__caption">InternPe, Bhubaneswar</span>
                </span>
              </div>
            </StudioCard>
          </StudioSection>
        </>
      )}

      {tab === 'links' && (
        <>
          <StudioHeadline title="Elsewhere" caption="Code, work history and the PDF version of this page." />

          <StudioCard padded={false}>
            <div
              className="st-row st-row--tap"
              role="button"
              tabIndex={0}
              onClick={() => openSafari(personal.github, 'GitHub, abinash123hg')}
            >
              <span className="st-row__lead">
                <Github size={17} strokeWidth={1.8} />
              </span>
              <span className="st-row__body">
                <span className="st-row__title">GitHub</span>
                <span className="st-row__caption">abinash123hg</span>
              </span>
            </div>
            <div
              className="st-row st-row--tap"
              role="button"
              tabIndex={0}
              onClick={() => openSafari(personal.linkedin, 'LinkedIn, Abinash Swain')}
            >
              <span className="st-row__lead">
                <Linkedin size={17} strokeWidth={1.8} />
              </span>
              <span className="st-row__body">
                <span className="st-row__title">LinkedIn</span>
                <span className="st-row__caption">abinashswain-</span>
              </span>
            </div>
          </StudioCard>

          <StudioButton full icon={<FileText size={16} strokeWidth={1.8} />} onClick={openResume}>
            Download resume (PDF)
          </StudioButton>
        </>
      )}
    </StudioScreen>
  );
};
