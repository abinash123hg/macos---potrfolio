import React, { useState } from 'react';
import { Mail, Send, ChevronRight, CheckCircle2, User, Star, ArrowLeft } from 'lucide-react';
import { AppHeader } from '../components/ui/AppHeader';
import { PORTFOLIO_DATA } from '../data/portfolio';
import { useOSStore } from '../store/useOSStore';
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
    time: '10:42 AM',
    preview: 'Thanks for sharing your projects, we would love to connect...',
    body: `Hi Abinash,\n\nWe went through your portfolio and your project demos. We liked what we saw and would love to talk with you about future engineering roles.\n\nCan you reply with a good time this week?\n\nBest,\nTalent Team`
  },
  {
    id: 'mail-2',
    sender: 'Centurion University CUTM',
    senderEmail: 'academics@cutm.ac.in',
    subject: 'Academic Record & Merit Status Confirmation',
    time: 'Yesterday',
    preview: `Current cumulative CGPA verified at ${PORTFOLIO_DATA.personal.cgpa} for B.Tech AI & ML...`,
    body: `Dear Abinash Swain,\n\nThis confirms your academic standing in the B.Tech Computer Science & Engineering (Artificial Intelligence & Machine Learning) cohort at Centurion University of Technology and Management, Bhubaneswar. Your current cumulative GPA is ${PORTFOLIO_DATA.personal.cgpa}.\n\nOffice of Academic Affairs`
  },
  {
    id: 'mail-3',
    sender: 'InternPe',
    senderEmail: 'team@internpe.in',
    subject: 'Data Analyst internship, weekly project review',
    time: 'Sep 10',
    preview: 'Your four end-to-end ML projects have been reviewed and approved...',
    body: `Hi Abinash,\n\nYour four end-to-end machine learning projects have been reviewed and approved, preprocessing, EDA and feature engineering all look good. Keep the used-car price regression and the breast cancer classification write-ups ready for the next review.\n\nKeep it up.\n\nInternPe Team`
  }
];

