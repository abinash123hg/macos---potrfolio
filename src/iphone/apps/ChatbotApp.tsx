import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, RefreshCw, ArrowRight } from 'lucide-react';
import { AppHeader } from '../components/ui/AppHeader';
import { PORTFOLIO_DATA } from '../data/portfolio';
import { ChatMessage, AppId } from '../types';
import { useOSStore } from '../store/useOSStore';

const P = PORTFOLIO_DATA.personal;
// Resilient lookups. These are evaluated inside module-level template
// literals, so a missing project or metric must degrade gracefully instead of
// throwing — a throw here blanks the entire iOS shell.
const projectById = (id: string) =>
  PORTFOLIO_DATA.projects.find((p) => p && p.id === id);
const metric = (id: string, label: string) =>
  projectById(id)?.metrics?.find((m) => m.label === label)?.value ?? '';
const title = (p?: { title?: string }) => p?.title ?? 'his ML project';

const DOCU = projectById('doculens');
const HAND = projectById('handwriterag');
const MCP = projectById('mlops-agent-mcp');

const GREETINGS = [
  `Hi! I'm Abinash's AI Portfolio Assistant. I can answer questions about his local RAG pipelines, OCR and handwriting recognition, the MCP agent server, or his background.`,
  `You're talking to Abinash's portfolio assistant. Everything I say comes from his recorded projects, internships and credentials — ask away.`,
  `Hello — I answer from Abinash's portfolio data: document AI and RAG systems, the MCP tool server, predictive ML, internships, certifications and contact details.`
];

