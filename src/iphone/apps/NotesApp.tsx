import React, { useState } from 'react';
import { StickyNote, ChevronRight, Search, Copy, CheckCircle2, X } from 'lucide-react';
import { AppHeader } from '../components/ui/AppHeader';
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


export const NotesApp: React.FC = () => {
  const { theme } = useOSStore();
  const [selectedNote, setSelectedNote] = useState<NoteItem | null>(null);
  const [copied, setCopied] = useState(false);
  const [query, setQuery] = useState('');
  const isDark = theme === 'dark';

  React.useEffect(() => {
    const onEdgeBack = (event: Event) => {
      if (!selectedNote) return;
      event.preventDefault();
      setSelectedNote(null);
    };
    window.addEventListener('ios:edge-back', onEdgeBack);
    return () => window.removeEventListener('ios:edge-back', onEdgeBack);
  }, [selectedNote]);

  const filteredNotes = NOTES.filter(
    (n) =>
      n.title.toLowerCase().includes(query.toLowerCase()) ||
      n.snippet.toLowerCase().includes(query.toLowerCase()) ||
      n.content.toLowerCase().includes(query.toLowerCase())
  );

  const handleCopy = (text: string) => {
    navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex-1 min-h-0 w-full flex flex-col justify-between overflow-hidden pb-16">
      <AppHeader
        title={selectedNote ? 'Note' : 'Notes'}
        subtitle={selectedNote ? selectedNote.category : `${NOTES.length} Technical Notes`}
        onBack={selectedNote ? () => setSelectedNote(null) : undefined}
        backLabel={selectedNote ? 'Notes' : 'Home'}
        rightAction={
          selectedNote && (
            <button
              onClick={() => handleCopy(selectedNote.content)}
              className="p-1.5 rounded-full hover:bg-white/10 text-amber-400"
              title="Copy Note"
            >
              {copied ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            </button>
          )
        }
      />

      {selectedNote ? (
        /* Note Detail Screen */
        <div className="flex-1 p-4 overflow-y-auto no-scrollbar space-y-3">
          <div className="text-[11px] text-zinc-400 font-mono">{selectedNote.date}</div>
          <h2 className="text-base font-bold text-amber-400">{selectedNote.title}</h2>
          <div
            className={`p-4 rounded-3xl border whitespace-pre-wrap font-sans text-xs leading-relaxed ${
              isDark ? 'bg-zinc-900/80 border-white/10 text-zinc-200' : 'bg-white border-zinc-200 text-zinc-800'
            }`}
          >
            {selectedNote.content}
          </div>
        </div>
      ) : (
        /* Notes List Screen */
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Search bar */}
          <div className="p-3 pb-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-zinc-400" />
              <input
                type="text"
                placeholder="Search notes..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-2xl bg-zinc-800/80 border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div className="flex-1 p-3 overflow-y-auto no-scrollbar space-y-2.5">
            {filteredNotes.map((note) => (
              <div
                key={note.id}
                onClick={() => setSelectedNote(note)}
                className={`p-3.5 rounded-2xl border shadow-sm cursor-pointer transition-all hover:border-amber-500/40 ${
                  isDark ? 'bg-zinc-900/70 border-white/10 text-white' : 'bg-white border-zinc-200 text-zinc-900'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-amber-400 font-semibold uppercase tracking-wider">
                    {note.category}
                  </span>
                  <span className="text-[10px] text-zinc-500">{note.date}</span>
                </div>
                <h3 className="text-xs font-bold mt-1 tracking-tight truncate">{note.title}</h3>
                <p className="text-[11px] text-zinc-400 mt-0.5 line-clamp-2 leading-relaxed">
                  {note.snippet}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
