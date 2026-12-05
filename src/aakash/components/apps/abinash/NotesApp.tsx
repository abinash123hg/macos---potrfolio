import React, { useState } from 'react';
import { StickyNote, Copy, Check } from 'lucide-react';
import { AppHeader } from '../../ui/AppHeader';
import { useOSStore } from '../../../store/useOSStore';
import { mac, ListRow, SearchField } from '../../ui/MacKit';

interface NoteItem {
  id: string;
  title: string;
  category: string;
  date: string;
  snippet: string;
  content: string;
}

const NOTES: NoteItem[] = [
  {
    id: 'note-1',
    title: 'Production RAG Architecture Blueprint',
    category: 'Architecture',
    date: 'Sep 12, 2026',
    snippet: 'Hybrid search with Reciprocal Rank Fusion (RRF) beats single vector search by 31%...',
    content: `PRODUCTION RAG BEST PRACTICES (DocuRAG Case Study):

1. Chunking Strategy:
- Semantic window chunking with 512 tokens + 64 token overlap preserves multi-turn reasoning context.
- Separate chunk metadata for parent document IDs and timestamps.

2. Hybrid Retrieval:
- Dense retrieval: BAAI/bge-large-en-v1.5 embeddings for semantic depth.
- Sparse retrieval: BM25 for precise part numbers, IDs, and domain acronyms.
- Fusion: Reciprocal Rank Fusion (RRF) with k=60 to normalize disparate score scales.

3. Re-ranking:
- Re-rank top-25 candidate passages with FlashRank cross-encoder to yield top-5 high-relevance chunks.
- Result: 94.2% Context Precision, 42% hallucination reduction.`
  },
  {
    id: 'note-2',
    title: 'Model Context Protocol (FastMCP) Setup',
    category: 'AI Agents',
    date: 'Aug 29, 2026',
    snippet: 'Exposing Python ML pipelines to Claude Desktop & Cursor via standardized stdio JSON-RPC...',
    content: `FAST-MCP IMPLEMENTATION NOTES:

- Model Context Protocol (MCP) enables LLM clients to safely invoke local tools without custom API glue.
- Server Architecture:
  * FastMCP wrapper exposing tool decorators: @mcp.tool()
  * Profiling tool: automated pandas-profiling / ydata summary JSON.
  * Training tool: Train classifier asynchronously, returning ROC-AUC and confusion matrix.
  * Local Ollama integration: Vector query over ChromaDB embeddings completely offline.`
  },
  {
    id: 'note-3',
    title: 'Search Ranking: LambdaMART & Two-Stage Scoring',
    category: 'Machine Learning',
    date: 'Aug 15, 2026',
    snippet: 'Faiss candidate generation paired with LambdaMART LightGBM optimization for 100k+ catalog...',
    content: `SEARCH RANKING & EXPLAINABILITY:

Stage 1: Candidate Generation
- Faiss IndexFlatIP (Inner Product) to retrieve top-200 candidates in <12ms.

Stage 2: Re-ranking
- LambdaMART via LightGBM optimized directly for NDCG@10.
- Features: BM25 score, semantic cosine similarity, user click history, freshness decay, price distance.
- Metric achieved: NDCG@10 of 0.892, +19.4% CTR lift, <65ms P95 latency.`
  },
  {
    id: 'note-4',
    title: '2027 AI/ML Interview Preparation Goals',
    category: 'Career Focus',
    date: 'Sep 01, 2026',
    snippet: 'Core milestones for LLM Engineer, RAG Architect, and Machine Learning internships...',
    content: `TARGET CAPABILITIES FOR 2027 APPLICATIONS:

1. End-to-End MLOps:
- CI/CD deployment, model monitoring (data drift, concept drift), containerization.

2. Agentic Workflows:
- LangGraph state machines, multi-agent coordination, human-in-the-loop validation, FastMCP.

3. Production Guardrails:
- NeMo Guardrails, hallucination detection, prompt injection mitigation, latency budget optimization.`
  }
];