const GREETING_ACTIONS = [
  { label: 'View RAG Projects' },
  { label: 'What is his MCP Agent?' },
  { label: 'Education & CGPA' },
  { label: 'Contact Info' }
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
    action: { label: 'Open About App', appId: 'about' },
    variants: [
      `${P.name} is an ${P.title}. ${P.positioning} He is pursuing his B.Tech in CSE (AI & ML) at Centurion University of Technology and Management with a CGPA of ${P.cgpa}.`,
      `In short: ${P.name} is an ${P.role} focused on ${P.primaryAreas.slice(0, 3).join(', ').replace(/, ([^,]*)$/, ' and $1')}. He's a B.Tech CSE (AI & ML) student at ${P.college}, currently at ${P.cgpa}.`,
      `${P.name} describes his work as: ${P.headline}. He's at CUTM doing B.Tech CSE (AI & ML), CGPA ${P.cgpa}, and he's ${P.statusBadge}.`
    ]
  },
  {
    key: 'rag',
    matches: ['rag', 'retrieval', 'doculens', 'document qa', 'pdf'],
    action: { label: 'Inspect DocuLens', appId: 'projects', projectId: 'doculens' },
    variants: [
      `For RAG, look at "${title(DOCU)}". It reaches ${metric('doculens', 'Answer accuracy')} answer accuracy and ${metric('doculens', 'Citation accuracy')} page-level citation accuracy at ${metric('doculens', 'Median latency')} median latency — PyMuPDF for native PDF text, Tesseract for scans, nomic-embed-text embeddings into a hybrid FAISS + BM25 index, and Qwen2.5 on Ollama answering only from the retrieved chunks.`,
      `"${title(DOCU)}" answers questions about PDFs and images with page-level citations. Every multi-digit figure in a draft answer has to appear in the evidence, and if no chunk clears the similarity threshold the model is never called — the system refuses instead.`,
      `RAG work = "${title(DOCU)}". FastAPI backend, hybrid FAISS + BM25 retrieval, Qwen2.5 on Ollama, and five layered hallucination controls. It holds ${metric('doculens', '250-page books')} accuracy on two 250-page real books. The repository documents those as reducing hallucination, not eliminating it.`
    ]
  },
  {
    key: 'mcp',
    matches: ['mcp', 'mlops', 'agentic', 'claude desktop'],
    action: { label: 'View MLOps MCP Project', appId: 'projects', projectId: 'mlops-agent-mcp' },
    variants: [
      `"${title(MCP)}" exposes ${metric('mlops-agent-mcp', 'MCP tools')} over ${metric('mlops-agent-mcp', 'Transport')} and plugs into ${metric('mlops-agent-mcp', 'Clients')}. It profiles datasets, cleans them, trains and evaluates models and runs ${metric('mlops-agent-mcp', 'Vector Store')} retrieval — all local, no cloud data leakage.`,
      `His MCP project is "${title(MCP)}". A FastMCP server over scikit-learn training (Random Forest, Gradient Boosting, MLP, deep MLP) that also generates a Streamlit dashboard and an HTML report at the end of each run.`,
      `On the tool-calling side: "${title(MCP)}" automates profiling, preprocessing, training, evaluation and report generation through MCP, with Ollama keeping inference local.`
    ]
  },
  {
    key: 'ocr',
    matches: ['handwriting', 'handwritten', 'trocr', 'ocr', 'scan'],
    action: { label: 'View Handwriting Agent', appId: 'projects', projectId: 'handwriterag' },
    variants: [
      `"${title(HAND)}" reads handwritten pages: binarize, deskew and line segmentation first, then TrOCR for handwriting per line with Tesseract handling printed scans. Retrieval is ${metric('handwriterag', 'Retrieval')} before a cross-encoder rerank.`,
      `On synthetic handwriting pages, "${title(HAND)}" measured ${metric('handwriterag', 'Character error rate')} character error rate and ${metric('handwriterag', 'Word error rate')} word error rate at ${metric('handwriterag', 'Token confidence')} mean token confidence. No number is claimed for real human handwriting because none has been measured against a transcript.`,
      `${title(HAND)} runs fully offline with no API keys. Per-claim verification instead of whole-draft verification keeps unsupported statements out of every answer, and OCR confidence gating drops low-confidence transcriptions before retrieval.`
    ]
  },
  {
    key: 'ml',
    matches: ['prediction', 'predictive', 'random forest', 'classifier', 'regression', 'model', 'training'],
    action: { label: 'View MLOps Data Agent', appId: 'projects', projectId: 'mlops-agent-mcp' },
    variants: [
      `Predictive ML lives inside "${title(MCP)}". It trains scikit-learn Random Forest and Gradient Boosting models plus MLP and deep MLP networks, runs hyperparameter search, and returns confusion matrices, HTML reports and a generated Streamlit dashboard through ${metric('mlops-agent-mcp', 'MCP tools')} exposed over ${metric('mlops-agent-mcp', 'Transport')}.`,
      `Classic modelling also covers the InternPe internship: an IPL match predictor built from preprocessing, feature engineering and one-hot encoding, plus used-car price regression and diabetes risk prediction in Python, Pandas, NumPy and Scikit-learn.`,
      `No benchmark score is claimed for those models. The repositories document the workflow and the evaluation artifacts it produces, and only the numbers that were actually measured are quoted here.`
    ]
  },
  {
    key: 'education',
    matches: ['education', 'cgpa', 'college', 'university', 'cutm'],
    action: { label: 'View Education App', appId: 'education' },
    variants: [
      `${P.degree} at ${P.college}, Bhubaneswar (2024–present), CGPA ${P.cgpa}. Before that, +2 Science at Royal Higher Secondary Education, Bhubaneswar.`,
      `He's at Centurion University (CUTM) on the AI & ML track of B.Tech CSE, currently ${P.cgpa}, with +2 Science from Royal Higher Secondary Education behind him.`,
      `B.Tech CSE (AI & ML) at ${P.college} since 2024 — ${P.cgpa} CGPA — after +2 Science at Royal Higher Secondary Education, Bhubaneswar.`
    ]
  },
  {
    key: 'experience',
    matches: ['work', 'experience', 'job', 'company', 'internship', 'internpe'],
    action: { label: 'View Experience App', appId: 'experience' },
    variants: [
      `One professional role: Data Analyst Intern at InternPe in Bhubaneswar, Odisha, from August 2026 to the present — the only experience on his CV.`,
      `At InternPe he delivered 4 end-to-end machine learning projects in Python (Pandas, NumPy, Scikit-learn, Matplotlib, Seaborn), covering preprocessing, exploratory data analysis and feature engineering.`,
      `The InternPe work covered a neural network for breast cancer classification, a classification pipeline for diabetes risk, IPL match prediction with one-hot encoding, and a Random Forest used-car price regressor that reached an R² of 0.83, evaluated with MAE and RMSE.`
    ]
  },
  {
    key: 'certifications',
    matches: ['cert', 'oracle', 'adobe', 'tata', 'deloitte', 'credentials'],
    action: { label: 'View Certifications', appId: 'certifications' },
    variants: [
      `${PORTFOLIO_DATA.certifications.length} credentials on record: ${PORTFOLIO_DATA.certifications.map((c) => `${c.title} (${c.issuer})`).join(', ')}. Scans and verification links are in the Certifications app.`,
      `Seven in total — the Anthropic Claude Certification Program, the Oracle Agentic AI Foundations Associate, Databricks' Get Started with Databricks for Generative AI, Adobe's AI Essentials for Marketers, Elements of AI from the University of Helsinki, and the Tata and Deloitte Forage job simulations.`,
      `His strongest credential is the Oracle Agentic AI Foundations Associate; the Tata and Deloitte entries are Forage job simulations, and the Adobe one is a certificate of completion. Every entry has its issuer, date and skills listed in the Certifications app.`
    ]
  },
  {
    key: 'contact',
    matches: ['contact', 'email', 'phone', 'reach', 'github', 'linkedin'],
    action: { label: 'Open Contact App', appId: 'contact' },
    variants: [
      `Direct: ${P.email} · ${P.phone} · GitHub ${P.github} · LinkedIn ${P.linkedin}. Based in ${P.locationShort}.`,
      `Email ${P.email}, or catch him on LinkedIn (${P.linkedin}); code is on GitHub at ${P.github}. He's in Bhubaneswar and remote-friendly.`,
      `Reachable at ${P.phone} or ${P.email}. Profiles: ${P.github} and ${P.linkedin}.`
    ]
  },
  {
    key: 'resume',
    matches: ['resume', 'cv', 'download'],
    action: { label: 'Open Resume App', appId: 'resume' },
    variants: [
      `The CV is in the Resume app as "${P.resumeFileName}" — summary, experience, projects, skills and education in one file.`,
      `You can open "${P.resumeFileName}" right here in the Resume app; same document, sectioned the way recruiters expect.`,
      `It's available as "${P.resumeFileName}" inside the Resume app, covering experience, projects, skills and education.`
    ]
  },
  {
    key: 'stack',
    matches: ['tech', 'stack', 'tools', 'python'],
    action: { label: 'View Skills Matrix', appId: 'skills' },
    variants: [
      `Core stack: Python for everything; Pandas, NumPy, scikit-learn and PyTorch for modelling; FAISS and ChromaDB with Ollama for retrieval and local inference; TrOCR, Tesseract and PyMuPDF for document and OCR work; FastAPI to serve it.`,
      `Day to day he works in Python — Pandas and NumPy, scikit-learn, Random Forest pipelines — plus RAG tooling (FAISS, ChromaDB, BM25, cross-encoder reranking, Ollama with qwen2.5:3b and nomic-embed-text) and FastAPI for the API layer.`,
      `Retrieval: FAISS, ChromaDB, BM25, cross-encoder reranking. Document AI: TrOCR, Tesseract, PyMuPDF, OpenCV. Agents: FastMCP over stdio. Models: scikit-learn, PyTorch, Random Forest. Serving: FastAPI, Streamlit. Tools: Git, Jupyter, Google Colab, VS Code, MySQL and SQLite.`
    ]
  }
];

