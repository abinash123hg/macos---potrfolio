import React, { useState } from 'react';
import { Github, ExternalLink, Boxes } from 'lucide-react';
import { AppHeader } from '../../ui/AppHeader';
import { PORTFOLIO_DATA } from '../../../data/portfolio';
import { useOSStore } from '../../../store/useOSStore';
import { mac, ListRow, SearchField, Segmented, DocSection, MetaRow, MacButton } from '../../ui/MacKit';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'rag', label: 'RAG' },
  { id: 'agents', label: 'Agents' },
  { id: 'ml', label: 'ML' }
];

/** Projects — list of case studies on the left, the write-up on the right. */
export const ProjectsApp: React.FC = () => {
  const { selectedProjectId, selectProject, openSafari, theme } = useOSStore();
  const isDark = theme === 'dark';
  const [filter, setFilter] = useState<'all' | 'rag' | 'agents' | 'ml'>('all');
  const [query, setQuery] = useState('');

  const projects = PORTFOLIO_DATA.projects;
  const selected = projects.find((project) => project.id === selectedProjectId) ?? null;

  const filtered = projects.filter((project) => {
    if (filter === 'rag' && !(project.category.includes('RAG') || project.technologies.includes('RAG'))) return false;
    if (filter === 'agents' && !(project.category.includes('Agents') || project.technologies.includes('FastMCP') || project.technologies.includes('LangGraph'))) return false;
    if (filter === 'ml' && !(project.category.includes('Machine Learning') || project.category.includes('Ranking'))) return false;

    if (!query.trim()) return true;
    const q = query.toLowerCase().trim();
    return (
      project.title.toLowerCase().includes(q) ||
      project.tagline.toLowerCase().includes(q) ||
      project.description.toLowerCase().includes(q) ||
      project.category.toLowerCase().includes(q) ||
      project.technologies.some((tech) => tech.toLowerCase().includes(q))
    );
  });
  const active = filtered.find((project) => project.id === selected?.id) ?? filtered[0] ?? null;

  return (
    <div className={`mac-app flex min-h-0 w-full flex-1 flex-col overflow-hidden ${mac.page(isDark)}`}>
      <AppHeader
        title="Projects"
        subtitle={`${filtered.length} of ${projects.length} case studies`}
        rightAction={<SearchField isDark={isDark} value={query} onChange={setQuery} placeholder="Search" width="w-36" />}
      />

      <div className="flex min-h-0 flex-1">
        <div className={`flex w-[292px] shrink-0 flex-col border-r ${mac.hair(isDark)} ${mac.panel(isDark)}`}>
          <div className={`flex h-9 shrink-0 items-center justify-center border-b px-2 ${mac.hair(isDark)}`}>
            <Segmented
              isDark={isDark}
              value={filter}
              options={FILTERS}
              onChange={(id) => setFilter(id as typeof filter)}
            />
          </div>

          <div className="flex-1 overflow-y-auto no-scrollbar">
            {filtered.length === 0 && (
              <p className={`px-4 py-6 text-[11.5px] ${mac.dim(isDark)}`}>No projects match.</p>
            )}
            {filtered.map((project) => (
              <ListRow
                key={project.id}
                isDark={isDark}
                active={active?.id === project.id}
                onClick={() => selectProject(project.id)}
                thumbClass="h-8 w-10"
                thumb={undefined}
                title={project.title}
                subtitle={`${project.category} · ${project.metrics[0]?.value ?? ''}`}
              />
            ))}
          </div>
        </div>

        {active ? (
          <section className="flex min-w-0 flex-1 flex-col overflow-y-auto no-scrollbar">
            <div className={`border-b px-5 pb-3 pt-4 ${mac.hair(isDark)}`}>
              <p className={`text-[10px] font-semibold uppercase tracking-[0.07em] ${mac.dim(isDark)}`}>
                {active.category}
              </p>
              <h2 className={`mt-0.5 text-[15px] font-semibold leading-tight ${mac.text(isDark)}`}>{active.title}</h2>
              <p className={`mt-1 text-[11.5px] leading-relaxed ${mac.dim(isDark)}`}>{active.description}</p>
              <div className="mt-2.5 flex items-center gap-2">
                <MacButton isDark={isDark} onClick={() => openSafari(active.githubUrl, `${active.title} — GitHub`)}>
                  <Github className="h-3.5 w-3.5" />
                  Repository
                  <ExternalLink className="h-3 w-3 opacity-60" />
                </MacButton>
              </div>
            </div>

            <div className={`${mac.panel(isDark)} border-b`}>
              {active.metrics.map((metric) => (
                <MetaRow key={metric.label} isDark={isDark} label={metric.label}>
                  <span className="font-medium tabular-nums">{metric.value}</span>
                </MetaRow>
              ))}
            </div>

            <div className="space-y-5 px-5 py-4">
              <DocSection isDark={isDark} label="Architecture">
                <ol className="space-y-1">
                  {active.architecture.map((step, index) => (
                    <li key={index} className={`flex gap-2 text-[11.5px] leading-relaxed ${mac.text(isDark)}`}>
                      <span className={`w-3 shrink-0 tabular-nums ${mac.dim(isDark)}`}>{index + 1}.</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </DocSection>

              <DocSection isDark={isDark} label="Highlights">
                <ul className="space-y-1">
                  {active.highlights.map((highlight, index) => (
                    <li key={index} className={`flex gap-2 text-[11.5px] leading-relaxed ${mac.text(isDark)}`}>
                      <span className={`mt-[6px] h-1 w-1 shrink-0 rounded-full ${isDark ? 'bg-neutral-500' : 'bg-neutral-400'}`} />
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>
              </DocSection>

              {active.challenges && (
                <DocSection isDark={isDark} label="Challenges & results">
                  <p className={`text-[11.5px] leading-relaxed ${mac.text(isDark)}`}>{active.challenges}</p>
                  {active.results && (
                    <p className={`mt-1.5 text-[11.5px] leading-relaxed ${mac.dim(isDark)}`}>
                      <span className={mac.text(isDark)}>Results: </span>
                      {active.results}
                    </p>
                  )}
                  {active.evaluation && (
                    <p className={`mt-1.5 text-[11.5px] leading-relaxed ${mac.dim(isDark)}`}>
                      <span className={mac.text(isDark)}>Evaluation: </span>
                      {active.evaluation}
                    </p>
                  )}
                </DocSection>
              )}

              <DocSection isDark={isDark} label="Technologies">
                <p className={`text-[11.5px] leading-relaxed ${mac.dim(isDark)}`}>{active.technologies.join(' · ')}</p>
              </DocSection>
            </div>
          </section>
        ) : (
          <div className={`flex flex-1 flex-col items-center justify-center gap-2 ${mac.dim(isDark)}`}>
            <Boxes className="h-7 w-7 opacity-50" />
            <p className="text-[11.5px]">Select a project</p>
          </div>
        )}
      </div>

      <div className={`flex h-[22px] shrink-0 items-center border-t px-3 text-[10.5px] ${mac.hair(isDark)} ${mac.chrome(isDark)} ${mac.dim(isDark)}`}>
        {filtered.length} projects
        {active && <span className="ml-auto max-w-[45%] truncate">{active.title}</span>}
      </div>
    </div>
  );
};
