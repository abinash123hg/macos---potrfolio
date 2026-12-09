import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, RefreshCw, Send } from 'lucide-react';
import {
  StudioScreen,
  StudioTopBar,
  StudioHeadline,
  StudioChip,
  StudioIconButton,
  StudioButton
} from '../components/studio';
import { PORTFOLIO_DATA } from '../data/portfolio';
import { ChatMessage, AppId } from '../types';
import { useOSStore } from '../store/useOSStore';

const P = PORTFOLIO_DATA.personal;

// Resilient lookups. These run inside module-level template literals, so a
// missing project or metric has to degrade instead of throwing, a throw here
// blanks the entire iOS shell.
const projectById = (id: string) => PORTFOLIO_DATA.projects.find((p) => p && p.id === id);
const metric = (id: string, label: string) =>
  projectById(id)?.metrics?.find((m) => m.label === label)?.value ?? '';
const title = (p?: { title?: string }) => p?.title ?? 'his ML project';

const DOCU = projectById('doculens');
const HAND = projectById('handwriterag');
const MCP = projectById('mlops-agent-mcp');

const GREETINGS = [
  `I answer from Abinash's recorded projects, internships and credentials. Ask about the local RAG pipelines, the OCR and handwriting work, the MCP agent server, or his background.`,
  `This assistant only speaks from Abinash's portfolio data. Nothing is invented, and if a detail is not on record it says so.`,
  `Ask about document AI and RAG systems, the MCP tool server, predictive ML, the internship, certifications or how to reach him.`
];

const GREETING_ACTIONS = [
  { label: 'View RAG projects' },
  { label: 'What is his MCP agent?' },
  { label: 'Education and CGPA' },
  { label: 'Contact info' }
];

const makeGreeting = (): ChatMessage => ({
  id: 'msg-0',
  sender: 'assistant',
  text: GREETINGS[Math.floor(Math.random() * GREETINGS.length)],
  timestamp: 'Just now',
  suggestedActions: GREETING_ACTIONS
});

interface BotAction {
  label: string;
  appId?: AppId;
  projectId?: string;
}

interface Intent {
  key: string;
  matches: string[];
  action: BotAction;
  variants: string[];
}

