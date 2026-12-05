import React, { useState, useRef, useEffect } from 'react';
import { PORTFOLIO_DATA } from '@aakash/data/portfolio';
import { haptic } from '@aakash/utils/haptics';

interface HistoryItem {
  id: string;
  command: string;
  output: React.ReactNode;
}

const profile = PORTFOLIO_DATA.personal;

// The sudo exchange is a two-step conversation: the command asks, the next line is the
// password, and the answer is always the same polite denial.
const SUDO_ASK = '[sudo] password for abinash:';
const SUDO_DENIED = (
  <div className="space-y-1 text-xs font-mono">
    <div className="text-red-400">Sorry, try again.</div>
    <div className="text-neutral-300">abinash@macbook is not in the sudoers file.</div>
    <div className="text-yellow-400">This incident will be reported. (To the recruiter. Kindly.)</div>
  </div>
);

// Rows of shell history kept for ArrowUp / ArrowDown.
const HISTORY_CAP = 50;

const JOKES = [
  'Why do neural nets hate driving in July? Too many puddles of gradient descent.',
  'I told my RAG pipeline a joke. It retrieved it, paraphrased it, and claimed it as its own.',
  'My OCR model reads my handwriting. Now we both know I cannot read my own handwriting.',
  'A k-nearest-neighbours walk into a bar. The bartender says: "We only serve clusters here."',
  'Overfitting is just memorising the practice questions and calling it intelligence.'
];

const NeofetchCard: React.FC<{ compact?: boolean }> = ({ compact }) => (
  <div className="font-mono text-xs text-neutral-300 leading-relaxed grid grid-cols-1 sm:grid-cols-2 gap-3 p-2 bg-neutral-900/40 rounded-xl border border-neutral-800">
    <div className="text-cyan-400 font-bold">
      <pre className="text-[10px] leading-tight">
{`    /\\_/\\  
  ( o.o )  Abinash Portfolio
    > ^ <   Neural Edition`}
      </pre>
    </div>
    <div className="space-y-0.5 text-[11px]">
      <div><span className="text-cyan-400 font-semibold">User:</span> abinash@centurion</div>
      <div><span className="text-cyan-400 font-semibold">Degree:</span> B.Tech AI/ML</div>
      <div><span className="text-cyan-400 font-semibold">CGPA:</span> {profile.cgpa}</div>
      <div><span className="text-cyan-400 font-semibold">Focus:</span> Local RAG, OCR &amp; Document AI</div>
      {!compact && (
        <>
          <div><span className="text-cyan-400 font-semibold">Shell:</span> zsh 5.9 (x86_64-apple-darwin24)</div>
          <div className="text-neutral-400 pt-1">
            Type <span className="text-yellow-400">help</span> to list all commands.
          </div>
        </>
      )}
    </div>
  </div>
);

