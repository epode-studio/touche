// Drawings for the four "How it works" tiles. All share a 400 × 300 canvas;
// colours come from the .ill-* classes in styles.css.

function Window({ children, x = 60, y = 50, w = 280, h = 190, title }) {
  return (
    <g>
      <rect className="ill-paper" x={x} y={y} width={w} height={h} rx="14" />
      <circle className="ill-faint" cx={x + 20} cy={y + 18} r="4" />
      <circle className="ill-faint" cx={x + 34} cy={y + 18} r="4" />
      <circle className="ill-faint" cx={x + 48} cy={y + 18} r="4" />
      {title && (
        <text className="ill-soft" x={x + w / 2} y={y + 22} textAnchor="middle" style={{ fontSize: 12 }}>
          {title}
        </text>
      )}
      {children}
    </g>
  );
}

const ridges = 'M-13 7c0-8 6-14 13-14s13 6 13 14M-8 11c0-6 3-11 8-11s8 5 8 11M0 6v10M-17-1c3-8 9-12 17-12s14 4 17 12';

export function TouchPrompt() {
  return (
    <svg className="ill touch" viewBox="0 0 400 300" role="img" aria-label="A Touch ID prompt naming the command">
      <rect className="ill-paper" x="80" y="40" width="240" height="200" rx="20" />
      <g transform="translate(200 104)">
        <circle className="ill-blue-soft" r="34" />
        <path className="ill-finger" d={ridges} />
      </g>
      <text className="ill-text" x="200" y="168" textAnchor="middle" style={{ fontSize: 17 }}>
        Touch ID
      </text>
      <text className="ill-soft" x="200" y="192" textAnchor="middle" style={{ fontSize: 13 }}>
        let Claude Code run as administrator:
      </text>
      <text className="ill-mono" x="200" y="214" textAnchor="middle">
        du -sh /var
      </text>
    </svg>
  );
}

export function LoginWindow() {
  return (
    <svg className="ill login" viewBox="0 0 400 300" role="img" aria-label="Claude hands a login to a Terminal window">
      <Window x={30} y={40} w={200} h={170}>
        <text className="ill-mono" x="48" y="96">
          ● gh auth login
        </text>
        <text className="ill-soft" x="48" y="124" style={{ fontSize: 13 }}>
          ⎿ waiting for you…
        </text>
      </Window>
      <path className="ill-blue-line" d="M200 150 C 240 150, 230 120, 262 120" />
      <g className="ill-pop">
        <rect className="ill-ink" x="190" y="90" width="180" height="150" rx="14" />
        <circle className="ill-dim" cx="208" cy="108" r="4" />
        <circle className="ill-dim" cx="222" cy="108" r="4" />
        <circle className="ill-dim" cx="236" cy="108" r="4" />
        <text className="ill-on-ink ill-mono-s" x="206" y="146">
          $ gh auth login
        </text>
        <text className="ill-on-ink ill-mono-s" x="206" y="170">
          code: FFE9-C463
        </text>
        <text className="ill-blue-text ill-mono-s" x="206" y="206">
          ✓ complete
        </text>
      </g>
    </svg>
  );
}

export function EditorQuiet() {
  return (
    <svg className="ill quiet" viewBox="0 0 400 300" role="img" aria-label="No pager screen: output prints straight through">
      <Window title="git log">
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i}>
            <rect className="ill-blue" x="80" y={92 + i * 24} width="44" height="9" rx="4.5" />
            <rect className="ill-faint" x="134" y={92 + i * 24} width={150 - i * 14} height="9" rx="4.5" />
          </g>
        ))}
      </Window>
      <g transform="translate(262 196)">
        <rect className="ill-card" x="-40" y="-18" width="80" height="34" rx="17" />
        <text className="ill-soft ill-mono-s" x="0" y="4" textAnchor="middle">
          (END)
        </text>
        <rect className="ill-ink" x="-44" y="-2" width="88" height="2" rx="1" transform="rotate(-14)" />
      </g>
    </svg>
  );
}

export function PrivatePassword() {
  return (
    <svg className="ill private" viewBox="0 0 400 300" role="img" aria-label="The password goes from your Keychain to sudo, not into the chat">
      <rect className="ill-paper" x="40" y="70" width="130" height="130" rx="18" />
      <g transform="translate(105 128)">
        <rect className="ill-ink" x="-20" y="-6" width="40" height="32" rx="6" />
        <path className="ill-shackle" d="M-12 -6v-10a12 12 0 0 1 24 0v10" />
      </g>
      <text className="ill-soft" x="105" y="186" textAnchor="middle" style={{ fontSize: 13 }}>
        Keychain
      </text>
      <path className="ill-blue-line" d="M172 135 H 228" />
      <rect className="ill-paper" x="230" y="70" width="130" height="130" rx="18" />
      <text className="ill-mono" x="295" y="140" textAnchor="middle">
        sudo
      </text>
      <text className="ill-soft" x="295" y="186" textAnchor="middle" style={{ fontSize: 13 }}>
        runs it
      </text>
      <text className="ill-soft" x="200" y="244" textAnchor="middle" style={{ fontSize: 13 }}>
        The chat never sees it.
      </text>
    </svg>
  );
}
