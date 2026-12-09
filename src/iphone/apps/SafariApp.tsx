import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Compass,
  ExternalLink,
  Github,
  Globe,
  Linkedin,
  Lock,
  RotateCw,
  Search,
  Share2,
  ShieldCheck
} from 'lucide-react';
import {
  StudioScreen,
  StudioTopBar,
  StudioHeadline,
  StudioSection,
  StudioCard,
  StudioChip,
  StudioRow,
  StudioButton,
  StudioIconButton,
  StudioTab
} from '../components/studio';
import { PORTFOLIO_DATA } from '../data/portfolio';
import { useOSStore } from '../store/useOSStore';

interface Bookmark {
  id: string;
  title: string;
  url: string;
  kind: 'github' | 'linkedin' | 'verify' | 'web';
}

const FAVORITES: Bookmark[] = [
  { id: 'github', title: 'GitHub', url: PORTFOLIO_DATA.personal.github, kind: 'github' },
  { id: 'linkedin', title: 'LinkedIn', url: PORTFOLIO_DATA.personal.linkedin, kind: 'linkedin' },
  { id: 'oracle', title: 'Oracle', url: 'https://catalog-education.oracle.com', kind: 'verify' },
  { id: 'deloitte', title: 'Deloitte', url: 'https://forage.com/verify/6a7f3098aa694bdf89596229', kind: 'verify' },
  { id: 'tata', title: 'Tata GenAI', url: 'https://forage.com/verify/6a7c8a233266dbc982059c85', kind: 'verify' },
  { id: 'elementsofai', title: 'Elements of AI', url: 'https://www.elementsofai.com/', kind: 'web' },
  { id: 'cutm', title: 'CUTM', url: 'https://cutm.ac.in', kind: 'web' },
  { id: 'doculens', title: 'DocuLens', url: 'https://github.com/abinash123hg/retrieval-augmented-vision-ai-assistant', kind: 'github' }
];

const iconFor = (kind: Bookmark['kind']) => {
  if (kind === 'github') return <Github size={18} strokeWidth={1.8} />;
  if (kind === 'linkedin') return <Linkedin size={18} strokeWidth={1.8} />;
  if (kind === 'verify') return <ShieldCheck size={18} strokeWidth={1.8} />;
  return <Globe size={18} strokeWidth={1.8} />;
};

