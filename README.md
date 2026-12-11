# smooth-shell

A Claude Code plugin that keeps Claude's terminal from hanging. Claude's shell has no keyboard, so anything that waits for a person used to stall the session or end with "type `! …` yourself". With smooth-shell:

| When a command… | what happens |
|---|---|
| would open an editor or a pager | it can't: editors and pagers are off, so it fails at once and Claude passes the text directly |
| needs `sudo` | a Touch ID prompt names the command; touch to allow. The first time, a dialog shows the command and asks for your Mac password, which is checked and kept in your Keychain for Touch ID. To forget it: `bin/touchid-sudo forget` |
| is a login (`gh auth login`, `wrangler login`, `docker login`, …) | a Terminal window opens for you; Claude waits, then carries on with the result |
| fails because it wanted a terminal | Claude is told to re-run it with `in-terminal` |

Secrets use the same dialog, naming what is asked for and where it goes; Claude never sees the value. Each request is logged (which way it was answered, never the secret) in `~/Library/Logs/smooth-shell.log`.

Claude can also run anything in your Terminal on purpose: `in-terminal <command>`.

macOS only (Terminal.app, Touch ID, the System Events dialog). The Touch ID helper is built from `src/touchid-sudo.swift` with `swiftc` at session start. The dialog needs Terminal → System Events allowed under Privacy & Security → Automation, once.

Ideas taken from [Crush](https://github.com/charmbracelet/crush) (`internal/shell/run.go`, its terminal tool).

## Install

From the epode plugin list (the one crosstalk comes from):

    claude plugin install smooth-shell@epode

Or on its own:

    claude plugin marketplace add epode-studio/smooth-shell
    claude plugin install smooth-shell@smooth-shell

On Linux or Windows only the editor and pager settings apply; everything else passes through.

## Test

    bash test/run.sh
