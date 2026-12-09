import React, { useEffect, useState } from 'react';
import { BarChart2, Boxes, Github, Layers, ExternalLink, CheckCircle2, Search, X } from 'lucide-react';
import {
  StudioScreen,
  StudioTopBar,
  StudioHeadline,
  StudioSection,
  StudioCard,
  StudioSegmented,
  StudioChip,
  StudioStatStrip,
  StudioRow,
  StudioButton,
  StudioEmpty,
  StudioTab
} from '../components/studio';
import { PORTFOLIO_DATA } from '../data/portfolio';
import { useOSStore } from '../store/useOSStore';

const TABS: StudioTab[] = [
  { id: 'work', label: 'Work', icon: <Boxes /> },
  { id: 'architecture', label: 'Build', icon: <Layers /> },
  { id: 'metrics', label: 'Results', icon: <BarChart2 /> }
];

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'llm', label: 'LLM & RAG' },
  { value: 'ml', label: 'ML' },
  { value: 'backend', label: 'Backend' }
];

export const ProjectsApp: React.FC = () => {
  const { openSafari, selectedProjectId, selectProject } = useOSStore();
  const [tab, setTab] = useState('work');
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');

  const projects = PORTFOLIO_DATA.projects;
  const featured = projects.find((project) => project.featured) ?? projects[0];
  const active = projects.find((project) => project.id === selectedProjectId) ?? featured;

  // Edge-swipe and the back affordance return to the list before leaving the app.
  useEffect(() => {
    const onEdgeBack = (event: Event) => {
      if (tab === 'work') return;
      event.preventDefault();
      setTab('work');
    };
    window.addEventListener('ios:edge-back', onEdgeBack);
    return () => window.removeEventListener('ios:edge-back', onEdgeBack);
  }, [tab]);

  const matches = (project: (typeof projects)[number]) => {
    if (filter === 'llm' && !/RAG|LLM|Agent/i.test(`${project.category} ${project.title}`)) return false;
    if (filter === 'ml' && !/Machine Learning|AI \/ Machine Learning/i.test(project.category)) return false;
    if (filter === 'backend' && !project.technologies.includes('FastAPI')) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      project.title.toLowerCase().includes(q) ||
      project.tagline.toLowerCase().includes(q) ||
      project.technologies.some((tech) => tech.toLowerCase().includes(q))
    );
  };

  const visible = projects.filter(matches);

  const select = (id: string) => {
    selectProject(id);
    setTab('architecture');
  };

  return (
    <StudioScreen tabs={TABS} activeTab={tab} onTabChange={setTab}>
      <StudioTopBar
        onBack={tab === 'work' ? undefined : () => setTab('work')}
        backLabel={tab === 'work' ? 'Home' : 'Projects'}
      />

      {tab === 'work' && (
        <>
          <StudioHeadline
            title="Projects"
            caption={`${projects.length} systems built and measured. Tap one to read how it works.`}
          />

          <div className="relative">
            <Search
              size={15}
              strokeWidth={1.9}
              className="absolute left-3 top-1/2 -translate-y-1/2"
              style={{ color: 'var(--st-muted)' }}
              aria-hidden="true"
            />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search a stack, a metric, a technique"
              aria-label="Search projects"
              className="st-input"
              style={{ paddingLeft: 36, paddingRight: query ? 36 : 14 }}
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2"
                style={{ color: 'var(--st-muted)' }}
              >
                <X size={15} strokeWidth={2.2} />
              </button>
            ) : null}
          </div>

          <StudioSegmented ariaLabel="Filter projects" options={FILTERS} value={filter} onChange={setFilter} />

          <div className="flex flex-col gap-3">
            {visible.map((project) => (
              <StudioCard key={project.id} onClick={() => select(project.id)} className="flex flex-col gap-2.5">
                <div className="st-thumb" style={{ aspectRatio: '16 / 9' }}>
                  {project.image ? (
                    <img src={project.image} alt="" className="h-full w-full object-cover" loading="lazy" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center" style={{ color: 'var(--st-muted)' }}>
                      <Boxes size={26} strokeWidth={1.4} />
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2">
                  <StudioChip>{project.category}</StudioChip>
                  <span className="st-caption">{project.technologies.length} tools</span>
                </div>

                <h3 className="st-heading">{project.title}</h3>
                <p className="st-caption" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {project.tagline}
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {project.technologies.slice(0, 4).map((tech) => (
                    <StudioChip key={tech}>{tech}</StudioChip>
                  ))}
                </div>
              </StudioCard>
            ))}

            {visible.length === 0 && (
              <StudioEmpty title="No project matches that" caption="Try a tool name such as FAISS or FastAPI." />
            )}
          </div>
        </>
      )}

      {tab === 'architecture' && (
        <>
          <StudioHeadline title={active.title.split(' — ')[0]} caption={active.tagline} />

          <div className="flex flex-wrap gap-1.5">
            {projects.slice(0, 4).map((project) => (
              <StudioChip
                key={project.id}
                active={project.id === active.id}
                onClick={() => selectProject(project.id)}
              >
                {project.title.split(' — ')[0]}
              </StudioChip>
            ))}
          </div>

          <StudioSection title="How it is built">
            <StudioCard padded={false}>
              {active.architecture.map((step, index) => (
                <div key={step} className="st-row" style={{ alignItems: 'flex-start' }}>
                  <span
                    className="st-row__lead"
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: 999,
                      background: 'var(--st-ink)',
                      color: 'var(--st-bg)',
                      fontSize: 11,
                      fontWeight: 600,
                      fontVariantNumeric: 'tabular-nums',
                      marginTop: 1
                    }}
                  >
                    {index + 1}
                  </span>
                  <span className="st-row__body">
                    <span className="st-row__caption" style={{ whiteSpace: 'normal', fontSize: 13.5, color: 'var(--st-ink-2)' }}>
                      {step}
                    </span>
                  </span>
                </div>
              ))}
            </StudioCard>
          </StudioSection>

          <StudioSection title="What was hard">
            <StudioCard>
              <p className="st-body">{active.challenges ?? active.tagline}</p>
              {active.results ? (
                <>
                  <div className="st-rule" style={{ margin: '12px 0' }} />
                  <p className="st-body">{active.results}</p>
                </>
              ) : null}
            </StudioCard>
          </StudioSection>

          <StudioButton
            full
            variant="solid"
            icon={<Github size={16} strokeWidth={1.9} />}
            onClick={() => openSafari(active.githubUrl, `${active.title}, GitHub`)}
          >
            Open the repository
          </StudioButton>
        </>
      )}

      {tab === 'metrics' && (
        <>
          <StudioHeadline title="Measured results" caption="Numbers come from the benchmark described in each project." />

          <StudioStatStrip
            columns={2}
            stats={active.metrics.slice(0, 4).map((metric) => ({ value: metric.value, label: metric.label }))}
          />

          <StudioSection title="Highlights">
            <StudioCard padded={false}>
              {active.highlights.slice(0, 4).map((highlight) => (
                <StudioRow
                  key={highlight}
                  title={
                    <span style={{ display: 'flex', gap: 8, alignItems: 'flex-start', whiteSpace: 'normal', fontWeight: 500, fontSize: 13.5 }}>
                      <CheckCircle2 size={15} strokeWidth={1.9} style={{ flex: '0 0 auto', marginTop: 2 }} />
                      {highlight}
                    </span>
                  }
                />
              ))}
            </StudioCard>
          </StudioSection>

          <StudioSection title="Evaluation">
            <StudioCard>
              <p className="st-body">
                {active.evaluation ?? 'The evaluation script and the question set are in the repository, alongside the run that produced these numbers.'}
              </p>
            </StudioCard>
          </StudioSection>

          <StudioSection title="Stack">
            <div className="flex flex-wrap gap-1.5">
              {active.technologies.map((tech) => (
                <StudioChip key={tech}>{tech}</StudioChip>
              ))}
            </div>
          </StudioSection>

          <StudioButton
            full
            icon={<ExternalLink size={15} strokeWidth={1.9} />}
            onClick={() => openSafari(active.githubUrl, `${active.title}, GitHub`)}
          >
            Read the source
          </StudioButton>
        </>
      )}
    </StudioScreen>
  );
};
