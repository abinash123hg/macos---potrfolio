import React, { useState } from 'react';
import { Folder, FileText, Award, Boxes, ChevronRight, Download, Eye, X } from 'lucide-react';
import { AppHeader } from '../components/ui/AppHeader';
import { PORTFOLIO_DATA } from '../data/portfolio';
import { useOSStore } from '../store/useOSStore';

interface FileItem {
  id: string;
  name: string;
  size: string;
  date: string;
  category: string;
  content: string;
}

const FILES: Record<string, FileItem[]> = {
  Documents: [
    {
      id: 'f1',
      name: PORTFOLIO_DATA.personal.resumeFileName,
      size: '25 KB',
      date: 'Nov 08, 2026',
      category: 'PDF Document',
      content: `Official Candidate Resume for Abinash Swain.\nTarget: AI/ML Developer — RAG, Document AI & Predictive Systems.\nCGPA: ${PORTFOLIO_DATA.personal.cgpa} (Centurion University).`
    },
    {
      id: 'f2',
      name: 'recruiter_candidate_brief.md',
      size: '28 KB',
      date: 'Sep 14, 2026',
      category: 'Markdown Document',
      content: `Executive candidate brief outlining RAG production metrics, FastMCP architecture, and 2027 employment availability.`
    }
  ],
  Projects: [
    {
      id: 'f3',
      name: 'doculens_rag_pipeline.py',
      size: '34 KB',
      date: 'Aug 28, 2026',
      category: 'Python Source',
      content: `Local RAG pipeline: PyMuPDF text + Tesseract OCR extraction, nomic-embed-text embeddings into a FAISS index, qwen2.5:3b via Ollama answering only from retrieved chunks with page citations.`
    },
    {
      id: 'f4',
      name: 'fastmcp_server.py',
      size: '19 KB',
      date: 'Aug 14, 2026',
      category: 'Python Source',
      content: `FastMCP tool registry exposing automated dataset profiling, Scikit-learn model fitting, and ChromaDB vector search to Claude Desktop.`
    }
  ],
  Certificates: [
    {
      id: 'f5',
      name: 'Oracle_Agentic_AI_Foundations_Associate.pdf',
      size: '1.2 MB',
      date: 'Aug 17, 2026',
      category: 'Credential File',
      content: `Oracle Agentic AI Certified Foundations Associate — Certificate of Recognition issued to Abinash Swain, credential 103519150AAI26OFA.`
    },
    {
      id: 'f6',
      name: 'Tata_GenAI_Data_Analytics_Simulation.pdf',
      size: '940 KB',
      date: 'Aug 12, 2026',
      category: 'Credential File',
      content: `GenAI Powered Data Analytics Job Simulation credential issued by Tata / Forage to Abinash Swain.`
    },
    {
      id: 'f7',
      name: 'Deloitte_Data_Analytics_Simulation.pdf',
      size: '880 KB',
      date: 'Aug 14, 2026',
      category: 'Credential File',
      content: `Deloitte Data Analytics Job Simulation credential issued to Abinash Swain.`
    },
    {
      id: 'f8',
      name: 'Anthropic_Claude_Certification.pdf',
      size: '1.1 MB',
      date: '2026',
      category: 'Credential File',
      content: `Anthropic Claude Certification Program — Claude Platform, Amazon Bedrock, Google Vertex AI, AI Fluency.`
    },
    {
      id: 'f9',
      name: 'Adobe_AI_Essentials_For_Marketers.pdf',
      size: '610 KB',
      date: 'Sep 01, 2026',
      category: 'Credential File',
      content: `Adobe Certificate of Completion — "AI essentials for marketers: mindset, use cases and workflows", issued 1 September 2026.`
    },
    {
      id: 'f10',
      name: 'InternPe_Internship_Completion.pdf',
      size: '392 KB',
      date: 'Sep 06, 2026',
      category: 'Credential File',
      content: `InternPe internship certificate — Data Analyst Intern, Bhubaneswar, Odisha, August 2026 to present. End-to-end machine learning projects in Python (Pandas, NumPy, Scikit-learn, Matplotlib, Seaborn).`
    }
  ]
};

