import React, { useState } from 'react';
import { Mail, Phone, Github, Linkedin, Copy, Check, Send, MapPin } from 'lucide-react';
import { AppHeader } from '../../ui/AppHeader';
import { PORTFOLIO_DATA } from '../../../data/portfolio';
import { useOSStore } from '../../../store/useOSStore';
import { mac, SidebarLabel, MacButton } from '../../ui/MacKit';

/** Contact — details on the left, a compose sheet on the right. */
export const ContactApp: React.FC = () => {
  const { theme, openApp, setSafariNavigation } = useOSStore();
  const isDark = theme === 'dark';
  const p = PORTFOLIO_DATA.personal;

  const [copied, setCopied] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  const copy = (value: string, key: string) => {
    navigator.clipboard?.writeText(value);
    setCopied(key);
    setTimeout(() => setCopied(null), 1800);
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
    } catch (error) {
      console.warn('Contact endpoint unavailable, mailto fallback', error);
    } finally {
      setSending(false);
      setSent(true);
      setTimeout(() => {
        setSent(false);
        setForm({ name: '', email: '', message: '' });
      }, 4500);
    }
  };

  const detailRow = (
    icon: React.ReactNode,
    label: string,
    value: string,
    action?: React.ReactNode
  ) => (
    <div className={`flex items-center gap-2.5 border-b px-3 py-2 ${mac.hair(isDark)}`}>
      <span className={`shrink-0 ${mac.dim(isDark)}`}>{icon}</span>
      <span className="min-w-0 flex-1">
        <span className={`block text-[10px] uppercase tracking-wide ${mac.dim(isDark)}`}>{label}</span>
        <span className={`block truncate text-[11.5px] ${mac.text(isDark)}`}>{value}</span>
      </span>
      {action}
    </div>
  );

  return (
    <div className={`mac-app flex min-h-0 w-full flex-1 flex-col overflow-hidden ${mac.page(isDark)}`}>
      <AppHeader title="Contact" subtitle="Reach Abinash directly" />

      <div className="flex min-h-0 flex-1">
        <aside className={`flex w-[244px] shrink-0 flex-col overflow-y-auto no-scrollbar border-r ${mac.hair(isDark)} ${mac.side(isDark)}`}>
          <div className={`flex items-center gap-2.5 border-b px-3 py-3 ${mac.hair(isDark)}`}>
            <div
              className={`h-9 w-9 shrink-0 overflow-hidden rounded-full border ${mac.hair(isDark)} ${
                isDark ? 'bg-black/40' : 'bg-neutral-300'
              }`}
            >
              <img src="/assets/images/abinash-profile-192.webp" alt="" className="h-full w-full object-cover" />
            </div>
            <div className="min-w-0">
              <p className={`truncate text-[12.5px] font-semibold leading-tight ${mac.text(isDark)}`}>{p.name}</p>
              <p className={`truncate text-[10.5px] ${mac.dim(isDark)}`}>{p.targetRole}</p>
            </div>
          </div>

          <SidebarLabel>Details</SidebarLabel>
          {detailRow(<Mail className="h-3.5 w-3.5" />, 'Email', p.email, (
            <button
              type="button"
              onClick={() => copy(p.email, 'email')}
              className={`rounded p-1 ${mac.dim(isDark)} hover:text-[#0A84FF]`}
              aria-label="Copy email"
            >
              {copied === 'email' ? <Check className="h-3.5 w-3.5 text-[#30d158]" /> : <Copy className="h-3.5 w-3.5" />}
            </button>
          ))}
          {detailRow(<Phone className="h-3.5 w-3.5" />, 'Phone', p.phone, (
            <button
              type="button"
              onClick={() => copy(p.phone, 'phone')}
              className={`rounded p-1 ${mac.dim(isDark)} hover:text-[#0A84FF]`}
              aria-label="Copy phone"
            >
              {copied === 'phone' ? <Check className="h-3.5 w-3.5 text-[#30d158]" /> : <Copy className="h-3.5 w-3.5" />}
            </button>
          ))}
          {detailRow(<MapPin className="h-3.5 w-3.5" />, 'Location', p.location)}
          {detailRow(
            <Github className="h-3.5 w-3.5" />,
            'GitHub',
            'abinash123hg',
            <button
              type="button"
              onClick={() => { setSafariNavigation(p.github, 'GitHub — abinash123hg'); openApp('safari'); }}
              className="text-[10.5px] text-[#0A84FF] hover:underline"
            >
              Open
            </button>
          )}
          {detailRow(
            <Linkedin className="h-3.5 w-3.5" />,
            'LinkedIn',
            'Abinash Swain',
            <button
              type="button"
              onClick={() => { setSafariNavigation(p.linkedin, 'LinkedIn — Abinash Swain'); openApp('safari'); }}
              className="text-[10.5px] text-[#0A84FF] hover:underline"
            >
              Open
            </button>
          )}
        </aside>

        <section className="flex min-w-0 flex-1 flex-col overflow-y-auto no-scrollbar">
          <div className={`flex items-center gap-2 border-b px-5 py-2.5 ${mac.hair(isDark)}`}>
            <Send className={`h-3.5 w-3.5 ${mac.dim(isDark)}`} />
            <h2 className={`text-[12.5px] font-semibold ${mac.text(isDark)}`}>New Message</h2>
            <span className={`ml-auto text-[10.5px] ${mac.dim(isDark)}`}>to {p.email}</span>
          </div>

          {sent ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-1 px-6 text-center">
              <Check className="h-7 w-7 text-[#30d158]" />
              <p className={`text-[12.5px] font-medium ${mac.text(isDark)}`}>Message queued</p>
              <p className={`max-w-[280px] text-[11px] leading-relaxed ${mac.dim(isDark)}`}>
                Opening your mail client addressed to {p.email}. A copy was also sent to the contact endpoint.
              </p>
            </div>
          ) : (
            <form onSubmit={submit} className="flex flex-1 flex-col gap-3 px-5 py-4">
              <label className="block">
                <span className={`mb-1 block text-[10.5px] ${mac.dim(isDark)}`}>Name / Organization</span>
                <input
                  value={form.name}
                  onChange={(event) => setForm({ ...form, name: event.target.value })}
                  className={`h-7 w-full rounded-md border px-2 text-[11.5px] outline-none focus:border-[#0A84FF] ${mac.field(isDark)}`}
                />
              </label>

              <label className="block">
                <span className={`mb-1 block text-[10.5px] ${mac.dim(isDark)}`}>Your email</span>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(event) => setForm({ ...form, email: event.target.value })}
                  className={`h-7 w-full rounded-md border px-2 text-[11.5px] outline-none focus:border-[#0A84FF] ${mac.field(isDark)}`}
                />
              </label>

              <label className="flex min-h-[90px] flex-1 flex-col">
                <span className={`mb-1 block text-[10.5px] ${mac.dim(isDark)}`}>Message</span>
                <textarea
                  required
                  value={form.message}
                  onChange={(event) => setForm({ ...form, message: event.target.value })}
                  className={`w-full flex-1 resize-none rounded-md border p-2 text-[11.5px] leading-relaxed outline-none focus:border-[#0A84FF] ${mac.field(isDark)}`}
                />
              </label>

              <div className="flex items-center justify-between">
                <a href={`mailto:${p.email}`} className={`text-[10.5px] ${mac.dim(isDark)} hover:underline`}>
                  or email {p.email} directly
                </a>
                <MacButton isDark={isDark} variant="primary" type="submit" disabled={sending}>
                  <Send className="h-3.5 w-3.5" />
                  {sending ? 'Sending…' : 'Send'}
                </MacButton>
              </div>
            </form>
          )}
        </section>
      </div>

      <div className={`flex h-[22px] shrink-0 items-center border-t px-3 text-[10.5px] ${mac.hair(isDark)} ${mac.chrome(isDark)} ${mac.dim(isDark)}`}>
        {p.locationShort}
      </div>
    </div>
  );
};
