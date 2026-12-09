import React, { useEffect, useState } from 'react';
import { Check, Mail, Send, SquarePen } from 'lucide-react';
import {
  StudioScreen,
  StudioTopBar,
  StudioHeadline,
  StudioCard,
  StudioButton,
  StudioIconButton,
  StudioChip
} from '../components/studio';
import { PORTFOLIO_DATA } from '../data/portfolio';
import { sendContactMessage } from '../../utils/contactRelay';

interface EmailItem {
  id: string;
  sender: string;
  senderEmail: string;
  subject: string;
  time: string;
  preview: string;
  body: string;
  unread?: boolean;
}

const EMAILS: EmailItem[] = [
  {
    id: 'mail-1',
    sender: 'Talent Team',
    senderEmail: 'talent@recruitingmail.com',
    subject: 'We liked your portfolio',
    time: '10:42',
    preview: 'Thanks for sharing the RAG work, we would like to talk about a role.',
    body: `Hi Abinash,\n\nWe went through your portfolio and the project write-ups. The retrieval work is the part we would like to talk about.\n\nCan you share a good time this week?\n\nBest,\nTalent Team`,
    unread: true
  },
  {
    id: 'mail-2',
    sender: 'Centurion University',
    senderEmail: 'academics@cutm.ac.in',
    subject: 'Academic record and merit status',
    time: 'Yesterday',
    preview: `Cumulative CGPA verified at ${PORTFOLIO_DATA.personal.cgpa} for B.Tech AI and ML.`,
    body: `Dear Abinash Swain,\n\nThis confirms your academic standing in the B.Tech Computer Science and Engineering (Artificial Intelligence and Machine Learning) cohort at Centurion University of Technology and Management, Bhubaneswar. Your current cumulative GPA is ${PORTFOLIO_DATA.personal.cgpa}.\n\nOffice of Academic Affairs`
  },
  {
    id: 'mail-3',
    sender: 'InternPe',
    senderEmail: 'team@internpe.in',
    subject: 'Weekly project review',
    time: 'Sep 10',
    preview: 'Four end-to-end ML projects reviewed and approved.',
    body: `Hi Abinash,\n\nYour four end-to-end machine learning projects have been reviewed and approved. Preprocessing, EDA and feature engineering all look right. Keep the used-car regression and the breast cancer classification ready for the next review.\n\nInternPe Team`
  }
];