export const FinderApp: React.FC = () => {
  const { theme } = useOSStore();
  const [activeFolder, setActiveFolder] = useState<string>('Documents');
  const [previewFile, setPreviewFile] = useState<FileItem | null>(null);
  const isDark = theme === 'dark';

  React.useEffect(() => {
    const onEdgeBack = (event: Event) => {
      if (!previewFile) return;
      event.preventDefault();
      setPreviewFile(null);
    };
    window.addEventListener('ios:edge-back', onEdgeBack);
    return () => window.removeEventListener('ios:edge-back', onEdgeBack);
  }, [previewFile]);

  return (
    <div className="flex-1 min-h-0 w-full flex flex-col justify-between overflow-hidden pb-16">
      <AppHeader title="Files" subtitle="iCloud Drive & Local Storage" />

      {/* Folder Tab Selector */}
      <div className={`p-3 border-b flex items-center gap-1.5 overflow-x-auto no-scrollbar ${
        isDark ? 'bg-zinc-900/80 border-white/10' : 'bg-zinc-100 border-zinc-200'
      }`}>
        {Object.keys(FILES).map((folder) => (
          <button
            key={folder}
            onClick={() => setActiveFolder(folder)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold shrink-0 flex items-center gap-1.5 transition-all cursor-pointer ${
              activeFolder === folder
                ? 'bg-blue-600 text-white shadow-md'
                : isDark
                ? 'bg-zinc-800 text-zinc-400 hover:text-white'
                : 'bg-white text-zinc-600 hover:text-zinc-900 border border-zinc-200'
            }`}
          >
            <Folder className="w-3.5 h-3.5" />
            <span>{folder}</span>
          </button>
        ))}
      </div>

      {/* File List in Current Folder */}
      <div className="flex-1 p-4 overflow-y-auto no-scrollbar space-y-2.5">
        {FILES[activeFolder].map((file) => (
          <div
            key={file.id}
            onClick={() => setPreviewFile(file)}
            className={`p-3.5 rounded-2xl border shadow-sm flex items-center justify-between cursor-pointer hover:border-blue-500/40 transition-all ${
              isDark ? 'bg-zinc-900/70 border-white/10 text-white' : 'bg-white border-zinc-200 text-zinc-900'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h4 className={`text-xs font-bold truncate ${isDark ? 'text-white' : 'text-zinc-900'}`}>{file.name}</h4>
                <div className="flex items-center gap-2 text-[10px] text-zinc-400 mt-0.5">
                  <span>{file.category}</span>
                  <span>•</span>
                  <span>{file.size}</span>
                  <span>•</span>
                  <span>{file.date}</span>
                </div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-zinc-500 shrink-0" />
          </div>
        ))}
      </div>

      {/* Quick Look Preview Modal */}
      {previewFile && (
        <div className="absolute inset-0 z-50 bg-black/85 backdrop-blur-md flex flex-col justify-between p-4 text-white">
          <div className="flex items-center justify-between py-2">
            <span className="text-xs font-semibold text-zinc-400 truncate max-w-[240px]">
              {previewFile.name}
            </span>
            <button
              onClick={() => setPreviewFile(null)}
              className="w-8 h-8 rounded-full bg-zinc-800 text-white flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="my-auto p-5 rounded-3xl bg-zinc-900 border border-white/10 shadow-2xl space-y-3">
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-400" />
                <span className="text-xs font-bold">{previewFile.name}</span>
              </div>
              <span className="text-[10px] text-zinc-400 font-mono">{previewFile.size}</span>
            </div>
            <p className="text-xs text-zinc-300 whitespace-pre-wrap leading-relaxed font-mono bg-black/40 p-3 rounded-xl">
              {previewFile.content}
            </p>
          </div>

          <button
            onClick={() => setPreviewFile(null)}
            className="w-full py-2.5 rounded-2xl bg-blue-600 text-xs font-bold text-white shadow-lg"
          >
            Close Preview
          </button>
        </div>
      )}
    </div>
  );
};
