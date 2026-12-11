import { useRef, useState } from 'react';

const GITHUB = 'https://github.com/epode-studio/touche';
const README = 'https://github.com/epode-studio/touche#readme';
const EPODE = 'https://epode.studio';

function Fingerprint() {
  return (
    <svg className="finger" viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="24" r="22" />
      <path d="M15 30c0-6 4-11 9-11s9 5 9 11M19 33c0-5 2-9 5-9s5 4 5 9M24 28v7M12 22c2-5 7-9 12-9s10 4 12 9" />
    </svg>
  );
}

// The moments people know, each shown before and with Touché. The "with" side
// is what the plugin really does: a Touch ID prompt, a secret dialog, or a
// Terminal window, and then Claude carries on.
const moments = [
  {
    title: 'Claude needs admin rights',
    before: {
      claude: (
        <>
          I need admin rights for this. Please run it yourself: <code>! sudo du -sh /var</code>
        </>
      ),
      you: 'You copy it, paste it, type your password, and tell Claude it’s done.',
    },
    after: {
      claude: 'Checking how much space /var uses.',
      ask: (
        <div className="ask touch">
          <Fingerprint />
          <strong>Touch ID</strong>
          <span>
            Claude wants to run as administrator: <code>du -sh /var</code>
          </span>
        </div>
      ),
      done: '/var uses 4.2 GB. The logs take most of it.',
    },
  },
  {
    title: 'Claude needs a key',
    before: {
      claude: 'Paste your Stripe key here and I’ll save it as a Cloudflare secret.',
      you: 'You paste it. Now your key sits in the chat history.',
    },
    after: {
      claude: 'Saving your Stripe key as a Cloudflare secret.',
      ask: (
        <div className="ask dialog">
          <strong>Claude needs a secret</strong>
          <span>Stripe API key → Cloudflare secret</span>
          <span className="field">••••••••••••••••</span>
          <span className="small">It goes straight there. Claude never sees it.</span>
        </div>
      ),
      done: 'Saved. I never saw the key.',
    },
  },
  {
    title: 'Claude needs you to sign in',
    before: {
      claude: (
        <>
          Please open Terminal, run <code>gh auth login</code>, and tell me when you’re done.
        </>
      ),
      you: 'You switch windows, run it, come back, and type “done”.',
    },
    after: {
      claude: 'Signing you in to GitHub.',
      ask: (
        <div className="ask window">
          <div className="window-bar">
            <i />
            <i />
            <i />
            <span>Claude needs you</span>
          </div>
          <pre>{'$ gh auth login\nOne-time code: FFE9-C463\n✓ Logged in'}</pre>
        </div>
      ),
      done: 'You’re signed in. Pushing now.',
    },
  },
];

const facts = [
  'You always see what Claude wants to run.',
  'Your passwords and keys never go into the chat.',
  'Nothing new to learn. Claude knows what to do.',
];

const steps = [
  { title: 'Add Touché', command: 'claude plugin marketplace add epode-studio/touche' },
  { title: 'Install it', command: 'claude plugin install touche@touche' },
  { title: 'Ask for something that needs admin rights', prompt: 'How much space is /var using?' },
];

const prompts = ['Sign me in to GitHub.', 'Flush the DNS cache.', 'Save my Stripe key as a Cloudflare secret.'];

// A click-to-copy line. The status bubble beside the button is the live
// region, so "Copied" is announced as well as shown.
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
        <a href="#top" className="wordmark" aria-label="Touché">
          <img src={`${import.meta.env.BASE_URL}touche-logo.svg`} alt="" />
        </a>
        <nav>
          <a href="#start">Get started</a>
          <a href={EPODE}>epode.studio</a>
          <a href={GITHUB} className="pill">
            GitHub
          </a>
        </nav>
      </header>

      <main id="top">
        <section className="hero">
          <h1>Touch to continue.</h1>
          <p className="lede">
            Claude Code stops getting stuck on passwords, keys and sign-ins.
          </p>
        </section>

        <section aria-label="Before and with Touché">
          <div className="moments">
            {moments.map((m) => (
              <article key={m.title} className="moment">
                <span className="overline">{m.title}</span>
                <div className="pair">
                  <div className="tile side before">
                    <span className="label">Before</span>
                    <p className="bubble">{m.before.claude}</p>
                    <p className="you">{m.before.you}</p>
                  </div>
                  <div className="tile side after">
                    <span className="label is-blue">With Touché</span>
                    <p className="bubble">{m.after.claude}</p>
                    <div className="stage">{m.after.ask}</div>
                    <p className="bubble done">{m.after.done}</p>
                  </div>
                </div>
              </article>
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
              <p>The first time, you type your Mac password once. After that, a touch.</p>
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
            <p>A Mac with Touch ID, and Claude Code.</p>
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
