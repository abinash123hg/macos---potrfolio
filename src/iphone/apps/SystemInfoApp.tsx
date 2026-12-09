import React from 'react';
import { Smartphone } from 'lucide-react';
import {
  StudioScreen,
  StudioTopBar,
  StudioHeadline,
  StudioSection,
  StudioCard,
  StudioStatStrip,
  StudioButton
} from '../components/studio';
import { PORTFOLIO_DATA } from '../data/portfolio';
import { useOSStore } from '../store/useOSStore';

export const SystemInfoApp: React.FC = () => {
  const { openApp } = useOSStore();

  const specs = [
    { label: 'Name', value: PORTFOLIO_DATA.personal.name },
    { label: 'Model', value: 'iPhone 15 Pro Max, portfolio edition' },
    { label: 'Software', value: 'Portfolio OS 18.4.1' },
    { label: 'Candidate', value: PORTFOLIO_DATA.personal.name },
    { label: 'Specialisation', value: 'AI/ML and RAG systems' },
    { label: 'University', value: 'Centurion University (CUTM)' },
    { label: 'Verified CGPA', value: PORTFOLIO_DATA.personal.cgpa },
    { label: 'Availability', value: 'Full-time from 2028' }
  ];

  const storage = [
    { label: 'RAG models', value: 18 },
    { label: 'Datasets', value: 12 },
    { label: 'MCP tools', value: 8 },
    { label: 'Credentials', value: 4 }
  ];

  return (
    <StudioScreen>
      <StudioTopBar />

      <StudioHeadline title="iPhone 15" caption="Device detail, kept in the same language as the rest of the OS." />

      <StudioStatStrip
        stats={[
          { value: '18.4', label: 'OS version' },
          { value: '42 GB', label: 'Used' },
          { value: '128 GB', label: 'Capacity' }
        ]}
      />

      <StudioCard className="flex items-center gap-3">
        <span className="st-row__lead" style={{ width: 48, height: 48, borderRadius: 15 }}>
          <Smartphone size={22} strokeWidth={1.7} />
        </span>
        <div className="flex flex-1 flex-col gap-0.5">
          <span className="st-row__title">Abinash Swain, AI/ML edition</span>
          <span className="st-row__caption">Bhubaneswar, Odisha</span>
        </div>
      </StudioCard>

      <StudioSection title="Specification">
        <StudioCard padded={false}>
          {specs.map((spec) => (
            <div key={spec.label} className="st-row">
              <span className="st-row__body">
                <span className="st-row__title" style={{ fontWeight: 500 }}>{spec.label}</span>
              </span>
              <span className="st-row__caption" style={{ textAlign: 'right', maxWidth: 190, whiteSpace: 'normal' }}>
                {spec.value}
              </span>
            </div>
          ))}
        </StudioCard>
      </StudioSection>

      <StudioSection title="Storage">
        <StudioCard className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between">
            <span className="st-caption">42 GB of 128 GB used</span>
            <span className="st-caption">{Math.round((42 / 128) * 100)}%</span>
          </div>
          <div style={{ display: 'flex', height: 8, borderRadius: 999, overflow: 'hidden', background: 'var(--st-surface-2)' }}>
            {storage.map((entry, index) => (
              <span
                key={entry.label}
                title={entry.label}
                style={{
                  width: `${entry.value}%`,
                  background: 'var(--st-ink)',
                  opacity: 1 - index * 0.22
                }}
              />
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {storage.map((entry) => (
              <span key={entry.label} className="st-caption">
                {entry.label} · {entry.value}%
              </span>
            ))}
          </div>
        </StudioCard>
      </StudioSection>

      <StudioButton full onClick={() => openApp('settings')}>
        Open Settings
      </StudioButton>
    </StudioScreen>
  );
};
