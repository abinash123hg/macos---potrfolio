import React, { useState } from 'react';
import { Cpu, Search, X, Layers, BookOpen } from 'lucide-react';
import {
  StudioScreen,
  StudioTopBar,
  StudioHeadline,
  StudioSection,
  StudioCard,
  StudioChip,
  StudioStatStrip,
  StudioEmpty,
  StudioTab
} from '../components/studio';
import { PORTFOLIO_DATA } from '../data/portfolio';
import { useOSStore } from '../store/useOSStore';

const TABS: StudioTab[] = [
  { id: 'stack', label: 'Stack', icon: <Cpu /> },
  { id: 'depth', label: 'Depth', icon: <Layers /> },
  { id: 'learning', label: 'Learning', icon: <BookOpen /> }
];

/** Five steps of signal, drawn in ink so the page keeps one accent. */
const LevelBars: React.FC<{ level: number }> = ({ level }) => (
  <span className="flex items-end gap-1" aria-label={`Level ${level} of 5`}>
    {[1, 2, 3, 4, 5].map((bar) => (
      <span
        key={bar}
        style={{
          width: 3,
          height: bar * 3.2,
          borderRadius: 1,
          background: bar <= level ? 'var(--st-ink)' : 'var(--st-line)'
        }}
      />
    ))}
  </span>
);

export const SkillsApp: React.FC = () => {
  const { openApp } = useOSStore();
  const [tab, setTab] = useState('stack');
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');

  const groups = PORTFOLIO_DATA.skillsCategorized;
  const total = groups.reduce((sum: number, group: any) => sum + group.skills.length, 0);

  const filtered = groups
    .filter((group: any) => category === 'All' || group.category === category)
    .map((group: any) => {
      const q = query.trim().toLowerCase();
      if (!q) return group;
      if (group.category.toLowerCase().includes(q)) return group;
      return { ...group, skills: group.skills.filter((skill: any) => skill.name.toLowerCase().includes(q)) };
    })
    .filter((group: any) => group.skills.length > 0);

  const strong = groups
    .flatMap((group: any) => group.skills.map((skill: any) => ({ ...skill, category: group.category })))
    .filter((skill: any) => (skill.level ?? 0) >= 5)
    .slice(0, 8);

  const learning = groups
    .flatMap((group: any) => group.skills.map((skill: any) => ({ ...skill, category: group.category })))
    .filter((skill: any) => (skill.level ?? 5) <= 4);

  return (
    <StudioScreen tabs={TABS} activeTab={tab} onTabChange={setTab}>
      <StudioTopBar />

      {tab === 'stack' && (
        <>
          <StudioHeadline title="Skills" caption={`${total} competencies across ${groups.length} areas.`} />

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
              placeholder="Search FAISS, reranking, FastAPI"
              aria-label="Search skills"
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

          <div className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1" style={{ scrollbarWidth: 'none' }}>
            <StudioChip active={category === 'All'} onClick={() => setCategory('All')}>
              All
            </StudioChip>
            {groups.map((group: any) => (
              <StudioChip key={group.category} active={category === group.category} onClick={() => setCategory(group.category)}>
                {group.category}
              </StudioChip>
            ))}
          </div>

          {filtered.map((group: any) => (
            <StudioSection key={group.category} title={group.category}>
              <StudioCard padded={false}>
                {group.skills.map((skill: any) => (
                  <div key={skill.name} className="st-row">
                    <span className="st-row__body">
                      <span className="st-row__title">{skill.name}</span>
                    </span>
                    {skill.level ? <LevelBars level={skill.level} /> : null}
                  </div>
                ))}
              </StudioCard>
            </StudioSection>
          ))}

          {filtered.length === 0 && <StudioEmpty title="Nothing matches that" caption="Try a tool name such as FAISS." />}
        </>
      )}

      {tab === 'depth' && (
        <>
          <StudioHeadline title="Where I am strong" caption="Rated on five steps, based on what has been built and shipped." />

          <StudioStatStrip
            stats={[
              { value: String(strong.length), label: 'At level 5' },
              { value: '3', label: 'Backend' },
              { value: '2', label: 'RAG stacks' }
            ]}
          />

          <StudioSection title="Level 5">
            <StudioCard padded={false}>
              {strong.map((skill: any) => (
                <div key={`${skill.category}-${skill.name}`} className="st-row">
                  <span className="st-row__body">
                    <span className="st-row__title">{skill.name}</span>
                    <span className="st-row__caption">{skill.category}</span>
                  </span>
                  <LevelBars level={5} />
                </div>
              ))}
            </StudioCard>
          </StudioSection>

          <StudioSection title="Proof">
            <StudioCard padded={false}>
              <div className="st-row st-row--tap" role="button" tabIndex={0} onClick={() => openApp('projects')}>
                <span className="st-row__body">
                  <span className="st-row__title">RAG, embeddings and reranking</span>
                  <span className="st-row__caption">DocuLens and HandwriteRAG, both measured</span>
                </span>
              </div>
              <div className="st-row st-row--tap" role="button" tabIndex={0} onClick={() => openApp('experience')}>
                <span className="st-row__body">
                  <span className="st-row__title">Scikit-learn and neural networks</span>
                  <span className="st-row__caption">Four models trained during the InternPe internship</span>
                </span>
              </div>
            </StudioCard>
          </StudioSection>
        </>
      )}

      {tab === 'learning' && (
        <>
          <StudioHeadline title="Still learning" caption="Rated below five, and listed here without rounding up." />

          <StudioCard padded={false}>
            {learning.slice(0, 10).map((skill: any) => (
              <div key={`${skill.category}-${skill.name}`} className="st-row">
                <span className="st-row__body">
                  <span className="st-row__title">{skill.name}</span>
                  <span className="st-row__caption">{skill.category}</span>
                </span>
                <LevelBars level={skill.level ?? 4} />
              </div>
            ))}
          </StudioCard>

          <StudioSection title="Next">
            <StudioCard>
              <p className="st-body">
                Fine-tuning and evaluation tooling are the two areas being worked on next. Until a benchmark exists for them,
                no number is claimed on this page.
              </p>
            </StudioCard>
          </StudioSection>
        </>
      )}
    </StudioScreen>
  );
};
