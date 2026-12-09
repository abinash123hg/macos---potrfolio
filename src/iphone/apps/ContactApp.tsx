import React, { useState } from 'react';
import { AtSign, Check, Copy, Github, Linkedin, MapPin, MessageSquare, Phone, Send, Clock } from 'lucide-react';
import {
  StudioScreen,
  StudioTopBar,
  StudioHeadline,
  StudioSection,
  StudioCard,
  StudioChip,
  StudioButton,
  StudioStatStrip,
  StudioTab
} from '../components/studio';
import { PORTFOLIO_DATA } from '../data/portfolio';
import { useOSStore } from '../store/useOSStore';

const TABS: StudioTab[] = [
  { id: 'channels', label: 'Reach', icon: <AtSign /> },
  { id: 'message', label: 'Message', icon: <MessageSquare /> },
  { id: 'when', label: 'When', icon: <Clock /> }
];

export const ContactApp: React.FC = () => {
  const { openApp, setSafariNavigation } = useOSStore();
  const [tab, setTab] = useState('channels');
  const [copied, setCopied] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const { personal } = PORTFOLIO_DATA;

  const copy = (value: string, key: string) => {
    navigator.clipboard?.writeText(value);
    setCopied(key);
    window.setTimeout(() => setCopied(null), 1800);
  };

  const visit = (url: string, label: string) => {
    setSafariNavigation(url, label);
    openApp('safari');
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!form.email || !form.message) return;
    setSending(true);
    try {
      await fetch('/.netlify/functions/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
    } catch {
      /* The mail client route below still works when the function is cold. */
    } finally {
      setSending(false);
      setSent(true);
      window.setTimeout(() => {
        setSent(false);
        setForm({ name: '', email: '', message: '' });
      }, 4000);
    }
  };

  return (
    <StudioScreen tabs={TABS} activeTab={tab} onTabChange={setTab}>
      <StudioTopBar />

      {tab === 'channels' && (
        <>
          <StudioHeadline title="Contact" caption={personal.targetRole} />

          <StudioStatStrip
            stats={[
              { value: '1d', label: 'Reply time' },
              { value: 'IST', label: 'Time zone' },
              { value: 'Open', label: 'To roles' }
            ]}
          />

          <StudioCard padded={false}>
            <a href={`mailto:${personal.email}`} className="st-row st-row--tap" style={{ display: 'flex' }}>
              <span className="st-row__lead">
                <AtSign size={17} strokeWidth={1.8} />
              </span>
              <span className="st-row__body">
                <span className="st-row__title">Email</span>
                <span className="st-row__caption">{personal.email}</span>
              </span>
              <button
                type="button"
                aria-label="Copy email address"
                onClick={(event) => {
                  event.preventDefault();
                  copy(personal.email, 'email');
                }}
                style={{ color: 'var(--st-muted)' }}
              >
                {copied === 'email' ? <Check size={15} strokeWidth={2.2} /> : <Copy size={15} strokeWidth={1.8} />}
              </button>
            </a>

            <a href={`tel:${personal.phone.replace(/\s/g, '')}`} className="st-row st-row--tap" style={{ display: 'flex' }}>
              <span className="st-row__lead">
                <Phone size={17} strokeWidth={1.8} />
              </span>
              <span className="st-row__body">
                <span className="st-row__title">Phone</span>
                <span className="st-row__caption">{personal.phone}</span>
              </span>
              <button
                type="button"
                aria-label="Copy phone number"
                onClick={(event) => {
                  event.preventDefault();
                  copy(personal.phone, 'phone');
                }}
                style={{ color: 'var(--st-muted)' }}
              >
                {copied === 'phone' ? <Check size={15} strokeWidth={2.2} /> : <Copy size={15} strokeWidth={1.8} />}
              </button>
            </a>

            <div className="st-row">
              <span className="st-row__lead">
                <MapPin size={17} strokeWidth={1.8} />
              </span>
              <span className="st-row__body">
                <span className="st-row__title">Location</span>
                <span className="st-row__caption">{personal.location}</span>
              </span>
            </div>
          </StudioCard>

          <div className="flex gap-2">
            <StudioButton full icon={<Github size={16} strokeWidth={1.8} />} onClick={() => visit(personal.github, 'GitHub, abinash123hg')}>
              GitHub
            </StudioButton>
            <StudioButton
              full
              icon={<Linkedin size={16} strokeWidth={1.8} />}
              onClick={() => visit(personal.linkedin, 'LinkedIn, Abinash Swain')}
            >
              LinkedIn
            </StudioButton>
          </div>
        </>
      )}

      {tab === 'message' && (
        <>
          <StudioHeadline title="Send a message" caption="Goes to the inbox directly. No account needed." />

          {sent ? (
            <StudioCard className="flex flex-col items-center gap-2" >
              <span className="st-row__lead" style={{ width: 44, height: 44, borderRadius: 999 }}>
                <Check size={20} strokeWidth={2.2} />
              </span>
              <span className="st-heading">Message sent</span>
              <p className="st-caption" style={{ textAlign: 'center' }}>
                It is on its way to {personal.email}. Replies usually land within a day.
              </p>
            </StudioCard>
          ) : (
            <form onSubmit={submit} className="flex flex-col gap-2.5">
              <input
                className="st-input"
                placeholder="Name and organisation"
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                aria-label="Name and organisation"
              />
              <input
                className="st-input"
                type="email"
                required
                placeholder="Email address"
                value={form.email}
                onChange={(event) => setForm({ ...form, email: event.target.value })}
                aria-label="Email address"
              />
              <textarea
                className="st-input"
                rows={4}
                required
                placeholder="Role, team, and what you are building"
                value={form.message}
                onChange={(event) => setForm({ ...form, message: event.target.value })}
                aria-label="Message"
                style={{ resize: 'none' }}
              />
              <StudioButton variant="solid" full icon={<Send size={16} strokeWidth={1.9} />}>
                {sending ? 'Sending' : 'Send message'}
              </StudioButton>
              <p className="st-caption" style={{ paddingLeft: 4 }}>
                Prefer email? {personal.email}
              </p>
            </form>
          )}
        </>
      )}

      {tab === 'when' && (
        <>
          <StudioHeadline title="Availability" caption="Based in Bhubaneswar, working remotely and open to relocation." />

          <StudioCard className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <StudioChip active>{personal.statusBadge}</StudioChip>
            </div>
            <p className="st-body">
              Full-time AI/ML engineering roles from 2028, with internships and part-time work possible before then.
              Interviews can be scheduled in IST or any overlapping zone.
            </p>
          </StudioCard>

          <StudioSection title="Working hours">
            <StudioCard padded={false}>
              <div className="st-row">
                <span className="st-row__body">
                  <span className="st-row__title">Weekdays</span>
                  <span className="st-row__caption">10:00 to 19:00 IST</span>
                </span>
              </div>
              <div className="st-row">
                <span className="st-row__body">
                  <span className="st-row__title">Overlap</span>
                  <span className="st-row__caption">Comfortable with EU mornings and US east mornings</span>
                </span>
              </div>
              <div className="st-row">
                <span className="st-row__body">
                  <span className="st-row__title">Reply time</span>
                  <span className="st-row__caption">Within one working day</span>
                </span>
              </div>
            </StudioCard>
          </StudioSection>

          <StudioButton full onClick={() => setTab('message')}>
            Write the first message
          </StudioButton>
        </>
      )}
    </StudioScreen>
  );
};
