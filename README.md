<h1><img src="assets/logo.svg" alt="Touché" height="48"></h1>

**Touch to continue.** A Claude Code plugin that stops Claude from getting stuck.

**Website:** https://epode-studio.github.io/touche/

Without it, Claude stops whenever it needs you:

- "I need admin rights. Please run this yourself: `! sudo …`"
- "Paste your API key here and I'll save it."
- "Open Terminal, run `gh auth login`, and tell me when you're done."

With Touché, the same moments look like this:

| Claude needs… | what you do | then |
|---|---|---|
| admin rights (`sudo`) | touch the fingerprint sensor. The prompt shows what will run | Claude carries on |
| a password or API key | type it into a small dialog. It goes straight where it's needed | Claude never sees it |
| you to sign in (`gh auth login`, `wrangler login`, …) | a Terminal window opens by itself; you finish there | Claude reads the result and carries on |

It also stops the quieter hangs: commands that would wait for an editor or a scrolling screen nobody can see now fail at once, and Claude passes the text directly instead.

The first time Claude needs admin rights, a dialog asks for your Mac password. It's checked, kept in your Keychain, and from then on a touch releases it. To forget it: `bin/touchid-sudo forget`. Each request is logged in `~/Library/Logs/touche.log` (which way it was answered, never the secret).

Needs a Mac with Touch ID. On Linux and Windows only the editor and pager part applies; everything else passes through.

## Install

    claude plugin marketplace add epode-studio/touche
    claude plugin install touche@touche

## Test

    bash test/run.sh