export const NotesApp: React.FC = () => {
  const { theme } = useOSStore();
  const isDark = theme === 'dark';
  const [selected, setSelected] = useState<NoteItem | null>(null);
  const [copied, setCopied] = useState(false);
  const [query, setQuery] = useState('');

  const q = query.trim().toLowerCase();
  const notes = q
    ? NOTES.filter(
        (note) =>
          note.title.toLowerCase().includes(q) ||
          note.category.toLowerCase().includes(q) ||
          note.snippet.toLowerCase().includes(q) ||
          note.content.toLowerCase().includes(q)
      )
    : NOTES;

  const copy = (text: string) => {
    navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className={`mac-app flex min-h-0 w-full flex-1 flex-col overflow-hidden ${mac.page(isDark)}`}>
      <AppHeader
        title="Notes"
        subtitle={selected ? selected.category : `${NOTES.length} technical notes`}
        onBack={selected ? () => setSelected(null) : undefined}
        backLabel="Notes"
        rightAction={
          selected ? (
            <button
              type="button"
              onClick={() => copy(selected.content)}
              className={`flex h-6 items-center gap-1.5 rounded-md border px-2 text-[11px] ${mac.hair(isDark)} ${mac.dim(isDark)}`}
            >
              {copied ? <Check className="h-3 w-3 text-[#30d158]" /> : <Copy className="h-3 w-3" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          ) : (
            <SearchField isDark={isDark} value={query} onChange={setQuery} placeholder="Search" width="w-40" />
          )
        }
      />

      <div className="flex min-h-0 flex-1">
        <div className={`flex w-[252px] shrink-0 flex-col border-r ${mac.hair(isDark)} ${mac.panel(isDark)}`}>
          <div className={`flex h-7 shrink-0 items-center border-b px-3 text-[10.5px] font-medium ${mac.hair(isDark)} ${mac.dim(isDark)}`}>
            All Notes
            <span className="ml-auto tabular-nums">{notes.length}</span>
          </div>
          <div className="flex-1 overflow-y-auto no-scrollbar">
            {notes.map((note) => (
              <ListRow
                key={note.id}
                isDark={isDark}
                active={selected?.id === note.id}
                onClick={() => setSelected(note)}
                title={note.title}
                subtitle={`${note.date} · ${note.category}`}
              />
            ))}
            {notes.length === 0 && (
              <p className={`px-3 py-5 text-[11.5px] ${mac.dim(isDark)}`}>No notes match “{query}”.</p>
            )}
          </div>
        </div>

        {selected ? (
          <section className="flex min-w-0 flex-1 flex-col overflow-y-auto no-scrollbar">
            <div className="mx-auto w-full max-w-[600px] px-6 py-5">
              <p className={`text-[10px] uppercase tracking-[0.07em] ${mac.dim(isDark)}`}>
                {selected.date} · {selected.category}
              </p>
              <h2 className={`mt-0.5 text-[15px] font-semibold leading-tight ${mac.text(isDark)}`}>{selected.title}</h2>
              <pre className={`mt-3 whitespace-pre-wrap font-sans text-[11.5px] leading-relaxed ${mac.text(isDark)}`}>
                {selected.content}
              </pre>
            </div>
          </section>
        ) : (
          <div className={`flex flex-1 flex-col items-center justify-center gap-2 ${mac.dim(isDark)}`}>
            <StickyNote className="h-6 w-6 opacity-50" />
            <p className="text-[11.5px]">Select a note</p>
          </div>
        )}
      </div>

      <div className={`flex h-[22px] shrink-0 items-center border-t px-3 text-[10.5px] ${mac.hair(isDark)} ${mac.chrome(isDark)} ${mac.dim(isDark)}`}>
        {NOTES.length} notes
      </div>
    </div>
  );
};
