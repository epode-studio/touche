import { useEffect, useRef, useState } from 'react';
import { EditorQuiet, LoginWindow, PrivatePassword, TouchPrompt } from './Illustrations.jsx';

const GITHUB = 'https://github.com/epode-studio/smooth-shell';
const README = 'https://github.com/epode-studio/smooth-shell#readme';
const EPODE = 'https://epode.studio';

// The three moments the demo plays, one after another. Each is what really
// happens with the plugin on: Claude runs a command, the person does the one
// thing only they can do, and Claude carries on.
const scenes = [
  {
    command: 'sudo du -sh /var',
    you: 'Touched the sensor',
    asks: 'touch',
    output: '4.2G    /var',
  },
  {
    command: 'gh auth login',
    you: 'Clicked Authorize in the browser',
    asks: 'terminal',
    output: '✓ Logged in to github.com',
  },
  {
    command: 'git log --oneline -3',
    you: 'Nothing at all',
    asks: null,
    output: 'a41c2e9 Fix header spacing\n7d03b1f Add dark mode\n2c9e5a0 First version',
  },
];

const parts = [
  { area: 'touch', Art: TouchPrompt, label: 'sudo asks for a touch' },
  { area: 'login', Art: LoginWindow, label: 'Logins open in your Terminal' },
  { area: 'quiet', Art: EditorQuiet, label: 'Editors and pagers never trap it' },
  { area: 'private', Art: PrivatePassword, label: 'Your password stays out of the chat' },
];

const facts = [
  'Every sudo shows what it will run.',
  'Your password never enters the chat.',
  'Nothing new to learn. Claude knows the rest.',
];

const steps = [
  { title: 'Add the plugin', command: 'claude plugin marketplace add epode-studio/smooth-shell' },
  { title: 'Install it', command: 'claude plugin install smooth-shell@smooth-shell' },
  { title: 'Ask for something that needs sudo', prompt: 'Free up space in /var/log.' },
];

const prompts = [
  'Log me in to GitHub.',
  'Flush the DNS cache.',
  'Save my Stripe key as a Cloudflare secret.',
];

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Plays the three scenes on a loop, only while the demo is on screen.
function useSession(ref) {
  const [state, setState] = useState({ scene: 0, phase: 'typing', typed: '' });
  const visible = useRef(false);

  useEffect(() => {
    const el = ref.current;
    const io = new IntersectionObserver(([entry]) => {
      visible.current = entry.isIntersecting;
    });
    io.observe(el);

    let alive = true;
    const pause = async (ms) => {
      await wait(ms);
      while (alive && !visible.current) await wait(300);
    };

    (async () => {
      for (let i = 0; alive; i = (i + 1) % scenes.length) {
        const s = scenes[i];
        if (reducedMotion()) {
          setState({ scene: i, phase: 'done', typed: s.command });
          await pause(4200);
          continue;
        }
        for (let n = 1; n <= s.command.length && alive; n++) {
          setState({ scene: i, phase: 'typing', typed: s.command.slice(0, n) });
          await pause(45);
        }
        await pause(500);
        if (s.asks) {
          setState({ scene: i, phase: 'asking', typed: s.command });
          await pause(1700);
          setState({ scene: i, phase: 'answered', typed: s.command });
          await pause(900);
        }
        setState({ scene: i, phase: 'done', typed: s.command });
        await pause(2600);
      }
    })();

    return () => {
      alive = false;
      io.disconnect();
    };
  }, [ref]);

  return state;
}

function Fingerprint({ on }) {
  return (
    <svg className={`finger ${on ? 'is-on' : ''}`} viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="24" r="22" />
      <path d="M15 30c0-6 4-11 9-11s9 5 9 11M19 33c0-5 2-9 5-9s5 4 5 9M24 28v7M12 22c2-5 7-9 12-9s10 4 12 9" />
    </svg>
  );
}