export const SafariApp: React.FC = () => {
  const { safariUrl, safariTitle, setSafariNavigation, showToast } = useOSStore();

  const [history, setHistory] = useState<string[]>(() => [safariUrl || 'home']);
  const [index, setIndex] = useState(0);
  const [inputUrl, setInputUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [tab, setTab] = useState('start');
  const frameRef = useRef<HTMLIFrameElement>(null);

  const currentUrl = history[index] || 'home';
  const isHome = currentUrl === 'home' || currentUrl === '' || currentUrl === 'about:blank';
  const isGithub = /github\.com/i.test(currentUrl);
  const isLinkedin = /linkedin\.com/i.test(currentUrl);

  useEffect(() => {
    if (safariUrl && safariUrl !== currentUrl) navigateTo(safariUrl);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [safariUrl]);

  useEffect(() => {
    setInputUrl(isHome ? '' : currentUrl);
  }, [currentUrl, isHome]);

  const navigateTo = (url: string) => {
    let clean = url.trim();
    if (!clean) clean = 'home';
    else if (clean !== 'home' && !/^https?:\/\//i.test(clean)) clean = `https://${clean}`;

    setLoading(true);
    setHistory((prev) => [...prev.slice(0, index + 1), clean]);
    setIndex((prev) => prev + 1);
    setSafariNavigation(clean);
    setTab(/github\.com|linkedin\.com/i.test(clean) ? 'reader' : clean === 'home' ? 'start' : 'page');
    window.setTimeout(() => setLoading(false), 600);
  };

  const goBack = () => {
    if (index <= 0) return;
    const next = index - 1;
    setIndex(next);
    setSafariNavigation(history[next]);
    setTab(/github\.com|linkedin\.com/i.test(history[next]) ? 'reader' : 'page');
  };

  const goForward = () => {
    if (index >= history.length - 1) return;
    const next = index + 1;
    setIndex(next);
    setSafariNavigation(history[next]);
    setTab(/github\.com|linkedin\.com/i.test(history[next]) ? 'reader' : 'page');
  };

  useEffect(() => {
    const onEdgeBack = (event: Event) => {
      if (index <= 0) return;
      event.preventDefault();
      goBack();
    };
    window.addEventListener('ios:edge-back', onEdgeBack);
    return () => window.removeEventListener('ios:edge-back', onEdgeBack);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  const share = () => {
    const target = isHome ? window.location.href : currentUrl;
    navigator.clipboard?.writeText(target);
    showToast({ id: `safari-copy-${Date.now()}`, title: 'Link copied', subtitle: target });
  };

  const tabs: StudioTab[] = [
    { id: 'start', label: 'Start', icon: <Compass /> },
    { id: 'page', label: 'Page', icon: <Globe /> },
    { id: 'reader', label: 'Reader', icon: <BookOpen /> }
  ];

  return (
    <StudioScreen tabs={tabs} activeTab={tab} onTabChange={(next) => {
      if (next === 'start') {
        navigateTo('home');
        return;
      }
      setTab(next);
    }}>
      <StudioTopBar
        onBack={index > 0 ? goBack : undefined}
        backLabel={index > 0 ? 'Back' : 'Home'}
        actions={
          <>
            <StudioIconButton label="Share this page" onClick={share}>
              <Share2 size={16} strokeWidth={1.8} />
            </StudioIconButton>
            {!isHome ? (
              <StudioIconButton
                label="Open in a new window"
                onClick={() => window.open(currentUrl, '_blank', 'noopener,noreferrer')}
              >
                <ExternalLink size={15} strokeWidth={1.9} />
              </StudioIconButton>
            ) : null}
          </>
        }
      />

      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (inputUrl.trim()) navigateTo(inputUrl);
        }}
        className="relative"
      >
        {isHome ? (
          <Search
            size={15}
            strokeWidth={1.9}
            className="absolute left-3 top-1/2 -translate-y-1/2"
            style={{ color: 'var(--st-muted)' }}
            aria-hidden="true"
          />
        ) : (
          <Lock
            size={14}
            strokeWidth={2}
            className="absolute left-3 top-1/2 -translate-y-1/2"
            style={{ color: 'var(--st-muted)' }}
            aria-hidden="true"
          />
        )}
        <input
          value={inputUrl}
          onChange={(event) => setInputUrl(event.target.value)}
          placeholder="Search or enter a website"
          aria-label="Address"
          className="st-input"
          style={{ paddingLeft: 34, paddingRight: 38 }}
        />
        {!isHome ? (
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setReloadKey((key) => key + 1);
              window.setTimeout(() => setLoading(false), 600);
            }}
            aria-label="Reload"
            className="absolute right-3 top-1/2 -translate-y-1/2"
            style={{ color: 'var(--st-muted)' }}
          >
            <RotateCw size={15} strokeWidth={1.9} className={loading ? 'animate-spin' : undefined} />
          </button>
        ) : null}
      </form>

      {tab === 'start' && (
        <>
          <StudioHeadline title="Safari" caption="The links a hiring manager usually clicks first." />

          <StudioSection title="Favourites">
            <div className="grid grid-cols-4 gap-3">
              {FAVORITES.map((fav) => (
                <button
                  key={fav.id}
                  type="button"
                  onClick={() => navigateTo(fav.url)}
                  className="flex flex-col items-center gap-1.5"
                >
                  <span className="st-iconbtn" style={{ width: 52, height: 52, borderRadius: 16 }}>
                    {iconFor(fav.kind)}
                  </span>
                  <span className="st-caption" style={{ fontSize: 10.5, textAlign: 'center', lineHeight: 1.2 }}>
                    {fav.title}
                  </span>
                </button>
              ))}
            </div>
          </StudioSection>

          <StudioSection title="Frequently visited">
            <StudioCard padded={false}>
              <StudioRow
                title="GitHub, abinash123hg"
                caption="Repositories, FastMCP tools and RAG pipelines"
                leading={<Github size={17} strokeWidth={1.8} />}
                chevron
                onClick={() => navigateTo(PORTFOLIO_DATA.personal.github)}
              />
              <StudioRow
                title="LinkedIn"
                caption="Experience, network and verified credentials"
                leading={<Linkedin size={17} strokeWidth={1.8} />}
                chevron
                onClick={() => navigateTo(PORTFOLIO_DATA.personal.linkedin)}
              />
            </StudioCard>
          </StudioSection>

          <StudioCard>
            <div className="flex items-center gap-2">
              <ShieldCheck size={16} strokeWidth={1.9} />
              <span className="st-row__title">Private by default</span>
            </div>
            <p className="st-caption" style={{ marginTop: 6 }}>
              External sites load in an isolated frame. GitHub and LinkedIn refuse to be framed, so they open in the
              reader view here and in a real tab when you press the arrow.
            </p>
          </StudioCard>
        </>
      )}

      {tab === 'page' && (
        <div className="st-card overflow-hidden" style={{ minHeight: 420 }}>
          {isHome ? (
            <div className="flex h-full flex-col items-center justify-center gap-2" style={{ padding: 30 }}>
              <Globe size={26} strokeWidth={1.5} style={{ color: 'var(--st-muted)' }} />
              <p className="st-caption">Nothing loaded yet. Start from a favourite or type an address.</p>
            </div>
          ) : (
            <iframe
              ref={frameRef}
              key={`${currentUrl}-${reloadKey}`}
              src={currentUrl}
              title={safariTitle || 'Safari'}
              className="border-none"
              style={{ width: '100%', height: '68vh' }}
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-downloads"
              onLoad={() => setLoading(false)}
            />
          )}
        </div>
      )}

      {tab === 'reader' && (
        <>
          <StudioHeadline
            title={isGithub ? 'abinash123hg' : isLinkedin ? 'Abinash Swain' : 'Reader'}
            caption={isGithub ? 'GitHub profile' : isLinkedin ? 'LinkedIn profile' : 'Reader view'}
          />

          {isGithub && (
            <>
              <StudioCard>
                <p className="st-body">
                  Local retrieval-augmented generation, OCR-driven document AI, and predictive ML pipelines.
                </p>
              </StudioCard>
              <StudioSection title="Featured repositories">
                <StudioCard padded={false}>
                  {PORTFOLIO_DATA.projects.slice(0, 3).map((repo) => (
                    <StudioRow
                      key={repo.id}
                      title={repo.githubUrl.replace(/\.git$/, '').split('/').pop() ?? repo.title}
                      caption={repo.tagline}
                      chevron
                      onClick={() => window.open(repo.githubUrl, '_blank', 'noopener,noreferrer')}
                    />
                  ))}
                </StudioCard>
              </StudioSection>
            </>
          )}

          {isLinkedin && (
            <StudioCard padded={false}>
              <StudioRow title="Education" caption={PORTFOLIO_DATA.personal.college} />
              <StudioRow title="Degree" caption={PORTFOLIO_DATA.personal.degree} />
              <StudioRow title="Experience" caption={`${PORTFOLIO_DATA.experience[0].company}, ${PORTFOLIO_DATA.experience[0].role}`} />
              <StudioRow title="Location" caption={PORTFOLIO_DATA.personal.location} />
            </StudioCard>
          )}

          {!isGithub && !isLinkedin && (
            <StudioCard>
              <p className="st-caption">
                Reader view is available for sites that block framing. Open the page tab or use the arrow to view it in a
                real tab.
              </p>
            </StudioCard>
          )}

          <div className="flex gap-2">
            <StudioButton full onClick={goBack}>
              Back
            </StudioButton>
            <StudioButton full onClick={goForward}>
              Forward
            </StudioButton>
          </div>
        </>
      )}
    </StudioScreen>
  );
};
