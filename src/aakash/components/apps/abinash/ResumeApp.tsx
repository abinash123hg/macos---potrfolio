import React, { useState } from 'react';
import {
  FileText,
  Download,
  Share2,
  ExternalLink,
  CheckCircle2,
  GraduationCap,
  Briefcase,
  Boxes,
  Cpu,
  Award,
  Sparkles
} from 'lucide-react';
import { AppHeader } from '../../ui/AppHeader';
import { PORTFOLIO_DATA } from '../../../data/portfolio';
import { useOSStore } from '../../../store/useOSStore';
import { mac } from '../../ui/MacKit';

export const ResumeApp: React.FC = () => {
  const { setDynamicIslandMode, theme } = useOSStore();
  const [downloading, setDownloading] = useState(false);
  const [shared, setShared] = useState(false);
  const isDark = theme === 'dark';

  const handleDownload = () => {
    setDownloading(true);
    setDynamicIslandMode('resume');

    // Structured printable summary, generated straight from the portfolio data so it
    // always mirrors the CV (experience, education, projects, skills, certifications).
    const educationText = PORTFOLIO_DATA.education
      .map(
        (edu) =>
          `- ${edu.degree}${edu.specialization ? ` (${edu.specialization})` : ''}\n` +
          `  ${edu.institution}, ${edu.period}` +
          (edu.cgpa ? `\n  ${edu.degree.toLowerCase().includes('b.tech') ? 'CGPA' : 'Score'}: ${edu.cgpa}` : '')
      )
      .join('\n');

    const projectsText = PORTFOLIO_DATA.projects
      .map(
        (proj, i) =>
          `${i + 1}. ${proj.title}\n` +
          `   Technologies: ${proj.technologies.join(', ')}\n` +
          `   - ${proj.tagline}`
      )
      .join('\n\n');

    const experienceText = PORTFOLIO_DATA.experience
      .map((exp) => `- ${exp.company} — ${exp.role} (${exp.period})\n${exp.responsibilities.map((r) => `  • ${r}`).join('\n')}`)
      .join('\n');

    const skillsText = PORTFOLIO_DATA.skillsCategorized
      .map((group) => `${group.category}: ${group.skills.map((s) => s.name).join(', ')}`)
      .join('\n');

    const certsText = PORTFOLIO_DATA.certifications
      .map((c) => `- ${c.title} — ${c.issuer} (${c.date})`)
      .join('\n');

    const content = `${PORTFOLIO_DATA.personal.name.toUpperCase()}
${PORTFOLIO_DATA.personal.title}
Location: ${PORTFOLIO_DATA.personal.location}
Email: ${PORTFOLIO_DATA.personal.email} | Phone: ${PORTFOLIO_DATA.personal.phone}
GitHub: ${PORTFOLIO_DATA.personal.github} | LinkedIn: ${PORTFOLIO_DATA.personal.linkedin}

SUMMARY:
${PORTFOLIO_DATA.personal.bio}

EDUCATION:
${educationText}

EXPERIENCE:
${experienceText}

PROJECTS:
${projectsText}

SKILLS:
${skillsText}

CERTIFICATIONS:
${certsText}
`;

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = PORTFOLIO_DATA.personal.resumeFileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    setTimeout(() => setDownloading(false), 2000);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: 'Abinash Swain - AI/ML Resume',
        text: `${PORTFOLIO_DATA.personal.name} — ${PORTFOLIO_DATA.personal.title} Resume`,
        url: window.location.href
      }).catch(() => {});
    } else {
      navigator.clipboard?.writeText(window.location.href);
      setShared(true);
      setTimeout(() => setShared(false), 2000);
    }
  };

  return (
    <div className={`mac-app flex-1 min-h-0 w-full flex flex-col overflow-y-auto no-scrollbar pb-16 ${mac.page(isDark)}`}>
      <AppHeader
        title="Resume"
        subtitle={PORTFOLIO_DATA.personal.resumeFileName}
        rightAction={
          <div className="flex items-center gap-2">
            <button
              onClick={handleShare}
              className={`p-1.5 rounded-full text-[#0A84FF] active:scale-95 transition-all ${mac.hover(isDark)}`}
              title="Share"
            >
              {shared ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
            </button>
            <button
              onClick={handleDownload}
              className={`p-1.5 rounded-full text-amber-500 active:scale-95 transition-all ${mac.hover(isDark)}`}
              title="Download PDF"
            >
              <Download className="w-4 h-4" />
            </button>
          </div>
        }
      />

      <div className="p-4 space-y-4">
        {/* Document Header & Quick Actions */}
        <div
          className={`flex items-center justify-between border-b px-4 py-2.5 ${mac.hair(isDark)}`}
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-md bg-amber-500/15 text-amber-500 flex items-center justify-center">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <h2 className={`text-xs font-bold tracking-tight ${mac.text(isDark)}`}>
                {PORTFOLIO_DATA.personal.resumeFileName}
              </h2>
              <p className={`text-[11px] ${mac.dim(isDark)}`}>Updated for 2027 Opportunities</p>
            </div>
          </div>

          <button
            onClick={handleDownload}
            disabled={downloading}
            className="px-3 h-7 rounded-md bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold text-[11.5px] flex items-center gap-1.5"
          >
            {downloading ? (
              <span>Saving...</span>
            ) : (
              <>
                <Download className="w-3.5 h-3.5" />
                <span>Download</span>
              </>
            )}
          </button>
        </div>

        {/* Paper Document Preview Frame */}
        <div
          className={`p-5 border text-left text-xs space-y-4 font-sans leading-relaxed ${mac.panel(isDark)} ${mac.hair(isDark)} ${
            isDark ? 'text-zinc-300' : 'text-neutral-700'
          }`}
        >
          {/* Header block */}
          <div className={`border-b pb-3 ${mac.hair(isDark)}`}>
            <h1 className={`text-lg font-bold tracking-tight ${mac.text(isDark)}`}>{PORTFOLIO_DATA.personal.name}</h1>
            <p className="text-xs font-semibold text-[#0A84FF]">{PORTFOLIO_DATA.personal.title}</p>
            <div className={`mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] ${mac.dim(isDark)}`}>
              <span>{PORTFOLIO_DATA.personal.location}</span>
              <span>•</span>
              <span>{PORTFOLIO_DATA.personal.email}</span>
              <span>•</span>
              <span>{PORTFOLIO_DATA.personal.phone}</span>
            </div>
          </div>

          {/* Professional Summary */}
          <div>
            <h3 className={`text-[11px] font-bold uppercase tracking-wider mb-1 flex items-center gap-1 ${isDark ? 'text-amber-400' : 'text-amber-700'}`}>
              <Sparkles className="w-3 h-3" />
              <span>Summary</span>
            </h3>
            <p className={`text-xs ${isDark ? 'text-zinc-300' : 'text-neutral-700'}`}>{PORTFOLIO_DATA.personal.bio}</p>
          </div>

          {/* Education */}
          <div>
            <h3 className={`text-[11px] font-bold uppercase tracking-wider mb-1.5 flex items-center gap-1 ${isDark ? 'text-blue-400' : 'text-blue-700'}`}>
              <GraduationCap className="w-3.5 h-3.5" />
              <span>Education</span>
            </h3>
            <div className="space-y-1">
              {PORTFOLIO_DATA.education.slice(0, 2).map((edu) => (
                <div key={edu.id} className="space-y-0.5">
                  <div className={`flex justify-between font-semibold ${mac.text(isDark)}`}>
                    <span>{edu.institution}</span>
                    {edu.cgpa && (
                      <span className={`font-mono ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>
                        {edu.degree.toLowerCase().includes('b.tech') ? 'CGPA: ' : ''}
                        {edu.cgpa}
                      </span>
                    )}
                  </div>
                  <p className={`text-[11px] ${mac.dim(isDark)}`}>
                    {edu.degree}
                    {edu.specialization ? ` (${edu.specialization})` : ''} • {edu.period}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Experience */}
          <div>
            <h3 className={`text-[11px] font-bold uppercase tracking-wider mb-1.5 flex items-center gap-1 ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>
              <Briefcase className="w-3.5 h-3.5" />
              <span>Experience</span>
            </h3>
            <div className="space-y-2.5">
              {PORTFOLIO_DATA.experience.map((exp) => (
                <div key={exp.id} className="space-y-0.5">
                  <div className={`flex justify-between font-semibold ${mac.text(isDark)}`}>
                    <span>{exp.company} — {exp.role}</span>
                    <span className={`text-[10px] ${mac.dim(isDark)}`}>{exp.period}</span>
                  </div>
                  <p className={`text-[11px] line-clamp-2 ${isDark ? 'text-zinc-300' : 'text-neutral-700'}`}>
                    {exp.responsibilities[0]}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Core Projects */}
          <div>
            <h3 className={`text-[11px] font-bold uppercase tracking-wider mb-1.5 flex items-center gap-1 ${isDark ? 'text-purple-400' : 'text-purple-700'}`}>
              <Boxes className="w-3.5 h-3.5" />
              <span>Featured Projects</span>
            </h3>
            <div className="space-y-2.5">
              {PORTFOLIO_DATA.projects.map((proj) => (
                <div key={proj.id} className="space-y-0.5">
                  <div className={`flex justify-between font-semibold ${mac.text(isDark)}`}>
                    <span>{proj.title}</span>
                    <span className="text-[10px] text-[#0A84FF]">{proj.category}</span>
                  </div>
                  <p className={`text-[11px] ${isDark ? 'text-zinc-300' : 'text-neutral-700'}`}>{proj.description}</p>
                  <p className={`text-[10px] font-mono ${mac.dim(isDark)}`}>
                    Tech: {proj.technologies.slice(0, 5).join(', ')}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Certifications Snapshot */}
          <div>
            <h3 className={`text-[11px] font-bold uppercase tracking-wider mb-1 flex items-center gap-1 ${isDark ? 'text-amber-400' : 'text-amber-700'}`}>
              <Award className="w-3.5 h-3.5" />
              <span>Verified Certifications</span>
            </h3>
            <p className={`text-[11px] ${isDark ? 'text-zinc-300' : 'text-neutral-700'}`}>
              {PORTFOLIO_DATA.certifications.map((c) => `${c.title} (${c.issuer})`).join(', ')}.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