function Session() {
  const ref = useRef(null);
  const { scene, phase, typed } = useSession(ref);
  const s = scenes[scene];
  const asking = phase === 'asking' || phase === 'answered';

  return (
    <div className="demo" ref={ref}>
      <div className="tile demo-app">
        <div className="demo-top">
          <span className="label">Claude Code</span>
        </div>
        <div className="term" aria-hidden="true">
          <p className="term-you">› {scene === 0 ? 'Find what is using space in /var' : scene === 1 ? 'Push this to GitHub' : 'What changed lately?'}</p>
          <p className="term-cmd">
            <span className="bullet">●</span> Bash({typed}
            {phase === 'typing' ? <span className="caret" /> : ')'}
          </p>
          {phase === 'asking' && <p className="term-wait">⎿ waiting for you…</p>}
          {phase === 'done' && <pre className="term-out">⎿ {s.output.split('\n').join('\n  ')}</pre>}
        </div>

        {s.asks === 'touch' && (
          <div className={`ask touch ${asking ? 'is-up' : ''}`} aria-hidden="true">
            <Fingerprint on={phase === 'answered'} />
            <strong>Touch ID</strong>
            <span>
              let Claude Code run as administrator: <code>du -sh /var</code>
            </span>
          </div>
        )}
        {s.asks === 'terminal' && (
          <div className={`ask window ${asking ? 'is-up' : ''}`} aria-hidden="true">
            <div className="window-bar">
              <i />
              <i />
              <i />
              <span>Claude Code needs you</span>
            </div>
            <pre>
              {'$ gh auth login\n! One-time code: FFE9-C463\n'}
              {phase === 'answered' ? '✓ Authentication complete.' : 'Waiting for the browser…'}
            </pre>
          </div>
        )}
      </div>

      <div className="tile demo-you">
        <span className="overline">What you did</span>
        <ul className="moments">
          {scenes.map((m, i) => (
            <li key={m.command} className={i === scene ? 'is-now' : i < scene ? 'is-past' : ''}>
              <code>{m.command.split(' ').slice(0, 2).join(' ')}</code>
              <span>{i <= scene ? m.you : ''}</span>
            </li>
          ))}
        </ul>
        <p className={`result ${phase === 'done' ? 'is-done' : ''}`}>
          <span>Claude kept going.</span>
        </p>
        {/* One plain sentence for screen readers instead of the animation. */}
        <p className="sr-only">
          Claude runs sudo and you approve it with Touch ID; it runs a GitHub login and a Terminal window opens for you;
          it reads the git log and nothing stops it.
        </p>
      </div>
    </div>
  );
}

// A click-to-copy line. The bubble next to the button is the live region, so
// "Copied" is announced as well as shown.
function Copyable({ text, kind }) {
  const [msg, setMsg] = useState('');
  const timer = useRef(0);
  const copy = async () => {
    clearTimeout(timer.current);
    let ok = true;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      ok = false;
    }
    setMsg('');
    requestAnimationFrame(() => setMsg(ok ? 'Copied' : 'Copy failed'));
    timer.current = setTimeout(() => setMsg(''), 1800);
  };
  return (
    <span className="copy-wrap">
      <button type="button" className={`copy ${kind}`} onClick={copy} data-copied={msg === 'Copied' ? '' : undefined}>
        <span>{text}</span>
        <em aria-hidden="true">{msg === 'Copied' ? 'Copied' : 'Copy'}</em>
      </button>
      <span className="tip" role="status">
        {msg}
      </span>
    </span>
  );
}

export default function App() {
  return (
    <>
      <header className="bar">
        <a href="#top" className="wordmark">
          smooth-shell
        </a>
        <nav>
          <a href="#start">Get started</a>
          <a href={GITHUB} className="pill">
            GitHub
          </a>
        </nav>
      </header>

      <main id="top">
        <section className="hero">
          <h1>Touch ID for Claude Code.</h1>
          <p className="lede">Claude never waits on a terminal again. Passwords, logins and prompts come to you, and Claude carries on.</p>
        </section>

        <section>
          <Session />
        </section>

        <section>
          <h2>How it works</h2>
          <div className="works">
            {parts.map(({ area, Art, label }) => (
              <figure key={area} className={`tile art ${area}`}>
                <Art />
                <figcaption className="label">{label}</figcaption>
              </figure>
            ))}
          </div>
          <ul className="facts">
            {facts.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </section>

        <section id="start">
          <h2>Get started</h2>
          <ol className="steps">
            {steps.map((step, i) => (
              <li key={step.title} className="tile">
                <span className="num">{i + 1}</span>
                <h3>{step.title}</h3>
                <Copyable text={step.command ?? step.prompt} kind={step.command ? 'code' : 'prompt'} />
              </li>
            ))}
            <li className="tile hint">
              <p>The first sudo asks for your Mac password once. After that, a touch.</p>
            </li>
          </ol>
        </section>

        <section>
          <h2>Then just ask</h2>
          <div className="prompt-list">
            {prompts.map((p) => (
              <Copyable key={p} text={p} kind="prompt" />
            ))}
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="footer-cols">
          <div>
            <span className="overline">For developers</span>
            <ul>
              <li>
                <a href={README}>How it works</a>
              </li>
              <li>
                <a href={GITHUB}>GitHub</a>
              </li>
            </ul>
          </div>
          <div>
            <span className="overline">Needs</span>
            <p>A Mac with Touch ID and Claude Code. On other systems, editors and pagers still stay out of the way.</p>
          </div>
          <div>
            <span className="overline">Made by</span>
            <p>
              <a href={EPODE}>epode</a>. Free and open source.
            </p>
          </div>
        </div>
        <a href={EPODE} className="footer-mark" aria-label="epode">
          <img src={`${import.meta.env.BASE_URL}epode-wordmark.svg`} alt="" />
        </a>
      </footer>
    </>
  );
}