export const MailApp: React.FC = () => {
  const [selected, setSelected] = useState<EmailItem | null>(null);
  const [composing, setComposing] = useState(false);
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [mailtoFallback, setMailtoFallback] = useState(false);
  const [body, setBody] = useState('');
  const [subject, setSubject] = useState('');
  const [fromName, setFromName] = useState('');
  const [fromEmail, setFromEmail] = useState(() => {
    try {
      return window.localStorage.getItem('portfolio-compose-email') || '';
    } catch {
      return '';
    }
  });

  useEffect(() => {
    const onEdgeBack = (event: Event) => {
      if (composing) {
        event.preventDefault();
        reset();
        return;
      }
      if (!selected) return;
      event.preventDefault();
      setSelected(null);
    };
    window.addEventListener('ios:edge-back', onEdgeBack);
    return () => window.removeEventListener('ios:edge-back', onEdgeBack);
  }, [composing, selected]);

  const reset = () => {
    setComposing(false);
    setSent(false);
    setError('');
    setMailtoFallback(false);
    setSubject('');
    setBody('');
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (sending) return;
    setError('');
    setMailtoFallback(false);
    if (fromName.trim().length < 2) return setError('Add your name.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fromEmail.trim())) return setError('Add your own email so a reply can reach you.');
    if (subject.trim().length < 3) return setError('Add a subject.');
    if (body.trim().length < 10) return setError('Write at least 10 characters.');

    setSending(true);
    try {
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 12000);
      const result = await sendContactMessage(
        { name: fromName.trim(), email: fromEmail.trim(), subject: subject.trim(), message: body.trim() },
        controller.signal
      );
      window.clearTimeout(timer);
      if (!result.ok) {
        setError(result.error || 'The mail service is unavailable right now.');
        setMailtoFallback(true);
        return;
      }
      try {
        window.localStorage.setItem('portfolio-compose-email', fromEmail.trim());
      } catch {
        /* Private browsing can refuse storage. */
      }
      setSent(true);
      window.setTimeout(() => {
        reset();
        setFromName('');
      }, 2400);
    } catch (err) {
      setError(
        err instanceof DOMException && err.name === 'AbortError'
          ? 'The request took too long. Try again.'
          : err instanceof Error
            ? err.message
            : 'Message could not be sent.'
      );
      setMailtoFallback(true);
    } finally {
      setSending(false);
    }
  };

  if (composing) {
    return (
      <StudioScreen>
        <StudioTopBar onBack={reset} backLabel="Inbox" />
        <StudioHeadline title="New message" caption={`To ${PORTFOLIO_DATA.personal.name}`} />

        {sent ? (
          <StudioCard className="flex flex-col items-center gap-2">
            <span className="st-row__lead" style={{ width: 44, height: 44, borderRadius: 999 }}>
              <Check size={20} strokeWidth={2.2} />
            </span>
            <span className="st-heading">Message sent</span>
            <p className="st-caption" style={{ textAlign: 'center' }}>
              Replies reach you at {fromEmail || 'your address'}.
            </p>
          </StudioCard>
        ) : (
          <form onSubmit={submit} className="flex flex-col gap-2.5">
            <input
              className="st-input"
              placeholder="Your name"
              value={fromName}
              maxLength={80}
              onChange={(event) => setFromName(event.target.value)}
              aria-label="Your name"
            />
            <input
              className="st-input"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="Your email"
              value={fromEmail}
              maxLength={254}
              onChange={(event) => setFromEmail(event.target.value)}
              aria-label="Your email"
            />
            <input
              className="st-input"
              placeholder="Subject"
              value={subject}
              maxLength={120}
              onChange={(event) => setSubject(event.target.value)}
              aria-label="Subject"
            />
            <textarea
              className="st-input"
              rows={7}
              maxLength={2000}
              placeholder="Write the message"
              value={body}
              onChange={(event) => setBody(event.target.value)}
              aria-label="Message"
              style={{ resize: 'none' }}
            />

            {error ? (
              <StudioCard className="flex flex-col gap-2" style={{ borderColor: 'var(--st-line-strong)' }}>
                <span className="st-row__title" style={{ whiteSpace: 'normal' }}>{error}</span>
                {mailtoFallback ? (
                  <a
                    href={`mailto:${PORTFOLIO_DATA.personal.email}?subject=${encodeURIComponent(subject.trim())}&body=${encodeURIComponent(
                      `Name: ${fromName.trim()}\n\n${body.trim()}\n\nReply email: ${fromEmail.trim()}`
                    )}`}
                    className="st-link"
                  >
                    Open it in your own mail app instead
                  </a>
                ) : null}
              </StudioCard>
            ) : null}

            <StudioButton variant="solid" full icon={<Send size={16} strokeWidth={1.9} />}>
              {sending ? 'Sending' : 'Send'}
            </StudioButton>
          </form>
        )}
      </StudioScreen>
    );
  }

  if (selected) {
    return (
      <StudioScreen>
        <StudioTopBar onBack={() => setSelected(null)} backLabel="Inbox" />
        <StudioHeadline title={selected.subject} caption={`${selected.sender} · ${selected.time}`} />

        <StudioCard>
          <p className="st-body" style={{ whiteSpace: 'pre-wrap' }}>
            {selected.body}
          </p>
        </StudioCard>

        <StudioButton
          full
          icon={<Send size={16} strokeWidth={1.8} />}
          onClick={() => {
            setSubject(`Re: ${selected.subject}`);
            setBody('');
            setSelected(null);
            setComposing(true);
          }}
        >
          Reply to this thread
        </StudioButton>
      </StudioScreen>
    );
  }

  return (
    <StudioScreen>
      <StudioTopBar
        actions={
          <StudioIconButton label="Compose a message" onClick={() => setComposing(true)}>
            <SquarePen size={16} strokeWidth={1.8} />
          </StudioIconButton>
        }
      />

      <StudioHeadline title="Inbox" caption="Messages a recruiter would see, plus a direct line to Abinash." />

      <StudioCard padded={false}>
        {EMAILS.map((email) => (
          <div
            key={email.id}
            className="st-row st-row--tap"
            role="button"
            tabIndex={0}
            onClick={() => setSelected(email)}
            style={{ alignItems: 'flex-start', gap: 10 }}
          >
            <span
              aria-hidden="true"
              style={{
                width: 8,
                height: 8,
                borderRadius: 999,
                marginTop: 7,
                flex: '0 0 auto',
                background: email.unread ? 'var(--st-ink)' : 'transparent'
              }}
            />
            <span className="st-row__body">
              <span style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                <span className="st-row__title" style={{ flex: 1 }}>{email.sender}</span>
                <span className="st-row__caption" style={{ flex: '0 0 auto' }}>{email.time}</span>
              </span>
              <span className="st-row__title" style={{ fontWeight: 500 }}>{email.subject}</span>
              <span className="st-row__caption">{email.preview}</span>
            </span>
          </div>
        ))}
      </StudioCard>

      <StudioCard className="flex items-center gap-3">
        <span className="st-row__lead">
          <Mail size={17} strokeWidth={1.8} />
        </span>
        <div className="flex flex-1 flex-col gap-0.5">
          <span className="st-row__title">Direct</span>
          <span className="st-row__caption">{PORTFOLIO_DATA.personal.email}</span>
        </div>
        <StudioChip onClick={() => setComposing(true)} active>
          Write
        </StudioChip>
      </StudioCard>
    </StudioScreen>
  );
};
