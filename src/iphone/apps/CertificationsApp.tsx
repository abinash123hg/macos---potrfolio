import React, { useEffect, useState } from 'react';
import { Award, Copy, ExternalLink, FileCheck, ShieldCheck, X } from 'lucide-react';
import {
  StudioScreen,
  StudioTopBar,
  StudioHeadline,
  StudioSection,
  StudioCard,
  StudioChip,
  StudioStatStrip,
  StudioRow,
  StudioButton,
  StudioEmpty,
  StudioTab
} from '../components/studio';
import { PORTFOLIO_DATA } from '../data/portfolio';
import { Certification } from '../types';
import { useOSStore } from '../store/useOSStore';
import { resolveMediaAvif, resolveMediaUrl } from '../utils/mediaResolver';

const TABS: StudioTab[] = [
  { id: 'all', label: 'All', icon: <Award /> },
  { id: 'issuers', label: 'Issuers', icon: <ShieldCheck /> },
  { id: 'scan', label: 'Scan', icon: <FileCheck /> }
];

export const CertificationsApp: React.FC = () => {
  const { selectedCertId, selectCert, showToast, openSafari } = useOSStore();
  const [tab, setTab] = useState('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const certs: Certification[] = PORTFOLIO_DATA.certifications;
  const active = certs.find((cert) => cert.id === selectedCertId) ?? certs[0];
  const issuers = Array.from(new Set(certs.map((cert) => cert.issuer)));

  useEffect(() => {
    const onEdgeBack = (event: Event) => {
      if (tab === 'all') return;
      event.preventDefault();
      setTab('all');
    };
    window.addEventListener('ios:edge-back', onEdgeBack);
    return () => window.removeEventListener('ios:edge-back', onEdgeBack);
  }, [tab]);

  const openScan = (id: string) => {
    selectCert(id);
    setTab('scan');
  };

  const copyId = (id: string) => {
    navigator.clipboard?.writeText(id);
    setCopiedId(id);
    showToast({ id: `copy-${id}`, title: 'Credential ID copied', subtitle: id });
    window.setTimeout(() => setCopiedId(null), 2000);
  };

  const verify = (cert: Certification) => {
    if (cert.verificationUrl) {
      openSafari(cert.verificationUrl, `${cert.issuer}, verification`);
      return;
    }
    showToast({ id: `verify-${cert.id}`, title: 'Issued credential', subtitle: `Issued by ${cert.issuer}` });
  };

  return (
    <StudioScreen tabs={TABS} activeTab={tab} onTabChange={setTab}>
      <StudioTopBar onBack={tab === 'all' ? undefined : () => setTab('all')} backLabel={tab === 'all' ? 'Home' : 'Certifications'} />

      {tab === 'all' && (
        <>
          <StudioHeadline title="Certifications" caption={`${certs.length} credentials from Anthropic, Oracle, Databricks, Adobe and others.`} />

          <StudioStatStrip
            stats={[
              { value: String(certs.length), label: 'Credentials' },
              { value: String(issuers.length), label: 'Issuers' },
              { value: '2026', label: 'Most recent' }
            ]}
          />

          <div className="flex flex-col gap-3">
            {certs.map((cert) => (
              <StudioCard key={cert.id} onClick={() => openScan(cert.id)} className="flex flex-col gap-2.5">
                {cert.imageSrc ? (
                  <div className="st-thumb" style={{ aspectRatio: '16 / 9' }}>
                    <picture>
                      <source srcSet={resolveMediaAvif(cert.imageSrc, 'certifications')} type="image/avif" />
                      <img
                        src={resolveMediaUrl(cert.imageSrc, 'certifications')}
                        alt={`${cert.title} certificate`}
                        className="h-full w-full object-cover object-top"
                        loading="lazy"
                      />
                    </picture>
                  </div>
                ) : null}

                <div className="flex items-center justify-between gap-2">
                  <StudioChip>{cert.badgeLabel}</StudioChip>
                  <span className="st-caption">{cert.date}</span>
                </div>

                <h3 className="st-heading" style={{ lineHeight: 1.3 }}>
                  {cert.title}
                </h3>
                <p className="st-caption">{cert.issuer}</p>

                <div className="flex flex-wrap gap-1.5">
                  {cert.skills.slice(0, 3).map((skill) => (
                    <StudioChip key={skill}>{skill}</StudioChip>
                  ))}
                </div>
              </StudioCard>
            ))}
          </div>
        </>
      )}

      {tab === 'issuers' && (
        <>
          <StudioHeadline title="By issuer" caption="Every credential is traceable to the body that issued it." />

          {issuers.map((issuer) => {
            const group = certs.filter((cert) => cert.issuer === issuer);
            return (
              <StudioSection key={issuer} title={issuer}>
                <StudioCard padded={false}>
                  {group.map((cert) => (
                    <StudioRow
                      key={cert.id}
                      title={cert.title}
                      caption={cert.date}
                      chevron
                      onClick={() => openScan(cert.id)}
                    />
                  ))}
                </StudioCard>
              </StudioSection>
            );
          })}
        </>
      )}

      {tab === 'scan' && (
        <>
          <StudioHeadline
            title={active ? active.title : 'Scan'}
            caption={active ? `${active.issuer} · ${active.date}` : 'No credential selected'}
          />

          {!active && <StudioEmpty title="Nothing selected" caption="Pick a credential from the All tab." />}

          {active && (
            <>
              {active.imageSrc ? (
                <div className="st-thumb" style={{ aspectRatio: '3 / 4' }}>
                  <picture>
                    <source srcSet={resolveMediaAvif(active.imageSrc, 'certifications')} type="image/avif" />
                    <img
                      src={resolveMediaUrl(active.imageSrc, 'certifications')}
                      alt={`${active.title} document scan`}
                      className="h-full w-full object-contain"
                      style={{ background: 'var(--st-surface-2)' }}
                    />
                  </picture>
                </div>
              ) : (
                <StudioCard className="flex items-center justify-center" >
                  <Award size={34} strokeWidth={1.4} style={{ color: 'var(--st-muted)' }} />
                </StudioCard>
              )}

              <StudioSection title="Details">
                <StudioCard padded={false}>
                  <div className="st-row">
                    <span className="st-row__body">
                      <span className="st-row__title">Awarded to</span>
                      <span className="st-row__caption">{PORTFOLIO_DATA.personal.name}</span>
                    </span>
                  </div>
                  <div className="st-row">
                    <span className="st-row__body">
                      <span className="st-row__title">Issued by</span>
                      <span className="st-row__caption">{active.issuer}</span>
                    </span>
                  </div>
                  <div className="st-row">
                    <span className="st-row__body">
                      <span className="st-row__title">Date</span>
                      <span className="st-row__caption">{active.date}</span>
                    </span>
                  </div>
                  {active.credentialId ? (
                    <div
                      className="st-row st-row--tap"
                      role="button"
                      tabIndex={0}
                      onClick={() => copyId(active.credentialId!)}
                    >
                      <span className="st-row__body">
                        <span className="st-row__title">Credential ID</span>
                        <span className="st-row__caption">{copiedId === active.credentialId ? 'Copied' : active.credentialId}</span>
                      </span>
                      <Copy size={15} strokeWidth={1.9} style={{ color: 'var(--st-muted)' }} aria-hidden="true" />
                    </div>
                  ) : null}
                </StudioCard>
              </StudioSection>

              {active.description ? (
                <StudioCard>
                  <p className="st-body">{active.description}</p>
                </StudioCard>
              ) : null}

              {active.verificationUrl ? (
                <StudioButton
                  variant="solid"
                  full
                  icon={<ExternalLink size={16} strokeWidth={1.9} />}
                  onClick={() => verify(active)}
                >
                  Verify at {active.issuer}
                </StudioButton>
              ) : (
                <StudioButton full onClick={() => setTab('all')}>
                  Back to the list
                </StudioButton>
              )}
            </>
          )}
        </>
      )}
    </StudioScreen>
  );
};
