import React, { useState } from 'react';
import {
  AtSign,
  Check,
  Copy,
  Download,
  FileText,
  FolderOpen,
  Github,
  Linkedin,
  MapPin,
  Target,
  History,
  ArrowUpRight
} from 'lucide-react';
import {
  StudioScreen,
  StudioTopBar,
  StudioHeadline,
  StudioSection,
  StudioCard,
  StudioChip,
  StudioStatStrip,
  StudioAddButton,
  StudioRow,
  StudioButton,
  StudioIconButton,
  StudioTab
} from '../components/studio';
import { PORTFOLIO_DATA } from '../data/portfolio';
import { useOSStore } from '../store/useOSStore';

const TABS: StudioTab[] = [
  { id: 'brief', label: 'Brief', icon: <FileText /> },
  { id: 'fit', label: 'Fit', icon: <Target /> },
  { id: 'timeline', label: 'Timeline', icon: <History /> },
  { id: 'contact', label: 'Contact', icon: <AtSign /> }
];

/** Short project names, because the 4:5 tile cannot hold a full title. */
const SHORT_NAME: Record<string, string> = {
  doculens: 'DocuLens',
  handwriterag: 'HandwriteRAG',
  mlopsagent: 'MLOps Agent',
  iplpredictor: 'IPL Predictor'
};

