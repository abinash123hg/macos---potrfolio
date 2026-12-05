import React from 'react';
import {
  MapPin,
  Mail,
  Phone,
  ExternalLink,
  FileText,
  FolderOpen,
  GraduationCap,
  ShieldCheck,
  Award
} from 'lucide-react';
import { AppHeader } from '../../ui/AppHeader';
import { PORTFOLIO_DATA } from '../../../data/portfolio';
import { useOSStore } from '../../../store/useOSStore';
import { mac, MetaRow, DocSection, MacButton } from '../../ui/MacKit';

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

/**
 * About — a wide macOS window: identity strip across the top, then a real
 * two-column body (system table + credentials on the left, focus and disclosure
 * on the right). Deliberately not a narrow centred column.
 */
export const AboutApp: React.FC = () => {
  const { openApp, openSafari, theme } = useOSStore();
  const isDark = theme === 'dark';
  const p = PORTFOLIO_DATA.personal;

  const stats = [
    { value: `${PORTFOLIO_DATA.certifications.length}`, label: 'Certifications' },
    { value: `${PORTFOLIO_DATA.projects.length}`, label: 'Projects' },
    { value: '9.01', label: 'CGPA / 10' }
  ];

  return (
    <div className={`mac-app flex min-h-0 w-full flex-1 flex-col overflow-hidden ${mac.page(isDark)}`}>
      <AppHeader title="About" subtitle={`${p.name} · AI/ML Developer`} />

      <div className="flex-1 overflow-y-auto no-scrollbar">
        <div className="w-full px-6 py-5">
          {/* Identity strip */}
          <div className="flex flex-wrap items-center gap-5">
            <div
              className={`h-[72px] w-[72px] shrink-0 overflow-hidden rounded-[10px] border ${mac.hair(isDark)} ${
                isDark ? 'bg-black/40' : 'bg-neutral-200'
              }`}
            >
              <img
                src="/assets/images/abinash-profile-384.webp"
                srcSet="/assets/images/abinash-profile-192.webp 192w, /assets/images/abinash-profile-384.webp 384w"
                sizes="72px"
                alt={p.name}
                className="h-full w-full object-cover"
                decoding="async"
              />
            </div>

            <div className="min-w-[220px] flex-1">
              <h2 className={`text-[20px] font-semibold leading-tight tracking-[-0.01em] ${mac.text(isDark)}`}>
                {p.name}
              </h2>
              <p className={`mt-0.5 text-[12.5px] ${mac.text(isDark)}`}>
                AI/ML Developer — RAG, Document AI & Predictive Systems
              </p>
              <div className={`mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] ${mac.dim(isDark)}`}>
                <span className="flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  {p.location}
                </span>
                <span>·</span>
                <span className="flex items-center gap-1">
                  <Mail className="h-3 w-3" />
                  {p.email}
                </span>
                <span>·</span>
                <span className="flex items-center gap-1">
                  <Phone className="h-3 w-3" />
                  {p.phone}
                </span>
              </div>
            </div>

            <div className={`flex shrink-0 items-stretch gap-0 border-l pl-5 ${mac.hair(isDark)}`}>
              {stats.map((stat, index) => (
                <div
                  key={stat.label}
                  className={`px-4 ${index > 0 ? `border-l ${mac.hair(isDark)}` : ''}`}
                >
                  <div className={`text-[17px] font-semibold leading-tight tabular-nums ${mac.text(isDark)}`}>
                    {stat.value}
                  </div>
                  <div className={`mt-0.5 text-[10px] uppercase tracking-[0.06em] ${mac.dim(isDark)}`}>
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Two-column body */}
          <div className="mt-5 grid gap-x-7 gap-y-5 md:grid-cols-2">
            <div className="min-w-0 space-y-5">
              <div className={`overflow-hidden rounded-lg border ${mac.hair(isDark)} ${mac.panel(isDark)}`}>
                <MetaRow isDark={isDark} label="Role">
                  AI/ML Developer
                </MetaRow>
                <MetaRow isDark={isDark} label="Focus">
                  Local RAG, handwriting OCR, predictive ML
                </MetaRow>
                <MetaRow isDark={isDark} label="Degree">
                  B.Tech CSE (AI &amp; ML) · CUTM
                </MetaRow>
                <MetaRow isDark={isDark} label="Location">
                  {p.locationShort}
                </MetaRow>
                <MetaRow isDark={isDark} label="Credentials">
                  <span className="flex items-center gap-1.5">
                    <Award className="h-3.5 w-3.5 opacity-60" />
                    {PORTFOLIO_DATA.certifications.length} certificates · {PORTFOLIO_DATA.projects.length} projects
                  </span>
                </MetaRow>
              </div>

              <DocSection isDark={isDark} label="Academic degree">
                <div className="flex items-start gap-2">
                  <GraduationCap className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${mac.dim(isDark)}`} />
                  <div>
                    <p className={`text-[12px] font-medium ${mac.text(isDark)}`}>
                      B.Tech in Computer Science &amp; Engineering (AI &amp; ML Specialization)
                    </p>
                    <p className={`text-[11.5px] ${mac.dim(isDark)}`}>
                      Centurion University of Technology and Management (CUTM) · CGPA 9.01 / 10.0
                    </p>
                  </div>
                </div>
              </DocSection>

              <DocSection isDark={isDark} label="Industry experience">
                <div className="flex items-start gap-2">
                  <ShieldCheck className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${mac.dim(isDark)}`} />
                  <div>
                    <p className={`text-[12px] font-medium ${mac.text(isDark)}`}>AI/ML Intern — InternPe</p>
                    <p className={`text-[11.5px] ${mac.dim(isDark)}`}>
                      August – September 2026 (4-week program) · Offer ID IPI#87258
                    </p>
                  </div>
                </div>
              </DocSection>
            </div>

            <div className="min-w-0 space-y-5">
              <DocSection isDark={isDark} label="Technical focus">
                <div className="space-y-2.5">
                  {POSITIONING_ITEMS.map((item, index) => (
                    <div key={item.title} className="flex gap-2.5">
                      <span className={`w-4 shrink-0 text-[11px] tabular-nums ${mac.dim(isDark)}`}>{index + 1}.</span>
                      <div>
                        <p className={`text-[12px] font-medium leading-tight ${mac.text(isDark)}`}>{item.title}</p>
                        <p className={`mt-0.5 text-[11.5px] leading-relaxed ${mac.dim(isDark)}`}>{item.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </DocSection>

              <DocSection isDark={isDark} label="AI tooling & authenticity">
                <p className={`text-[11.5px] leading-relaxed ${mac.dim(isDark)}`}>
                  I use AI tools to assist with ideation, drafting, and code scaffolding. All architectural decisions,
                  end-to-end implementations, and evaluation benchmarks are 100% my own.
                </p>
              </DocSection>

              <DocSection isDark={isDark} label="Elsewhere">
                <div className="flex flex-wrap items-center gap-2">
                  <MacButton isDark={isDark} onClick={() => openSafari(p.github, 'GitHub — abinash123hg')}>
                    GitHub
                    <ExternalLink className="h-3 w-3 opacity-60" />
                  </MacButton>
                  <MacButton isDark={isDark} onClick={() => openSafari(p.linkedin, 'LinkedIn — Abinash Swain')}>
                    LinkedIn
                    <ExternalLink className="h-3 w-3 opacity-60" />
                  </MacButton>
                </div>
              </DocSection>
            </div>
          </div>

          <div className={`mt-5 flex flex-wrap items-center gap-2 border-t pt-4 pb-1 ${mac.hair(isDark)}`}>
            <MacButton isDark={isDark} variant="primary" onClick={() => openApp('resume')}>
              <FileText className="h-3.5 w-3.5" />
              Open Resume
            </MacButton>
            <MacButton isDark={isDark} onClick={() => openApp('projects')}>
              <FolderOpen className="h-3.5 w-3.5" />
              Projects
            </MacButton>
            <MacButton isDark={isDark} onClick={() => openApp('certificates')}>
              <Award className="h-3.5 w-3.5" />
              Certificates
            </MacButton>
            <MacButton isDark={isDark} onClick={() => openApp('contact')}>
              <Mail className="h-3.5 w-3.5" />
              Contact
            </MacButton>
          </div>
        </div>
      </div>

      <div className={`flex h-[22px] shrink-0 items-center border-t px-3 text-[10.5px] ${mac.hair(isDark)} ${mac.chrome(isDark)} ${mac.dim(isDark)}`}>
        <span>{p.targetRole}</span>
        <span className="ml-auto flex items-center gap-1">
          <Phone className="h-2.5 w-2.5" />
          {p.phone}
        </span>
      </div>
    </div>
  );
};
