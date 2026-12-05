import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  Search,
  ExternalLink,
  FileText,
  ShieldCheck,
  Calendar,
  Hash,
  ChevronRight,
  Printer,
  Maximize2,
  X
} from 'lucide-react';
import { AppHeader } from '../../ui/AppHeader';
import { PORTFOLIO_DATA } from '../../../data/portfolio';
import { Certification } from '../../../types/abinash';
import { useOSStore } from '../../../store/useOSStore';
import { resolveMediaUrl } from '../../../utils/mediaResolver';

type CertWithDoc = Certification & { pdfUrl?: string };

const ANTHROPIC = 'Anthropic';

/**
 * macOS Certificates — a Finder/Mail style three-pane window:
 *   sidebar (libraries) · middle list (documents) · right detail (the scan).
 * Deliberately quiet: neutral surfaces, one accent colour, hairline borders,
 * 11–12px system type. No gradients, no badges, no scale-on-hover.
 */
export const CertificationsApp: React.FC = () => {
  const { theme, showToast } = useOSStore();
  const isDark = theme === 'dark';
  const certs = PORTFOLIO_DATA.certifications as CertWithDoc[];

  const groups = useMemo(() => {
    const map = new Map<string, CertWithDoc[]>();
    for (const cert of certs) {
      const list = map.get(cert.issuer) ?? [];
      list.push(cert);
      map.set(cert.issuer, list);
    }
    return [...map.entries()].sort((a, b) => b[1].length - a[1].length);
  }, [certs]);

  const [group, setGroup] = useState<string>(ANTHROPIC);
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const list = useMemo(() => {
    const base = group === 'all' ? certs : certs.filter((cert) => cert.issuer === group);
    const q = query.trim().toLowerCase();
    if (!q) return base;
    return base.filter((cert) => `${cert.title} ${cert.issuer} ${cert.skills.join(' ')}`.toLowerCase().includes(q));
  }, [certs, group, query]);

  const active = list.find((cert) => cert.id === selectedId) ?? list[0] ?? null;

  // Full-size viewer: the scan opens on top of the window, uncropped.
  const [viewerOpen, setViewerOpen] = useState(false);

  useEffect(() => {
    if (!viewerOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setViewerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [viewerOpen]);

  const surface = isDark ? 'bg-[#1c1c1e]' : 'bg-[#f2f2f5]';
  const sidebarBg = isDark ? 'bg-black/25' : 'bg-[#e8e8ec]';
  const listBg = isDark ? 'bg-[#232325]' : 'bg-white';
  const detailBg = isDark ? 'bg-[#1c1c1e]' : 'bg-[#f7f7f9]';
  const hair = isDark ? 'border-white/[0.08]' : 'border-black/[0.08]';
  const textMain = isDark ? 'text-neutral-100' : 'text-neutral-900';
  const textDim = isDark ? 'text-neutral-400' : 'text-neutral-500';

  const openDocument = (cert: CertWithDoc) => {
    if (!cert.pdfUrl) {
      showToast({ id: `no-doc-${cert.id}`, title: 'No document attached', subtitle: cert.title });
      return;
    }
    window.open(cert.pdfUrl, '_blank', 'noopener');
  };

  return (
    <div className={`mac-app flex-1 min-h-0 w-full flex flex-col overflow-hidden select-none ${surface} ${textMain}`}>
      <AppHeader
        title="Certificates"
        subtitle={`${certs.length} credentials`}
        rightAction={
          <div className={`flex items-center gap-1.5 h-6 px-2 rounded-md border ${hair} ${isDark ? 'bg-white/[0.06]' : 'bg-white'}`}>
            <Search className={`w-3 h-3 ${textDim}`} />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search"
              spellCheck={false}
              className={`w-28 bg-transparent text-[11px] outline-none placeholder:text-neutral-500 ${textMain}`}
            />
          </div>
        }
      />

      <div className="flex-1 min-h-0 flex">
        {/* ── Sidebar ───────────────────────────────────────────── */}
        <aside className={`w-[188px] shrink-0 flex flex-col overflow-y-auto no-scrollbar py-2 border-r ${hair} ${sidebarBg}`}>
          <p className={`px-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.06em] ${textDim}`}>Library</p>
          {[
            { id: 'all', label: 'All Certificates', count: certs.length },
            { id: ANTHROPIC, label: 'Anthropic', count: groups.find((g) => g[0] === ANTHROPIC)?.[1].length ?? 0 }
          ].map(({ id, label, count }) => {
            const on = group === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => { setGroup(id); setSelectedId(null); }}
                className={`mx-1.5 mb-0.5 flex items-center gap-1.5 h-[26px] pl-2 pr-1.5 rounded-md text-[12px] ${
                  on
                    ? isDark ? 'bg-white/[0.13] text-white' : 'bg-black/[0.09] text-black'
                    : `hover:bg-black/[0.05] dark:hover:bg-white/[0.06] ${textMain}`
                }`}
              >
                <Award className={`w-3.5 h-3.5 shrink-0 ${on ? 'text-[#0A84FF]' : textDim}`} />
                <span className="flex-1 text-left truncate">{label}</span>
                <span className={`text-[10.5px] tabular-nums ${textDim}`}>{count}</span>
              </button>
            );
          })}

          <p className={`px-3 pt-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.06em] ${textDim}`}>Issuers</p>
          {groups
            .filter(([issuer]) => issuer !== ANTHROPIC)
            .map(([issuer, items]) => {
              const on = group === issuer;
              return (
                <button
                  key={issuer}
                  type="button"
                  onClick={() => { setGroup(issuer); setSelectedId(null); }}
                  className={`mx-1.5 mb-0.5 flex items-center gap-1.5 h-[26px] pl-2 pr-1.5 rounded-md text-[12px] ${
                    on
                      ? isDark ? 'bg-white/[0.13] text-white' : 'bg-black/[0.09] text-black'
                      : `hover:bg-black/[0.05] dark:hover:bg-white/[0.06] ${textMain}`
                  }`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${on ? 'bg-[#0A84FF]' : isDark ? 'bg-neutral-600' : 'bg-neutral-400'}`} />
                  <span className="flex-1 text-left truncate">{issuer}</span>
                  <span className={`text-[10.5px] tabular-nums ${textDim}`}>{items.length}</span>
                </button>
              );
            })}
        </aside>

        {/* ── Middle list ───────────────────────────────────────── */}
        <div className={`w-[268px] shrink-0 flex flex-col border-r ${hair} ${listBg}`}>
          <div className={`h-7 shrink-0 flex items-center px-3 border-b ${hair} text-[10.5px] font-medium ${textDim}`}>
            {group === 'all' ? 'All Certificates' : group}
            <span className="ml-auto tabular-nums">{list.length}</span>
          </div>
          <div className="flex-1 overflow-y-auto no-scrollbar">
            {list.length === 0 && (
              <p className={`px-3 py-6 text-[11.5px] ${textDim}`}>No certificates match “{query}”.</p>
            )}
            {list.map((cert) => {
              const on = active?.id === cert.id;
              return (
                <button
                  key={cert.id}
                  type="button"
                  onClick={() => setSelectedId(cert.id)}
                  className={`w-full flex items-center gap-2.5 px-2.5 py-2 text-left border-b ${hair} ${
                    on
                      ? isDark ? 'bg-[#0A84FF]/22' : 'bg-[#0A84FF]/12'
                      : isDark ? 'hover:bg-white/[0.04]' : 'hover:bg-black/[0.03]'
                  }`}
                >
                  <span className={`w-11 h-[30px] shrink-0 rounded-[5px] overflow-hidden border ${hair} ${isDark ? 'bg-black/50' : 'bg-neutral-200'}`}>
                    {cert.imageSrc && (
                      <img
                        src={resolveMediaUrl(cert.imageSrc, 'certifications')}
                        alt=""
                        loading="lazy"
                        className="w-full h-full object-cover object-top"
                      />
                    )}
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className={`block text-[11.5px] font-medium leading-tight truncate ${textMain}`}>{cert.title}</span>
                    <span className={`block text-[10px] truncate ${textDim}`}>{cert.issuer} · {cert.date}</span>
                  </span>
                  {on && <ChevronRight className="w-3 h-3 shrink-0 text-[#0A84FF]" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* ── Detail ────────────────────────────────────────────── */}
        <section className={`flex-1 min-w-0 flex flex-col overflow-y-auto no-scrollbar ${detailBg}`}>
          {active ? (
            <>
              <div className={`px-5 pt-4 pb-3 border-b ${hair}`}>
                <h2 className={`text-[15px] font-semibold leading-snug ${textMain}`}>{active.title}</h2>
                <div className={`mt-1 flex items-center gap-2 text-[11px] ${textDim}`}>
                  <ShieldCheck className="w-3.5 h-3.5 text-[#30d158]" />
                  <span>{active.issuer}</span>
                  <span>·</span>
                  <span>{active.date}</span>
                </div>
              </div>

              <div className="px-5 py-4">
                <button
                  type="button"
                  onClick={() => active.imageSrc && setViewerOpen(true)}
                  title="View certificate full size"
                  className={`group relative w-full rounded-lg overflow-hidden border p-2 ${hair} ${isDark ? 'bg-black/40' : 'bg-white'}`}
                >
                  {active.imageSrc ? (
                    <img
                      src={resolveMediaUrl(active.imageSrc, 'certifications')}
                      alt={active.title}
                      className="w-full max-h-[21vh] object-contain"
                    />
                  ) : (
                    <div className={`h-40 grid place-items-center ${textDim}`}>
                      <Award className="w-8 h-8" />
                    </div>
                  )}
                  <span className="pointer-events-none absolute right-2 top-2 flex items-center gap-1 rounded bg-black/65 px-1.5 py-0.5 text-[10px] text-white opacity-0 transition-opacity group-hover:opacity-100">
                    <Maximize2 className="w-2.5 h-2.5" />
                    View
                  </span>
                </button>

                <dl className={`mt-3 grid grid-cols-[84px_1fr] gap-y-1 text-[11.5px]`}>
                  <dt className={textDim}>Issuer</dt>
                  <dd className={textMain}>{active.issuer}</dd>
                  <dt className={textDim}>Awarded to</dt>
                  <dd className={textMain}>{PORTFOLIO_DATA.personal.name}</dd>
                  <dt className={textDim}>Issued</dt>
                  <dd className={`${textMain} flex items-center gap-1`}>
                    <Calendar className="w-3 h-3 opacity-60" />
                    {active.date}
                  </dd>
                  {active.credentialId && (
                    <>
                      <dt className={textDim}>Credential ID</dt>
                      <dd className={`${textMain} font-mono text-[11px] flex items-center gap-1.5`}>
                        <Hash className="w-3 h-3 opacity-60" />
                        {active.credentialId}
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(active.credentialId!);
                            showToast({ id: `copy-${active.id}`, title: 'Credential ID copied', subtitle: active.credentialId });
                          }}
                          className="ml-1 text-[10px] text-[#0A84FF] hover:underline"
                        >
                          Copy
                        </button>
                      </dd>
                    </>
                  )}
                  {active.skills.length > 0 && (
                    <>
                      <dt className={textDim}>Covers</dt>
                      <dd className={textMain}>{active.skills.join(' · ')}</dd>
                    </>
                  )}
                </dl>

                {active.description && (
                  <p className={`mt-2 text-[11.5px] leading-relaxed line-clamp-3 ${textDim}`}>{active.description}</p>
                )}

                <div className="mt-3 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => active.imageSrc && setViewerOpen(true)}
                    className="flex items-center gap-1.5 h-7 px-3 rounded-md bg-[#0A84FF] hover:bg-[#0a7ae8] text-white text-[11.5px] font-medium"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    View Certificate
                  </button>
                  <button
                    type="button"
                    onClick={() => openDocument(active)}
                    className="flex items-center gap-1.5 h-7 px-3 rounded-md bg-[#0A84FF] hover:bg-[#0a7ae8] text-white text-[11.5px] font-medium"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    Open document
                  </button>
                  {active.verificationUrl && (
                    <button
                      type="button"
                      onClick={() => window.open(active.verificationUrl, '_blank', 'noopener')}
                      className={`flex items-center gap-1.5 h-7 px-3 rounded-md border ${hair} ${isDark ? 'hover:bg-white/[0.07]' : 'hover:bg-black/[0.04]'} text-[11.5px] font-medium ${textMain}`}
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Verify
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className={`flex items-center gap-1.5 h-7 px-3 rounded-md border ${hair} ${isDark ? 'hover:bg-white/[0.07]' : 'hover:bg-black/[0.04]'} text-[11.5px] font-medium ${textMain}`}
                  >
                    <Printer className="w-3.5 h-3.5" />
                    Print
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className={`flex-1 grid place-items-center text-[11.5px] ${textDim}`}>Select a certificate</div>
          )}
        </section>
      </div>

      {viewerOpen && active?.imageSrc && (
        <div
          className="fixed inset-0 z-[9999] flex flex-col bg-black/95 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setViewerOpen(false)}
        >
          <div className="flex h-11 shrink-0 items-center justify-between px-4 text-white">
            <div className="min-w-0">
              <p className="truncate text-[12.5px] font-medium">{active.title}</p>
              <p className="truncate text-[10.5px] text-white/60">
                {active.issuer} · {active.date}
              </p>
            </div>
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                setViewerOpen(false);
              }}
              className="flex h-7 items-center gap-1.5 rounded-md border border-white/20 bg-white/10 px-2.5 text-[11.5px] hover:bg-white/20"
            >
              <X className="h-3.5 w-3.5" />
              Close
            </button>
          </div>
          <div className="flex flex-1 items-center justify-center overflow-auto p-4">
            <img
              src={resolveMediaUrl(active.imageSrc, 'certifications')}
              alt={active.title}
              onClick={(event) => event.stopPropagation()}
              className="max-h-full max-w-full object-contain"
            />
          </div>
        </div>
      )}

      {/* Status bar, the way a Mac window ends */}
      <div className={`h-[22px] shrink-0 flex items-center gap-3 px-3 border-t ${hair} ${isDark ? 'bg-black/25' : 'bg-[#ececef]'} text-[10.5px] ${textDim}`}>
        <span>{list.length} items</span>
        <span>·</span>
        <span>{certs.length} total credentials</span>
        {active && (
          <>
            <span className="ml-auto truncate max-w-[40%]">{active.title}</span>
          </>
        )}
      </div>
    </div>
  );
};

export const CertificationsAppIcon = Award;