export const RecruiterApp: React.FC = () => {
  const { openApp, openSafari } = useOSStore();
  const [tab, setTab] = useState('brief');
  const [copied, setCopied] = useState(false);

  const { personal, projects, certifications, skillsCategorized, experience, education } = PORTFOLIO_DATA;
  const featured = projects.filter((project) => project.featured).slice(0, 3);

  const copyBrief = () => {
    const brief = [
      personal.name,
      personal.targetRole,
      personal.location,
      personal.status,
      personal.email,
      personal.github,
      personal.linkedin,
      personal.positioning
    ].join('\n');
    navigator.clipboard?.writeText(brief);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  const openResume = () => {
    window.open(`/${personal.resumeFileName}`, '_blank', 'noopener');
  };

  return (
    <StudioScreen tabs={TABS} activeTab={tab} onTabChange={setTab}>
      <StudioTopBar
        actions={
          <>
            <StudioIconButton label="Copy candidate brief" onClick={copyBrief}>
              {copied ? <Check size={17} strokeWidth={2} /> : <Copy size={16} strokeWidth={1.8} />}
            </StudioIconButton>
            <StudioIconButton label="Open resume" onClick={openResume}>
              <Download size={16} strokeWidth={1.8} />
            </StudioIconButton>
          </>
        }
      />

      {tab === 'brief' && (
        <>
          <StudioHeadline
            title="Abinash Swain"
            caption="AI/ML engineer. Local RAG, LLM applications, FastAPI backends."
          />

          <StudioStatStrip
            stats={[
              { value: personal.cgpa.split(' ')[0], label: 'CGPA' },
              { value: String(projects.length), label: 'Projects' },
              { value: String(certifications.length), label: 'Credentials' }
            ]}
          />

          <StudioCard>
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <StudioChip active>Open to full-time</StudioChip>
                <span className="st-caption">{personal.locationShort.split(',')[0]}</span>
              </div>
              <p className="st-body">{personal.positioning}</p>
            </div>
          </StudioCard>

          <StudioSection title="Focus">
            <div className="flex flex-wrap gap-1.5">
              {personal.primaryAreas.map((area) => (
                <StudioChip key={area}>{area}</StudioChip>
              ))}
            </div>
          </StudioSection>

          <StudioSection
            title="Selected work"
            action={{ label: 'Open Projects', onClick: () => openApp('projects') }}
          >
            <div className="grid grid-cols-3 gap-2.5">
              {featured.map((project) => (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => openApp('projects')}
                  className="flex flex-col items-center gap-1.5"
                >
                  <div className="st-thumb w-full" style={{ aspectRatio: '4 / 5', borderRadius: 18 }}>
                    {project.image ? (
                      <img
                        src={project.image}
                        alt=""
                        className="absolute inset-0 h-full w-full object-cover"
                        loading="lazy"
                      />
                    ) : null}
                    <span
                      className="st-pill absolute"
                      style={{
                        left: 6,
                        right: 6,
                        bottom: 6,
                        justifyContent: 'center',
                        background: '#ffffff',
                        color: '#111113'
                      }}
                    >
                      {SHORT_NAME[project.id] ?? project.title.split(' ')[0]}
                    </span>
                  </div>
                  <span className="st-caption" style={{ fontSize: 11 }}>
                    {project.category.split(' ')[0]}
                  </span>
                </button>
              ))}
            </div>
            <StudioAddButton
              label="Review the full project list"
              icon={<FolderOpen size={16} strokeWidth={1.8} />}
              onClick={() => openApp('projects')}
            />
          </StudioSection>

          <StudioSection title="Next step">
            <div className="flex flex-col gap-2">
              <StudioButton variant="solid" full icon={<AtSign size={17} strokeWidth={1.9} />} onClick={() => setTab('contact')}>
                Contact Abinash
              </StudioButton>
              <StudioButton full icon={<FileText size={17} strokeWidth={1.8} />} onClick={openResume}>
                Download resume (PDF)
              </StudioButton>
            </div>
          </StudioSection>
        </>
      )}

      {tab === 'fit' && (
        <>
          <StudioHeadline
            title="Fit for the role"
            caption="What is built, measured, and shipped. Each row points at the evidence."
          />

          <StudioFrontMatter />

          <StudioSection title="Stack depth">
            <StudioCard padded={false}>
              {skillsCategorized.slice(0, 4).map((group) => (
                <div key={group.category} className="st-row" style={{ alignItems: 'flex-start', flexWrap: 'wrap', gap: 8 }}>
                  <span className="st-row__body" style={{ flexBasis: '100%' }}>
                    <span className="st-row__title">{group.category}</span>
                  </span>
                  <div className="flex flex-wrap gap-1.5" style={{ flexBasis: '100%' }}>
                    {group.skills
                      .filter((skill) => skill.highlight)
                      .slice(0, 6)
                      .map((skill) => (
                        <StudioChip key={skill.name}>{skill.name}</StudioChip>
                      ))}
                  </div>
                </div>
              ))}
            </StudioCard>
          </StudioSection>

          <StudioSection title="Credentials that back it" action={{ label: 'All', onClick: () => openApp('certifications') }}>
            <StudioCard padded={false}>
              {certifications.slice(0, 3).map((cert) => (
                <StudioRow
                  key={cert.id}
                  title={cert.title}
                  caption={`${cert.issuer} · ${cert.date}`}
                  chevron
                  onClick={() => openApp('certifications')}
                />
              ))}
            </StudioCard>
          </StudioSection>
        </>
      )}

      {tab === 'timeline' && (
        <>
          <StudioHeadline title="Timeline" caption="Roles, study, and what was certified along the way." />

          <StudioSection title="Experience">
            <StudioCard padded={false}>
              {experience.map((role) => (
                <StudioRow
                  key={role.id}
                  title={role.role}
                  caption={`${role.company} · ${role.period}`}
                  chevron
                  onClick={() => openApp('experience')}
                />
              ))}
            </StudioCard>
          </StudioSection>

          <StudioSection title="Education">
            <StudioCard padded={false}>
              {education.map((entry) => (
                <StudioRow
                  key={entry.id}
                  title={entry.degree}
                  caption={`${entry.institution} · ${entry.period}`}
                  chevron
                  onClick={() => openApp('education')}
                />
              ))}
            </StudioCard>
          </StudioSection>

          <StudioSection title="Recent credentials" action={{ label: 'All', onClick: () => openApp('certifications') }}>
            <StudioCard padded={false}>
              {certifications.slice(0, 4).map((cert) => (
                <StudioRow key={cert.id} title={cert.title} caption={cert.issuer} />
              ))}
            </StudioCard>
          </StudioSection>
        </>
      )}

      {tab === 'contact' && (
        <>
          <StudioHeadline title="Get in touch" caption="Replies to email within a day. Open to relocation and remote." />

          <StudioCard padded={false}>
            <a href={`mailto:${personal.email}`} className="st-row st-row--tap" style={{ display: 'flex' }}>
              <span className="st-row__lead">
                <AtSign size={17} strokeWidth={1.8} />
              </span>
              <span className="st-row__body">
                <span className="st-row__title">Email</span>
                <span className="st-row__caption">{personal.email}</span>
              </span>
              <ArrowUpRight size={15} strokeWidth={2} className="st-row__chevron" aria-hidden="true" />
            </a>
            <a href={`tel:${personal.phone.replace(/\s/g, '')}`} className="st-row st-row--tap" style={{ display: 'flex' }}>
              <span className="st-row__lead">
                <MapPin size={17} strokeWidth={1.8} />
              </span>
              <span className="st-row__body">
                <span className="st-row__title">Phone</span>
                <span className="st-row__caption">{personal.phone}</span>
              </span>
              <ArrowUpRight size={15} strokeWidth={2} className="st-row__chevron" aria-hidden="true" />
            </a>
            <div className="st-row">
              <span className="st-row__lead">
                <MapPin size={17} strokeWidth={1.8} />
              </span>
              <span className="st-row__body">
                <span className="st-row__title">Location</span>
                <span className="st-row__caption">{personal.location}</span>
              </span>
            </div>
          </StudioCard>

          <div className="flex gap-2">
            <StudioButton
              full
              icon={<Github size={16} strokeWidth={1.8} />}
              onClick={() => openSafari(personal.github, 'GitHub, abinash123hg')}
            >
              GitHub
            </StudioButton>
            <StudioButton
              full
              icon={<Linkedin size={16} strokeWidth={1.8} />}
              onClick={() => openSafari(personal.linkedin, 'LinkedIn, Abinash Swain')}
            >
              LinkedIn
            </StudioButton>
          </div>

          <StudioAddButton
            label={copied ? 'Brief copied to clipboard' : 'Copy the candidate brief'}
            icon={copied ? <Check size={16} strokeWidth={2} /> : <Copy size={15} strokeWidth={1.8} />}
            onClick={copyBrief}
          />
        </>
      )}
    </StudioScreen>
  );
};

/** Three capability rows with the number that proves each one. */
const StudioFrontMatter: React.FC = () => {
  const rows = [
    { title: 'Local RAG that cites pages', caption: '83.3% answer accuracy, 91.7% citation accuracy on a 50-question benchmark' },
    { title: 'OCR for scans and handwriting', caption: 'CER 0.017 on synthetic pages, TrOCR with Tesseract fallback' },
    { title: 'Services that run offline', caption: 'FastAPI backends over Ollama, no cloud API key at runtime' }
  ];
  return (
    <StudioSection title="Where the evidence is">
      <StudioCard padded={false}>
        {rows.map((row) => (
          <StudioRow key={row.title} title={row.title} caption={row.caption} />
        ))}
      </StudioCard>
    </StudioSection>
  );
};