export const Terminal: React.FC = () => {
  const [inputVal, setInputVal] = useState('');
  const [history, setHistory] = useState<HistoryItem[]>([
    { id: 'init-1', command: 'neofetch', output: <NeofetchCard /> }
  ]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const [commandList, setCommandList] = useState<string[]>(['neofetch']);
  const [awaitingSudo, setAwaitingSudo] = useState(false);
  const jokeRef = useRef(0);

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Scroll only the terminal's own viewport. `scrollIntoView` walked every
  // scrollable ancestor, so opening the app dragged the whole desktop up.
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [history]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const push = (command: string, output: React.ReactNode) =>
    setHistory(prev => [...prev, { id: `cmd-${Date.now()}-${prev.length}`, command, output }]);

  // Up-arrow history: consecutive repeats collapse, and the list is bounded.
  const remember = (cmd: string) =>
    setCommandList(prev => (prev[prev.length - 1] === cmd ? prev : [...prev.slice(-(HISTORY_CAP - 1)), cmd]));

  const handleCommand = (rawCmd: string) => {
    const cmd = rawCmd.trim().toLowerCase();
    haptic('click');

    if (!cmd) return;

    if (awaitingSudo) {
      // The password line is consumed, never echoed back into the transcript.
      setAwaitingSudo(false);
      push('', SUDO_DENIED);
      setInputVal('');
      return;
    }

    if (cmd === 'sudo' || cmd.startsWith('sudo ')) {
      remember(cmd);
      setHistoryIndex(-1);
      setInputVal('');
      if (cmd === 'sudo') {
        push(rawCmd, (
          <div className="text-xs text-neutral-400 font-mono">
            usage: sudo command ...<br />
            Try <span className="text-yellow-400">sudo make me a sandwich</span> — the answer is no either way.
          </div>
        ));
        return;
      }
      setAwaitingSudo(true);
      push(rawCmd, <div className="text-xs text-neutral-200 font-mono">{SUDO_ASK}</div>);
      return;
    }

    remember(cmd);
    setHistoryIndex(-1);

    let outputNode: React.ReactNode = null;

    switch (cmd) {
      case 'help':
        outputNode = (
          <div className="space-y-1 text-xs text-neutral-300">
            <div className="text-cyan-400 font-bold">Available Commands:</div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1 text-[11px] font-mono">
              <div><span className="text-yellow-400">about</span> — Bio &amp; summary</div>
              <div><span className="text-yellow-400">projects</span> — Flagship AI models</div>
              <div><span className="text-yellow-400">skills</span> — Tech stack &amp; levels</div>
              <div><span className="text-yellow-400">certs</span> — Oracle &amp; Tata creds</div>
              <div><span className="text-yellow-400">edu</span> — CUTM B.Tech info</div>
              <div><span className="text-yellow-400">exp</span> — Internship details</div>
              <div><span className="text-yellow-400">contact</span> — Email, phone, socials</div>
              <div><span className="text-yellow-400">neofetch</span> — System specs</div>
              <div><span className="text-yellow-400">joke</span> — One ML joke</div>
              <div><span className="text-yellow-400">sudo &lt;cmd&gt;</span> — Ask nicely</div>
              <div><span className="text-yellow-400">clear</span> — Wipe terminal screen</div>
            </div>
          </div>
        );
        break;

      case 'about':
        outputNode = (
          <div className="text-xs text-neutral-300 space-y-1 leading-relaxed">
            <div className="font-bold text-white">{profile.name} — {profile.title}</div>
            <div>{profile.bio}</div>
            <div className="text-cyan-400">Location: {profile.location} | CGPA: {profile.cgpa}</div>
          </div>
        );
        break;

      case 'projects':
        outputNode = (
          <div className="space-y-2 text-xs">
            {PORTFOLIO_DATA.projects.map((p: any) => (
              <div key={p.id} className="p-2 rounded-lg bg-neutral-900/60 border border-neutral-800">
                <div className="font-bold text-cyan-300">{p.title}</div>
                <div className="text-neutral-400 text-[11px]">{p.description}</div>
                <div className="text-yellow-400 font-mono text-[10px] mt-1">{p.githubUrl}</div>
              </div>
            ))}
          </div>
        );
        break;

      case 'skills':
        outputNode = (
          <div className="space-y-2 text-xs">
            {PORTFOLIO_DATA.skillsCategorized.map((s: any) => (
              <div key={s.category}>
                <span className="text-cyan-400 font-bold">{s.category}: </span>
                <span className="text-neutral-300">
                  {s.skills.map((k: any) => `${k.name} (${k.level * 20}%)`).join(', ')}
                </span>
              </div>
            ))}
          </div>
        );
        break;

      case 'certs':
      case 'certificates':
        outputNode = (
          <div className="space-y-1.5 text-xs">
            {PORTFOLIO_DATA.certifications.map((c: any) => (
              <div key={c.id} className="p-2 rounded-lg bg-neutral-900 border border-neutral-800">
                <div className="font-bold text-amber-400">{c.title}</div>
                <div className="text-neutral-400 text-[11px]">{c.issuer} • ID: {c.credentialId}</div>
              </div>
            ))}
          </div>
        );
        break;

      case 'edu':
      case 'education':
        outputNode = (
          <div className="space-y-1.5 text-xs">
            {PORTFOLIO_DATA.education.map((e: any) => (
              <div key={e.id} className="p-2 rounded-lg bg-neutral-900 border border-neutral-800">
                <div className="font-bold text-white">{e.degree}</div>
                <div className="text-neutral-400 text-[11px]">
                  {e.institution} ({e.period}){e.cgpa ? ` • CGPA: ${e.cgpa}` : ''}
                </div>
              </div>
            ))}
          </div>
        );
        break;

      case 'exp':
      case 'experience':
        outputNode = (
          <div className="space-y-1.5 text-xs">
            {PORTFOLIO_DATA.experience.map((x: any) => (
              <div key={x.id} className="p-2 rounded-lg bg-neutral-900 border border-neutral-800">
                <div className="font-bold text-white">{x.role} @ {x.company}</div>
                <div className="text-cyan-400 text-[11px]">{x.period} • {x.location}</div>
              </div>
            ))}
          </div>
        );
        break;

      case 'contact':
        outputNode = (
          <div className="text-xs space-y-1 font-mono">
            <div>
              Email:{' '}
              <a href={`mailto:${profile.email}`} className="text-cyan-400 underline">{profile.email}</a>
            </div>
            <div>Phone: {profile.phone}</div>
            <div>
              GitHub:{' '}
              <a href={profile.github} target="_blank" rel="noreferrer" className="text-cyan-400 underline">{profile.github}</a>
            </div>
            <div>
              LinkedIn:{' '}
              <a href={profile.linkedin} target="_blank" rel="noreferrer" className="text-cyan-400 underline">{profile.linkedin}</a>
            </div>
          </div>
        );
        break;

      case 'neofetch':
        outputNode = <NeofetchCard compact />;
        break;

      case 'joke': {
        const joke = JOKES[jokeRef.current % JOKES.length];
        jokeRef.current += 1;
        outputNode = (
          <div className="space-y-1 text-xs font-mono">
            <div className="text-cyan-400">{`fortune --seed=${jokeRef.current}`}</div>
            <div className="text-neutral-300">{joke}</div>
          </div>
        );
        break;
      }

      case 'clear':
        setHistory([]);
        setInputVal('');
        return;

      default:
        outputNode = (
          <div className="text-xs text-red-400">
            zsh: command not found: {rawCmd}. Type <span className="text-yellow-400">help</span> for commands.
          </div>
        );
    }

    push(rawCmd, outputNode);
    setInputVal('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleCommand(inputVal);
    } else if (awaitingSudo) {
      // History recall has no meaning at a password prompt.
      e.preventDefault();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (commandList.length > 0) {
        const nextIdx = historyIndex + 1 < commandList.length ? historyIndex + 1 : historyIndex;
        setHistoryIndex(nextIdx);
        setInputVal(commandList[commandList.length - 1 - nextIdx]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex > 0) {
        const nextIdx = historyIndex - 1;
        setHistoryIndex(nextIdx);
        setInputVal(commandList[commandList.length - 1 - nextIdx]);
      } else {
        setHistoryIndex(-1);
        setInputVal('');
      }
    }
  };

  return (
    <div
      ref={scrollRef}
      onClick={() => inputRef.current?.focus()}
      className="h-full w-full min-h-0 bg-black/95 text-emerald-400 font-mono p-4 overflow-y-auto overscroll-contain select-text cursor-text dark-surface"
    >
      <div className="space-y-3">
        {history.map((item) => (
          <div key={item.id} className="space-y-1">
            {item.command ? (
              <div className="flex items-center gap-2 text-xs">
                <span className="text-cyan-400 font-bold">abinash@macbook ~ %</span>
                <span className="text-white">{item.command}</span>
              </div>
            ) : null}
            <div>{item.output}</div>
          </div>
        ))}

        {/* Input Prompt */}
        <div className="flex items-center gap-2 text-xs pt-1">
          {awaitingSudo ? null : <span className="text-cyan-400 font-bold">abinash@macbook ~ %</span>}
          <input
            ref={inputRef}
            type={awaitingSudo ? 'password' : 'text'}
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-1 bg-transparent text-white focus:outline-none font-mono"
            autoFocus
          />
        </div>
      </div>
    </div>
  );
};

export default Terminal;
