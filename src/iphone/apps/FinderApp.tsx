import React, { useEffect, useState } from 'react';
import { FileText, Folder, X } from 'lucide-react';
import {
  StudioScreen,
  StudioTopBar,
  StudioHeadline,
  StudioCard,
  StudioChip,
  StudioButton,
  StudioStatStrip
} from '../components/studio';
import { PORTFOLIO_DATA } from '../data/portfolio';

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
      category: 'PDF',
      content: `Candidate resume for Abinash Swain.\nTarget: AI/ML developer, RAG and document systems.\nCGPA: ${PORTFOLIO_DATA.personal.cgpa}, Centurion University.`
    },
    {
      id: 'f2',
      name: 'recruiter_candidate_brief.md',
      size: '28 KB',
      date: 'Sep 14, 2026',
      category: 'Markdown',
      content: 'Candidate brief outlining RAG production metrics, the MCP tool layer, and availability from 2028.'
    }
  ],
  Projects: [
    {
      id: 'f3',
      name: 'doculens_rag_pipeline.py',
      size: '34 KB',
      date: 'Aug 28, 2026',
      category: 'Python',
      content:
        'Local RAG pipeline: PyMuPDF text plus Tesseract OCR extraction, nomic-embed-text embeddings into a FAISS index, qwen2.5:3b via Ollama answering only from retrieved chunks with page citations.'
    },
    {
      id: 'f4',
      name: 'fastmcp_server.py',
      size: '19 KB',
      date: 'Aug 14, 2026',
      category: 'Python',
      content:
        'FastMCP tool registry exposing dataset profiling, Scikit-learn model fitting and ChromaDB vector search to Claude Desktop.'
    }
  ],
  Certificates: [
    {
      id: 'f5',
      name: 'Oracle_Agentic_AI_Foundations_Associate.pdf',
      size: '1.2 MB',
      date: 'Aug 17, 2026',
      category: 'PDF',
      content: 'Oracle Agentic AI Foundations Associate, issued to Abinash Swain, credential 1Z0-1135-25.'
    },
    {
      id: 'f6',
      name: 'Deloitte_Data_Analytics_Simulation.pdf',
      size: '880 KB',
      date: 'Aug 14, 2026',
      category: 'PDF',
      content: 'Deloitte data analytics job simulation credential issued to Abinash Swain.'
    },
    {
      id: 'f7',
      name: 'Anthropic_Claude_Certification.pdf',
      size: '1.1 MB',
      date: '2026',
      category: 'PDF',
      content: 'Anthropic Claude certification programme covering the Claude platform, Bedrock, Vertex AI and AI fluency.'
    },
    {
      id: 'f8',
      name: 'InternPe_Internship_Completion.pdf',
      size: '392 KB',
      date: 'Sep 06, 2026',
      category: 'PDF',
      content:
        'InternPe internship certificate, data analyst intern, Bhubaneswar. End-to-end machine learning projects in Python.'
    }
  ]
};

export const FinderApp: React.FC = () => {
  const [folder, setFolder] = useState('Documents');
  const [preview, setPreview] = useState<FileItem | null>(null);

  useEffect(() => {
    const onEdgeBack = (event: Event) => {
      if (!preview) return;
      event.preventDefault();
      setPreview(null);
    };
    window.addEventListener('ios:edge-back', onEdgeBack);
    return () => window.removeEventListener('ios:edge-back', onEdgeBack);
  }, [preview]);

  if (preview) {
    return (
      <StudioScreen>
        <StudioTopBar
          onBack={() => setPreview(null)}
          backLabel={folder}
          actions={
            <button type="button" onClick={() => setPreview(null)} aria-label="Close preview" className="st-iconbtn">
              <X size={16} strokeWidth={2} />
            </button>
          }
        />
        <StudioHeadline title={preview.name} caption={`${preview.category} · ${preview.size} · ${preview.date}`} />
        <StudioCard>
          <p className="st-body" style={{ whiteSpace: 'pre-wrap' }}>
            {preview.content}
          </p>
        </StudioCard>
        <StudioButton full onClick={() => setPreview(null)}>
          Back to {folder}
        </StudioButton>
      </StudioScreen>
    );
  }

  const files = FILES[folder];

  return (
    <StudioScreen>
      <StudioTopBar />

      <StudioHeadline title="Files" caption="The documents a recruiter usually asks for, in one place." />

      <StudioStatStrip
        stats={[
          { value: String(Object.values(FILES).flat().length), label: 'Files' },
          { value: String(Object.keys(FILES).length), label: 'Folders' },
          { value: '2.4 MB', label: 'Total' }
        ]}
      />

      <div className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1" style={{ scrollbarWidth: 'none' }}>
        {Object.keys(FILES).map((name) => (
          <StudioChip
            key={name}
            active={name === folder}
            icon={<Folder size={12} strokeWidth={2} />}
            onClick={() => setFolder(name)}
          >
            {name}
          </StudioChip>
        ))}
      </div>

      <StudioCard padded={false}>
        {files.map((file) => (
          <div
            key={file.id}
            className="st-row st-row--tap"
            role="button"
            tabIndex={0}
            onClick={() => setPreview(file)}
          >
            <span className="st-row__lead">
              <FileText size={17} strokeWidth={1.8} />
            </span>
            <span className="st-row__body">
              <span className="st-row__title">{file.name}</span>
              <span className="st-row__caption">
                {file.category} · {file.size} · {file.date}
              </span>
            </span>
          </div>
        ))}
      </StudioCard>
    </StudioScreen>
  );
};