const FALLBACK: { action: BotAction; variants: string[] } = {
  action: { label: 'View Candidate Brief', appId: 'recruiter' },
  variants: [
    `That specific detail isn't recorded in the portfolio data. What is: DocuLens, the handwriting document agent, the MCP data agent and his predictive ML work, plus experience, certifications and contact details — ask about any of those.`,
    `I only answer from Abinash's portfolio data, and that isn't in it. Try asking about his RAG projects, the OCR and handwriting work, the MCP engine, his internships, certifications, or how to contact him.`,
    `Nothing in the recorded data covers that. His documented work is local RAG and document AI, OCR and handwriting recognition, the MCP tool server and predictive ML — pick any of those and I'll go deep.`
  ]
};

const answerFor = (query: string) => {
  const q = query.toLowerCase();
  const intent = INTENTS.find((entry) => entry.matches.some((keyword) => q.includes(keyword)));
  return intent ?? { key: 'fallback', matches: [], action: FALLBACK.action, variants: FALLBACK.variants };
};

export const ChatbotApp: React.FC = () => {
  const { openApp, selectProject, theme } = useOSStore();
  const [messages, setMessages] = useState<ChatMessage[]>(() => [makeGreeting()]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesListRef = useRef<HTMLDivElement>(null);
  const bagRef = useRef<Record<string, number[]>>({});
  const lastPickRef = useRef<Record<string, number>>({});
  const isDark = theme === 'dark';

  // Scroll only the transcript itself. scrollIntoView() would also scroll the
  // device viewport (overflow-hidden ancestors stay scrollable), which shifted
  // the whole iPhone UI upwards and broke the home screen layout.
  useEffect(() => {
    const list = messagesListRef.current;
    if (!list) return;
    list.scrollTo({ top: list.scrollHeight, behavior: 'smooth' });
  }, [messages, isTyping]);

  // Same question twice should not read like a canned reply. Each intent draws
  // from a shuffled bag of its phrasings, so every variant is used before any
  // one repeats — three asks in a row give three different answers.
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
    const index = bag.pop();
    lastPickRef.current[key] = index;
    return variants[index];
  };

  const handleSend = (textToSend?: string) => {
    const query = textToSend || input;
    if (!query.trim()) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: query.trim(),
      timestamp: 'Just now'
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setIsTyping(true);

    window.setTimeout(() => {
      const intent = answerFor(query);
      const action = intent.action;
      const botMsg: ChatMessage = {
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
      };
      setMessages((prev) => [...prev, botMsg]);
      setIsTyping(false);
    }, 380 + Math.round(Math.random() * 420));
  };

  const resetChat = () => {
    bagRef.current = {};
    lastPickRef.current = {};
    setMessages([makeGreeting()]);
  };

  return (
    <div className="flex-1 min-h-0 w-full flex flex-col overflow-hidden">
      <AppHeader
        title="AI Twin Assistant"
        subtitle="Grounded in Verified Portfolio Data"
        rightAction={
          <button
            onClick={resetChat}
            className="p-1.5 rounded-full hover:bg-white/10 text-zinc-400 hover:text-white transition-colors"
            title="Reset Chat"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        }
      />

      {/* Messages List. min-h-0 lets the transcript shrink when the keyboard is
          up instead of forcing the whole app taller than the screen. */}
      <div ref={messagesListRef} className="flex-1 min-h-0 p-3 overflow-y-auto no-scrollbar space-y-3">
        {messages.map((msg) => {
          const isUser = msg.sender === 'user';
          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
            >
              <div className="flex items-end gap-1.5 max-w-[85%]">
                {!isUser && (
                  <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-violet-600 to-indigo-600 flex items-center justify-center text-white text-[10px] shrink-0 mb-1">
                    <Bot className="w-3.5 h-3.5" />
                  </div>
                )}

                <div
                  className={`p-3 rounded-2xl text-xs leading-relaxed ${
                    isUser
                      ? 'bg-blue-600 text-white rounded-br-xs shadow-md'
                      : isDark
                      ? 'bg-zinc-800/90 text-zinc-100 rounded-bl-xs border border-white/10 shadow-md'
                      : 'bg-zinc-200 text-zinc-900 rounded-bl-xs shadow-sm'
                  }`}
                >
                  <p className="whitespace-pre-line">{msg.text}</p>
                </div>
              </div>

              {/* Action Chip Link if provided */}
              {msg.suggestedActions && msg.suggestedActions.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2 ml-7">
                  {msg.suggestedActions.map((action, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        if (action.action) {
                          action.action();
                        } else {
                          handleSend(action.label);
                        }
                      }}
                      className="px-2.5 py-1 rounded-full bg-blue-500/15 hover:bg-blue-500/25 border border-blue-500/30 text-blue-400 text-[10px] font-semibold flex items-center gap-1 transition-all active:scale-95 cursor-pointer"
                    >
                      <span>{action.label}</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}

        {/* Typing indicator */}
        {isTyping && (
          <div className="flex items-center gap-1.5">
            <div className="w-6 h-6 rounded-full bg-violet-600 flex items-center justify-center text-white text-[10px]">
              <Bot className="w-3.5 h-3.5" />
            </div>
            <div className="px-3 py-2 rounded-2xl bg-zinc-800 border border-white/10 flex items-center gap-1 text-zinc-400 text-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-bounce [animation-delay:-0.3s]" />
              <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-bounce [animation-delay:-0.15s]" />
              <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-bounce" />
            </div>
          </div>
        )}
      </div>

      {/* Suggested Quick Prompts */}
      <div className={`px-3 py-1.5 shrink-0 flex items-center gap-1.5 overflow-x-auto no-scrollbar border-t ${
        isDark ? 'border-white/5 bg-zinc-950/40' : 'border-zinc-200 bg-zinc-50'
      }`}>
        {[
          'Who is Abinash?',
          'What RAG projects has he built?',
          'Explain his MCP MLOps engine',
          'What certifications does he have?',
          'How can I contact him?'
        ].map((prompt) => (
          <button
            key={prompt}
            onClick={() => handleSend(prompt)}
            className={`px-2.5 py-1 rounded-full border text-[10px] whitespace-nowrap shrink-0 transition-colors ${
              isDark
                ? 'bg-white/5 hover:bg-white/15 border-white/10 text-zinc-300'
                : 'bg-white hover:bg-zinc-100 border-zinc-200 text-zinc-700 shadow-xs'
            }`}
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Message Input Bar (iMessage Style) */}
      <div className={`p-3 pb-6 shrink-0 border-t flex items-center gap-2 ${
        isDark ? 'bg-zinc-950/90 border-white/10' : 'bg-white/95 border-zinc-200'
      }`}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSend();
          }}
          placeholder="Ask anything about Abinash's AI/ML work..."
          className={`flex-1 h-9 px-3 rounded-full text-xs border focus:outline-none focus:border-blue-500 ${
            isDark
              ? 'bg-zinc-800 text-white placeholder-zinc-400 border-white/10'
              : 'bg-zinc-100 text-zinc-900 placeholder-zinc-500 border-zinc-200'
          }`}
        />
        <button
          onClick={() => handleSend()}
          disabled={!input.trim()}
          className={`w-9 h-9 rounded-full flex items-center justify-center transition-all cursor-pointer ${
            input.trim()
              ? 'bg-blue-600 text-white shadow-md active:scale-95'
              : isDark ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed' : 'bg-zinc-200 text-zinc-400 cursor-not-allowed'
          }`}
        >
          <Send className="w-4 h-4 ml-0.5" />
        </button>
      </div>
    </div>
  );
};
