import { Project, Experience, Education, Certification, SkillCategory, NoteItem, CalendarEvent } from '../types/abinash';

export const PORTFOLIO_DATA = {
  personal: {
    name: 'Abinash Swain',
    role: 'AI/ML Developer',
    title: 'AI/ML Developer (RAG & LLM Applications)',
    targetRole: 'AI/ML Engineer \u2014 RAG, LLM Applications & Knowledge Systems',
    headline: 'AI/ML Developer building fully local RAG and LLM applications over PDFs, images, and handwritten pages',
    bio: 'AI/ML developer who builds fully local Retrieval-Augmented Generation (RAG) and Large Language Model (LLM) applications over PDFs, images, and handwritten pages, using embeddings, vector databases (FAISS, ChromaDB), hybrid retrieval, and reranking, with built-in hallucination prevention. Develops FastAPI REST backends in Python and trains machine learning (ML) models with Scikit-learn and neural networks. Seeking an AI/ML engineer role.',
    positioning: 'Building fully local RAG pipelines over PDFs, images and handwritten pages \u2014 FAISS, ChromaDB, hybrid retrieval, reranking and hallucination prevention \u2014 alongside FastAPI REST backends and Scikit-learn neural models.',
    location: 'Bhubaneswar, Odisha, India',
    locationShort: 'Bhubaneswar, Odisha \u2014 Remote-Friendly',
    status: 'Open to Full-Time AI/ML Engineer Roles',
    statusBadge: 'Open to Work (AI/ML Engineer)',
    college: 'Centurion University of Technology and Management (CUTM)',
    degree: 'B.Tech CSE \u2014 AI & ML',
    cgpa: '9.01 / 10',
    email: 'swainabinash839@gmail.com',
    phone: '+91 7077475818',
    github: 'https://github.com/abinash123hg',
    linkedin: 'https://www.linkedin.com/in/abinashswain-',
    resumeFileName: 'Abinash-Swain-Resume.pdf',
    primaryAreas: [
      'Local RAG Systems',
      'LLM Applications',
      'Document AI & OCR',
      'FastAPI Backends',
      'Machine Learning',
      'Hallucination Prevention'
    ]
  },

  projects: [
    {
      id: 'doculens',
      title: 'DocuLens \u2014 Local Multimodal RAG Assistant for PDFs & Images',
      category: 'LLM & RAG Systems',
      tagline: 'Fully local multimodal RAG over PDFs and images with page-level citations and a strict refusal path',
      description:
        'A fully offline multimodal RAG assistant for PDFs, images and handwritten pages, with per-document memory (OCR, nomic-embed-text embeddings, FAISS + BM25 retrieval, Qwen2.5 via Ollama), served as a FastAPI REST API with a React interface for private document Q&A.',
      technologies: [
        'Python',
        'FastAPI',
        'React',
        'FAISS',
        'BM25',
        'Ollama',
        'Qwen2.5',
        'Tesseract',
        'PyMuPDF'
      ],
      metrics: [
        { label: 'Answer accuracy', value: '83.3%' },
        { label: 'Citation accuracy', value: '91.7%' },
        { label: 'Median latency', value: '9.4 s' },
        { label: '250-page books', value: '80.6%' }
      ],
      architecture: [
        'Per-document upload with isolated document memory',
        'Native text from PyMuPDF, OCR via Tesseract for scans and images',
        'nomic-embed-text embeddings written to a FAISS index',
        'Hybrid FAISS + BM25 retrieval',
        'Qwen2.5 via Ollama answering only from retrieved evidence',
        'Numeric verification and strict refusal when evidence is insufficient',
        'FastAPI REST API with a React interface'
      ],
      highlights: [
        'Reached 83.3% answer accuracy and 91.7% page-level citation accuracy on a 50-question benchmark at 9.4 s median latency',
        '80.6% answer accuracy on two 250-page real books',
        'Runs entirely locally through Ollama with no cloud API key',
        'Numeric verification rejects any multi-digit figure that is missing from the evidence',
        'Refuses to answer whenever no chunk clears the similarity threshold'
      ],
      challenges:
        'Keeping a local model from inventing facts: no cloud API and no fine-tuning, while still returning an answer a reviewer can trace back to a specific page.',
      results:
        '83.3% answer accuracy and 91.7% citation accuracy on a 50-question benchmark at 9.4 s median latency, and 80.6% accuracy on two 250-page real books.',
      evaluation:
        'A 50-question benchmark scored for answer accuracy and page-level citation accuracy, plus an 80.6% accuracy run over two 250-page real books.',
      githubUrl: 'https://github.com/abinash123hg/retrieval-augmented-vision-ai-assistant',
      featured: true
    },
    {
      id: 'handwriterag',
      title: 'HandwriteRAG \u2014 Offline Hybrid RAG for Handwritten Documents',
      category: 'AI / Machine Learning',
      tagline: 'Offline hybrid RAG for handwritten documents with OCR confidence gating and claim-by-claim verification',
      description:
        'A handwriting OCR pipeline (binarization, deskewing, line segmentation) combining TrOCR for handwriting and Tesseract for printed scans, indexed in ChromaDB and queried through hybrid retrieval (dense + BM25) with cross-encoder reranking, claim-by-claim verification and OCR confidence gating.',
      technologies: [
        'Python',
        'TrOCR',
        'Tesseract',
        'ChromaDB',
        'BM25',
        'Cross-Encoder',
        'FastAPI'
      ],
      metrics: [
        { label: 'Character error rate', value: '0.017' },
        { label: 'Word error rate', value: '0.204' },
        { label: 'Token confidence', value: '0.993' },
        { label: 'Retrieval', value: 'Dense + BM25' }
      ],
      architecture: [
        'Page preprocessing: binarization, deskewing, line segmentation',
        'TrOCR for handwriting, Tesseract for printed scans',
        'Text normalisation and chunking',
        'Embedding and ChromaDB indexing',
        'Hybrid retrieval (dense + BM25) with cross-encoder reranking',
        'Claim-by-claim verification and OCR confidence gating',
        'FastAPI service returning cited excerpts'
      ],
      highlights: [
        'Combines TrOCR handwriting recognition with Tesseract printed-scan OCR in a single pipeline',
        'Measured CER 0.017, WER 0.204 and 0.993 mean token confidence on synthetic pages',
        'Hybrid dense + BM25 retrieval with cross-encoder reranking over the fused candidates',
        'Claim-by-claim verification keeps unsupported statements out of every answer',
        'OCR confidence gating drops low-confidence transcriptions before retrieval'
      ],
      challenges:
        'Handwriting recognition errors propagate straight into retrieval, so low-confidence OCR output has to be gated before it can be indexed or cited.',
      results:
        'CER 0.017, WER 0.204 and 0.993 mean token confidence on synthetic pages, with claim-by-claim verification over the retrieved excerpts.',
      evaluation:
        'Character error rate, word error rate and mean token confidence measured on synthetic handwritten pages.',
      githubUrl: 'https://github.com/abinash123hg/document-understanding-agent',
      featured: true
    },
{
      id: 'mlops-agent-mcp',
      title: 'MLOps & Autonomous Data Agent with MCP',
      category: 'AI / Machine Learning',
      tagline: 'Autonomous AI/ML engine with Model Context Protocol (MCP) server integration for automated pipeline lifecycle',
      description: 'AI/ML platform with an MCP server for VS Code, Cursor, and Claude Desktop. Automates dataset profiling, preprocessing, model training, evaluation, and RAG-based analysis.',
      technologies: [
        'Python',
        'Pandas',
        'NumPy',
        'Scikit-learn',
        'ChromaDB',
        'RAG',
        'Ollama',
        'FastMCP',
        'Streamlit',
        'Matplotlib',
        'Jinja2'
      ],
      metrics: [
        { label: 'Protocols', value: 'FastMCP' },
        { label: 'Integrations', value: 'VS Code / Claude' },
        { label: 'Local LLM', value: 'Ollama' },
        { label: 'Vector Store', value: 'ChromaDB' }
      ],
      architecture: [
        'Client IDE / Claude Desktop / Cursor',
        'FastMCP Protocol Bridge',
        'Automated Profiling & EDA Engine',
        'Model Training (RF, Gradient Boosting, MLP)',
        'RAG Knowledge Store (ChromaDB)',
        'HTML Report & Streamlit Dashboard Generator'
      ],
      highlights: [
        'Automated dataset profiling and preprocessing',
        'ML model training and evaluation with Hyperparameter tuning',
        'Random Forest, Gradient Boosting, and MLP models',
        'ChromaDB vector search with RAG integration',
        'Local LLM inference using Ollama without third-party data leakage',
        'Automated confusion matrices, HTML reports & Streamlit dashboard generation'
      ],
      challenges: 'Managing asynchronous tool invocations via Model Context Protocol while executing intensive scikit-learn model training and local Ollama quantized inference.',
      results: 'Decreased manual exploratory data analysis and baseline model iteration cycles from hours to under 3 minutes.',
      evaluation: 'Benchmarked across standard UCI and Kaggle classification tabular sets with automated cross-validation and confusion matrix diagnostics.',
      githubUrl: 'https://github.com/abinash123hg/agentic-mlops-mcp-engine.git',
      featured: true
    },
{
      id: 'docurag-engine',
      title: 'DocuRAG — Multimodal Document RAG & Knowledge Engine',
      category: 'LLM & RAG Systems',
      tagline: 'Enterprise document intelligence platform using hybrid search and cross-encoder re-ranking for grounded retrieval',
      description: 'Enterprise document intelligence platform using hybrid search and cross-encoder re-ranking for grounded retrieval over complex technical documents.',
      technologies: [
        'Python',
        'FastAPI',
        'LlamaIndex',
        'Qdrant',
        'ChromaDB',
        'Sentence Transformers',
        'BM25',
        'FlashRank',
        'React'
      ],
      metrics: [
        { label: 'Context Precision', value: '94.2%' },
        { label: 'Retrieval NDCG@5', value: '0.912' },
        { label: 'Hallucination Reduction', value: '42%' },
        { label: 'End-to-End Latency', value: '<580ms' }
      ],
      architecture: [
        'Document Parser',
        'Parent/Child Chunking',
        'BM25 + Dense Retrieval',
        'Reciprocal Rank Fusion (RRF)',
        'Cross-Encoder Re-ranking (FlashRank)',
        'Grounded Answer'
      ],
      highlights: [
        'Dual-stream sparse (BM25) and dense (Sentence Transformers) vector index',
        'Reciprocal Rank Fusion (RRF) for balanced multi-stage candidate gathering',
        'Cross-encoder re-ranking with FlashRank for low-latency top-K scoring',
        'Parent/child chunking preserves broad narrative context while searching fine-grained passages',
        'Ragas groundedness evaluation framework with hallucination safeguards'
      ],
      challenges: 'Overcoming semantic drift in tables, header structures, and mathematical formula chunks inside complex enterprise PDF manuals.',
      results: 'Reached 94.2% context precision and cut hallucination rates by 42% over standard naïve chunking.',
      evaluation: 'Evaluated using LlamaIndex Ragas test suites for faithfulness, answer relevancy, and context recall.',
      githubUrl: 'https://github.com/abinash123hg/Document-RAG-Agent',
      featured: true
    },
{
      id: 'team-copilot',
      title: 'TeamCopilot — Autonomous Engineering & Support Copilot',
      category: 'AI Assistants & Agents',
      tagline: 'Agentic RAG copilot connecting internal knowledge with live engineering tools for automated incident triage',
      description: 'Agentic RAG copilot connecting internal knowledge with live engineering tools for automated incident triage.',
      technologies: [
        'Python',
        'LangGraph',
        'FastAPI',
        'PostgreSQL',
        'pgvector',
        'Redis',
        'Tool Calling',
        'Next.js',
        'Docker'
      ],
      metrics: [
        { label: 'MTTA Reduction', value: '68%' },
        { label: 'Tool Calling Accuracy', value: '96.8%' },
        { label: 'Autonomous Resolution', value: '74.5%' },
        { label: 'Framework', value: 'LangGraph' }
      ],
      architecture: [
        'User Input / Alert Trigger',
        'Agent State Machine (LangGraph)',
        'Tool Selection & Validation',
        'Retrieval / Live API Tools (pgvector/Redis)',
        'Automated Verification Step',
        'Human Escalation Branch',
        'Synthesized Response / Resolution'
      ],
      highlights: [
        'Stateful LangGraph cyclical agent graph with conditional rollback boundaries',
        'Structured tool-calling with JSON schema enforcement and verification steps',
        'pgvector semantic memory alongside Redis low-latency conversation cache',
        'Autonomous incident triage with safety rails and human-in-the-loop escalation'
      ],
      challenges: 'Preventing runaway loops and hallucinated argument schemas in complex multi-turn incident triages.',
      results: 'Accelerated Mean Time to Acknowledge (MTTA) by 68% with 74.5% automated end-to-end resolution of tier-1 issues.',
      evaluation: 'Tested against simulated GitHub issue and deployment incident traces with strict tool schema assert validations.',
      githubUrl: 'https://github.com/abinash123hg/team-copilot-agent',
      featured: true
    },
{
      id: 'semcache-ai',
      title: 'SemCache AI — Local Semantic Cache for LLMs',
      category: 'Semantic Caching & LLM Systems',
      tagline: 'A local semantic cache that reuses trusted answers for Qwen-powered LLM applications',
      description: 'Local-first caching for LLM applications. Exact matches and embedding similarity reuse answers from SQLite; cache misses are generated with Ollama.',
      technologies: [
        'Python',
        'FastAPI',
        'SQLite',
        'Ollama',
        'Qwen 2.5 3B',
        'nomic-embed-text',
        'NumPy',
        'Server-Sent Events',
        'HTML',
        'CSS',
        'JavaScript'
      ],
      metrics: [
        { label: 'Offline tests', value: '27' },
        { label: 'LLM calls saved', value: '4 / 10' },
        { label: 'Benchmark pairs', value: '102' },
        { label: 'Semantic threshold', value: '0.90' }
      ],
      architecture: [
        'Normalize the question and check its exact SHA-256 key',
        'Embed with nomic-embed-text and run cosine top-1 search',
        'Accept a semantic hit only when score and runner-up margin pass thresholds',
        'On a miss, generate locally with qwen2.5:3b through Ollama',
        'Store answers by namespace in a WAL-mode SQLite cache',
        'Stream results over SSE and expose analytics and backup endpoints'
      ],
      highlights: [
        'Exact-match and semantic cache lookups for repeated or rephrased questions',
        'Similarity threshold and best-versus-runner-up margin checks for semantic hits',
        'Per-namespace threshold, margin, and TTL configuration',
        'SQLite WAL storage with expiry, entry cap, LRU eviction, and near-duplicate merge',
        'Streaming chat, analytics, feedback, and JSON backup/restore endpoints',
        'Runs locally with Ollama and no cloud calls at runtime'
      ],
      challenges: 'Avoiding unsafe cache hits for unrelated or look-alike questions while still reusing answers for genuine paraphrases.',
      results: 'In the repository README baseline of 10 questions, semantic caching used 6 LLM calls versus 10 without caching or with exact-match-only caching, saving 4 calls.',
      evaluation: 'The repository documents 102 labeled pairs and 27 offline unit tests. Its default semantic-hit thresholds are tau 0.90 and margin delta 0.02.',
      githubUrl: 'https://github.com/abinash123hg/SemCache-AI-A-Local-Semantic-Caching-System-for-Qwen-Powered-LLM-Applications.',
      featured: false
    }
  ] as Project[],

  experience: [
    {
      id: 'internpe',
      company: 'InternPe',
      role: 'Data Analyst Intern',
      location: 'Bhubaneswar, Odisha',
      period: 'August 2026 \u2013 Present',
      responsibilities: [
        'Delivered 4 end-to-end machine learning projects in Python (Pandas, NumPy, Scikit-learn, Matplotlib, Seaborn), covering preprocessing, exploratory data analysis (EDA), and feature engineering',
        'Trained a neural network for breast cancer classification and a classification pipeline for diabetes risk; predicted IPL match outcomes using one-hot encoding',
        'Achieved an R\u00b2 of 0.83 with a Random Forest Regressor for used-car price prediction, evaluated with MAE and RMSE'
      ],
      skills: [
        'Python',
        'Pandas',
        'NumPy',
        'Scikit-learn',
        'Matplotlib',
        'Seaborn',
        'EDA',
        'Neural Networks',
        'Random Forest'
      ]
    }
  ] as Experience[],

  education: [
    {
      id: 'btech',
      institution: 'Centurion University of Technology and Management (CUTM)',
      degree: 'B.Tech in Computer Science & Engineering',
      specialization: 'Artificial Intelligence & Machine Learning',
      location: 'Bhubaneswar, Odisha, India',
      period: 'August 2024 \u2013 Expected 2028',
      cgpa: '9.01 / 10',
      focus: 'Large Language Models, Retrieval-Augmented Generation, Machine Learning, Natural Language Processing, Data Structures'
    },
    {
      id: 'higher-secondary',
      institution: 'Royal Higher Secondary Education, Bhubaneswar',
      degree: 'Higher Secondary (Mathematics & Computer Science)',
      location: 'Bhubaneswar, Odisha, India',
      period: 'August 2022 \u2013 February 2024',
      cgpa: '78%',
      focus: 'Mathematics and Computer Science'
    },
    {
      id: 'matriculation',
      institution: 'Maa Pandarshila High School, Narendrapur',
      degree: 'Matriculation',
      location: 'Kendrapara, Odisha',
      period: 'Completed'
    }
  ] as Education[],

  certifications: [
    {
      id: 'anthropic-claude-101',
      title: 'Claude 101',
      issuer: 'Anthropic',
      date: '2026',
      skills: ['Claude', 'Prompting', 'AI Fundamentals'],
      accentColor: 'from-amber-600 to-orange-700',
      badgeLabel: 'Anthropic Certified',
      imageSrc: '/assets/certifications/anthropic-claude-101.webp',
      pdfUrl: '/assets/certifications/docs/anthropic-claude-101.pdf',
      description: 'Foundational Anthropic course on what Claude is, how it works, and how to use it safely and effectively day to day.'
    },
    {
      id: 'anthropic-ai-fluency-framework-foundations',
      title: 'AI Fluency: Framework & Foundations',
      issuer: 'Anthropic',
      date: '2026',
      skills: ['AI Fluency', 'Framework', 'Foundations'],
      accentColor: 'from-sky-600 to-blue-700',
      badgeLabel: 'Anthropic Certified',
      imageSrc: '/assets/certifications/anthropic-ai-fluency-framework-foundations.webp',
      pdfUrl: '/assets/certifications/docs/anthropic-ai-fluency-framework-foundations.pdf',
      description: 'The AI Fluency framework itself: the core model of delegating, describing, discerning and diligence that the rest of the programme builds on.'
    },
    {
      id: 'anthropic-claude-google-vertex-ai',
      title: 'Claude with Google Vertex AI',
      issuer: 'Anthropic',
      date: '2026',
      skills: ['Google Vertex AI', 'GCP', 'Claude API'],
      accentColor: 'from-purple-600 to-indigo-700',
      badgeLabel: 'Anthropic Certified',
      imageSrc: '/assets/certifications/anthropic-claude-google-vertex-ai.webp',
      pdfUrl: '/assets/certifications/docs/anthropic-claude-google-vertex-ai.pdf',
      description: 'Running Claude through Google Vertex AI on Google Cloud, covering model access, invocation patterns and deployment.'
    },
    {
      id: 'anthropic-claude-platform-101',
      title: 'Claude Platform 101',
      issuer: 'Anthropic',
      date: '2026',
      skills: ['Claude Platform', 'Models', 'Pricing'],
      accentColor: 'from-amber-600 to-orange-700',
      badgeLabel: 'Anthropic Certified',
      imageSrc: '/assets/certifications/anthropic-claude-platform-101.webp',
      pdfUrl: '/assets/certifications/docs/anthropic-claude-platform-101.pdf',
      description: 'Overview of the Claude platform: model family, context limits, pricing and the developer surfaces available.'
    },
    {
      id: 'anthropic-teaching-ai-fluency-framework',
      title: 'Teaching the AI Fluency Framework',
      issuer: 'Anthropic',
      date: '2026',
      skills: ['AI Fluency', 'Teaching', 'Curriculum'],
      accentColor: 'from-emerald-600 to-teal-700',
      badgeLabel: 'Anthropic Certified',
      imageSrc: '/assets/certifications/anthropic-teaching-ai-fluency-framework.webp',
      pdfUrl: '/assets/certifications/docs/anthropic-teaching-ai-fluency-framework.pdf',
      description: 'How to teach the AI Fluency framework to others, including lesson structure and facilitation guidance.'
    },
    {
      id: 'anthropic-claude-code-101',
      title: 'Claude Code 101',
      issuer: 'Anthropic',
      date: '2026',
      skills: ['Claude Code', 'CLI', 'Agentic Coding'],
      accentColor: 'from-orange-500 to-rose-600',
      badgeLabel: 'Anthropic Certified',
      imageSrc: '/assets/certifications/anthropic-claude-code-101.webp',
      pdfUrl: '/assets/certifications/docs/anthropic-claude-code-101.pdf',
      description: 'Introduction to Claude Code: installing the CLI, working inside a terminal, and shipping changes with an AI pair programmer.'
    },
    {
      id: 'anthropic-claude-code-in-action',
      title: 'Claude Code in Action',
      issuer: 'Anthropic',
      date: '2026',
      skills: ['Claude Code', 'Tool Use', 'Workflows'],
      accentColor: 'from-orange-500 to-rose-600',
      badgeLabel: 'Anthropic Certified',
      imageSrc: '/assets/certifications/claude-code-in-action.webp',
      pdfUrl: '/assets/certifications/docs/claude-code-in-action.pdf',
      description: 'Hands-on Claude Code course covering agentic coding workflows, tool use and taking real projects from idea to delivery.'
    },
    {
      id: 'anthropic-building-claude-api',
      title: 'Claude with the Anthropic API',
      issuer: 'Anthropic',
      date: '2026',
      skills: ['Claude API', 'Messages API', 'Streaming'],
      accentColor: 'from-purple-600 to-indigo-700',
      badgeLabel: 'Anthropic Certified',
      imageSrc: '/assets/certifications/anthropic-building-claude-api.webp',
      pdfUrl: '/assets/certifications/docs/anthropic-building-claude-api.pdf',
      description: 'Building applications on the Anthropic API: message structure, system prompts, streaming, tool use and evaluation.'
    },
    {
      id: 'anthropic-claude-amazon-bedrock',
      title: 'Claude with Amazon Bedrock',
      issuer: 'Anthropic',
      date: '2026',
      skills: ['Amazon Bedrock', 'AWS', 'Claude API'],
      accentColor: 'from-purple-600 to-indigo-700',
      badgeLabel: 'Anthropic Certified',
      imageSrc: '/assets/certifications/anthropic-claude-amazon-bedrock.webp',
      pdfUrl: '/assets/certifications/docs/anthropic-claude-amazon-bedrock.pdf',
      description: 'Running Claude through Amazon Bedrock inside AWS, covering model access, invocation and enterprise deployment.'
    },
    {
      id: 'anthropic-ai-capabilities-limitations',
      title: 'AI Fluency: AI Capabilities & Limitations',
      issuer: 'Anthropic',
      date: '2026',
      skills: ['LLM Behaviour', 'AI Limits', 'AI Fluency'],
      accentColor: 'from-sky-600 to-blue-700',
      badgeLabel: 'Anthropic Certified',
      imageSrc: '/assets/certifications/anthropic-ai-capabilities-limitations.webp',
      pdfUrl: '/assets/certifications/docs/anthropic-ai-capabilities-limitations.pdf',
      description: 'How large language models actually behave, where they fail, and how to reason honestly about their capabilities and limits.'
    },
    {
      id: 'anthropic-ai-fluency-builders',
      title: 'AI Fluency for Builders',
      issuer: 'Anthropic',
      date: '2026',
      skills: ['AI Fluency', 'Product', 'Evaluation'],
      accentColor: 'from-sky-600 to-blue-700',
      badgeLabel: 'Anthropic Certified',
      imageSrc: '/assets/certifications/anthropic-ai-fluency-builders.webp',
      pdfUrl: '/assets/certifications/docs/anthropic-ai-fluency-builders.pdf',
      description: 'Practical AI fluency for people building products and tools with generative models.'
    },
    {
      id: 'anthropic-ai-fluency-educators',
      title: 'AI Fluency for Educators',
      issuer: 'Anthropic',
      date: '2026',
      skills: ['AI Fluency', 'Teaching', 'Assessment'],
      accentColor: 'from-sky-600 to-blue-700',
      badgeLabel: 'Anthropic Certified',
      imageSrc: '/assets/certifications/anthropic-ai-fluency-educators.webp',
      pdfUrl: '/assets/certifications/docs/anthropic-ai-fluency-educators.pdf',
      description: 'AI fluency for educators: integrating AI into teaching, assessment and classroom practice responsibly.'
    },
    {
      id: 'anthropic-ai-fluency-nonprofits',
      title: 'AI Fluency for Nonprofits',
      issuer: 'Anthropic',
      date: '2026',
      skills: ['AI Fluency', 'Nonprofit', 'Operations'],
      accentColor: 'from-sky-600 to-blue-700',
      badgeLabel: 'Anthropic Certified',
      imageSrc: '/assets/certifications/anthropic-ai-fluency-nonprofits.webp',
      pdfUrl: '/assets/certifications/docs/anthropic-ai-fluency-nonprofits.pdf',
      description: 'AI fluency framed for mission-driven organisations, covering practical adoption and responsible use.'
    },
    {
      id: 'anthropic-ai-fluency-pk12',
      title: 'AI Fluency for pK-12 Educators',
      issuer: 'Anthropic',
      date: '2026',
      skills: ['AI Fluency', 'pK-12', 'Classroom'],
      accentColor: 'from-sky-600 to-blue-700',
      badgeLabel: 'Anthropic Certified',
      imageSrc: '/assets/certifications/anthropic-ai-fluency-pk12-educators.webp',
      pdfUrl: '/assets/certifications/docs/anthropic-ai-fluency-pk12-educators.pdf',
      description: 'AI fluency for pK-12 teaching staff, with age-appropriate and policy-aware classroom guidance.'
    },
    {
      id: 'anthropic-ai-fluency-small-business',
      title: 'AI Fluency for Small Businesses',
      issuer: 'Anthropic',
      date: '2026',
      skills: ['AI Fluency', 'Small Business', 'Automation'],
      accentColor: 'from-sky-600 to-blue-700',
      badgeLabel: 'Anthropic Certified',
      imageSrc: '/assets/certifications/anthropic-ai-fluency-small-businesses.webp',
      pdfUrl: '/assets/certifications/docs/anthropic-ai-fluency-small-businesses.pdf',
      description: 'AI fluency for small businesses covering practical automation, customer work and cost-aware adoption.'
    },
    {
      id: 'anthropic-ai-fluency-students',
      title: 'AI Fluency for Students',
      issuer: 'Anthropic',
      date: '2026',
      skills: ['AI Fluency', 'Study', 'Research'],
      accentColor: 'from-sky-600 to-blue-700',
      badgeLabel: 'Anthropic Certified',
      imageSrc: '/assets/certifications/anthropic-ai-fluency-students.webp',
      pdfUrl: '/assets/certifications/docs/anthropic-ai-fluency-students.pdf',
      description: 'AI fluency for students: using AI to learn rather than to shortcut, with honest sourcing and verification habits.'
    },
    {
      id: 'anthropic-intro-mcp',
      title: 'Introduction to Model Context Protocol',
      issuer: 'Anthropic',
      date: '2026',
      skills: ['MCP', 'Servers', 'Integration'],
      accentColor: 'from-emerald-600 to-teal-700',
      badgeLabel: 'Anthropic Certified',
      imageSrc: '/assets/certifications/anthropic-intro-mcp.webp',
      pdfUrl: '/assets/certifications/docs/anthropic-intro-mcp.pdf',
      description: 'Introduction to the Model Context Protocol: how MCP servers expose tools and data to Claude through a standard interface.'
    },
    {
      id: 'anthropic-mcp-advanced',
      title: 'Model Context Protocol: Advanced Topics',
      issuer: 'Anthropic',
      date: '2026',
      skills: ['MCP', 'Advanced', 'Architecture'],
      accentColor: 'from-emerald-600 to-teal-700',
      badgeLabel: 'Anthropic Certified',
      imageSrc: '/assets/certifications/anthropic-mcp-advanced-topics.webp',
      pdfUrl: '/assets/certifications/docs/anthropic-mcp-advanced-topics.pdf',
      description: 'Advanced MCP material covering transport, resource design, sampling and building production-grade servers.'
    },
    {
      id: 'anthropic-intro-agent-skills',
      title: 'Introduction to Agent Skills',
      issuer: 'Anthropic',
      date: '2026',
      skills: ['Agent Skills', 'Capabilities', 'Packaging'],
      accentColor: 'from-emerald-600 to-teal-700',
      badgeLabel: 'Anthropic Certified',
      imageSrc: '/assets/certifications/anthropic-intro-agent-skills.webp',
      pdfUrl: '/assets/certifications/docs/anthropic-intro-agent-skills.pdf',
      description: 'Packaging reusable capabilities as agent skills so Claude can extend what it does without bespoke plumbing.'
    },
    {
      id: 'anthropic-intro-subagents',
      title: 'Introduction to Subagents',
      issuer: 'Anthropic',
      date: '2026',
      skills: ['Subagents', 'Orchestration', 'Delegation'],
      accentColor: 'from-emerald-600 to-teal-700',
      badgeLabel: 'Anthropic Certified',
      imageSrc: '/assets/certifications/anthropic-intro-subagents.webp',
      pdfUrl: '/assets/certifications/docs/anthropic-intro-subagents.pdf',
      description: 'Delegating work to specialised subagents, including orchestration, scoping and returning results to a main agent.'
    },
    {
      id: 'anthropic-intro-claude-cowork',
      title: 'Introduction to Claude Cowork',
      issuer: 'Anthropic',
      date: '2026',
      skills: ['Claude Cowork', 'Collaboration', 'Team Workflows'],
      accentColor: 'from-purple-600 to-indigo-700',
      badgeLabel: 'Anthropic Certified',
      imageSrc: '/assets/certifications/anthropic-intro-claude-cowork.webp',
      pdfUrl: '/assets/certifications/docs/anthropic-intro-claude-cowork.pdf',
      description: 'Introduction to Claude Cowork as a shared workspace for teams collaborating with Claude on real work.'
    },
    {
      id: 'oracle-agentic-ai-foundations',
      title: 'Oracle Agentic AI Foundations Associate',
      issuer: 'Oracle',
      date: '17 August 2026',
      credentialId: '1Z0-1135-25',
      skills: ['Agentic Workflows', 'Autonomous Agents', 'LLM Planning', 'Oracle Cloud'],
      accentColor: 'from-red-600 to-amber-600',
      badgeLabel: 'Oracle Certified',
      imageSrc: '/assets/certifications/oracle_page-0001.avif',
      description: 'Oracle Agentic AI Foundations Associate credential covering autonomous agent design, structured tool calling and enterprise agentic planning.'
    },
    {
      id: 'databricks-genai',
      title: 'Get Started with Databricks for Generative AI',
      issuer: 'Databricks',
      date: '1 November 2026',
      credentialId: '10979736',
      skills: ['Generative AI', 'Databricks', 'Lakehouse', 'Applied AI'],
      accentColor: 'from-red-500 to-orange-600',
      badgeLabel: 'Databricks',
      imageSrc: '/assets/certifications/databricks-genai.webp',
      description: 'Introductory Databricks course on getting started with generative AI on the Databricks platform.'
    },
    {
      id: 'adobe-ai-essentials',
      title: 'AI Essentials for Marketers',
      issuer: 'Adobe',
      date: '1 September 2026',
      skills: ['Generative AI', 'Prompt Engineering', 'AI Workflows', 'Marketing Automation'],
      accentColor: 'from-rose-500 to-red-600',
      badgeLabel: 'Adobe Credential',
      imageSrc: '/assets/certifications/Adobe.avif',
      description: 'Adobe certification validating generative intelligence workflows, multi-modal prompt engineering, creative pipeline automation, and AI ethics.'
    },
    {
      id: 'elements-of-ai',
      title: 'Elements of AI (2 ECTS credits)',
      issuer: 'University of Helsinki and MinnaLearn',
      date: '2026',
      skills: ['Introduction to AI', 'Practical AI', 'Responsible AI'],
      accentColor: 'from-sky-500 to-blue-700',
      badgeLabel: 'University Course',
      imageSrc: '/assets/certifications/elements-of-ai.webp',
      description: 'Free university-level course worth 2 ECTS credits, covering the basics of artificial intelligence and how to apply it. Completed with a certificate of completion issued by the University of Helsinki and MinnaLearn.'
    },
    {
      id: 'deloitte-data-analytics',
      title: 'Deloitte Data Analytics Job Simulation',
      issuer: 'Deloitte / Forage',
      date: '14 August 2026',
      verificationUrl: 'https://forage.com/verify/6a7f3098aa694bdf89596229',
      skills: ['Business Intelligence', 'Data Strategy', 'Statistical Modeling', 'Tableau/Analytics'],
      accentColor: 'from-emerald-600 to-teal-600',
      badgeLabel: 'Deloitte Verified',
      imageSrc: '/assets/certifications/deloitte_page-0001.avif',
      description: 'Simulation exploring enterprise data architecture, business intelligence dashboards, client advisory, and statistical risk modeling.'
    },
    {
      id: 'tata-genai-data',
      title: 'GenAI Powered Data Analytics Job Simulation',
      issuer: 'TATA (Forage)',
      date: 'July 2026',
      skills: ['GenAI Data Analysis', 'Executive Reporting', 'Pattern Discovery', 'Predictive Insights'],
      accentColor: 'from-blue-600 to-cyan-600',
      badgeLabel: 'Tata Simulation',
      imageSrc: '/assets/certifications/GenAI Powered Data Analytics Job Simulation_page-0001.avif',
      description: 'Job simulation focused on applying generative AI to business analytics, automated reporting, anomaly detection, and decision support.'
    }
  ] as Certification[],

  skillsCategorized: [
    {
      category: 'LLM & RAG',
      skills: [
        { name: 'Retrieval-Augmented Generation (RAG)', level: 5, highlight: true },
        { name: 'Large Language Models (LLMs)', level: 5, highlight: true },
        { name: 'NLP', level: 4 },
        { name: 'Embeddings', level: 5, highlight: true },
        { name: 'Vector Databases', level: 5 },
        { name: 'Semantic Search', level: 5 },
        { name: 'FAISS', level: 5, highlight: true },
        { name: 'ChromaDB', level: 5, highlight: true },
        { name: 'Hybrid Retrieval', level: 5, highlight: true },
        { name: 'BM25', level: 5 },
        { name: 'Reranking', level: 5 },
        { name: 'Ollama', level: 5 },
        { name: 'Tesseract OCR', level: 4 },
        { name: 'TrOCR', level: 4 }
      ]
    },
    {
      category: 'Languages & ML',
      skills: [
        { name: 'Python', level: 5, highlight: true },
        { name: 'SQL', level: 4 },
        { name: 'Machine Learning', level: 5, highlight: true },
        { name: 'Scikit-learn', level: 5, highlight: true },
        { name: 'PyTorch', level: 4 },
        { name: 'Neural Networks', level: 5 },
        { name: 'Random Forest', level: 4 },
        { name: 'Pandas', level: 5, highlight: true },
        { name: 'NumPy', level: 5, highlight: true },
        { name: 'EDA', level: 5 },
        { name: 'Matplotlib', level: 4 },
        { name: 'Seaborn', level: 4 }
      ]
    },
    {
      category: 'Backend',
      skills: [
        { name: 'FastAPI', level: 5, highlight: true },
        { name: 'REST APIs', level: 5 },
        { name: 'React', level: 4 },
        { name: 'MySQL', level: 4 },
        { name: 'SQLite', level: 4 }
      ]
    },
    {
      category: 'Claude & Agents',
      skills: [
        { name: 'Claude API', level: 5, highlight: true },
        { name: 'Claude Code', level: 4 },
        { name: 'Model Context Protocol (MCP)', level: 5, highlight: true },
        { name: 'Sub-agents', level: 4 },
        { name: 'Agent Skills', level: 4 }
      ]
    },
    {
      category: 'Tools',
      skills: [
        { name: 'Git', level: 4 },
        { name: 'GitHub', level: 4 },
        { name: 'Google Colab', level: 4 },
        { name: 'Jupyter', level: 4 }
      ]
    }
  ] as SkillCategory[],

  notes: [
    {
      id: 'note-1',
      title: '2027 AI/ML Engineering Objectives',
      date: 'Yesterday',
      category: 'Career Notes',
      content: 'Targeting high-impact roles in LLM Engineering, RAG Systems, and AI Agent Copilots. Core focus: moving past toy prototypes to production-grade latency budgets, deterministic schema validation, and evaluation harness with Ragas and NDCG tracking.'
    },
    {
      id: 'note-2',
      title: 'RAG Pipeline Architecture Blueprint',
      date: 'Sep 12, 2026',
      category: 'Technical Stack',
      content: '1. Ingestion: Parent/Child hierarchical chunking.\n2. Retrieval: Dual-stream sparse BM25 + dense sentence transformers.\n3. Fusion: Reciprocal Rank Fusion (RRF).\n4. Reranking: FlashRank cross-encoder to top 5 passages.\n5. Generation: Grounded response with citation source verification.'
    },
    {
      id: 'note-3',
      title: 'FastMCP Implementation Notes',
      date: 'Sep 04, 2026',
      category: 'AI/ML Focus',
      content: 'Model Context Protocol allows IDEs (Cursor/VS Code) to execute Python tools natively. For MLOps agent: exposed dataset profiling, automated scikit-learn cross-validation, and ChromaDB vector search as standard JSON-RPC tools.'
    },
    {
      id: 'note-4',
      title: 'Ranking & LambdaMART Optimization',
      date: 'Aug 28, 2026',
      category: 'Technical Stack',
      content: 'LambdaMART bridges pure semantic ANN search with tabular business metrics. Dense retrieval produces top 200 candidates; gradient-boosted trees re-rank using user features, yielding +19.4% CTR lift under 65ms.'
    }
  ] as NoteItem[],

  calendarEvents: [
    {
      id: 'cal-1',
      title: 'Oracle Agentic AI Foundations Associate',
      date: '2026-08-17',
      time: '10:00 AM',
      type: 'certification',
      description: 'Earned the Oracle Agentic AI Foundations Associate credential.'
    },
    {
      id: 'cal-2',
      title: 'Deloitte Data Analytics Job Simulation',
      date: '2026-08-14',
      time: '02:30 PM',
      type: 'certification',
      description: 'Completed the Deloitte data analytics job simulation on Forage.'
    },
    {
      id: 'cal-3',
      title: 'GenAI Powered Data Analytics Job Simulation',
      date: '2026-07-15',
      time: '11:00 AM',
      type: 'certification',
      description: 'Completed the TATA GenAI powered data analytics job simulation on Forage.'
    },
    {
      id: 'cal-4',
      title: 'AI Essentials for Marketers',
      date: '2026-09-01',
      time: '11:00 AM',
      type: 'certification',
      description: 'Adobe certification in AI essentials for marketers.'
    },
    {
      id: 'cal-5',
      title: 'InternPe Data Analyst Internship',
      date: '2026-08-10',
      time: '09:00 AM',
      type: 'internship',
      description: 'Started the Data Analyst internship at InternPe, Bhubaneswar \u2014 ongoing.'
    }
  ] as CalendarEvent[],

  favoriteShows: [
    {
      title: 'Breaking Bad',
      genre: 'Crime / Drama',
      rating: '9.5/10',
      color: 'from-emerald-800 to-zinc-950',
      quote: 'I am the one who knocks.',
      posterSrc: 'breakingbad.jpg',
      synopsis: 'A chemistry teacher diagnosed with terminal cancer turns to manufacturing methamphetamine with a former student to secure his family’s financial future.'
    },
    {
      title: 'The Boys',
      genre: 'Action / Sci-Fi',
      rating: '8.7/10',
      color: 'from-rose-800 to-zinc-950',
      quote: 'Never meet your heroes.',
      posterSrc: 'The-Boys.jpg',
      synopsis: 'A group of vigilantes sets out to take down corrupt superheroes who abuse their superpowers instead of using them for good.'
    },
    {
      title: 'Money Heist',
      genre: 'Thriller / Heist',
      rating: '8.2/10',
      color: 'from-red-800 to-zinc-950',
      quote: 'Bella Ciao.',
      posterSrc: 'Money-Heist.jpg',
      synopsis: 'An unusual group of robbers attempt to carry out the most perfect robbery in Spanish history - stealing 2.4 billion euros from the Royal Mint of Spain.'
    },
    {
      title: 'Dark',
      genre: 'Sci-Fi / Mystery',
      rating: '8.7/10',
      color: 'from-amber-900 to-zinc-950',
      quote: 'The question isn’t where, but when.',
      posterSrc: 'Dark.jpg',
      synopsis: 'A family saga with a supernatural twist, set in a German town where the disappearance of two young children exposes the relationships among four families.'
    },
    {
      title: 'Vikings',
      genre: 'Historical / Adventure',
      rating: '8.5/10',
      color: 'from-sky-900 to-zinc-950',
      quote: 'Power is always dangerous.',
      posterSrc: 'vikings.jpg',
      synopsis: 'Ragnar Lothbrok, a legendary Norse hero, rises from a simple farmer to the commander of Viking tribes and King of Denmark.'
    }
  ],

  musicTracks: [
    {
      id: 'track-1',
      title: 'Rhythm Funk',
      artist: 'AlexGuz',
      album: 'Studio Funk Grooves',
      duration: '2:40',
      audioUrl: '/assets/music/alexguz-rhythm-funk-511536.mp3',
      coverColor: 'from-purple-600 via-indigo-600 to-blue-700',
      genre: 'Funk / Focus Groove'
    },
    {
      id: 'track-2',
      title: 'Tokyo Funk Commercial Promo',
      artist: 'FASSounds',
      album: 'Tokyo Neon Nights',
      duration: '1:35',
      audioUrl: '/assets/music/fassounds-tokyo-funk-commercial-promo-funk-423844.mp3',
      coverColor: 'from-amber-600 via-orange-600 to-rose-700',
      genre: 'Commercial Funk / Upbeat'
    }
  ],

  photos: [
    {
      id: 'photo-profile',
      title: 'Abinash Swain — Headshot',
      category: 'Portrait',
      description: 'Official developer profile photograph for AI/ML engineering portfolios and applications.',
      url: '/assets/images/abinash-profile-384.webp',
      date: 'Aug 2026',
      location: 'Odisha, India'
    },
    {
      id: 'photo-1',
      title: 'CUTM Campus Architecture',
      category: 'Campus',
      description: 'Centurion University of Technology and Management academic environment.',
      url: '/assets/photos/123760.avif',
      date: '2026',
      location: 'CUTM Campus'
    },
    {
      id: 'photo-2',
      title: 'Engineering Hall & Research Wing',
      category: 'Academic',
      description: 'Department of Computer Science & Engineering computing laboratories.',
      url: '/assets/photos/1566397.avif',
      date: '2026',
      location: 'Bhubaneswar'
    },
    {
      id: 'photo-3',
      title: 'AI Lab Workspace',
      category: 'Development',
      description: 'Hardware lab equipped for distributed neural network and LLM inference.',
      url: '/assets/photos/250542.avif',
      date: '2026',
      location: 'AI Center'
    },
    {
      id: 'photo-4',
      title: 'Technical Symposium & Meetup',
      category: 'Events',
      description: 'Interactive session exploring agentic LLMs, FastMCP, and real-time retrieval.',
      url: '/assets/photos/26640376.avif',
      date: '2026',
      location: 'Symposium Hall'
    },
    {
      id: 'photo-5',
      title: 'Creative Studio Snapshot',
      category: 'Creativity',
      description: 'Exploring interface ergonomics and mobile UI rendering.',
      url: '/assets/photos/295657.avif',
      date: '2026',
      location: 'Design Studio'
    },
    {
      id: 'photo-6',
      title: 'High-Performance Computing Cluster',
      category: 'Infrastructure',
      description: 'Server rack infrastructure supporting model training and embedding indexing.',
      url: '/assets/photos/38598.avif',
      date: '2026',
      location: 'Data Center'
    },
    {
      id: 'photo-7',
      title: 'Sunset Study Session',
      category: 'Lifestyle',
      description: 'Focus session reviewing transformer papers and flash attention mechanisms.',
      url: '/assets/photos/4512060.avif',
      date: '2026',
      location: 'Campus Quad'
    },
    {
      id: 'photo-8',
      title: 'Developer Workstation & Setup',
      category: 'Workspace',
      description: 'Dual-monitor Linux workstation configured for PyTorch and FastMCP debugging.',
      url: '/assets/photos/4512081.avif',
      date: '2026',
      location: 'Workspace'
    },
    {
      id: 'photo-9',
      title: 'Evening Hackathon Reflection',
      category: 'Hackathons',
      description: 'Night coding sprint developing autonomous agent tool execution trees.',
      url: '/assets/photos/7310.avif',
      date: '2026',
      location: 'Hackathon Arena'
    },
    {
      id: 'photo-cat',
      title: 'Lab Mascot — Focus Cat',
      category: 'Pets & Fun',
      description: 'Faithful coding companion keeping morale high during late-night fine-tuning runs.',
      url: '/assets/images/cute_white_cat.avif',
      date: '2026',
      location: 'Home Lab'
    }
  ],

  videos: [
    {
      id: 'vid-1',
      title: 'DocuRAG: Hybrid Search & Re-ranking Demonstration',
      filename: '149947-797491657_medium.mp4',
      url: '/assets/video/149947-797491657_medium.mp4',
      duration: '0:14',
      category: 'RAG Pipeline',
      description: 'Live pipeline trace demonstrating BM25 + dense sentence embeddings fused via Reciprocal Rank Fusion, with FlashRank cross-encoder sub-600ms scoring.',
      posterBg: 'from-blue-900 via-indigo-950 to-black'
    },
    {
      id: 'vid-2',
      title: 'FastMCP Autonomous Agent Tool Execution in Action',
      filename: '172475-847499816_medium.mp4',
      url: '/assets/video/172475-847499816_medium.mp4',
      duration: '0:18',
      category: 'AI Agents',
      description: 'Claude Desktop client orchestrating automated EDA dataset profiling, Scikit-learn model fitting, and ChromaDB vector search via FastMCP stdio.',
      posterBg: 'from-purple-900 via-violet-950 to-black'
    },
    {
      id: 'vid-4',
      title: 'TeamCopilot Autonomous Multi-Turn Incident Resolution',
      filename: '34301-400974283_medium.mp4',
      url: '/assets/video/34301-400974283_medium.mp4',
      duration: '0:16',
      category: 'LangGraph Systems',
      description: 'Autonomous incident response system invoking tool calls across simulated Kubernetes telemetry, Redis checkpoints, and vector logs.',
      posterBg: 'from-amber-900 via-orange-950 to-black'
    },
    {
      id: 'vid-5',
      title: 'Fine-Tuning & Quantized Model Inference Benchmark',
      filename: '48569-454825064_medium.mp4',
      url: '/assets/video/48569-454825064_medium.mp4',
      duration: '0:25',
      category: 'Deep Learning',
      description: 'Measuring token generation throughput, GPU VRAM allocation, and perplexity across 4-bit AWQ vs LoRA fine-tuned checkpoints.',
      posterBg: 'from-cyan-900 via-sky-950 to-black'
    }
  ],

  galleryMedia: [
    {
      id: 'arch-rag',
      title: 'DocuRAG Dual-Stream Hybrid Pipeline',
      category: 'Architecture',
      caption: 'BM25 + Dense Sentence Transformers with FlashRank Re-ranking',
      badge: 'LLM Systems'
    },
    {
      id: 'arch-mcp',
      title: 'Agentic MLOps FastMCP Server Execution',
      category: 'Agent System',
      caption: 'Claude Desktop client invoking local automated training tools',
      badge: 'MCP Protocol'
    },
    {
      id: 'cert-oracle',
      title: 'Oracle Certified Associate Badge',
      category: 'Certifications',
      caption: 'Enterprise Agentic AI and Autonomous Agent Planning',
      badge: 'Oracle Verified'
    }
  ]
};