export const MailApp: React.FC = () => {
  const { theme } = useOSStore();
  const [selectedEmail, setSelectedEmail] = useState<EmailItem | null>(null);
  const [isComposing, setIsComposing] = useState(false);
  const [composeMsg, setComposeMsg] = useState({ to: PORTFOLIO_DATA.personal.email, subject: '', body: '' });
  const [fromName, setFromName] = useState('');
  const [fromEmail, setFromEmail] = useState(() => {
    try {
      return window.localStorage.getItem('portfolio-compose-email') || '';
    } catch {
      return '';
    }
  });
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');
  const [mailtoFallback, setMailtoFallback] = useState(false);
  const isDark = theme === 'dark';

  React.useEffect(() => {
    const onEdgeBack = (event: Event) => {
      if (isComposing) {
        event.preventDefault();
        setIsComposing(false);
        return;
      }
      if (!selectedEmail) return;
      event.preventDefault();
      setSelectedEmail(null);
    };
    window.addEventListener('ios:edge-back', onEdgeBack);
    return () => window.removeEventListener('ios:edge-back', onEdgeBack);
  }, [isComposing, selectedEmail]);

  const resetCompose = () => {
    setIsComposing(false);
    setSent(false);
    setSendError('');
    setMailtoFallback(false);
    setComposeMsg({ to: PORTFOLIO_DATA.personal.email, subject: '', body: '' });
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;
    setSendError('');
    setMailtoFallback(false);
    if (fromName.trim().length < 2) {
      setSendError('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fromEmail.trim())) {
      setSendError('Enter your own email so Abinash can reply.');
      return;
    }
    if (composeMsg.subject.trim().length < 3) {
      setSendError('Please add a subject.');
      return;
    }
    if (composeMsg.body.trim().length < 10) {
      setSendError('Please write at least 10 characters.');
      return;
    }
    setSending(true);
    try {
      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 12000);
      const result = await sendContactMessage({
        name: fromName.trim(),
        email: fromEmail.trim(),
        subject: composeMsg.subject.trim(),
        message: composeMsg.body.trim()
      }, controller.signal);
      window.clearTimeout(timeout);
      if (!result.ok) {
        setSendError(result.error || 'The website mail service is unavailable right now.');
        setMailtoFallback(true);
        return;
      }
      try {
        window.localStorage.setItem('portfolio-compose-email', fromEmail.trim());
      } catch {
        // Local storage can be unavailable in private browsing.
      }
      setSent(true);
      setTimeout(() => {
        resetCompose();
        setFromName('');
      }, 2500);
    } catch (error) {
      setSendError(error instanceof DOMException && error.name === 'AbortError' ? 'The request took too long. Please try again.' : error instanceof Error ? error.message : 'Message could not be sent.');
      setMailtoFallback(true);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex-1 min-h-0 w-full flex flex-col justify-between overflow-hidden pb-16">
      <AppHeader
        title={isComposing ? 'New Message' : selectedEmail ? 'Message' : 'Inbox'}
        subtitle={isComposing ? 'Direct Email' : selectedEmail ? selectedEmail.sender : 'Candidate Inquiries'}
        onBack={isComposing ? resetCompose : selectedEmail ? () => setSelectedEmail(null) : undefined}
        backLabel={isComposing || selectedEmail ? 'Inbox' : 'Home'}
        rightAction={
          !isComposing && !selectedEmail && (
            <button
              onClick={() => setIsComposing(true)}
              className="p-1.5 rounded-full  text-blue-400"
              title="Compose"
            >
              <Mail className="w-4 h-4" />
            </button>
          )
        }
      />

      {isComposing ? (
        /* Compose Screen */
        <div className="flex-1 p-4 overflow-y-auto no-scrollbar space-y-3">
          {sent ? (
            <div className="p-5 rounded-3xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-center space-y-2 my-auto">
              <CheckCircle2 className="w-8 h-8 mx-auto text-emerald-400" />
              <h3 className="font-bold text-sm">Message Sent</h3>
              <p className="text-xs text-zinc-400">Delivered to Abinash&apos;s inbox. Replies will reach you at your own address.</p>
            </div>
          ) : (
            <form onSubmit={handleSend} className="space-y-3 text-xs">
              <div className="p-2 rounded-xl bg-white/5 border border-white/10 flex items-center gap-2">
                <span className="text-zinc-400 w-12">To:</span>
                <input
                  type="email"
                  disabled
                  value={composeMsg.to}
                  className="flex-1 bg-transparent text-white font-medium focus:outline-none"
                />
              </div>

              <div className="p-2 rounded-xl bg-white/5 border border-white/10 flex items-center gap-2">
                <span className="text-zinc-400 w-12">Name:</span>
                <input
                  type="text"
                  required
                  maxLength={80}
                  placeholder="Your name"
                  value={fromName}
                  onChange={(e) => setFromName(e.target.value)}
                  className="flex-1 bg-transparent text-white focus:outline-none placeholder-zinc-500"
                />
              </div>

              <div className="p-2 rounded-xl bg-white/5 border border-white/10 flex items-center gap-2">
                <span className="text-zinc-400 w-12">From:</span>
                <input
                  type="email"
                  required
                  maxLength={254}
                  inputMode="email"
                  autoComplete="email"
                  placeholder="you@gmail.com (for the reply)"
                  value={fromEmail}
                  onChange={(e) => setFromEmail(e.target.value)}
                  className="flex-1 bg-transparent text-white focus:outline-none placeholder-zinc-500"
                />
              </div>

              <div className="p-2 rounded-xl bg-white/5 border border-white/10 flex items-center gap-2">
                <span className="text-zinc-400 w-12">Subject:</span>
                <input
                  type="text"
                  required
                  maxLength={120}
                  placeholder="e.g. 2027 AI/ML Interview Invitation"
                  value={composeMsg.subject}
                  onChange={(e) => setComposeMsg({ ...composeMsg, subject: e.target.value })}
                  className="flex-1 bg-transparent text-white focus:outline-none placeholder-zinc-500"
                />
              </div>

              <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
                <textarea
                  required
                  rows={8}
                  maxLength={2000}
                  placeholder="Write your email here..."
                  value={composeMsg.body}
                  onChange={(e) => setComposeMsg({ ...composeMsg, body: e.target.value })}
                  className="w-full bg-transparent text-white focus:outline-none placeholder-zinc-500 resize-none text-xs leading-relaxed"
                />
              </div>

              {sendError && (
                <div role="alert" className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 space-y-2">
                  <p>{sendError}</p>
                  {mailtoFallback && (
                    <a
                      href={`mailto:${PORTFOLIO_DATA.personal.email}?subject=${encodeURIComponent(composeMsg.subject.trim())}&body=${encodeURIComponent(`Name: ${fromName.trim()}\n\n${composeMsg.body.trim()}\n\nReply email: ${fromEmail.trim()}`)}`}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-2.5 py-1.5 font-semibold text-blue-300 border border-white/10"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      Open your own email app
                    </a>
                  )}
                </div>
              )}

              <button
                type="submit"
                disabled={sending}
                className="w-full py-2.5 rounded-xl bg-[#0A84FF] disabled:opacity-60 font-semibold text-white flex items-center justify-center gap-2 active:opacity-70 transition-opacity"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{sending ? 'Sending…' : 'Send Email'}</span>
              </button>
            </form>
          )}
        </div>
      ) : selectedEmail ? (
        /* Email Detail View */
        <div className="flex-1 p-4 overflow-y-auto no-scrollbar space-y-4">
          <div>
            <h2 className="text-sm font-bold text-white leading-snug">{selectedEmail.subject}</h2>
            <div className="mt-2 flex items-center justify-between text-xs text-zinc-400 border-b border-white/10 pb-3">
              <div>
                <span className="font-semibold text-zinc-200 block">{selectedEmail.sender}</span>
                <span className="text-[10px] text-blue-400">{selectedEmail.senderEmail}</span>
              </div>
              <span className="text-[10px] font-mono">{selectedEmail.time}</span>
            </div>
          </div>

          <div
            className={`p-4 rounded-3xl border whitespace-pre-wrap text-xs leading-relaxed ${
              isDark ? 'bg-zinc-900/80 border-white/10 text-zinc-200' : 'bg-white border-zinc-200 text-zinc-800'
            }`}
          >
            {selectedEmail.body}
          </div>

          <button
            onClick={() => {
              setComposeMsg({
                to: PORTFOLIO_DATA.personal.email,
                subject: `Re: ${selectedEmail.subject}`,
                body: `\n\n---\n${selectedEmail.body}`
              });
              setSelectedEmail(null);
              setIsComposing(true);
            }}
            className="w-full py-2.5 rounded-xl bg-white/10  text-xs font-semibold text-blue-400 border border-white/10 flex items-center justify-center gap-1.5 transition-colors"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Reply to Thread</span>
          </button>
        </div>
      ) : (
        /* Email List Screen */
        /*
          iOS Mail is a plain list: unread dot, 17pt semibold sender, 15pt
          subject and a two-line 15pt snippet, separated by hairlines. It was
          previously a column of rounded bordered cards at 12px, and Mail is the
          app every visitor knows by heart, so the deviation hurt most here.
        */
        <div className="flex-1 overflow-y-auto no-scrollbar">
          {EMAILS.map((email) => (
            <button
              key={email.id}
              type="button"
              onClick={() => setSelectedEmail(email)}
              className="relative flex w-full items-start gap-2 border-b border-white/10 px-4 py-2.5 text-left active:bg-white/10"
            >
              <span
                className="mt-[7px] h-[9px] w-[9px] shrink-0 rounded-full"
                style={{ background: email.unread ? '#0A84FF' : 'transparent' }}
                aria-hidden="true"
              />
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline gap-2">
                  <span className="min-w-0 flex-1 truncate text-[17px] font-semibold">{email.sender}</span>
                  <span className="shrink-0 text-[15px] text-white/45">{email.time}</span>
                </span>
                <span className="block truncate text-[15px]">{email.subject}</span>
                <span className="mt-[1px] block text-[15px] leading-snug text-white/55 line-clamp-2">
                  {email.preview}
                </span>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
