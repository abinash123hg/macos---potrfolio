import React, { useEffect, useState } from 'react';
import { Check, Copy, Layers, Search, StickyNote, X } from 'lucide-react';
import {
  StudioScreen,
  StudioTopBar,
  StudioHeadline,
  StudioSection,
  StudioCard,
  StudioChip,
  StudioEmpty,
  StudioIconButton,
  StudioTab
} from '../components/studio';
import { useOSStore } from '../store/useOSStore';
import { PORTFOLIO_DATA } from '../data/portfolio';

interface NoteItem {
  id: string;
  title: string;
  category: string;
  date: string;
  snippet: string;
  content: string;
}

const NOTES: NoteItem[] = PORTFOLIO_DATA.notes.map((note) => ({
  ...note,
  snippet: note.content.split('\n')[0]
}));

const TABS: StudioTab[] = [
  { id: 'all', label: 'Notes', icon: <StickyNote /> },
  { id: 'topics', label: 'Topics', icon: <Layers /> }
];

export const NotesApp: React.FC = () => {
  const [tab, setTab] = useState('all');
  const [selected, setSelected] = useState<NoteItem | null>(null);
  const [copied, setCopied] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const onEdgeBack = (event: Event) => {
      if (!selected) return;
      event.preventDefault();
      setSelected(null);
    };
    window.addEventListener('ios:edge-back', onEdgeBack);
    return () => window.removeEventListener('ios:edge-back', onEdgeBack);
  }, [selected]);

  const filtered = NOTES.filter((note) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      note.title.toLowerCase().includes(q) ||
      note.snippet.toLowerCase().includes(q) ||
      note.category.toLowerCase().includes(q)
    );
  });

  const copyNote = () => {
    if (!selected) return;
    navigator.clipboard?.writeText(selected.content);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const topics = Array.from(new Set(NOTES.map((note) => note.category)));

  if (selected) {
    return (
      <StudioScreen>
        <StudioTopBar
          onBack={() => setSelected(null)}
          backLabel="Notes"
          actions={
            <StudioIconButton label="Copy note" onClick={copyNote}>
              {copied ? <Check size={16} strokeWidth={2} /> : <Copy size={16} strokeWidth={1.8} />}
            </StudioIconButton>
          }
        />
        <StudioHeadline title={selected.title} caption={`${selected.category} · ${selected.date}`} />
        <StudioCard>
          <p className="st-body" style={{ whiteSpace: 'pre-wrap' }}>
            {selected.content}
          </p>
        </StudioCard>
      </StudioScreen>
    );
  }

  return (
    <StudioScreen tabs={TABS} activeTab={tab} onTabChange={setTab}>
      <StudioTopBar />

      {tab === 'all' && (
        <>
          <StudioHeadline title="Notes" caption={`${NOTES.length} working notes on retrieval, OCR and evaluation.`} />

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
              placeholder="Search the notes"
              aria-label="Search notes"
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

          <div className="flex flex-col gap-3">
            {filtered.map((note) => (
              <StudioCard key={note.id} onClick={() => setSelected(note)} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <StudioChip>{note.category}</StudioChip>
                  <span className="st-caption">{note.date}</span>
                </div>
                <h3 className="st-heading">{note.title}</h3>
                <p
                  className="st-caption"
                  style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}
                >
                  {note.snippet}
                </p>
              </StudioCard>
            ))}
            {filtered.length === 0 && <StudioEmpty title="No note matches" caption="Try retrieval, OCR or evaluation." />}
          </div>
        </>
      )}

      {tab === 'topics' && (
        <>
          <StudioHeadline title="By topic" caption="Grouped the way the work was done." />

          {topics.map((topic) => (
            <StudioSection key={topic} title={topic}>
              <StudioCard padded={false}>
                {NOTES.filter((note) => note.category === topic).map((note) => (
                  <div
                    key={note.id}
                    className="st-row st-row--tap"
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelected(note)}
                  >
                    <span className="st-row__body">
                      <span className="st-row__title">{note.title}</span>
                      <span className="st-row__caption">{note.date}</span>
                    </span>
                  </div>
                ))}
              </StudioCard>
            </StudioSection>
          ))}
        </>
      )}
    </StudioScreen>
  );
};