// Order matters: the first intent whose keywords appear in the question wins.
const INTENTS: Intent[] = [
  {
    key: 'about',
    matches: ['who is', 'about', 'specialize', 'bio', 'profile'],
    action: { label: 'Open About', appId: 'about' },
    variants: [
      `${P.name} is an ${P.title}. ${P.positioning} He is studying B.Tech CSE (AI and ML) at Centurion University of Technology and Management with a CGPA of ${P.cgpa}.`,
      `In short: ${P.name} is an ${P.role} focused on ${P.primaryAreas.slice(0, 3).join(', ').replace(/, ([^,]*)$/, ' and $1')}. He is at ${P.college}, currently ${P.cgpa}.`,
      `${P.name} describes his work as: ${P.headline}. He is at CUTM reading B.Tech CSE (AI and ML), CGPA ${P.cgpa}, and is ${P.statusBadge}.`
    ]
  },
  {
    key: 'rag',
    matches: ['rag', 'retrieval', 'doculens', 'document qa', 'pdf'],
    action: { label: 'Inspect DocuLens', appId: 'projects', projectId: 'doculens' },
    variants: [
      `For RAG, look at "${title(DOCU)}". It reaches ${metric('doculens', 'Answer accuracy')} answer accuracy and ${metric('doculens', 'Citation accuracy')} page-level citation accuracy at ${metric('doculens', 'Median latency')} median latency: PyMuPDF for native PDF text, Tesseract for scans, nomic-embed-text into a hybrid FAISS and BM25 index, and Qwen2.5 on Ollama answering only from retrieved chunks.`,
      `"${title(DOCU)}" answers questions about PDFs and images with page-level citations. Every multi-digit figure in a draft answer has to appear in the evidence, and if no chunk clears the similarity threshold the model is never called.`,
      `The RAG work is "${title(DOCU)}": FastAPI backend, hybrid retrieval, Qwen2.5 on Ollama, and five layers of hallucination control. It holds ${metric('doculens', '250-page books')} accuracy on two 250-page books.`
    ]
  },
  {
    key: 'mcp',
    matches: ['mcp', 'mlops', 'agentic', 'claude desktop'],
    action: { label: 'View the MCP project', appId: 'projects', projectId: 'mlops-agent-mcp' },
    variants: [
      `"${title(MCP)}" exposes ${metric('mlops-agent-mcp', 'MCP tools')} over ${metric('mlops-agent-mcp', 'Transport')} and plugs into ${metric('mlops-agent-mcp', 'Clients')}. It profiles datasets, trains and evaluates models, and runs ${metric('mlops-agent-mcp', 'Vector Store')} retrieval, all locally.`,
      `His MCP project is "${title(MCP)}". A FastMCP server over scikit-learn training (Random Forest, Gradient Boosting, MLP, deep MLP) that also emits a Streamlit dashboard and an HTML report per run.`,
      `On tool calling: "${title(MCP)}" automates profiling, preprocessing, training, evaluation and reporting through MCP, with Ollama keeping inference local.`
    ]
  },
  {
    key: 'ocr',
    matches: ['handwriting', 'handwritten', 'trocr', 'ocr', 'scan'],
    action: { label: 'View HandwriteRAG', appId: 'projects', projectId: 'handwriterag' },
    variants: [
      `"${title(HAND)}" reads handwritten pages: binarize, deskew and line segmentation first, then TrOCR per line with Tesseract for printed scans. Retrieval is ${metric('handwriterag', 'Retrieval')} before a cross-encoder rerank.`,
      `On synthetic handwriting pages, "${title(HAND)}" measured ${metric('handwriterag', 'Character error rate')} character error rate and ${metric('handwriterag', 'Word error rate')} word error rate at ${metric('handwriterag', 'Token confidence')} mean token confidence. No figure is claimed for real handwriting because none has been measured against a transcript.`,
      `${title(HAND)} runs fully offline with no API keys. Per-claim verification keeps unsupported statements out of answers, and OCR confidence gating drops weak transcriptions before retrieval.`
    ]
  },
  {
    key: 'ml',
    matches: ['prediction', 'predictive', 'random forest', 'classifier', 'regression', 'model', 'training'],
    action: { label: 'View the data agent', appId: 'projects', projectId: 'mlops-agent-mcp' },
    variants: [
      `Predictive ML lives inside "${title(MCP)}". It trains Random Forest and Gradient Boosting models plus MLP and deep MLP networks, runs hyperparameter search, and returns confusion matrices and an HTML report through ${metric('mlops-agent-mcp', 'MCP tools')}.`,
      `Classic modelling also covers the internship: an IPL match predictor built from preprocessing and one-hot encoding, used-car price regression, and diabetes risk prediction in Python with scikit-learn.`,
      `No benchmark score is claimed for those models. The repositories document the workflow and the artefacts it produces, and only measured numbers are quoted.`
    ]
  },
  {
    key: 'education',
    matches: ['education', 'cgpa', 'college', 'university', 'cutm'],
    action: { label: 'View Education', appId: 'education' },
    variants: [
      `${P.degree} at ${P.college}, Bhubaneswar, CGPA ${P.cgpa}. Before that, +2 Science at Royal Higher Secondary Education.`,
      `He is at Centurion University on the AI and ML track of B.Tech CSE, currently ${P.cgpa}, with +2 Science behind him.`,
      `B.Tech CSE (AI and ML) at ${P.college}, ${P.cgpa} CGPA, after +2 Science at Royal Higher Secondary Education.`
    ]
  },
  {
    key: 'experience',
    matches: ['work', 'experience', 'job', 'company', 'internship', 'internpe'],
    action: { label: 'View Experience', appId: 'experience' },
    variants: [
      `One professional role: Data Analyst Intern at InternPe in Bhubaneswar, from August 2026 to present.`,
      `At InternPe he delivered four end-to-end machine learning projects in Python covering preprocessing, exploratory data analysis and feature engineering.`,
      `The InternPe work covered breast cancer classification with a neural network, diabetes risk classification, IPL match prediction, and a Random Forest used-car price regressor at R² 0.83.`
    ]
  },
  {
    key: 'certifications',
    matches: ['cert', 'oracle', 'adobe', 'tata', 'deloitte', 'credentials'],
    action: { label: 'View Certifications', appId: 'certifications' },
    variants: [
      `${PORTFOLIO_DATA.certifications.length} credentials on record, including the Anthropic Claude programme, the Oracle Agentic AI Foundations Associate, Databricks GenAI, Adobe AI Essentials and the Tata and Deloitte simulations.`,
      `Credentials span Anthropic, Oracle, Databricks, Adobe, the University of Helsinki and two Forage job simulations. Scans and verification links are in the Certifications app.`,
      `The strongest single credential is the Oracle Agentic AI Foundations Associate. The Tata and Deloitte entries are Forage simulations, and Adobe is a certificate of completion.`
    ]
  },
  {
    key: 'contact',
    matches: ['contact', 'email', 'phone', 'reach', 'github', 'linkedin'],
    action: { label: 'Open Contact', appId: 'contact' },
    variants: [
      `Direct: ${P.email}, ${P.phone}. GitHub and LinkedIn are on the Contact screen.`,
      `Email ${P.email}. Code is on GitHub, and the profile is on LinkedIn. He is in Bhubaneswar and remote friendly.`,
      `Reachable at ${P.phone} or ${P.email}.`
    ]
  },
  {
    key: 'resume',
    matches: ['resume', 'cv', 'download'],
    action: { label: 'Open Resume', appId: 'resume' },
    variants: [
      `The CV is "${P.resumeFileName}", one page, in the Resume app with summary, experience, projects, skills and education.`,
      `"${P.resumeFileName}" is in the Resume app, sectioned the way recruiters expect.`,
      `It is available as "${P.resumeFileName}" inside the Resume app.`
    ]
  },
  {
    key: 'stack',
    matches: ['tech', 'stack', 'tools', 'python'],
    action: { label: 'View Skills', appId: 'skills' },
    variants: [
      `Core stack: Python throughout; Pandas, NumPy, scikit-learn and PyTorch for modelling; FAISS and ChromaDB with Ollama for retrieval; TrOCR, Tesseract and PyMuPDF for documents; FastAPI to serve it.`,
      `Day to day: Python, Pandas, NumPy, scikit-learn, Random Forest pipelines, RAG tooling with FAISS, ChromaDB, BM25 and cross-encoder reranking, and FastAPI for the API layer.`,
      `Retrieval: FAISS, ChromaDB, BM25, reranking. Documents: TrOCR, Tesseract, PyMuPDF, OpenCV. Agents: FastMCP. Serving: FastAPI and Streamlit.`
    ]
  }
];

