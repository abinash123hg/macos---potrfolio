import React from 'react';
import {
  MapPin,
  Mail,
  Phone,
  GraduationCap,
  ExternalLink,
  Briefcase,
  ShieldCheck,
  Sparkles,
  Target,
  Rocket,
  FileText
} from 'lucide-react';
import { AppHeader } from '../../ui/AppHeader';
import { PORTFOLIO_DATA } from '../../../data/portfolio';
import { useOSStore } from '../../../store/useOSStore';

const POSITIONING_ITEMS = [
  {
    title: 'Local RAG & Document AI',
    description:
      'PyMuPDF, Tesseract and pdfplumber extraction, nomic-embed-text in FAISS, evidence-gated answers with server-side page citations.'
  },
  {
    title: 'OCR & Agents',
    description:
      'TrOCR handwriting recognition with dense + BM25 + cross-encoder retrieval, and a FastMCP server for the ML lifecycle.'
  },
  {
    title: 'Predictive ML & Craft',
    description:
      'Random Forest and PyTorch models reported with measured metrics, shipped as FastAPI backends and native-grade interfaces.'
  }
];

export const AboutApp: React.FC = () => {
  const { openApp, openSafari, theme } = useOSStore();
  const isDark = theme === 'dark';

  const cardShell = isDark
    ? 'bg-zinc-900/70 border-white/10 text-white'
    : 'bg-white border-zinc-200 text-zinc-900';

  const sectionHeading = (
    icon: React.ReactNode,
    label: string
  ) => (
    <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2 flex items-center gap-1.5">
      {icon}
      <span>{label}</span>
    </h3>
  );

  return (
    <div className="mac-app flex-1 min-h-0 w-full flex flex-col overflow-y-auto no-scrollbar pb-16">
      <AppHeader title="About Abinash" subtitle="Profile Overview" />

      <div className="p-4 space-y-4">
        {/* Profile Card */}
        <div
          className={`p-5 rounded-3xl border shadow-xl flex flex-col items-center text-center ${
            isDark ? 'bg-zinc-900/80 border-white/10 text-white' : 'bg-white border-zinc-200 text-zinc-900'
          }`}
        >
          {/* Profile photo */}
          <div className="w-20 h-20 rounded-3xl overflow-hidden bg-zinc-800 shadow-xl border-2 border-white/20 mb-3">
            <img
              src="/assets/images/abinash-profile-384.webp"
              srcSet="/assets/images/abinash-profile-192.webp 192w, /assets/images/abinash-profile-384.webp 384w"
              sizes="80px"
              alt={PORTFOLIO_DATA.personal.name}
              className="w-full h-full object-cover"
              decoding="async"
            />
          </div>

          <h2 className="text-xl font-bold tracking-tight">{PORTFOLIO_DATA.personal.name}</h2>
          <p className="text-xs font-semibold text-zinc-400 mt-0.5">B.Tech AI/ML</p>
          <p className="text-sm font-bold text-blue-400 mt-1.5 leading-snug">
            AI/ML Developer — RAG, Document AI & Predictive Systems
          </p>
          <p className="text-[11px] text-zinc-400 mt-2 max-w-[300px] leading-relaxed">
            Centurion University of Technology and Management (CUTM) • CGPA 9.01 / 10.0
          </p>

          {/* Contact rows */}
          <div className="w-full mt-4 pt-3 border-t border-white/10 space-y-2 text-xs text-left">
            <div className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-rose-400 shrink-0" />
              <span>{PORTFOLIO_DATA.personal.location}</span>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="w-3.5 h-3.5 text-blue-400 shrink-0" />
              <span className="truncate">{PORTFOLIO_DATA.personal.email}</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>{PORTFOLIO_DATA.personal.phone}</span>
            </div>
          </div>

          {/* Social + case studies */}
          <div className="w-full grid grid-cols-2 gap-2 mt-3">
            <button
              onClick={() => openSafari(PORTFOLIO_DATA.personal.github, 'GitHub — abinash123hg')}
              className="p-2.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 flex items-center justify-center gap-1.5 text-xs font-medium transition-colors cursor-pointer"
            >
              <span>GitHub</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => openSafari(PORTFOLIO_DATA.personal.linkedin, 'LinkedIn — Abinash Swain')}
              className="p-2.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-blue-400 flex items-center justify-center gap-1.5 text-xs font-medium transition-colors cursor-pointer"
            >
              <span>LinkedIn</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>
          <button
            onClick={() => openApp('projects')}
            className="w-full p-2.5 rounded-2xl bg-blue-500/15 border border-blue-500/30 text-blue-400 hover:bg-blue-500/25 flex items-center justify-center gap-2 text-xs font-semibold transition-all mt-2 cursor-pointer"
          >
            <Rocket className="w-4 h-4" />
            <span>Explore Case Studies</span>
          </button>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 gap-2">
          <div className={`p-3 rounded-2xl border shadow-sm text-left ${cardShell}`}>
            <span className="text-sm font-bold block leading-tight">AI/ML Developer</span>
            <span className="text-[10px] uppercase tracking-wider text-zinc-400 block mt-1">Current Role</span>
            <span className="text-[10px] text-zinc-400 block mt-1 leading-snug">RAG, OCR & Machine Learning</span>
          </div>

          <div className={`p-3 rounded-2xl border shadow-sm text-left ${cardShell}`}>
            <span className="text-sm font-bold block leading-tight">Document AI</span>
            <span className="text-[10px] uppercase tracking-wider text-zinc-400 block mt-1">Primary Focus</span>
            <span className="text-[10px] text-zinc-400 block mt-1 leading-snug">Local RAG & Handwriting OCR</span>
            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-400 mt-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
              Active
            </span>
          </div>

          <div className={`p-3 rounded-2xl border shadow-sm text-left ${cardShell}`}>
            <span className="text-sm font-bold block leading-tight">Predictive ML</span>
            <span className="text-[10px] uppercase tracking-wider text-zinc-400 block mt-1">Classification & Regression</span>
          </div>

          <div className={`p-3 rounded-2xl border shadow-sm text-left ${cardShell}`}>
            <span className="text-lg font-bold block leading-tight text-amber-400">
              {PORTFOLIO_DATA.certifications.length}
            </span>
            <span className="text-[10px] uppercase tracking-wider text-zinc-400 block mt-1">Certifications</span>
          </div>
        </div>

        {/* Positioning & Technical Focus */}
        <div className={`p-4 rounded-3xl border shadow-md ${cardShell}`}>
          {sectionHeading(<Target className="w-3.5 h-3.5 text-blue-400" />, 'Positioning & Technical Focus')}
          <p className="text-xs leading-relaxed text-zinc-400 mb-3">
            AI/ML Developer building local RAG systems, OCR and document-AI pipelines, and practical predictive models
          </p>
          <div className="space-y-3">
            {POSITIONING_ITEMS.map((item, index) => (
              <div key={item.title} className="flex gap-2.5">
                <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30 text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {index + 1}
                </span>
                <div>
                  <p className="text-xs font-bold leading-tight">{item.title}</p>
                  <p className="text-[11px] text-zinc-400 leading-relaxed mt-1">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* AI Tooling & Authenticity Disclosure */}
        <div className={`p-4 rounded-3xl border shadow-md ${cardShell}`}>
          {sectionHeading(<Sparkles className="w-3.5 h-3.5 text-amber-400" />, 'AI Tooling & Authenticity Disclosure')}
          <p className="text-xs leading-relaxed text-zinc-400">
            I use AI tools to assist with ideation, drafting, and code scaffolding. All architectural decisions,
            end-to-end implementations, and evaluation benchmarks are 100% my own.
          </p>
        </div>

        {/* Academic Degree */}
        <div className={`p-4 rounded-3xl border shadow-md ${cardShell}`}>
          {sectionHeading(<GraduationCap className="w-3.5 h-3.5 text-indigo-400" />, 'Academic Degree')}
          <p className="text-xs font-bold leading-snug">
            B.Tech in Computer Science & Engineering (AI & ML Specialization)
          </p>
          <p className="text-[11px] text-zinc-400 mt-1">
            Centurion University of Technology and Management (CUTM)
          </p>
          <p className="text-[11px] font-semibold text-emerald-400 mt-1">CGPA: 9.01 / 10.0</p>
        </div>

        {/* Industry Experience */}
        <div className={`p-4 rounded-3xl border shadow-md ${cardShell}`}>
          {sectionHeading(<Briefcase className="w-3.5 h-3.5 text-emerald-400" />, 'Industry Experience')}
          <p className="text-xs font-bold">AI/ML Intern</p>
          <p className="text-[11px] text-zinc-400 mt-1">InternPe (August - September 2026 (4-Week Program))</p>
          <p className="text-[10px] font-mono text-amber-400 mt-1.5">Offer ID: IPI#87258</p>
        </div>

        {/* Certifications — full names from the CV */}
        <div className={`p-4 rounded-3xl border shadow-md ${cardShell}`}>
          {sectionHeading(<ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />, 'Certifications')}
          <div className="space-y-2.5">
            {PORTFOLIO_DATA.certifications.map((cert, index) => (
              <div key={cert.id} className="flex gap-2.5">
                <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30 text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {index + 1}
                </span>
                <div>
                  <p className="text-xs font-semibold leading-snug">{cert.title}</p>
                  <p className="text-[10px] text-zinc-400 mt-0.5">
                    {cert.issuer} • {cert.date}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => openApp('resume')}
            className="p-3 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-400 hover:bg-amber-500/25 flex items-center justify-center gap-2 text-xs font-semibold transition-all"
          >
            <FileText className="w-4 h-4" />
            <span>Open Resume</span>
          </button>

          <button
            onClick={() => openApp('contact')}
            className="p-3 rounded-2xl bg-blue-500/15 border border-blue-500/30 text-blue-400 hover:bg-blue-500/25 flex items-center justify-center gap-2 text-xs font-semibold transition-all"
          >
            <Mail className="w-4 h-4" />
            <span>Contact Abinash</span>
          </button>
        </div>
      </div>
    </div>
  );
};
