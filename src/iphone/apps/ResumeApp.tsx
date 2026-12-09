import React, { useState } from 'react';
import { Check, Download, FileText, Share2, Briefcase, GraduationCap, Boxes, Award } from 'lucide-react';
import {
  StudioScreen,
  StudioTopBar,
  StudioHeadline,
  StudioSection,
  StudioCard,
  StudioChip,
  StudioButton,
  StudioIconButton,
  StudioRow,
  StudioTab
} from '../components/studio';
import { PORTFOLIO_DATA } from '../data/portfolio';
import { useOSStore } from '../store/useOSStore';

const TABS: StudioTab[] = [
  { id: 'preview', label: 'Preview', icon: <FileText /> },
  { id: 'sections', label: 'Sections', icon: <Boxes /> },
  { id: 'download', label: 'Download', icon: <Download /> }
];

export const ResumeApp: React.FC = () => {
  const { setDynamicIslandMode, openApp } = useOSStore();
  const [tab, setTab] = useState('preview');
  const [downloading, setDownloading] = useState(false);
  const [shared, setShared] = useState(false);
  const { personal, education, experience, projects, certifications } = PORTFOLIO_DATA;

  const download = () => {
    setDownloading(true);
    setDynamicIslandMode('resume');
    const link = document.createElement('a');
    link.href = `/${personal.resumeFileName}`;
    link.download = 'Abinash_Swain_Resume.pdf';
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => setDownloading(false), 2000);
  };

  const share = () => {
    if (navigator.share) {
      navigator
        .share({
          title: 'Abinash Swain, AI/ML engineer',
          text: `${personal.name}, ${personal.title}`,
          url: window.location.href
        })
        .catch(() => {});
      return;
    }
    navigator.clipboard?.writeText(window.location.href);
    setShared(true);
    window.setTimeout(() => setShared(false), 2000);
  };

  return (
    <StudioScreen tabs={TABS} activeTab={tab} onTabChange={setTab}>
      <StudioTopBar
        actions={
          <>
            <StudioIconButton label="Share this page" onClick={share}>
              {shared ? <Check size={16} strokeWidth={2} /> : <Share2 size={16} strokeWidth={1.8} />}
            </StudioIconButton>
            <StudioIconButton label="Download PDF" onClick={download}>
              <Download size={16} strokeWidth={1.8} />
            </StudioIconButton>
          </>
        }
      />

      {tab === 'preview' && (
        <>
          <StudioHeadline title="Resume" caption={`${personal.resumeFileName} · one page`} />

          <StudioCard className="flex flex-col gap-4" padded>
            <div className="flex flex-col gap-1">
              <h2 className="st-heading" style={{ fontSize: 19 }}>
                {personal.name}
              </h2>
              <p className="st-caption">{personal.title}</p>
              <p className="st-caption">
                {personal.location} · {personal.email} · {personal.phone}
              </p>
            </div>

            <div className="st-divider" />

            <div className="flex flex-col gap-1.5">
              <span className="st-label">Summary</span>
              <p className="st-body">{personal.bio}</p>
            </div>

            <div className="st-divider" />

            <div className="flex flex-col gap-2">
              <span className="st-label">Education</span>
              {education.slice(0, 2).map((entry: any) => (
                <div key={entry.id} className="flex flex-col gap-0.5">
                  <span className="st-row__title" style={{ whiteSpace: 'normal' }}>{entry.institution}</span>
                  <span className="st-row__caption" style={{ whiteSpace: 'normal' }}>
                    {entry.degree} · {entry.period}
                    {entry.cgpa ? ` · CGPA ${entry.cgpa}` : ''}
                  </span>
                </div>
              ))}
            </div>

            <div className="st-divider" />

            <div className="flex flex-col gap-2">
              <span className="st-label">Experience</span>
              {experience.map((role: any) => (
                <div key={role.id} className="flex flex-col gap-0.5">
                  <span className="st-row__title" style={{ whiteSpace: 'normal' }}>
                    {role.role}, {role.company}
                  </span>
                  <span className="st-row__caption">{role.period}</span>
                  <span className="st-row__caption" style={{ whiteSpace: 'normal' }}>
                    {role.responsibilities[0]}
                  </span>
                </div>
              ))}
            </div>

            <div className="st-divider" />

            <div className="flex flex-col gap-2">
              <span className="st-label">Projects</span>
              {projects.map((project: any) => (
                <div key={project.id} className="flex flex-col gap-0.5">
                  <span className="st-row__title" style={{ whiteSpace: 'normal' }}>{project.title}</span>
                  <span className="st-row__caption" style={{ whiteSpace: 'normal' }}>{project.tagline}</span>
                </div>
              ))}
            </div>
          </StudioCard>
        </>
      )}

      {tab === 'sections' && (
        <>
          <StudioHeadline title="Sections" caption="Each section opens the app that holds the full detail." />

          <StudioCard padded={false}>
            <StudioRow
              title="Summary"
              caption={`${personal.primaryAreas.length} focus areas`}
              leading={<FileText size={17} strokeWidth={1.8} />}
              chevron
              onClick={() => openApp('about')}
            />
            <StudioRow
              title="Experience"
              caption={`${experience.length} role, ${experience[0]?.company ?? ''}`}
              leading={<Briefcase size={17} strokeWidth={1.8} />}
              chevron
              onClick={() => openApp('experience')}
            />
            <StudioRow
              title="Education"
              caption={`${education.length} programmes, CGPA ${personal.cgpa.split(' ')[0]}`}
              leading={<GraduationCap size={17} strokeWidth={1.8} />}
              chevron
              onClick={() => openApp('education')}
            />
            <StudioRow
              title="Projects"
              caption={`${projects.length} systems with measured results`}
              leading={<Boxes size={17} strokeWidth={1.8} />}
              chevron
              onClick={() => openApp('projects')}
            />
            <StudioRow
              title="Certifications"
              caption={`${certifications.length} credentials`}
              leading={<Award size={17} strokeWidth={1.8} />}
              chevron
              onClick={() => openApp('certifications')}
            />
          </StudioCard>

          <StudioSection title="Skills">
            <div className="flex flex-wrap gap-1.5">
              {personal.primaryAreas.map((area: string) => (
                <StudioChip key={area}>{area}</StudioChip>
              ))}
            </div>
          </StudioSection>
        </>
      )}

      {tab === 'download' && (
        <>
          <StudioHeadline title="Download" caption="A single PDF, kept in step with the content of this site." />

          <StudioCard className="flex items-center gap-3">
            <span className="st-row__lead" style={{ width: 46, height: 46, borderRadius: 14 }}>
              <FileText size={20} strokeWidth={1.7} />
            </span>
            <div className="flex flex-1 flex-col gap-0.5">
              <span className="st-row__title" style={{ whiteSpace: 'normal' }}>{personal.resumeFileName}</span>
              <span className="st-row__caption">PDF · one page · ATS readable</span>
            </div>
          </StudioCard>

          <StudioButton variant="solid" full icon={<Download size={16} strokeWidth={1.9} />} onClick={download}>
            {downloading ? 'Opening the file' : 'Download the PDF'}
          </StudioButton>

          <StudioSection title="Or read it here">
            <StudioCard padded={false}>
              <StudioRow title="Preview" caption="The same document, rendered as text" onClick={() => setTab('preview')} chevron />
              <StudioRow
                title="Share the portfolio"
                caption={shared ? 'Link copied' : 'Copy a link to this site'}
                onClick={share}
                chevron
              />
            </StudioCard>
          </StudioSection>
        </>
      )}
    </StudioScreen>
  );
};