const FALLBACK: { action: BotAction; variants: string[] } = {
  action: { label: 'View the candidate brief', appId: 'recruiter' },
  variants: [
    `That detail is not in the portfolio data. On record: DocuLens, the handwriting agent, the MCP data agent and the predictive ML work, plus experience, certifications and contact details.`,
    `I only answer from Abinash's data and that is not in it. Try the RAG projects, the OCR work, the MCP engine, the internship, certifications, or contact.`,
    `Nothing recorded covers that. The documented work is local RAG and document AI, OCR and handwriting, the MCP tool server and predictive ML.`
  ]
};

const answerFor = (query: string) => {
  const q = query.toLowerCase();
  const intent = INTENTS.find((entry) => entry.matches.some((keyword) => q.includes(keyword)));
  return intent ?? { key: 'fallback', matches: [], action: FALLBACK.action, variants: FALLBACK.variants };
};

export const ChatbotApp: React.FC = () => {
  const { openApp, selectProject } = useOSStore();
  const [messages, setMessages] = useState<ChatMessage[]>(() => [makeGreeting()]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const bagRef = useRef<Record<string, number[]>>({});
  const lastPickRef = useRef<Record<string, number>>({});

  // Scroll only the transcript. scrollIntoView() would also scroll the device
  // viewport through its overflow-hidden ancestors and shift the whole shell.
  useEffect(() => {
    const node = scrollRef.current;
    if (!node) return;
    node.scrollTo({ top: node.scrollHeight, behavior: 'smooth' });
  }, [messages, isTyping]);

  // Same question twice should not read like a canned reply: each intent draws
  // from a shuffled bag, so every phrasing is used before any one repeats.
  const pickVariant = (key: string, variants: string[]) => {
    if (variants.length < 2) return variants[0];
    let bag = bagRef.current[key];
    if (!bag || bag.length === 0) {
      bag = variants.map((_, i) => i);
      for (let i = bag.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [bag[i], bag[j]] = [bag[j], bag[i]];
      }
      if (bag[bag.length - 1] === lastPickRef.current[key]) {
        [bag[bag.length - 1], bag[0]] = [bag[0], bag[bag.length - 1]];
      }
      bagRef.current[key] = bag;
    }
    const index = bag.pop() as number;
    lastPickRef.current[key] = index;
    return variants[index];
  };

  const send = (textToSend?: string) => {
    const query = textToSend || input;
    if (!query.trim()) return;

    setMessages((prev) => [
      ...prev,
      { id: `user-${Date.now()}`, sender: 'user', text: query.trim(), timestamp: 'Just now' }
    ]);
    if (!textToSend) setInput('');
    setIsTyping(true);

    window.setTimeout(() => {
      const intent = answerFor(query);
      const action = intent.action;
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          sender: 'assistant',
          text: pickVariant(intent.key, intent.variants),
          timestamp: 'Just now',
          suggestedActions: [
            {
              label: action.label,
              action: () => {
                if (action.projectId) selectProject(action.projectId);
                if (action.appId) openApp(action.appId);
              }
            }
          ]
        }
      ]);
      setIsTyping(false);
    }, 380 + Math.round(Math.random() * 420));
  };

  const reset = () => {
    bagRef.current = {};
    lastPickRef.current = {};
    setMessages([makeGreeting()]);
  };

  const prompts = [
    'Who is Abinash?',
    'Which RAG projects exist?',
    'Explain the MCP engine',
    'What certifications?',
    'How do I contact him?'
  ];

  return (
    <StudioScreen
      scrollRef={scrollRef}
      bottomInset={158}
      overlay={
        <div className="absolute inset-x-4 bottom-5 z-40 flex flex-col gap-2">
          <div className="flex gap-1.5 overflow-x-auto pb-0.5" style={{ scrollbarWidth: 'none' }}>
            {prompts.map((prompt) => (
              <StudioChip key={prompt} onClick={() => send(prompt)}>
                {prompt}
              </StudioChip>
            ))}
          </div>
          <div className="st-card flex items-center gap-2" style={{ padding: 8, borderRadius: 24 }}>
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') send();
              }}
              placeholder="Ask about the RAG, OCR or MCP work"
              aria-label="Ask the assistant"
              className="flex-1 bg-transparent px-2"
              style={{ fontSize: 14, color: 'var(--st-ink)', outline: 'none', border: 0 }}
            />
            <button
              type="button"
              onClick={() => send()}
              disabled={!input.trim()}
              aria-label="Send"
              className="flex items-center justify-center rounded-full"
              style={{
                width: 36,
                height: 36,
                flex: '0 0 auto',
                background: input.trim() ? 'var(--st-ink)' : 'var(--st-surface-2)',
                color: input.trim() ? 'var(--st-bg)' : 'var(--st-muted)'
              }}
            >
              <Send size={16} strokeWidth={2} />
            </button>
          </div>
        </div>
      }
    >
      <StudioTopBar
        actions={
          <StudioIconButton label="Reset the conversation" onClick={reset}>
            <RefreshCw size={15} strokeWidth={1.9} />
          </StudioIconButton>
        }
      />

      <StudioHeadline
        title="Assistant"
        caption="Answers only from the recorded portfolio data."
      />

      <div className="flex flex-col gap-3">
        {messages.map((msg) => {
          const isUser = msg.sender === 'user';
          return (
            <div key={msg.id} className={`flex flex-col gap-2 ${isUser ? 'items-end' : 'items-start'}`}>
              <div
                style={
                  isUser
                    ? {
                        maxWidth: '86%',
                        padding: '10px 14px',
                        borderRadius: '18px 18px 6px 18px',
                        background: 'var(--st-ink)',
                        color: 'var(--st-bg)',
                        fontSize: 14,
                        lineHeight: 1.5
                      }
                    : {
                        maxWidth: '92%',
                        padding: '12px 14px',
                        borderRadius: '18px 18px 18px 6px',
                        background: 'var(--st-surface)',
                        border: 'var(--st-card-border)',
                        boxShadow: 'var(--st-shadow)',
                        color: 'var(--st-ink)',
                        fontSize: 14,
                        lineHeight: 1.55
                      }
                }
              >
                <p style={{ whiteSpace: 'pre-line', margin: 0 }}>{msg.text}</p>
              </div>

              {msg.suggestedActions && msg.suggestedActions.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {msg.suggestedActions.map((action, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => {
                        if (action.action) action.action();
                        else send(action.label);
                      }}
                      className="st-chip"
                      style={{ height: 30 }}
                    >
                      {action.label}
                      <ArrowRight size={12} strokeWidth={2.2} />
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          );
        })}

        {isTyping ? (
          <div
            className="flex items-center gap-1"
            style={{
              alignSelf: 'flex-start',
              padding: '12px 14px',
              borderRadius: '18px',
              background: 'var(--st-surface)',
              border: 'var(--st-card-border)'
            }}
          >
            {[0, 1, 2].map((dot) => (
              <span
                key={dot}
                className="animate-bounce"
                style={{
                  width: 5,
                  height: 5,
                  borderRadius: 999,
                  background: 'var(--st-muted)',
                  animationDelay: `${dot * 0.12}s`
                }}
              />
            ))}
          </div>
        ) : null}
      </div>

      <StudioButton variant="ghost" full onClick={() => openApp('recruiter')}>
        See the full candidate brief
      </StudioButton>
    </StudioScreen>
  );
};
